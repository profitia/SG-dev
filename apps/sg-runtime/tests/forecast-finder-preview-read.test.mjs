import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createSg2ReadAuthenticator } from '../lib/platform/preview-peer-read.ts'

const target = 'https://sg2-development-runtime.onrender.com'
const peer = 'https://improved-zebra-r4jj9q55w56jcx9wx-3671.app.github.dev'
const issuer = 'https://sg2-fixture.clerk.accounts.dev'
const organisationId = 'c86a3c75-603e-4e27-b6ef-46234c4faaf6'
const otherOrganisation = '03523f6d-14b6-4b2d-8617-e38884827271'
const userId = '63043b1a-30ad-43ae-b1de-e4625c98586e'
const now = Date.parse('2026-12-01T10:00:00Z')
const expiry = '2026-12-01T10:00:30.000Z'
const routes = new Map([
  ['/api/benchmark/analytics-eligibility', { locale: 'pl' }],
  ['/api/benchmark/forecast/verification', { model: 'naive', targetBasis: 'POINT_IN_TIME',
    verificationScope: 'FAST', sourceFrequency: 'DAILY', targetCadence: 'DAILY' }],
  ['/api/internal/forecast/capability', { modelId: 'naive', targetSemantics: 'ROLLING_DAILY_POINT_IN_TIME' }],
  ['/api/internal/forecast/readiness', {}],
])

function request(path, selection = {}, { origin = peer, method = 'GET', organisation = organisationId, headers = {} } = {}) {
  const url = new URL(path, target)
  url.search = new URLSearchParams({ seriesId: 'b_c1_cl', organisationId: organisation, ...selection })
  const payload = Buffer.from(JSON.stringify({ azp: origin })).toString('base64url')
  return new Request(url, { method, headers: { authorization: `Bearer e30.${payload}.fixture`, ...headers } })
}

function setup({ enabled = true, registration = { organisationId, expiresAt: expiry }, revoked = false } = {}) {
  let lookups = 0
  const client = {
    authenticateRequest: async (req, config) => {
      const { azp } = JSON.parse(Buffer.from(req.headers.get('authorization').split('.')[1], 'base64url'))
      if (!config.authorizedParties.includes(azp)) return null
      return { status: 'signed-in', isAuthenticated: true, toAuth: () => ({ isAuthenticated: true, tokenType: 'session_token',
        userId: 'user_fixture', sessionId: 'session_fixture', sessionClaims: { azp, iss: issuer, sub: 'user_fixture',
          sid: 'session_fixture', exp: now / 1000 + 300 } }) }
    },
    sessions: { getSession: async () => ({ id: 'session_fixture', userId: 'user_fixture',
      status: revoked ? 'revoked' : 'active', expireAt: now + 240_000, abandonAt: now + 240_000 }) },
    users: { getUser: async () => ({ id: 'user_fixture', banned: false, locked: false, deprovisioned: false }) },
  }
  const auth = createSg2ReadAuthenticator({
    application: { appId: 'spendguru', issuer, authorizedParties: [target], environment: 'development',
      requestBoundary: { publicOrigins: [target], internalOrigins: ['http://localhost:10000'] } },
    client, now: () => now,
    resolveBinding: async key => ({ ...key, userId, status: 'ACTIVE', version: '1', sourceRef: 'fixture',
      expiresAt: '2026-12-01T11:00:00Z' }),
  }, [], async () => { lookups++; return registration }, enabled)
  return { auth, lookups: () => lookups }
}

for (const [path, selection] of routes) {
  test(`admits the scoped read through the E1 peer authenticator: ${path}`, async () => {
    const { auth, lookups } = setup()
    const actor = await auth(request(path, selection))
    assert.equal(actor.kind, 'HUMAN')
    assert.equal(actor.userId, userId)
    assert.equal(actor.expiresAt, expiry)
    assert.equal(lookups(), 1)
  })
}

test('admits FULL with the same registered E1 read setup', async () => {
  const path = '/api/benchmark/forecast/verification'
  const selection = { ...routes.get(path), verificationScope: 'FULL' }
  assert.equal((await setup().auth(request(path, selection))).kind, 'HUMAN')
  assert.equal(await setup({ revoked: true }).auth(request(path, selection)), null)
})

test('disabled by default for the four new routes', async () => {
  const { auth, lookups } = setup({ enabled: false })
  for (const [path, selection] of routes) assert.equal(await auth(request(path, selection)), null)
  assert.equal(lookups(), 0)
})

test('preserves the two existing registered reads with the new scope disabled', async () => {
  const { auth } = setup({ enabled: false })
  assert.ok(await auth(request('/api/benchmark/analytics-series', { range: '1M' })))
  assert.ok(await auth(request('/api/benchmark/forecast/current', { model: 'naive', targetBasis: 'POINT_IN_TIME' })))
})

for (const [label, candidate] of [
  ['foreign exact origin', request('/api/internal/forecast/readiness', {}, { origin: 'https://another-codespace-3671.app.github.dev' })],
  ['foreign organisation', request('/api/internal/forecast/readiness', {}, { organisation: otherOrganisation })],
  ['other benchmark', request('/api/internal/forecast/readiness', { seriesId: 'hg_c1_cl' })],
  ['warmup', request('/api/benchmark/analytics-eligibility', { locale: 'pl', warmup: 'single' })],
  ['RECENT', request('/api/benchmark/forecast/verification', { ...routes.get('/api/benchmark/forecast/verification'), verificationScope: 'RECENT' })],
  ['direct forecast.request', request('/api/benchmark/forecast/requests', {}, { method: 'POST' })],
  ['POST to a read route', request('/api/benchmark/forecast/verification', routes.get('/api/benchmark/forecast/verification'), { method: 'POST' })],
  ['cookie forwarding', request('/api/internal/forecast/readiness', {}, { headers: { cookie: 'session=fixture' } })],
]) {
  test(`denies ${label}`, async () => assert.equal(await setup().auth(candidate), null))
}

test('denies a repeated organisation parameter', async () => {
  const url = new URL(request('/api/internal/forecast/readiness').url)
  url.searchParams.append('organisationId', organisationId)
  assert.equal(await setup().auth(new Request(url, { headers: request('/api/internal/forecast/readiness').headers })), null)
})

test('denies missing or expired registry and a revoked session', async () => {
  const read = request('/api/internal/forecast/readiness')
  assert.equal(await setup({ registration: null }).auth(read), null)
  assert.equal(await setup({ registration: { organisationId, expiresAt: '2026-12-01T09:00:00Z' } }).auth(read), null)
  assert.equal(await setup({ revoked: true }).auth(read), null)
})
