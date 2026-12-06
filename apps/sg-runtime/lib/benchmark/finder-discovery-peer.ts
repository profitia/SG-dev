import type { AccessQuery } from '@profitia/platform-contracts/access-store'
import { z } from 'zod'
import type { FinderDiscoveryAdmission } from './discovery-host'
import { discoveryUuid } from './discovery-operation'
import { createFinderNativeDiscoveryExecution, type createSg2DiscoveryApi } from './discovery-api'
import {
  createFinderPeerReceiver, FINDER_PEER_ORIGIN, FINDER_PEER_TARGET, isVerifiedFinderDiscoveryRequest,
  readFinderDiscoveryTransportKey,
} from './finder-peer-operation'

type DiscoveryOperation = Parameters<FinderDiscoveryAdmission['readCurrent']>[0]['operation']
type FinderDiscoveryEnrollment = FinderDiscoveryAdmission & Readonly<{ bindingId: string; expiresAt: string }>

const bindingReference = z.string().min(1).max(128).regex(/^[a-zA-Z0-9._:-]+$/)
const digest = z.string().regex(/^[a-f0-9]{64}$/)
const uuid = z.string().regex(discoveryUuid).refine(value => value === value.toLowerCase())
const positiveInt64 = z.string().regex(/^[1-9][0-9]{0,18}$/)
  .refine(value => value.length < 19 || value <= '9223372036854775807')

const policySchema = z.object({
  schemaDigest: digest,
  callerComponentKeyId: bindingReference,
  callerDeploymentId: bindingReference,
  callerConfigurationVersion: bindingReference,
  receiverDeploymentId: bindingReference,
  receiverConfigurationVersion: bindingReference,
  transportKeyId: bindingReference,
}).strict()

const currentPeerSql = `SELECT profitia_profile.codespace_discovery_peer(
  $1::text,$2::text,$3::text,$4::text,$5::text,$6::text,$7::text,$8::text
) AS descriptor, txid_current()::text AS transaction_id`

/** Reads the proposed v1 producer projection on the caller's ordinary SQL
 * transaction. The descriptor identifies a transport, while Root owns HUMAN
 * identity, operation scope and publication. Mount only after exact adoption. */
export function createFinderDiscoveryAdmissionReader(
  configuration: z.input<typeof policySchema>,
  now: () => number = Date.now,
) {
  if (typeof window !== 'undefined') throw TypeError('Finder Discovery admission requires a server')
  const policy = policySchema.parse(configuration)
  const descriptorSchema = z.object({
    contract: z.object({
      id: z.literal('profitia.codespace-discovery-peer'),
      version: z.literal('1.0.0'),
      schemaDigest: z.literal(policy.schemaDigest),
    }).strict(),
    binding: z.object({
      id: uuid,
      version: positiveInt64,
      sourceRef: z.string().min(1).max(256).refine(value => value.trim().length > 0 && !/[\x00-\x1f\x7f]/.test(value)),
    }).strict(),
    caller: z.object({
      componentId: z.literal('sg2-finder-private-preview'),
      componentKeyId: z.literal(policy.callerComponentKeyId),
      applicationId: z.literal('sg2-finder-private-preview'),
      loginRole: z.literal('sg2_finder_preview_development'),
      deploymentId: z.literal(policy.callerDeploymentId),
      configurationVersion: z.literal(policy.callerConfigurationVersion),
    }).strict(),
    receiver: z.object({
      applicationId: z.literal('spendguru'),
      loginRole: z.literal('sg2_private_development_runtime'),
      deploymentId: z.literal(policy.receiverDeploymentId),
      configurationVersion: z.literal(policy.receiverConfigurationVersion),
    }).strict(),
    sourceOrigin: z.literal(FINDER_PEER_ORIGIN),
    targetOrigin: z.literal(FINDER_PEER_TARGET),
    transportKeyId: z.literal(policy.transportKeyId),
    method: z.literal('POST'),
    path: z.string(),
    operation: z.enum(['benchmark.discovery.request', 'benchmark.discovery.read']),
    organisationId: uuid,
    expiresAt: z.string().datetime(),
    transactionId: z.string().regex(/^[1-9][0-9]*$/),
  }).strict()

  async function read(query: AccessQuery, request: Request, operation: DiscoveryOperation) {
    if (!isVerifiedFinderDiscoveryRequest(request, operation)) return null
    const path = new URL(request.url).pathname
    const { rows } = await query(currentPeerSql, [
      FINDER_PEER_ORIGIN, FINDER_PEER_TARGET, 'POST', path, operation, policy.transportKeyId,
      policy.receiverDeploymentId, policy.receiverConfigurationVersion,
    ])
    if (rows.length !== 1) return null
    const parsed = descriptorSchema.safeParse(rows[0].descriptor)
    if (!parsed.success) return null
    const current = parsed.data
    if (current.transactionId !== rows[0].transaction_id || current.path !== path || current.operation !== operation
      || !(Date.parse(current.expiresAt) > now()) || !isVerifiedFinderDiscoveryRequest(request, operation)) return null
    return current
  }

  return async (query: AccessQuery, request: Request, operation: DiscoveryOperation): Promise<FinderDiscoveryEnrollment | null> => {
    const initial = await read(query, request, operation)
    if (!initial) return null
    return Object.freeze({
      request,
      organisationId: initial.organisationId,
      version: initial.binding.version,
      bindingId: initial.binding.id,
      expiresAt: initial.expiresAt,
      async readCurrent({ query: currentQuery, request: original, operation: currentOperation, organisationId }) {
        if (original !== request || organisationId !== initial.organisationId) return null
        const current = await read(currentQuery, original, currentOperation)
        if (!current || current.organisationId !== organisationId || current.binding.id !== initial.binding.id
          || current.binding.sourceRef !== initial.binding.sourceRef || current.binding.version !== initial.binding.version) return null
        return { organisationId, version: current.binding.version, expiresAt: current.expiresAt }
      },
    } satisfies FinderDiscoveryEnrollment)
  }
}

const schemaDigest = '347e4951ae89faf8ccbbdf47cfaeba12479039896cba2752196e5cd1578b6aef'

export function readFinderDiscoveryReceiverConfiguration(
  env: Readonly<Record<string, string | undefined>>,
  receiver: Readonly<{ deploymentId: string; configurationVersion: string }>,
) {
  const transport = readFinderDiscoveryTransportKey(env)
  if (!transport) return undefined
  const policy = policySchema.parse({
    schemaDigest,
    callerComponentKeyId: env.PROFITIA_FINDER_DISCOVERY_PEER_COMPONENT_KEY_ID,
    callerDeploymentId: env.PROFITIA_FINDER_DISCOVERY_PEER_CALLER_DEPLOYMENT_ID,
    callerConfigurationVersion: env.PROFITIA_FINDER_DISCOVERY_PEER_CALLER_CONFIGURATION_VERSION,
    receiverDeploymentId: receiver.deploymentId,
    receiverConfigurationVersion: receiver.configurationVersion,
    transportKeyId: transport.keyId,
  })
  return { transport, policy }
}

export function createFinderDiscoveryReceiver(
  config: NonNullable<ReturnType<typeof readFinderDiscoveryReceiverConfiguration>>,
  transact: (read: (query: AccessQuery) => Promise<FinderDiscoveryEnrollment | null>) => Promise<FinderDiscoveryEnrollment | null>,
  buildDiscovery: (admission: FinderDiscoveryAdmission) => Promise<ReturnType<typeof createSg2DiscoveryApi>>,
) {
  const readAdmission = createFinderDiscoveryAdmissionReader(config.policy)
  return createFinderPeerReceiver({
    ...config.transport,
    discoveryOnly: true,
    readEnrollment: (_origin, request, route) => transact(query => readAdmission(query, request,
      route === 'discovery-result' ? 'benchmark.discovery.read' : 'benchmark.discovery.request')),
    sameEnrollment: (initial, latest) => initial.bindingId === latest.bindingId && initial.version === latest.version,
    execute: async (input, enrollment) => createFinderNativeDiscoveryExecution(await buildDiscovery(enrollment))(input),
  })
}
