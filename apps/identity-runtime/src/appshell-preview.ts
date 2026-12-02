import { closed, exactOrigin } from './config.js'
import type { SessionBoundary } from './contracts.js'

export const appShellPreviewAccountPath = '/v1/previews/appshell/account'

type Binding = Readonly<{ origin: string; userId: string; expiresAt: string }>

export function readAppShellPreviewBinding(input: unknown): Binding {
  if (!closed(input) || Object.keys(input).sort().join(',') !== 'expiresAt,origin,userId'
    || !exactOrigin(input.origin) || !/^https:\/\/[a-z0-9](?:[a-z0-9-]{0,56}[a-z0-9])?-3001\.app\.github\.dev$/.test(input.origin)
    || typeof input.userId !== 'string' || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(input.userId)
    || typeof input.expiresAt !== 'string' || !Number.isFinite(Date.parse(input.expiresAt))
    || new Date(input.expiresAt).toISOString() !== input.expiresAt) {
    throw Error('APPSHELL_PREVIEW_BINDING_REQUIRED')
  }

  return Object.freeze({ origin: input.origin, userId: input.userId, expiresAt: input.expiresAt })
}

export function createAppShellPreviewReader(
  identityOrigin: string,
  binding: Binding,
  boundary: Pick<SessionBoundary, 'session'>,
  now = Date.now,
) {
  const expiry = Date.parse(binding.expiresAt)
  const headers = { 'Cache-Control': 'private, no-store', Vary: 'Authorization', 'X-Content-Type-Options': 'nosniff' }
  const denied = (status: number) => Response.json({ authenticated: false }, { status, headers })

  return async (request: Request): Promise<Response> => {
    const url = new URL(request.url)
    if (url.origin !== identityOrigin || url.pathname !== appShellPreviewAccountPath
      || url.search || url.hash || url.username || url.password) return denied(404)
    if (request.method !== 'GET') return denied(405)
    if (expiry <= now() || request.signal.aborted || request.headers.has('cookie') || request.headers.has('origin')) return denied(403)
    const authorization = request.headers.get('authorization') ?? ''
    if (authorization.length > 8192 || !/^Bearer [A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(authorization)) return denied(401)

    // Verify the exact Codespace party with the existing Identity authority.
    // Forward only the user's bearer proof into the read and never invoke account mutations.
    const decision = await boundary.session(new Request(binding.origin + '/v1/account', {
      headers: { authorization }, signal: request.signal,
    }))
    if (decision.status !== 'authenticated') return denied(decision.status === 'unavailable' ? 503 : 401)
    const expiresAt = Math.min(expiry, Date.parse(decision.actor.expiresAt))
    if (decision.actor.userId !== binding.userId || !(expiresAt > now()) || request.signal.aborted) return denied(403)
    return Response.json({ authenticated: true, userId: binding.userId, expiresAt: new Date(expiresAt).toISOString() }, { headers })
  }
}
