\set ON_ERROR_STOP on
-- Use the same database-local lock as other fixtures that create cluster-wide roles.
BEGIN;
SELECT pg_advisory_xact_lock(170001,20261017);
DO $$ DECLARE role_name text; BEGIN
 FOREACH role_name IN ARRAY ARRAY['profitia_ingestion_owner','profitia_market_read_owner','profitia_forecast_read_owner'] LOOP
  IF NOT EXISTS(SELECT 1 FROM pg_roles WHERE rolname=role_name) THEN EXECUTE format('CREATE ROLE %I NOLOGIN NOINHERIT',role_name); END IF;
 END LOOP;
END $$;
COMMIT;
\connect :fixture_db
CREATE ROLE brent_slot_queue_fixture LOGIN PASSWORD 'isolated_ci_only' NOINHERIT CONNECTION LIMIT 2;
CREATE ROLE brent_slot_scheduler_fixture LOGIN PASSWORD 'isolated_ci_only' NOINHERIT CONNECTION LIMIT 2;
CREATE ROLE brent_slot_history_fixture LOGIN PASSWORD 'isolated_ci_only' NOINHERIT CONNECTION LIMIT 2;
CREATE SCHEMA profitia_market_read AUTHORIZATION profitia_market_read_owner;
CREATE SCHEMA profitia_forecast_read AUTHORIZATION profitia_forecast_read_owner;
CREATE TABLE profitia_market_read.installation(singleton boolean, database_name name, project_id text, branch_id text, schema_digest text);
CREATE TABLE profitia_forecast_read.installation(singleton boolean, database_name name, project_id text, branch_id text,
  schema_version text, schema_digest text, market_schema_digest text);
INSERT INTO profitia_market_read.installation VALUES (true,current_database(),'fixture','fixture',:'market_digest');
INSERT INTO profitia_forecast_read.installation VALUES (true,current_database(),'fixture','fixture','3.0.2',:'forecast_digest',:'market_digest');
GRANT USAGE ON SCHEMA profitia_market_read,profitia_forecast_read TO profitia_ingestion_owner;
GRANT SELECT ON profitia_market_read.installation,profitia_forecast_read.installation TO profitia_ingestion_owner;
CREATE TABLE public.forecast_preparation_job("jobKey" text PRIMARY KEY, "seriesId" text, "modelId" text,"targetSemantics" text,"jobKind" text);
CREATE TABLE public.forecast_action_trace("seriesId" text);
CREATE TABLE public.market_series(id text);
CREATE TABLE public.market_observations(id text);
CREATE TABLE public.market_hydration_state(id text);
GRANT SELECT, REFERENCES ON public.forecast_preparation_job TO profitia_ingestion_owner;
GRANT SELECT, INSERT, UPDATE ON public.market_series,public.market_observations,public.market_hydration_state TO profitia_ingestion_owner;
GRANT CREATE ON DATABASE :"fixture_db" TO profitia_ingestion_owner;

BEGIN;
SET LOCAL ROLE profitia_ingestion_owner;
\i :source008
INSERT INTO profitia_ingestion.installation(schema_version,schema_digest,environment,project_id,branch_id,database_name)
VALUES ('1.0.0',:'source_digest','development','fixture','fixture',current_database());
\i :source009
INSERT INTO profitia_external_call.installation VALUES (true,'1.0.0',:'external_digest',:'source_digest','development','fixture','fixture',current_database());
\i :source012
SELECT set_config('profitia.install.unmetered_digest',:'unmetered_digest',true);
\i :source024
\i :history003
\i :forecast001
\i :candidate005
\i :candidate006
INSERT INTO profitia_forecast_admission.installation VALUES (true,'1.0.0',:'queue_digest',:'source_digest',:'market_digest',:'forecast_digest',
 'fixture','fixture',current_database(),'brent_slot_queue_fixture','architecture_test_owner','architecture_test_owner','SYNTHETIC_ONLY',now()+interval '1 hour');
INSERT INTO profitia_ingestion.runtime_bindings(login_role,binding_id,service_id,application_id,profile_id,deployment_id,configuration_version,status,source_ref,expires_at)
VALUES ('brent_slot_queue_fixture','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000011','spendguru-forecast-source','PLATFORM_INTERNAL','fixture','fixture','ACTIVE','SYNTHETIC_ONLY',now()+interval '1 hour'),
 ('brent_slot_scheduler_fixture','00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000022','spendguru-forecast-source','PLATFORM_INTERNAL','fixture','fixture','ACTIVE','SYNTHETIC_ONLY',now()+interval '1 hour'),
 ('brent_slot_history_fixture','00000000-0000-4000-8000-000000000003','00000000-0000-4000-8000-000000000033','spendguru-market-history','PLATFORM_INTERNAL','fixture','fixture','ACTIVE','SYNTHETIC_ONLY',now()+interval '1 hour');
INSERT INTO profitia_ingestion.sources(source_id,effect_kind,data_class,payload_schema,quality_version,classification_version,projection_version,status,source_ref,expires_at)
VALUES ('sg2.forecast.queue','STORED_SQL_TRANSACTION','SHARED_KNOWLEDGE','sg2-forecast-command-v1','stored-forecast-authority-v1','shared-market-command-v1','fixture','ACTIVE','SYNTHETIC_ONLY',now()+interval '1 hour'),
 ('sg2.market.history.persist','STORED_SQL_TRANSACTION','SHARED_KNOWLEDGE','fixture','fixture','fixture','fixture','ACTIVE','SYNTHETIC_ONLY',now()+interval '1 hour'),
 ('sg2.market.history.api','STORED_SQL_TRANSACTION','SHARED_KNOWLEDGE','external-call-control-v1','fixture','fixture','fixture','ACTIVE','SYNTHETIC_ONLY',now()+interval '1 hour');
INSERT INTO profitia_ingestion.grants(grant_id,login_role,source_id,resource_id,effect,status,source_ref,expires_at)
VALUES (gen_random_uuid(),'brent_slot_queue_fixture','sg2.forecast.queue',NULL,'ALLOW','ACTIVE','SYNTHETIC_ONLY',clock_timestamp()+interval '1 hour'),
 (gen_random_uuid(),'brent_slot_scheduler_fixture','sg2.forecast.queue','b_c1_cl','ALLOW','ACTIVE','SYNTHETIC_ONLY',now()+interval '1 hour'),
 (gen_random_uuid(),'brent_slot_history_fixture','sg2.market.history.api','fixture','ALLOW','ACTIVE','SYNTHETIC_ONLY',clock_timestamp()+interval '1 hour');
INSERT INTO profitia_ingestion.budgets(policy_id,application_id,source_id,unit,quota_mode,status,source_ref)
VALUES ('00000000-0000-4000-8000-000000000101','spendguru-forecast-source','sg2.forecast.queue','SOURCE_TRANSACTION','UNMETERED','ACTIVE','SYNTHETIC_ONLY'),
 ('00000000-0000-4000-8000-000000000102','spendguru-market-history','sg2.market.history.persist','SOURCE_TRANSACTION','UNMETERED','ACTIVE','SYNTHETIC_ONLY'),
 ('00000000-0000-4000-8000-000000000103','spendguru-market-history','sg2.market.history.api','SOURCE_TRANSACTION','UNMETERED','ACTIVE','SYNTHETIC_ONLY');
INSERT INTO profitia_external_call.policies(policy_id,login_role,source_id,resource_id,configuration_version,origin,transport,path_rules,
 maximum_request_bytes,maximum_response_bytes,timeout_ms,unit,status,source_ref,quota_mode,capacity,window_start,window_end,expires_at)
VALUES ('00000000-0000-4000-8000-000000000104','brent_slot_history_fixture','sg2.market.history.api','fixture','fixture','http://127.0.0.1:1',
 'LOCAL_SYNTHETIC_HTTP','[{"method":"GET","path":"/fixture"}]',10,10,100,'UPSTREAM_ATTEMPT_ADMISSION','ACTIVE','SYNTHETIC_ONLY','METERED',
 1,now()-interval '1 hour',now()+interval '1 hour',now()+interval '1 hour');
GRANT USAGE ON SCHEMA profitia_ingestion,profitia_external_call TO brent_slot_history_fixture;
GRANT EXECUTE ON FUNCTION profitia_ingestion.runtime_descriptor(),profitia_ingestion.lock_ingestion(text,text,text),
 profitia_ingestion.reserve(text,text,text,text,uuid),profitia_ingestion.complete(uuid,uuid),
 profitia_external_call.apply_control(uuid,uuid,text) TO brent_slot_history_fixture;
COMMIT;

\connect - brent_slot_history_fixture
BEGIN;
SELECT profitia_ingestion.lock_ingestion('sg2.market.history.api','fixture',profitia_ingestion.runtime_descriptor()->>'proofRef') IS NOT NULL AS admitted \gset
SELECT jsonb_build_object('sourceId','sg2.market.history.api','content',jsonb_build_object('action','PLAN','callId',NULL,
 'configurationVersion','fixture','httpStatus',NULL,'intentDigest',repeat('1',64),'requestDigest',repeat('1',64),'responseDigest',NULL,'status',NULL))::text envelope \gset
SELECT profitia_ingestion.reserve('sg2.market.history.api','fixture',encode(sha256(convert_to(:'envelope','UTF8')),'hex'),
 repeat('1',64),:'decision') AS synthetic_call \gset
SELECT (:'synthetic_call'::jsonb->>'effectId') AS call_id \gset
SELECT profitia_external_call.apply_control(:'call_id',:'decision',:'envelope');
SELECT profitia_ingestion.complete(:'call_id',:'decision');
COMMIT;

-- Existing source/History ledgers hold fabricated fixture rows only. A real
-- provider, full compute and Market History acquisition are outside this run.
\connect - architecture_test_owner
BEGIN;
SET LOCAL ROLE profitia_ingestion_owner;
INSERT INTO profitia_ingestion.effects(effect_id,key_digest,application_id,environment,service_id,source_id,resource_id,payload_digest,policy_id,policy_version,decision_id,status)
VALUES ('00000000-0000-4000-8000-000000000106',repeat('2',64),'spendguru-market-history','development','00000000-0000-4000-8000-000000000033','sg2.market.history.persist','macrobond:b_c1_cl',repeat('2',64),'00000000-0000-4000-8000-000000000102',1,gen_random_uuid(),'RESERVED');
INSERT INTO profitia_market_history.ingestions(effect_id,run_id,series_id,service_id,history_fingerprint,provider_call_id,response_sha256,metadata,receipt)
SELECT effect_id, 'committed-fixture-run',
 'b_c1_cl',service_id,repeat('a',64),:'call_id',repeat('b',64),'{}',
 jsonb_build_object('effectId',effect_id,'seriesId','b_c1_cl','canonicalObservationDigest',repeat('c',64),'status','UPDATED','changedObservationCount',1,'latestObservationDate','2026-01-13T00:00:00.000Z')
FROM profitia_ingestion.effects WHERE source_id = 'sg2.market.history.persist';
UPDATE profitia_ingestion.effects SET status='COMMITTED',committed_at=clock_timestamp(),
 receipt=jsonb_build_object('effectId',effect_id::text,'status','COMMITTED')
WHERE effect_id='00000000-0000-4000-8000-000000000106';
INSERT INTO profitia_forecast_cycle.boundary VALUES (true,'00000000-0000-4000-8000-000000000002',
 '00000000-0000-4000-8000-000000000022','00000000-0000-4000-8000-000000000033','00000000-0000-4000-8000-000000000201',now()+interval '1 hour');
GRANT USAGE ON SCHEMA profitia_ingestion,profitia_forecast_admission TO brent_slot_queue_fixture;
GRANT EXECUTE ON FUNCTION profitia_ingestion.runtime_descriptor(), profitia_ingestion.lock_ingestion(text,text,text),
 profitia_ingestion.scope_allows(text,text),profitia_ingestion.reserve(text,text,text,text,uuid),profitia_ingestion.complete(uuid,uuid),
 profitia_forecast_admission.runtime_descriptor(),profitia_forecast_admission.scope_allows(text),
 profitia_forecast_admission.bind_effect(uuid,uuid,text),
 profitia_forecast_admission.bind_effect(timestamptz,bigint,text,text,uuid),
 profitia_forecast_admission.bind_effect(uuid,uuid,text,timestamptz,bigint,text,text,uuid),
 profitia_forecast_admission.record_delivery(uuid,uuid,text,text,text) TO brent_slot_queue_fixture;
GRANT USAGE ON SCHEMA profitia_forecast_cycle TO brent_slot_scheduler_fixture;
GRANT EXECUTE ON FUNCTION profitia_forecast_cycle.read_scope(uuid),profitia_forecast_cycle.read_history(text,uuid),
 profitia_forecast_cycle.claim_cycle(timestamptz,text,uuid),profitia_forecast_cycle.transition(text,timestamptz,text,uuid,bigint,jsonb) TO brent_slot_scheduler_fixture;
COMMIT;
REVOKE CREATE ON DATABASE :"fixture_db" FROM profitia_ingestion_owner;
SELECT profitia_forecast_admission.install_runtime_fences();

CREATE FUNCTION public.fixture_assert(ok boolean, label text) RETURNS text LANGUAGE plpgsql AS $$
BEGIN IF ok IS DISTINCT FROM true THEN RAISE EXCEPTION 'FAILED: %',label; END IF; RETURN 'PASS: '||label; END $$;
