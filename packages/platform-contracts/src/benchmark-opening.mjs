import {createHash} from 'node:crypto'

export const BENCHMARK_OPENING_CONTRACT=Object.freeze({id:'profitia.benchmark-history-opening',version:'1.0.0'})
export const BENCHMARK_OPENING_OPERATION='benchmark.history.open'
export const BENCHMARK_OPENING_PROJECTION='benchmark-opening-receipt-v1'
export const BENCHMARK_OPENING_RULE=Object.freeze({feature:'benchmark',resourceType:'benchmark_history_opening',dataClass:'OPERATION_AUDIT',effect:'WRITE',product:'SPENDGURU',mode:'ORGANISATION'})
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i
const plain=(v,keys)=>v&&Object.getPrototypeOf(v)===Object.prototype&&Reflect.ownKeys(v).length===keys.length&&Object.keys(v).sort().join(',')===[...keys].sort().join(',')&&Object.values(Object.getOwnPropertyDescriptors(v)).every(d=>'value'in d&&d.enumerable)
const invalid=()=>{throw new TypeError('Closed native Benchmark opening contract required')}
const text=v=>typeof v==='string'&&v.length>0&&v.length<=256

/** Explicit native adoption; no network, quota policy, service or another optional authority. */
export function benchmarkOpeningAdoption(options){
  if(options.benchmarkOpening===undefined)return false
  const a=options.application
  if(!plain(options.benchmarkOpening,['contractVersion'])||options.benchmarkOpening.contractVersion!=='1.0.0'
    ||a?.appId!=='spendguru'||a.environment!=='development'||!['SPENDGURU_SAAS','PORR_SUITE'].includes(a.profileId)
    ||a.operations?.join(',')!==BENCHMARK_OPENING_OPERATION||a.features?.join(',')!=='benchmark'
    ||['knowledgeSchemaDigest','organisationBootstrapSchemaDigest','organisationLifecycleSchemaDigest','recurringSchemaDigest','assistantSchemaDigest','requestQuotaSchemaDigest','requestBenchmarkQuotaSchemaDigest','locationAdmissionSchemaDigest','reportAdmissionSchemaDigest'].some(k=>options[k]!==undefined))invalid()
  return true
}
export function readBenchmarkOpening(value){
  if(!plain(value,['openingId','seriesId','range'])||typeof value.openingId!=='string'||!value.openingId.startsWith('finder_')||!uuid.test(value.openingId.slice(7))
    ||typeof value.seriesId!=='string'||!/^[a-z0-9_./-]{1,256}$/i.test(value.seriesId)||!['1M','3M','6M','1Y','3Y','5Y','ALL'].includes(value.range))invalid()
  return Object.freeze({openingId:value.openingId,seriesId:value.seriesId,range:value.range})
}
export const benchmarkOpeningResourceId=opening=>`benchmark-opening:${readBenchmarkOpening(opening).openingId}`
const headers=['origin','content-type','purpose','sec-purpose','next-router-prefetch','x-middleware-prefetch','authorization','cookie']
function requestFingerprint(request){
  if(!(request instanceof Request)||request.method!=='POST')invalid()
  const url=new URL(request.url)
  if(!['http:','https:'].includes(url.protocol)||url.username||url.password||url.search||url.hash||request.headers.get('origin')!==url.origin
    ||request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json'
    ||['purpose','sec-purpose'].some(h=>/prefetch/i.test(request.headers.get(h)??''))
    ||['next-router-prefetch','x-middleware-prefetch'].some(h=>request.headers.has(h)))invalid()
  return createHash('sha256').update(JSON.stringify([request.url,request.method,...headers.map(h=>request.headers.get(h))])).digest('hex')
}
export async function readBenchmarkOpeningRequest(request,payload){
  const fingerprint=requestFingerprint(request),body=readBenchmarkOpening(await request.clone().json())
  if(JSON.stringify(body)!==JSON.stringify(readBenchmarkOpening(payload)))invalid()
  return fingerprint
}
export function assertBenchmarkOpeningRequest(request,fingerprint){if(requestFingerprint(request)!==fingerprint)invalid()}
export function assertBenchmarkOpeningScope({request,state,identity,moduleEvidence}){
  const opening=readBenchmarkOpening(request.payload),r=state.resource
  if(identity.kind!=='HUMAN'||moduleEvidence?.moduleId!=='benchmark'||!text(request.organisationId)
    ||request.resourceId!==benchmarkOpeningResourceId(opening)||r.id!==request.resourceId||r.ownerOrganisationId!==request.organisationId
    ||r.ownerUserId!==identity.actorId||r.type!==BENCHMARK_OPENING_RULE.resourceType||r.dataClass!=='OPERATION_AUDIT'
    ||r.version!=='benchmark-opening-intent-v1'||r.projectionVersion!==BENCHMARK_OPENING_PROJECTION
    ||!Array.isArray(state.access.denies))invalid()
  return !state.access.denies.some(d=>d.operation===BENCHMARK_OPENING_OPERATION&&d.feature==='benchmark'&&(d.resourceId===null||d.resourceId===request.resourceId))
}
/** Validate the SG Runtime-owned receipt, never mint a cycle or permission. */
export function assertBenchmarkOpeningReceipt(value,context){
  const opening=readBenchmarkOpening(context.payload)
  if(!plain(value,['actorId','organisationId','seriesId','openingId','runId'])||value.actorId!==context.actorId||value.organisationId!==context.organisationId
    ||value.seriesId!==opening.seriesId||value.openingId!==opening.openingId||!uuid.test(value.runId??''))invalid()
  return value
}
/** Binding check INSIDE a fresh native knowledge.read action/projection. This
 * does not authenticate, authorize, read data or reuse the earlier ALLOW. */
export function assertBenchmarkOpeningPublication({receipt,context,verifiedVersion,storedVersion}){
  if(!plain(receipt,['actorId','organisationId','seriesId','openingId','runId'])||!text(receipt.actorId)||!text(receipt.organisationId)
    ||typeof receipt.seriesId!=='string'||!/^[a-z0-9_./-]{1,256}$/i.test(receipt.seriesId)||!uuid.test(receipt.runId??'')
    ||typeof receipt.openingId!=='string'||!receipt.openingId.startsWith('finder_')||!uuid.test(receipt.openingId.slice(7))
    ||context?.contractId!=='profitia.operation-context'||context.contractVersion!=='1.0.0'||context.applicationId!=='spendguru'||context.environment!=='development'
    ||context.operation!=='knowledge.read'||context.effect!=='READ'||context.feature!=='market'||context.actorKind!=='HUMAN'
    ||context.actorId!==receipt.actorId||context.subjectUserId!==receipt.actorId||context.organisationId!==receipt.organisationId
    ||context.moduleEvidence?.moduleId!=='benchmark'||context.resourceId!==`market-history:${receipt.seriesId}`||context.resource?.id!==context.resourceId
    ||context.resource.type!=='market_knowledge'||context.resource.dataClass!=='SHARED_KNOWLEDGE'
    ||!(verifiedVersion===null||text(verifiedVersion))||verifiedVersion!==storedVersion)invalid()
}
export async function benchmarkOpeningSourceDigest(){const fs=await import('node:fs');return createHash('sha256').update(fs.readFileSync(new URL('./benchmark-opening.mjs',import.meta.url))).update(fs.readFileSync(new URL('./benchmark-opening.d.mts',import.meta.url))).digest('hex')}
