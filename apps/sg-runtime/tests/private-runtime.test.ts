import assert from 'node:assert/strict'
import test from 'node:test'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { accessSchemaUrl, moduleAuditSchemaDigest } from '@profitia/platform-contracts/access-store'
import { moduleSchemaDigest } from '@profitia/platform-contracts/module-scope'
import { NextRequest, NextResponse } from 'next/server'
import targets from '../deployment/private-runtime-targets.json'
import { IdentityConfigurationUnavailable } from '../lib/platform/identity-runtime'
import { getSg2SelectionRuntime, readSg2PrivateSelectionConfiguration, validateNativeDashboardBinding, type Sg2SelectionRuntime } from '../lib/platform/private-runtime'
import { createRuntimeBenchmarkSelectionHandlers } from '../lib/benchmark/runtime-handlers'
import { GET as deployedGET } from '../app/api/benchmark/selection/route'

const A = '11111111-1111-4111-8111-111111111111'
const target = targets.environments.development
function fixture() {
  const issuer = 'https://identity-fixture.accounts.dev'
  const url = new URL('postgresql://local.invalid')
  url.hostname = target.hosts[0]; url.username = target.runtimeRole; url.password = 'synthetic_fixture_only'
  url.pathname = `/${target.databaseName}`; url.search = '?sslmode=require&channel_binding=require'
  return { PROFITIA_AUTH_PROVIDER: 'clerk', TARGET_ENVIRONMENT: 'development', APP_ENV: 'development',
    PROFITIA_CLERK_ISSUER: issuer, PROFITIA_CLERK_PUBLISHABLE_KEY: `pk_test_${Buffer.from(`${new URL(issuer).host}$`).toString('base64url')}`,
    PROFITIA_CLERK_SECRET_KEY: 'sk_test_fixture', PROFITIA_CLERK_AUTHORIZED_PARTIES: JSON.stringify(['https://app.fixture.test']),
    PROFITIA_PRIVATE_DATABASE_URL: url.toString(), PROFITIA_FIXED_ORGANISATION_ID: A,
    PROFITIA_OPERATION_CONFIGURATION_VERSION: targets.configurationVersion, RENDER_SERVICE_ID: target.serviceId, RENDER_GIT_COMMIT: 'a'.repeat(40) }
}
const request = () => new NextRequest('https://app.fixture.test/api/benchmark/selection', { headers: {
  'x-clerk-user-id': 'forged-user', 'x-clerk-org-id': 'forged-org', 'x-clerk-org-role': 'owner',
} })

test('Codespace enrollment is opt-in for two stored capabilities and never expands the public origin boundary', () => {
  const sourceUrl = ({ hosts, runtimeRole, databaseName }: typeof target.marketRead | typeof target.forecastRead) => {
    const url = new URL(`postgresql://${runtimeRole}:synthetic_fixture_only@${hosts[0]}/${databaseName}`)
    url.searchParams.set('sslmode', 'require')
    return url.toString()
  }
  const enrolment = { origin: 'https://forecasts-fixture-3671.app.github.dev', organisationId: A, userId: A,
    seriesId: 'b_c1_cl', expiresAt: '2026-12-01T00:00:00.000Z' }
  const receiver = 'https://sg2-development-runtime.onrender.com'
  const env = { ...fixture(), PROFITIA_MARKET_READ_ENABLED: 'true', PROFITIA_MARKET_READ_DATABASE_URL: sourceUrl(target.marketRead),
    PROFITIA_FORECAST_READ_ENABLED: 'true', PROFITIA_FORECAST_READ_DATABASE_URL: sourceUrl(target.forecastRead),
    PROFITIA_CLERK_AUTHORIZED_PARTIES: JSON.stringify([receiver]), PROFITIA_CODESPACE_READ_PEERS: JSON.stringify([enrolment]) }
  for (const patch of [{}, { PROFITIA_MARKET_READ_ENABLED: 'false' }, { PROFITIA_FORECAST_READ_ENABLED: 'false' },
    { PROFITIA_CODESPACE_READ_PEERS: 'invalid' }, { PROFITIA_CODESPACE_READ_PEERS: undefined }]) {
    const configuration = readSg2PrivateSelectionConfiguration({ ...env, ...patch })
    if (configuration.provider !== 'clerk') throw Error('Expected private configuration')
    assert.deepEqual(configuration.identity.authorizedParties, [receiver])
    assert.deepEqual(configuration.identity.requestBoundary?.publicOrigins, [receiver])
    assert.deepEqual(configuration.previewReadPeers, Object.keys(patch).length ? undefined : [enrolment])
  }
})

test('native chart routing needs its own explicit Development binding and the existing stored market capability', () => {
  const source = target.marketRead, dashboard = target.dashboardEmbed
  const url = new URL('postgresql://synthetic.invalid')
  url.hostname = source.hosts[0]; url.username = source.runtimeRole; url.password = 'synthetic_fixture_only'
  url.pathname = `/${source.databaseName}`; url.search = '?sslmode=require&channel_binding=require'
  const env = { ...fixture(), PROFITIA_MARKET_READ_ENABLED: 'true', PROFITIA_MARKET_READ_DATABASE_URL: url.toString(),
    PROFITIA_DASHBOARD_EMBED_ENABLED: 'true', PROFITIA_DASHBOARD_ORIGIN: dashboard.origin,
    PROFITIA_DASHBOARD_CONFIGURATION_VERSION: dashboard.configurationVersion }
  const config = readSg2PrivateSelectionConfiguration(env), base = readSg2PrivateSelectionConfiguration(fixture())
  assert.equal(config.provider, 'clerk'); assert.equal(base.provider, 'clerk')
  if (config.provider !== 'clerk' || base.provider !== 'clerk') throw Error('Expected private configuration')
  assert.deepEqual(config.application, base.application); assert.equal(base.dashboardEmbed, undefined)
  assert.deepEqual(config.dashboardEmbed, { origin: dashboard.origin, configurationVersion: dashboard.configurationVersion,
    applicationId: 'spendguru', environment: 'development' })
  assert.equal(Object.isFrozen(config.dashboardEmbed), true)
  assert.equal(dashboard.defaultEnabled, false); assert.equal(dashboard.observedState, 'SOURCE_ONLY_NOT_ACTIVATED')
  const topology = JSON.parse(readFileSync(new URL('../../../Canon/registries/sg2-environment-topology-v1.json', import.meta.url), 'utf8'))
  assert.equal(dashboard.serviceId, topology.environments.development.render.services.dashboard.serviceId)
  assert.equal(dashboard.origin, topology.environments.development.render.services.dashboard.url)
  for (const patch of [
    { PROFITIA_MARKET_READ_ENABLED: 'false' }, { PROFITIA_DASHBOARD_ORIGIN: undefined },
    { PROFITIA_DASHBOARD_CONFIGURATION_VERSION: undefined }, { PROFITIA_DASHBOARD_CONFIGURATION_VERSION: 'unknown' },
    { PROFITIA_DASHBOARD_ORIGIN: 'https://dashboards-library.onrender.com' },
    { PROFITIA_DASHBOARD_ORIGIN: 'https://spendguru-porr-dashboard.onrender.com' },
    { PROFITIA_DASHBOARD_ORIGIN: 'http://localhost:3002' }, { PROFITIA_DASHBOARD_ORIGIN: `${dashboard.origin}/` },
    { PROFITIA_DASHBOARD_ORIGIN: `${dashboard.origin}?redirect=foreign` },
  ]) assert.throws(() => readSg2PrivateSelectionConfiguration({ ...env, ...patch }), IdentityConfigurationUnavailable)
  // The legacy public base cannot substitute for the explicit native binding.
  assert.throws(() => readSg2PrivateSelectionConfiguration({ ...env, PROFITIA_DASHBOARD_ORIGIN: undefined,
    DASHBOARD_PREVIEW_BASE_URL: dashboard.origin }), IdentityConfigurationUnavailable)
  for (const flag of ['', '1', 'TRUE', 'yes']) assert.throws(() => readSg2PrivateSelectionConfiguration({ ...env,
    PROFITIA_DASHBOARD_EMBED_ENABLED: flag }), IdentityConfigurationUnavailable)
  const disabled = readSg2PrivateSelectionConfiguration({ ...env, PROFITIA_DASHBOARD_EMBED_ENABLED: 'false', PROFITIA_DASHBOARD_ORIGIN: 'ignored' })
  assert.equal(disabled.provider, 'clerk'); if (disabled.provider === 'clerk') assert.equal(disabled.dashboardEmbed, undefined)
  for (const patch of [{ applicationId: 'srm' }, { environment: 'staging' }, { origin: 'https://foreign.test' },
    { credential: 'synthetic_fixture_only' }, { configurationVersion: 'unknown' }]) {
    assert.throws(() => validateNativeDashboardBinding({ ...config.dashboardEmbed, ...patch }), IdentityConfigurationUnavailable)
  }
})

test('receiver pins agree with the independently recorded resource and actual accepted schema bytes', async () => {
  const prepared = JSON.parse(readFileSync(new URL('../deployment/private-business-preparation.json', import.meta.url), 'utf8'))
  const registry = JSON.parse(readFileSync(new URL('../../../Canon/registries/platform-private-onboarding-v1.json', import.meta.url), 'utf8'))
  const topology = JSON.parse(readFileSync(new URL('../../../Canon/registries/sg2-environment-topology-v1.json', import.meta.url), 'utf8'))
  assert.equal(target.projectId, prepared.physicalBinding.projectId)
  assert.equal(target.branchId, prepared.physicalBinding.branchId)
  assert.equal(target.databaseName, prepared.physicalBinding.databaseName)
  assert.equal(target.schemaName, prepared.physicalBinding.schemaName)
  assert.deepEqual(target.hosts, [registry.neon.host, registry.neon.pooledHost])
  assert.equal(target.runtimeRole, registry.sg2BusinessStoreInitialization.runtimeRole)
  const role = prepared.controls.actualRuntimeRoleProofs.find((proof: { current_user: string }) => proof.current_user === target.runtimeRole)
  assert(role && role.session_user === target.runtimeRole && role.benchmark_select && role.benchmark_insert && role.benchmark_update && !role.benchmark_delete)
  assert.equal(target.serviceId, topology.environments.development.render.services.runtime.serviceId)
  assert.equal(target.businessSchemaDigest, prepared.source.businessSchemaDigest)
  assert.equal(target.accessSchemaDigest, createHash('sha256').update(readFileSync(new URL(accessSchemaUrl))).digest('hex'))
  assert.equal(target.moduleSchemaDigest, await moduleSchemaDigest())
  assert.equal(target.auditSchemaDigest, await moduleAuditSchemaDigest())
})

test('unchanged default/exact legacy mode never needs or initializes private configuration', () => {
  assert.deepEqual(readSg2PrivateSelectionConfiguration({}), { provider: 'legacy_demo' })
  assert.deepEqual(readSg2PrivateSelectionConfiguration({ PROFITIA_AUTH_PROVIDER: 'legacy_demo', PROFITIA_PRIVATE_DATABASE_URL: 'invalid', TARGET_ENVIRONMENT: 'staging' }), { provider: 'legacy_demo' })
  assert.deepEqual(getSg2SelectionRuntime({}), { provider: 'legacy_demo' })
})

test('complete explicit server intent binds its fixed organisation, exact ordinary receiver and deployment', () => {
  const env = fixture(), config = readSg2PrivateSelectionConfiguration(env)
  assert.equal(config.provider, 'clerk'); if (config.provider !== 'clerk') throw Error('Expected private intent')
  assert.equal(config.application.profileId, 'PORR_SUITE'); assert.equal(config.application.organisationId, A)
  assert.equal(config.application.deploymentId, `${target.serviceId}:${env.RENDER_GIT_COMMIT}`)
  assert.equal(config.application.configurationVersion, targets.configurationVersion)
  assert.deepEqual(config.application.operations, ['benchmark.selection.read', 'benchmark.selection.write'])
  assert.deepEqual(config.application.features, ['benchmark'])
  assert.equal(config.binding.projectId, target.projectId); assert.equal(config.binding.branchId, target.branchId)
  assert.equal(config.binding.role, target.runtimeRole); assert.equal(config.binding.databaseName, target.databaseName)
  assert.equal(config.module.schemaDigest, target.moduleSchemaDigest); assert.equal(config.module.auditSchemaDigest, target.auditSchemaDigest)
  // Deployment target and Node build/execution mode are distinct.
  assert.equal(readSg2PrivateSelectionConfiguration({ ...env, NODE_ENV: 'production' }).provider, 'clerk')
})

test('supplier summary has a separate explicit server capability, pinned peer and unchanged base benchmark configuration', () => {
  const env = fixture(), base = readSg2PrivateSelectionConfiguration(env)
  const config = readSg2PrivateSelectionConfiguration({ ...env, PROFITIA_SUPPLIER_SUMMARY_ENABLED: 'true' })
  assert.equal(config.provider, 'clerk'); assert.equal(base.provider, 'clerk')
  if (config.provider !== 'clerk' || base.provider !== 'clerk') throw Error('Expected private intent')
  assert.deepEqual(config.application, base.application)
  assert.equal(base.supplierSummary, undefined)
  assert.equal(config.supplierSummary?.origin, 'https://srm-development-runtime.onrender.com')
  assert.equal(config.supplierSummary?.configurationVersion, target.supplierSummary.configurationVersion)
  const srm = JSON.parse(readFileSync(new URL('../../../Canon/registries/srm-environment-topology-v1.json', import.meta.url), 'utf8'))
  assert.equal(config.supplierSummary?.origin, srm.environments.development.render.services.runtime.url)
  assert.equal(target.supplierSummary.defaultEnabled, false)
  assert.equal(target.supplierSummary.observedState, 'SOURCE_ONLY_NOT_ACTIVATED')
  for (const value of ['', 'yes','1','TRUE','unknown']) assert.throws(() => readSg2PrivateSelectionConfiguration({ ...env, PROFITIA_SUPPLIER_SUMMARY_ENABLED: value }), IdentityConfigurationUnavailable)
  const disabled = readSg2PrivateSelectionConfiguration({ ...env, PROFITIA_SUPPLIER_SUMMARY_ENABLED: 'false' })
  assert.equal(disabled.provider, 'clerk'); if (disabled.provider === 'clerk') assert.equal(disabled.supplierSummary, undefined)
})

test('explicit invalid provider or any missing private prerequisite fails closed', () => {
  const env = fixture()
  for (const value of ['', 'CLERK', 'clerkk', 'false', 'unknown']) assert.throws(() => readSg2PrivateSelectionConfiguration({ ...env, PROFITIA_AUTH_PROVIDER: value }), IdentityConfigurationUnavailable)
  for (const key of ['PROFITIA_PRIVATE_DATABASE_URL','PROFITIA_FIXED_ORGANISATION_ID','PROFITIA_OPERATION_CONFIGURATION_VERSION','RENDER_SERVICE_ID','RENDER_GIT_COMMIT','PROFITIA_CLERK_SECRET_KEY','PROFITIA_CLERK_AUTHORIZED_PARTIES','TARGET_ENVIRONMENT']) {
    assert.throws(() => readSg2PrivateSelectionConfiguration({ ...env, [key]: undefined }), IdentityConfigurationUnavailable)
  }
  for (const patch of [{ APP_ENV: 'staging' }, { RENDER_SERVICE_ID: 'other-service' }, { RENDER_GIT_COMMIT: 'unknown' }, { PROFITIA_FIXED_ORGANISATION_ID: 'demo-org' }, { PROFITIA_FIXED_ORGANISATION_ID: '' }, { PROFITIA_OPERATION_CONFIGURATION_VERSION: 'unknown' }]) {
    assert.throws(() => readSg2PrivateSelectionConfiguration({ ...env, ...patch }), IdentityConfigurationUnavailable)
  }
})

test('even syntactically valid live identity cannot borrow this Development private store for Stage/Production', () => {
  const env = fixture(), issuer = 'https://identity.fixture.test'
  for (const environment of ['staging', 'production']) {
    assert.throws(() => readSg2PrivateSelectionConfiguration({ ...env, TARGET_ENVIRONMENT: environment, APP_ENV: environment,
      PROFITIA_CLERK_ISSUER: issuer, PROFITIA_CLERK_PUBLISHABLE_KEY: `pk_live_${Buffer.from(`${new URL(issuer).host}$`).toString('base64url')}`,
      PROFITIA_CLERK_SECRET_KEY: 'sk_live_fixture' }), IdentityConfigurationUnavailable)
  }
})

test('foreign project endpoint, owner/dashboard/SRM roles, database, transport and query tricks are refused before connecting', () => {
  const env = fixture()
  const edits: Array<(u: URL) => void> = [
    u => { u.hostname = 'foreign.neon.tech' }, u => { u.hostname = '127.0.0.1' },
    u => { u.username = 'neondb_owner' }, u => { u.username = 'sg2_private_development_dashboard' },
    u => { u.username = 'srm_private_development_runtime' }, u => { u.password = '' },
    u => { u.pathname = '/neondb' }, u => { u.pathname = '/srm_app' }, u => { u.port = '55439' },
    u => { u.hash = 'fragment' },
    u => { u.searchParams.set('sslmode', 'disable') }, u => { u.searchParams.delete('sslmode') },
    u => { u.searchParams.append('sslmode', 'require') }, u => { u.searchParams.set('channel_binding', 'disable') },
    u => { u.searchParams.append('channel_binding', 'require') },
    u => { u.searchParams.set('schema', 'public') }, u => { u.searchParams.set('sslaccept', 'accept_invalid_certs') },
    u => { u.searchParams.set('options', '-c search_path=public') }, u => { u.searchParams.set('connection_limit', '30') },
    u => { u.searchParams.set('host', '/tmp') },
  ]
  for (const edit of edits) {
    const url = new URL(env.PROFITIA_PRIVATE_DATABASE_URL); edit(url)
    assert.notEqual(url.toString(), env.PROFITIA_PRIVATE_DATABASE_URL, 'Negative fixture must actually change the input')
    assert.throws(() => readSg2PrivateSelectionConfiguration({ ...env, PROFITIA_PRIVATE_DATABASE_URL: url.toString() }), IdentityConfigurationUnavailable, String(edit))
  }
  // WHATWG URL ignores a non-special -> special protocol setter; supply the
  // actual hostile string rather than accidentally retesting the valid URI.
  assert.throws(() => readSg2PrivateSelectionConfiguration({ ...env, PROFITIA_PRIVATE_DATABASE_URL: env.PROFITIA_PRIVATE_DATABASE_URL.replace(/^postgresql:/, 'https:') }), IdentityConfigurationUnavailable)
  assert.throws(() => readSg2PrivateSelectionConfiguration({ ...env, PROFITIA_PRIVATE_DATABASE_URL: ` ${env.PROFITIA_PRIVATE_DATABASE_URL}` }), IdentityConfigurationUnavailable)
})

test('an existing host under a different server configuration cannot be reused', () => {
  const previous = globalThis.__sg2PrivateSelectionRuntime__
  globalThis.__sg2PrivateSelectionRuntime__ = { key: 'different-configuration', runtime: { provider: 'legacy_demo' } }
  try { assert.throws(() => getSg2SelectionRuntime(fixture()), IdentityConfigurationUnavailable) }
  finally { globalThis.__sg2PrivateSelectionRuntime__ = previous }
})

test('unavailable/unknown private runtime never falls back to a legacy business callback', async () => {
  let legacyCalls = 0
  const legacy = { GET: async () => { legacyCalls++; return NextResponse.json({ legacy: true }) }, POST: async () => { legacyCalls++; return NextResponse.json({ legacy: true }) } }
  for (const resolve of [() => { throw new Error('synthetic hidden configuration diagnostic') }, () => ({ provider: 'unknown' } as unknown as Sg2SelectionRuntime)]) {
    const routes = createRuntimeBenchmarkSelectionHandlers(resolve, legacy)
    const response = await routes.GET(request())
    assert.equal(response.status, 503); assert.equal(response.headers.get('Cache-Control'), 'private, no-store')
    assert.equal(response.headers.get('Vary'), 'Cookie, Authorization')
    assert.deepEqual(await response.json().then(({ error, code }) => ({ error, code })), { error: 'Operation unavailable.', code: 'OPERATION_DENIED' })
  }
  assert.equal(legacyCalls, 0)
  assert.equal((await createRuntimeBenchmarkSelectionHandlers(() => ({ provider: 'legacy_demo' }), legacy).GET(request())).status, 200)
  assert.equal(legacyCalls, 1)
})

test('actual deployed GET refuses incomplete Clerk configuration without private/client-header fallback', async () => {
  const previous = process.env.PROFITIA_AUTH_PROVIDER
  process.env.PROFITIA_AUTH_PROVIDER = 'clerk'
  try {
    const response = await deployedGET(request())
    assert.equal(response.status, 503)
    assert.equal(response.headers.get('Cache-Control'), 'private, no-store')
    const body = await response.text()
    assert.equal(body.includes('forged'), false); assert.equal(body.includes('postgres'), false)
  } finally { if (previous === undefined) delete process.env.PROFITIA_AUTH_PROVIDER; else process.env.PROFITIA_AUTH_PROVIDER = previous }
})


test('private category capability is separately opt-in and pins its own unactivated SQL without changing benchmark or supplier configuration',()=>{
  const env=fixture(),base=readSg2PrivateSelectionConfiguration(env),enabled=readSg2PrivateSelectionConfiguration({...env,PROFITIA_CATEGORY_ENABLED:'true'})
  assert.equal(base.provider,'clerk');assert.equal(enabled.provider,'clerk')
  if(base.provider!=='clerk'||enabled.provider!=='clerk')throw Error('Expected private intent')
  assert.equal(base.category,undefined);assert.equal(enabled.category?.configurationVersion,'sg2-private-category-e1-v1')
  assert.equal(enabled.category?.boundaryDigest,createHash('sha256').update(readFileSync(new URL('../prisma/private-store/002-category-boundaries.sql',import.meta.url))).digest('hex'))
  assert.equal(target.category.defaultEnabled,false);assert.equal(target.category.observedState,'SOURCE_ONLY_NOT_INITIALIZED_OR_ACTIVATED')
  assert.deepEqual(enabled.application,base.application);assert.equal(enabled.supplierSummary,undefined)
  for(const flag of ['yes','TRUE','1','',null])assert.throws(()=>readSg2PrivateSelectionConfiguration({...env,PROFITIA_CATEGORY_ENABLED:flag} as unknown as Record<string,string>),IdentityConfigurationUnavailable)
  assert.deepEqual(readSg2PrivateSelectionConfiguration({PROFITIA_AUTH_PROVIDER:'legacy_demo',PROFITIA_CATEGORY_ENABLED:'true'}),{provider:'legacy_demo'})
  assert.throws(()=>readSg2PrivateSelectionConfiguration({...env,TARGET_ENVIRONMENT:'staging',APP_ENV:'staging',PROFITIA_CATEGORY_ENABLED:'true'}),IdentityConfigurationUnavailable)
})

test('stored market preview has a separate opt-in, physical read role and unchanged benchmark base',()=>{
  const env=fixture(),source=target.marketRead
  const url=new URL('postgresql://synthetic.invalid');url.hostname=source.hosts[0];url.username=source.runtimeRole;url.password='synthetic_fixture_only';url.pathname=`/${source.databaseName}`;url.search='?sslmode=require&channel_binding=require'
  const enabled={...env,PROFITIA_MARKET_READ_ENABLED:'true',PROFITIA_MARKET_READ_DATABASE_URL:url.toString()}
  const base=readSg2PrivateSelectionConfiguration(env),config=readSg2PrivateSelectionConfiguration(enabled)
  assert.equal(config.provider,'clerk');assert.equal(base.provider,'clerk')
  if(config.provider!=='clerk'||base.provider!=='clerk')throw Error('Expected explicit private configuration')
  assert.equal(base.marketRead,undefined);assert.deepEqual(config.application,base.application)
  assert.equal(config.marketRead?.binding.role,source.runtimeRole);assert.equal(config.marketRead?.binding.projectId,source.projectId)
  assert.equal(source.defaultEnabled,false);assert.equal(source.observedState,'PREPARED_NOT_ACTIVATED')
  const prepared=JSON.parse(readFileSync(new URL('../deployment/market-read-preparation.json',import.meta.url),'utf8'))
  assert.equal(prepared.status,'SOURCE_PREPARED_NOT_ACTIVATED')
  assert.equal(source.projectId,prepared.physicalBinding.projectId);assert.equal(source.branchId,prepared.physicalBinding.branchId)
  assert.equal(source.databaseName,prepared.physicalBinding.databaseName);assert.equal(source.runtimeRole,prepared.physicalBinding.runtimeRole)
  assert.equal(source.schemaDigest,prepared.source.sqlDigest)
  const actual=prepared.controls.runtimeRoleProof
  assert.equal(actual.current_login,source.runtimeRole);assert.equal(actual.session_login,source.runtimeRole)
  assert.equal(actual.database_name,source.databaseName);assert.equal(actual.rolconnlimit,1)
  for(const field of ['rolsuper','rolbypassrls','rolinherit','rolcreatedb','rolcreaterole','member_of_any_role','base_select','private_trace_select','private_job_select','receipt_update','public_create','database_create'])assert.equal(actual[field],false)
  assert.equal(prepared.controls.runtimePublicTableAccess,0);assert.equal(prepared.controls.originalCatalogAndOwnersPreserved,true)
  assert.equal(prepared.adoption.sourceSchemaPrepared,true);assert.equal(prepared.adoption.sourceRoleProvisioned,true)
  assert.equal(prepared.adoption.applicationActivationPerformed,false);assert.equal(prepared.adoption.productDeploymentPerformed,false)
  assert.equal(prepared.adoption.runtimeSourceConnectionConfigured,false);assert.equal(prepared.adoption.prismaTlsHandshakeVerified,false)
  assert.equal(source.schemaDigest,createHash('sha256').update(readFileSync(new URL('../prisma-market-data/private-read/001-stored-history-read.sql',import.meta.url))).digest('hex'))
  const topology=JSON.parse(readFileSync(new URL('../../../Canon/registries/sg2-environment-topology-v1.json',import.meta.url),'utf8'))
  assert.equal(source.projectId,topology.environments.development.neon.projectId);assert.equal(source.branchId,topology.environments.development.neon.branchId)
  for(const flag of ['','yes','TRUE','1'])assert.throws(()=>readSg2PrivateSelectionConfiguration({...enabled,PROFITIA_MARKET_READ_ENABLED:flag}),IdentityConfigurationUnavailable)
  assert.throws(()=>readSg2PrivateSelectionConfiguration({...enabled,PROFITIA_MARKET_READ_DATABASE_URL:undefined}),IdentityConfigurationUnavailable)
  for(const patch of [{username:'neondb_owner'},{username:target.runtimeRole},{hostname:target.hosts[0]},{pathname:'/platform_private'},{search:'?sslmode=disable'},{search:'?sslmode=require&schema=public'},{search:'?sslmode=require&options=-c%20role%3Dneondb_owner'}]){
    const changed=new URL(url);Object.assign(changed,patch)
    assert.throws(()=>readSg2PrivateSelectionConfiguration({...enabled,PROFITIA_MARKET_READ_DATABASE_URL:changed.toString()}),IdentityConfigurationUnavailable)
  }
  const disabled=readSg2PrivateSelectionConfiguration({...env,PROFITIA_MARKET_READ_ENABLED:'false',PROFITIA_MARKET_READ_DATABASE_URL:'invalid-unused'})
  assert.equal(disabled.provider,'clerk');if(disabled.provider==='clerk')assert.equal(disabled.marketRead,undefined)
})


test('stored current forecast is independently opt-in, pins its own source role and refuses borrowed environments and transport', () => {
  const env = fixture(), source = target.forecastRead
  const url = new URL('postgresql://synthetic.invalid'); url.hostname=source.hosts[0]; url.username=source.runtimeRole
  url.password='synthetic_fixture_only'; url.pathname=`/${source.databaseName}`;url.search='?sslmode=require&channel_binding=require'
  const enabled={...env,PROFITIA_FORECAST_READ_ENABLED:'true',PROFITIA_FORECAST_READ_DATABASE_URL:url.toString()}
  const base=readSg2PrivateSelectionConfiguration(env),config=readSg2PrivateSelectionConfiguration(enabled)
  assert.equal(base.provider,'clerk');assert.equal(config.provider,'clerk')
  if(base.provider!=='clerk'||config.provider!=='clerk')throw Error('Expected private intent')
  assert.equal(base.forecastRead,undefined);assert.deepEqual(config.application,base.application);assert.equal(config.marketRead,undefined)
  assert.equal(config.forecastRead?.binding.role,source.runtimeRole);assert.equal(config.forecastRead?.binding.branchId,target.marketRead.branchId)
  assert.equal(config.forecastRead?.binding.marketSchemaDigest,target.marketRead.schemaDigest)
  assert.equal(source.schemaDigest,createHash('sha256').update(readFileSync(new URL('../prisma-market-data/private-read/002-stored-rolling-current.sql',import.meta.url))).digest('hex'))
  assert.equal(source.defaultEnabled,false);assert.equal(source.observedState,'SOURCE_ONLY_NOT_INITIALIZED_OR_ACTIVATED')
  assert.equal(source.schemaVersion,'3.0.2');assert.equal(source.configurationVersion,'sg2-private-stored-forecast-e1-v3-0-2')
  assert.match(source.remainingProvenance,/Non-daily/)
  assert.equal(source.observedCandidateSchemaCount,0);assert.equal(source.observedCandidateRoleCount,0)
  for(const flag of ['','yes','TRUE','1'])assert.throws(()=>readSg2PrivateSelectionConfiguration({...enabled,PROFITIA_FORECAST_READ_ENABLED:flag}),IdentityConfigurationUnavailable)
  assert.throws(()=>readSg2PrivateSelectionConfiguration({...enabled,PROFITIA_FORECAST_READ_DATABASE_URL:undefined}),IdentityConfigurationUnavailable)
  for(const patch of [{username:'neondb_owner'},{username:target.runtimeRole},{username:target.marketRead.runtimeRole},
    {hostname:target.hosts[0]},{pathname:'/platform_private'},{search:'?sslmode=disable'},{search:'?sslmode=require&schema=public'},
    {search:'?sslmode=require&sslmode=require'},{search:'?sslmode=require&channel_binding=disable'},{search:'?sslmode=require&options=-c%20role%3Dneondb_owner'}]){
    const changed=new URL(url);Object.assign(changed,patch)
    assert.throws(()=>readSg2PrivateSelectionConfiguration({...enabled,PROFITIA_FORECAST_READ_DATABASE_URL:changed.toString()}),IdentityConfigurationUnavailable)
  }
  const disabled=readSg2PrivateSelectionConfiguration({...env,PROFITIA_FORECAST_READ_ENABLED:'false',PROFITIA_FORECAST_READ_DATABASE_URL:'unused-invalid'})
  assert.equal(disabled.provider,'clerk');if(disabled.provider==='clerk')assert.equal(disabled.forecastRead,undefined)
  assert.throws(()=>readSg2PrivateSelectionConfiguration({...enabled,TARGET_ENVIRONMENT:'staging',APP_ENV:'staging'}),IdentityConfigurationUnavailable)
  assert.deepEqual(readSg2PrivateSelectionConfiguration({PROFITIA_AUTH_PROVIDER:'legacy_demo',PROFITIA_FORECAST_READ_ENABLED:'true'}),{provider:'legacy_demo'})
})


test('private Forecast request acceptance is separately default-off and pins the actual additive SQL source', () => {
  const base = fixture(), disabled = readSg2PrivateSelectionConfiguration(base)
  assert.equal(disabled.provider, 'clerk'); if (disabled.provider !== 'clerk') throw Error('Expected private intent')
  assert.equal(disabled.forecastRequest, undefined)
  const enabled = readSg2PrivateSelectionConfiguration({ ...base, PROFITIA_FORECAST_REQUEST_ENABLED: 'true' })
  assert.equal(enabled.provider, 'clerk'); if (enabled.provider !== 'clerk') throw Error('Expected private intent')
  assert.deepEqual(enabled.application, disabled.application)
  assert.deepEqual(enabled.forecastRequest, { configurationVersion: target.forecastRequest.configurationVersion,
    requestLedgerDigest: target.forecastRequest.requestLedgerDigest, boundaryDigest: target.forecastRequest.boundaryDigest })
  assert.equal(target.forecastRequest.boundaryDigest, createHash('sha256').update(readFileSync(new URL('../prisma/private-store/003-forecast-requests.sql', import.meta.url))).digest('hex'))
  assert.equal(target.forecastRequest.defaultEnabled, false)
  assert.equal(target.forecastRequest.observedState, 'SOURCE_ONLY_NOT_INITIALIZED_OR_ACTIVATED')
  for (const flag of ['', 'TRUE', '1', 'yes']) assert.throws(() => readSg2PrivateSelectionConfiguration({ ...base, PROFITIA_FORECAST_REQUEST_ENABLED: flag }), IdentityConfigurationUnavailable)
})

test('private dispatch is an explicit addition to atomic request acceptance, never an implicit foreground source effect',()=>{
  const base=fixture(),enabled=readSg2PrivateSelectionConfiguration({...base,PROFITIA_FORECAST_REQUEST_ENABLED:'true',PROFITIA_FORECAST_DISPATCH_ENABLED:'true'})
  assert.equal(enabled.provider,'clerk');if(enabled.provider!=='clerk')throw Error('Expected private configuration')
  assert.equal(enabled.forecastRequest?.jobSchemaDigest,target.forecastDispatch.jobSchemaDigest)
  assert.equal(enabled.forecastRequest?.configurationVersion,target.forecastDispatch.foregroundConfigurationVersion)
  assert.equal(target.forecastDispatch.jobSchemaDigest,createHash('sha256').update(readFileSync(new URL('../../../packages/platform-contracts/migrations/access/007-delegated-jobs.sql',import.meta.url))).digest('hex'))
  assert.throws(()=>readSg2PrivateSelectionConfiguration({...base,PROFITIA_FORECAST_DISPATCH_ENABLED:'true'}),IdentityConfigurationUnavailable)
  for(const flag of['','1','TRUE','yes'])assert.throws(()=>readSg2PrivateSelectionConfiguration({...base,PROFITIA_FORECAST_REQUEST_ENABLED:'true',PROFITIA_FORECAST_DISPATCH_ENABLED:flag}),IdentityConfigurationUnavailable)
  assert.deepEqual(readSg2PrivateSelectionConfiguration({PROFITIA_AUTH_PROVIDER:'legacy_demo',PROFITIA_FORECAST_DISPATCH_ENABLED:'true'}),{provider:'legacy_demo'})
})
