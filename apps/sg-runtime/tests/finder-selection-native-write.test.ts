import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Prisma } from '@prisma/client'
import { OPERATION_CONTRACT, OperationDenied, type OperationContext, type OperationExecutor } from '@profitia/platform-contracts/operation-context'
import { NextRequest } from 'next/server'
import type { BenchmarkCandidate } from '../lib/benchmark/contracts'

process.env.MACROBOND_CLIENT_ID = 'fixture-client'
process.env.MACROBOND_CLIENT_SECRET = 'fixture-only'
const handlers = import('../lib/benchmark/runtime-handlers').then(module => module.createRuntimeBenchmarkSelectionHandlers)

const organisationId = '51f02148-e904-4bf8-9838-64d03ffa09c2'
const otherOrganisationId = '7c338098-d58f-4e16-9418-2410106b7284'
const userId = 'current-human'
const seriesId = 'bls_wpu101504'
const provider = { providerCode: 'MACROBOND', displayName: 'Macrobond' } as const
const candidate: BenchmarkCandidate = {
  candidateId: 'macrobond:' + seriesId, displayName: 'BLS fixture', description: null, provider,
  providerSeries: { provider, providerSeriesId: seriesId }, frequency: 'monthly', currency: null,
  unit: 'index', source: 'BLS', region: null,
}

async function fixture(options: {
  queryOrganisation?: string
  payload?: object
  sourceOrganisation?: string
  sourceStatus?: number
  denySource?: boolean
  denyWrite?: boolean
  writeContext?: Partial<OperationContext>
} = {}) {
  const stages: string[] = []
  const url = new URL('https://finder.example/api/benchmark/selection')
  if (options.queryOrganisation) url.searchParams.set('organisationId', options.queryOrganisation)
  const payload = options.payload ?? { candidate }
  const request = new NextRequest(url, { method: 'POST', body: JSON.stringify(payload) })
  const createdAt = new Date('2026-01-01T00:00:00Z')
  const mapping = {
    id: 'existing-mapping', organizationId: organisationId, businessBenchmarkId: 'benchmark',
    title: candidate.displayName, providerDisplayName: provider.displayName, providerSeriesId: seriesId,
    frequency: candidate.frequency, unit: candidate.unit, createdAt,
    businessBenchmark: { id: 'benchmark', displayName: candidate.displayName, selections: [{ id: 'saved', organizationId: organisationId, createdAt }] },
  }
  const transaction = {
    benchmarkProviderMapping: {
      async findUnique({ where }: { where: unknown }) {
        assert.deepEqual(where, { organizationId_providerCode_providerSeriesId: { organizationId: organisationId, providerCode: 'MACROBOND', providerSeriesId: seriesId } })
        stages.push('find')
        return mapping
      },
      async findUniqueOrThrow() { return mapping },
    },
    organizationBenchmarkSelection: {
      async upsert({ create }: { create: { createdByUserId: string; organizationId: string } }) {
        assert.equal(create.createdByUserId, userId)
        assert.equal(create.organizationId, organisationId)
        stages.push('save')
      },
    },
  } as unknown as Prisma.TransactionClient
  const executor: OperationExecutor<Prisma.TransactionClient> = {
    contract: OPERATION_CONTRACT,
    async execute(input, action) {
      assert.equal(input.request, request)
      assert.equal(input.operation, 'benchmark.selection.write')
      assert.equal(input.organisationId, organisationId)
      assert.equal(input.resourceId, 'benchmark-selections:' + organisationId)
      assert.equal(input.idempotencyKey, undefined)
      assert.deepEqual(input.payload, payload)
      stages.push('native authorization')
      if (options.denyWrite) throw new OperationDenied('ACCESS_BASIS_INVALID')
      const context = { actorKind: 'HUMAN', subjectUserId: userId, organisationId, ...options.writeContext } as OperationContext
      const value = await action(context, transaction)
      return { value, decision: 'ALLOW', decisionId: 'test', contractId: OPERATION_CONTRACT.id, contractVersion: OPERATION_CONTRACT.version }
    },
  }
  const create = await handlers
  const routes = create(() => ({
    provider: 'clerk', executor, defaultOrganisationId: otherOrganisationId,
    currentOrganisation: async () => ({ userId, organisationId, expiresAt: '2027-01-01T00:00:00Z' }),
  }), undefined, async (original, input, expectedOrganisation) => {
    assert.equal(original, request)
    assert.deepEqual(input, candidate)
    assert.equal(expectedOrganisation, organisationId)
    stages.push('source admission')
    if (options.denySource) return null
    return {
      actorId: userId, organisationId: options.sourceOrganisation ?? organisationId, seriesId,
      providerPorts: {
        async macrobond(target, call) {
          const path = new URL(String(target)).pathname
          if (path === '/mbauth/connect/token') {
            stages.push('token')
            return Response.json({ access_token: 'fixture-only', expires_in: 600 })
          }
          assert.equal(path, '/v1/series/fetchentities')
          assert.deepEqual(JSON.parse(String(call?.body)), [{ name: seriesId }])
          stages.push('metadata')
          return Response.json([{ metadata: { Title: 'Canonical BLS metadata' } }], { status: options.sourceStatus ?? 200 })
        },
        openai: async () => assert.fail('Unexpected OpenAI call'),
        loadMetadataClient: async () => assert.fail('Unexpected metadata client'),
      },
    }
  })
  return { stages, response: await routes.POST(request) }
}

test('Selection POST reads through admitted Source before the native commit for the bound organisation', async () => {
  const { stages, response } = await fixture()
  assert.equal(response.status, 201)
  assert.equal(response.headers.get('Cache-Control'), 'private, no-store')
  assert.equal((await response.json()).selectionId, 'saved')
  assert.deepEqual(stages, ['source admission', 'token', 'metadata', 'native authorization', 'find', 'save'])
})

test('caller organisation and invalid body do not enter Source', async () => {
  for (const [options, status] of [[{ queryOrganisation: otherOrganisationId }, 403], [{ payload: { candidate: {} } }, 400]] as const) {
    const { response, stages } = await fixture(options)
    assert.equal(response.status, status)
    assert.deepEqual(stages, [])
  }
})

test('denied Source, cross-organisation admission and provider 429 never reach the write host', async () => {
  for (const options of [{ denySource: true }, { sourceOrganisation: otherOrganisationId }]) {
    const { response, stages } = await fixture(options)
    assert.equal(response.status, 403)
    assert.deepEqual(stages, ['source admission'])
  }
  const { response, stages } = await fixture({ sourceStatus: 429 })
  assert.equal(response.status, 429)
  assert.deepEqual(stages, ['source admission', 'token', 'metadata'])
})

test('native revocation or a changed actor, organisation or actor kind prevents the write', async () => {
  for (const options of [
    { denyWrite: true }, { writeContext: { subjectUserId: 'different-human' } },
    { writeContext: { organisationId: otherOrganisationId } }, { writeContext: { actorKind: 'SERVICE' as const } },
  ]) {
    const { response, stages } = await fixture(options)
    assert.equal(response.status, 403)
    assert.deepEqual(stages, ['source admission', 'token', 'metadata', 'native authorization'])
  }
})

test('a configured Source write cannot fall back to demo', async () => {
  const create = await handlers
  const routes = create(() => ({ provider: 'legacy_demo' }), {
    GET: async () => assert.fail('Unexpected GET'),
    POST: async () => assert.fail('Unexpected legacy write'),
  }, async () => assert.fail('Source called without native runtime'))
  const response = await routes.POST(new NextRequest('https://finder.example/api/benchmark/selection', { method: 'POST' }))
  assert.equal(response.status, 503)
})
