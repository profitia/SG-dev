import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { registerHooks } from 'node:module'
import { pathToFileURL } from 'node:url'

const transportHook = registerHooks({ resolve(specifier, context, next) {
  if (specifier === '@profitia/platform-contracts/embedded-read-channel') {
    return { url: new URL('../../../packages/platform-contracts/src/embedded-read-channel.mjs', import.meta.url).href, shortCircuit: true }
  }
  return next(specifier, context)
} })
const { NativeReadFailure, readNativeStoredPublication } = await import('../../dashboard-preview/lib/platform/native-read-transport.ts')
transportHook.deregister()

const target = JSON.parse(readFileSync(new URL('../../dashboard-preview/deployment/native-forecast-targets.json', import.meta.url), 'utf8'))
const port = 3671
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/
const date = /^\d{4}-\d{2}-\d{2}$/
const unavailable = 'Dane lub dostęp są chwilowo niedostępne.'

export function readCodespaceMarketConfiguration(env) {
  const name = env.CODESPACE_NAME ?? ''
  const publishableKey = env.C04_CLERK_PUBLISHABLE_KEY ?? ''
  const organisationId = env.C04_ORGANISATION_ID ?? ''
  const seriesId = env.C04_SERIES_ID ?? ''
  if (env.CODESPACES !== 'true' || env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN !== 'app.github.dev'
    || !/^[a-z0-9](?:[a-z0-9-]{0,55}[a-z0-9])?$/.test(name) || !/^pk_test_[A-Za-z0-9_-]+$/.test(publishableKey)
    || !uuid.test(organisationId) || !/^[a-z0-9_./-]{1,256}$/.test(seriesId)) throw Error('Invalid Codespace Preview configuration.')
  const publicKeyBytes = publishableKey.slice('pk_test_'.length)
  const frontend = Buffer.from(publicKeyBytes, 'base64url').toString('utf8')
  if (!/^[a-z0-9-]+(?:\.clerk)?\.accounts\.dev\$$/.test(frontend)
    || Buffer.from(frontend).toString('base64url') !== publicKeyBytes) throw Error('Invalid Development issuer.')
  return Object.freeze({ organisationId, seriesId, publishableKey, issuer: 'https://' + frontend.slice(0, -1),
    origin: `https://${name}-${port}.app.github.dev` })
}

function observationDay(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}\.\d{3}Z)?$/.test(value)) return null
  const time = Date.parse(value)
  if (!Number.isFinite(time)) return null
  const day = new Date(time).toISOString().slice(0, 10)
  return day === value.slice(0, 10) ? day : null
}

export function calculateMarketPreview(history, forecast, seriesId) {
  const provider = history?.providerSeries
  const benchmark = forecast?.benchmark
  if (provider?.provider?.providerCode !== 'MACROBOND' || provider.providerSeriesId !== seriesId
    || forecast?.status !== 'AVAILABLE' || forecast.model?.id !== 'naive' || benchmark?.providerSeriesId !== seriesId
    || !history.unit || history.unit !== benchmark.unit || !history.currency || history.currency !== benchmark.currency
    || !['D', 'DAY', 'DAILY'].includes(String(history.frequency).toUpperCase()) || benchmark.frequency !== 'DAILY'
    || !Array.isArray(history.historical) || !Array.isArray(forecast.path)) return null
  const observations = history.historical.map(point => ({ date: observationDay(point?.date), value: point?.value }))
    .filter(point => point.date && Number.isFinite(point.value)).sort((left, right) => left.date.localeCompare(right.date)).slice(-30)
  const latest = observations.at(-1)
  if (!latest || !latest.value || forecast.audit?.sourceLatestObservationDate !== latest.date
    || !Number.isFinite(Date.parse(forecast.audit?.generatedAt))
    || !/^[a-f0-9]{64}$/.test(forecast.audit?.sourceHistoryFingerprint ?? '')) return null
  const target = forecast.path.find(point => date.test(point?.date) && point.date > latest.date && Number.isFinite(point.pointForecast))
  if (!target) return null
  const changePercent = 100 * (target.pointForecast - latest.value) / latest.value
  if (!Number.isFinite(changePercent)) return null
  const projection = {
    seriesId, unit: history.unit, observations,
    forecast: { date: target.date, value: target.pointForecast, generatedAt: forecast.audit.generatedAt },
    provenance: { history: provider.provider.displayName, forecast: 'Forecast Core / zapisany Current (Neon)',
      sourceHistoryFingerprint: forecast.audit.sourceHistoryFingerprint },
  }
  return { ...projection, changePercent, inputFingerprint: createHash('sha256').update(JSON.stringify(projection)).digest('hex') }
}

const clientScript = String.raw`
window.addEventListener('load', async () => {
  const login = document.getElementById('login')
  const action = document.getElementById('refresh')
  const status = document.getElementById('status')
  const output = document.getElementById('output')
  if (location.origin !== document.body.dataset.origin || !window.Clerk) {
    status.textContent = 'Otwórz prywatny port Forecasts przez GitHub Codespaces.'
    return
  }
  try {
    await window.Clerk.load({ telemetry: { disabled: true }, ui: { ClerkUI: window.__internal_ClerkUICtor } })
    if (!window.Clerk.session) {
      status.textContent = 'Zaloguj się do SpendGuru Development.'
      window.Clerk.mountSignIn(login, { routing: 'hash', withSignUp: false, forceRedirectUrl: location.origin })
      return
    }
    status.textContent = 'Sesja jest aktywna.'
    action.hidden = false
    action.addEventListener('click', async () => {
      action.disabled = true
      output.textContent = ''
      status.textContent = 'Odczytuję zapisaną historię i prognozę.'
      const session = window.Clerk.session
      try {
        const credential = await session?.getToken({ skipCache: true })
        if (!credential || session.id !== window.Clerk.session?.id) throw Error('Session required')
        const result = await fetch('/data', { credentials: 'same-origin', redirect: 'error', cache: 'no-store',
          headers: { authorization: 'Bearer ' + credential } })
        if (session.id !== window.Clerk.session?.id) return
        if (!result.ok) {
          status.textContent = ({ 401: 'Sesja SpendGuru wygasła.', 403: 'Ta sesja nie ma dostępu do pilota.',
            409: 'Brak zgodnych zapisanych danych.', 429: 'Odczyt chwilowo ograniczony.' })[result.status] || 'Chronione odczyty są niedostępne.'
          return
        }
        const data = await result.json()
        if (session.id !== window.Clerk.session?.id) return
        const value = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 4 })
        const latest = data.observations.at(-1)
        status.textContent = 'Zmiana względem ostatniej obserwacji: ' + value.format(data.changePercent) + '%'
        output.textContent = [
          data.seriesId + ' · ' + data.unit,
          'Historia (' + data.provenance.history + ')',
          ...data.observations.map(point => point.date + '  ' + value.format(point.value)),
          'Current (' + data.provenance.forecast + ')',
          data.forecast.date + '  ' + value.format(data.forecast.value),
          'Ostatnia obserwacja: ' + latest.date,
          'Zapis prognozy: ' + data.forecast.generatedAt,
          'Identyfikator wejść: ' + data.inputFingerprint,
          'Rewizja: ' + data.revision,
        ].join('\n')
      } catch {
        status.textContent = 'Brak dostępu albo zgodnych zapisanych danych.'
      } finally {
        action.disabled = false
      }
    })
  } catch {
    status.textContent = 'Logowanie jest niedostępne.'
  }
})
`

function page(config) {
  const issuer = config.issuer
  return `<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer"><title>Forecasts · dane rynkowe</title>
<style>body{font:1rem/1.5 system-ui,sans-serif;margin:3rem auto;max-width:48rem;padding:0 1rem;color:#18273b}
button{font:inherit;padding:.5rem .85rem}pre{overflow:auto;white-space:pre-wrap}</style></head>
<body data-origin="${config.origin}"><main><h1>Forecasts · dane rynkowe</h1><p id="status" role="status">Sprawdzam sesję.</p>
<div id="login"></div><button id="refresh" type="button" hidden>Odczytaj historię i prognozę</button><pre id="output" aria-live="polite"></pre></main>
<script defer crossorigin="anonymous" src="${issuer}/npm/@clerk/ui@1.41.1/dist/ui.browser.js"></script>
<script defer crossorigin="anonymous" data-clerk-publishable-key="${config.publishableKey}" src="${issuer}/npm/@clerk/clerk-js@6.40.0/dist/clerk.browser.js"></script>
<script defer src="/preview.js"></script></body></html>`
}

export function createCodespaceMarketHandler(config, revision, readPublication = readNativeStoredPublication) {
  const baseHeaders = { 'Cache-Control': 'private, no-store', Vary: 'Authorization', 'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy': `default-src 'none'; script-src 'self' ${config.issuer} https://cdn.protect.clerk.com; connect-src 'self' ${config.issuer} https://*.client.protect.clerk.com:*; frame-src ${config.issuer} https://challenges.cloudflare.com; worker-src 'self' blob:; style-src 'unsafe-inline'; img-src 'self' ${config.issuer} https://img.clerk.com data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'` }
  const configuration = { origin: target.environments.development.origin, applicationId: 'spendguru', environment: 'development' }
  const defaults = { configuration, operationContract: target.operationContract, maximumBytes: 4 * 1024 * 1024 }
  const forecastSelection = { model: 'naive', targetBasis: 'POINT_IN_TIME', sourceFrequency: 'DAILY', targetCadence: 'DAILY' }
  const selection = { organisationId: config.organisationId, seriesId: config.seriesId }
  const market = { ...defaults, path: '/api/benchmark/analytics-series', feature: 'market', projection: 'sg2-stored-market-analytics-v1',
    resource: 'market-analytics:' + config.seriesId, parameters: new URLSearchParams({ ...selection, range: '1M' }) }
  const forecast = { ...defaults, path: '/api/benchmark/forecast/current', feature: 'forecast', projection: 'sg2-stored-current-v2',
    resource: 'forecast-current:' + [config.seriesId, ...Object.values(forecastSelection)].join(':'),
    parameters: new URLSearchParams({ ...selection, ...forecastSelection }) }
  const reply = (body, status, type) => new Response(body, { status, headers: { ...baseHeaders, 'Content-Type': type } })
  const json = (body, status) => reply(JSON.stringify(body), status, 'application/json; charset=utf-8')

  return async request => {
    if (request.method !== 'GET') return json({ error: unavailable }, 405)
    const url = new URL(request.url)
    if (url.origin !== config.origin || url.search) return json({ error: unavailable }, 404)
    if (url.pathname === '/') return reply(page(config), 200, 'text/html; charset=utf-8')
    if (url.pathname === '/preview.js') return reply(clientScript, 200, 'text/javascript; charset=utf-8')
    if (url.pathname !== '/data') return json({ error: unavailable }, 404)
    const authorization = request.headers.get('authorization') ?? ''
    if (authorization.length > 8192 || !/^Bearer [A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/i.test(authorization)) {
      return json({ error: unavailable }, 401)
    }
    try {
      const [history, current] = await Promise.all([readPublication(request, market), readPublication(request, forecast)])
      const result = calculateMarketPreview(history, current, config.seriesId)
      return result ? json({ ...result, revision }, 200) : json({ error: unavailable }, 409)
    } catch (error) {
      return json({ error: unavailable }, error instanceof NativeReadFailure ? error.status : 503)
    }
  }
}

async function start() {
  const config = readCodespaceMarketConfiguration(process.env)
  const commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
  const dirty = execFileSync('git', ['status', '--porcelain', '--untracked-files=no'], { encoding: 'utf8' }).trim()
  const revision = dirty ? commit + ' (zmiany lokalne)' : commit
  const handle = createCodespaceMarketHandler(config, revision)
  const server = createServer(async (incoming, outgoing) => {
    const abort = new AbortController()
    outgoing.on('close', () => abort.abort())
    try {
      const url = new URL(incoming.url ?? '/', config.origin)
      const response = await handle(new Request(url, { method: incoming.method, signal: abort.signal,
        headers: { Authorization: incoming.headers.authorization ?? '' } }))
      outgoing.writeHead(response.status, Object.fromEntries(response.headers))
      outgoing.end(await response.text())
    } catch {
      if (!outgoing.headersSent) outgoing.writeHead(503, { 'Cache-Control': 'private, no-store' })
      outgoing.end()
    }
  })
  server.requestTimeout = 20_000
  server.listen(port, '127.0.0.1', () => process.stdout.write('Forecasts Preview ready on private port 3671.\n'))
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { await start() } catch { process.stderr.write('Forecasts Preview configuration is unavailable.\n'); process.exitCode = 1 }
}
