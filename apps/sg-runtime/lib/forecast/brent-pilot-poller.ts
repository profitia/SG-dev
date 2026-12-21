// E1-only scheduling lane. Runs inside the existing native Current worker;
// the database remains the authority for leases, History receipts and effects.
const CURRENT_SERVICE='srv-dapa3vlg1s2s739vp7dg'
const VERSION='sg2-brent-durable-pilot-dev-v1'
export const BRENT_SCHEDULER_ROLE='sg2_forecast_brent_scheduler_development_runtime'
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const ISO=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/
// The exact run ID is supplied by the existing History operator, not generated here.
const RUN=/^[A-Za-z0-9_.:-]{1,128}$/
const MAX_WINDOW=48*60*60*1000
const MIN_POLL=30_000
const unavailable=():never=>{throw Error('Brent E1 pilot configuration unavailable')}
type Input=Readonly<Record<string,string|undefined>>
export type BrentPilotSlot=Readonly<{scheduledAt:string;historyRunId:string;expiresAt:string}>
export type BrentPilotPlan=Readonly<{organisationId:string;slots:readonly BrentPilotSlot[]}>
function canonicalTime(v:unknown):v is string{return typeof v==='string'&&ISO.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString()===v}
export function readBrentPilotPlan(env:Input):BrentPilotPlan|null {
  const flag=env.PROFITIA_BRENT_PILOT_ENABLED
  if(flag===undefined||flag==='false')return null
  if(flag!=='true'||env.APP_ENV!=='development'||env.TARGET_ENVIRONMENT!=='development'||env.RENDER_SERVICE_ID!==CURRENT_SERVICE
    ||env.PROFITIA_BRENT_PILOT_CONFIGURATION_VERSION!==VERSION||env.PROFITIA_FORECAST_DISPATCH_ENABLED!=='true'
    ||!/^[a-f0-9]{40}$/.test(env.RENDER_GIT_COMMIT??'')||!UUID.test(env.PROFITIA_BRENT_PILOT_ORGANISATION_ID??''))return unavailable()
  let input:unknown;try{input=JSON.parse(env.PROFITIA_BRENT_PILOT_SLOTS??'')}catch{return unavailable()}
  if(!Array.isArray(input)||input.length<1||input.length>2)return unavailable()
  const runIds=new Set<string>(),slots:BrentPilotSlot[]=[]
  for(const item of input){
    if(!item||typeof item!=='object'||Array.isArray(item)||Object.keys(item).sort().join(',')!=='expiresAt,historyRunId,scheduledAt'
      ||!canonicalTime(item.scheduledAt)||!canonicalTime(item.expiresAt)||typeof item.historyRunId!=='string'||!RUN.test(item.historyRunId)
      ||Date.parse(item.expiresAt)<=Date.parse(item.scheduledAt)||Date.parse(item.expiresAt)-Date.parse(item.scheduledAt)>MAX_WINDOW
      ||runIds.has(item.historyRunId)||slots.length>0&&Date.parse(item.scheduledAt)<=Date.parse(slots[slots.length-1].scheduledAt))return unavailable()
    runIds.add(item.historyRunId);slots.push(Object.freeze({scheduledAt:item.scheduledAt,historyRunId:item.historyRunId,expiresAt:item.expiresAt}))
  }
  return Object.freeze({organisationId:env.PROFITIA_BRENT_PILOT_ORGANISATION_ID!,slots:Object.freeze(slots)})
}
const outcomes=new Set(['NO_OP','HISTORY_ONLY','DISPATCHED'])
type CycleResult={status:string;outcome?:unknown}
type Cycle=(scheduledAt:Date,runId:string)=>Promise<CycleResult>
type Event={status:string;slot:string;runId:string;outcomeStatus?:string}
const stable=(v:unknown):unknown=>Array.isArray(v)?v.map(stable):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a.localeCompare(b)).map(([k,x])=>[k,stable(x)])):v
const same=(a:unknown,b:unknown)=>JSON.stringify(stable(a))===JSON.stringify(stable(b))
function isOutcome(v:unknown):v is {status:string}{return !!v&&typeof v==='object'&&typeof (v as {status?:unknown}).status==='string'&&outcomes.has((v as {status:string}).status)}
/** At most two explicitly admitted E1 slots, never an unbounded recurrence.
 * A completed slot is verified by an exact replay. Only AWAITING_HISTORY and
 * IN_PROGRESS may be re-polled; a denial or expiry stops this process's lane.
 * No provider access, fallback writer, mutable run identity or new timer. */
export function createBrentPilotPoller(plan:BrentPilotPlan,cycle:Cycle,record:(e:Event)=>void,now=Date.now){
  let index=0,expected:CycleResult|undefined,next=0,stopped=false,running=false
  function log(e:Event){try{record(e)}catch{/* logging cannot alter the effect */}}
  return Object.freeze({async runOne(){
    if(stopped||running||index>=plan.slots.length||now()<next)return false
    const slot=plan.slots[index],date=Date.parse(slot.scheduledAt),expires=Date.parse(slot.expiresAt)
    if(now()<date)return false
    const event={slot:slot.scheduledAt,runId:slot.historyRunId}
    if(now()>=expires){stopped=true;log({status:'STOP_EXPIRED',...event});return false}
    running=true;next=now()+MIN_POLL
    try{
      const result=await cycle(new Date(slot.scheduledAt),slot.historyRunId)
      if(expected&&result.status!=='REPLAY')throw Error('Brent completed slot was not replayed')
      if(result.status==='AWAITING_HISTORY'||result.status==='IN_PROGRESS')return false
      if(result.status==='REPLAY'){
        if(!isOutcome(result.outcome)||expected&&!same(expected,result.outcome))throw Error('Brent replay disagreement')
        log({status:'REPLAY',outcomeStatus:result.outcome.status,...event});index++;expected=undefined;return true
      }
      if(!isOutcome(result)||expected)throw Error('Brent terminal outcome disagreement')
      expected=result;log({status:result.status,...event});return true
    }catch{stopped=true;log({status:'STOP_DENIED_OR_FAILED',...event});return false}
    finally{running=false}
  }})
}
