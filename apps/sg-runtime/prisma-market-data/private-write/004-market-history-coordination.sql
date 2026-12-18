-- Additive upgrade of the single canonical writer. Execute as the existing
-- controlled Source owner, transactionally, after exact migration admission.
-- This migration creates no ordinary roles, activation policies or grants.
SET LOCAL search_path=pg_catalog,pg_temp;
DO $guard$ BEGIN
 IF current_user<>'profitia_ingestion_owner' OR NOT EXISTS(SELECT 1 FROM pg_roles WHERE rolname=current_user
   AND NOT(rolcanlogin OR rolinherit OR rolsuper OR rolbypassrls OR rolcreatedb OR rolcreaterole OR rolreplication)
   AND NOT EXISTS(SELECT 1 FROM pg_auth_members WHERE member=oid))
  OR NOT EXISTS(SELECT 1 FROM profitia_market_history.installation WHERE singleton AND database_name=current_database()
    AND schema_version='1.0.0' AND boundary_digest='b14c4fce7a7ae97dbe4752a40475d08c1bdd368bd2ed3ef433c004a471473473')
  OR coalesce(current_setting('profitia.install.market_history_coordination_digest',true),'') !~ '^[a-f0-9]{64}$'
 THEN RAISE EXCEPTION 'Exact accepted Market History installation and coordination migration required' USING ERRCODE='42501';END IF;
END $guard$;
ALTER TABLE profitia_market_history.installation ADD COLUMN coordination_digest text CHECK(coordination_digest~'^[a-f0-9]{64}$');
UPDATE profitia_market_history.installation
 SET coordination_digest=current_setting('profitia.install.market_history_coordination_digest') WHERE singleton;
ALTER TABLE profitia_market_history.installation
 ALTER COLUMN coordination_digest SET NOT NULL,
 ADD COLUMN continuity_owner_basis text CHECK(continuity_owner_basis~'^owner-decision:sha256:[a-f0-9]{64}$'),
 ADD COLUMN persist_fingerprints jsonb CHECK(jsonb_typeof(persist_fingerprints)='object'),
 ADD CONSTRAINT writer_continuity_enrollment CHECK((continuity_owner_basis IS NULL)=(persist_fingerprints IS NULL));
CREATE INDEX market_history_receipts_series ON profitia_market_history.ingestions(series_id,recorded_at DESC,effect_id);
CREATE INDEX market_history_receipts_attempt ON profitia_market_history.ingestions(provider_call_id);

CREATE OR REPLACE FUNCTION profitia_market_history.runtime_descriptor() RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,pg_temp AS $fn$
DECLARE d jsonb;i profitia_market_history.installation%ROWTYPE;
BEGIN
 d:=profitia_ingestion.runtime_descriptor();
 SELECT * INTO i FROM profitia_market_history.installation WHERE singleton AND database_name=current_database() AND runtime_role=session_user;
 IF d IS NULL OR NOT FOUND OR d->>'applicationId'<>'spendguru-market-history' OR d->>'environment'<>'development'
  OR d->>'unmeteredSchemaDigest' IS NULL OR d->>'projectId' IS DISTINCT FROM i.project_id OR d->>'branchId' IS DISTINCT FROM i.branch_id
  OR i.expires_at<=clock_timestamp() OR NOT EXISTS(SELECT 1 FROM pg_roles WHERE rolname=session_user AND rolconnlimit=2)
  OR has_database_privilege(session_user,current_database(),'CREATE')
  OR EXISTS(SELECT 1 FROM pg_namespace n WHERE n.nspname NOT IN('pg_catalog','information_schema') AND n.nspname NOT LIKE 'pg_toast%'
   AND n.nspname NOT LIKE 'pg_temp%' AND has_schema_privilege(session_user,n.oid,'CREATE'))
  OR EXISTS(SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname NOT IN('pg_catalog','information_schema')
   AND n.nspname NOT LIKE 'pg_toast%' AND n.nspname NOT LIKE 'pg_temp%' AND c.relkind IN('r','p','v','m','f')
   AND (has_table_privilege(session_user,c.oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER') OR has_any_column_privilege(session_user,c.oid,'SELECT,INSERT,UPDATE,REFERENCES')))
  OR EXISTS(SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE p.prosecdef AND n.nspname NOT IN('pg_catalog','information_schema')
   AND has_schema_privilege(session_user,n.oid,'USAGE') AND has_function_privilege(session_user,p.oid,'EXECUTE')
   AND NOT(n.nspname='profitia_ingestion' AND p.proname IN('runtime_descriptor','current_state','lock_ingestion','scope_allows','reserve','complete','receipt','append_audit'))
   AND NOT(n.nspname='profitia_external_call' AND p.proname IN('descriptor','apply_control','read_status'))
   AND NOT(n.nspname='profitia_external_native' AND p.proname IN('descriptor','permits_status'))
   AND NOT(n.nspname='profitia_market_history' AND (p.proname IN('runtime_descriptor','apply_history','read_receipt','due_series')
    OR p.oid=to_regprocedure('profitia_market_history.maintain_technical_access(text,text)'))))
  OR EXISTS(SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname NOT IN('pg_catalog','information_schema') AND has_schema_privilege(session_user,n.oid,'USAGE') AND has_function_privilege(session_user,p.oid,'EXECUTE WITH GRANT OPTION'))
  OR NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname='profitia_market_history' AND nspowner='profitia_ingestion_owner'::regrole)
  OR (SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='profitia_market_history' AND c.relkind='r' AND c.relrowsecurity AND c.relforcerowsecurity AND c.relowner='profitia_ingestion_owner'::regrole)<>3
  OR (SELECT count(*) FROM pg_trigger t JOIN pg_class c ON c.oid=t.tgrelid JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='profitia_market_history' AND t.tgenabled='O' AND t.tgname IN('immutable_ingestions','immutable_revisions','installation_revision'))<>3
  OR (SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public'
   AND c.relname IN('market_series','market_observations','market_hydration_state') AND i.table_owners->>c.relname=pg_get_userbyid(c.relowner))<>3
 THEN RETURN NULL;END IF;
 RETURN d||jsonb_build_object('boundaryDigest',i.boundary_digest,'nativeSchemaVersion',i.schema_version,'coordinationDigest',i.coordination_digest,'writerMode','SOURCE_EFFECT_ONLY_NO_TABLE_ACL','expiresAt',least(i.expires_at,(d->>'expiresAt')::timestamptz));
END $fn$;

CREATE OR REPLACE FUNCTION profitia_market_history.apply_history(p_effect uuid,p_decision uuid,p_canonical text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,pg_temp AS $fn$
DECLARE d jsonb;e profitia_ingestion.effects%ROWTYPE;p jsonb;h jsonb;sid text;old_series public.market_series%ROWTYPE;
 changed integer;total integer;latest timestamptz;earliest timestamptz;r jsonb;points jsonb;series_name text;canonical_hash text;
 provider_started_at timestamptz;latest_call_id uuid;latest_started_at timestamptz;superseded boolean;
BEGIN
 d:=profitia_market_history.runtime_descriptor();
 IF d IS NULL OR octet_length(p_canonical)>8388608 THEN RAISE EXCEPTION 'Market writer unavailable' USING ERRCODE='42501';END IF;
 SELECT * INTO e FROM profitia_ingestion.effects WHERE effect_id=p_effect AND decision_id=p_decision AND status='RESERVED'
  AND payload_digest=encode(sha256(convert_to(p_canonical,'UTF8')),'hex');
 p:=p_canonical::jsonb;
 IF NOT FOUND OR e.application_id<>'spendguru-market-history' OR e.source_id<>'sg2.market.history.persist'
  OR e.service_id::text IS DISTINCT FROM d->>'serviceId' OR p->>'sourceId'<>e.source_id
  OR profitia_ingestion.scope_allows(e.source_id,e.resource_id) IS NOT TRUE THEN RAISE EXCEPTION 'Current exact Source effect required' USING ERRCODE='42501';END IF;
 p:=p->'content';h:=p->'history';series_name:=p->>'seriesId';points:=h->'historical';
 IF ((SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(p) k)<>ARRAY['acquisition','history','historyFingerprint','metadata','runId','schemaVersion','seriesId']
  OR p->>'schemaVersion'<>'1.0.0' OR p->>'runId'!~'^[A-Za-z0-9_.:-]{1,128}$' OR series_name!~'^[a-z][a-z0-9_]{0,127}$'
  OR e.resource_id<>'macrobond:'||series_name OR h#>>'{providerSeries,provider,providerCode}'<>'MACROBOND'
  OR h#>>'{providerSeries,providerSeriesId}'<>series_name OR p->>'historyFingerprint'!~'^[a-f0-9]{64}$'
  OR jsonb_typeof(p->'metadata')<>'object' OR coalesce(p#>>'{metadata,Name}','')<>series_name
  OR jsonb_typeof(points)<>'array' OR jsonb_array_length(points) NOT BETWEEN 1 AND 100000
  OR length(coalesce(h->>'displayName','')) NOT BETWEEN 1 AND 2000
 ) IS NOT FALSE THEN RAISE EXCEPTION 'Exact validated Macrobond history required' USING ERRCODE='22023';END IF;
 SELECT c.attempt_reserved_at INTO provider_started_at FROM profitia_external_call.calls c
 WHERE c.call_id=(p#>>'{acquisition,callId}')::uuid AND c.login_role=session_user
  AND c.application_id=e.application_id AND c.service_id=e.service_id AND c.source_id='sg2.market.history.api'
  AND c.resource_id='sg2-market-history:api' AND c.status='RESPONSE' AND c.http_status=200;
 IF provider_started_at IS NULL THEN RAISE EXCEPTION 'Settled Macrobond provenance required' USING ERRCODE='22023';END IF;
 IF EXISTS(SELECT 1 FROM jsonb_array_elements(points) v WHERE (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v) k)<>ARRAY['date','value']
  OR coalesce(v->>'date','')!~'^\d{4}-\d{2}-\d{2}T00:00:00\.000Z$' OR (v->>'date')::timestamptz>clock_timestamp()
  OR jsonb_typeof(v->'value') NOT IN('number','null') OR jsonb_typeof(v->'value')='number' AND ((v->>'value')::numeric<>round((v->>'value')::numeric,8) OR abs((v->>'value')::numeric)>=1e16))
  OR EXISTS(SELECT 1 FROM (SELECT v->>'date' d,lag(v->>'date') OVER(ORDER BY n) prev FROM jsonb_array_elements(points) WITH ORDINALITY x(v,n)) a WHERE a.d<=a.prev)
  OR NOT EXISTS(SELECT 1 FROM jsonb_array_elements(points) v WHERE jsonb_typeof(v->'value')='number')
 THEN RAISE EXCEPTION 'Invalid, duplicate, future, unrepresentable or truncated history' USING ERRCODE='22023';END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('sg2-market-history:'||series_name,0));
 IF EXISTS(SELECT 1 FROM profitia_market_history.ingestions
  WHERE provider_call_id=(p#>>'{acquisition,callId}')::uuid) THEN
  RAISE EXCEPTION 'Market history provider attempt already consumed' USING ERRCODE='42501';END IF;
 SELECT * INTO old_series FROM public.market_series WHERE "providerCode"='MACROBOND' AND "providerSeriesId"=series_name FOR UPDATE;
 -- Start order comes from the admitted provider attempt, never the caller or completion order.
 SELECT c.attempt_reserved_at,c.call_id INTO latest_started_at,latest_call_id
 FROM profitia_market_history.ingestions i JOIN profitia_external_call.calls c ON c.call_id=i.provider_call_id
 WHERE i.series_id=series_name AND i.receipt->>'status'<>'SUPERSEDED'
 ORDER BY c.attempt_reserved_at DESC,c.call_id DESC LIMIT 1;
 superseded:=latest_started_at IS NOT NULL AND
  (provider_started_at,(p#>>'{acquisition,callId}')::uuid)<=(latest_started_at,latest_call_id);
 sid:=coalesce(old_series.id,gen_random_uuid()::text);
 IF superseded THEN
  -- Keep the canonical state and committed receipt of the winning attempt.
  changed:=0;
 ELSE
 INSERT INTO public.market_series("id","providerCode","providerSeriesId","providerSeriesKey","displayName","frequency","currency","unit","sourceLabel","createdAt","updatedAt")
 VALUES(sid,'MACROBOND',series_name,series_name,h->>'displayName',h->>'frequency',h->>'currency',h->>'unit',h->>'source',clock_timestamp(),clock_timestamp())
 ON CONFLICT("providerCode","providerSeriesId") DO UPDATE SET "providerSeriesKey"=EXCLUDED."providerSeriesKey","displayName"=EXCLUDED."displayName","frequency"=EXCLUDED."frequency","currency"=EXCLUDED."currency","unit"=EXCLUDED."unit","sourceLabel"=EXCLUDED."sourceLabel","updatedAt"=clock_timestamp()
 WHERE (market_series."providerSeriesKey",market_series."displayName",market_series."frequency",market_series."currency",market_series."unit",market_series."sourceLabel") IS DISTINCT FROM (EXCLUDED."providerSeriesKey",EXCLUDED."displayName",EXCLUDED."frequency",EXCLUDED."currency",EXCLUDED."unit",EXCLUDED."sourceLabel");
 INSERT INTO profitia_market_history.revisions(effect_id,observed_at,previous_value,new_value,existed_before)
 SELECT e.effect_id,a.date::timestamptz,o.value,a.value,o.id IS NOT NULL FROM jsonb_to_recordset(points) a(date text,value numeric)
 LEFT JOIN public.market_observations o ON o."seriesId"=sid AND o."observedAt"=a.date::timestamptz WHERE o.id IS NULL OR o.value IS DISTINCT FROM a.value;
 GET DIAGNOSTICS changed=ROW_COUNT;
 INSERT INTO public.market_observations("id","seriesId","observedAt","value","createdAt","updatedAt")
 SELECT gen_random_uuid()::text,sid,a.date::timestamptz,a.value,clock_timestamp(),clock_timestamp() FROM jsonb_to_recordset(points) a(date text,value numeric)
 ON CONFLICT("seriesId","observedAt") DO UPDATE SET "value"=EXCLUDED."value","updatedAt"=clock_timestamp() WHERE market_observations.value IS DISTINCT FROM EXCLUDED.value;
 END IF;
 SELECT count(*)::integer,min("observedAt"),max("observedAt") FILTER(WHERE value IS NOT NULL) INTO total,earliest,latest FROM public.market_observations WHERE "seriesId"=sid;
 IF NOT superseded THEN
 INSERT INTO public.market_hydration_state("id","seriesId","lastProviderFetchAt","earliestStoredObservationAt","latestStoredObservationAt","lastHydrationStatus","lastHydratedObservationCount","createdAt","updatedAt")
 VALUES(gen_random_uuid()::text,sid,clock_timestamp(),earliest,latest,'SUCCEEDED',jsonb_array_length(points),clock_timestamp(),clock_timestamp())
 ON CONFLICT("seriesId") DO UPDATE SET "lastProviderFetchAt"=EXCLUDED."lastProviderFetchAt","earliestStoredObservationAt"=EXCLUDED."earliestStoredObservationAt","latestStoredObservationAt"=EXCLUDED."latestStoredObservationAt","lastHydrationStatus"='SUCCEEDED',"lastHydrationMessage"=NULL,"lastHydratedObservationCount"=EXCLUDED."lastHydratedObservationCount","updatedAt"=clock_timestamp();
 END IF;
 SELECT encode(sha256(convert_to(coalesce(string_agg(to_char("observedAt" AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')||'='||coalesce(value::text,'null'),E'\n' ORDER BY "observedAt"),''),'UTF8')),'hex') INTO canonical_hash FROM public.market_observations WHERE "seriesId"=sid;
 SELECT jsonb_build_object('canonicalObservationDigest',canonical_hash,'canonicalDescriptor',jsonb_build_object('displayName',s."displayName",'frequency',s.frequency,'currency',s.currency,'unit',s.unit,'source',s."sourceLabel"),'seriesId',series_name,'effectId',e.effect_id,'historyFingerprint',p->>'historyFingerprint','changedObservationCount',changed,'storedObservationCount',total,'latestObservationDate',to_char(latest AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),'status',CASE WHEN superseded THEN 'SUPERSEDED' WHEN changed=0 THEN 'UNCHANGED' ELSE 'UPDATED' END)
 INTO r FROM public.market_series s WHERE s.id=sid;
 IF r IS NULL THEN RAISE EXCEPTION 'Canonical market history missing' USING ERRCODE='42501';END IF;
 INSERT INTO profitia_market_history.ingestions(effect_id,run_id,series_id,service_id,history_fingerprint,provider_call_id,response_sha256,metadata,previous_series,receipt)
 VALUES(e.effect_id,p->>'runId',series_name,e.service_id,p->>'historyFingerprint',(p#>>'{acquisition,callId}')::uuid,p#>>'{acquisition,responseSha256}',p->'metadata',CASE WHEN old_series.id IS NULL THEN NULL ELSE to_jsonb(old_series) END,r);
 RETURN r;
END $fn$;

CREATE OR REPLACE FUNCTION profitia_market_history.read_receipt(p_run text,p_series text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,pg_temp AS $fn$
DECLARE d jsonb;r jsonb;current_receipt jsonb;
BEGIN
 d:=profitia_market_history.runtime_descriptor();
 IF d IS NULL OR profitia_ingestion.current_state('sg2.market.history.persist','macrobond:'||p_series) IS NULL
 THEN RAISE EXCEPTION 'Current history authority required' USING ERRCODE='42501';END IF;
 SELECT i.receipt INTO r FROM profitia_market_history.ingestions i JOIN profitia_ingestion.effects e ON e.effect_id=i.effect_id
 WHERE i.run_id=p_run AND i.series_id=p_series AND i.service_id::text=d->>'serviceId' AND e.status='COMMITTED';
 IF r IS NULL THEN RETURN NULL;END IF;
 -- Kept separate from the immutable receipt. The latest committed writer of
 -- this series defines the expected readback; superseded attempts did not write.
 SELECT i.receipt INTO current_receipt
 FROM profitia_market_history.ingestions i JOIN profitia_ingestion.effects e ON e.effect_id=i.effect_id
 WHERE i.series_id=p_series AND e.status='COMMITTED' AND i.receipt->>'status'<>'SUPERSEDED'
 ORDER BY i.recorded_at DESC,i.effect_id DESC LIMIT 1;
 IF current_receipt IS NULL THEN RAISE EXCEPTION 'Canonical history receipt missing' USING ERRCODE='42501';END IF;
 RETURN r||jsonb_build_object('currentReceipt',current_receipt);
END $fn$;

-- SQL035 covers the two transport operations. Persistence has no external or
-- native policy, so the existing owner pins its three controls on installation.
-- Activation must separately enroll those controls and grant only this wrapper.
CREATE FUNCTION profitia_market_history.maintain_technical_access(p_coordination_digest text,p_source_digest text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,pg_temp AS $fn$
DECLARE d jsonb;p profitia_source_continuity.policies%ROWTYPE;result jsonb;
 i profitia_market_history.installation%ROWTYPE;next_expiry timestamptz;binding_expiry timestamptz;
 persist constant text:='sg2.market.history.persist';controls jsonb;item jsonb;
BEGIN
 d:=profitia_market_history.runtime_descriptor();
 IF d IS NULL OR d->>'coordinationDigest' IS DISTINCT FROM p_coordination_digest
 THEN RAISE EXCEPTION 'Current exact writer installation required' USING ERRCODE='42501';END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('source-continuity:'||session_user,0));
 SELECT * INTO p FROM profitia_source_continuity.policies WHERE login_role=session_user FOR UPDATE;
 IF NOT FOUND OR p.status<>'ACTIVE' OR p.application_id<>'spendguru-market-history'
  OR cardinality(p.source_ids)<>2 OR NOT p.source_ids@>ARRAY['sg2.market.history.token','sg2.market.history.api']
 THEN RAISE EXCEPTION 'Exact Writer transport continuity enrollment required' USING ERRCODE='42501';END IF;
 SELECT * INTO i FROM profitia_market_history.installation WHERE singleton AND runtime_role=session_user FOR UPDATE;
 IF NOT FOUND OR i.expires_at<=clock_timestamp() OR i.continuity_owner_basis IS DISTINCT FROM p.owner_basis
 THEN RAISE EXCEPTION 'Current owner-enrolled Writer installation required' USING ERRCODE='42501';END IF;

 PERFORM 1 FROM profitia_ingestion.sources WHERE source_id=persist FOR UPDATE;
 PERFORM 1 FROM profitia_ingestion.grants WHERE source_id=persist ORDER BY grant_id FOR UPDATE;
 PERFORM 1 FROM profitia_ingestion.budgets WHERE application_id=p.application_id AND source_id=persist FOR SHARE;
 IF EXISTS(SELECT 1 FROM profitia_ingestion.grants WHERE source_id=persist AND status='ACTIVE'
    AND ((login_role=session_user AND effect='DENY' AND expires_at>clock_timestamp()) OR (login_role<>session_user AND effect='ALLOW')))
  OR NOT EXISTS(SELECT 1 FROM profitia_ingestion.budgets WHERE application_id=p.application_id AND source_id=persist
    AND status='ACTIVE' AND quota_mode='UNMETERED')
 THEN RAISE EXCEPTION 'Exclusive, current unmetered Writer persistence required' USING ERRCODE='42501';END IF;
 SELECT jsonb_agg(value ORDER BY value->>'id') INTO controls
 FROM jsonb_array_elements(profitia_ingestion.continuity_controls(session_user,p.application_id,ARRAY[persist]))
 WHERE value->>'id' IN('source:'||persist,'grant:'||persist,'budget:'||persist);
 IF coalesce(jsonb_array_length(controls),0)<>3
  OR (SELECT count(*) FROM jsonb_object_keys(i.persist_fingerprints))<>3
 THEN RAISE EXCEPTION 'Complete Writer persistence enrollment required' USING ERRCODE='42501';END IF;
 FOR item IN SELECT value FROM jsonb_array_elements(controls) LOOP
  IF item->>'status'<>'ACTIVE' OR item->>'fingerprint' IS DISTINCT FROM i.persist_fingerprints->>(item->>'id')
   OR(item->>'expiresAt' IS NOT NULL AND (item->>'expiresAt')::timestamptz<=clock_timestamp())
  THEN RAISE EXCEPTION 'Writer persistence changed, revoked or expired' USING ERRCODE='42501';END IF;
 END LOOP;
 result:=profitia_ingestion.maintain_source_technical_access(p_source_digest);
 IF result->>'status'='DEFERRED_ACTIVE_SOURCE_CALL' THEN RETURN result;END IF;
 SELECT expires_at INTO binding_expiry FROM profitia_ingestion.runtime_bindings
 WHERE login_role=session_user AND status='ACTIVE' FOR SHARE;
 IF binding_expiry IS NULL THEN RAISE EXCEPTION 'Active Writer binding required' USING ERRCODE='42501';END IF;
 SELECT least((result->>'leaseUntil')::timestamptz,binding_expiry,min((control.value->>'expiresAt')::timestamptz))
 INTO next_expiry FROM jsonb_array_elements(profitia_ingestion.continuity_controls(p.login_role,p.application_id,p.source_ids)) AS control(value);
 IF next_expiry IS NULL OR next_expiry<=clock_timestamp() THEN
  RAISE EXCEPTION 'Current Writer technical lease required' USING ERRCODE='42501';END IF;
 IF next_expiry<=i.expires_at AND NOT EXISTS(SELECT 1 FROM jsonb_array_elements(controls) v
  WHERE v->>'expiresAt' IS NOT NULL AND (v->>'expiresAt')::timestamptz<next_expiry) THEN
  RETURN result||jsonb_build_object('installationExpiresAt',i.expires_at);
 END IF;
 -- The installation trigger bumps the same Source revision. Avoid invalidating
 -- an admitted provider call, including when SQL035 returned CURRENT.
 BEGIN LOCK TABLE profitia_external_call.calls IN SHARE ROW EXCLUSIVE MODE NOWAIT;
 EXCEPTION WHEN lock_not_available THEN RETURN jsonb_build_object('status','DEFERRED_ACTIVE_SOURCE_CALL');
 END;
 IF profitia_ingestion.active_external_calls() THEN RETURN jsonb_build_object('status','DEFERRED_ACTIVE_SOURCE_CALL');END IF;
 IF i.expires_at<=clock_timestamp() OR EXISTS(SELECT 1 FROM jsonb_array_elements(controls) v
  WHERE v->>'expiresAt' IS NOT NULL AND (v->>'expiresAt')::timestamptz<=clock_timestamp())
 THEN RAISE EXCEPTION 'Writer authority expired during renewal' USING ERRCODE='42501';END IF;
 UPDATE profitia_ingestion.sources SET expires_at=next_expiry WHERE source_id=persist AND expires_at<next_expiry;
 UPDATE profitia_ingestion.grants SET expires_at=next_expiry WHERE login_role=session_user
  AND source_id=persist AND effect='ALLOW' AND status='ACTIVE' AND expires_at<next_expiry;
 UPDATE profitia_market_history.installation SET expires_at=next_expiry
 WHERE singleton AND runtime_role=session_user AND expires_at<next_expiry;
 INSERT INTO profitia_source_continuity.events(login_role,owner_basis,previous_lease_until,lease_until,controls)
 VALUES(session_user,p.owner_basis,i.expires_at,greatest(i.expires_at,next_expiry),
  jsonb_build_object('kind','MARKET_HISTORY_INSTALLATION_RENEWAL','coordinationDigest',p_coordination_digest,
   'persistPrevious',controls,'persistCurrent',profitia_ingestion.continuity_controls(session_user,p.application_id,ARRAY[persist])));
 RETURN result||jsonb_build_object('installationExpiresAt',greatest(i.expires_at,next_expiry));
END $fn$;
REVOKE ALL ON FUNCTION profitia_market_history.maintain_technical_access(text,text) FROM PUBLIC;
