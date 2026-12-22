import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Prisma } from '@prisma/client'
import type { BenchmarkCandidate, SavedBenchmark } from '../lib/benchmark/contracts'
import type { BenchmarkProviderPorts } from '../lib/benchmark/provider-scope'

process.env.MACROBOND_CLIENT_ID = 'fixture-client'
process.env.MACROBOND_CLIENT_SECRET = 'fixture-only'
const factory = import('../lib/benchmark/selection-source-write').then(module => module.createFinderSelectionSourceWrite)
const provider = { providerCode: 'MACROBOND', displayName: 'Macrobond' } as const
const seriesId = 'bls_wpu101504'
const candidate: BenchmarkCandidate = {
  candidateId: 'macrobond:' + seriesId, displayName: 'BLS fixture', description: null, provider,
  providerSeries: { provider, providerSeriesId: seriesId }, frequency: 'monthly', currency: null,
  unit: 'index', source: 'BLS', region: null,
}
const current = { actorId: 'human', organisationId: 'org' }
const transaction = {} as Prisma.TransactionClient
const request = new Request('https://finder.example/api/benchmark/selection', { method: 'POST' })

function mockSource(stages: string[], status = 200): BenchmarkProviderPorts {
  return {
    macrobond: async (target, call) => {
      const path = new URL(String(target)).pathname
      if (path === '/mbauth/connect/token') {
        stages.push('token')
        return Response.json({ access_token: 'fixture-only', expires_in: 600 })
      }
      assert.equal(path, '/v1/series/fetchentities')
      assert.equal(call?.method, 'POST')
      assert.deepEqual(JSON.parse(String(call?.body)), [{ name: seriesId }])
      stages.push('metadata')
      return Response.json([{ metadata: { Title: 'Canonical BLS metadata' } }], { status })
    },
    openai: async () => assert.fail('Selection does not call OpenAI'),
    loadMetadataClient: async () => assert.fail('Selection entity metadata comes through Source'),
  }
}

test('Selection uses existing scoped token and entity calls before entering the native write transaction', async () => {
  const stages: string[] = []
  const create = await factory
  const saved = { organizationId: 'org', providerSeries: candidate.providerSeries } as SavedBenchmark
  const select = create({
    admit: async original => { assert.equal(original, request); stages.push('admit'); return { ...current, seriesId, providerPorts: mockSource(stages) } },
    withCurrentWrite: async (original, write) => { assert.equal(original, request); stages.push('authorize write'); return write(current, transaction) },
    persist: async (value, receivedTransaction) => {
      assert.equal(receivedTransaction, transaction)
      assert.equal(value.organizationId, 'org')
      assert.equal(value.userId, 'human')
      assert.deepEqual(value.metadata, { Title: 'Canonical BLS metadata' })
      stages.push('persist')
      return saved
    },
  })
  assert.equal(await select(request, candidate), saved)
  assert.deepEqual(stages, ['admit', 'token', 'metadata', 'authorize write', 'persist'])
})

test('changed organisation after successful Source read prevents Selection persistence', async () => {
  const stages: string[] = []
  const create = await factory
  const select = create({
    admit: async () => ({ ...current, seriesId, providerPorts: mockSource(stages) }),
    withCurrentWrite: async (_original, write) => write({ ...current, organisationId: 'different' }, transaction),
    persist: async () => assert.fail('selection write after organisation change'),
  })
  await assert.rejects(select(request, candidate), { code: 'OPERATION_DENIED' })
  assert.deepEqual(stages, ['token', 'metadata'])
})

test('missing admission or a rate-limited Source does not enter the native write transaction', async () => {
  const stages: string[] = []
  const create = await factory
  let allowed = false
  const select = create({
    admit: async () => allowed ? { ...current, seriesId, providerPorts: mockSource(stages, 429) } : null,
    withCurrentWrite: async () => assert.fail('selection write without an admitted metadata result'),
  })
  await assert.rejects(select(request, candidate), { code: 'OPERATION_DENIED' })
  assert.deepEqual(stages, [])
  allowed = true
  await assert.rejects(select(request, candidate), { code: 'RATE_LIMITED' })
  assert.deepEqual(stages, ['token', 'metadata'])
})
