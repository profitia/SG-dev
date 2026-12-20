-- Additive Development-only producer boundary for DEC-09.
-- Installation is inert until the owner binds the approved scheduler SERVICE and
-- History producer and separately grants the bounded endpoints. No ACL, grant,
-- binding, scheduler or operational configuration is installed here.
DO $guard$
BEGIN
  IF current_user <> 'profitia_ingestion_owner'
     OR NOT EXISTS (SELECT 1 FROM profitia_ingestion.installation
       WHERE singleton AND environment = 'development' AND database_name = current_database())
     OR to_regprocedure('profitia_forecast_admission.bind_effect(uuid,uuid,text)') IS NULL
     OR to_regclass('profitia_market_history.ingestions') IS NULL THEN
    RAISE EXCEPTION 'Development native Forecasts and Market History required' USING ERRCODE = '42501';
  END IF;
END
$guard$;

CREATE SCHEMA profitia_forecast_cycle AUTHORIZATION profitia_ingestion_owner;
REVOKE ALL ON SCHEMA profitia_forecast_cycle FROM PUBLIC;

CREATE TABLE profitia_forecast_cycle.boundary (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  scheduler_binding_id uuid NOT NULL,
  scheduler_service_id uuid NOT NULL,
  history_service_id uuid NOT NULL,
  organisation_id uuid NOT NULL,
  expires_at timestamptz NOT NULL CHECK (isfinite(expires_at)),
  CHECK (scheduler_service_id <> history_service_id)
);
CREATE TABLE profitia_forecast_cycle.slots (
  scheduled_at timestamptz PRIMARY KEY,
  history_run_id text NOT NULL UNIQUE,
  history_effect_id uuid NOT NULL REFERENCES profitia_market_history.ingestions(effect_id),
  history_digest text NOT NULL CHECK (history_digest ~ '^[0-9a-f]{64}$'),
  scheduler_binding_id uuid NOT NULL,
  scheduler_service_id uuid NOT NULL,
  organisation_id uuid NOT NULL,
  fence bigint NOT NULL CHECK (fence > 0),
  lease_until timestamptz NOT NULL,
  completed boolean NOT NULL DEFAULT false
);
ALTER TABLE profitia_forecast_cycle.boundary ENABLE ROW LEVEL SECURITY;
ALTER TABLE profitia_forecast_cycle.boundary FORCE ROW LEVEL SECURITY;
ALTER TABLE profitia_forecast_cycle.slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE profitia_forecast_cycle.slots FORCE ROW LEVEL SECURITY;
CREATE POLICY controlled_owner ON profitia_forecast_cycle.boundary
  TO profitia_ingestion_owner USING (true) WITH CHECK (true);
CREATE POLICY controlled_owner ON profitia_forecast_cycle.slots
  TO profitia_ingestion_owner USING (true) WITH CHECK (true);

-- Reads the complete effective Source scope. current_state(resource) alone
-- cannot distinguish a dedicated Brent grant from a wildcard grant.
CREATE FUNCTION profitia_forecast_cycle.scheduler_role(p_binding uuid, p_service uuid)
RETURNS name LANGUAGE sql SECURITY INVOKER SET search_path = pg_catalog, pg_temp AS $fn$
  SELECT b.login_role
  FROM profitia_ingestion.runtime_bindings b
  JOIN pg_roles r ON r.rolname = b.login_role
  JOIN profitia_ingestion.sources s ON s.source_id = 'sg2.forecast.queue'
  WHERE b.binding_id = p_binding AND b.service_id = p_service
    AND b.application_id = 'spendguru-forecast-source' AND b.profile_id = 'PLATFORM_INTERNAL'
    AND b.status = 'ACTIVE' AND b.expires_at > clock_timestamp()
    AND s.status = 'ACTIVE' AND s.expires_at > clock_timestamp()
    AND r.rolcanlogin AND NOT (r.rolinherit OR r.rolsuper OR r.rolbypassrls OR r.rolcreatedb OR r.rolcreaterole OR r.rolreplication)
    AND NOT EXISTS (SELECT 1 FROM pg_auth_members m WHERE m.member = r.oid)
    AND EXISTS (SELECT 1 FROM profitia_ingestion.grants g
      WHERE g.login_role = b.login_role AND g.source_id = s.source_id AND g.resource_id = 'b_c1_cl'
        AND g.effect = 'ALLOW' AND g.status = 'ACTIVE' AND g.expires_at > clock_timestamp())
    AND NOT EXISTS (SELECT 1 FROM profitia_ingestion.grants g
      WHERE g.login_role = b.login_role AND g.status = 'ACTIVE' AND g.expires_at > clock_timestamp()
        AND ((g.effect = 'ALLOW' AND (g.source_id <> s.source_id OR g.resource_id IS DISTINCT FROM 'b_c1_cl'))
          OR (g.effect = 'DENY' AND g.source_id = s.source_id AND (g.resource_id IS NULL OR g.resource_id = 'b_c1_cl'))))
    AND NOT EXISTS (SELECT 1 FROM profitia_forecast_admission.installation i
      JOIN profitia_ingestion.runtime_bindings writer ON writer.login_role = i.runtime_role
      WHERE i.runtime_role = b.login_role OR writer.service_id = b.service_id)
$fn$;

-- Both scheduler and writer can compare the same exact committed receipt.
-- History is read through the existing owner's immutable ledger, without
-- copying a credential or exposing the receipt tables to either login.
CREATE FUNCTION profitia_forecast_cycle.committed_history(p_run text, p_service uuid)
RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path = pg_catalog, pg_temp AS $fn$
  SELECT h.receipt
  FROM profitia_market_history.ingestions h
  JOIN profitia_ingestion.effects e ON e.effect_id = h.effect_id
  WHERE h.run_id = p_run AND h.series_id = 'b_c1_cl' AND h.service_id = p_service
    AND e.service_id = p_service AND e.environment = 'development' AND e.status = 'COMMITTED'
    AND e.application_id = 'spendguru-market-history'
    AND e.source_id = 'sg2.market.history.persist' AND e.resource_id = 'macrobond:b_c1_cl'
    AND h.receipt->>'seriesId' = 'b_c1_cl' AND h.receipt->>'effectId' = e.effect_id::text
    AND h.receipt->>'canonicalObservationDigest' ~ '^[0-9a-f]{64}$'
    AND h.receipt->>'status' IN ('UPDATED','UNCHANGED')
$fn$;

CREATE FUNCTION profitia_forecast_cycle.claim_slot(p_slot timestamptz, p_run text, p_org uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $fn$
DECLARE b profitia_forecast_cycle.boundary%ROWTYPE; s profitia_forecast_cycle.slots%ROWTYPE; h jsonb; d jsonb;
BEGIN
  -- Same control lock as lock_ingestion: grant changes advance this revision.
  PERFORM 1 FROM profitia_ingestion.installation WHERE singleton AND environment = 'development'
    AND database_name = current_database() FOR SHARE;
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT * INTO b FROM profitia_forecast_cycle.boundary
    WHERE singleton AND expires_at > clock_timestamp() AND organisation_id = p_org FOR SHARE;
  d := profitia_ingestion.runtime_descriptor();
  IF NOT FOUND OR d->>'serviceId' IS DISTINCT FROM b.scheduler_service_id::text
    OR d->>'environment' IS DISTINCT FROM 'development'
    OR profitia_forecast_cycle.scheduler_role(b.scheduler_binding_id,b.scheduler_service_id) IS DISTINCT FROM session_user
    OR p_slot IS NULL OR NOT isfinite(p_slot) OR p_slot <> date_trunc('milliseconds',p_slot) OR p_slot > clock_timestamp()
    OR p_run IS NULL OR p_run !~ '^[A-Za-z0-9_.:-]{1,128}$' THEN RETURN NULL; END IF;

  h := profitia_forecast_cycle.committed_history(p_run,b.history_service_id);
  IF h IS NULL THEN RETURN NULL; END IF;
  INSERT INTO profitia_forecast_cycle.slots AS prior
    (scheduled_at,history_run_id,history_effect_id,history_digest,scheduler_binding_id,scheduler_service_id,organisation_id,fence,lease_until)
  VALUES (p_slot,p_run,(h->>'effectId')::uuid,h->>'canonicalObservationDigest',
    b.scheduler_binding_id,b.scheduler_service_id,p_org,1,
    least(b.expires_at,clock_timestamp()+interval '10 minutes'))
  ON CONFLICT (scheduled_at) DO UPDATE SET fence = prior.fence + 1, lease_until = excluded.lease_until
  WHERE NOT prior.completed AND prior.lease_until <= clock_timestamp()
    AND prior.history_run_id = excluded.history_run_id AND prior.history_effect_id = excluded.history_effect_id
    AND prior.history_digest = excluded.history_digest AND prior.scheduler_binding_id = excluded.scheduler_binding_id
    AND prior.scheduler_service_id = excluded.scheduler_service_id AND prior.organisation_id = excluded.organisation_id
  RETURNING * INTO s;
  IF NOT FOUND THEN RETURN NULL; END IF;
  RETURN jsonb_build_object('fence',s.fence::text,'history',h,'leaseUntil',s.lease_until);
EXCEPTION WHEN unique_violation THEN RETURN NULL;
END
$fn$;

-- Lock the durable slot before reserving/completing a native effect. Readback
-- must use this same validation, including a replay that never calls write.
CREATE FUNCTION profitia_forecast_admission.lock_brent_slot(
  p_slot timestamptz, p_fence bigint, p_run text, p_history_digest text, p_org uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $fn$
DECLARE b profitia_forecast_cycle.boundary%ROWTYPE; s profitia_forecast_cycle.slots%ROWTYPE; d jsonb; h jsonb;
BEGIN
  PERFORM 1 FROM profitia_ingestion.installation WHERE singleton AND environment = 'development'
    AND database_name = current_database() FOR SHARE;
  IF NOT FOUND THEN RETURN false; END IF;
  -- The existing SQL001 descriptor allowlists these function names. Use
  -- its existing bind_effect entrypoint below; this helper is private.
  SELECT * INTO b FROM profitia_forecast_cycle.boundary
    WHERE singleton AND expires_at > clock_timestamp() AND organisation_id = p_org FOR SHARE;
  IF NOT FOUND OR profitia_forecast_cycle.scheduler_role(b.scheduler_binding_id,b.scheduler_service_id) IS NULL
    THEN RETURN false; END IF;
  d := profitia_forecast_admission.runtime_descriptor();
  IF d->>'fencesInstalled' IS DISTINCT FROM 'true'
    OR profitia_ingestion.scope_allows('sg2.forecast.queue','b_c1_cl') IS NOT TRUE THEN RETURN false; END IF;
  SELECT * INTO s FROM profitia_forecast_cycle.slots WHERE scheduled_at = p_slot FOR UPDATE;
  IF NOT FOUND OR s.fence IS DISTINCT FROM p_fence OR s.history_run_id IS DISTINCT FROM p_run
    OR s.history_digest IS DISTINCT FROM p_history_digest OR s.organisation_id IS DISTINCT FROM p_org
    OR s.scheduler_binding_id <> b.scheduler_binding_id OR s.scheduler_service_id <> b.scheduler_service_id
    OR s.lease_until <= clock_timestamp() OR s.completed THEN RETURN false; END IF;
  h := profitia_forecast_cycle.committed_history(p_run,b.history_service_id);
  RETURN coalesce(h->>'effectId' = s.history_effect_id::text
    AND h->>'canonicalObservationDigest' = s.history_digest,false);
END
$fn$;

-- Use the identical name allowed by SQL001's descriptor; the previous
-- three-argument function and its ACL remain unchanged.
CREATE FUNCTION profitia_forecast_admission.bind_effect(
  p_slot timestamptz, p_fence bigint, p_run text, p_history_digest text, p_org uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $fn$
  SELECT profitia_forecast_admission.lock_brent_slot(p_slot,p_fence,p_run,p_history_digest,p_org)
$fn$;

CREATE FUNCTION profitia_forecast_admission.bind_effect(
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

REVOKE ALL ON ALL TABLES IN SCHEMA profitia_forecast_cycle FROM PUBLIC;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA profitia_forecast_cycle FROM PUBLIC;
REVOKE ALL ON FUNCTION profitia_forecast_admission.lock_brent_slot(timestamptz,bigint,text,text,uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION profitia_forecast_admission.bind_effect(timestamptz,bigint,text,text,uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION profitia_forecast_admission.bind_effect(uuid,uuid,text,timestamptz,bigint,text,text,uuid) FROM PUBLIC;
