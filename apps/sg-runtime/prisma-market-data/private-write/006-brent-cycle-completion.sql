-- DEC-09 T02: durable plan, native receipt readback and completion. No grants,
-- configuration, scheduler or alternative writer. Requires the exact SQL005 boundary.
DO $$ BEGIN
 IF current_user <> 'profitia_ingestion_owner' OR NOT EXISTS (
 SELECT 1 FROM profitia_ingestion.installation WHERE singleton AND environment='development' AND database_name=current_database())
 OR to_regprocedure('profitia_forecast_cycle.claim_slot(timestamp with time zone,text,uuid)') IS NULL
 THEN RAISE EXCEPTION 'Development Brent source boundary required' USING ERRCODE='42501'; END IF;
END $$;
ALTER TABLE profitia_forecast_cycle.slots ADD COLUMN frozen jsonb,
 ADD COLUMN observations jsonb NOT NULL DEFAULT '{}'::jsonb, ADD COLUMN outcome jsonb,
 ADD CONSTRAINT durable_completion CHECK (completed=(outcome IS NOT NULL)),
 ADD CONSTRAINT durable_observations CHECK (jsonb_typeof(observations)='object');

-- Private helper. All public transitions hold the same control and boundary
-- locks as SQL005, and reject any different/currently revoked identity.
CREATE FUNCTION profitia_forecast_cycle.scope(p_org uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,pg_temp AS $$
DECLARE b profitia_forecast_cycle.boundary%ROWTYPE; d jsonb; expiry timestamptz; version text;
BEGIN
 PERFORM 1 FROM profitia_ingestion.installation WHERE singleton AND environment='development' AND database_name=current_database() FOR SHARE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Brent scope denied' USING ERRCODE='42501'; END IF;
 SELECT * INTO b FROM profitia_forecast_cycle.boundary WHERE singleton AND organisation_id=p_org AND expires_at>clock_timestamp() FOR SHARE;
 IF NOT FOUND OR profitia_forecast_cycle.scheduler_role(b.scheduler_binding_id,b.scheduler_service_id) IS DISTINCT FROM session_user THEN
 RAISE EXCEPTION 'Brent scope denied' USING ERRCODE='42501'; END IF;
 d:=profitia_ingestion.runtime_descriptor();
 IF d->>'serviceId' IS DISTINCT FROM b.scheduler_service_id::text OR d->>'environment' IS DISTINCT FROM 'development' THEN
 RAISE EXCEPTION 'Brent scope denied' USING ERRCODE='42501'; END IF;
 SELECT least(b.expires_at,r.expires_at,s.expires_at,g.expires_at),d->>'proofRef'||':'||g.version::text||':'||s.version::text
 INTO expiry,version FROM profitia_ingestion.runtime_bindings r
 JOIN profitia_ingestion.grants g ON g.login_role=r.login_role AND g.source_id='sg2.forecast.queue' AND g.resource_id='b_c1_cl' AND g.effect='ALLOW' AND g.status='ACTIVE'
 JOIN profitia_ingestion.sources s ON s.source_id=g.source_id WHERE r.binding_id=b.scheduler_binding_id;
 IF expiry IS NULL OR expiry<=clock_timestamp() OR version IS NULL THEN RAISE EXCEPTION 'Brent scope denied' USING ERRCODE='42501'; END IF;
 RETURN jsonb_build_object('actor','SERVICE','environment','development','resources',jsonb_build_array('b_c1_cl'),
 'serviceId',b.scheduler_service_id,'expiresAt',expiry,'grantVersion',version);
END $$;
CREATE FUNCTION profitia_forecast_cycle.publication(p_run text,p_service uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,pg_temp AS $$
DECLARE h jsonb; n integer;
BEGIN
 h:=profitia_forecast_cycle.committed_history(p_run,p_service);
 IF h IS NULL THEN RETURN NULL; END IF;
 n:=(h->>'changedObservationCount')::integer;
 IF n IS NULL OR n<0 OR h->>'status' IS DISTINCT FROM (CASE WHEN n=0 THEN 'UNCHANGED' ELSE 'UPDATED' END)
 OR h->>'latestObservationDate' IS NULL OR NOT isfinite((h->>'latestObservationDate')::timestamptz)
 OR (h->>'latestObservationDate')::timestamptz>clock_timestamp() THEN RAISE EXCEPTION 'Invalid History receipt'; END IF;
 RETURN jsonb_build_object('runId',p_run,'seriesId',h->>'seriesId','effectId',h->>'effectId',
 'canonicalObservationDigest',h->>'canonicalObservationDigest','latestObservationDate',h->>'latestObservationDate',
 'status',h->>'status','changedObservationCount',n);
END $$;
CREATE FUNCTION profitia_forecast_cycle.read_scope(p_org uuid) RETURNS jsonb
LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog,pg_temp AS $$ SELECT profitia_forecast_cycle.scope(p_org) $$;
CREATE FUNCTION profitia_forecast_cycle.read_history(p_run text,p_org uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,pg_temp AS $$
BEGIN
 PERFORM profitia_forecast_cycle.scope(p_org);
 RETURN profitia_forecast_cycle.publication(p_run,(SELECT history_service_id FROM profitia_forecast_cycle.boundary WHERE singleton));
END $$;
CREATE FUNCTION profitia_forecast_cycle.claim_cycle(p_slot timestamptz,p_run text,p_org uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,pg_temp AS $$
DECLARE b profitia_forecast_cycle.boundary%ROWTYPE;s profitia_forecast_cycle.slots%ROWTYPE; h jsonb; c jsonb;
BEGIN
 PERFORM profitia_forecast_cycle.scope(p_org);
 IF p_slot IS NULL OR NOT isfinite(p_slot) OR p_slot<>date_trunc('milliseconds',p_slot) OR p_slot>clock_timestamp()
 OR p_run IS NULL OR p_run!~'^[A-Za-z0-9_.:-]{1,128}$' THEN RAISE EXCEPTION 'Invalid slot'; END IF;
 SELECT * INTO b FROM profitia_forecast_cycle.boundary WHERE singleton;
 h:=profitia_forecast_cycle.publication(p_run,b.history_service_id);
 SELECT * INTO s FROM profitia_forecast_cycle.slots WHERE scheduled_at=p_slot FOR UPDATE;
 IF FOUND THEN
  IF h IS NULL OR s.history_run_id<>p_run OR s.history_effect_id::text IS DISTINCT FROM h->>'effectId'
   OR s.history_digest IS DISTINCT FROM h->>'canonicalObservationDigest' OR s.organisation_id<>p_org
   OR s.scheduler_binding_id<>b.scheduler_binding_id OR s.scheduler_service_id<>b.scheduler_service_id THEN RAISE EXCEPTION 'Slot history or scope conflict'; END IF;
  IF s.completed THEN RETURN jsonb_build_object('kind','COMPLETED','outcome',s.outcome); END IF;
  IF s.lease_until>clock_timestamp() THEN RETURN jsonb_build_object('kind','BUSY'); END IF;
 ELSIF h IS NULL THEN RETURN jsonb_build_object('kind','AWAITING_HISTORY'); END IF;
 c:=profitia_forecast_cycle.claim_slot(p_slot,p_run,p_org);
 IF c IS NULL THEN
  -- A concurrent claim can win the insert. It must match all frozen inputs.
  SELECT * INTO s FROM profitia_forecast_cycle.slots WHERE scheduled_at=p_slot FOR UPDATE;
  IF NOT FOUND OR s.history_run_id<>p_run OR s.history_effect_id::text IS DISTINCT FROM h->>'effectId'
  OR s.history_digest IS DISTINCT FROM h->>'canonicalObservationDigest' OR s.organisation_id<>p_org
  OR s.scheduler_binding_id<>b.scheduler_binding_id OR s.scheduler_service_id<>b.scheduler_service_id THEN RAISE EXCEPTION 'Slot claim refused'; END IF;
  IF s.completed THEN RETURN jsonb_build_object('kind','COMPLETED','outcome',s.outcome); END IF;
  IF s.lease_until>clock_timestamp() THEN RETURN jsonb_build_object('kind','BUSY'); END IF;
  RAISE EXCEPTION 'Slot claim refused';
 END IF;
 SELECT * INTO STRICT s FROM profitia_forecast_cycle.slots WHERE scheduled_at=p_slot;
 RETURN jsonb_build_object('kind','LEASE','lease',jsonb_build_object('slot',to_char(p_slot AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),'runId',p_run,'fence',s.fence::text),'frozen',s.frozen);
END $$;
CREATE FUNCTION profitia_forecast_cycle.active_slot(p_slot timestamptz,p_run text,p_org uuid,p_fence bigint) RETURNS profitia_forecast_cycle.slots
LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,pg_temp AS $$
DECLARE b profitia_forecast_cycle.boundary%ROWTYPE;s profitia_forecast_cycle.slots%ROWTYPE;h jsonb;
BEGIN
 PERFORM profitia_forecast_cycle.scope(p_org);
 SELECT * INTO b FROM profitia_forecast_cycle.boundary WHERE singleton;
 SELECT * INTO s FROM profitia_forecast_cycle.slots WHERE scheduled_at=p_slot FOR UPDATE;
 IF NOT FOUND OR s.completed OR s.lease_until<=clock_timestamp() OR s.fence IS DISTINCT FROM p_fence OR s.history_run_id IS DISTINCT FROM p_run
 OR s.organisation_id<>p_org OR s.scheduler_binding_id<>b.scheduler_binding_id OR s.scheduler_service_id<>b.scheduler_service_id THEN
 RAISE EXCEPTION 'Stale or foreign slot' USING ERRCODE='42501'; END IF;
 h:=profitia_forecast_cycle.publication(p_run,b.history_service_id);
 IF h IS NULL OR h->>'effectId' IS DISTINCT FROM s.history_effect_id::text OR h->>'canonicalObservationDigest' IS DISTINCT FROM s.history_digest THEN RAISE EXCEPTION 'History changed'; END IF;
 RETURN s;
END $$;
-- Derive the identical canonical command bytes, slot key and native digest.
CREATE FUNCTION profitia_forecast_cycle.command_text(c jsonb) RETURNS text LANGUAGE plpgsql IMMUTABLE STRICT SET search_path=pg_catalog,pg_temp AS $$
BEGIN
 IF jsonb_typeof(c)<>'object' OR (SELECT count(*) FROM jsonb_object_keys(c))<>4 OR c->>'seriesId' IS DISTINCT FROM 'b_c1_cl'
 OR NOT coalesce(c->>'kind' IN ('CURRENT','VERIFICATION'),false) OR NOT coalesce(c->>'modelId' IN ('naive','damped_holt','ets','arima'),false)
 OR NOT coalesce(c->>'targetSemantics' IN ('MONTHLY_AVERAGE','END_OF_PERIOD','ROLLING_DAILY_POINT_IN_TIME'),false) THEN RAISE EXCEPTION 'Invalid Brent command'; END IF;
 RETURN '{"kind":'||to_json(c->>'kind')::text||',"modelId":'||to_json(c->>'modelId')::text||',"seriesId":"b_c1_cl","targetSemantics":'||to_json(c->>'targetSemantics')::text||'}';
END $$;
CREATE FUNCTION profitia_forecast_cycle.item_key(p_slot timestamptz,p_digest text,c jsonb) RETURNS text LANGUAGE sql IMMUTABLE STRICT SET search_path=pg_catalog,pg_temp AS $$
 SELECT 'scheduled_brent_'||encode(sha256(convert_to('['||to_json(to_char(p_slot AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))::text||','||to_json(p_digest)::text||','||to_json((c->>'modelId')||':'||(c->>'targetSemantics'))::text||','||to_json(c->>'kind')::text||']','UTF8')),'hex')
$$;
CREATE FUNCTION profitia_forecast_cycle.native_receipt(s profitia_forecast_cycle.slots,p_key text) RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,pg_temp AS $$
DECLARE c jsonb; cmd text; writer uuid; k text; expected text; e profitia_ingestion.effects%ROWTYPE;
BEGIN
 SELECT value->'command' INTO c FROM jsonb_array_elements(s.frozen->'items') WHERE value->>'key'=p_key;
 IF c IS NULL THEN RAISE EXCEPTION 'Not a frozen item'; END IF;
 cmd:=profitia_forecast_cycle.command_text(c);
 SELECT b.service_id INTO STRICT writer FROM profitia_forecast_admission.installation i JOIN profitia_ingestion.runtime_bindings b ON b.login_role=i.runtime_role
 WHERE i.singleton AND i.expires_at>clock_timestamp() AND b.status='ACTIVE' AND b.expires_at>clock_timestamp() AND b.application_id='spendguru-forecast-source';
 k:=encode(sha256(convert_to('{"applicationId":"spendguru-forecast-source","environment":"development","key":'||to_json(p_key)::text||',"serviceId":'||to_json(writer::text)::text||',"sourceId":"sg2.forecast.queue"}','UTF8')),'hex');
 expected:=encode(sha256(convert_to('{"content":'||cmd||',"sourceId":"sg2.forecast.queue"}','UTF8')),'hex');
 SELECT * INTO e FROM profitia_ingestion.effects WHERE key_digest=k;
 IF NOT FOUND THEN RETURN NULL; END IF;
 IF e.status<>'COMMITTED' OR e.environment<>'development' OR e.application_id<>'spendguru-forecast-source' OR e.service_id<>writer
 OR e.source_id<>'sg2.forecast.queue' OR e.resource_id<>'b_c1_cl' OR e.payload_digest<>expected
 OR NOT EXISTS (SELECT 1 FROM profitia_forecast_admission.deliveries d WHERE d.effect_id=e.effect_id AND d.resource_id=e.resource_id AND d.command_digest=encode(sha256(convert_to(cmd,'UTF8')),'hex')) THEN RAISE EXCEPTION 'Native receipt mismatch'; END IF;
 RETURN jsonb_build_object('key',p_key,'effectId',e.effect_id,'payloadDigest',e.payload_digest,'seriesId','b_c1_cl','sourceId','sg2.forecast.queue','status','COMMITTED');
END $$;
-- One bounded scheduler transition entrypoint. No client-supplied receipt or
-- completion verdict is trusted without independent readback under the fence.
CREATE FUNCTION profitia_forecast_cycle.transition(p_op text,p_slot timestamptz,p_run text,p_org uuid,p_fence bigint,p_input jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,pg_temp AS $$
DECLARE s profitia_forecast_cycle.slots%ROWTYPE; h jsonb; item jsonb; c jsonb; k text; r jsonb; saved jsonb; observations jsonb; result jsonb;
BEGIN
 s:=profitia_forecast_cycle.active_slot(p_slot,p_run,p_org,p_fence);
 IF p_op='assert' THEN RETURN 'true'::jsonb; END IF;
 h:=profitia_forecast_cycle.publication(p_run,(SELECT history_service_id FROM profitia_forecast_cycle.boundary WHERE singleton));
 IF p_op='freeze' THEN
  IF s.frozen IS NOT NULL THEN IF s.frozen<>p_input THEN RAISE EXCEPTION 'Frozen plan conflict'; END IF; RETURN s.frozen; END IF;
  IF p_input->'publication' IS DISTINCT FROM h OR jsonb_typeof(p_input->'items') IS DISTINCT FROM 'array' OR jsonb_array_length(p_input->'items')>12 THEN RAISE EXCEPTION 'Invalid frozen plan'; END IF;
  FOR item IN SELECT value FROM jsonb_array_elements(p_input->'items') LOOP
   c:=item->'command'; PERFORM profitia_forecast_cycle.command_text(c);
   IF c IS NULL OR item->>'key' IS DISTINCT FROM profitia_forecast_cycle.item_key(p_slot,s.history_digest,c) THEN RAISE EXCEPTION 'Invalid frozen item'; END IF;
  END LOOP;
  IF (SELECT count(DISTINCT (value#>>'{command,modelId}',value#>>'{command,targetSemantics}')) FROM jsonb_array_elements(p_input->'items'))<>jsonb_array_length(p_input->'items') THEN RAISE EXCEPTION 'Duplicate frozen variant'; END IF;
  UPDATE profitia_forecast_cycle.slots SET frozen=p_input WHERE scheduled_at=p_slot; RETURN p_input;
 END IF;
 IF s.frozen IS NULL THEN RAISE EXCEPTION 'No frozen plan'; END IF;
 IF p_op='read' THEN RETURN profitia_forecast_cycle.native_receipt(s,p_input->>'key'); END IF;
 IF p_op='observe' THEN
  k:=p_input->>'key'; r:=profitia_forecast_cycle.native_receipt(s,k);
  IF r IS NULL OR r->>'effectId' IS DISTINCT FROM p_input->>'effectId' OR r->>'payloadDigest' IS DISTINCT FROM p_input->>'payloadDigest'
   OR jsonb_typeof(p_input->'observedBeforeAttempt') IS DISTINCT FROM 'boolean' THEN RAISE EXCEPTION 'No matching native receipt'; END IF;
  saved:=s.observations->k;
  IF saved IS NOT NULL THEN RETURN saved; END IF;
  saved:=jsonb_build_object('key',k,'effectId',r->>'effectId','payloadDigest',r->>'payloadDigest','observedBeforeAttempt',p_input->'observedBeforeAttempt');
  UPDATE profitia_forecast_cycle.slots SET observations=s.observations||jsonb_build_object(k,saved) WHERE scheduled_at=p_slot; RETURN saved;
 END IF;
 IF p_op='complete' THEN
  observations:='[]'::jsonb;
  FOR item IN SELECT value FROM jsonb_array_elements(s.frozen->'items') ORDER BY value->>'key' COLLATE "C" LOOP
   k:=item->>'key'; r:=profitia_forecast_cycle.native_receipt(s,k); saved:=s.observations->k;
   IF r IS NULL OR saved IS NULL OR r->>'effectId' IS DISTINCT FROM saved->>'effectId' OR r->>'payloadDigest' IS DISTINCT FROM saved->>'payloadDigest' THEN RAISE EXCEPTION 'Incomplete native plan'; END IF;
   observations:=observations||jsonb_build_array(saved);
  END LOOP;
  result:=jsonb_build_object('status',CASE WHEN jsonb_array_length(observations)>0 THEN 'DISPATCHED' WHEN h->>'status'='UNCHANGED' THEN 'NO_OP' ELSE 'HISTORY_ONLY' END,'publication',h,'observations',observations);
  IF result IS DISTINCT FROM p_input THEN RAISE EXCEPTION 'Completion readback mismatch'; END IF;
  UPDATE profitia_forecast_cycle.slots SET outcome=result,completed=true WHERE scheduled_at=p_slot; RETURN result;
 END IF;
 RAISE EXCEPTION 'Invalid cycle transition';
END $$;

-- Same single writer, with frozen-plan membership checked before binding.
CREATE OR REPLACE FUNCTION profitia_forecast_admission.bind_effect(
  p_effect uuid, p_decision uuid, p_command text, p_slot timestamptz,
  p_fence bigint, p_run text, p_history_digest text, p_org uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $fn$
DECLARE c jsonb; envelope text; slot_key text; scope_key text; service_id text; effect_key text;
BEGIN
  IF profitia_forecast_admission.lock_brent_slot(p_slot,p_fence,p_run,p_history_digest,p_org) IS NOT TRUE
    THEN RETURN false; END IF;
  c := p_command::jsonb;
  IF jsonb_typeof(c) IS DISTINCT FROM 'object' OR (SELECT count(*) FROM jsonb_object_keys(c)) <> 4
    OR c->>'seriesId' IS DISTINCT FROM 'b_c1_cl'
    OR NOT coalesce(c->>'kind' IN ('CURRENT','VERIFICATION'),false)
    OR NOT coalesce(c->>'modelId' IN ('naive','damped_holt','ets','arima'),false)
    OR NOT coalesce(c->>'targetSemantics' IN ('MONTHLY_AVERAGE','END_OF_PERIOD','ROLLING_DAILY_POINT_IN_TIME'),false)
    OR p_command IS DISTINCT FROM ('{"kind":'||to_json(c->>'kind')::text||',"modelId":'||to_json(c->>'modelId')::text
      ||',"seriesId":"b_c1_cl","targetSemantics":'||to_json(c->>'targetSemantics')::text||'}')
    THEN RETURN false; END IF;
  envelope := '{"content":'||p_command||',"sourceId":"sg2.forecast.queue"}';
  slot_key := to_char(p_slot AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  scope_key := 'scheduled_brent_'||encode(sha256(convert_to('['||to_json(slot_key)::text||','||to_json(p_history_digest)::text
    ||','||to_json((c->>'modelId')||':'||(c->>'targetSemantics'))::text||','||to_json(c->>'kind')::text||']','UTF8')),'hex');
  -- SQL005 already holds the slot row lock. Only the exact frozen plan may write.
  IF NOT EXISTS (SELECT 1 FROM profitia_forecast_cycle.slots s, LATERAL jsonb_array_elements(s.frozen->'items') item
    WHERE s.scheduled_at=p_slot AND item->>'key'=scope_key AND item->'command'=c) THEN RETURN false; END IF;
  service_id := profitia_ingestion.runtime_descriptor()->>'serviceId';
  effect_key := encode(sha256(convert_to('{"applicationId":"spendguru-forecast-source","environment":"development","key":'
    ||to_json(scope_key)::text||',"serviceId":'||to_json(service_id)::text||',"sourceId":"sg2.forecast.queue"}','UTF8')),'hex');
  IF NOT EXISTS (SELECT 1 FROM profitia_ingestion.effects e WHERE e.effect_id = p_effect
    AND e.decision_id = p_decision AND e.key_digest = effect_key
    AND e.payload_digest = encode(sha256(convert_to(envelope,'UTF8')),'hex')
    AND e.status = 'RESERVED' AND e.resource_id = 'b_c1_cl') THEN RETURN false; END IF;
  RETURN profitia_forecast_admission.bind_effect(p_effect,p_decision,encode(sha256(convert_to(envelope,'UTF8')),'hex'));
EXCEPTION WHEN invalid_text_representation THEN RETURN false;
END
$fn$;

REVOKE ALL ON ALL FUNCTIONS IN SCHEMA profitia_forecast_cycle FROM PUBLIC;
REVOKE ALL ON FUNCTION profitia_forecast_admission.bind_effect(uuid,uuid,text,timestamptz,bigint,text,text,uuid) FROM PUBLIC;
