-- Optional SQL038: forecast.request in the existing SG2 Development HUMAN ledger.
-- Install as the controlled access owner. Installation grants no rights and
-- activates no policies. A separate exact owner operation selects the existing
-- application, organisation, version and policy row to change quota mode.
DO $guard$
BEGIN
  IF current_user <> 'profitia_access_owner'
    OR NOT EXISTS (
      SELECT 1 FROM pg_roles WHERE rolname=current_user
        AND NOT (rolcanlogin OR rolinherit OR rolsuper OR rolbypassrls OR rolcreatedb OR rolcreaterole OR rolreplication)
        AND NOT EXISTS (SELECT 1 FROM pg_auth_members WHERE member=oid))
    OR NOT EXISTS (SELECT 1 FROM profitia_access.installation WHERE singleton AND environment='development')
    OR NOT EXISTS (
      SELECT 1 FROM profitia_requests.benchmark_quota_installation
      WHERE singleton AND schema_version='1.1.0'
        AND schema_digest='4bdd9163a13fcc9096ac2976729335f00b629a37e2abe067ff036b03750d7f5c')
    OR coalesce(current_setting('profitia.install.forecast_quota_digest',true),'') !~ '^[a-f0-9]{64}$'
  THEN
    RAISE EXCEPTION 'Controlled Development access owner and accepted SQL034/038 required' USING ERRCODE='42501';
  END IF;
END $guard$;

LOCK TABLE profitia_requests.policies,profitia_requests.intents IN SHARE ROW EXCLUSIVE MODE;

CREATE TABLE profitia_requests.forecast_quota_installation (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  schema_version text NOT NULL CHECK (schema_version='1.2.0'),
  schema_digest text NOT NULL CHECK (schema_digest ~ '^[a-f0-9]{64}$'),
  source_ref text NOT NULL CHECK (length(source_ref) BETWEEN 1 AND 256)
);
ALTER TABLE profitia_requests.forecast_quota_installation ENABLE ROW LEVEL SECURITY;
ALTER TABLE profitia_requests.forecast_quota_installation FORCE ROW LEVEL SECURITY;
CREATE POLICY controlled_owner ON profitia_requests.forecast_quota_installation TO profitia_access_owner USING (true) WITH CHECK (true);
CREATE POLICY controlled_fence ON profitia_requests.forecast_quota_installation AS RESTRICTIVE TO PUBLIC
  USING (current_user='profitia_access_owner') WITH CHECK (current_user='profitia_access_owner');
CREATE TRIGGER immutable_rows BEFORE UPDATE OR DELETE ON profitia_requests.forecast_quota_installation
  FOR EACH ROW EXECUTE FUNCTION profitia_supplier_jobs.immutable();
CREATE TRIGGER immutable_truncate BEFORE TRUNCATE ON profitia_requests.forecast_quota_installation
  FOR EACH STATEMENT EXECUTE FUNCTION profitia_supplier_jobs.immutable();
INSERT INTO profitia_requests.forecast_quota_installation VALUES
  (true,'1.2.0',current_setting('profitia.install.forecast_quota_digest'),'SQL038_EXPLICIT_FORECAST_QUOTA_MODE');

ALTER TABLE profitia_requests.policies DROP CONSTRAINT supplier_unmetered_mode;
ALTER TABLE profitia_requests.policies ADD CONSTRAINT supplier_unmetered_mode CHECK (
  quota_mode<>'UNMETERED' OR operation IN ('supplier.report.refresh','supplier.private.refresh','benchmark.discovery.request')
  OR (operation='forecast.request' AND application_id='spendguru'));

CREATE OR REPLACE FUNCTION profitia_requests.immutable_policy() RETURNS trigger
LANGUAGE plpgsql SET search_path=pg_catalog,pg_temp AS $fn$
BEGIN
 IF TG_OP='UPDATE' AND current_user='profitia_access_owner' AND OLD.status='ACTIVE' AND NEW.status='ACTIVE'
  AND (OLD.operation IN('supplier.report.refresh','supplier.private.refresh','benchmark.discovery.request')
    OR (OLD.operation='forecast.request' AND OLD.application_id='spendguru'))
  AND OLD.quota_mode IN('FIXED','UNMETERED') AND NEW.quota_mode IN('FIXED','UNMETERED') AND NEW.quota_mode<>OLD.quota_mode
  AND NEW.version=OLD.version+1 AND length(NEW.source_ref) BETWEEN 1 AND 256
  AND(to_jsonb(NEW)-ARRAY['quota_mode','version','source_ref'])=(to_jsonb(OLD)-ARRAY['quota_mode','version','source_ref']) THEN
  INSERT INTO profitia_requests.quota_mode_events(policy_id,previous_mode,quota_mode,previous_version,version,accepted_count,source_ref)
   VALUES(OLD.policy_id,OLD.quota_mode,NEW.quota_mode,OLD.version,NEW.version,OLD.accepted_count,NEW.source_ref);
  RETURN NEW;
 END IF;
 IF TG_OP='DELETE' OR(to_jsonb(NEW)-'status'-'accepted_count') IS DISTINCT FROM(to_jsonb(OLD)-'status'-'accepted_count') OR OLD.status='REVOKED'
  OR NOT((NEW.status=OLD.status AND NEW.accepted_count=OLD.accepted_count+1) OR(NEW.status='REVOKED' AND NEW.accepted_count=OLD.accepted_count)) THEN
  RAISE EXCEPTION 'Request policy definition and counter are immutable' USING ERRCODE='42501';END IF;
 RETURN NEW;
END $fn$;

CREATE FUNCTION profitia_requests.forecast_quota_runtime_descriptor() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,pg_temp AS $fn$
DECLARE d jsonb; installation profitia_requests.forecast_quota_installation%ROWTYPE;
BEGIN
  d:=profitia_requests.benchmark_quota_runtime_descriptor();
  IF d->>'applicationId' IS DISTINCT FROM 'spendguru'
    OR d->>'environment' IS DISTINCT FROM 'development'
    OR NOT EXISTS (
      SELECT 1 FROM pg_class WHERE oid='profitia_requests.forecast_quota_installation'::regclass
        AND relowner='profitia_access_owner'::regrole AND relrowsecurity AND relforcerowsecurity)
    OR has_table_privilege(session_user,'profitia_requests.forecast_quota_installation','INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
    OR has_any_column_privilege(session_user,'profitia_requests.forecast_quota_installation','INSERT,UPDATE,REFERENCES')
  THEN RETURN NULL; END IF;
  SELECT * INTO installation FROM profitia_requests.forecast_quota_installation WHERE singleton;
  IF NOT FOUND THEN RETURN NULL; END IF;
  RETURN d || jsonb_build_object('quotaSchemaVersion',installation.schema_version,
    'quotaSchemaDigest',installation.schema_digest,'quotaSourceRef',installation.source_ref);
END $fn$;

CREATE FUNCTION profitia_requests.forecast_request_policy(p_org uuid,p_user uuid,p_resource text,p_quota boolean) RETURNS jsonb
LANGUAGE plpgsql SET search_path=pg_catalog,pg_temp AS $fn$
DECLARE d jsonb; p profitia_requests.policies%ROWTYPE;
BEGIN
  d:=CASE WHEN p_quota THEN profitia_requests.forecast_quota_runtime_descriptor() ELSE profitia_access.runtime_descriptor() END;
  IF d IS NULL OR profitia_requests.scope_allows(p_org,p_user,p_resource) IS NOT TRUE THEN
    RETURN jsonb_build_object('status','DENIED','reasonCode','PERMISSION_DENIED'); END IF;
  SELECT * INTO p FROM profitia_requests.policies WHERE application_id=d->>'applicationId'
    AND organisation_id=p_org AND operation='forecast.request' AND status='ACTIVE'
    AND ((p_quota AND quota_mode='UNMETERED')
      OR (quota_mode='FIXED' AND window_start<=clock_timestamp() AND window_end>clock_timestamp() AND expires_at>clock_timestamp()))
    FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('status','DENIED','reasonCode','LIMIT_POLICY_UNAVAILABLE'); END IF;
  RETURN jsonb_build_object('status','AVAILABLE','policyId',p.policy_id,'version',p.version::text,
    'sourceRef',p.source_ref,'expiresAt',CASE WHEN p.quota_mode='FIXED' THEN p.expires_at END,
    'windowStart',CASE WHEN p.quota_mode='FIXED' THEN p.window_start END,
    'windowEnd',CASE WHEN p.quota_mode='FIXED' THEN p.window_end END,
    'capacity',CASE WHEN p.quota_mode='FIXED' THEN p.capacity END,'used',p.accepted_count,'applicationId',d->>'applicationId',
    'environment',d->>'environment','organisationId',p_org,'operation','forecast.request','transactionId',txid_current()::text)
    || CASE WHEN p_quota THEN jsonb_build_object('quotaMode',p.quota_mode,'quotaSchemaDigest',d->>'quotaSchemaDigest')
       ELSE '{}'::jsonb END;
END $fn$;

CREATE FUNCTION profitia_requests.forecast_request_reserve(p_org uuid,p_user uuid,p_resource text,p_payload text,
  p_key text,p_fingerprint text,p_decision uuid,p_policy uuid,p_version bigint,p_quota boolean) RETURNS jsonb
LANGUAGE plpgsql SET search_path=pg_catalog,pg_temp AS $fn$
DECLARE d jsonb; p jsonb; r profitia_requests.intents%ROWTYPE; created uuid;
BEGIN
  d:=profitia_requests.runtime_descriptor();
  IF d IS NULL OR length(p_resource) NOT BETWEEN 1 AND 256 OR p_payload !~ '^[a-f0-9]{64}$'
    OR p_key !~ '^[a-f0-9]{64}$' OR p_fingerprint !~ '^[a-f0-9]{64}$' OR p_decision IS NULL
    OR p_policy IS NULL OR p_version IS NULL THEN RETURN NULL; END IF;
  p:=profitia_requests.forecast_request_policy(p_org,p_user,p_resource,p_quota);
  IF p->>'status'='DENIED' THEN RETURN p; END IF;
  IF p->>'policyId' IS DISTINCT FROM p_policy::text OR p->>'version' IS DISTINCT FROM p_version::text THEN
    RETURN jsonb_build_object('status','DENIED','reasonCode','LIMIT_POLICY_UNAVAILABLE'); END IF;
  SELECT * INTO r FROM profitia_requests.intents WHERE key_digest=p_key FOR UPDATE;
  IF NOT FOUND AND p->>'quotaMode' IS DISTINCT FROM 'UNMETERED'
    AND (p->>'used')::bigint >= (p->>'capacity')::bigint THEN
    RETURN jsonb_build_object('status','DENIED','reasonCode','LIMIT_EXCEEDED'); END IF;
  INSERT INTO profitia_requests.intents(request_id,key_digest,binding_fingerprint,application_id,environment,
    organisation_id,user_id,operation,resource_id,payload_digest,policy_id,policy_version,decision_id,status)
    VALUES(gen_random_uuid(),p_key,p_fingerprint,d->>'applicationId',d->>'environment',p_org,p_user,
      'forecast.request',p_resource,p_payload,p_policy,p_version,p_decision,'RESERVED')
    ON CONFLICT(key_digest) DO NOTHING RETURNING request_id INTO created;
  IF created IS NULL THEN
    SELECT * INTO STRICT r FROM profitia_requests.intents WHERE key_digest=p_key FOR UPDATE;
    IF r.application_id IS DISTINCT FROM d->>'applicationId' OR r.environment IS DISTINCT FROM d->>'environment'
      OR r.organisation_id IS DISTINCT FROM p_org OR r.user_id IS DISTINCT FROM p_user
      OR r.operation<>'forecast.request' OR r.resource_id IS DISTINCT FROM p_resource
      OR r.payload_digest IS DISTINCT FROM p_payload OR r.binding_fingerprint IS DISTINCT FROM p_fingerprint THEN
      RETURN jsonb_build_object('status','DENIED','reasonCode','IDEMPOTENCY_CONFLICT'); END IF;
    IF r.status<>'ACCEPTED' THEN RETURN NULL; END IF;
    RETURN jsonb_build_object('status','REPLAY','requestId',r.request_id,'value',r.receipt,
      'policyId',p_policy,'policyVersion',p_version::text,'transactionId',txid_current()::text);
  END IF;
  UPDATE profitia_requests.policies SET accepted_count=accepted_count+1 WHERE policy_id=p_policy;
  RETURN jsonb_build_object('status','NEW','requestId',created,'policyId',p_policy,
    'policyVersion',p_version::text,'transactionId',txid_current()::text);
END $fn$;

CREATE FUNCTION profitia_requests.forecast_request_accept(p_id uuid,p_decision uuid,p_quota boolean) RETURNS jsonb
LANGUAGE plpgsql SET search_path=pg_catalog,pg_temp AS $fn$
DECLARE r profitia_requests.intents%ROWTYPE; p jsonb;
BEGIN
  SELECT * INTO r FROM profitia_requests.intents WHERE request_id=p_id FOR UPDATE;
  IF NOT FOUND OR r.operation<>'forecast.request' OR r.decision_id IS DISTINCT FROM p_decision OR r.status<>'RESERVED'
    OR profitia_requests.scope_allows(r.organisation_id,r.user_id,r.resource_id) IS NOT TRUE THEN RETURN NULL; END IF;
  p:=profitia_requests.forecast_request_policy(r.organisation_id,r.user_id,r.resource_id,p_quota);
  IF p->>'status'<>'AVAILABLE' OR p->>'policyId' IS DISTINCT FROM r.policy_id::text
    OR p->>'version' IS DISTINCT FROM r.policy_version::text THEN RETURN NULL; END IF;
  UPDATE profitia_requests.intents SET status='ACCEPTED',receipt=jsonb_build_object('requestId',request_id::text,'status','ACCEPTED')
    WHERE request_id=p_id RETURNING * INTO r;
  RETURN r.receipt;
END $fn$;

-- Existing ACLs and legacy call shapes are retained. The legacy wrappers
-- reject UNMETERED; only the explicitly bound, digest-aware host may use it.
CREATE OR REPLACE FUNCTION profitia_requests.policy(p_org uuid,p_user uuid,p_resource text) RETURNS jsonb
LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog,pg_temp AS $fn$
  SELECT profitia_requests.forecast_request_policy(p_org,p_user,p_resource,false)
$fn$;
CREATE OR REPLACE FUNCTION profitia_requests.reserve(p_org uuid,p_user uuid,p_resource text,p_payload text,
  p_key text,p_fingerprint text,p_decision uuid,p_policy uuid,p_version bigint) RETURNS jsonb
LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog,pg_temp AS $fn$
  SELECT profitia_requests.forecast_request_reserve(p_org,p_user,p_resource,p_payload,p_key,p_fingerprint,p_decision,p_policy,p_version,false)
$fn$;
CREATE OR REPLACE FUNCTION profitia_requests.accept(p_id uuid,p_decision uuid) RETURNS jsonb
LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog,pg_temp AS $fn$
  SELECT profitia_requests.forecast_request_accept(p_id,p_decision,false)
$fn$;

CREATE FUNCTION profitia_requests.forecast_quota_policy(p_org uuid,p_user uuid,p_resource text) RETURNS jsonb
LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog,pg_temp AS $fn$
  SELECT profitia_requests.forecast_request_policy(p_org,p_user,p_resource,true)
$fn$;
CREATE FUNCTION profitia_requests.forecast_quota_reserve(p_org uuid,p_user uuid,p_resource text,p_payload text,
  p_key text,p_fingerprint text,p_decision uuid,p_policy uuid,p_version bigint) RETURNS jsonb
LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog,pg_temp AS $fn$
  SELECT profitia_requests.forecast_request_reserve(p_org,p_user,p_resource,p_payload,p_key,p_fingerprint,p_decision,p_policy,p_version,true)
$fn$;
CREATE FUNCTION profitia_requests.forecast_quota_accept(p_id uuid,p_decision uuid) RETURNS jsonb
LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog,pg_temp AS $fn$
  SELECT profitia_requests.forecast_request_accept(p_id,p_decision,true)
$fn$;

REVOKE ALL ON profitia_requests.forecast_quota_installation FROM PUBLIC;
REVOKE ALL ON FUNCTION
  profitia_requests.forecast_request_policy(uuid,uuid,text,boolean),
  profitia_requests.forecast_request_reserve(uuid,uuid,text,text,text,text,uuid,uuid,bigint,boolean),
  profitia_requests.forecast_request_accept(uuid,uuid,boolean),
  profitia_requests.forecast_quota_runtime_descriptor(),
  profitia_requests.forecast_quota_policy(uuid,uuid,text),
  profitia_requests.forecast_quota_reserve(uuid,uuid,text,text,text,text,uuid,uuid,bigint),
  profitia_requests.forecast_quota_accept(uuid,uuid)
FROM PUBLIC;
