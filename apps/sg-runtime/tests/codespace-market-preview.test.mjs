import assert from 'node:assert/strict'
import test from 'node:test'
import { calculateMarketPreview, createCodespaceMarketHandler, readCodespaceMarketConfiguration } from '../scripts/run-codespace-market-preview.mjs'

const env = {
  CODESPACES: 'true',
  CODESPACE_NAME: 'forecast-fixture',
  GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN: 'app.github.dev',
  C04_CLERK_PUBLISHABLE_KEY: 'pk_test_' + Buffer.from('fixture.clerk.accounts.dev$').toString('base64url'),
  C04_ORGANISATION_ID: '11111111-1111-4111-8111-111111111111',
  C04_SERIES_ID: 'b_c1_cl',
}
const config = readCodespaceMarketConfiguration(env)
const history = {
  providerSeries: { providerSeriesId: config.seriesId, provider: { providerCode: 'MACROBOND', displayName: 'Macrobond' } },
  unit: 'USD/bbl', currency: 'USD', frequency: 'Daily',
  historical: Array.from({ length: 35 }, (_, i) => ({ date: new Date(Date.UTC(2026, 8, i + 1)).toISOString(), value: 66 + i })),
}
const latest = history.historical.at(-1).date.slice(0, 10)
const current = {
  status: 'AVAILABLE', model: { id: 'naive' },
  benchmark: { providerSeriesId: config.seriesId, unit: history.unit, currency: 'USD', frequency: 'DAILY' },
  audit: { generatedAt: '2026-10-06T09:00:00.000Z', sourceLatestObservationDate: latest, sourceHistoryFingerprint: 'a'.repeat(64) },
  path: [{ date: '2026-10-05', pointForecast: 100 }, { date: '2026-10-06', pointForecast: 101 }],
}
const authorised = { headers: { Authorization: 'Bearer fixture.payload.signature' } }

test('Preview configuration validates the exact forwarded origin and accepts only a Development public key', () => {
  assert.equal(config.origin, 'https://forecast-fixture-3671.app.github.dev')
  for (const changes of [{ CODESPACES: 'false' }, { CODESPACE_NAME: 'foreign.example' },
    { GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN: 'foreign.test' }, { C04_ORGANISATION_ID: '' },
    { C04_CLERK_PUBLISHABLE_KEY: 'pk_live_x' }, { C04_CLERK_PUBLISHABLE_KEY: 'pk_test_' + Buffer.from('foreign.test$').toString('base64url') }]) {
    assert.throws(() => readCodespaceMarketConfiguration({ ...env, ...changes }), /Invalid/)
  }
})

test('the calculation uses the latest observed value, the next forecast date and at most 30 observations', () => {
  const outcome = calculateMarketPreview(history, current, config.seriesId)
  assert.equal(outcome.changePercent, 1)
  assert.equal(outcome.observations.length, 30)
  assert.equal(outcome.observations.at(-1).date, latest)
  assert.equal(outcome.forecast.date, '2026-10-06')
  assert.match(outcome.inputFingerprint, /^[0-9a-f]{64}$/)
  assert.equal(calculateMarketPreview(history, current, config.seriesId).inputFingerprint, outcome.inputFingerprint)
  for (const forecast of [{ ...current, status: 'NOT_AVAILABLE' },
    { ...current, benchmark: { ...current.benchmark, unit: 'EUR/bbl' } },
    { ...current, benchmark: { ...current.benchmark, providerSeriesId: 'different' } },
    { ...current, audit: { ...current.audit, sourceLatestObservationDate: '2026-09-02' } },
    { ...current, path: [current.path[0]] }]) assert.equal(calculateMarketPreview(history, forecast, config.seriesId), null)
})

test('a page or unauthorized request causes no upstream access and the data request reuses the two pinned projections', async () => {
  const publications = []
  const handler = createCodespaceMarketHandler(config, 'fixture-revision', async (request, publication) => {
    assert.equal(request.headers.get('authorization'), authorised.headers.Authorization)
    publications.push(publication)
    return publication.feature === 'market' ? history : current
  })
  const page = await handler(new Request(config.origin))
  assert.equal(page.status, 200)
  assert.match(await page.text(), /Forecasts · dane rynkowe/)
  const csp = page.headers.get('content-security-policy')
  assert.match(csp, /frame-ancestors 'none'/)
  assert.ok(csp.includes("script-src 'self' " + config.issuer + " https://cdn.protect.clerk.com;"))
  assert.ok(csp.includes("connect-src 'self' " + config.issuer + " https://*.client.protect.clerk.com:*;"))
  assert.ok(csp.includes("worker-src 'self' blob:;"))
  const client = await handler(new Request(config.origin + '/preview.js'))
  assert.match(await client.text(), /ClerkUI: window\.__internal_ClerkUICtor/)
  assert.equal((await handler(new Request(config.origin + '/data'))).status, 401)
  assert.equal((await handler(new Request(config.origin + '/data?seriesId=foreign', authorised))).status, 404)
  assert.equal((await handler(new Request(config.origin + '/data', { ...authorised, method: 'POST' }))).status, 405)
  assert.equal((await handler(new Request('https://foreign.test/data', authorised))).status, 404)
  assert.equal(publications.length, 0)

  const result = await handler(new Request(config.origin + '/data', authorised))
  assert.equal(result.status, 200)
  assert.equal(result.headers.get('cache-control'), 'private, no-store')
  const body = await result.json()
  assert.equal(body.revision, 'fixture-revision')
  assert.equal(body.changePercent, 1)
  assert.deepEqual(publications.map(p => [p.path, p.resource, p.parameters.get('organisationId')]), [
    ['/api/benchmark/analytics-series', 'market-analytics:b_c1_cl', config.organisationId],
    ['/api/benchmark/forecast/current', 'forecast-current:b_c1_cl:naive:POINT_IN_TIME:DAILY:DAILY', config.organisationId],
  ])
  assert(publications.every(p => p.configuration.origin === 'https://sg2-development-runtime.onrender.com'))
  assert.equal(publications[0].parameters.get('range'), '1M')
})

test('an unavailable forecast or upstream failure returns only a generic error', async () => {
  const unavailable = createCodespaceMarketHandler(config, 'fixture', async (_request, publication) =>
    publication.feature === 'market' ? history : { status: 'NOT_AVAILABLE' })
  const result = await unavailable(new Request(config.origin + '/data', authorised))
  assert.equal(result.status, 409)
  assert.deepEqual(Object.keys(await result.json()), ['error'])
  const upstreamFailure = createCodespaceMarketHandler(config, 'fixture', async () => { throw Error('internal provider detail') })
  const failure = await upstreamFailure(new Request(config.origin + '/data', authorised))
  assert.equal(failure.status, 503)
  assert.doesNotMatch(await failure.text(), /provider detail/)
})
