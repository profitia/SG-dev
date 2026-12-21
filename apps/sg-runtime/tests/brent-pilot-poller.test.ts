import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createBrentPilotPoller,readBrentPilotPlan} from '../lib/forecast/brent-pilot-poller.ts'

const slot={scheduledAt:'2026-12-21T07:20:00.000Z',historyRunId:'forecasts-e1-t03-brent-20261221-r1',expiresAt:'2026-12-22T07:20:00.000Z'}
const second={scheduledAt:'2026-12-22T07:20:00.000Z',historyRunId:'forecasts-e1-t03-brent-20261222-r1',expiresAt:'2026-12-23T07:20:00.000Z'}
const env={APP_ENV:'development',TARGET_ENVIRONMENT:'development',RENDER_SERVICE_ID:'srv-dapa3vlg1s2s739vp7dg',RENDER_GIT_COMMIT:'a'.repeat(40),PROFITIA_BRENT_PILOT_ENABLED:'true',PROFITIA_BRENT_PILOT_CONFIGURATION_VERSION:'sg2-brent-durable-pilot-dev-v1',PROFITIA_FORECAST_DISPATCH_ENABLED:'true',PROFITIA_BRENT_PILOT_ORGANISATION_ID:'00000000-0000-4000-8000-000000000101',PROFITIA_BRENT_PILOT_SLOTS:JSON.stringify([slot,second])}
const plan=readBrentPilotPlan(env)!

test('pilot off by default, only exact Current Development worker, two finite ordered slots and exact history run IDs',()=>{
 assert.equal(readBrentPilotPlan({}),null)
 assert.equal(readBrentPilotPlan({...env,PROFITIA_BRENT_PILOT_ENABLED:'false'}),null)
 assert.deepEqual(plan.slots,[slot,second]);assert.ok(Object.isFrozen(plan.slots[0]))
 for(const patch of [{PROFITIA_BRENT_PILOT_ENABLED:'1'},{APP_ENV:'production'},{TARGET_ENVIRONMENT:'staging'},{RENDER_SERVICE_ID:'srv-dapa40ad0e5s73f8bjm0'},{PROFITIA_FORECAST_DISPATCH_ENABLED:'false'},{RENDER_GIT_COMMIT:'main'},{PROFITIA_BRENT_PILOT_CONFIGURATION_VERSION:'old'},{PROFITIA_BRENT_PILOT_ORGANISATION_ID:'*'}])assert.throws(()=>readBrentPilotPlan({...env,...patch}),/unavailable/)
 for(const slots of [[],[slot,slot],[second,slot],[slot,second,{...second}], [{...slot,seriesId:'bz_c1_cl'}],[{...slot,historyRunId:'history *'}],[{...slot,scheduledAt:'2026-12-21T07:20:00Z'}],[{...slot,expiresAt:'2026-12-25T07:20:00.000Z'}]])assert.throws(()=>readBrentPilotPlan({...env,PROFITIA_BRENT_PILOT_SLOTS:JSON.stringify(slots)}),/unavailable/)
})

test('existing worker polls only after schedule, waits for committed History, exact replay, second slot NO_OP then no further calls',async()=>{
 let now=Date.parse(slot.scheduledAt)-1
 const calls:string[][]=[],events:string[]=[]
 const dispatched={status:'DISPATCHED',observations:[{id:'one'}]},noop={status:'NO_OP',observations:[]}
 const results=[{status:'AWAITING_HISTORY'},{status:'IN_PROGRESS'},dispatched,{status:'REPLAY',outcome:{observations:[{id:'one'}],status:'DISPATCHED'}},noop,{status:'REPLAY',outcome:noop}]
 const poll=createBrentPilotPoller(plan,async(when,run)=>{calls.push([when.toISOString(),run]);return results.shift()!},event=>events.push(event.status),()=>now)
 assert.equal(await poll.runOne(),false);assert.equal(calls.length,0)
 now++;assert.equal(await poll.runOne(),false);assert.equal(await poll.runOne(),false);assert.equal(calls.length,1)
 now+=30_000;assert.equal(await poll.runOne(),false)
 now+=30_000;assert.equal(await poll.runOne(),true)
 now+=30_000;assert.equal(await poll.runOne(),true)
 now+=30_000;assert.equal(await poll.runOne(),false);assert.equal(calls.length,4)
 now=Date.parse(second.scheduledAt);assert.equal(await poll.runOne(),true)
 now+=30_000;assert.equal(await poll.runOne(),true)
 now+=30_000;assert.equal(await poll.runOne(),false)
 assert.deepEqual(events,['DISPATCHED','REPLAY','NO_OP','REPLAY']);assert.deepEqual(calls,[...Array(4).fill([slot.scheduledAt,slot.historyRunId]),...Array(2).fill([second.scheduledAt,second.historyRunId])])
})

test('no competing calls; restart accepts durable replay and never recreates completed slot',async()=>{
 let now=Date.parse(slot.scheduledAt),release!:()=>void,n=0
 const events:string[]=[]
 const poll=createBrentPilotPoller(plan,async()=>{n++;await new Promise<void>(r=>release=r);return {status:'REPLAY',outcome:{status:'NO_OP'}}},e=>events.push(e.status),()=>now)
 const first=poll.runOne();assert.equal(await poll.runOne(),false);release();assert.equal(await first,true)
 now+=30_000;assert.equal(await poll.runOne(),false);assert.equal(n,1);assert.deepEqual(events,['REPLAY'])
})

test('failed, mismatched replay, expired or non-replay after completion stops lane without retrying writer',async()=>{
 for(const result of [{status:'REPLAY',outcome:{status:'HISTORY_ONLY'}},{status:'AWAITING_HISTORY'},{status:'NO_OP'},{status:'DENIED'}]){
  let now=Date.parse(slot.scheduledAt),calls=0;const logs:string[]=[]
  const poll=createBrentPilotPoller(plan,async()=>++calls===1?{status:'NO_OP'}:result,e=>logs.push(e.status),()=>now)
  assert.equal(await poll.runOne(),true);now+=30_000;assert.equal(await poll.runOne(),false);now=Date.parse(second.scheduledAt);assert.equal(await poll.runOne(),false);assert.equal(calls,2);assert.deepEqual(logs,['NO_OP','STOP_DENIED_OR_FAILED'])
 }
 let n=0;const logs:string[]=[]
 const expired=createBrentPilotPoller(plan,async()=>{n++;throw Error('cannot run')},e=>logs.push(e.status),()=>Date.parse(slot.expiresAt))
 assert.equal(await expired.runOne(),false);assert.equal(n,0);assert.deepEqual(logs,['STOP_EXPIRED'])
 const failed=createBrentPilotPoller(plan,async()=>{n++;throw Error('denied')},e=>logs.push(e.status),()=>Date.parse(slot.scheduledAt))
 assert.equal(await failed.runOne(),false);assert.equal(await failed.runOne(),false);assert.equal(n,1);assert.deepEqual(logs,['STOP_EXPIRED','STOP_DENIED_OR_FAILED'])
})
