import {randomUUID,createHash} from 'node:crypto'
import fs from 'node:fs'

const read=relative=>fs.readFileSync(new URL(relative,import.meta.url),'utf8')
const write='../..'+'/prisma-market-data/private-write/'
const access='../../../../packages/platform-contracts/migrations/access/'
const hash=v=>createHash('sha256').update(v).digest('hex')
const SCHEDULER='sg2_brent_native_scheduler_fixture', HISTORY='sg2_brent_native_history_fixture'

/** Test-only installation in the existing isolated worker database. The source
 * authority is genuine SQL008/009/012/024/003/005/006. History observations
 * and the publication receipt are explicit synthetic fixtures: no provider. */
export async function installBrentCycleFixture({owner,root,DATABASE,sourceOwner,asOwner,queueRole,workerRole,verificationRole,historyDigest,latestObservationDate}) {
  const schedulerBinding=randomUUID(),schedulerService=randomUUID(),historyService=randomUUID(),organisationId=randomUUID()
  const historyBudget=randomUUID(),apiBudget=randomUUID(),policy=randomUUID(),call=randomUUID(),historyEffect=randomUUID()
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
      VALUES($1,$2,'sg2.market.history.api','b_c1_cl','v1','http://127.0.0.1:1','LOCAL_SYNTHETIC_HTTP','[{"method":"GET","path":"/fixture"}]',10,10,100,'UPSTREAM_ATTEMPT_ADMISSION','ACTIVE','SYNTHETIC_ONLY','METERED',1,now()-interval '1 hour',now()+interval '1 hour',now()+interval '1 hour')`,[policy,HISTORY])
    // Only the prerequisite historical receipt is synthetic. The scheduled
    // Source effect, delivery, queue and later scientific writes are real.
    for(const [id,source,resource,budget] of [[call,'sg2.market.history.api','b_c1_cl',apiBudget],[historyEffect,'sg2.market.history.persist','macrobond:b_c1_cl',historyBudget]]){
      await owner.query("INSERT INTO profitia_ingestion.effects(effect_id,key_digest,application_id,environment,service_id,source_id,resource_id,payload_digest,policy_id,policy_version,decision_id,status) VALUES($1,$2,'spendguru-market-history','development',$3,$4,$5,$2,$6,1,$7,'RESERVED')",[id,hash(id),historyService,source,resource,budget,randomUUID()])
      await owner.query("UPDATE profitia_ingestion.effects SET status='COMMITTED',committed_at=clock_timestamp(),receipt=jsonb_build_object('effectId',effect_id::text,'status','COMMITTED') WHERE effect_id=$1",[id])
    }
    await owner.query("INSERT INTO profitia_external_call.calls(call_id,policy_id,policy_version,login_role,service_id,service_binding_version,source_policy_version,application_id,environment,source_id,resource_id,configuration_version,intent_digest,request_digest,status) VALUES($1,$2,1,$3,$4,'1','1','spendguru-market-history','development','sg2.market.history.api','b_c1_cl','v1',$5,$5,'PLANNED')",[call,policy,HISTORY,historyService,hash(call)])
    const receipt={effectId:historyEffect,seriesId:'b_c1_cl',canonicalObservationDigest:historyDigest,latestObservationDate,changedObservationCount:32,status:'UPDATED'}
    await owner.query("INSERT INTO profitia_market_history.ingestions(effect_id,run_id,series_id,service_id,history_fingerprint,provider_call_id,response_sha256,metadata,receipt) VALUES($1,$2,'b_c1_cl',$3,$4,$5,$4,'{}',$6::jsonb)",[historyEffect,runId,historyService,historyDigest,call,JSON.stringify(receipt)])
    await owner.query("INSERT INTO profitia_forecast_cycle.boundary VALUES(true,$1,$2,$3,$4,now()+interval '1 hour')",[schedulerBinding,schedulerService,historyService,organisationId])
    await owner.query(`GRANT USAGE ON SCHEMA profitia_forecast_cycle TO ${SCHEDULER};GRANT EXECUTE ON FUNCTION profitia_forecast_cycle.read_scope(uuid),profitia_forecast_cycle.read_history(text,uuid),profitia_forecast_cycle.claim_cycle(timestamptz,text,uuid),profitia_forecast_cycle.transition(text,timestamptz,text,uuid,bigint,jsonb) TO ${SCHEDULER};GRANT EXECUTE ON FUNCTION profitia_forecast_admission.bind_effect(timestamptz,bigint,text,text,uuid),profitia_forecast_admission.bind_effect(uuid,uuid,text,timestamptz,bigint,text,text,uuid) TO ${queueRole}`)
  })
  await owner.query(`REVOKE CREATE ON DATABASE ${DATABASE} FROM ${sourceOwner}`)
  return {schedulerRole:SCHEDULER,organisationId,runId,historyEffect}
}
