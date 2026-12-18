import assert from 'node:assert/strict'
import test from 'node:test'
import { BRENT_ICE_SERIES, createBrentScheduledCycle, createNativeBrentScheduledCycle } from '../lib/forecast/brent-scheduled-cycle'
import { USER_FACING_FORECAST_MODELS } from '../lib/forecast/contracts'
import { FORECAST_TARGET_SEMANTICS } from '../lib/forecast/identity'
import type { InteractiveForecastCapabilitySeriesSnapshot, InteractiveForecastCapabilityResult } from '../lib/forecast/interactive-preparation'
import type { ForecastPreparationCommand } from '../lib/forecast/preparation-queue'

const slot = { scheduledAt: new Date('2026-12-03T07:20:00Z'), historyRunId: 'native-history-20261203' }
const laterSlot = { scheduledAt: new Date('2026-12-04T07:20:00Z'), historyRunId: 'native-history-20261204' }
const published = { seriesId: BRENT_ICE_SERIES, canonicalObservationDigest: 'a'.repeat(64), latestObservationDate: '2026-12-02T00:00:00.000Z' }

function readyVariant(modelId: InteractiveForecastCapabilityResult['modelId'],
  targetSemantics: InteractiveForecastCapabilityResult['targetSemantics']): InteractiveForecastCapabilityResult {
  const targetCadence = targetSemantics === 'ROLLING_DAILY_POINT_IN_TIME' ? 'DAILY' : 'MONTHLY'
  return { seriesId: BRENT_ICE_SERIES, modelId, targetSemantics, targetCadence, sourceFrequency: 'DAILY',
    preparedReadAuthority: { sourceFrequency: 'DAILY', targetCadence, expectedHistoryFingerprint: 'b'.repeat(64) },
    sourceAvailability: 'AVAILABLE', lawfulTargetSemantics: 'LAWFUL', status: 'AVAILABLE', currentReadiness: 'READY',
    verificationReadiness: 'READY', recentVerificationReadiness: 'READY', fastVerificationReadiness: 'READY',
    fullVerificationReadiness: 'READY', predictionBandResidualCount: 20, predictionBandState: 'AVAILABLE',
    readiness: { fastReady: true, bandsReady: true, calibratedReady: true, fullReady: true, blockers: [] },
    targetedDataScope: 'SINGLE_SERIES', timingMs: 0, reason: null }
}

function scenario() {
  const committed = new Map<string, ForecastPreparationCommand>()
  const attempts: string[] = []
  const variants = USER_FACING_FORECAST_MODELS.flatMap(model => FORECAST_TARGET_SEMANTICS.map(target => readyVariant(model, target)))
  const state = { publication: published as typeof published | null, failAfter: -1, resources: [BRENT_ICE_SERIES] as string[],
    expiresAt: new Date('2026-12-05T00:00:00.000Z'), read: 0 }
  const dependencies: Parameters<typeof createBrentScheduledCycle>[0] = {
    readEffectiveScope: async () => ({ actor: 'SERVICE', environment: 'development', resources: state.resources, expiresAt: state.expiresAt }),
    readPublication: async () => { state.read++; return state.publication },
    readReadiness: async (): Promise<InteractiveForecastCapabilitySeriesSnapshot> => ({ seriesId: BRENT_ICE_SERIES, sourceFrequency: 'DAILY',
      sourceAvailability: 'AVAILABLE', status: 'AVAILABLE', reason: null, targetedDataScope: 'SINGLE_SERIES', timingMs: 0, variants }),
    commission: async (command, key) => {
      attempts.push(key)
      if (committed.size === state.failAfter) throw Error('interrupted before next receipt')
      if (committed.has(key)) assert.deepEqual(committed.get(key), command)
      else committed.set(key, command)
    },
    now: () => Date.parse('2026-12-04T10:00:00Z'),
  }
  return { committed, attempts, variants, state, dependencies, run: createBrentScheduledCycle(dependencies) }
}

test('published Brent history dispatches the 12 native Verification commands and leaves Current dependencies to the queue', async () => {
  const f = scenario()
  for (const variant of f.variants) Object.assign(variant, { status: 'STALE', currentReadiness: 'STALE', fullVerificationReadiness: 'STALE' })
  assert.deepEqual(await f.run(slot), { status: 'DISPATCHED', committedDeliveries: 12, latestObservationDate: published.latestObservationDate })
  assert.equal(f.committed.size, 12)
  assert.equal(new Set([...f.committed.values()].map(item => item.modelId + item.targetSemantics)).size, 12)
  assert([...f.committed.values()].every(item => item.seriesId === BRENT_ICE_SERIES && item.kind === 'VERIFICATION'))

  const firstKeys = [...f.attempts]
  await f.run(slot)
  assert.deepEqual(f.attempts.slice(12), firstKeys)
  assert.equal(f.committed.size, 12)
})

test('interruption resumes from committed native keys; unchanged, fully prepared history is a true no-op', async () => {
  const f = scenario()
  f.variants[0].currentReadiness = 'NOT_PREPARED'
  f.variants[1].fullVerificationReadiness = 'NOT_PREPARED'
  f.state.failAfter = 1
  await assert.rejects(f.run(slot), /interrupted/)
  assert.equal(f.committed.size, 1)
  f.state.failAfter = -1
  assert.equal((await f.run(slot)).status, 'DISPATCHED')
  assert.deepEqual([...f.committed.values()].map(item => item.kind), ['CURRENT', 'VERIFICATION'])

  f.variants[0].currentReadiness = 'READY'
  f.variants[1].fullVerificationReadiness = 'READY'
  const attempts = f.attempts.length
  assert.deepEqual(await f.run(laterSlot), { status: 'NO_OP', committedDeliveries: 0, latestObservationDate: published.latestObservationDate })
  assert.equal(f.attempts.length, attempts)

  // A FULL preparation gap still resumes when the next slot has unchanged prices.
  f.variants[1].fullVerificationReadiness = 'NOT_PREPARED'
  await f.run(laterSlot)
  assert.equal(f.committed.size, 3)
  assert.equal([...f.committed.values()].at(-1)?.kind, 'VERIFICATION')
})

test('missing publication, incomplete matrix, expired or broad scope, and overlap never enqueue', async () => {
  const f = scenario()
  f.state.resources.push('foreign_series')
  await assert.rejects(f.run(slot), /exact SERVICE scope/)
  assert.equal(f.state.read, 0)
  f.state.resources.pop()
  f.state.expiresAt = new Date('2026-12-04T09:00:00Z')
  await assert.rejects(f.run(slot), /exact SERVICE scope/)
  f.state.expiresAt = new Date('2026-12-05T00:00:00Z')
  f.state.publication = null
  assert.equal((await f.run(slot)).status, 'AWAITING_HISTORY')
  f.state.publication = published
  f.variants[0].fullVerificationReadiness = 'NOT_PREPARED'
  f.variants.pop()
  const pending = f.run(slot)
  assert.equal((await f.run(slot)).status, 'IN_PROGRESS')
  await assert.rejects(pending, /incomplete/)
  assert.equal(f.attempts.length, 0)
  assert.throws(() => createNativeBrentScheduledCycle({ ...f.dependencies,
    delivery: { deliver: async () => ({ status: 'COMMITTED', effectId: 'unverified' }) } }), /exact SERVICE scope/)
})

test('scheduled append reaches the real PostgreSQL queue, resumes a failed lease, then returns NO_OP', {
  skip: !process.env.FORECAST_BRENT_LOCAL_DATABASE_URL,
}, async () => {
  const url = new URL(process.env.FORECAST_BRENT_LOCAL_DATABASE_URL!)
  assert.equal(url.hostname, '127.0.0.1')
  assert.equal(url.pathname, '/forecast_local')
  const { PrismaClient } = await import('../generated/market-data-client')
  const { createForecastPreparationQueueService } = await import('../lib/forecast/preparation-queue')
  const { createForecastCapabilityService } = await import('../lib/forecast/capability-resolver')
  const { storedMarketObservationDigest } = await import('../lib/market-data/history-contract')
  const prisma = new PrismaClient({ datasources: { db: { url: url.href } } })
  const f = scenario()
  const rolling = f.variants.find(variant => variant.modelId === 'naive' && variant.targetSemantics === 'ROLLING_DAILY_POINT_IN_TIME')!
  const historical = Array.from({ length: 60 }, (_, day) => ({ date: new Date(Date.UTC(2026, 8, day + 1)).toISOString(), value: 100 + day }))
  const history = {
    providerSeries: { provider: { providerCode: 'MACROBOND', displayName: 'Macrobond' }, providerSeriesId: BRENT_ICE_SERIES, providerSeriesKey: BRENT_ICE_SERIES },
    frequency: 'DAILY', currency: 'USD', unit: 'USD/bbl', historical, displayName: 'Synthetic Brent fixture', source: 'Local test',
  }
  historical.push({ date: new Date(Date.UTC(2026, 8, 61)).toISOString(), value: 160 })
  f.state.publication = { seriesId: BRENT_ICE_SERIES, canonicalObservationDigest: storedMarketObservationDigest(history),
    latestObservationDate: historical.at(-1)!.date }
  const inputHistory = async () => ({ history, marketDataSource: 'postgres' as const, cacheStatus: 'hit' as const })
  const capability = createForecastCapabilityService({ resolveHistoricalSeries: inputHistory, resolveProvenance: async () => [],
    readPreparedVariants: async () => [], now: () => slot.scheduledAt })
  const nativeQueue = createForecastPreparationQueueService({ prisma, leaseMs: 60_000 })
  const committed = new Set<string>()
  const run = createBrentScheduledCycle({ ...f.dependencies,
    commission: async (command, key) => {
      if (committed.has(key)) return
      await prisma.$transaction(async transaction => {
        const admittedQueue = createForecastPreparationQueueService({ source: { transaction, authority: {
          resolveInteractiveCapability: async () => rolling,
          resolveExactCapability: capability.resolveExact,
          resolveHistoricalSeries: inputHistory,
          loadRollingHistory: async () => ({ seriesId: BRENT_ICE_SERIES, frequency: 'DAILY', points: historical,
            displayName: history.displayName, description: history.displayName, source: history.source }),
        } } })
        const result = await admittedQueue.enqueue(command, { correlationId: 'bf01cd1c-a4db-403f-9490-a2c832a2aa31' })
        assert.equal(result.state, 'QUEUED')
      })
      committed.add(key)
    },
  })
  try {
    assert.equal(await prisma.forecastPreparationJob.count(), 0, 'use only a fresh local test database')
    Object.assign(rolling, { status: 'STALE', currentReadiness: 'STALE', fullVerificationReadiness: 'STALE' })
    assert.equal((await run(slot)).status, 'DISPATCHED')
    await run(slot)
    const jobs = await prisma.forecastPreparationJob.findMany()
    assert.equal(jobs.length, 2)
    assert(jobs.every(job => job.seriesId === BRENT_ICE_SERIES && job.requestCount === 1))
    const [claimedCurrent, competingClaim] = await Promise.all([nativeQueue.claimNext('current'), nativeQueue.claimNext('other')])
    const current = claimedCurrent ?? competingClaim
    assert.ok(current)
    assert.equal(Number(Boolean(claimedCurrent)) + Number(Boolean(competingClaim)), 1)
    assert.equal(current.jobKind, 'CURRENT')
    assert.equal(jobs.find(job => job.jobKind === 'VERIFICATION')?.dependencyJobKey, current.jobKey)
    await nativeQueue.complete(current)
    rolling.currentReadiness = 'READY'

    const verification = await nativeQueue.claimNext('verification')
    assert.equal(verification?.jobKind, 'VERIFICATION')
    assert.ok(verification)
    await nativeQueue.failOrRetry(verification, Error('synthetic transient error'))
    assert.equal((await prisma.forecastPreparationJob.findUniqueOrThrow({ where: { id: verification.id } })).status, 'RETRY_WAIT')
    await prisma.forecastPreparationJob.update({ where: { id: verification.id }, data: { availableAt: new Date(0) } })
    const resumed = await nativeQueue.claimNext('verification-resume')
    assert.ok(resumed)
    assert.equal(resumed.jobKey, verification.jobKey)
    assert.equal(resumed.leaseVersion, verification.leaseVersion + 1)
    await nativeQueue.complete(resumed)
    rolling.fullVerificationReadiness = 'READY'
    assert.equal((await run(laterSlot)).status, 'NO_OP')
    assert.equal(committed.size, 1)
    assert.equal(await prisma.forecastPreparationJob.count({ where: { status: 'SUCCEEDED' } }), 2)
  } finally {
    await prisma.$disconnect()
  }
})
