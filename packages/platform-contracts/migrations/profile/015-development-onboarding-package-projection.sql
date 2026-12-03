-- Keep the existing short E1 lease for a Development package with no commercial end date.
DO $guard$ BEGIN
 IF current_user<>'profitia_access_owner' OR current_database()<>'platform_private'
 OR NOT EXISTS(SELECT 1 FROM profitia_access.installation WHERE singleton AND environment='development'
  AND project_id='spring-bread-28217539' AND branch_id='br-sparkling-term-b99l107x' AND database_name=current_database())
 THEN RAISE EXCEPTION 'PRIVATE_DEVELOPMENT_OWNER_REQUIRED';END IF;
END $guard$;

CREATE OR REPLACE FUNCTION profitia_profile.organisation_lifecycle_access_project(p_json text,p_until bigint,p_signature text,p_decision uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,profitia_profile,profitia_access AS $fn$
DECLARE uid uuid;oid uuid;p jsonb;s jsonb;m jsonb;target record;g profitia_access.product_grants%ROWTYPE;
 managed organisation_access_managed_grants%ROWTYPE;features_now text[];v_grant_version bigint;deadline timestamptz;
 assignment_until timestamptz;observed_until timestamptz;op text;dg text;needs_reconciliation boolean:=false;active boolean;
BEGIN
 uid:=profitia_profile.organisation_lifecycle_require('organisation.access.synchronise',p_decision);
 oid:=nullif(current_setting('profitia.lifecycle.organisation',true),'')::uuid;
 p:=profitia_profile.organisation_access_descriptor();
 IF oid IS NULL OR p_json IS NULL OR octet_length(p_json)>16384 OR profitia_profile.valid_attestation(
  'organisation.access.synchronise.commit',uid::text,encode(public.digest(p_json,'sha256'),'hex'),p_until,0,p_signature) IS NOT TRUE
 THEN RAISE EXCEPTION 'VERIFIED_CURRENT_ACCESS_SNAPSHOT_REQUIRED' USING ERRCODE='PT403';END IF;
 s:=p_json::jsonb;
 IF jsonb_typeof(s)<>'object' OR (SELECT count(*) FROM jsonb_object_keys(s))<>8
  OR NOT(s?'userId' AND s?'organisationId' AND s?'applicationId' AND s?'status' AND s?'assignmentRef' AND s?'capabilities' AND s?'expiresAt' AND s?'assignmentUntil')
  OR EXISTS(SELECT 1 FROM jsonb_each(s) e WHERE e.key IN('userId','organisationId','applicationId','status','expiresAt') AND jsonb_typeof(e.value)<>'string')
  OR s->>'userId' IS DISTINCT FROM uid::text OR s->>'organisationId' IS DISTINCT FROM oid::text OR s->>'applicationId'<>'spendguru'
  OR s->>'status' NOT IN('ACTIVE','INACTIVE') OR jsonb_typeof(s->'capabilities') IS DISTINCT FROM 'array'
  OR jsonb_array_length(s->'capabilities')>32 OR EXISTS(SELECT 1 FROM jsonb_array_elements(s->'capabilities') c
   WHERE jsonb_typeof(c)<>'string' OR c#>>'{}' NOT IN('SEATS','BENCHMARK','FORECAST','REPORTS','OPENAI_ASSISTANCE','SUPPLIER_INTELLIGENCE','EXPORTS'))
 THEN RAISE EXCEPTION 'EXACT_CURRENT_ACCESS_SNAPSHOT_REQUIRED' USING ERRCODE='PT403';END IF;
 observed_until:=(s->>'expiresAt')::timestamptz;
 IF NOT isfinite(observed_until) OR observed_until<=clock_timestamp() OR observed_until>clock_timestamp()+interval '6 seconds'
 THEN RAISE EXCEPTION 'FRESH_ACCESS_SNAPSHOT_REQUIRED' USING ERRCODE='PT403';END IF;
 active:=s->>'status'='ACTIVE';
 IF active THEN
  assignment_until:=(s->>'assignmentUntil')::timestamptz;
  IF s->>'assignmentRef'!~'^package-assignment:[a-f0-9-]{36}:[1-9][0-9]*$' OR assignment_until IS NULL
   OR NOT isfinite(assignment_until) AND s->>'assignmentUntil' IS DISTINCT FROM 'infinity'
   OR assignment_until<=clock_timestamp() OR jsonb_array_length(s->'capabilities')=0
  THEN RAISE EXCEPTION 'CURRENT_ASSIGNMENT_REQUIRED' USING ERRCODE='PT403';END IF;
 ELSE
  IF s->'assignmentRef'<>'null'::jsonb OR s->'assignmentUntil'<>'null'::jsonb OR s->'capabilities'<>'[]'::jsonb
  THEN RAISE EXCEPTION 'EXACT_INACTIVE_SNAPSHOT_REQUIRED' USING ERRCODE='PT403';END IF;
 END IF;
 deadline:=least(clock_timestamp()+interval '28 seconds',(p->>'expiresAt')::timestamptz,
  nullif(current_setting('profitia.scope_expires_at',true),'')::timestamptz,
  CASE WHEN active THEN assignment_until ELSE clock_timestamp() END);
 -- The exclusive lifecycle fence was acquired BEFORE Root lock_access. Detect
 -- independent/changed grants before any writes; never overwrite another basis.
 FOR target IN SELECT DISTINCT e->>'applicationId' AS app,e->>'product' AS product
  FROM organisation_access_policies pol CROSS JOIN LATERAL jsonb_array_elements(pol.mappings) e
  WHERE pol.login_role=session_user LOOP
  SELECT * INTO g FROM profitia_access.product_grants WHERE application_id=target.app AND organisation_id=oid AND product=target.product FOR UPDATE;
  IF FOUND AND NOT EXISTS(SELECT 1 FROM organisation_access_managed_grants x WHERE x.application_id=g.application_id
   AND x.organisation_id=g.organisation_id AND x.product=g.product AND x.source_ref=g.source_ref AND x.grant_version=g.version)
  THEN needs_reconciliation:=true;END IF;
 END LOOP;
 IF needs_reconciliation THEN RETURN jsonb_build_object('status','RECONCILIATION_REQUIRED');END IF;
 FOR target IN SELECT DISTINCT e->>'applicationId' AS app,e->>'product' AS product
  FROM organisation_access_policies pol CROSS JOIN LATERAL jsonb_array_elements(pol.mappings) e
  WHERE pol.login_role=session_user LOOP
  SELECT coalesce(array_agg(DISTINCT e->>'feature'),'{}'::text[]) INTO features_now
   FROM organisation_access_policies pol CROSS JOIN LATERAL jsonb_array_elements(pol.mappings) e
   WHERE pol.login_role=session_user AND e->>'applicationId'=target.app AND e->>'product'=target.product AND active
    AND s->'capabilities'?(e->>'capabilityId');
  IF cardinality(features_now)>0 THEN
   SELECT * INTO g FROM profitia_access.product_grants WHERE application_id=target.app AND organisation_id=oid AND product=target.product;
   IF FOUND AND g.status='ACTIVE' AND g.source_ref=s->>'assignmentRef' AND g.features @> features_now AND features_now @> g.features
    AND g.expires_at>clock_timestamp()+interval '12 seconds' AND g.expires_at<=deadline THEN
    deadline:=least(deadline,g.expires_at);
   ELSE
   INSERT INTO profitia_access.product_grants(application_id,organisation_id,product,features,status,source,source_ref,expires_at)
    VALUES(target.app,oid,target.product,features_now,'ACTIVE','EXPLICIT_OFFER',s->>'assignmentRef',deadline)
    ON CONFLICT(application_id,organisation_id,product) DO UPDATE SET features=EXCLUDED.features,status='ACTIVE',
     source='EXPLICIT_OFFER',source_ref=EXCLUDED.source_ref,expires_at=EXCLUDED.expires_at RETURNING version INTO v_grant_version;
   INSERT INTO organisation_access_managed_grants VALUES(target.app,oid,target.product,s->>'assignmentRef',v_grant_version)
    ON CONFLICT(application_id,organisation_id,product) DO UPDATE SET source_ref=EXCLUDED.source_ref,grant_version=EXCLUDED.grant_version;
   END IF;
   FOR m IN SELECT e FROM organisation_access_policies pol CROSS JOIN LATERAL jsonb_array_elements(pol.mappings) e
    WHERE pol.login_role=session_user AND e->>'applicationId'=target.app AND e->>'product'=target.product AND s->'capabilities'?(e->>'capabilityId') LOOP
    FOR op IN SELECT jsonb_array_elements_text(m->'operations') LOOP
     IF NOT EXISTS(SELECT 1 FROM profitia_access.permission_grants WHERE application_id=target.app AND organisation_id=oid AND user_id=uid
      AND effect='ALLOW' AND operation=op AND feature=m->>'feature' AND resource_id IS NULL) THEN
      INSERT INTO profitia_access.permission_grants(grant_id,application_id,organisation_id,user_id,effect,operation,feature,resource_id)
       VALUES(gen_random_uuid(),target.app,oid,uid,'ALLOW',op,m->>'feature',NULL);
     END IF;
    END LOOP;
   END LOOP;
  ELSE
   UPDATE profitia_access.product_grants SET status='REVOKED',expires_at=clock_timestamp()
    WHERE application_id=target.app AND organisation_id=oid AND product=target.product AND(status<>'REVOKED' OR expires_at>clock_timestamp()) RETURNING version INTO v_grant_version;
   IF FOUND THEN UPDATE organisation_access_managed_grants SET grant_version=v_grant_version
    WHERE application_id=target.app AND organisation_id=oid AND product=target.product;END IF;
  END IF;
 END LOOP;
 -- Only this bounded deterministic authority mutation advanced the counter;
 -- identity, membership, deny rows, policy and lease expiries are unchanged.
 PERFORM set_config('profitia.policy_version','access-v1:'||(SELECT revision::text FROM profitia_access.installation WHERE singleton),true);
 RETURN jsonb_build_object('status',CASE WHEN active THEN 'SYNCHRONISED' ELSE 'PENDING_PACKAGE' END,'expiresAt',deadline);
END $fn$;
