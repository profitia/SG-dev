import { createClerkIdentityAuthenticator } from '@profitia/platform-contracts/identity-provider'
import { OperationDenied } from '@profitia/platform-contracts/operation-context'
import { createPublicIdentityRequestBoundary, type PublicIdentityApplication } from '@profitia/platform-contracts/public-request'

const runtimeOrigin = 'https://sg2-development-runtime.onrender.com'
const marketPath = '/api/benchmark/analytics-series'
const forecastPath = '/api/benchmark/forecast/current'
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/
const forwardedOrigin = /^https:\/\/[a-z0-9](?:[a-z0-9-]{0,55}[a-z0-9])?-[1-9][0-9]{0,4}\.app\.github\.dev$/

export type PreviewReadPeer = Readonly<{
  origin: string; organisationId: string; userId: string; seriesId: string; expiresAt: string
}>

export type PreviewReadPeerResolver = (origin: string) => Promise<unknown>

function candidateCodespaceOrigin(authorization: string): string | null {
  const payload = authorization.split('.')[1]
  if (!payload || payload.length > 4096) return null
  try {
    const { azp } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    return typeof azp === 'string' && forwardedOrigin.test(azp) ? azp : null
  } catch {
    return null
  }
}

/** Deployment configuration. An absent or malformed enrollment disables peer reads only. */
export function readPreviewReadPeers(raw: string | undefined): readonly PreviewReadPeer[] {
  if (!raw || raw.length > 4096) return []
  try {
    const entries: unknown = JSON.parse(raw)
    if (!Array.isArray(entries) || entries.length > 4) return []
    const peers: PreviewReadPeer[] = []
    for (const entry of entries) {
      if (!entry || Object.getPrototypeOf(entry) !== Object.prototype
        || Object.keys(entry).sort().join(',') !== 'expiresAt,organisationId,origin,seriesId,userId') return []
      const { origin, organisationId, userId, seriesId, expiresAt } = entry
      if (typeof origin !== 'string' || !forwardedOrigin.test(origin) || new URL(origin).origin !== origin
        || typeof organisationId !== 'string' || !uuid.test(organisationId)
        || typeof userId !== 'string' || !uuid.test(userId)
        || typeof seriesId !== 'string' || !/^[a-z0-9_./-]{1,256}$/.test(seriesId)
        || typeof expiresAt !== 'string' || new Date(expiresAt).toISOString() !== expiresAt
        || peers.some(peer => peer.origin === origin)) return []
      peers.push(Object.freeze({ origin, organisationId, userId, seriesId, expiresAt }))
    }
    return Object.freeze(peers)
  } catch {
    return []
  }
}

function permittedSelection(url: URL, peer: PreviewReadPeer): boolean {
  const shared = { organisationId: peer.organisationId, seriesId: peer.seriesId }
  const expected = url.pathname === marketPath ? { ...shared, range: '1M' }
    : url.pathname === forecastPath ? { ...shared, model: 'naive', targetBasis: 'POINT_IN_TIME', sourceFrequency: 'DAILY', targetCadence: 'DAILY' }
      : null
  return expected !== null && url.searchParams.size === Object.keys(expected).length
    && Object.entries(expected).every(([key, value]) => url.searchParams.getAll(key).length === 1 && url.searchParams.get(key) === value)
}

export const FORECAST_FINDER_PREVIEW_ORIGIN = 'https://improved-zebra-r4jj9q55w56jcx9wx-3671.app.github.dev'
export const FORECAST_FINDER_SERIES_ID = 'b_c1_cl'

const finderModels = new Set(['naive', 'damped_holt', 'ets', 'arima'])
const finderCadenceByBasis = new Map([
  ['POINT_IN_TIME', 'DAILY'], ['END_OF_PERIOD', 'MONTHLY'], ['MONTHLY_AVERAGE', 'MONTHLY'],
])
const finderSemantics = new Set(['ROLLING_DAILY_POINT_IN_TIME', 'END_OF_PERIOD', 'MONTHLY_AVERAGE'])

export function isForecastFinderPreviewSelection(query: URLSearchParams, verification: boolean) {
  const keys = ['seriesId','organisationId','model','targetBasis','sourceFrequency','targetCadence',
    ...(verification ? ['verificationScope'] : [])]
  const scope = query.get('verificationScope')
  return query.size === keys.length && keys.every(key => query.getAll(key).length === 1)
    && query.get('seriesId') === FORECAST_FINDER_SERIES_ID && uuid.test(query.get('organisationId') ?? '')
    && finderModels.has(query.get('model') ?? '') && query.get('sourceFrequency') === 'DAILY'
    && query.get('targetCadence') === finderCadenceByBasis.get(query.get('targetBasis') ?? '')
    && (!verification || scope === 'FAST' || scope === 'FULL')
}

/** Route and selection check only. Identity, organisation, expiry and operation
 * permissions are still resolved by the existing SG2 registry and hosts. */
export function isForecastFinderPreviewRead(url: URL, origin: string): boolean {
  if (origin !== FORECAST_FINDER_PREVIEW_ORIGIN || url.origin !== runtimeOrigin) return false
  const p = url.searchParams
  if (p.get('seriesId') !== FORECAST_FINDER_SERIES_ID || !uuid.test(p.get('organisationId') ?? '')) return false
  const allowed = (keys: string[]) => [...p.keys()].every(key =>
    ['seriesId','organisationId',...keys].includes(key) && p.getAll(key).length === 1)
  switch (url.pathname) {
    case '/api/benchmark/analytics-eligibility':
      return allowed(['locale','displayName']) && ['pl','en'].includes(p.get('locale') ?? '')
    case '/api/benchmark/forecast/verification':
      return isForecastFinderPreviewSelection(p, true)
    case '/api/internal/forecast/capability':
      return allowed(['modelId','targetSemantics']) && finderModels.has(p.get('modelId') ?? '')
        && finderSemantics.has(p.get('targetSemantics') ?? '')
    case '/api/internal/forecast/readiness':
      return allowed([])
    default:
      return false
  }
}

export function createSg2ReadAuthenticator(
  options: Omit<Parameters<typeof createClerkIdentityAuthenticator>[0], 'application'> & { application: PublicIdentityApplication },
  peers: readonly PreviewReadPeer[] = [],
  resolveRegisteredPeer?: PreviewReadPeerResolver,
  allowForecastFinderPreview = false,
) {
  const native = createClerkIdentityAuthenticator(options)
  const { requestBoundary, ...identity } = options.application
  if (!requestBoundary) return native
  const normalize = createPublicIdentityRequestBoundary(requestBoundary)
  const allowed = identity.environment === 'development' && identity.authorizedParties.includes(runtimeOrigin)
    ? peers.filter(peer => !identity.authorizedParties.includes(peer.origin)).map(peer => ({
      peer,
      authenticate: createClerkIdentityAuthenticator({ ...options, application: {
        ...identity, authorizedParties: [runtimeOrigin, peer.origin],
        bearerPeerReads: [marketPath, forecastPath].map(path => ({ sourceOrigin: peer.origin, targetOrigin: runtimeOrigin, path })),
      } }),
    })) : []
  const now = options.now ?? Date.now
  const registry = identity.environment === 'development' && identity.authorizedParties.includes(runtimeOrigin)
    ? resolveRegisteredPeer : undefined

  return async (request: unknown) => {
    const normalized = normalize(request)
    if (!normalized) return null
    const actor = await native(normalized)
    if (actor || normalized.method !== 'GET' || normalized.headers.has('cookie') || normalized.headers.has('origin')
      || !/^Bearer [A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/i.test(normalized.headers.get('authorization') ?? '')) return actor

    const url = new URL(normalized.url)
    if (url.origin !== runtimeOrigin) return null
    for (const { peer, authenticate } of allowed) {
      const expiry = Date.parse(peer.expiresAt)
      if (expiry <= now() || !permittedSelection(url, peer)) continue
      const scopedActor = await authenticate(normalized)
      if (scopedActor?.userId === peer.userId && expiry > now()) {
        return Object.freeze({ ...scopedActor, expiresAt: new Date(Math.min(Date.parse(scopedActor.expiresAt), expiry)).toISOString() })
      }
    }
    if (!registry) return null
    const origin = candidateCodespaceOrigin(normalized.headers.get('authorization') ?? '')
    if (!origin || identity.authorizedParties.includes(origin)) return null
    const existing = url.pathname === marketPath || url.pathname === forecastPath
    if (!existing && (!allowForecastFinderPreview || !isForecastFinderPreviewRead(url, origin))) return null

    // The JWT payload only selects a candidate registration. The normal Clerk adapter
    // verifies the signature, exact authorized party and current session below.
    let registration: unknown
    try { registration = await registry(origin) }
    catch { throw new OperationDenied('POLICY_UNAVAILABLE') }
    if (!registration || typeof registration !== 'object' || !('organisationId' in registration)
      || typeof registration.organisationId !== 'string' || !uuid.test(registration.organisationId)
      || !('expiresAt' in registration) || typeof registration.expiresAt !== 'string'
      || url.searchParams.getAll('organisationId').length !== 1
      || url.searchParams.get('organisationId') !== registration.organisationId) return null
    const expiry = Date.parse(registration.expiresAt)
    if (!Number.isFinite(expiry) || expiry <= now()) return null
    const authenticate = createClerkIdentityAuthenticator({ ...options, application: {
      ...identity, authorizedParties: [runtimeOrigin, origin],
      bearerPeerReads: [{ sourceOrigin: origin, targetOrigin: runtimeOrigin, path: url.pathname }],
    } })
    const registeredActor = await authenticate(normalized)
    if (!registeredActor || expiry <= now()) return null
    return Object.freeze({ ...registeredActor,
      expiresAt: new Date(Math.min(Date.parse(registeredActor.expiresAt), expiry)).toISOString() })
  }
}
