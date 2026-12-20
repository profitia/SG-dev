import assert from 'node:assert/strict'
import test from 'node:test'
import {createHash} from 'node:crypto'
import {canSelectNativeVerificationScope,readNativeEmbeddedConfiguration,connectNativeEmbeddedRead} from '../lib/platform/native-embedded-read'
import {readPreparedVerificationThroughDashboard} from '../lib/benchmark-forecast/interactive-current-client'
import {connectNativeEmbeddedCommand,type NativeForecastSubmitter} from '../lib/platform/native-embedded-command'
import {selectNativeEmbedPage} from '../lib/platform/native-chart-publication'
import {attachNativeDashboardEmbed} from '../../sg-runtime/lib/platform/native-dashboard-embed'
import placement from '../deployment/native-forecast-targets.json'
const binding=placement.environments.development.embedding,parentOrigin=binding.parentOrigins[0]
const A='11111111-1111-4111-8111-111111111111',url=`${binding.childOrigin}/pl?embed=1&variantId=forecast-portfolio-v3&showForecast=false&preparedReadsOnly=1&seriesId=shared_series&range=1Y&organisationId=${A}`
const context=selectNativeEmbedPage(url)!,command={kind:'CURRENT',modelId:'naive',targetSemantics:'MONTHLY_AVERAGE'} as const
const env={APP_ENV:'development',TARGET_ENVIRONMENT:'development',PROFITIA_AUTH_PROVIDER:'clerk',PROFITIA_FORECAST_API_ORIGIN:parentOrigin,
  PROFITIA_FORECAST_API_CONFIGURATION_VERSION:'sg2-native-forecast-relay-dev-v1',PROFITIA_NATIVE_EMBED_ENABLED:'true',PROFITIA_NATIVE_COMMAND_ENABLED:'true'}
const configuration=readNativeEmbeddedConfiguration(env)!
test('command capability needs its separate explicit flag, while old read configuration remains unchanged',()=>{
  assert(configuration.commands);assert.equal(configuration.commands.configurationVersion,binding.commands.configurationVersion)
  assert.equal(readNativeEmbeddedConfiguration({...env,PROFITIA_NATIVE_COMMAND_ENABLED:'false'})?.commands,undefined)
  assert.equal(readNativeEmbeddedConfiguration({...env,PROFITIA_NATIVE_COMMAND_ENABLED:undefined})?.commands,undefined)
  for(const flag of['TRUE','1','yes',''])assert.equal(readNativeEmbeddedConfiguration({...env,PROFITIA_NATIVE_COMMAND_ENABLED:flag}),null)
  assert.equal(readNativeEmbeddedConfiguration({...env,PROFITIA_NATIVE_EMBED_ENABLED:'false'}),null)
})
test('actual two window controllers and real ports keep read fetch read-only and submit only an explicit command with stable retry intent',async t=>{
  const parentListeners=new Set<EventListener>(),childListeners=new Map<string,Set<EventListener>>(),posts:unknown[]=[],calls:Array<{url:string;init?:RequestInit}>=[]
  const dispatch=(listeners:Iterable<EventListener>,data:unknown,origin:string,source:unknown,ports:MessagePort[]=[])=>{
    const event=Object.assign(new Event('message'),{data,origin,source,ports});for(const listener of [...listeners])listener(event)
  }
  const parent={location:{origin:parentOrigin},addEventListener(_type:string,listener:EventListener){parentListeners.add(listener)},
    removeEventListener(_type:string,listener:EventListener){parentListeners.delete(listener)},postMessage(data:unknown,target:string){
      posts.push(data);if(target===parentOrigin)dispatch(parentListeners,data,binding.childOrigin,child)
    }}
  const child={location:{origin:binding.childOrigin,href:url},parent,
    addEventListener(type:string,listener:EventListener){const set=childListeners.get(type)??new Set();set.add(listener);childListeners.set(type,set)},
    removeEventListener(type:string,listener:EventListener){childListeners.get(type)?.delete(listener)},
    postMessage(data:unknown,target:string,ports:MessagePort[]){posts.push(data);if(target===binding.childOrigin)dispatch(childListeners.get('message')??[],data,parentOrigin,parent,ports)}}
  let fail=false,read!:typeof fetch,submitter!:NativeForecastSubmitter
  const host=attachNativeDashboardEmbed({iframe:{contentWindow:child as unknown as Window},analyticsUrl:url,hostWindow:parent as unknown as Window,
    getToken:async()=> 'fixture_header.fixture_payload.fixture_signature',fetch:async(input,init)=>{
      calls.push({url:String(input),init});const body=String(init?.body)
      if(calls.length===1)throw Error('synthetic lost response; no automatic retry')
      return new Response(JSON.stringify({requestId:A,status:'ACCEPTED'}),{status:202,headers:{'content-type':'application/json',
        'x-profitia-operation-contract':placement.operationContract,'x-profitia-application':'spendguru','x-profitia-environment':'development',
        'x-profitia-forecast-projection':binding.commands.projection,'x-profitia-forecast-configuration':binding.commands.configurationVersion,
        'x-profitia-forecast-delivery':'DELEGATED','x-profitia-forecast-resource':`forecast-request:${createHash('sha256').update(body).digest('hex')}`}})
    }})
  let readReady!:()=>void,commandReady!:()=>void
  const r=new Promise<void>(resolve=>{readReady=resolve}),c=new Promise<void>(resolve=>{commandReady=resolve})
  const reads=connectNativeEmbeddedRead({hostWindow:child as unknown as Window,configuration,context,onReady:value=>{read=value;readReady()},onUnavailable:()=>{fail=true}})
  const commands=connectNativeEmbeddedCommand({hostWindow:child as unknown as Window,configuration,context,documentId:reads.documentId,
    onReady:value=>{submitter=value;commandReady()},onUnavailable:()=>{fail=true}})
  t.after(()=>{commands.close();reads.close();host.close()});await Promise.all([r,c])
  assert.equal(calls.length,0,'Connection and ordinary presentation never auto-submit')
  assert.equal((await read('/api/benchmark-forecast/verification?seriesId=shared_series&model=naive&verificationScope=FULL')).status,400)
  assert.equal(calls.length,0,'The shared parent cannot select an explicit Verification scope')
  const refused=await read('/api/internal/forecast/prepare/current',{method:'POST',body:'{}'})
  assert.equal(refused.status,405);assert.equal(calls.length,0,'The original read fetch cannot mutate')
  assert.equal(await submitter.submit(command),'UNKNOWN');assert.equal(calls.length,1)
  assert.equal(await submitter.submit(command),'ACCEPTED');assert.equal(calls.length,2)
  assert.equal(new Headers(calls[0].init?.headers).get('idempotency-key'),new Headers(calls[1].init?.headers).get('idempotency-key'))
  assert(calls.every(call=>new URL(call.url).origin===parentOrigin&&call.init?.method==='POST'))
  assert(!JSON.stringify(posts).includes('fixture_header'));assert(!JSON.stringify(posts).includes(A));assert.equal(fail,false)
  commands.close();assert.equal(await submitter.submit(command),'UNKNOWN')
  assert.equal(calls.length,2,'A closed document cannot invoke a legacy or new request')
})

test('private 3671 completes the native read handshake without a command channel or POST', async t => {
  const parentOrigin = 'https://improved-zebra-r4jj9q55w56jcx9wx-3671.app.github.dev'
  const brentUrl = url.replace('seriesId=shared_series','seriesId=b_c1_cl')
  const brentContext = selectNativeEmbedPage(brentUrl)!
  const privateConfiguration = readNativeEmbeddedConfiguration({...env,PROFITIA_CODESPACE_FORECAST_FINDER_ENABLED:'true'})!
  assert.equal(canSelectNativeVerificationScope(privateConfiguration, brentContext.seriesId, parentOrigin), true)
  assert.equal(canSelectNativeVerificationScope(configuration, brentContext.seriesId, parentOrigin), false)
  assert.equal(canSelectNativeVerificationScope(privateConfiguration, context.seriesId, parentOrigin), false)
  assert.equal(canSelectNativeVerificationScope(privateConfiguration, brentContext.seriesId, binding.parentOrigins[0]), false)
  const parentListeners = new Set<EventListener>(), childListeners = new Set<EventListener>()
  const posted: Array<{ type: string; target: string }> = []
  const calls: Array<{ method?: string; url: string }> = []
  let mismatchedScopeReceipt = false
  const dispatch = (listeners: Set<EventListener>, data: unknown, origin: string, source: unknown, ports: MessagePort[] = []) => {
    const event = Object.assign(new Event('message'), { data, origin, source, ports })
    for (const listener of [...listeners]) listener(event)
  }
  const parent = {
    location: { origin: parentOrigin },
    addEventListener(_type: string, listener: EventListener) { parentListeners.add(listener) },
    removeEventListener(_type: string, listener: EventListener) { parentListeners.delete(listener) },
    postMessage(data: { type: string }, target: string) {
      posted.push({ type: data.type, target })
      if (target === parentOrigin) dispatch(parentListeners, data, binding.childOrigin, child)
    },
  }
  const child = {
    parent, location: { origin: binding.childOrigin, href: brentUrl },
    addEventListener(type: string, listener: EventListener) { if (type === 'message') childListeners.add(listener) },
    removeEventListener(type: string, listener: EventListener) { if (type === 'message') childListeners.delete(listener) },
    postMessage(data: { type: string }, target: string, ports: MessagePort[]) {
      posted.push({ type: data.type, target })
      if (target === binding.childOrigin) dispatch(childListeners, data, parentOrigin, parent, ports)
    },
  }
  const host = attachNativeDashboardEmbed({ iframe: { contentWindow: child as unknown as Window },
    hostWindow: parent as unknown as Window, analyticsUrl: brentUrl,
    getToken: async () => 'fixture_header.fixture_payload.fixture_signature',
    fetch: async (input, init) => {
      const request = new URL(String(input))
      calls.push({ method: init?.method, url: request.href })
      if (request.pathname !== '/api/benchmark/forecast/verification') return new Response(null, { status: 403 })
      const scope = request.searchParams.get('verificationScope')
      const receiptScope = mismatchedScopeReceipt ? 'FAST' : scope
      return Response.json({ status: 'AVAILABLE', seriesId: 'b_c1_cl', modelId: 'naive', targetBasis: 'MONTHLY_AVERAGE',
        verification: { '3M': { origins: scope === 'FULL' ? 50 : 2 } } }, { headers: {
        'x-profitia-operation-contract': placement.operationContract, 'x-profitia-application': 'spendguru',
        'x-profitia-environment': 'development', 'x-profitia-forecast-projection': placement.projections.verification,
        'x-profitia-forecast-resource': `forecast-verification:b_c1_cl:naive:MONTHLY_AVERAGE:${receiptScope}:DAILY:MONTHLY`,
      } })
    },
  })
  let notifyRead!: (value: typeof fetch) => void
  const connected = new Promise<typeof fetch>(resolve => { notifyRead = resolve })
  let commandReady = false
  const read = connectNativeEmbeddedRead({ hostWindow: child as unknown as Window, configuration: privateConfiguration, context: brentContext,
    onReady: notifyRead, onUnavailable: () => undefined })
  const commandChannel = connectNativeEmbeddedCommand({ hostWindow: child as unknown as Window, configuration: privateConfiguration, context: brentContext,
    documentId: read.documentId, onReady: () => { commandReady = true }, onUnavailable: () => undefined })
  const forged = new MessageChannel()
  t.after(() => { host.close(); read.close(); commandChannel.close(); forged.port1.close(); forged.port2.close() })
  const readFetch = await connected
  const verification = '/api/benchmark-forecast/verification?seriesId=b_c1_cl&model=naive&targetBasis=MONTHLY_AVERAGE&sourceFrequency=DAILY&targetCadence=MONTHLY'
  const selection = {
    seriesId: 'b_c1_cl', modelId: 'naive', targetBasis: 'MONTHLY_AVERAGE', sourceFrequency: 'DAILY', targetCadence: 'MONTHLY',
  } as const
  for (const [verificationScope, origins] of [['FULL', 50], [undefined, 2], ['FAST', 2]] as const) {
    const result = await readPreparedVerificationThroughDashboard(readFetch, { ...selection, verificationScope })
    assert.equal(result.status, 'AVAILABLE')
    assert.ok('verification' in result)
    assert.equal(result.verification['3M']?.origins, origins)
  }
  for (const invalid of [
    `${verification}&verificationScope=RECENT`,
    `${verification}&verificationScope=FULL&verificationScope=FAST`,
    `${verification.replace('b_c1_cl', 'foreign_series')}&verificationScope=FULL`,
    `${verification}&verificationScope=FULL&organisationId=22222222-2222-4222-8222-222222222222`,
    `${verification.replace('/verification?', '/current?')}&verificationScope=FULL`,
  ]) assert.equal((await readFetch(invalid)).status, 400, invalid)
  assert.equal((await readFetch('/api/benchmark/forecast/requests', { method: 'POST' })).status, 405)
  dispatch(parentListeners, { type: 'profitia.dashboard-command.ready', version: '1.0.0', documentId: read.documentId }, binding.childOrigin, child)
  dispatch(childListeners, { type: 'profitia.dashboard-command.init', version: '1.0.0', documentId: read.documentId, instanceId: A }, parentOrigin, parent, [forged.port1])
  assert.equal(commandReady, false)
  assert(!posted.some(item => item.type === 'profitia.dashboard-command.ready' && item.target === parentOrigin))
  assert(!posted.some(item => item.type === 'profitia.dashboard-command.init'))
  mismatchedScopeReceipt = true
  assert.equal((await readFetch(`${verification}&verificationScope=FULL`)).status, 503)
  assert.equal((await readFetch('/api/series?seriesId=b_c1_cl&range=1Y')).status, 403)
  assert.deepEqual(calls.map(call => new URL(call.url).searchParams.get('verificationScope')), ['FULL', 'FAST', 'FAST', 'FULL', null])
  for (const { method, url } of calls) {
    assert.equal(method, 'GET')
    assert.equal(new URL(url).origin, parentOrigin)
    assert.equal(new URL(url).searchParams.get('organisationId'), A)
  }
})
