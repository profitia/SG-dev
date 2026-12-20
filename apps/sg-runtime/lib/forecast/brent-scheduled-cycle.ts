import { createHash } from 'node:crypto'
import { platformDeliveryEvidence, platformReceiptEvidence, type PlatformDeliveryPort } from '@profitia/platform-contracts/platform-ingestion'
import { operationPayloadDigest } from '@profitia/platform-contracts/operation-context'
import type { createMarketHistoryIngestion } from '@/lib/market-data/history-ingestion'
import { storedMarketObservationDigest } from '@/lib/market-data/history-contract'
import { createStoredForecastSourceReader } from './stored-current-read'
import { createStoredForecastReadinessPolicy } from './stored-readiness-read'
import { USER_FACING_FORECAST_MODELS } from './contracts'
import { FORECAST_TARGET_SEMANTICS } from './identity'
import type { InteractiveForecastCapabilitySeriesSnapshot, InteractiveForecastIdentity } from './interactive-preparation'
import type { ForecastPreparationCommand } from './preparation-queue'

export const BRENT_ICE_SERIES = 'b_c1_cl'
const queueSource = 'sg2.forecast.queue'
const sha256 = /^[a-f0-9]{64}$/
type Slot = { scheduledAt: Date; historyRunId: string }
type Publication = { seriesId: string; canonicalObservationDigest: string; latestObservationDate: string }
type Scope = { actor: 'SERVICE'; environment: 'development'; resources: readonly string[]; expiresAt: Date }
type Commission = (command: ForecastPreparationCommand, deliveryKey: string) => Promise<void>
type Dependencies = {
  readEffectiveScope: () => Promise<Scope>
  readPublication: (historyRunId: string) => Promise<Publication | null>
  readReadiness: (publication: Publication) => Promise<InteractiveForecastCapabilitySeriesSnapshot>
  commission: Commission
  now?: () => number
}

const scopeError = () => Error('Scheduled Brent Forecast requires an active exact SERVICE scope in Development')
const identityKey = (variant: Pick<InteractiveForecastIdentity, 'targetSemantics' | 'modelId'>) =>
  `${variant.modelId}:${variant.targetSemantics}`
const expected = new Set(USER_FACING_FORECAST_MODELS.flatMap(modelId =>
  FORECAST_TARGET_SEMANTICS.map(targetSemantics => identityKey({ modelId, targetSemantics }))))

/** Use a committed History writer receipt for the scheduled slot and the
 * prepared-artifact reader for the same observation digest. No provider or
 * computation is reachable from this coordinator. */
export function createBrentScheduledCycle({
  readEffectiveScope, readPublication, readReadiness, commission, now = Date.now,
}: Dependencies) {
  let running = false
  async function assertScope() {
    const scope = await readEffectiveScope()
    if (scope.actor !== 'SERVICE' || scope.environment !== 'development'
      || scope.resources.length !== 1 || scope.resources[0] !== BRENT_ICE_SERIES
      || !(scope.expiresAt.getTime() > now())) throw scopeError()
  }

  return async ({ scheduledAt, historyRunId }: Slot) => {
    if (!/^[\w.:-]{1,128}$/.test(historyRunId)
      || !Number.isFinite(scheduledAt.getTime()) || scheduledAt.getTime() > now()) {
      throw Error('A valid scheduled slot and History run identity are required')
    }
    if (running) return { status: 'IN_PROGRESS' as const, committedDeliveries: 0 }
    running = true
    try {
      await assertScope()
      const publication = await readPublication(historyRunId)
      if (!publication) return { status: 'AWAITING_HISTORY' as const, committedDeliveries: 0 }
      if (publication.seriesId !== BRENT_ICE_SERIES || !sha256.test(publication.canonicalObservationDigest)
        || !Number.isFinite(Date.parse(publication.latestObservationDate))) {
        throw Error('Scheduled Brent Forecast received inconsistent History provenance')
      }
      const snapshot = await readReadiness(publication)
      if (snapshot.seriesId !== BRENT_ICE_SERIES || snapshot.sourceFrequency !== 'DAILY'
        || snapshot.sourceAvailability !== 'AVAILABLE') throw Error('Stored Brent readiness is unavailable')
      const pending = new Set(expected)
      const commands: ForecastPreparationCommand[] = []
      for (const variant of snapshot.variants) {
        if (variant.seriesId !== BRENT_ICE_SERIES || !pending.delete(identityKey(variant))
          || variant.sourceAvailability !== 'AVAILABLE' || !variant.preparedReadAuthority) {
          throw Error('Stored Brent readiness does not match the admitted portfolio')
        }
        if (!['AVAILABLE', 'STALE', 'NOT_PREPARED', 'PREPARATION_REQUIRED'].includes(variant.status)) {
          throw Error('A Brent variant is no longer admitted for maintenance')
        }
        const identity = { seriesId: BRENT_ICE_SERIES, modelId: variant.modelId, targetSemantics: variant.targetSemantics }
        if (variant.fullVerificationReadiness !== 'READY') {
          // The native queue owns the Current dependency when both are stale.
          commands.push({ ...identity, kind: 'VERIFICATION' })
        } else if (variant.currentReadiness !== 'READY') {
          commands.push({ ...identity, kind: 'CURRENT' })
        }
      }
      if (pending.size) throw Error('Stored Brent readiness is incomplete')

      await assertScope()
      for (const command of commands) {
        await assertScope()
        const deliveryKey = 'scheduled_brent_' + createHash('sha256')
          .update(JSON.stringify([scheduledAt.toISOString(), publication.canonicalObservationDigest, identityKey(command), command.kind]))
          .digest('hex')
        await commission(command, deliveryKey)
      }
      return { status: commands.length ? 'DISPATCHED' as const : 'NO_OP' as const,
        committedDeliveries: commands.length, latestObservationDate: publication.latestObservationDate }
    } finally {
      running = false
    }
  }
}

export function createNativeBrentScheduledCycle({
  delivery, ...dependencies
}: Omit<Dependencies, 'commission'> & { delivery: PlatformDeliveryPort }) {
  const binding = platformDeliveryEvidence(delivery)
  if (binding?.environment !== 'development' || binding.sourceId !== queueSource
    || binding.applicationId !== 'spendguru-forecast-source') throw scopeError()

  return createBrentScheduledCycle({
    ...dependencies,
    commission: async (command, deliveryKey) => {
      const result = await delivery.deliver({ sourceId: queueSource, payload: command, deliveryKey })
      const receipt = platformReceiptEvidence(result)
      if (receipt?.status !== 'COMMITTED' || receipt.sourceId !== queueSource || receipt.resourceId !== BRENT_ICE_SERIES
        || receipt.environment !== binding.environment || receipt.applicationId !== binding.applicationId
        || receipt.projectId !== binding.projectId || receipt.branchId !== binding.branchId
        || receipt.databaseName !== binding.databaseName || receipt.schemaDigest !== binding.schemaDigest
        || receipt.contentDigest !== operationPayloadDigest(command)
        || receipt.effectId !== result.effectId) throw Error('Scheduled Brent delivery has no matching committed receipt')
    },
  })
}


/** Adapter for the existing scheduler. An operator must supply the admitted
 * SERVICE, History reader and native queue; this module enables none of them. */
export function createStoredBrentScheduledCycle(options: {
  delivery: PlatformDeliveryPort
  readEffectiveScope: Dependencies['readEffectiveScope']
  completedHistory: Pick<ReturnType<typeof createMarketHistoryIngestion>, 'readCompletedRefresh'>
  forecastReadClient: Parameters<typeof createStoredForecastSourceReader>[0]
  forecastReadBinding: Parameters<typeof createStoredForecastSourceReader>[1]
}) {
  const readSource = createStoredForecastSourceReader(options.forecastReadClient, options.forecastReadBinding)
  return createNativeBrentScheduledCycle({
    delivery: options.delivery,
    readEffectiveScope: options.readEffectiveScope,
    readPublication: runId => options.completedHistory.readCompletedRefresh(BRENT_ICE_SERIES, runId),
    readReadiness: publication => readSource(BRENT_ICE_SERIES, (transaction, history) => {
      if (!history || storedMarketObservationDigest(history) !== publication.canonicalObservationDigest) {
        throw Error('The saved History receipt and stored Brent source disagree')
      }
      return createStoredForecastReadinessPolicy(transaction, history, BRENT_ICE_SERIES).capabilitySnapshotBySeriesId(BRENT_ICE_SERIES)
    }),
  })
}
