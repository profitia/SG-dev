import { readPresentationJson } from '@profitia/platform-contracts/embedded-read-channel'
import placement from '../../../dashboard-preview/deployment/native-forecast-targets.json'
import { FORECAST_FINDER_PREVIEW_ORIGIN, FORECAST_FINDER_SERIES_ID, isForecastFinderPreviewRead, isForecastFinderPreviewSelection } from './preview-peer-read'

const target = placement.environments.development
const eligibility = '/api/benchmark/analytics-eligibility'
const history = '/api/benchmark/analytics-series'
const current = '/api/benchmark/forecast/current'
const verification = '/api/benchmark/forecast/verification'
const capability = '/api/internal/forecast/capability'
const readiness = '/api/internal/forecast/readiness'
const knownPaths = new Set([eligibility, history, current, verification, capability, readiness])
const protectedStatuses = new Set([400, 401, 403, 404, 409, 413, 429, 503])
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/

function expectedReceipt(path: string, query: URLSearchParams) {
  const subject = FORECAST_FINDER_SERIES_ID
  if (path === history) return { feature: 'market', projection: target.embedding.historyProjection, resource: `market-analytics:${subject}` }
  if (path === current || path === verification) {
    const kind = path === current ? 'current' : 'verification'
    const scope = kind === 'verification' ? `:${query.get('verificationScope')}` : ''
    return { feature: 'forecast', projection: placement.projections[kind],
      resource: `forecast-${kind}:${subject}:${query.get('model')}:${query.get('targetBasis')}${scope}:${query.get('sourceFrequency')}:${query.get('targetCadence')}` }
  }
  if (path === capability) return { feature: 'forecast', projection: placement.projections.capability, resource: `forecast-capability:${subject}:${query.get('modelId')}:${query.get('targetSemantics')}` }
  return { feature: 'forecast', projection: placement.projections.capabilities, resource: `forecast-readiness:${subject}` }
}

const deny = (status: number) => Response.json({ error: 'Prepared read unavailable.' },
  { status, headers: { 'cache-control': 'private, no-store', vary: 'Authorization' } })

export function isForecastFinderPreviewEnabled(env: Readonly<Record<string, string | undefined>> = process.env) {
  return env.CODESPACES === 'true' && env.PROFITIA_CODESPACE_FORECAST_FINDER_ENABLED === 'true'
    && env.CODESPACE_NAME === 'improved-zebra-r4jj9q55w56jcx9wx'
    && env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN === 'app.github.dev'
}

/** Reuses the existing Codespace organisation pin and the real SG2 handlers.
 * The upstream still verifies Clerk, the organisation and each operation. */
export function readForecastFinderPreview(
  request: Request,
  env: Readonly<Record<string, string | undefined>> = process.env,
  fetchUpstream: typeof fetch = fetch,
): Promise<Response> | undefined {
  if (!isForecastFinderPreviewEnabled(env)) return undefined
  return relay(request, env.C04_ORGANISATION_ID, fetchUpstream)
}

// Next constructs the request URL from its loopback listener behind the private
// Codespaces HTTPS tunnel. Admit only the exact observed tunnel tuple, never an
// arbitrary forwarded origin; the surrounding exact Codespace guard and native
// upstream authentication/organisation/receipt checks still apply.
function isExactPreviewOrigin(request: Request, url: URL): boolean {
  if (url.origin === FORECAST_FINDER_PREVIEW_ORIGIN) return true
  return url.origin === 'https://localhost:3671'
    && request.headers.get('host') === 'localhost:3671'
    && request.headers.get('x-forwarded-host') === new URL(FORECAST_FINDER_PREVIEW_ORIGIN).host
    && request.headers.get('x-forwarded-proto') === 'https'
    && request.headers.get('x-forwarded-port') === '3671'
}

async function relay(request: Request, organisationId: string | undefined, fetchUpstream: typeof fetch) {
  const url = new URL(request.url)
  if (!isExactPreviewOrigin(request, url) || !knownPaths.has(url.pathname) || url.hash) return deny(404)
  if (request.method !== 'GET') return deny(405)
  if (!organisationId || !uuid.test(organisationId)) return deny(503)
  const authorization = request.headers.get('authorization') ?? ''
  if (authorization.length > 8192 || !/^Bearer [A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/i.test(authorization)) return deny(401)
  const query = url.searchParams
  if ([...query.keys()].some(key => query.getAll(key).length !== 1)
      || query.get('seriesId') !== FORECAST_FINDER_SERIES_ID) return deny(400)
  const requestedOrganisation = query.get('organisationId')
  if (requestedOrganisation !== null && requestedOrganisation !== organisationId) return deny(403)
  query.set('organisationId', organisationId)
  const upstream = new URL(target.origin)
  upstream.pathname = url.pathname
  upstream.search = query.toString()
  const accepted = url.pathname === history
    ? ['1M','3M','6M','1Y','3Y','5Y','ALL'].includes(query.get('range') ?? '') && query.size === 3
    : url.pathname === current
      ? isForecastFinderPreviewSelection(query, false)
      : isForecastFinderPreviewRead(upstream, FORECAST_FINDER_PREVIEW_ORIGIN)
  if (!accepted) return deny(400)

  try {
    const response = await fetchUpstream(upstream, {
      method: 'GET', headers: { authorization }, credentials: 'omit',
      redirect: 'manual', referrerPolicy: 'no-referrer', cache: 'no-store',
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(15000)]),
    })
    if (response.status !== 200) {
      await response.body?.cancel()
      return deny(protectedStatuses.has(response.status) ? response.status : 503)
    }
    const headers = new Headers({ 'cache-control': 'private, no-store', vary: 'Authorization' })
    if (url.pathname !== eligibility) {
      const expected = expectedReceipt(url.pathname, query)
      const required = {
        'x-profitia-operation-contract': placement.operationContract,
        'x-profitia-application': 'spendguru',
        'x-profitia-environment': 'development',
        [`x-profitia-${expected.feature}-projection`]: expected.projection,
        [`x-profitia-${expected.feature}-resource`]: expected.resource,
      }
      if (Object.entries(required).some(([key, value]) => response.headers.get(key) !== value)) {
        await response.body?.cancel()
        return deny(503)
      }
      for (const [key, value] of Object.entries(required)) headers.set(key, value)
    }
    const limit = url.pathname === verification ? 8 * 1024 * 1024
      : url.pathname === history || url.pathname === current ? 4 * 1024 * 1024 : 65536
    const payload = await readPresentationJson(response, limit)
    if (url.pathname === eligibility && !matchesEligibility(payload, organisationId)) return deny(503)
    return Response.json(payload, { headers })
  } catch {
    return deny(503)
  }
}

function matchesEligibility(payload: unknown, organisationId: string): boolean {
  if (!payload || typeof payload !== 'object' || !('eligible' in payload) || payload.eligible !== true
      || !('analyticsUrl' in payload) || typeof payload.analyticsUrl !== 'string'
      || !('forecastPortfolioEnabled' in payload) || payload.forecastPortfolioEnabled !== true) return false
  const chart = new URL(payload.analyticsUrl)
  if (chart.origin !== target.embedding.childOrigin || chart.username || chart.password || chart.hash
      || !['/pl', '/en'].includes(chart.pathname)) return false
  const expected = { embed: '1', variantId: 'forecast-portfolio-v3', showForecast: 'false',
    preparedReadsOnly: '1', seriesId: FORECAST_FINDER_SERIES_ID, range: '1Y', organisationId }
  const parameters = chart.searchParams
  return [...parameters.keys()].every(key => (Object.hasOwn(expected, key) || key === 'displayName')
      && parameters.getAll(key).length === 1)
    && Object.entries(expected).every(([key, value]) => parameters.get(key) === value)
}
