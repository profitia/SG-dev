-- An operator installs one immutable Full version for automatic Development assignments.
DO $guard$ BEGIN
 IF current_user<>'profitia_limits_owner' OR current_database()<>'neondb'
 OR NOT EXISTS(SELECT 1 FROM profitia_limits.installation WHERE singleton AND environment='development'
  AND project_id='lingering-thunder-05075810' AND branch_id='br-green-hall-b9s837k0' AND database_name=current_database())
 THEN RAISE EXCEPTION 'LIMITS_DEVELOPMENT_OWNER_REQUIRED';END IF;
END $guard$;

CREATE TABLE profitia_limits.development_onboarding_package_installation(
 singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),schema_digest text NOT NULL CHECK(schema_digest='__DEVELOPMENT_PACKAGE_DIGEST__'),
 package_version_id uuid NOT NULL REFERENCES profitia_limits.package_versions(id),
 new_organisation_cutoff timestamptz NOT NULL CHECK(isfinite(new_organisation_cutoff)),include_existing_organisation uuid,
 source_ref text NOT NULL CHECK(length(source_ref) BETWEEN 1 AND 256),enabled boolean NOT NULL DEFAULT false
);
ALTER TABLE profitia_limits.development_onboarding_package_installation ENABLE ROW LEVEL SECURITY;
ALTER TABLE profitia_limits.development_onboarding_package_installation FORCE ROW LEVEL SECURITY;
CREATE POLICY controlled_owner ON profitia_limits.development_onboarding_package_installation TO profitia_limits_owner USING(true) WITH CHECK(true);

CREATE FUNCTION profitia_limits.development_onboarding_package_descriptor() RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,profitia_limits AS $fn$
BEGIN
 PERFORM workspace_entitlements_descriptor();
 IF NOT EXISTS(SELECT 1 FROM development_onboarding_package_installation c JOIN package_versions v ON v.id=c.package_version_id
  JOIN packages p ON p.id=v.package_id WHERE c.singleton AND v.state='PUBLISHED' AND p.product_id='SPENDGURU')
 THEN RAISE EXCEPTION 'DEVELOPMENT_PACKAGE_NOT_CONFIGURED' USING ERRCODE='42501';END IF;
 RETURN '__DEVELOPMENT_PACKAGE_DIGEST__';
END $fn$;

CREATE FUNCTION profitia_limits.ensure_development_onboarding_package(p_actor uuid,p_org uuid,p_command uuid,p_created_at text,
 p_org_version bigint,p_until bigint,p_tx text,p_proof text) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,profitia_limits AS $fn$
DECLARE c development_onboarding_package_installation%ROWTYPE;v package_versions%ROWTYPE;k bytea;expected text;
 entered timestamptz:=clock_timestamp();created timestamptz;today date;payload jsonb;a assignments%ROWTYPE;
BEGIN
 PERFORM development_onboarding_package_descriptor();
 IF p_actor IS NULL OR p_org IS NULL OR p_command IS NULL OR p_created_at IS NULL OR p_org_version IS NULL OR p_org_version<1
  OR p_tx IS DISTINCT FROM pg_current_xact_id()::text OR p_until IS NULL
  OR p_until<=floor(extract(epoch FROM entered)*1000) OR p_until>floor(extract(epoch FROM entered)*1000)+5000
 THEN RAISE EXCEPTION 'CURRENT_FOUNDER_PROOF_REQUIRED' USING ERRCODE='42501';END IF;
 SELECT command_key INTO STRICT k FROM workspace_access_installation WHERE singleton AND enabled FOR SHARE;
 expected:=encode(public.hmac(convert_to(concat_ws(chr(31),'workspace-development-package-v1',session_user,p_actor,p_org,
  p_command,p_created_at,p_org_version,p_until,p_tx),'UTF8'),k,'sha256'),'hex');
 IF p_proof IS DISTINCT FROM expected THEN RAISE EXCEPTION 'CURRENT_FOUNDER_PROOF_REQUIRED' USING ERRCODE='42501';END IF;
 SELECT * INTO STRICT c FROM development_onboarding_package_installation WHERE singleton FOR SHARE;
 IF NOT c.enabled THEN RETURN 'NOT_ELIGIBLE';END IF;
 created:=p_created_at::timestamptz;
 IF NOT isfinite(created) OR created>entered THEN RAISE EXCEPTION 'CURRENT_FOUNDER_PROOF_REQUIRED' USING ERRCODE='42501';END IF;
 IF created<c.new_organisation_cutoff AND p_org IS DISTINCT FROM c.include_existing_organisation THEN RETURN 'NOT_ELIGIBLE';END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_org||':product:SPENDGURU',0));
 -- An existing, cancelled or suspended assignment is never overwritten or recreated by onboarding.
 IF EXISTS(SELECT 1 FROM assignments WHERE organisation_id=p_org AND product_id='SPENDGURU') THEN RETURN 'EXISTING';END IF;
 SELECT v0.* INTO STRICT v FROM package_versions v0 JOIN packages p ON p.id=v0.package_id
 WHERE v0.id=c.package_version_id AND v0.state='PUBLISHED' AND p.product_id='SPENDGURU' AND NOT p.archived FOR SHARE OF p,v0;
 PERFORM validate_snapshot(v.snapshot,'SPENDGURU');
 IF jsonb_array_length(v.snapshot->'capabilities')=0 OR EXISTS(
  SELECT 1 FROM jsonb_array_elements(v.snapshot->'limits') l WHERE l->>'mode' IS DISTINCT FROM 'UNMETERED')
 OR EXISTS(SELECT 1 FROM metrics m WHERE v.snapshot->'capabilities' ? m.capability_id
  AND NOT EXISTS(SELECT 1 FROM jsonb_array_elements(v.snapshot->'limits') l WHERE l->>'metricId'=m.id AND l->>'mode'='UNMETERED'))
 THEN RAISE EXCEPTION 'UNMETERED_FULL_VERSION_REQUIRED' USING ERRCODE='42501';END IF;
 today:=(entered AT TIME ZONE 'Europe/Warsaw')::date;
 payload:=jsonb_build_object('status','ENABLED','commercialState','OPERATOR_CONFIRMED','confirmationRef',c.source_ref,
  'billingIntegration','NOT_APPLICABLE','e1Projection','PENDING_NOT_CONNECTED','productId','SPENDGURU','organisationId',p_org,
  'organisationVersion',p_org_version,'packageVersionId',v.id,'packageSnapshot',v.snapshot,'overrides','[]'::jsonb,
  'onboardingCommandId',p_command,'effectiveAt',entered,'terms',jsonb_build_object('basis','DEVELOPMENT_ONBOARDING','reference',c.source_ref,
   'timezone','Europe/Warsaw','assignmentStart',today,'assignmentEnd','infinity','contractStart',today,'contractEnd','infinity',
   'usageStart',today,'usageCycle','MONTH','usageAnchor','CALENDAR'));
 INSERT INTO assignments(organisation_id,product_id,revision,active_from,active_until,payload)
 VALUES(p_org,'SPENDGURU',1,entered,'infinity',payload) RETURNING * INTO a;
 INSERT INTO assignment_revisions(assignment_id,revision,effective_from,effective_at,actor_id,payload)
 VALUES(a.id,1,today,entered,p_actor,payload);
 INSERT INTO audit(actor_id,operation,entity_id,after_state,reason)
 VALUES(p_actor,'assignment.provision-development',a.id::text,to_jsonb(a),c.source_ref);
 IF p_until<=floor(extract(epoch FROM clock_timestamp())*1000) THEN RAISE EXCEPTION 'CURRENT_FOUNDER_PROOF_EXPIRED' USING ERRCODE='42501';END IF;
 RETURN 'ENSURED';
END $fn$;

REVOKE ALL ON profitia_limits.development_onboarding_package_installation FROM PUBLIC,profitia_limits_runtime;
REVOKE ALL ON FUNCTION profitia_limits.development_onboarding_package_descriptor(),profitia_limits.ensure_development_onboarding_package(uuid,uuid,uuid,text,bigint,bigint,text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION profitia_limits.development_onboarding_package_descriptor(),profitia_limits.ensure_development_onboarding_package(uuid,uuid,uuid,text,bigint,bigint,text,text) TO profitia_limits_runtime;
