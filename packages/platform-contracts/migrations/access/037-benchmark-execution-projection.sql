-- SQL037: project organisation-scoped Finder execution from current product
-- entitlement. No user/product entitlement, quota, provider or runtime bypass.
-- The database owner creates only the empty namespace below, owned by the
-- controlled Root owner. Then install/activate in the same bounded transaction;
-- no database CREATE grant is needed. Independent grants require guarded enrolment.
DO $guard$ BEGIN
 IF current_user<>'profitia_access_owner' OR NOT EXISTS(SELECT 1 FROM pg_roles WHERE rolname=current_user
  AND NOT(rolcanlogin OR rolinherit OR rolsuper OR rolbypassrls OR rolcreatedb OR rolcreaterole OR rolreplication)
  AND NOT EXISTS(SELECT 1 FROM pg_auth_members WHERE member=oid))
  OR NOT EXISTS(SELECT 1 FROM profitia_requests.operation_installation WHERE singleton AND schema_version='1.0.0'
   AND schema_digest='a0bd21a268e41f8a41befad777f7717fb3014fb851ff42cdb290004f93a98f94')
  OR coalesce(current_setting('profitia.install.benchmark_execution_digest',true),'') !~ '^[a-f0-9]{64}$'
  OR NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname='profitia_benchmark_execution' AND nspowner=current_user::regrole AND nspacl IS NULL)
  OR EXISTS(SELECT 1 FROM pg_class WHERE relnamespace=to_regnamespace('profitia_benchmark_execution'))
  OR EXISTS(SELECT 1 FROM pg_proc WHERE pronamespace=to_regnamespace('profitia_benchmark_execution'))
 THEN RAISE EXCEPTION 'Controlled owner, SQL017 and explicit SQL037 digest required' USING ERRCODE='42501';END IF;
END $guard$;
LOCK TABLE profitia_access.product_grants,profitia_jobs.execution_grants IN SHARE ROW EXCLUSIVE MODE;
REVOKE ALL ON SCHEMA profitia_benchmark_execution FROM PUBLIC;
CREATE TABLE profitia_benchmark_execution.installation(
 singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),schema_version text NOT NULL CHECK(schema_version='1.0.0'),
 schema_digest text NOT NULL CHECK(schema_digest~'^[a-f0-9]{64}$')
);
CREATE TABLE profitia_benchmark_execution.policy(
 singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),status text NOT NULL CHECK(status IN('ACTIVE','REVOKED')),
 binding_id uuid NOT NULL REFERENCES profitia_jobs.operation_bindings(binding_id),
 login_role name NOT NULL REFERENCES profitia_services.runtime_bindings(login_role),
 version bigint NOT NULL DEFAULT 1 CHECK(version>0),source_ref text NOT NULL CHECK(length(source_ref) BETWEEN 1 AND 256)
);
CREATE TABLE profitia_benchmark_execution.managed_grants(
 organisation_id uuid PRIMARY KEY REFERENCES profitia_access.organisations(organisation_id),
 grant_id uuid NOT NULL UNIQUE REFERENCES profitia_jobs.execution_grants(grant_id),
 grant_snapshot jsonb NOT NULL CHECK(jsonb_typeof(grant_snapshot)='object'),blocked boolean NOT NULL DEFAULT false
);
CREATE TABLE profitia_benchmark_execution.events(
 event_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,occurred_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 organisation_id uuid NOT NULL,grant_id uuid NOT NULL,action text NOT NULL CHECK(action IN('CREATE','RENEW','REVOKE','CONFLICT','ENROL')),
 policy_version bigint NOT NULL,source_ref text NOT NULL,previous_grant jsonb,grant_snapshot jsonb NOT NULL
);
DO $rls$ DECLARE t text;BEGIN
 FOREACH t IN ARRAY ARRAY['installation','policy','managed_grants','events'] LOOP
  EXECUTE format('ALTER TABLE profitia_benchmark_execution.%I ENABLE ROW LEVEL SECURITY',t);
  EXECUTE format('ALTER TABLE profitia_benchmark_execution.%I FORCE ROW LEVEL SECURITY',t);
  EXECUTE format('CREATE POLICY controlled_owner ON profitia_benchmark_execution.%I TO profitia_access_owner USING(true) WITH CHECK(true)',t);
  EXECUTE format('CREATE POLICY controlled_fence ON profitia_benchmark_execution.%I AS RESTRICTIVE TO PUBLIC USING(current_user=''profitia_access_owner'') WITH CHECK(current_user=''profitia_access_owner'')',t);
 END LOOP;
END $rls$;
CREATE TRIGGER immutable_rows BEFORE UPDATE OR DELETE ON profitia_benchmark_execution.installation FOR EACH ROW EXECUTE FUNCTION profitia_supplier_jobs.immutable();
CREATE TRIGGER immutable_truncate BEFORE TRUNCATE ON profitia_benchmark_execution.installation FOR EACH STATEMENT EXECUTE FUNCTION profitia_supplier_jobs.immutable();
CREATE TRIGGER immutable_rows BEFORE UPDATE OR DELETE ON profitia_benchmark_execution.events FOR EACH ROW EXECUTE FUNCTION profitia_supplier_jobs.immutable();
CREATE TRIGGER immutable_truncate BEFORE TRUNCATE ON profitia_benchmark_execution.events FOR EACH STATEMENT EXECUTE FUNCTION profitia_supplier_jobs.immutable();
-- Match the existing Root lock order, including policy revocation/reconciliation.
CREATE TRIGGER authority_fence BEFORE INSERT OR UPDATE OR DELETE ON profitia_benchmark_execution.policy FOR EACH STATEMENT EXECUTE FUNCTION profitia_access.bump_revision();
CREATE TRIGGER advance_version BEFORE UPDATE ON profitia_benchmark_execution.policy FOR EACH ROW EXECUTE FUNCTION profitia_access.advance_version();
INSERT INTO profitia_benchmark_execution.installation VALUES(true,'1.0.0',current_setting('profitia.install.benchmark_execution_digest'));

CREATE FUNCTION profitia_benchmark_execution.reconcile(p_org uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,pg_temp SET TimeZone='UTC' AS $fn$
DECLARE p profitia_benchmark_execution.policy%ROWTYPE;m profitia_benchmark_execution.managed_grants%ROWTYPE;
 g profitia_jobs.execution_grants%ROWTYPE;lease_end timestamptz;previous jsonb;action_now text;
BEGIN
 -- All entry points take the common fence before policy/product/grant rows.
 PERFORM 1 FROM profitia_access.installation WHERE singleton FOR UPDATE;
 SELECT * INTO p FROM profitia_benchmark_execution.policy WHERE singleton;
 IF NOT FOUND THEN RETURN;END IF;
 SELECT least(pg.expires_at,b.expires_at,s.expires_at,mb.expires_at) INTO lease_end
 FROM profitia_access.product_grants pg
 JOIN profitia_access.organisations o USING(organisation_id)
 JOIN profitia_jobs.operation_bindings b ON b.binding_id=p.binding_id
 JOIN profitia_services.runtime_bindings s ON s.login_role=p.login_role
 JOIN profitia_access.runtime_bindings r ON r.login_role=s.login_role
 JOIN profitia_access.applications a ON a.application_id=b.application_id
 JOIN profitia_access.applications e ON e.application_id=b.executor_application_id
 JOIN profitia_modules.application_bindings mb ON mb.application_id=b.application_id AND mb.module_id='benchmark'
 WHERE p.status='ACTIVE' AND pg.application_id='spendguru' AND pg.product='SPENDGURU' AND pg.organisation_id=p_org
  AND pg.status='ACTIVE' AND 'benchmark'=ANY(pg.features) AND pg.expires_at>clock_timestamp() AND o.status='ACTIVE'
  AND b.application_id='spendguru' AND b.operation='benchmark.discovery.request' AND b.profile_id='SPENDGURU_SAAS'
  AND b.executor_application_id='spendguru-benchmark-dispatch' AND b.status='ACTIVE' AND b.expires_at>clock_timestamp()
  AND s.profile_id='PLATFORM_INTERNAL' AND s.status='ACTIVE' AND s.expires_at>clock_timestamp()
  AND r.application_id=b.executor_application_id AND r.status='ACTIVE' AND e.status='ACTIVE' AND e.fixed_organisation_id IS NULL
  AND a.status='ACTIVE' AND a.fixed_organisation_id IS NULL AND mb.status='ACTIVE' AND mb.expires_at>clock_timestamp();
 SELECT * INTO m FROM profitia_benchmark_execution.managed_grants WHERE organisation_id=p_org FOR UPDATE;
 IF NOT FOUND THEN
  IF lease_end IS NULL OR EXISTS(SELECT 1 FROM profitia_jobs.execution_grants WHERE login_role=p.login_role
   AND binding_id=p.binding_id AND organisation_id=p_org AND resource_id IS NULL AND effect='ALLOW') THEN RETURN;END IF;
  INSERT INTO profitia_jobs.execution_grants(grant_id,login_role,binding_id,organisation_id,effect,status,source_ref,expires_at)
   VALUES(gen_random_uuid(),p.login_role,p.binding_id,p_org,'ALLOW','ACTIVE',p.source_ref,lease_end) RETURNING * INTO g;
  INSERT INTO profitia_benchmark_execution.managed_grants VALUES(p_org,g.grant_id,to_jsonb(g),false);
  action_now:='CREATE';
 ELSE
  IF m.blocked THEN RETURN;END IF;
  SELECT * INTO g FROM profitia_jobs.execution_grants WHERE grant_id=m.grant_id FOR UPDATE;
  previous:=to_jsonb(g);
  -- Independent revocation/drift is never repaired or re-enabled automatically.
  IF previous IS DISTINCT FROM m.grant_snapshot OR g.login_role<>p.login_role OR g.binding_id<>p.binding_id
   OR g.organisation_id<>p_org OR g.effect<>'ALLOW' OR g.resource_id IS NOT NULL THEN
   UPDATE profitia_benchmark_execution.managed_grants SET blocked=true WHERE organisation_id=p_org;
   action_now:='CONFLICT';
  ELSIF lease_end IS NULL THEN
   IF g.status='REVOKED' THEN RETURN;END IF;
   UPDATE profitia_jobs.execution_grants SET status='REVOKED' WHERE grant_id=g.grant_id RETURNING * INTO g;
   action_now:='REVOKE';
  ELSE
   IF g.status='ACTIVE' AND g.expires_at=lease_end THEN RETURN;END IF;
   UPDATE profitia_jobs.execution_grants SET status='ACTIVE',expires_at=lease_end WHERE grant_id=g.grant_id RETURNING * INTO g;
   action_now:='RENEW';
  END IF;
  IF action_now<>'CONFLICT' THEN UPDATE profitia_benchmark_execution.managed_grants SET grant_snapshot=to_jsonb(g) WHERE organisation_id=p_org;END IF;
 END IF;
 INSERT INTO profitia_benchmark_execution.events(organisation_id,grant_id,action,policy_version,source_ref,previous_grant,grant_snapshot)
  VALUES(p_org,g.grant_id,action_now,p.version,p.source_ref,previous,to_jsonb(g));
END $fn$;

CREATE FUNCTION profitia_benchmark_execution.product_changed() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,pg_temp AS $fn$
BEGIN
 IF TG_OP<>'INSERT' AND OLD.application_id='spendguru' AND OLD.product='SPENDGURU' THEN
  PERFORM profitia_benchmark_execution.reconcile(OLD.organisation_id);END IF;
 IF TG_OP<>'DELETE' AND NEW.application_id='spendguru' AND NEW.product='SPENDGURU'
  AND(TG_OP='INSERT' OR(NEW.application_id,NEW.product,NEW.organisation_id) IS DISTINCT FROM(OLD.application_id,OLD.product,OLD.organisation_id))
 THEN PERFORM profitia_benchmark_execution.reconcile(NEW.organisation_id);END IF;
 RETURN NULL;
END $fn$;
CREATE TRIGGER benchmark_execution_projection AFTER INSERT OR UPDATE OR DELETE ON profitia_access.product_grants FOR EACH ROW EXECUTE FUNCTION profitia_benchmark_execution.product_changed();
CREATE FUNCTION profitia_benchmark_execution.policy_changed() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,pg_temp AS $fn$
DECLARE org uuid;BEGIN
 IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Revoke the policy in place' USING ERRCODE='42501';END IF;
 IF TG_OP='UPDATE' AND(NEW.binding_id,NEW.login_role) IS DISTINCT FROM(OLD.binding_id,OLD.login_role)
 THEN RAISE EXCEPTION 'Projection identity is immutable' USING ERRCODE='42501';END IF;
 IF NOT EXISTS(SELECT 1 FROM profitia_jobs.operation_bindings b JOIN profitia_access.runtime_bindings r ON r.login_role=NEW.login_role
  WHERE b.binding_id=NEW.binding_id AND b.application_id='spendguru' AND b.operation='benchmark.discovery.request'
  AND b.profile_id='SPENDGURU_SAAS' AND b.executor_application_id='spendguru-benchmark-dispatch' AND r.application_id=b.executor_application_id)
 THEN RAISE EXCEPTION 'Exact SaaS Finder dispatcher binding required' USING ERRCODE='42501';END IF;
 FOR org IN SELECT organisation_id FROM profitia_benchmark_execution.managed_grants UNION
  SELECT organisation_id FROM profitia_access.product_grants WHERE application_id='spendguru' AND product='SPENDGURU'
 LOOP PERFORM profitia_benchmark_execution.reconcile(org);END LOOP;
 RETURN NULL;
END $fn$;
CREATE TRIGGER reconcile_policy AFTER INSERT OR UPDATE OR DELETE ON profitia_benchmark_execution.policy FOR EACH ROW EXECUTE FUNCTION profitia_benchmark_execution.policy_changed();
REVOKE ALL ON ALL TABLES IN SCHEMA profitia_benchmark_execution FROM PUBLIC;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA profitia_benchmark_execution FROM PUBLIC;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA profitia_benchmark_execution FROM PUBLIC;
