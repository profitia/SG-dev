import {readM2AcceptedSource} from './assistant-m2-source-view.mjs'
import {acceptedSdkSource} from '../../../packages/platform-contracts/test/organisation-sdk-compatibility.mjs'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import test from 'node:test'
import { createElement, version as reactVersion } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createClerkIdentityAuthenticator, identitySourceDigest, type ClerkIdentityClient } from '@profitia/platform-contracts/identity-provider'
import { clerkConfigurationSourceDigest } from '@profitia/platform-contracts/clerk-configuration'
import { readSg2IdentityRuntime, createSg2ClerkClient, IdentityConfigurationUnavailable } from '../lib/platform/identity-runtime'
import { ClerkSignIn } from '../components/auth/clerk-sign-in'
import { Sg2IdentityProvider, Sg2SessionContent, Sg2AuthenticatedView } from '../components/auth/session-boundary'
import { IncomingMessage, ServerResponse } from 'node:http'
import { Socket } from 'node:net'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { NodeNextRequest } from 'next/dist/server/base-http/node.js'
import { NextRequestAdapter } from 'next/dist/server/web/spec-extension/adapters/next-request.js'
import { addRequestMeta } from 'next/dist/server/request-meta.js'
import { getResolveRoutes } from 'next/dist/server/lib/router-utils/resolve-routes.js'
import { createPublicIdentityRequestBoundary, publicIdentityRequestSourceDigest } from '@profitia/platform-contracts/public-request'
import { readSg2PrivateSelectionConfiguration } from '../lib/platform/private-runtime'
import privateTargets from '../deployment/private-runtime-targets.json'
import { createSg2ReadAuthenticator, readPreviewReadPeers } from '../lib/platform/preview-peer-read'

const host='identity-fixture.clerk.accounts.dev'
const fixture=()=>({PROFITIA_AUTH_PROVIDER:'clerk',TARGET_ENVIRONMENT:'development',PROFITIA_CLERK_ISSUER:`https://${host}`,
  PROFITIA_CLERK_PUBLISHABLE_KEY:`pk_test_${Buffer.from(host+'$').toString('base64url')}`,PROFITIA_CLERK_SECRET_KEY:'sk_test_fixture',
  PROFITIA_CLERK_AUTHORIZED_PARTIES:'["http://localhost:3001"]'})

test('a private Preview origin admits two exact stored GETs for the enrolled human and no other route or selection', async () => {
  const receiver = 'https://sg2-development-runtime.onrender.com'
  const issuer = `https://${host}`
  const peer = { origin: 'https://forecasts-fixture-3671.app.github.dev',
    organisationId: '11111111-1111-4111-8111-111111111111', userId: '22222222-2222-4222-8222-222222222222',
    seriesId: 'b_c1_cl', expiresAt: '2026-12-01T00:00:00.000Z' }
  const peers = readPreviewReadPeers(JSON.stringify([peer]))
  assert.deepEqual(peers, [peer])
  for (const invalid of [{ ...peer, origin: 'https://*.app.github.dev' }, { ...peer, origin: `${peer.origin}/route` },
    { ...peer, userId: 'user_attacker' }, { ...peer, expiresAt: 'never' }, { ...peer, range: 'ALL' }]) {
    assert.deepEqual(readPreviewReadPeers(JSON.stringify([invalid])), [])
  }
  assert.deepEqual(readPreviewReadPeers(JSON.stringify([peer, peer])), [])

  let time = Date.parse('2026-11-30T00:00:00.000Z'), azp = peer.origin, userId = peer.userId, active = true
  const clerk: ClerkIdentityClient = {
    authenticateRequest: async (_request, configuration) => {
      const authenticated = configuration.authorizedParties.includes(azp)
      return { status: authenticated ? 'signed-in' : 'signed-out', isAuthenticated: authenticated,
        toAuth: () => ({ isAuthenticated: true, tokenType: 'session_token', userId: 'clerk_fixture', sessionId: 'session_fixture',
          sessionClaims: { iss: issuer, sub: 'clerk_fixture', sid: 'session_fixture', azp, exp: time / 1000 + 172800 } }) }
    },
    sessions: { getSession: async id => ({ id, userId: 'clerk_fixture', status: active ? 'active' : 'revoked',
      expireAt: time + 172800000, abandonAt: time + 172800000, actor: null }) },
    users: { getUser: async id => ({ id, banned: false, locked: false, deprovisioned: false }) },
  }
  const options: Parameters<typeof createSg2ReadAuthenticator>[0] = {
    client: clerk, now: () => time,
    application: { appId: 'spendguru', environment: 'development', issuer, authorizedParties: [receiver],
      requestBoundary: { publicOrigins: [receiver], internalOrigins: ['http://localhost:10000'] } },
    resolveBinding: async key => ({ ...key, status: 'ACTIVE', userId, version: '1', sourceRef: 'fixture',
      expiresAt: new Date(time + 172800000).toISOString() }),
  }
  const authenticate = createSg2ReadAuthenticator(options, peers)
  const market = `/api/benchmark/analytics-series?organisationId=${peer.organisationId}&seriesId=${peer.seriesId}&range=1M`
  const forecast = `/api/benchmark/forecast/current?organisationId=${peer.organisationId}&seriesId=${peer.seriesId}&model=naive&targetBasis=POINT_IN_TIME&sourceFrequency=DAILY&targetCadence=DAILY`
  const request = (path: string, options: RequestInit = {}) => {
    const headers = new Headers(options.headers)
    headers.set('authorization', 'Bearer fixture.payload.signature')
    return new Request(receiver + path, { ...options, headers })
  }
  assert.equal((await authenticate(request(market)))?.expiresAt, peer.expiresAt)
  assert.equal((await authenticate(request(forecast)))?.userId, peer.userId)
  assert.equal(await createSg2ReadAuthenticator(options)(request(market)), null)
  for (const denied of [request(market.replace(peer.organisationId, peer.userId)), request(market.replace('1M', 'ALL')),
    request(market + '&seriesId=b_c1_cl'), request(market + '&extra=1'), request(forecast.replace('naive', 'arima')),
    request(forecast.replace('/current', '/verification')), request('/api/benchmark/selection'), request(market, { method: 'POST' }),
    request(market, { headers: { cookie: 'fixture=opaque' } }), request(market, { headers: { origin: peer.origin } }),
    new Request(peer.origin + market, { headers: { authorization: 'Bearer fixture.payload.signature' } })]) {
    assert.equal(await authenticate(denied), null, denied.url)
  }
  active = false
  assert.equal(await authenticate(request(market)), null)
  active = true
  userId = peer.organisationId
  assert.equal(await authenticate(request(forecast)), null)
  userId = peer.userId
  azp = 'https://other-fixture-3671.app.github.dev'
  assert.equal(await authenticate(request(market)), null)
  azp = peer.origin
  time = Date.parse(peer.expiresAt)
  assert.equal(await authenticate(request(forecast)), null)
  azp = receiver
  assert.equal((await authenticate(request('/api/benchmark/selection')))?.userId, peer.userId)
})

test('registered Development peers use their current tenant and only the stored GET surfaces', async () => {
  const receiver = 'https://sg2-development-runtime.onrender.com'
  const issuer = `https://${host}`
  const origin = 'https://registered-codespace-3671.app.github.dev'
  const organisationId = '11111111-1111-4111-8111-111111111111'
  const userId = '22222222-2222-4222-8222-222222222222'
  const now = Date.parse('2026-11-30T00:00:00.000Z')
  const expiry = new Date(now + 60000).toISOString()
  let revoked = false, verifiedParty = origin, lookups = 0
  const clerk: ClerkIdentityClient = {
    authenticateRequest: async (_request, configuration) => {
      const match = configuration.authorizedParties.includes(verifiedParty)
      return { status: match ? 'signed-in' : 'signed-out', isAuthenticated: match,
        toAuth: () => ({ isAuthenticated: true, tokenType: 'session_token', userId: 'clerk_fixture', sessionId: 'session_fixture',
          sessionClaims: { iss: issuer, sub: 'clerk_fixture', sid: 'session_fixture', azp: verifiedParty, exp: now / 1000 + 300 } }) }
    },
    sessions: { getSession: async id => ({ id, userId: 'clerk_fixture', status: 'active',
      expireAt: now + 300000, abandonAt: now + 300000, actor: null }) },
    users: { getUser: async id => ({ id, banned: false, locked: false, deprovisioned: false }) },
  }
  const options: Parameters<typeof createSg2ReadAuthenticator>[0] = {
    client: clerk, now: () => now,
    application: { appId: 'spendguru', environment: 'development', issuer, authorizedParties: [receiver],
      requestBoundary: { publicOrigins: [receiver], internalOrigins: ['http://localhost:10000'] } },
    resolveBinding: async key => ({ ...key, status: 'ACTIVE', userId, version: '1', sourceRef: 'fixture',
      expiresAt: new Date(now + 300000).toISOString() }),
  }
  const authenticate = createSg2ReadAuthenticator(options, [], async candidate => {
    lookups++
    return candidate === origin && !revoked ? { organisationId, expiresAt: expiry } : null
  })
  const request = (path: string, method = 'GET', azp = origin) => new Request(receiver + path, {
    method, headers: { authorization: `Bearer fixture.${Buffer.from(JSON.stringify({ azp })).toString('base64url')}.signature` },
  })
  const market = `/api/benchmark/analytics-series?organisationId=${organisationId}&seriesId=another-series&range=1Y`
  const forecast = `/api/benchmark/forecast/current?organisationId=${organisationId}&seriesId=another-series&model=arima&targetBasis=POINT_IN_TIME`
  assert.equal((await authenticate(request(market)))?.expiresAt, expiry)
  assert.equal((await authenticate(request(forecast)))?.userId, userId)
  assert.equal(await authenticate(request(market.replace(organisationId, userId))), null)
  assert.equal(await authenticate(request(market + '&organisationId=' + organisationId)), null)
  assert.equal(await authenticate(request(forecast, 'GET', 'https://different-codespace-3671.app.github.dev')), null)
  const checked = lookups
  assert.equal(await authenticate(request('/api/benchmark/forecast/verification')), null)
  assert.equal(await authenticate(request(market, 'POST')), null)
  assert.equal(lookups, checked)
  verifiedParty = 'https://different-codespace-3671.app.github.dev'
  assert.equal(await authenticate(request(market)), null)
  verifiedParty = origin
  revoked = true
  assert.equal(await authenticate(request(market)), null)
})

test('SG2 explicitly receives the peer identity producer without enabling cross-origin browser authentication', async () => {
  const receipt = JSON.parse(readFileSync(new URL('../operation-integration.json', import.meta.url), 'utf8'))
  const accepted = receipt.peerReadIdentityAdoption, hash = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex')
  assert.equal(accepted.producer.sourceSha, '9a226aef8dc36949b13999dbeba046dc1cf62a29')
  assert.equal(accepted.producer.projectKey, 'ARCHITECTURE'); assert.equal(accepted.producer.pullRequest, 568)
  assert.equal(accepted.previousApplicationAuthority, 'c82d400ab53783376fefecd487131b0ef6812ad8')
  assert.equal(acceptedSdkSource().sdkDigests.identitySourceDigest??receipt.freshPostfetchCompatibility?.sdkDigests.identitySourceDigest??accepted.identityDigest, await identitySourceDigest())
  assert.equal(accepted.identityDigest,createHash('sha256').update(execFileSync('git',['show',accepted.producer.sourceSha+':packages/platform-contracts/src/identity-provider.mjs'])).update(execFileSync('git',['show',accepted.producer.sourceSha+':packages/platform-contracts/src/identity-provider.d.mts'])).digest('hex'))
  const previous = JSON.parse(execFileSync('git', ['show', accepted.previousApplicationAuthority + ':apps/sg-runtime/operation-integration.json'], { encoding: 'utf8' }))
  for (const [key, value] of Object.entries(previous)) assert.deepEqual(['contract','producer'].includes(key) ? receipt.supplierLocationSourceCompatibility.previousRootAcceptance[key] : receipt[key], value, key)
  const root = new URL('../', pathToFileURL(createRequire(import.meta.url).resolve('@profitia/platform-contracts/identity-provider')))
  assert.deepEqual(Object.keys(accepted.sdkSourceDigests).sort(), ['src/identity-provider.d.mts', 'src/identity-provider.mjs'])
  for (const [path, digest] of Object.entries(accepted.sdkSourceDigests)) {
    assert.equal(hash(readM2AcceptedSource(new URL(path, root))), receipt.oilAutonomousReportCompatibility?.sourceDigests[path]??receipt.assistantM1SourceCompatibility?.sourceDigests[path]??receipt.sourceHubMarketSymbolCompatibility?.sourceDigests[path]??receipt.sourceHubApiPathCompatibility?.sourceDigests[path]??receipt.freshPostfetchCompatibility?.sourceDigests[path]??digest, path)
    assert.equal(hash(execFileSync('git', ['show', accepted.previousApplicationAuthority + ':packages/platform-contracts/' + path])), previous.publicWebTransportSourceCompatibility.sourceDigests[path])
  }
  // The earlier receiver receipt remains immutable; the additive repair below
  // pins the complete current closure, including all earlier receiver paths.
  for (const [path, digest] of Object.entries(accepted.sourceDigests))
    assert.equal(hash(execFileSync('git', ['show', 'f1f606cbb884d9eaaae99028f46d1c72d0eaac77:apps/sg-runtime/' + path])), digest, path)
  const config = readSg2IdentityRuntime(fixture()); assert.equal(config.provider, 'clerk')
  if (config.provider !== 'clerk') throw Error('Expected Clerk')
  assert.equal(config.application.bearerPeerReads, undefined)
  assert.equal(accepted.defaultPeerReadEnabled, false); assert.equal(accepted.productDeploymentPerformed, false)
})

test('native Next14 next-start routing derives localhost and the actual SG2 configuration normalizes only approved public hosts', async t => {
  const target = privateTargets.environments.development, publicOrigin = 'https://dev-sg2.spendguru.app'
  const url = new URL('postgresql://fixture.invalid'); url.hostname = target.hosts[0]; url.username = target.runtimeRole
  url.password = 'synthetic_fixture_only'; url.pathname = '/' + target.databaseName; url.search = '?sslmode=require'
  const configured = readSg2PrivateSelectionConfiguration({ ...fixture(),
    PROFITIA_CLERK_AUTHORIZED_PARTIES: JSON.stringify([publicOrigin]), PROFITIA_PRIVATE_DATABASE_URL: url.toString(),
    PROFITIA_FIXED_ORGANISATION_ID: '11111111-1111-4111-8111-111111111111',
    PROFITIA_OPERATION_CONFIGURATION_VERSION: privateTargets.configurationVersion, RENDER_SERVICE_ID: target.serviceId, RENDER_GIT_COMMIT: 'a'.repeat(40) })
  assert.equal(configured.provider, 'clerk'); if (configured.provider !== 'clerk') throw Error('Expected Clerk')
  const normalize = createPublicIdentityRequestBoundary(configured.identity.requestBoundary!)
  type Args = Parameters<typeof getResolveRoutes>
  const resolve = getResolveRoutes({ buildId: 'isolated', getMiddlewareMatchers: () => undefined,
    getItem: async () => ({ type: 'appFile', itemPath: '/api/benchmark/search' }) } as unknown as Args[0],
    { experimental: { trustHostHeader: false }, basePath: '', useFileSystemPublicRoutes: true } as Args[1],
    { port: 10000, hostname: undefined, minimalMode: true } as Args[2], {} as Args[3], {} as Args[4])
  for (const protocol of ['http', 'https']) {
    const socket = new Socket(); t.after(() => socket.destroy())
    const incoming = new IncomingMessage(socket); incoming.method = 'GET'; incoming.url = '/api/benchmark/search?q=oil'
    incoming.headers = { host: new URL(publicOrigin).host, 'x-forwarded-proto': protocol }
    await resolve({ req: incoming, res: new ServerResponse(incoming), isUpgradeReq: false, signal: new AbortController().signal })
    const request = NextRequestAdapter.fromNodeNextRequest(new NodeNextRequest(incoming), new AbortController().signal)
    assert.equal(new URL(request.url).origin, protocol + '://localhost:10000')
    assert.equal(normalize(request)!.url, publicOrigin + incoming.url)
    request.headers.set('host', 'foreign.example.test'); assert.equal(normalize(request), null)
  }
})
test('the actual SG2 Next adapter uses an internal bind URL and the shared identity boundary pins the public authority', t => {
  const socket = new Socket(); t.after(() => socket.destroy())
  const incoming = new IncomingMessage(socket), publicOrigin = 'https://dev-sg2.spendguru.app'
  incoming.method = 'GET'; incoming.url = '/api/benchmarks/selection?context=public-fixture'
  incoming.headers = { host: new URL(publicOrigin).host, origin: publicOrigin }
  addRequestMeta(incoming, 'initURL', 'https://0.0.0.0:10000' + incoming.url)
  const request = NextRequestAdapter.fromNodeNextRequest(new NodeNextRequest(incoming), new AbortController().signal)
  assert.equal(new URL(request.url).origin, 'https://0.0.0.0:10000')
  const normalize = createPublicIdentityRequestBoundary({ publicOrigins: [publicOrigin], internalOrigins: ['https://0.0.0.0:10000'] })
  assert.equal(normalize(request)!.url, publicOrigin + incoming.url)
  request.headers.set('origin', 'https://foreign.example.test')
  assert.equal(normalize(request), null)
})
test('the public identity adoption preserves historical receipts and pins the complete current SG2 closure', async () => {
  const receipt = JSON.parse(readFileSync(new URL('../operation-integration.json', import.meta.url), 'utf8'))
  const adoption = receipt.publicIdentityRequestAdoption
  assert.equal(adoption.taskId, 'SG2-E1-CONTROLLED-DEVELOPMENT-RELEASE-20261020')
  assert.equal(adoption.previousApplicationAuthority, '05a7d705e1aeeae04465e59b371ea0cd5a0d4c06')
  assert.equal(adoption.producer.projectKey, 'ARCHITECTURE'); assert.equal(adoption.producer.sourceSha, '74df44d1f0d6df66e358bd432ebd80c3c955f70a')
  assert.equal(adoption.sdkDigest, await publicIdentityRequestSourceDigest())
  const previous = JSON.parse(execFileSync('git', ['show', adoption.previousApplicationAuthority + ':apps/sg-runtime/operation-integration.json'], { encoding: 'utf8' }))
  for (const [key, value] of Object.entries(previous)) assert.deepEqual(['contract','producer'].includes(key) ? receipt.supplierLocationSourceCompatibility.previousRootAcceptance[key] : receipt[key], value, key)
  for (const [path, digest] of Object.entries(adoption.sourceDigests)) {
    assert.equal(createHash('sha256').update(execFileSync('git', ['show', 'c82d400ab53783376fefecd487131b0ef6812ad8:apps/sg-runtime/' + path])).digest('hex'), digest, path)
  }
  assert.equal(adoption.productDeploymentPerformed, false)
})

test('SG2 requires explicit complete Clerk mode and uses the one accepted configuration parser',async()=>{
  assert.deepEqual(readSg2IdentityRuntime({}),{provider:'legacy_demo'})
  for(const env of [{PROFITIA_AUTH_PROVIDER:'unknown'},{PROFITIA_AUTH_PROVIDER:'clerk'},{...fixture(),PROFITIA_CLERK_AUTHORIZED_PARTIES:'invalid'}])assert.throws(()=>readSg2IdentityRuntime(env),IdentityConfigurationUnavailable)
  assert.equal(await clerkConfigurationSourceDigest(),'b3bdad865a16cbf677db1dd7450f594870abca30f8a252bd4d361d2387417246')
})
test('deployment-owned SG2 identity cannot borrow an application id or expose a secret',()=>{
  const result=readSg2IdentityRuntime({...fixture(),applicationId:'srm',DATABASE_URL:'not-public'})
  if(result.provider!=='clerk')throw Error('Expected Clerk')
  assert.equal(result.application.appId,'spendguru')
  assert.deepEqual(Object.keys(result).sort(),['application','provider','publishableKey'])
  assert(!JSON.stringify(result).includes('sk_test_fixture'));assert(!JSON.stringify(result).includes('not-public'))
  assert.throws(()=>result.application.authorizedParties.push('https://evil.example.test'),TypeError)
})
test('actual Clerk backend SDK composes with SG2 identity without a framework upgrade',()=>{
  const config=readSg2IdentityRuntime(fixture());if(config.provider!=='clerk')throw Error('Expected Clerk')
  const client=createSg2ClerkClient(fixture())
  assert.equal(typeof createClerkIdentityAuthenticator({client,application:config.application,resolveBinding:async()=>null}),'function')
  assert.throws(()=>createSg2ClerkClient({}),IdentityConfigurationUnavailable)
})
test('actual official UI renders with React18 and both application locales',()=>{
  assert.match(reactVersion,/^18\.3\./)
  for(const locale of ['pl','en'] as const){
    const html=renderToStaticMarkup(createElement(Sg2IdentityProvider,{mode:'clerk',publishableKey:fixture().PROFITIA_CLERK_PUBLISHABLE_KEY,locale,
      children:createElement(ClerkSignIn,{returnPath:`/${locale}/benchmark-finder`})}))
    assert(!html.includes('sk_test_fixture'));assert(!html.includes('/api/porr-demo-auth'));assert(!html.includes('name="password"'))
  }
})
test('the real sign-in uses the validated local return path without a second provider',()=>{
  for(const locale of ['pl','en'] as const){
    const element=ClerkSignIn({returnPath:`/${locale}/benchmark-finder`})
    assert.equal(element.props.forceRedirectUrl,`/${locale}/benchmark-finder`)
    assert.equal(element.props.withSignUp,false);assert.equal(element.props.routing,'hash')
  }
})
test('individual presentation withholds Finder until ready and does not put principal IDs in HTML',()=>{
  const children=createElement('div',null,'private-finder-marker')
  for(const locale of ['pl','en'] as const){
    for(const session of [{status:'loading'} as const,{status:'signed-out'} as const,{status:'signed-in',userId:'',sessionId:'synthetic-session'} as const]){
      const html=renderToStaticMarkup(createElement(Sg2SessionContent,{session,locale,children}));assert(!html.includes('private-finder-marker'))
    }
    const html=renderToStaticMarkup(createElement(Sg2SessionContent,{session:{status:'signed-in',userId:'synthetic-user',sessionId:'synthetic-session'},locale,children}))
    assert(html.includes('private-finder-marker'));assert(!html.includes('synthetic-user'));assert(!html.includes('synthetic-session'))
  }
})
test('principal or session change replaces the complete Finder subtree identity',()=>{
  const element=(userId:string,sessionId:string)=>Sg2SessionContent({session:{status:'signed-in',userId,sessionId},locale:'pl',children:createElement('div')})
  assert.equal(element('user-a','session-a').key,element('user-a','session-a').key)
  assert.notEqual(element('user-a','session-a').key,element('user-b','session-a').key)
  assert.notEqual(element('user-a','session-a').key,element('user-a','session-b').key)
})
test('missing provider or invalid explicit configuration never renders the individual application',()=>{
  const children=createElement(Sg2AuthenticatedView,{locale:'pl',children:createElement('div',null,'private-finder-marker')})
  assert(!renderToStaticMarkup(children).includes('private-finder-marker'))
  for(const mode of ['clerk','unavailable'] as const){
    assert(!renderToStaticMarkup(createElement(Sg2IdentityProvider,{mode,locale:'pl',children})).includes('private-finder-marker'))
  }
  assert(renderToStaticMarkup(createElement(Sg2IdentityProvider,{mode:'legacy_demo',locale:'pl',children})).includes('private-finder-marker'))
})
test('the SG2 receiver cannot relabel Development identity as Staging',()=>{
  assert.throws(()=>readSg2IdentityRuntime({...fixture(),TARGET_ENVIRONMENT:'staging'}),IdentityConfigurationUnavailable)
  assert.throws(()=>readSg2IdentityRuntime({...fixture(),TARGET_ENVIRONMENT:undefined,APP_ENV:'development'}),IdentityConfigurationUnavailable)
})

test('stored readiness source repair preserves prior acceptance and pins its complete current receiver closure', () => {
  const receipt = JSON.parse(readFileSync(new URL('../operation-integration.json', import.meta.url), 'utf8'))
  const accepted = receipt.storedReadSourceAdoption
  assert.equal(accepted.taskId, 'SG2-E1-CONTROLLED-DEVELOPMENT-RELEASE-20261020')
  assert.equal(accepted.previousApplicationAuthority, 'f1f606cbb884d9eaaae99028f46d1c72d0eaac77')
  const previous = JSON.parse(execFileSync('git', ['show', accepted.previousApplicationAuthority + ':apps/sg-runtime/operation-integration.json'], { encoding: 'utf8' }))
  for (const [key, value] of Object.entries(previous)) assert.deepEqual(['contract','producer'].includes(key) ? receipt.supplierLocationSourceCompatibility.previousRootAcceptance[key] : receipt[key], value, key)
  for (const path of Object.keys(previous.peerReadIdentityAdoption.sourceDigests)) assert(path in accepted.sourceDigests, path)
  for (const path of ['lib/forecast/stored-current-read.ts','lib/forecast/stored-readiness-read.ts','lib/forecast/stored-verification-read.ts','lib/forecast/rolling-daily-verification.ts',
    'tests/rolling-daily-verification.test.ts','tests/private-host.integration.test.mjs','tests/identity-runtime.test.ts']) assert(path in accepted.sourceDigests, path)
  for (const [path, digest] of Object.entries({ ...accepted.sourceDigests, ...receipt.platform125SourceCompatibility.applicationSourceDigests, ...receipt.selfServiceAccountSourceCompatibility.applicationSourceDigests, ...receipt.accountRecheckSourceCompatibility.applicationSourceDigests, ...receipt.krsSoapSourceCompatibility?.applicationSourceDigests,...receipt.assistantAvatarSourceCompatibility.applicationSourceDigests, ...receipt.unmeteredSourceCompatibility.applicationSourceDigests,...receipt.formReportSourceCompatibility.applicationSourceDigests,...receipt.requestQuotaSourceCompatibility.applicationSourceDigests,...receipt.benchmarkPresentationSourceCompatibility.applicationSourceDigests,...receipt.nativeSqlRoundtripAdoption.applicationSourceDigests,...receipt.diagnosticTelemetryAdoption.applicationSourceDigests,...receipt.appShellSourceCompatibility.applicationSourceDigests,...receipt.assistantWidgetSourceCompatibility.applicationSourceDigests,...receipt.adpPresentationSourceCompatibility.applicationSourceDigests,...receipt.integratedBuyerJourneySourceCompatibility.applicationSourceDigests,...receipt.xrayPlatform130CiClosureCompatibility.applicationSourceDigests,...receipt.appshellXraySourceCompatibility.applicationSourceDigests,...receipt.freshPerformanceRecovery.applicationSourceDigests ,...receipt.xraySearchBoundaryConsolidation?.applicationSourceDigests,...receipt.settledExternalFailureCompatibility?.applicationSourceDigests,...receipt.sourceLeaseClockCompatibility?.applicationSourceDigests,...receipt.freshPostfetchCompatibility?.applicationSourceDigests,...receipt.pciLiveAcceptanceStabilization?.applicationSourceDigests,...receipt.pciMain800IntegrityCompatibility?.applicationSourceDigests,...receipt.bqlPciFirstSourceCompatibility?.applicationSourceDigests,...receipt.bqlLiveAcceptanceCompatibility?.applicationSourceDigests,...receipt.pciSmartPreparationCompatibility?.applicationSourceDigests,...receipt.pciSmartResultingMainScopeCompatibility?.applicationSourceDigests,...receipt.fullUiParityAdoption?.applicationSourceDigests,...receipt.pciSmartInputCorrective?.applicationSourceDigests,...receipt.xrayStyleIsolationContinuation?.applicationSourceDigests,...receipt.sentryObservabilityCompatibility?.applicationSourceDigests,...receipt.marketHistoryIngestionCompatibility?.applicationSourceDigests,...receipt.productAnalyticsMainCompatibility?.applicationSourceDigests,...receipt.xrayAppShellPresentation?.applicationSourceDigests,...receipt.appShellFourCardCascade?.applicationSourceDigests,...receipt.d1AuditReaderPreparation?.applicationSourceDigests,...receipt.productAnalyticsStageOneCompatibility?.applicationSourceDigests,...receipt.productAnalyticsStageOnePrivacyCompatibility?.applicationSourceDigests,...receipt.productAnalyticsMonitoringCompatibility?.applicationSourceDigests,...receipt.appShellAssistantOwnership?.applicationSourceDigests,...receipt.sourceHubApiPathCompatibility?.applicationSourceDigests,...receipt.finderMetadataSingleFlight?.applicationSourceDigests,...receipt.finderMetadataDictionaryLookups?.applicationSourceDigests,...receipt.finderMetadataRequestPacing?.applicationSourceDigests,...receipt.sourceHubMarketSymbolCompatibility?.applicationSourceDigests,...receipt.assistantM1SourceCompatibility?.applicationSourceDigests,...receipt.assistantM1RuntimeSourceCompatibility?.applicationSourceDigests,...receipt.assistantM1ChartContextCorrective?.applicationSourceDigests,...receipt.oilAutonomousReportCompatibility?.applicationSourceDigests}))
    assert.equal(createHash('sha256').update(readM2AcceptedSource(new URL('../' + path, import.meta.url))).digest('hex'), digest, path)
  assert.equal(accepted.productDeploymentPerformed, false)
})

import {assertAppShellAssistantOwnership} from './pci-smart-integrity.mjs'
test('current AppShell assistant sources are verified before historical receiver acceptance',async()=>{
 const fs=await import('node:fs'),{execFileSync}=await import('node:child_process')
 const receipt=JSON.parse(fs.readFileSync(new URL('../operation-integration.json',import.meta.url),'utf8'))
 assertAppShellAssistantOwnership(receipt,f=>fs.readFileSync(new URL('../../../'+f,import.meta.url)),(sha,f)=>execFileSync('git',['show',sha+':'+f]))
})
