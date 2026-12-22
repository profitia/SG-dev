import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readForecastFinderPreview } from '../lib/platform/forecast-finder-preview-transport.ts'

const preview = 'https://improved-zebra-r4jj9q55w56jcx9wx-3671.app.github.dev'
const runtime = 'https://sg2-development-runtime.onrender.com'
const organisation = 'c86a3c75-603e-4e27-b6ef-46234c4faaf6'
const otherOrganisation = '03523f6d-14b6-4b2d-8617-e38884827271'
const enabled = { CODESPACES: 'true', PROFITIA_CODESPACE_FORECAST_FINDER_ENABLED: 'true',
  CODESPACE_NAME: 'improved-zebra-r4jj9q55w56jcx9wx', GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN: 'app.github.dev',
  C04_ORGANISATION_ID: organisation }
const eligibility = '/api/benchmark/analytics-eligibility'
const verification = '/api/benchmark/forecast/verification'
const daily = { model: 'naive', targetBasis: 'POINT_IN_TIME', sourceFrequency: 'DAILY', targetCadence: 'DAILY' }
function chartPayload(organisationalScope = organisation) {
  const url = new URL('https://sg2-development-dashboard.onrender.com/pl')
  url.search = new URLSearchParams({ embed:'1', variantId:'forecast-portfolio-v3', showForecast:'false',
    preparedReadsOnly:'1', seriesId:'b_c1_cl', range:'1Y', organisationId:organisationalScope })
  return { eligible: true, analyticsUrl: url.href, forecastPortfolioEnabled:true }
}
const common = {
  'x-profitia-operation-contract': 'profitia.operation-context@1.0.0',
  'x-profitia-application': 'spendguru', 'x-profitia-environment': 'development',
}
function request(path, query, method = 'GET', origin = preview) {
  const url = new URL(path, origin)
  url.search = new URLSearchParams({ seriesId: 'b_c1_cl', ...query })
  return new Request(url, { method, headers: { authorization: 'Bearer fixture.payload.signature',
    cookie: 'fixture=never-forward', 'x-proxy-extra': 'never-forward' } })
}
for (const [path, query, feature, projection, resource] of [
  ['/api/benchmark/analytics-series', { range: '1Y' }, 'market', 'sg2-stored-market-analytics-v1', 'market-analytics:b_c1_cl'],
  ['/api/benchmark/forecast/current', daily, 'forecast', 'sg2-stored-current-v2', 'forecast-current:b_c1_cl:naive:POINT_IN_TIME:DAILY:DAILY'],
  [verification, { ...daily, verificationScope: 'FAST' }, 'forecast','sg2-stored-verification-v1', 'forecast-verification:b_c1_cl:naive:POINT_IN_TIME:FAST:DAILY:DAILY'],
  ['/api/internal/forecast/capability', { modelId: 'naive', targetSemantics: 'ROLLING_DAILY_POINT_IN_TIME' }, 'forecast',
    'sg2-stored-readiness-v1', 'forecast-capability:b_c1_cl:naive:ROLLING_DAILY_POINT_IN_TIME'],
  ['/api/internal/forecast/readiness', {}, 'forecast', 'sg2-stored-readiness-v1', 'forecast-readiness:b_c1_cl'],
]) {
  test(`relays the authorised ${path} and preserves its scoped receipt`, async () => {
    const resourceHeader = `x-profitia-${feature}-resource`
    const response = await readForecastFinderPreview(request(path, { ...query, organisationId: organisation }), enabled, async (url, init) => {
      assert.equal(url.origin, runtime)
      assert.equal(url.pathname, path)
      assert.equal(url.searchParams.get('organisationId'), organisation)
      assert.equal(init.method, 'GET')
      assert.equal(init.redirect, 'manual')
      assert.deepEqual([...new Headers(init.headers).keys()], ['authorization'])
      return Response.json({ fixture: true }, { headers: { ...common, [resourceHeader]: resource,
        [`x-profitia-${feature}-projection`]: projection, 'set-cookie': 'not-for-preview' } })
    })
    assert.equal(response.status, 200)
    assert.equal(response.headers.get(resourceHeader), resource)
    assert.equal(response.headers.has('set-cookie'), false)
    assert.equal(response.headers.get('cache-control'), 'private, no-store')
    assert.deepEqual(await response.json(), { fixture: true })
  })
}
test('uses the existing configured organisation for the Finder eligibility request', async () => {
  const response = await readForecastFinderPreview(request(eligibility, { locale: 'pl' }), enabled, async url => {
    assert.equal(url.origin, runtime)
    assert.equal(url.pathname, eligibility)
    assert.equal(url.searchParams.get('organisationId'), organisation)
    return Response.json(chartPayload())
  })
  assert.equal(response.status, 200)
})
test('keeps all ordinary hosts on their existing handlers', () => {
  const req = request(eligibility, { locale: 'pl' })
  for (const env of [{}, { ...enabled, CODESPACE_NAME: 'other' }, { ...enabled, PROFITIA_CODESPACE_FORECAST_FINDER_ENABLED: 'false' }]) {
    assert.equal(readForecastFinderPreview(req, env), undefined)
  }
})
for (const [label, candidate, status] of [
  ['another tenant', request(eligibility, { locale: 'pl', organisationId: otherOrganisation }), 403],
  ['foreign origin', request(eligibility, { locale: 'pl' }, 'GET', 'https://other.example'), 404],
  ['warmup', request(eligibility, { locale: 'pl', warmup: 'single' }), 400],
  ['other series', request(eligibility, { locale: 'pl', seriesId: 'hg_c1_cl' }), 400],
  ['RECENT', request(verification, { ...daily, verificationScope: 'RECENT' }), 400],
  ['POST', request(verification, daily, 'POST'), 405],
  ['a command path', request('/api/benchmark/forecast/requests', daily, 'POST'), 404],
]) {
  test(`denies ${label} before any upstream call`, async () => {
    const response = await readForecastFinderPreview(candidate, enabled, async () => assert.fail('Unexpected upstream call'))
    assert.equal(response.status, status)
  })
}
test('preserves revocation and rejects a redirect or mismatched native receipt', async () => {
  const req = request(verification, { ...daily, verificationScope: 'FAST' })
  for (const [factory, status] of [
    [() => new Response(null, { status: 401 }), 401],
    [() => Response.redirect('https://unrelated.example', 302), 503],
    [() => Response.json({ fixture: true }, { headers: common }), 503],
  ]) {
    const response = await readForecastFinderPreview(req, enabled, async () => factory())
    assert.equal(response.status, status)
  }
})

test('rejects a wrong-tenant or warmup-enabled eligibility response', async () => {
  const pending = request(eligibility, { locale: 'pl' })
  for (const payload of [chartPayload(otherOrganisation),
    { ...chartPayload(), analyticsUrl: chartPayload().analyticsUrl + '&warmup=single' }]) {
    const response = await readForecastFinderPreview(pending, enabled, async () => Response.json(payload))
    assert.equal(response.status, 503)
  }
})

test('admits the 12 exact model and cadence variants and their prepared FAST and FULL reads', async () => {
  for (const model of ['naive','damped_holt','ets','arima']) {
    for (const [targetBasis,targetCadence,targetSemantics] of [
      ['POINT_IN_TIME','DAILY','ROLLING_DAILY_POINT_IN_TIME'],
      ['END_OF_PERIOD','MONTHLY','END_OF_PERIOD'],
      ['MONTHLY_AVERAGE','MONTHLY','MONTHLY_AVERAGE'],
    ]) {
      const selection = {model,targetBasis,targetCadence,sourceFrequency:'DAILY'}
      for (const [route, query, projection, resource] of [
        ['/api/benchmark/forecast/current',selection,'sg2-stored-current-v2',
          `forecast-current:b_c1_cl:${model}:${targetBasis}:DAILY:${targetCadence}`],
        [verification,{...selection,verificationScope:'FAST'},'sg2-stored-verification-v1',
          `forecast-verification:b_c1_cl:${model}:${targetBasis}:FAST:DAILY:${targetCadence}`],
        [verification,{...selection,verificationScope:'FULL'},'sg2-stored-verification-v1',
          `forecast-verification:b_c1_cl:${model}:${targetBasis}:FULL:DAILY:${targetCadence}`],
        ['/api/internal/forecast/capability',{modelId:model,targetSemantics},'sg2-stored-readiness-v1',
          `forecast-capability:b_c1_cl:${model}:${targetSemantics}`],
      ]) {
        const response = await readForecastFinderPreview(request(route, query), enabled, async url => {
          assert.equal(url.searchParams.get('organisationId'), organisation)
          assert.equal(url.searchParams.get('model') ?? url.searchParams.get('modelId'), model)
          return Response.json({fixture:true}, {headers:{...common,'x-profitia-forecast-projection':projection,
            'x-profitia-forecast-resource':resource}})
        })
        assert.equal(response.status, 200, resource)
      }
    }
  }
})
test('rejects a FAST receipt for a request for FULL', async () => {
  const response = await readForecastFinderPreview(request(verification, { ...daily, verificationScope: 'FULL' }), enabled, async () =>
    Response.json({ fixture: true }, { headers: { ...common,
      'x-profitia-forecast-projection': 'sg2-stored-verification-v1',
      'x-profitia-forecast-resource': 'forecast-verification:b_c1_cl:naive:POINT_IN_TIME:FAST:DAILY:DAILY',
    } }))
  assert.equal(response.status, 503)
})

test('denies an invented model or mismatched cadence before forwarding', async () => {
  for (const changes of [{model:'garch'},{targetBasis:'END_OF_PERIOD'},{sourceFrequency:'WEEKLY'}]) {
    const response = await readForecastFinderPreview(request(verification,
      {...daily,verificationScope:'FAST',...changes}), enabled, async () => assert.fail('Unexpected upstream'))
    assert.equal(response.status,400)
  }
})

const tunnelHeaders = { host: 'localhost:3671', 'x-forwarded-host': new URL(preview).host,
  'x-forwarded-proto': 'https', 'x-forwarded-port': '3671' }
function tunnelRequest(headers = tunnelHeaders, origin = 'https://localhost:3671', token = 'Bearer fixture.payload.signature') {
  const url = new URL(eligibility, origin)
  url.search = new URLSearchParams({ seriesId: 'b_c1_cl', locale: 'en' })
  return new Request(url, { headers: {...headers, ...(token ? {authorization:token} : {})} })
}
test('admits only the actual private Codespaces Next loopback HTTPS forwarding tuple', async () => {
  const response = await readForecastFinderPreview(tunnelRequest(), enabled, async (url, init) => {
    assert.equal(url.origin, runtime)
    assert.equal(url.searchParams.get('organisationId'),organisation)
    assert.deepEqual([...new Headers(init.headers).keys()], ['authorization'])
    return Response.json(chartPayload())
  })
  assert.equal(response.status,200)
  const denied = await readForecastFinderPreview(tunnelRequest(tunnelHeaders, 'https://localhost:3671', ''),enabled,
    async () => assert.fail('No upstream call without bearer'))
  assert.equal(denied.status,401)
  for (const [header, value] of Object.entries(tunnelHeaders)) {
    for (const replacement of ['', `${value}, other`, 'other']) {
      const denied = await readForecastFinderPreview(tunnelRequest({...tunnelHeaders,[header]:replacement}),enabled,
        async () => assert.fail('No upstream call from mismatched tunnel'))
      assert.equal(denied.status,404,header)
    }
  }
  for (const origin of ['http://localhost:3671','https://localhost:3672','https://other.example']) {
    const denied = await readForecastFinderPreview(tunnelRequest(tunnelHeaders,origin),enabled,
      async () => assert.fail('No upstream call from mismatched loopback origin'))
    assert.equal(denied.status,404,origin)
  }
})
