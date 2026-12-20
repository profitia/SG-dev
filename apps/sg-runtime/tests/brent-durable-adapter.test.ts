import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import {fileURLToPath} from 'node:url'
import { assertIsolatedTestConnection } from '../../architecture-lab/src/operation-postgres-fixture.mjs'
import { createHash, randomUUID } from 'node:crypto'
import { createSqlDurableBrentCycle, type NativePort } from '../lib/forecast/brent-durable-cycle.ts'

// Mandatory within the native SG2 operation-context lane. Never adopt
// a configured product DB; use the existing private synthetic loopback root.
const root=new URL(assertIsolatedTestConnection(process.env.SG2_OPERATION_TEST_OWNER_URL,'sg2_operation_test','architecture_test_owner'))
const db='sg2_brent_slot_'+randomUUID().replaceAll('-','')
const pg='psql'
const baseEnv={PATH:process.env.PATH??'',PGHOST:root.hostname,PGPORT:root.port||'5432',PGPASSWORD:decodeURIComponent(root.password),PGCONNECT_TIMEOUT:'5'}
const execSql=(role:string,database:string,statement:string,params:string[]=[])=>execFileSync(pg,['-XAtq','-v','ON_ERROR_STOP=1','-U',role,'-d',database,...params],{input:statement+'\n',encoding:'utf8',env:baseEnv,stdio:['pipe','pipe','pipe']}).trim()
function initFixture(){
 execSql('architecture_test_owner','sg2_operation_test',`CREATE DATABASE ${db}`)
 const app='../prisma-market-data/',access='../../../packages/platform-contracts/migrations/access/'
 const resolve=(relative:string)=>fileURLToPath(new URL(relative,import.meta.url))
 const src=Object.fromEntries(Object.entries({source008:access+'008-platform-ingestion.sql',source009:access+'009-external-call-admission.sql',source012:access+'012-native-external-transport.sql',source024:access+'024-unmetered-public-sources.sql',history003:app+'private-write/003-market-history.sql',forecast001:app+'private-write/001-forecast-queue.sql',candidate005:app+'private-write/005-brent-cycle-source-fence.sql',candidate006:app+'private-write/006-brent-cycle-completion.sql',marketRead:app+'private-read/001-stored-history-read.sql',forecastRead:app+'private-read/002-stored-rolling-current.sql'}).map(([k,v])=>[k,resolve(v)]))
 const dig=(p:string)=>createHash('sha256').update(readFileSync(p)).digest('hex')
 const args={...src,fixture_db:db,decision:randomUUID(),source_digest:dig(src.source008),external_digest:dig(src.source009),unmetered_digest:dig(src.source024),queue_digest:dig(src.forecast001),market_digest:dig(src.marketRead),forecast_digest:dig(src.forecastRead)}
 // The exact fixture SQL is checked in; all migration paths point to the
 // candidate's physical files, not a local Homebrew checkout or network.
 execSql('architecture_test_owner','sg2_operation_test',readFileSync(resolve('./fixtures/brent-durable-slot.sql'),'utf8'),Object.entries(args).flatMap(([k,v])=>['-v',`${k}=${v}`]))
}
const org='00000000-0000-4000-8000-000000000201'
const slot=new Date('2026-01-14T06:00:00.000Z')
const second=new Date('2026-01-15T06:00:00.000Z')
const third=new Date('2026-01-16T06:00:00.000Z')
const fourth=new Date('2026-01-17T06:00:00.000Z')
const hash=(v:string)=>createHash('sha256').update(v).digest('hex')
const canonical=(c:Record<string,string>)=>JSON.stringify(Object.fromEntries(Object.entries(c).sort(([a],[b])=>a.localeCompare(b))))
const digest:NativePort['payloadDigest']=c=>hash('{"content":'+canonical(c)+',"sourceId":"sg2.forecast.queue"}')
function sql(role:string,statement:string,values:readonly unknown[]=[]){
 const args=values.flatMap((v,i)=>['-v',`arg${i+1}=${String(v)}`])
 return execSql(role,db,statement.replace(/\$(\d+)/g,(_,i)=>`:'arg${i}'`),args)
}
const scheduler=(statement:string,values:readonly unknown[]=[])=>sql('brent_slot_scheduler_fixture',statement,values)
const admin=(statement:string,values:readonly unknown[]=[])=>sql('architecture_test_owner',statement,values)
const query=async(statement:string,values:readonly unknown[])=>{const out=scheduler(statement,values);return [{value:out?JSON.parse(out):null}]}
const ready=(allReady:boolean):Awaited<ReturnType<NativePort['readReadiness']>>=>({seriesId:'b_c1_cl',sourceFrequency:'DAILY',sourceAvailability:'AVAILABLE',variants:
 (['naive','damped_holt','ets','arima'] as const).flatMap(modelId=>(['MONTHLY_AVERAGE','END_OF_PERIOD','ROLLING_DAILY_POINT_IN_TIME'] as const).map(targetSemantics=>({
  seriesId:'b_c1_cl',modelId,targetSemantics,sourceAvailability:'AVAILABLE',preparedReadAuthority:{},status:'AVAILABLE',fullVerificationReadiness:'READY',
  currentReadiness:!allReady&&modelId==='naive'&&targetSemantics==='MONTHLY_AVERAGE'?'STALE':'READY'
 })))})
const transition=(op:string,when:Date,run:string,fence:string,input:unknown)=>scheduler('SELECT profitia_forecast_cycle.transition($1,$2::timestamptz,$3,$4::uuid,$5::bigint,$6::jsonb);',[op,when.toISOString(),run,org,fence,JSON.stringify(input)])
function seedHistory(run:string,status:'UPDATED'|'UNCHANGED'){
 const effect=randomUUID(); const key=hash(effect)
 admin(`BEGIN; SET LOCAL ROLE profitia_ingestion_owner;
 INSERT INTO profitia_ingestion.effects(effect_id,key_digest,application_id,environment,service_id,source_id,resource_id,payload_digest,policy_id,policy_version,decision_id,status)
 VALUES($1,$2,'spendguru-market-history','development','00000000-0000-4000-8000-000000000033','sg2.market.history.persist','macrobond:b_c1_cl',$2,'00000000-0000-4000-8000-000000000102',1,gen_random_uuid(),'RESERVED');
 INSERT INTO profitia_market_history.ingestions(effect_id,run_id,series_id,service_id,history_fingerprint,provider_call_id,response_sha256,metadata,receipt)
 SELECT $1,$3,series_id,service_id,history_fingerprint,provider_call_id,response_sha256,metadata,receipt||jsonb_build_object('effectId',$1::text,'status',$4::text,'changedObservationCount',$5::int) FROM profitia_market_history.ingestions WHERE run_id='committed-fixture-run';
 UPDATE profitia_ingestion.effects SET status='COMMITTED',committed_at=clock_timestamp(),receipt=jsonb_build_object('effectId',effect_id::text,'status','COMMITTED') WHERE effect_id=$1;
 COMMIT;`,[effect,key,run,status,status==='UPDATED'?1:0])
}
function expire(when:Date){admin("SET ROLE profitia_ingestion_owner; UPDATE profitia_forecast_cycle.slots SET lease_until=clock_timestamp()-interval '1 second' WHERE scheduled_at=$1; RESET ROLE;",[when.toISOString()])}
let writes=0
// Real SQL001/005/006 binding, reserve, delivery and commit with fixture queue
// login. Synthetic job/trace only; no provider, actual model compute or live host.
const write:NativePort['deliverFenced']=async(lease,_scope,item,p)=>{
 writes++
 const cmd=canonical(item.command), payload=digest(item.command), decision=randomUUID()
 const effectKey=hash(JSON.stringify({applicationId:'spendguru-forecast-source',environment:'development',key:item.key,serviceId:'00000000-0000-4000-8000-000000000011',sourceId:'sg2.forecast.queue'}))
 sql('brent_slot_queue_fixture',`BEGIN;
 SELECT fixture_assert(profitia_ingestion.lock_ingestion('sg2.forecast.queue','b_c1_cl',profitia_ingestion.runtime_descriptor()->>'proofRef') IS NOT NULL,'source lock');
 SELECT fixture_assert(profitia_forecast_admission.bind_effect($1::timestamptz,$2::bigint,$3,$4,$5::uuid),'slot before reserve');
 SELECT profitia_ingestion.reserve('sg2.forecast.queue','b_c1_cl',$6,$7,$8::uuid) AS reservation \\gset
 SELECT (:'reservation'::jsonb->>'effectId') AS written_effect \\gset
 SELECT fixture_assert(profitia_forecast_admission.bind_effect(:'written_effect'::uuid,$8::uuid,$9,$1::timestamptz,$2::bigint,$3,$4,$5::uuid),'frozen effect');
 INSERT INTO public.forecast_preparation_job VALUES($10,'b_c1_cl',$11,$12,$13);
 INSERT INTO public.forecast_action_trace VALUES('b_c1_cl');
 SELECT fixture_assert(profitia_forecast_admission.record_delivery(:'written_effect'::uuid,$8::uuid,$9,$10,'QUEUED'),'immutable delivery');
 SELECT fixture_assert(profitia_ingestion.complete(:'written_effect'::uuid,$8::uuid)->>'status'='COMMITTED','committed effect'); COMMIT;`,
 [lease.slot,lease.fence,lease.runId,p.canonicalObservationDigest,org,payload,effectKey,decision,cmd,item.key,item.command.modelId,item.command.targetSemantics,item.command.kind])
}
const cycle=(readiness:NativePort['readReadiness'],deliver:NativePort['deliverFenced']=write)=>createSqlDurableBrentCycle({organisationId:org,query,readReadiness:readiness,deliver,payloadDigest:digest})
test('DEC-09 actual bounded adapter and SQL ledger: crash, lease expiry, one writer, immutable replay and NO_OP',async()=>{
 initFixture()
 try{
 seedHistory('unchanged-run','UNCHANGED'); seedHistory('incomplete-run','UNCHANGED'); seedHistory('changed-run','UPDATED')
 const pending=await cycle(async()=>{throw Error('must not read readiness')})(fourth,'missing-run')
 assert.deepEqual(pending,{status:'AWAITING_HISTORY'})
 assert.equal(admin("SELECT count(*) FROM profitia_forecast_cycle.slots"),'0')
 await assert.rejects(cycle(async()=>({...ready(true),variants:ready(true).variants.slice(1)}))(third,'incomplete-run'),/MATRIX_INCOMPLETE/)
 assert.equal(admin("SELECT completed FROM profitia_forecast_cycle.slots WHERE history_run_id='incomplete-run'"),'f')
 assert.equal(admin("SELECT frozen IS NULL FROM profitia_forecast_cycle.slots WHERE history_run_id='incomplete-run'"),'t')
 // Incomplete plan cannot be completed, even via the ordinary SQL scheduler.
 assert.throws(()=>transition('complete',third,'incomplete-run','1',{status:'NO_OP'}),/No frozen plan/)
 // Freeze a real 1-variant plan, commit native effect, crash before observing.
 await assert.rejects(cycle(async()=>ready(false),async(...args)=>{await write(...args);throw Error('simulated restart')})(slot,'committed-fixture-run'),/simulated restart/)
 assert.equal(writes,1)
 assert.equal(admin("SELECT completed FROM profitia_forecast_cycle.slots WHERE history_run_id='committed-fixture-run'"),'f')
 assert.deepEqual(await cycle(async()=>{throw Error('must not recompute')})(slot,'committed-fixture-run'),{status:'IN_PROGRESS'})
 expire(slot)
 const resumed=await cycle(async()=>{throw Error('frozen plan must survive restart')})(slot,'committed-fixture-run')
 assert.equal(resumed.status,'DISPATCHED'); assert.ok('observations' in resumed); assert.equal(resumed.observations.length,1); assert.equal(resumed.observations[0].observedBeforeAttempt,true)
 assert.equal(writes,1)
 assert.equal(admin("SELECT fence FROM profitia_forecast_cycle.slots WHERE history_run_id='committed-fixture-run'"),'2')
 assert.equal(admin("SELECT count(*) FROM profitia_forecast_admission.deliveries"),'1')
 assert.throws(()=>transition('assert',slot,'committed-fixture-run','1',null),/Stale or foreign slot/)
 assert.deepEqual(await cycle(async()=>{throw Error('must replay only')})(slot,'committed-fixture-run'),{status:'REPLAY',outcome:resumed})
 await assert.rejects(cycle(async()=>ready(true))(slot,'unchanged-run'),/Slot history or scope conflict/)
 const noOp=await cycle(async()=>ready(true))(second,'unchanged-run')
 assert.equal(noOp.status,'NO_OP'); assert.equal(writes,1)
 assert.deepEqual(await cycle(async()=>{throw Error('no readiness on replay')})(second,'unchanged-run'),{status:'REPLAY',outcome:noOp})
 const historyOnly=await cycle(async()=>ready(true))(fourth,'changed-run')
 assert.equal(historyOnly.status,'HISTORY_ONLY'); assert.equal(writes,1)
 assert.equal(admin("SELECT count(*) FROM profitia_forecast_cycle.slots WHERE completed"),'3')
 // No direct table or writer authority on scheduler identity.
 assert.throws(()=>scheduler("SELECT * FROM profitia_forecast_cycle.slots"),/permission denied/)
 assert.throws(()=>scheduler('SELECT profitia_forecast_cycle.read_scope($1::uuid);',['00000000-0000-4000-8000-000000000202']),/Brent scope denied/)
 }finally{execSql('architecture_test_owner','sg2_operation_test',`DROP DATABASE ${db} WITH (FORCE); DROP ROLE brent_slot_queue_fixture,brent_slot_scheduler_fixture,brent_slot_history_fixture`)}
})
