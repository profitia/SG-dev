import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test from 'node:test'
import {
  createPeerOperationSigner,
  hasVerifiedPeerOperation,
  peerOperationIdentityRequest,
} from '@profitia/platform-contracts/peer-operation'
import { createFinderPeerReceiver, finderPeerOperationPolicy } from '../lib/benchmark/finder-peer-operation'
import { createFinderDiscoveryReceiver, readFinderDiscoveryReceiverConfiguration } from '../lib/benchmark/finder-discovery-peer'

const key = new Uint8Array(32).fill(17)
const keyId = 'finder-fixture-key'
const policy = finderPeerOperationPolicy(keyId, key)
const organisationId = 'c1eb5b8d-43e3-48ba-8db9-43b4b1df8d3c'
const activeEnrollment = { organisationId, expiresAt: '2026-12-30T00:00:00Z' }
const time = Date.parse('2026-12-05T00:00:00Z')
const originalIdempotencyKey = 'finder_abcde12345VWXYZ78'
const underLimitIdempotencyKey = originalIdempotencyKey.slice(0, -1)
const auth = 'Bearer synthetic.fixture.value'

function outgoing(operation: string, value: unknown, idempotencyKey?: string, headers?: Record<string, string>) {
  return new Request(`${policy.targetOrigin}/api/internal/finder-peer/v1/${operation}`, {
    method: 'POST',
    headers: { authorization: auth, 'content-type': 'application/json',
      ...(idempotencyKey ? { 'idempotency-key': idempotencyKey } : {}), ...headers },
    body: JSON.stringify(value),
  })
}
const sign = createPeerOperationSigner(policy, { now: () => time })

test('Discovery preserves the signed receiver Request, native key and registered organisation', async () => {
  const operation = { kind: 'SEARCH', query: 'Brent', filters: [], limit: 8 }
  assert.equal(originalIdempotencyKey.length, 24)
  const signed = await sign(outgoing('discovery-request', operation, originalIdempotencyKey))
  let enrollmentReads = 0
  const receive = createFinderPeerReceiver({ keyId, key, now: () => time,
    readEnrollment: async origin => { assert.equal(origin, policy.sourceOrigin); enrollmentReads++; return activeEnrollment },
    execute: async input => {
      assert.equal(input.request, signed)
      assert.equal(input.organisationId, organisationId)
      assert.equal(input.operation, 'discovery-request')
      assert.equal(input.nativeDiscoveryKey, originalIdempotencyKey)
      assert.deepEqual(input.input, operation)
      assert.equal(hasVerifiedPeerOperation(input.request), true)
      assert.equal(hasVerifiedPeerOperation(input.request.clone()), false)
      assert.equal(new URL(peerOperationIdentityRequest(input.request)!.url).origin, policy.sourceOrigin)
      return new Response(null, { status: 202 })
    },
  })
  assert.equal((await receive(signed)).status, 202)
  assert.equal(enrollmentReads, 2)
})

test('a fresh signed recovery for an expired response preserves the original Discovery command and key', async () => {
  const operation = { kind: 'SEARCH', query: 'Brent', filters: [], limit: 8 }
  let now = time
  const received: string[] = []
  const receive = createFinderPeerReceiver({ keyId, key, now: () => now,
    readEnrollment: async () => activeEnrollment, execute: async input => {
      assert.ok(input.operation === 'discovery-request' || input.operation === 'discovery-recovery')
      assert.equal(input.nativeDiscoveryKey, originalIdempotencyKey)
      assert.deepEqual(input.input, operation)
      received.push(input.operation)
      if (input.operation === 'discovery-request') now += 60_000
      return Response.json({ accepted: true }, { status: 202 })
    },
  })
  const original = await sign(outgoing('discovery-request', operation, originalIdempotencyKey))
  assert.equal((await receive(original)).status, 403)
  const freshSign = createPeerOperationSigner(policy, { now: () => now })
  const recovery = await freshSign(outgoing('discovery-recovery', operation, originalIdempotencyKey))
  assert.equal((await receive(recovery)).status, 202)
  assert.deepEqual(received, ['discovery-request', 'discovery-recovery'])
})

test('the receiver rejects unsigned, tampered, foreign-scope, expired and unsupported work before execution', async () => {
  const request = await sign(outgoing('discovery-request', { kind: 'SEARCH', query: 'original' }, originalIdempotencyKey))
  const receive = createFinderPeerReceiver({ keyId, key, now: () => time,
    readEnrollment: async () => assert.fail('Registry lookup must follow verified transport and closed input'),
    execute: async () => assert.fail('No native operation may be dispatched'),
  })
  const tampered = new Request(request.url, { method: 'POST', headers: request.headers, body: '{"kind":"SEARCH","query":"changed"}' })
  assert.equal((await receive(tampered)).status, 403)
  const unsigned = outgoing('selection-read', {})
  assert.equal((await receive(unsigned)).status, 403)
  assert.equal((await receive(await sign(outgoing('selection-read', { organisationId })))).status, 400)
  assert.equal((await receive(await sign(outgoing('discovery-request', { kind: 'METADATA' }, 'different_valid_key')))).status, 400)
  assert.equal(underLimitIdempotencyKey.length, 23)
  assert.equal((await receive(await sign(outgoing('discovery-request', { kind: 'METADATA' }, underLimitIdempotencyKey)))).status, 400)
  assert.equal((await receive(new Request(request.url))).status, 405)
  assert.equal((await receive(outgoing('other', {}))).status, 404)
  await assert.rejects(sign(outgoing('market-analytics?seriesId=foreign', { seriesName: 'b_c1_cl' })))
  const expiredReceiver = createFinderPeerReceiver({ keyId, key, now: () => time + 60_000,
    readEnrollment: async () => assert.fail('Expired proof cannot trigger a registry lookup'),
    execute: async () => assert.fail('Expired proof cannot trigger native work'),
  })
  assert.equal((await expiredReceiver(request)).status, 403)
})

test('a Selection parser load failure is unavailable and cannot reach enrollment or native writes', async () => {
  let imports = 0
  let enrollmentReads = 0
  let dispatched = 0
  const hook = registerHooks({
    resolve(specifier, context, nextResolve) {
      if (specifier === './selection-handlers' && context.parentURL?.endsWith('/finder-peer-operation.ts')) {
        imports++
        throw new Error('test-only module load failure')
      }
      return nextResolve(specifier, context)
    },
  })
  try {
    const receive = createFinderPeerReceiver({ keyId, key, now: () => time,
      readEnrollment: async () => { enrollmentReads++; return activeEnrollment },
      execute: async () => { dispatched++; return new Response(null, { status: 201 }) },
    })
    const unsigned = outgoing('selection-write', {}, originalIdempotencyKey)
    assert.equal((await receive(unsigned)).status, 403)
    assert.equal(imports, 0)

    const signed = await sign(outgoing('selection-write', {}, originalIdempotencyKey))
    const unavailable = await receive(signed)
    assert.equal(unavailable.status, 503)
    assert.deepEqual(await unavailable.json(), { error: 'Finder operation unavailable.' })
    assert.equal(imports, 1)
    assert.equal(enrollmentReads, 0)
    assert.equal(dispatched, 0)
  } finally {
    hook.deregister()
  }
})

test('known selection and market operations preserve their read or write input contract', async () => {
  const seen: string[] = []
  const receive = createFinderPeerReceiver({ keyId, key, now: () => time,
    readEnrollment: async () => activeEnrollment, execute: async input => {
      seen.push(input.operation)
      if (input.operation === 'market-preview' || input.operation === 'market-analytics') {
        assert.deepEqual(input.input, { seriesName: 'b_c1_cl', range: '1Y' })
        assert.equal('nativeDiscoveryKey' in input, false)
        assert.equal('selectionTransportCorrelationKey' in input, false)
      }
      if (input.operation === 'selection-write') {
        assert.equal(input.selectionTransportCorrelationKey, originalIdempotencyKey)
        assert.equal('idempotencyKey' in input, false)
        assert.equal('nativeDiscoveryKey' in input, false)
      }
      return new Response(null, { status: 200 })
    },
  })
  const provider = { providerCode: 'MACROBOND', displayName: 'Macrobond' }
  const candidate = { candidateId: 'brent', displayName: 'Brent', description: null, provider,
    providerSeries: { provider, providerSeriesId: 'b_c1_cl' }, frequency: null, currency: null, unit: null, source: null, region: null }
  for (const [operation, value, idempotencyKey] of [
    ['selection-read', {}], ['selection-write', { candidate }, originalIdempotencyKey],
    ['market-preview', { seriesName: 'b_c1_cl' }], ['market-analytics', { seriesName: 'b_c1_cl' }],
    ['discovery-result', { requestId: 'dcdd91b0-c49a-4935-9d76-864e5f447607' }],
  ] as const) {
    assert.equal((await receive(await sign(outgoing(operation, value, idempotencyKey)))).status, 200)
  }
  assert.equal((await receive(await sign(outgoing('selection-write', {
    candidate: { ...candidate, organisationId },
  }, originalIdempotencyKey)))).status, 400)
  assert.deepEqual(seen, ['selection-read', 'selection-write', 'market-preview', 'market-analytics', 'discovery-result'])
})

test('a late native result is withheld when the origin enrollment changes or the proof expires', async () => {
  for (const failure of ['revoked', 'changed-org', 'expired-proof']) {
    let now = time
    let current: typeof activeEnrollment | null = activeEnrollment
    let dispatched = 0
    const signed = await sign(outgoing('market-preview', { seriesName: 'b_c1_cl' }))
    const receive = createFinderPeerReceiver({ keyId, key, now: () => now,
      readEnrollment: async () => current, execute: async () => {
        dispatched++
        if (failure === 'revoked') current = null
        if (failure === 'changed-org') current = { ...activeEnrollment, organisationId: 'dcdd91b0-c49a-4935-9d76-864e5f447607' }
        if (failure === 'expired-proof') now = time + 60_000
        return Response.json({ protected: 'fixture' })
      },
    })
    const response = await receive(signed)
    assert.equal(response.status, 403)
    assert.equal(dispatched, 1)
    assert.deepEqual(await response.json(), { error: 'Finder operation unavailable.' })
  }
})

test('the configured Discovery receiver binds the native call to the current SQL enrollment and drops omitted operations', async () => {
  const env = {
    TARGET_ENVIRONMENT: 'development', PROFITIA_FINDER_DISCOVERY_PEER_ENABLED: 'true',
    PROFITIA_FINDER_DISCOVERY_PEER_KEY_ID: keyId,
    PROFITIA_FINDER_DISCOVERY_PEER_HMAC_KEY: Buffer.from(key).toString('base64url'),
    PROFITIA_FINDER_DISCOVERY_PEER_COMPONENT_KEY_ID: 'fixture-component-key',
    PROFITIA_FINDER_DISCOVERY_PEER_CALLER_DEPLOYMENT_ID: 'fixture-caller',
    PROFITIA_FINDER_DISCOVERY_PEER_CALLER_CONFIGURATION_VERSION: 'fixture-caller-v1',
  }
  const release = { deploymentId: 'fixture-receiver', configurationVersion: 'fixture-receiver-v1' }
  assert.equal(readFinderDiscoveryReceiverConfiguration({}, release), undefined)
  assert.throws(() => readFinderDiscoveryReceiverConfiguration({ ...env, TARGET_ENVIRONMENT: 'staging' }, release))
  const config = readFinderDiscoveryReceiverConfiguration(env, release)!
  const signCurrent = createPeerOperationSigner(policy)
  const requestId = 'dcdd91b0-c49a-4935-9d76-864e5f447607'
  const signedResult = await signCurrent(outgoing('discovery-result', { requestId }))
  let reads = 0
  let invocations = 0
  let replaceBinding = false
  const receive = createFinderDiscoveryReceiver(config, read => read(async (_sql, values) => {
    reads++
    const [sourceOrigin, targetOrigin, method, path, operation, transportKeyId] = values!
    const transactionId = String(reads)
    return { rows: [{ transaction_id: transactionId, descriptor: {
      sourceOrigin, targetOrigin, method, path, operation, transportKeyId, organisationId, transactionId,
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
      contract: { id: 'profitia.codespace-discovery-peer', version: '1.0.0', schemaDigest: config.policy.schemaDigest },
      binding: { id: '0eb1963c-6e8f-43ee-8bf6-e654f6db962c', version: replaceBinding && reads % 2 === 0 ? '2' : '1', sourceRef: 'SYNTHETIC_ONLY' },
      caller: { componentId: 'sg2-finder-private-preview', applicationId: 'sg2-finder-private-preview',
        loginRole: 'sg2_finder_preview_development', componentKeyId: config.policy.callerComponentKeyId,
        deploymentId: config.policy.callerDeploymentId, configurationVersion: config.policy.callerConfigurationVersion },
      receiver: { applicationId: 'spendguru', loginRole: 'sg2_private_development_runtime', ...release },
    } }] }
  }), async admission => {
    assert.equal(admission.request, signedResult)
    return {
      execute: async () => assert.fail('Read cannot admit a request'),
      recoverAccepted: async () => assert.fail('Read cannot recover an intent'),
      readAcceptedResult: async (request, organisation, result) => {
        invocations++
        assert.equal(request, signedResult)
        assert.equal(organisation, organisationId)
        assert.equal(result, requestId)
        return Response.json({ items: [] })
      },
    }
  })
  assert.equal((await receive(await signCurrent(outgoing('selection-read', {})))).status, 404)
  assert.equal((await receive(outgoing('discovery-result', { requestId }))).status, 403)
  assert.equal(reads, 0)
  assert.equal((await receive(signedResult)).status, 200)
  replaceBinding = true
  assert.equal((await receive(signedResult)).status, 403)
  assert.equal(reads, 4)
  assert.equal(invocations, 2)
})
