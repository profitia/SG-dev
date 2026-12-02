import { createPublicIdentityRequestBoundary } from '@profitia/platform-contracts/public-request'

type Environment = Readonly<Record<string, string | undefined>>

export type AppShellPreview = Readonly<{ origin: string; publishableKey: string }>

export function readAppShellPreview(env: Environment = process.env): AppShellPreview | null {
  const enabled = env.PROFITIA_APPSHELL_PREVIEW_ENABLED
  if (enabled === undefined || enabled === 'false') return null

  const name = env.CODESPACE_NAME
  const publishableKey = env.PROFITIA_APPSHELL_PREVIEW_PUBLISHABLE_KEY
  if (enabled !== 'true' || env.APP_ENV !== 'development' || env.TARGET_ENVIRONMENT !== 'development'
    || env.NODE_ENV !== 'development' || env.CODESPACES !== 'true' || env.RENDER_SERVICE_ID
    || !name || !/^[a-z0-9](?:[a-z0-9-]{0,56}[a-z0-9])?$/.test(name)
    || !publishableKey || !/^pk_test_[A-Za-z0-9_-]+$/.test(publishableKey)) {
    throw Error('APPSHELL_PREVIEW_CONFIGURATION_REQUIRED')
  }

  return { origin: `https://${name}-3001.app.github.dev`, publishableKey }
}

export function appShellPreviewRoute(path: string, method: string): string | null {
  if (method !== 'GET' && method !== 'HEAD') return null
  if (path === '/api/account') return method === 'GET' ? path : null
  const locale = /^\/(pl|en)(?:\/dashboard)?\/?$/.exec(path)?.[1]
  if (locale) return `/appshell-preview.page/${locale}`
  if (path === '/' || path === '/_next/webpack-hmr') return path
  const asset = path.replace(/%5B/gi, '[').replace(/%5D/gi, ']')
  if (/^\/(?:_next\/static|advisory|appshell)\/[a-zA-Z0-9_./()[\]-]+$/.test(asset) && !asset.includes('..')) return path
  return null
}

const noStore = { 'Cache-Control': 'private, no-store', Vary: 'Authorization', 'X-Content-Type-Options': 'nosniff' }
const accountUnavailable = (status = 503) => Response.json({ authenticated: false }, { status, headers: noStore })

async function boundedJson(response: Response): Promise<unknown> {
  const reader = response.body?.getReader()
  if (!reader) throw Error('ACCOUNT_UNAVAILABLE')
  const chunks: Uint8Array[] = []
  let size = 0
  try {
    let item = await reader.read()
    while (!item.done) {
      size += item.value.byteLength
      if (size > 4096) {
        await reader.cancel()
        throw Error('ACCOUNT_UNAVAILABLE')
      }
      chunks.push(item.value)
      item = await reader.read()
    }
  } finally {
    reader.releaseLock()
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}
const identityPreviewEndpoint = 'https://identity-runtime-development.onrender.com/v1/previews/appshell/account'

export async function readPreviewAccount(
  request: Request,
  preview: AppShellPreview,
  { transport = fetch, now = Date.now }: { transport?: typeof fetch; now?: () => number } = {},
): Promise<Response> {
  if (request.method !== 'GET') return accountUnavailable(405)
  try {
    return await forwardPreviewAccount(request, preview, transport, now)
  } catch {
    return accountUnavailable()
  }
}

async function forwardPreviewAccount(request: Request, preview: AppShellPreview, transport: typeof fetch, now: () => number) {
  const boundary = createPublicIdentityRequestBoundary({
    publicOrigins: [preview.origin],
    internalOrigins: ['http://localhost:3001', 'http://127.0.0.1:3001', 'http://[::1]:3001'],
  })
  const current = boundary(request)
  if (!current) return accountUnavailable(403)
  const url = new URL(current.url)
  if (url.pathname !== '/api/account' || url.search || current.headers.has('cookie')
    || ['cross-site', 'same-site'].includes(current.headers.get('sec-fetch-site') ?? '')) {
    return accountUnavailable(403)
  }
  const authorization = current.headers.get('authorization') ?? ''
  if (authorization.length > 8192 || !/^Bearer [A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(authorization)) {
    return accountUnavailable(401)
  }

  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(4000)])
  const response = await transport(identityPreviewEndpoint, {
    method: 'GET', headers: { authorization }, credentials: 'omit', cache: 'no-store', redirect: 'error', signal,
  })
  if (!response.ok) {
    await response.body?.cancel()
    return accountUnavailable([401, 403].includes(response.status) ? response.status : 503)
  }
  const result = await boundedJson(response) as { authenticated: boolean; userId: string; expiresAt: string }
  if (!result || Object.keys(result).sort().join(',') !== 'authenticated,expiresAt,userId'
    || result.authenticated !== true || typeof result.userId !== 'string'
    || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(result.userId)
    || typeof result.expiresAt !== 'string' || !(Date.parse(result.expiresAt) > now()) || signal.aborted) return accountUnavailable()
  return new Response(JSON.stringify({ ...result, assistantAvatar: null, salutation: null }), { status: 200, headers: noStore })
}
