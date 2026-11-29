import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import type {
  BenchmarkForecastCurrentAvailableResult,
  BenchmarkForecastVerificationAvailableResult,
} from '../../lib/benchmark-forecast/forecast-contract'
import { buildForecastPortfolioPayload } from '../../lib/time-series-viewer/forecast-portfolio-to-time-series-viewer'
import type { TimeSeriesViewerPayload } from '../../lib/time-series-viewer/time-series-viewer-contract'

const seriesFixtures = {
  copper: { label: 'Miedź', actual: 100, current: 117 },
  aluminium: { label: 'Aluminium', actual: 80, current: 86 },
} as const
const models = { naive: 'Naive', damped_holt: 'Damped Holt' } as const
type Series = keyof typeof seriesFixtures
type Model = keyof typeof models

function readFixture(series: Series, model: Model) {
  const fixture = seriesFixtures[series]
  const current = fixture.current + (model === 'damped_holt' ? 3 : 0)
  const historical = fixture.actual + (model === 'damped_holt' ? 2 : -3)
  const origin = '2026-07-01T00:00:00.000Z'
  const displayName = fixture.label
  const base = {
    status: 'AVAILABLE', seriesId: series, modelId: model,
    targetBasis: 'MONTHLY_AVERAGE', targetSemantics: 'MONTHLY_AVERAGE', methodId: 'MONTHLY_AVERAGE',
    displayName, description: null, methodVersion: 'c01-synthetic',
    lineage: {
      inputSource: 'TEST_SOURCE', inputRunId: null, sourceSeriesId: series,
      sourceFrequency: 'MONTHLY', historyFingerprint: 'synthetic', preparation: null,
    },
    history: { frequency: 'MONTHLY', start: '2026-01-01T00:00:00.000Z', end: origin, observations: 7 },
    forecastOrigin: origin,
  } as const
  const currentResult: BenchmarkForecastCurrentAvailableResult = {
    ...base,
    currentForecast: { '1M': { horizon: '1M', horizonSteps: 1, forecastDate: '2026-08-01T00:00:00.000Z', forecastValue: current } },
  }
  const verificationResult: BenchmarkForecastVerificationAvailableResult = {
    ...base,
    verification: {
      '1M': {
        horizon: '1M', horizonSteps: 1, origins: 1, expectedOrigins: 1, successfulOrigins: 1, failedOrigins: 0, coverage: 1,
        records: [{
          benchmarkId: series, modelId: model, forecastOrigin: '2026-06-01T00:00:00.000Z',
          horizon: '1M', horizonSteps: 1, forecastDate: origin, actualObservedAt: null,
          originValue: fixture.actual - 2, forecastValue: historical, actualValue: fixture.actual,
          error: historical - fixture.actual, absoluteError: Math.abs(historical - fixture.actual),
          delta: historical - fixture.actual, deltaPct: (historical - fixture.actual) / fixture.actual, maseScale: 1,
        }],
      },
    },
  }
  const basePayload: TimeSeriesViewerPayload = {
    title: displayName, subtitle: null, locale: 'pl', sourceInfo: null, benchmarkCode: series,
    description: null, unit: 'indeks', currency: null, market: null, country: null, lastSyncedAt: null,
    xAxis: { type: 'time', labelFormat: 'MMM yy', ticks: [] },
    yAxis: { type: 'value', unit: 'indeks', currency: null, ticks: [] },
    series: [], forecastAnchor: null, forecastOrigin: null, deltaOverlays: [],
    tooltipModel: null, detailModel: null, events: [],
  }
  const payload = buildForecastPortfolioPayload({ basePayload, locale: 'pl', model, currentResult, verificationResult, verificationHorizon: '1M' })
  const forecast = payload?.series.find(item => item.kind === 'forecast-central')?.points.at(-1)?.value
  const verification = payload?.series.find(item => item.kind === 'historical-forecast')?.points.at(-1)?.diff
  assert.equal(forecast, current)
  assert.equal(verification, historical - fixture.actual)
  return { forecast, verification }
}

if (process.argv.includes('--check')) {
  for (const series of Object.keys(seriesFixtures) as Series[]) {
    for (const model of Object.keys(models) as Model[]) {
      const result = readFixture(series, model)
      console.log(series, model, JSON.stringify(result))
    }
  }
  process.exit(0)
}

function select(label: string, name: string, options: Record<string, string>, selected: string) {
  const items = Object.entries(options).map(([id, text]) => `<option value="${id}"${selected === id ? ' selected' : ''}>${text}</option>`)
  return `<label>${label} <select name="${name}">${items.join('')}</select></label>`
}

const configuredRevision = process.env.PREVIEW_REVISION ?? ''
const revision = /^[a-f0-9]{40}$/.test(configuredRevision) ? configuredRevision : 'lokalna'
const port = 3671
createServer((request, response) => {
  response.setHeader('Content-Security-Policy', "default-src 'none'; connect-src 'none'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'")
  response.setHeader('Cache-Control', 'no-store')
  response.setHeader('X-Content-Type-Options', 'nosniff')
  response.setHeader('X-Preview-Revision', revision)
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  if (!request.url?.startsWith('/')) {
    response.writeHead(400).end()
    return
  }
  const url = new URL('http://localhost' + request.url)
  if (url.pathname !== '/') {
    response.writeHead(404).end()
    return
  }
  const series = url.searchParams.get('series') ?? 'copper'
  const model = url.searchParams.get('model') ?? 'naive'
  if (!Object.hasOwn(seriesFixtures, series) || !Object.hasOwn(models, model)) {
    response.writeHead(400).end('Nieznana seria lub model')
    return
  }
  const result = readFixture(series as Series, model as Model)
  const labels = Object.fromEntries(Object.entries(seriesFixtures).map(([key, fixture]) => [key, fixture.label]))
  response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(`<!doctype html>
<html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Precomputed Forecasts — Preview</title>
<main><h1>Precomputed Forecasts</h1><p>Dane syntetyczne · odczyt lokalny</p>
<form action="/" method="get">${select('Seria', 'series', labels, series)}
${select('Model', 'model', models, model)} <button>Pokaż prognozę</button></form>
<table><caption>Wynik dla ${labels[series]} · ${models[model as Model]} · horyzont 1 miesiąca</caption>
<tbody><tr><th scope="row">Current</th><td>${result.forecast} pkt</td></tr>
<tr><th scope="row">Verification</th><td>Dostępna · odchylenie ${result.verification} pkt</td></tr></tbody></table>
<p>Rewizja <code>${revision}</code></p></main></html>`)
}).listen(port, '127.0.0.1', () => {
  if (process.env.PREVIEW_PID_FILE) writeFileSync(process.env.PREVIEW_PID_FILE, String(process.pid), { mode: 0o600 })
  console.log(`Forecasts Preview 127.0.0.1:${port} ${revision}`)
})
