import { createClerkIdentityAuthenticator } from '@profitia/platform-contracts/identity-provider'
import { createPublicIdentityRequestBoundary, type PublicIdentityApplication } from '@profitia/platform-contracts/public-request'

const runtimeOrigin = 'https://sg2-development-runtime.onrender.com'
const marketPath = '/api/benchmark/analytics-series'
const forecastPath = '/api/benchmark/forecast/current'
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/
const forwardedOrigin = /^https:\/\/[a-z0-9](?:[a-z0-9-]{0,55}[a-z0-9])?-[1-9][0-9]{0,4}\.app\.github\.dev$/

export type PreviewReadPeer = Readonly<{
  origin: string; organisationId: string; userId: string; seriesId: string; expiresAt: string
}>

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

export function createSg2ReadAuthenticator(
  options: Omit<Parameters<typeof createClerkIdentityAuthenticator>[0], 'application'> & { application: PublicIdentityApplication },
  peers: readonly PreviewReadPeer[] = [],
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
    return null
  }
}
