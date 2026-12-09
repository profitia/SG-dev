import { z } from 'zod'
import { readPresentationJson } from '@profitia/platform-contracts/embedded-read-channel'
import { validRequestIdempotencyKey } from '@profitia/platform-contracts/request-ledger'
import { createClerkIdentityAuthenticator } from '@profitia/platform-contracts/identity-provider'
import {
  createPeerOperationVerifier,
  PEER_OPERATION_HEADER,
  hasVerifiedPeerOperation,
  peerOperationAttribution,
  peerOperationIdentityRequest,
  type PeerOperationConfiguration,
} from '@profitia/platform-contracts/peer-operation'
import { MarketPreviewSelection } from '../platform/market-preview'
import { discoveryUuid, readDiscoveryCommand, readDiscoverySelection } from './discovery-operation'

export const FINDER_PEER_ORIGIN = 'https://potential-space-succotash-x5jj67ggxg57fp5x9-3001.app.github.dev'
export const FINDER_PEER_TARGET = 'https://sg2-development-runtime.onrender.com'
const finderPeerTargetHost = new URL(FINDER_PEER_TARGET).host
const finderPeerInternalOrigins = ['http://0.0.0.0:10000', 'https://0.0.0.0:10000', 'http://localhost:10000', 'https://localhost:10000']
const maximumRequestBytes = 16_384

const routes = Object.freeze({
  'discovery-request': '/api/internal/finder-peer/v1/discovery-request',
  'discovery-recovery': '/api/internal/finder-peer/v1/discovery-recovery',
  'discovery-result': '/api/internal/finder-peer/v1/discovery-result',
  'selection-read': '/api/internal/finder-peer/v1/selection-read',
  'selection-write': '/api/internal/finder-peer/v1/selection-write',
  'market-preview': '/api/internal/finder-peer/v1/market-preview',
  'market-analytics': '/api/internal/finder-peer/v1/market-analytics',
} as const)

type Route = keyof typeof routes
function isDiscoveryRoute(route: Route) {
  return route === 'discovery-request' || route === 'discovery-recovery' || route === 'discovery-result'
}
const keyedRoutes: ReadonlySet<Route> = new Set(['discovery-request', 'discovery-recovery', 'selection-write'])
class SelectionParserUnavailable extends Error {}

async function parseSelectionWrite(value: unknown) {
  const { readPeerBenchmarkSelection } = await import('./selection-handlers').catch(cause => {
    throw new SelectionParserUnavailable('Finder selection parser unavailable', { cause })
  })
  return readPeerBenchmarkSelection(value)
}

const parseRoute = {
  'discovery-request': readDiscoveryCommand,
  'discovery-recovery': readDiscoveryCommand,
  'discovery-result': readDiscoverySelection,
  'selection-read': (value: unknown) => z.object({}).strict().parse(value),
  'selection-write': parseSelectionWrite,
  'market-preview': (value: unknown) => MarketPreviewSelection.parse(value),
  'market-analytics': (value: unknown) => MarketPreviewSelection.parse(value),
} satisfies Record<Route, (value: unknown) => unknown>

type CommandKey<T extends Route> = T extends 'discovery-request' | 'discovery-recovery' ? { nativeDiscoveryKey: string }
  : T extends 'selection-write' ? { selectionTransportCorrelationKey: string }
  : Record<never, never>

type Parsed<T extends Route> = Readonly<{
  operation: T
  input: Awaited<ReturnType<(typeof parseRoute)[T]>>
} & CommandKey<T>>
type DiscoveryRoute = 'discovery-request' | 'discovery-recovery'
type OtherRoute = Exclude<Route, DiscoveryRoute>
type Command = Parsed<DiscoveryRoute> | { [T in OtherRoute]: Parsed<T> }[OtherRoute]

export function finderPeerOperationPolicy(keyId: string, key: Uint8Array, discoveryOnly = false): PeerOperationConfiguration {
  return {
    environment: 'development',
    callerApplicationId: 'sg2-finder-private-preview',
    receiverApplicationId: 'spendguru',
    sourceOrigin: FINDER_PEER_ORIGIN,
    targetOrigin: FINDER_PEER_TARGET,
    keyId, key,
    routes: (Object.keys(routes) as Route[]).filter(operation => !discoveryOnly || isDiscoveryRoute(operation)).map(operation => ({
      method: 'POST', path: routes[operation], maximumRequestBytes, requireIdempotencyKey: keyedRoutes.has(operation),
    })),
    // The existing Render receiver may represent its reverse proxy as a local URL.
    internalOrigins: [...finderPeerInternalOrigins],
  }
}

export function readFinderDiscoveryTransportKey(env: Readonly<Record<string, string | undefined>>) {
  const enabled = env.PROFITIA_FINDER_DISCOVERY_PEER_ENABLED
  if (enabled === undefined || enabled === 'false') return undefined
  const keyId = env.PROFITIA_FINDER_DISCOVERY_PEER_KEY_ID
  const encoded = env.PROFITIA_FINDER_DISCOVERY_PEER_HMAC_KEY
  if (enabled !== 'true' || env.TARGET_ENVIRONMENT !== 'development' || !keyId || !/^[a-z][a-z0-9-]{1,63}$/.test(keyId)
    || !encoded || !/^[A-Za-z0-9_-]{43}$/.test(encoded)) throw TypeError('Invalid Development Finder peer configuration')
  const key = Buffer.from(encoded, 'base64url')
  if (key.length !== 32 || key.toString('base64url') !== encoded) throw TypeError('Invalid Development Finder peer configuration')
  return { keyId, key: new Uint8Array(key) }
}

export type FinderPeerInvocation = Readonly<Command & {
  request: Request
  organisationId: string
  transportRequestId: string
}>

const nativePaths = {
  'benchmark.discovery.request': [routes['discovery-request'], routes['discovery-recovery']],
  // The foreground request can publish under its own fresh native read.
  'benchmark.discovery.read': [routes['discovery-request'], routes['discovery-result']],
  'selection-read': [routes['selection-read']],
  'market-preview': [routes['market-preview']],
  'market-analytics': [routes['market-analytics']],
} as const
type NativeCapability = keyof typeof nativePaths
type ClerkAuthenticatorOptions = Parameters<typeof createClerkIdentityAuthenticator>[0]
type NativeAuthenticator = ReturnType<typeof createClerkIdentityAuthenticator>

function finderPeerIdentity(request: unknown, capability: NativeCapability): Request | null {
  if (!(request instanceof Request)) return null
  const proof = peerOperationAttribution(request)
  if (proof?.callerApplicationId !== 'sg2-finder-private-preview' || proof.receiverApplicationId !== 'spendguru') return null
  const {origin, pathname} = new URL(request.url)
  if (origin !== FINDER_PEER_TARGET
    && (!finderPeerInternalOrigins.includes(origin) || request.headers.get('host') !== finderPeerTargetHost)) return null
  if (!nativePaths[capability].some(path => pathname === path)) return null
  const identity = peerOperationIdentityRequest(request)
  return identity && new URL(identity.url).origin === FINDER_PEER_ORIGIN ? identity : null
}

export function isVerifiedFinderDiscoveryRequest(
  request: Request,
  operation: 'benchmark.discovery.request' | 'benchmark.discovery.read',
): boolean {
  return finderPeerIdentity(request, operation) !== null
}

export function createFinderPeerAuthenticator(options: ClerkAuthenticatorOptions, capability: NativeCapability, native: NativeAuthenticator): NativeAuthenticator {
  const { client,resolveBinding,now,application } = options
  if (application.environment !== 'development' || application.appId !== 'spendguru'
    || !application.authorizedParties.includes(FINDER_PEER_TARGET)) throw new TypeError('Explicit Development Finder peer host required')
  const peer = createClerkIdentityAuthenticator({ client,resolveBinding,now,application:{
    appId: application.appId, environment: application.environment, issuer: application.issuer, authorizedParties: [FINDER_PEER_ORIGIN],
  }})
  return async request => {
    if (!(request instanceof Request) || !request.headers.has(PEER_OPERATION_HEADER)) return native(request)
    const input = finderPeerIdentity(request, capability)
    if (!input) return null
    const actor = await peer(input)
    return actor && finderPeerIdentity(request, capability) ? actor : null
  }
}

type Enrollment = Readonly<{ organisationId: string; expiresAt: string }>
type ReceiverOptions<T extends Enrollment> = Readonly<{
  keyId: string
  key: Uint8Array
  discoveryOnly?: boolean
  readEnrollment: (origin: string, request: Request, operation: Route) => Promise<T | null>
  sameEnrollment?: (initial: T, latest: T) => boolean
  /**
   * SG2 native host owns current Clerk/E1 scope, the business effect, and
   * response projection. It uses this same receiver Request for authority.
   */
  execute: (input: FinderPeerInvocation, enrollment: T) => Promise<Response>
  now?: () => number
}>

const byPath: ReadonlyMap<string, Route> = new Map((Object.keys(routes) as Route[]).map(operation => [routes[operation], operation]))
const deny = (status: number) => Response.json({ error: 'Finder operation unavailable.' }, {
  status, headers: { 'Cache-Control': 'private, no-store', Vary: 'Authorization' },
})

async function readCommand(operation: Route, value: unknown, key: string | null): Promise<Command> {
  switch (operation) {
    case 'discovery-request':
    case 'discovery-recovery':
      if (!key || !validRequestIdempotencyKey(key) || !key.startsWith('finder_') || key.length > 107) {
        throw new TypeError('Invalid native Finder key')
      }
      return { operation, input: parseRoute[operation](value), nativeDiscoveryKey: key }
    case 'selection-write':
      // Selection has no native request-ledger key. The signature binds this
      // value for transport correlation only. Root rejects it on selection.
      if (!key) throw new TypeError('Missing selection transport correlation')
      return { operation, input: await parseRoute[operation](value), selectionTransportCorrelationKey: key }
    default:
      if (key !== null) throw new TypeError('Unexpected read key')
      switch (operation) {
        case 'market-analytics':
        case 'market-preview':
          return { operation, input: parseRoute[operation](value) }
        case 'discovery-result':
          return { operation, input: parseRoute[operation](value) }
        case 'selection-read':
          return { operation, input: parseRoute[operation](value) }
      }
  }
}

/** Reuses the producer verifier. This adapter does not grant HUMAN identity
 * or convert an existing read into a write because its transport is POST. */
export function createFinderPeerReceiver<T extends Enrollment>({ keyId, key, discoveryOnly, readEnrollment, sameEnrollment, execute, now = Date.now }: ReceiverOptions<T>) {
  const verify = createPeerOperationVerifier(finderPeerOperationPolicy(keyId, key, discoveryOnly), { now })
  return async (request: Request): Promise<Response> => {
    const operation = byPath.get(new URL(request.url).pathname)
    if (!operation || discoveryOnly && !isDiscoveryRoute(operation)) return deny(404)
    if (request.method !== 'POST') return deny(405)
    if (!await verify(request)) return deny(403)
    const proof = peerOperationAttribution(request)
    if (!proof) return deny(403)

    let command: Command
    try {
      const body = await readPresentationJson(new Response(request.clone().body, { headers: request.headers }), maximumRequestBytes)
      command = await readCommand(operation, body, request.headers.get('idempotency-key'))
    } catch (error) {
      return deny(error instanceof SelectionParserUnavailable ? 503 : 400)
    }

    try {
      const enrollment = await readEnrollment(FINDER_PEER_ORIGIN, request, operation)
      const expiry = Date.parse(enrollment?.expiresAt ?? '')
      const currentTransport = () => hasVerifiedPeerOperation(request) && Number.isFinite(expiry) && expiry > now()
      if (!enrollment || !discoveryUuid.test(enrollment.organisationId) || !currentTransport()) return deny(403)
      const response = await execute(Object.freeze({
        ...command, request, organisationId: enrollment.organisationId, transportRequestId: proof.requestId,
      }), enrollment)
      if (!currentTransport()) {
        await response.body?.cancel()
        return deny(403)
      }
      // A revoked component or a changed organisation must not receive the
      // protected result, even if its native work completed before revocation.
      if (response.ok) {
        const latest = await readEnrollment(FINDER_PEER_ORIGIN, request, operation).catch(() => null)
        if (!latest || latest.organisationId !== enrollment.organisationId
          || sameEnrollment && !sameEnrollment(enrollment, latest)
          || !(Date.parse(latest.expiresAt) > now()) || !currentTransport()) {
          await response.body?.cancel()
          return deny(403)
        }
      }
      return response
    } catch { return deny(503) }
  }
}
