import { createHash } from 'node:crypto'

// Product-side contract for the existing native Current queue, NOT an activation.
// A Source-owner-qualified implementation must supply the closed atomic port.
// Its SQL fence must bind the slot to the native effect, not merely a JS lease.
const SERIES = 'b_c1_cl' as const
const MODELS = ['naive','damped_holt','ets','arima'] as const
const SEMANTICS = ['MONTHLY_AVERAGE','END_OF_PERIOD','ROLLING_DAILY_POINT_IN_TIME'] as const
type Model = typeof MODELS[number]
type Semantics = typeof SEMANTICS[number]
type Kind = 'CURRENT' | 'VERIFICATION'
export type ScheduledCommand = Readonly<{seriesId: typeof SERIES;modelId:Model;targetSemantics:Semantics;kind:Kind}>
export type Publication = Readonly<{seriesId:typeof SERIES;runId:string;effectId:string;canonicalObservationDigest:string;latestObservationDate:string;status:'UPDATED'|'UNCHANGED';changedObservationCount:number}>
type Scope = Readonly<{actor:'SERVICE';environment:'development';resources:readonly string[];expiresAt:string;serviceId:string;grantVersion:string}>
type Variant = Readonly<{seriesId:string;modelId:Model;targetSemantics:Semantics;sourceAvailability:string;preparedReadAuthority:unknown;status:string;currentReadiness:string;fullVerificationReadiness:string}>
type PlanItem = Readonly<{key:string;command:ScheduledCommand}>
export type Lease = Readonly<{slot:string;runId:string;fence:string}>
type Frozen = Readonly<{publication:Publication;items:readonly PlanItem[]}>
export type Observation = Readonly<{key:string;effectId:string;payloadDigest:string;observedBeforeAttempt:boolean}>
type Receipt = Readonly<{key:string;effectId:string;payloadDigest:string;seriesId:string;sourceId:string;status:'COMMITTED'}>
type Outcome = Readonly<{status:'NO_OP'|'HISTORY_ONLY'|'DISPATCHED';publication:Publication;observations:readonly Observation[]}>
// Store is authoritative for cross-process leases, immutable plan and completion.
// Every mutating method must atomically validate lease/fence and the scope binding.
export type DurablePort = {
 claim(slot:string,runId:string,scope:Scope):Promise<{kind:'BUSY'}|{kind:'AWAITING_HISTORY'}|{kind:'COMPLETED';outcome:Outcome}|{kind:'LEASE';lease:Lease;frozen:Frozen|null}>
 assertLease(lease:Lease,scope:Scope):Promise<void>
 freeze(lease:Lease,scope:Scope,candidate:Frozen):Promise<Frozen>
 observe(lease:Lease,scope:Scope,observation:Observation):Promise<Observation>
 complete(lease:Lease,scope:Scope,outcome:Outcome):Promise<Outcome>
}
export type NativePort = {
 // Exhaustive separately admitted scheduler scope, not projected current_state(resource).
 readScope():Promise<Scope>
 readCommittedHistory(runId:string):Promise<Publication|null>
 readReadiness(p:Publication):Promise<{seriesId:string;sourceFrequency:string;sourceAvailability:string;variants:readonly Variant[]}>
 // Must be independently read from the exact native committed effect and immutable receipt.
 readCommitted(lease:Lease,item:PlanItem):Promise<Receipt|null>
 // Existing writer only, atomic fence/authority/digest recheck when binding native effect.
 deliverFenced(lease:Lease,scope:Scope,item:PlanItem,publication:Publication):Promise<void>
 payloadDigest(command:ScheduledCommand):string
}
const digest = /^[a-f0-9]{64}$/
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
function invariant(ok:unknown,reason:string): asserts ok {if(!ok)throw Error(reason)}
const stable = (v:unknown):unknown=>Array.isArray(v)?v.map(stable):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a.localeCompare(b)).map(([k,x])=>[k,stable(x)])):v
const same = (a:unknown,b:unknown)=>JSON.stringify(stable(a))===JSON.stringify(stable(b))
function key(slot:string,p:Publication,c:ScheduledCommand){
 // Historical coordinator's key layout preserved.
 return 'scheduled_brent_'+createHash('sha256').update(JSON.stringify([slot,p.canonicalObservationDigest,`${c.modelId}:${c.targetSemantics}`,c.kind])).digest('hex')
}
function verifyPublication(p:Publication,lease:Lease,now:number){
 invariant(p.seriesId===SERIES&&p.runId===lease.runId&&uuid.test(p.effectId)&&digest.test(p.canonicalObservationDigest)&&Number.isFinite(Date.parse(p.latestObservationDate))&&Date.parse(p.latestObservationDate)<=now&&Number.isInteger(p.changedObservationCount)&&p.changedObservationCount>=0&&p.status===(p.changedObservationCount===0?'UNCHANGED':'UPDATED'),'COMMITTED_HISTORY_MISMATCH')
}
function plan(slot:string,p:Publication,s:Awaited<ReturnType<NativePort['readReadiness']>>): readonly PlanItem[]{
 invariant(s.seriesId===SERIES&&s.sourceFrequency==='DAILY'&&s.sourceAvailability==='AVAILABLE','BRENT_READINESS_UNAVAILABLE')
 const missing=new Set(MODELS.flatMap(m=>SEMANTICS.map(t=>`${m}:${t}`))),items:PlanItem[]=[]
 for(const v of s.variants){
  invariant(v.seriesId===SERIES&&missing.delete(`${v.modelId}:${v.targetSemantics}`)&&v.sourceAvailability==='AVAILABLE'&&v.preparedReadAuthority&&['AVAILABLE','STALE','NOT_PREPARED','PREPARATION_REQUIRED'].includes(v.status),'BRENT_VARIANT_NOT_ADMITTED')
  const kind=v.fullVerificationReadiness!=='READY'?'VERIFICATION':v.currentReadiness!=='READY'?'CURRENT':null
  if(kind){const command={seriesId:SERIES,modelId:v.modelId,targetSemantics:v.targetSemantics,kind} as const;items.push({key:key(slot,p,command),command})}
 }
 invariant(missing.size===0,'BRENT_MATRIX_INCOMPLETE')
 return items.sort((a,b)=>a.key.localeCompare(b.key))
}
function validatePlan(lease:Lease,f:Frozen){
 const variants=new Set<string>()
 for(const item of f.items){const c=item.command,variant=`${c.modelId}:${c.targetSemantics}`;invariant(c.seriesId===SERIES&&MODELS.includes(c.modelId)&&SEMANTICS.includes(c.targetSemantics)&&['CURRENT','VERIFICATION'].includes(c.kind)&&!variants.has(variant)&&item.key===key(lease.slot,f.publication,c),'INVALID_FROZEN_PLAN');variants.add(variant)}
}
/** Caller is installed in existing Current native queue process after the existing
 * History producer publishes its COMMITTED slot. No provider, compute, credentials,
 * loop or alternate writer in this implementation. A completed slot is never reopened. */
export function createDurableBrentCycle(store:DurablePort,native:NativePort,now=Date.now){
 return async (scheduledAt:Date,historyRunId:string)=>{
  const slot=scheduledAt.toISOString()
  invariant(scheduledAt.getTime()<=now()&&/^[\w.:-]{1,128}$/.test(historyRunId),'INVALID_SLOT')
  const scope=async()=>{const s=await native.readScope();invariant(s.actor==='SERVICE'&&s.environment==='development'&&s.resources.length===1&&s.resources[0]===SERIES&&Date.parse(s.expiresAt)>now()&&uuid.test(s.serviceId)&&s.grantVersion.length>0,'EXACT_BRENT_SCOPE_REQUIRED');return s}
  const claimed=await store.claim(slot,historyRunId,await scope())
  if(claimed.kind==='BUSY')return {status:'IN_PROGRESS' as const}
  if(claimed.kind==='AWAITING_HISTORY')return {status:'AWAITING_HISTORY' as const}
  if(claimed.kind==='COMPLETED')return {status:'REPLAY' as const,outcome:claimed.outcome}
  const {lease}=claimed
  invariant(lease.slot===slot&&lease.runId===historyRunId&&lease.fence.length>0,'FOREIGN_SLOT')
  const check=async()=>{const s=await scope();await store.assertLease(lease,s);return s}
  await check()
  const p=await native.readCommittedHistory(historyRunId)
  if(!p)return {status:'AWAITING_HISTORY' as const}
  verifyPublication(p,lease,now())
  let frozen=claimed.frozen
  if(!frozen){const proposal={publication:p,items:plan(slot,p,await native.readReadiness(p))};frozen=await store.freeze(lease,await check(),proposal);invariant(same(frozen,proposal),'FROZEN_PLAN_CONFLICT')}
  // Even after interruption a changed History digest cannot reinterpret old plan.
  invariant(same(frozen.publication,p),'FROZEN_HISTORY_CHANGED')
  validatePlan(lease,frozen)
  const observations:Observation[]=[]
  for(const item of frozen.items){
   await check()
   let r=await native.readCommitted(lease,item);const observedBeforeAttempt=!!r
   if(!r){await native.deliverFenced(lease,await check(),item,p);r=await native.readCommitted(lease,item)}
   invariant(r&&r.status==='COMMITTED'&&r.key===item.key&&r.seriesId===SERIES&&r.sourceId==='sg2.forecast.queue'&&uuid.test(r.effectId)&&digest.test(r.payloadDigest)&&r.payloadDigest===native.payloadDigest(item.command),'NATIVE_COMMITTED_EFFECT_REQUIRED')
   const observed={key:r.key,effectId:r.effectId,payloadDigest:r.payloadDigest,observedBeforeAttempt}
   const saved=await store.observe(lease,await check(),observed)
   invariant(saved.key===observed.key&&saved.effectId===observed.effectId&&saved.payloadDigest===observed.payloadDigest&&typeof saved.observedBeforeAttempt==='boolean','OBSERVATION_READBACK_MISMATCH')
   observations.push(saved)
  }
  invariant(new Set(observations.map(o=>o.effectId)).size===observations.length,'DUPLICATE_NATIVE_EFFECT')
  const outcome:Outcome={status:frozen.items.length?'DISPATCHED':p.status==='UNCHANGED'?'NO_OP':'HISTORY_ONLY',publication:p,observations}
  const actual=await store.complete(lease,await check(),outcome)
  invariant(same(actual,outcome),'COMPLETION_READBACK_MISMATCH')
  return actual
 }
}

/** Bounded ordinary-role SQL adapter. The scheduler has no table or writer
 * permissions; only this fixed endpoint set is used. It is not a scheduler. */
export function createSqlDurableBrentCycle(options: {
 organisationId:string
 query:(sql:string,values:readonly unknown[])=>Promise<readonly {value:unknown}[]>
 readReadiness:NativePort['readReadiness']
 deliver:NativePort['deliverFenced']
 payloadDigest:NativePort['payloadDigest']
 now?:()=>number
}) {
 const org=options.organisationId
 invariant(uuid.test(org),'INVALID_ORGANISATION')
 async function query<T>(sql:string,...args:unknown[]):Promise<T>{
  const rows=await options.query(sql,args)
  invariant(rows.length===1&&Object.hasOwn(rows[0],'value'),'CYCLE_READBACK_REQUIRED')
  return rows[0].value as T
 }
 const transition=<T>(op:string,lease:Lease,input:unknown=null)=>query<T>(
  'SELECT profitia_forecast_cycle.transition($1,$2::timestamptz,$3,$4::uuid,$5::bigint,$6::jsonb) AS value',
  op,lease.slot,lease.runId,org,lease.fence,JSON.stringify(input))
 const store:DurablePort={
  claim:(slot,runId)=>query('SELECT profitia_forecast_cycle.claim_cycle($1::timestamptz,$2,$3::uuid) AS value',slot,runId,org),
  assertLease:async lease=>{invariant(await transition('assert',lease)===true,'CYCLE_FENCE_DENIED')},
  freeze:(lease,_scope,candidate)=>transition('freeze',lease,candidate),
  observe:(lease,_scope,observation)=>transition('observe',lease,observation),
  complete:(lease,_scope,outcome)=>transition('complete',lease,outcome),
 }
 const native:NativePort={
  readScope:()=>query('SELECT profitia_forecast_cycle.read_scope($1::uuid) AS value',org),
  readCommittedHistory:runId=>query('SELECT profitia_forecast_cycle.read_history($1,$2::uuid) AS value',runId,org),
  readReadiness:options.readReadiness,
  readCommitted:(lease,item)=>transition('read',lease,{key:item.key}),
  deliverFenced:options.deliver,
  payloadDigest:options.payloadDigest,
 }
 return createDurableBrentCycle(store,native,options.now)
}
