import { createClerkIdentityAuthenticator } from '@profitia/platform-contracts/identity-provider'
import { closed, exactOrigin } from './config.js'
import type { IdentityAuthority, RuntimeConfiguration, RuntimeSdk } from './contracts.js'

export const appShellPreviewHeader = 'x-profitia-appshell-preview'
const accountPath = '/v1/session'

export function createAppShellPreviewAuthenticator(
  configuration: RuntimeConfiguration,
  client: RuntimeSdk,
  authority: IdentityAuthority,
  env: Readonly<Record<string, string | undefined>>,
  now: () => number,
) {
  if (env.RENDER_SERVICE_ID !== 'srv-dbcse6jrjlhs73eib3sg'
    || configuration.applicationId !== 'identity-runtime-development'
    || configuration.environment !== 'development' || !env.IDENTITY_APPSHELL_PREVIEW_BINDING) return null

  let input: unknown
  try { input = JSON.parse(env.IDENTITY_APPSHELL_PREVIEW_BINDING) } catch { return null }
  if (!closed(input) || Object.keys(input).sort().join(',') !== 'origin,userId'
    || !exactOrigin(input.origin) || !/^https:\/\/[a-z0-9](?:[a-z0-9-]{0,56}[a-z0-9])?-3001\.app\.github\.dev$/.test(input.origin)
    || input.origin === configuration.origin || Object.values(configuration.targets).some(target => target.origin === input.origin)
    || typeof input.userId !== 'string' || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(input.userId)) return null

  const { origin, userId } = input
  const verify = createClerkIdentityAuthenticator({ client, application: {
    appId: configuration.applicationId,
    environment: configuration.environment,
    issuer: configuration.issuer,
    authorizedParties: [origin],
  }, resolveBinding: key => authority.resolveBinding(key), now })

  return async (request: Request) => {
    const url = new URL(request.url)
    if (url.pathname !== accountPath || request.method !== 'GET' || request.signal.aborted
      || request.headers.get(appShellPreviewHeader) !== '1' || request.headers.has('cookie') || request.headers.has('origin')) return null
    const authorization = request.headers.get('authorization') ?? ''
    if (authorization.length > 8192 || !/^Bearer [A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(authorization)) return null

    // The marker selects the verifier. Only a current proof for this one origin
    // and account can pass it, and the normal session checker applies revocation.
    const actor = await verify(new Request(origin + accountPath, {
      headers: { authorization }, signal: request.signal,
    }))
    return actor?.userId === userId ? actor : null
  }
}
