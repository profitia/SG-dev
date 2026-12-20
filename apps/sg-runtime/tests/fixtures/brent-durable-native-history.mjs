import {randomUUID,createHash} from 'node:crypto'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {Client}=createRequire(new URL('../../../architecture-lab/package.json',import.meta.url))('pg')

const read=relative=>fs.readFileSync(new URL(relative,import.meta.url),'utf8')
const write='../..'+'/prisma-market-data/private-write/'
const access='../../../../packages/platform-contracts/migrations/access/'
const hash=v=>createHash('sha256').update(v).digest('hex')
const SCHEDULER='sg2_brent_native_scheduler_fixture', HISTORY='sg2_brent_native_history_fixture'
const API='sg2.market.history.api', API_RESOURCE='sg2-market-history:api'

// The same ordinary-role control transaction as the retained portable fixture
// and Market History admission. Actual SQL009/024 PLAN, ATTEMPT and SETTLE;
// response bytes are an explicit synthetic fixture, no HTTP/network request.
async function syntheticExternalReceipt(root,DATABASE,historyDigest){
  const {host,port,database,user}=root.connectionParameters
  assert(['127.0.0.1','localhost','::1'].includes(host)&&database==='sg2_operation_test'&&user==='architecture_test_owner'&&/^sg2_native_worker_[0-9a-f]{32}$/.test(DATABASE),'Dedicated synthetic operation database required')
  const runtime=new Client({host,port,database:DATABASE,user:HISTORY,password:'isolated_ci_only'})
  const intentDigest=hash('brent-fixture-intent:'+historyDigest),requestDigest=hash('brent-fixture-request:'+historyDigest),responseDigest=hash('brent-fixture-response:'+historyDigest)
  await runtime.connect()
  try{
    assert.equal((await runtime.query('SELECT session_user AS actor')).rows[0].actor,HISTORY)
    async function control(action,callId=null){
      const decision=randomUUID(),envelope=JSON.stringify({content:{action,callId,configurationVersion:'v1',httpStatus:action==='SETTLE'?200:null,intentDigest,requestDigest,responseDigest:action==='SETTLE'?responseDigest:null,status:action==='SETTLE'?'RESPONSE':null},sourceId:API})
      await runtime.query('BEGIN')
      try{
        const locked=(await runtime.query("SELECT profitia_ingestion.lock_ingestion($1,$2,profitia_ingestion.runtime_descriptor()->>'proofRef') AS admitted",[API,API_RESOURCE])).rows[0].admitted
        assert(locked,'Ordinary History Source lock required')
        const reserved=(await runtime.query('SELECT profitia_ingestion.reserve($1,$2,$3,$4,$5::uuid) AS reservation',[API,API_RESOURCE,hash(envelope),hash(intentDigest+':'+action),decision])).rows[0].reservation
        assert(reserved?.effectId,'Ordinary reserved effect required')
        const result=(await runtime.query('SELECT profitia_external_call.apply_control($1::uuid,$2::uuid,$3) AS receipt',[reserved.effectId,decision,envelope])).rows[0].receipt
        assert.equal(result.status,{PLAN:'PLANNED',ATTEMPT:'ATTEMPT_RESERVED',SETTLE:'RESPONSE'}[action])
        const committed=(await runtime.query('SELECT profitia_ingestion.complete($1::uuid,$2::uuid) AS receipt',[reserved.effectId,decision])).rows[0].receipt
        assert.equal(committed.status,'COMMITTED');assert.equal(committed.effectId,reserved.effectId)
        await runtime.query('COMMIT');return result.callId
      }catch(error){await runtime.query('ROLLBACK');throw error}
    }
    const call=await control('PLAN');assert.equal(await control('ATTEMPT',call),call);assert.equal(await control('SETTLE',call),call)
    return {call,responseDigest}
  }finally{await runtime.end()}
}

/** Test-only installation in the existing isolated worker database. The source
 * authority is genuine SQL008/009/012/024/003/005/006. History observations
 * and the publication receipt are explicit synthetic fixtures: no provider. */
export async function installBrentCycleFixture({owner,root,DATABASE,sourceOwner,asOwner,queueRole,workerRole,verificationRole,historyDigest,latestObservationDate}) {
  const schedulerBinding=randomUUID(),schedulerService=randomUUID(),historyService=randomUUID(),organisationId=randomUUID()
  const historyBudget=randomUUID(),apiBudget=randomUUID(),policy=randomUUID(),historyEffect=randomUUID()
  const runId='brent-native-history-'+randomUUID()
  const external=read(access+'009-external-call-admission.sql'),native=read(access+'012-native-external-transport.sql'),unmetered=read(access+'024-unmetered-public-sources.sql')
  const historySql=read(write+'003-market-history.sql'),fence=read(write+'005-brent-cycle-source-fence.sql'),completion=read(write+'006-brent-cycle-completion.sql')
  for(const role of [SCHEDULER,HISTORY])await root.query(`CREATE ROLE ${role} LOGIN PASSWORD 'isolated_ci_only' NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS CONNECTION LIMIT 1`)
  await owner.query(`GRANT CREATE ON DATABASE ${DATABASE} TO ${sourceOwner}; GRANT SELECT,INSERT,UPDATE ON public.market_series,public.market_observations,public.market_hydration_state TO ${sourceOwner}`)
  await asOwner(sourceOwner,async()=>{
    // Prior metered/deny regression has already finished. Install actual SQL024
    // in the disposable fixture only, while all fixture bindings are disabled.
    await owner.query("UPDATE profitia_ingestion.runtime_bindings SET status='REVOKED'")
    await owner.query(external)
    await owner.query("INSERT INTO profitia_external_call.installation VALUES(true,'1.0.0',$1,$2,'development','isolated-native-source-project','isolated-native-source-branch',$3)",[hash(external),hash(read(access+'008-platform-ingestion.sql')),DATABASE])
    await owner.query(native)
    await owner.query("SELECT set_config('profitia.install.unmetered_digest',$1,true)",[hash(unmetered)])
    await owner.query(unmetered)
    await owner.query(historySql);await owner.query(fence);await owner.query(completion)
    await owner.query("UPDATE profitia_ingestion.runtime_bindings SET status='ACTIVE' WHERE login_role=ANY($1::name[])",[[queueRole,workerRole,verificationRole]])
    await owner.query("UPDATE profitia_ingestion.grants SET status='ACTIVE' WHERE login_role=ANY($1::name[])",[[workerRole,verificationRole]])
    // Increase only the disposable fixture's existing metered test budgets so
    // the real source and scientific worker can finish after the quota tests.
    await owner.query("UPDATE profitia_ingestion.budgets SET capacity=consumed_count+500 WHERE application_id IN ('spendguru-forecast-source','spendguru-forecast-worker')")
    await owner.query("INSERT INTO profitia_ingestion.runtime_bindings(login_role,binding_id,service_id,application_id,profile_id,deployment_id,configuration_version,status,source_ref,expires_at) VALUES($1,$2,$3,'spendguru-forecast-source','PLATFORM_INTERNAL','brent-native-schedule-fixture','v1','ACTIVE','SYNTHETIC_ONLY',now()+interval '1 hour'),($4,$5,$6,'spendguru-market-history','PLATFORM_INTERNAL','brent-history-fixture','v1','ACTIVE','SYNTHETIC_ONLY',now()+interval '1 hour')",[SCHEDULER,schedulerBinding,schedulerService,HISTORY,randomUUID(),historyService])
    await owner.query("INSERT INTO profitia_ingestion.grants(grant_id,login_role,source_id,resource_id,effect,status,source_ref,expires_at) VALUES($1,$2,'sg2.forecast.queue','b_c1_cl','ALLOW','ACTIVE','SYNTHETIC_ONLY',now()+interval '1 hour')",[randomUUID(),SCHEDULER])
    await owner.query("INSERT INTO profitia_ingestion.sources(source_id,effect_kind,data_class,payload_schema,quality_version,classification_version,projection_version,status,source_ref,expires_at) VALUES('sg2.market.history.persist','STORED_SQL_TRANSACTION','SHARED_KNOWLEDGE','sg2-market-history-v1','validated-market-history-v1','shared-market-history-v1','fixture','ACTIVE','SYNTHETIC_ONLY',now()+interval '1 hour'),('sg2.market.history.api','STORED_SQL_TRANSACTION','SHARED_KNOWLEDGE','external-call-control-v1','fixture','fixture','fixture','ACTIVE','SYNTHETIC_ONLY',now()+interval '1 hour')")
    await owner.query("INSERT INTO profitia_ingestion.budgets(policy_id,application_id,source_id,unit,quota_mode,status,source_ref) VALUES($1,'spendguru-market-history','sg2.market.history.persist','SOURCE_TRANSACTION','UNMETERED','ACTIVE','SYNTHETIC_ONLY'),($2,'spendguru-market-history','sg2.market.history.api','SOURCE_TRANSACTION','UNMETERED','ACTIVE','SYNTHETIC_ONLY')",[historyBudget,apiBudget])
    await owner.query(`INSERT INTO profitia_external_call.policies(policy_id,login_role,source_id,resource_id,configuration_version,origin,transport,path_rules,maximum_request_bytes,maximum_response_bytes,timeout_ms,unit,status,source_ref,quota_mode,capacity,window_start,window_end,expires_at)
      VALUES($1,$2,'sg2.market.history.api','sg2-market-history:api','v1','http://127.0.0.1:1','LOCAL_SYNTHETIC_HTTP','[{"method":"GET","path":"/fixture"}]',10,10,100,'UPSTREAM_ATTEMPT_ADMISSION','ACTIVE','SYNTHETIC_ONLY','METERED',1,now()-interval '1 hour',now()+interval '1 hour',now()+interval '1 hour')`,[policy,HISTORY])
    await owner.query("INSERT INTO profitia_ingestion.grants(grant_id,login_role,source_id,resource_id,effect,status,source_ref,expires_at) VALUES($1,$2,$3,$4,'ALLOW','ACTIVE','SYNTHETIC_ONLY',now()+interval '1 hour')",[randomUUID(),HISTORY,API,API_RESOURCE])
    await owner.query(`GRANT USAGE ON SCHEMA profitia_ingestion,profitia_external_call TO ${HISTORY};GRANT EXECUTE ON FUNCTION profitia_ingestion.runtime_descriptor(),profitia_ingestion.lock_ingestion(text,text,text),profitia_ingestion.scope_allows(text,text),profitia_ingestion.reserve(text,text,text,text,uuid),profitia_ingestion.complete(uuid,uuid),profitia_external_call.apply_control(uuid,uuid,text) TO ${HISTORY}`)
  })
  // Ordinary actor must see committed installation and policy; no owner or
  // SET ROLE impersonation, no direct call-table insertion or trigger bypass.
  const {call,responseDigest}=await syntheticExternalReceipt(root,DATABASE,historyDigest)
  await asOwner(sourceOwner,async()=>{
    const settled=(await owner.query("SELECT c.status,c.http_status,c.response_digest,e.status AS effect_status FROM profitia_external_call.calls c JOIN profitia_ingestion.effects e ON e.effect_id=c.settlement_effect_id WHERE c.call_id=$1",[call])).rows[0]
    assert.deepEqual(settled,{status:'RESPONSE',http_status:200,response_digest:responseDigest,effect_status:'COMMITTED'})
    // Synthetic prerequisite History publication only (the earlier fixture
    // inserted already-persisted observations). Preserve the real External
    // Call provenance and record the receipt before the fixture effect commits.
    await owner.query("INSERT INTO profitia_ingestion.effects(effect_id,key_digest,application_id,environment,service_id,source_id,resource_id,payload_digest,policy_id,policy_version,decision_id,status) VALUES($1,$2,'spendguru-market-history','development',$3,'sg2.market.history.persist','macrobond:b_c1_cl',$2,$4,1,$5,'RESERVED')",[historyEffect,hash(historyEffect),historyService,historyBudget,randomUUID()])
    const receipt={effectId:historyEffect,seriesId:'b_c1_cl',canonicalObservationDigest:historyDigest,latestObservationDate,changedObservationCount:32,status:'UPDATED'}
    await owner.query("INSERT INTO profitia_market_history.ingestions(effect_id,run_id,series_id,service_id,history_fingerprint,provider_call_id,response_sha256,metadata,receipt) VALUES($1,$2,'b_c1_cl',$3,$4,$5,$6,'{}',$7::jsonb)",[historyEffect,runId,historyService,historyDigest,call,responseDigest,JSON.stringify(receipt)])
    await owner.query("UPDATE profitia_ingestion.effects SET status='COMMITTED',committed_at=clock_timestamp(),receipt=jsonb_build_object('effectId',effect_id::text,'status','COMMITTED') WHERE effect_id=$1",[historyEffect])
    await owner.query("INSERT INTO profitia_forecast_cycle.boundary VALUES(true,$1,$2,$3,$4,now()+interval '1 hour')",[schedulerBinding,schedulerService,historyService,organisationId])
    await owner.query(`GRANT USAGE ON SCHEMA profitia_forecast_cycle TO ${SCHEDULER};GRANT EXECUTE ON FUNCTION profitia_forecast_cycle.read_scope(uuid),profitia_forecast_cycle.read_history(text,uuid),profitia_forecast_cycle.claim_cycle(timestamptz,text,uuid),profitia_forecast_cycle.transition(text,timestamptz,text,uuid,bigint,jsonb) TO ${SCHEDULER};GRANT EXECUTE ON FUNCTION profitia_forecast_admission.bind_effect(timestamptz,bigint,text,text,uuid),profitia_forecast_admission.bind_effect(uuid,uuid,text,timestamptz,bigint,text,text,uuid) TO ${queueRole}`)
  })
  await owner.query(`REVOKE CREATE ON DATABASE ${DATABASE} FROM ${sourceOwner}`)
  return {schedulerRole:SCHEDULER,organisationId,runId,historyEffect}
}
