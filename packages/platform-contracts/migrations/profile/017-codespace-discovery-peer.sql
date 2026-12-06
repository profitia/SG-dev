-- SOURCE CANDIDATE ONLY. Install once in a separately approved transaction as
-- the existing controlled owner. No roles, secrets, active enrollment or user
-- grants are created. SQL013 and the SourceHub component relationship are kept.
DO $guard$ BEGIN
 IF current_database()<>'platform_private' OR current_user<>'profitia_access_owner' OR NOT EXISTS(SELECT 1 FROM pg_roles WHERE rolname=current_user
  AND NOT(rolcanlogin OR rolinherit OR rolsuper OR rolbypassrls OR rolcreaterole OR rolcreatedb OR rolreplication))
  OR EXISTS(SELECT 1 FROM pg_auth_members WHERE member=current_user::regrole)
  OR NOT EXISTS(SELECT 1 FROM profitia_access.installation WHERE singleton AND environment='development'
   AND project_id='spring-bread-28217539' AND branch_id='br-sparkling-term-b99l107x'
   AND database_name=current_database() AND schema_version='1.0.0'
   AND schema_digest='356463492c3304ca11fa533f6e99f1d41628a3ab830488142c6030fb9a920ff2')
  OR to_regprocedure('profitia_profile.codespace_stored_market_peer(text)') IS NULL
  OR to_regclass('profitia_e1_authority.source_components') IS NULL
  OR to_regclass('profitia_services.runtime_bindings') IS NULL
  OR to_regrole('sg2_private_development_runtime') IS NULL
  OR NOT has_schema_privilege('sg2_private_development_runtime','profitia_profile','USAGE')
  OR coalesce(current_setting('profitia.install.codespace_discovery_peer_digest',true),'') !~ '^[a-f0-9]{64}$'
 THEN RAISE EXCEPTION 'Existing controlled Development installation and exact SQL017 digest required' USING ERRCODE='42501'; END IF;
 PERFORM 1 FROM profitia_access.installation WHERE singleton FOR UPDATE;
END $guard$;

CREATE TABLE profitia_e1_authority.codespace_discovery_peer_installation(
 singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),
 schema_version text NOT NULL CHECK(schema_version='1.0.0'),
 schema_digest text NOT NULL CHECK(schema_digest~'^[a-f0-9]{64}$'),
 catalog_digest text NOT NULL CHECK(catalog_digest~'^[a-f0-9]{64}$')
);
CREATE TABLE profitia_e1_authority.codespace_discovery_peer_bindings(
 binding_id uuid PRIMARY KEY CHECK(binding_id::text~'^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$'),
 component_id text NOT NULL CHECK(component_id='sg2-finder-private-preview'),
 component_key_id text NOT NULL,
 caller_application_id text NOT NULL CHECK(caller_application_id='sg2-finder-private-preview') REFERENCES profitia_access.applications(application_id),
 caller_login_role name NOT NULL CHECK(caller_login_role='sg2_finder_preview_development') REFERENCES profitia_access.runtime_bindings(login_role),
 caller_deployment_id text NOT NULL CHECK(length(caller_deployment_id) BETWEEN 1 AND 256),
 caller_configuration_version text NOT NULL CHECK(length(caller_configuration_version) BETWEEN 1 AND 256),
 organisation_id uuid NOT NULL REFERENCES profitia_access.organisations(organisation_id),
 receiver_application_id text NOT NULL CHECK(receiver_application_id='spendguru') REFERENCES profitia_access.applications(application_id),
 receiver_login_role name NOT NULL CHECK(receiver_login_role='sg2_private_development_runtime') REFERENCES profitia_access.runtime_bindings(login_role),
 receiver_deployment_id text NOT NULL CHECK(length(receiver_deployment_id) BETWEEN 1 AND 256),
 receiver_configuration_version text NOT NULL CHECK(length(receiver_configuration_version) BETWEEN 1 AND 256),
 source_origin text NOT NULL CHECK(source_origin='https://potential-space-succotash-x5jj67ggxg57fp5x9-3001.app.github.dev'),
 target_origin text NOT NULL CHECK(target_origin='https://sg2-development-runtime.onrender.com'),
 transport_key_id text NOT NULL CHECK(transport_key_id~'^[a-z][a-z0-9-]{1,63}$'),
 status text NOT NULL CHECK(status IN('ACTIVE','REVOKED')),
 version bigint NOT NULL DEFAULT 1 CHECK(version>0),
 source_ref text NOT NULL CHECK(length(source_ref) BETWEEN 1 AND 256 AND source_ref=btrim(source_ref)
  AND source_ref!~'[[:cntrl:]]' AND source_ref!~*'(gh[pousr]_|sk_(live|test)_|postgres(ql)?://|Bearer[[:space:]])'),
 expires_at timestamptz NOT NULL CHECK(isfinite(expires_at)),
 FOREIGN KEY(component_id,component_key_id) REFERENCES profitia_e1_authority.source_components(component_id,key_id)
);
CREATE UNIQUE INDEX codespace_discovery_peer_one_active ON profitia_e1_authority.codespace_discovery_peer_bindings(source_origin,target_origin)
 WHERE status='ACTIVE';

DO $rls$ DECLARE t text; BEGIN
 FOREACH t IN ARRAY ARRAY['codespace_discovery_peer_installation','codespace_discovery_peer_bindings'] LOOP
  EXECUTE format('ALTER TABLE profitia_e1_authority.%I ENABLE ROW LEVEL SECURITY',t);
  EXECUTE format('ALTER TABLE profitia_e1_authority.%I FORCE ROW LEVEL SECURITY',t);
  EXECUTE format('REVOKE ALL ON profitia_e1_authority.%I FROM PUBLIC',t);
  EXECUTE format('CREATE POLICY controlled_owner ON profitia_e1_authority.%I TO profitia_access_owner USING(true) WITH CHECK(true)',t);
  EXECUTE format('CREATE POLICY controlled_fence ON profitia_e1_authority.%I AS RESTRICTIVE TO PUBLIC USING(current_user=''profitia_access_owner'') WITH CHECK(current_user=''profitia_access_owner'')',t);
 END LOOP;
END $rls$;
CREATE TRIGGER authority_fence BEFORE INSERT OR UPDATE OR DELETE ON profitia_e1_authority.codespace_discovery_peer_bindings
 FOR EACH STATEMENT EXECUTE FUNCTION profitia_access.bump_revision();
CREATE TRIGGER authority_truncate_fence BEFORE TRUNCATE ON profitia_e1_authority.codespace_discovery_peer_bindings
 FOR EACH STATEMENT EXECUTE FUNCTION profitia_access.bump_revision();
CREATE TRIGGER advance_version BEFORE UPDATE ON profitia_e1_authority.codespace_discovery_peer_bindings
 FOR EACH ROW EXECUTE FUNCTION profitia_access.advance_version();

CREATE FUNCTION profitia_e1_authority.codespace_discovery_peer_immutable() RETURNS trigger
LANGUAGE plpgsql SET search_path=pg_catalog,pg_temp AS $fn$
BEGIN RAISE EXCEPTION 'Immutable SQL017 installation' USING ERRCODE='42501'; END $fn$;
CREATE TRIGGER immutable_rows BEFORE UPDATE OR DELETE ON profitia_e1_authority.codespace_discovery_peer_installation
 FOR EACH ROW EXECUTE FUNCTION profitia_e1_authority.codespace_discovery_peer_immutable();
CREATE TRIGGER immutable_truncate BEFORE TRUNCATE ON profitia_e1_authority.codespace_discovery_peer_installation
 FOR EACH STATEMENT EXECUTE FUNCTION profitia_e1_authority.codespace_discovery_peer_immutable();

-- Seal only the new objects, not unrelated SDK/profile grants. Data updates are
-- governed by versions and the common fence; no positive admission is cached.
CREATE FUNCTION profitia_e1_authority.codespace_discovery_peer_catalog() RETURNS text
LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog,pg_temp AS $fn$
 SELECT encode(public.digest(convert_to(coalesce(jsonb_agg(item ORDER BY kind,name)::text,''),'UTF8'),'sha256'),'hex')
 FROM (
  SELECT 'table' AS kind,c.relname AS name,jsonb_build_object('name',c.relname,'owner',c.relowner,'namespaceOwner',n.nspowner,'acl',c.relacl,
   'rls',c.relrowsecurity,'force',c.relforcerowsecurity,'kind',c.relkind,
   'columns',(SELECT jsonb_agg(jsonb_build_array(a.attname,a.atttypid,a.attnotnull,a.attidentity,a.attgenerated) ORDER BY a.attnum)
    FROM pg_attribute a WHERE a.attrelid=c.oid AND a.attnum>0 AND NOT a.attisdropped),
   'constraints',(SELECT jsonb_agg(pg_get_constraintdef(k.oid) ORDER BY k.conname) FROM pg_constraint k WHERE k.conrelid=c.oid),
   'indexes',(SELECT jsonb_agg(pg_get_indexdef(i.indexrelid) ORDER BY i.indexrelid) FROM pg_index i WHERE i.indrelid=c.oid),
   'policies',(SELECT jsonb_agg(jsonb_build_array(p.polname,p.polcmd,p.polpermissive,p.polroles,pg_get_expr(p.polqual,p.polrelid),pg_get_expr(p.polwithcheck,p.polrelid)) ORDER BY p.polname) FROM pg_policy p WHERE p.polrelid=c.oid),
   'triggers',(SELECT jsonb_agg(jsonb_build_array(pg_get_triggerdef(t.oid),t.tgenabled) ORDER BY t.tgname) FROM pg_trigger t WHERE t.tgrelid=c.oid AND NOT t.tgisinternal)) AS item
  FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='profitia_e1_authority'
   AND c.relname IN('codespace_discovery_peer_installation','codespace_discovery_peer_bindings')
  UNION ALL
  SELECT 'function',n.nspname||'.'||p.proname,jsonb_build_object('definition',pg_get_functiondef(p.oid),'owner',p.proowner,'namespaceOwner',n.nspowner,'acl',p.proacl)
  FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE
   n.nspname='profitia_e1_authority' AND p.proname IN('codespace_discovery_peer_immutable','codespace_discovery_peer_catalog')
   OR n.nspname='profitia_profile' AND p.proname='codespace_discovery_peer'
 ) objects;
$fn$;

-- Metadata admission only. This never creates an actor or substitutes for the
-- native operation, membership, Source, request ledger, audit or projection.
CREATE FUNCTION profitia_profile.codespace_discovery_peer(
 p_source_origin text,p_target_origin text,p_method text,p_path text,p_operation text,p_transport_key_id text,
 p_receiver_deployment_id text,p_receiver_configuration_version text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,pg_temp SET TimeZone='UTC' AS $fn$
DECLARE d jsonb;b profitia_e1_authority.codespace_discovery_peer_bindings%ROWTYPE;
 installation profitia_e1_authority.codespace_discovery_peer_installation%ROWTYPE;expiry timestamptz;
BEGIN
 IF current_database()<>'platform_private' OR session_user<>'sg2_private_development_runtime'
  OR NOT EXISTS(SELECT 1 FROM pg_roles WHERE rolname=session_user AND rolcanlogin
   AND NOT(rolsuper OR rolbypassrls OR rolinherit OR rolcreaterole OR rolcreatedb OR rolreplication))
  OR NOT EXISTS(SELECT 1 FROM pg_roles WHERE rolname='profitia_access_owner'
   AND NOT(rolcanlogin OR rolinherit OR rolsuper OR rolbypassrls OR rolcreaterole OR rolcreatedb OR rolreplication))
  OR EXISTS(SELECT 1 FROM pg_auth_members WHERE member='profitia_access_owner'::regrole)
  OR EXISTS(SELECT 1 FROM pg_roles privileged WHERE
   (privileged.rolname LIKE '%\_owner' ESCAPE '\' OR privileged.rolname LIKE '%\_migrator' ESCAPE '\'
    OR privileged.rolsuper OR privileged.rolbypassrls OR privileged.rolcreaterole OR privileged.rolcreatedb OR privileged.rolreplication)
   AND pg_has_role(session_user,privileged.oid,'MEMBER'))
  OR p_method IS DISTINCT FROM 'POST'
  OR p_source_origin IS DISTINCT FROM 'https://potential-space-succotash-x5jj67ggxg57fp5x9-3001.app.github.dev'
  OR p_target_origin IS DISTINCT FROM 'https://sg2-development-runtime.onrender.com'
  OR p_operation IS NULL OR p_path IS NULL OR p_transport_key_id IS NULL
  OR p_receiver_deployment_id IS NULL OR p_receiver_configuration_version IS NULL
  OR NOT ((p_path='/api/internal/finder-peer/v1/discovery-request' AND p_operation IN('benchmark.discovery.request','benchmark.discovery.read'))
   OR (p_path='/api/internal/finder-peer/v1/discovery-recovery' AND p_operation='benchmark.discovery.request')
   OR (p_path='/api/internal/finder-peer/v1/discovery-result' AND p_operation='benchmark.discovery.read'))
 THEN RETURN NULL; END IF;
 -- Same first lock as native Root; revocation/version updates take its write
 -- lock. A lookup inside the native transaction retains it through outcome.
 PERFORM 1 FROM profitia_access.installation WHERE singleton FOR SHARE;
 -- This is a native HUMAN receiver, never a database SERVICE identity. Check
 -- classification after the common fence, so SERVICE enrollment cannot race it.
 IF EXISTS(SELECT 1 FROM profitia_services.runtime_bindings WHERE login_role=session_user)
  OR has_schema_privilege(session_user,'profitia_services','USAGE')
  OR EXISTS(SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
   WHERE n.nspname='profitia_services'
    AND p.proname IN('runtime_descriptor','read_allowed','lock_read','scope_allows','append_audit')
    AND has_function_privilege(session_user,p.oid,'EXECUTE'))
 THEN RETURN NULL; END IF;
 d:=profitia_access.runtime_descriptor();
 IF d->>'applicationId' IS DISTINCT FROM 'spendguru' OR d->>'environment' IS DISTINCT FROM 'development'
  OR d->>'projectId' IS DISTINCT FROM 'spring-bread-28217539' OR d->>'branchId' IS DISTINCT FROM 'br-sparkling-term-b99l107x'
  OR d->>'databaseName' IS DISTINCT FROM current_database()::text
  OR d->>'schemaDigest' IS DISTINCT FROM '356463492c3304ca11fa533f6e99f1d41628a3ab830488142c6030fb9a920ff2'
 THEN RETURN NULL; END IF;
 SELECT * INTO installation FROM profitia_e1_authority.codespace_discovery_peer_installation WHERE singleton;
 IF NOT FOUND OR installation.catalog_digest IS DISTINCT FROM profitia_e1_authority.codespace_discovery_peer_catalog()
  OR EXISTS(SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE
    ((n.nspname='profitia_access' AND c.relname IN('installation','applications','runtime_bindings','organisations','product_grants'))
     OR(n.nspname='profitia_services' AND c.relname='runtime_bindings')
     OR(n.nspname='profitia_e1_authority' AND c.relname='source_components'))
    AND (NOT c.relrowsecurity OR NOT c.relforcerowsecurity OR c.relowner<>'profitia_access_owner'::regrole))
 THEN RETURN NULL; END IF;
 SELECT * INTO b FROM profitia_e1_authority.codespace_discovery_peer_bindings WHERE status='ACTIVE'
  AND source_origin=p_source_origin AND target_origin=p_target_origin AND transport_key_id=p_transport_key_id
  AND receiver_login_role=session_user AND receiver_deployment_id=p_receiver_deployment_id
  AND receiver_configuration_version=p_receiver_configuration_version AND expires_at>clock_timestamp();
 IF NOT FOUND THEN RETURN NULL; END IF;

 SELECT least(b.expires_at,c.expires_at,cs.expires_at,p.expires_at) INTO expiry
 FROM profitia_e1_authority.source_components c
 JOIN profitia_access.runtime_bindings cb ON cb.login_role=c.login_role AND cb.application_id=c.application_id AND cb.status='ACTIVE'
 JOIN profitia_access.applications ca ON ca.application_id=cb.application_id AND ca.status='ACTIVE' AND ca.fixed_organisation_id=b.organisation_id
 JOIN profitia_services.runtime_bindings cs ON cs.login_role=cb.login_role AND cs.status='ACTIVE' AND cs.profile_id='SPENDGURU_SAAS'
  AND cs.deployment_id=c.deployment_id AND cs.configuration_version=c.configuration_version
 JOIN profitia_access.runtime_bindings rb ON rb.login_role=session_user AND rb.application_id=b.receiver_application_id AND rb.status='ACTIVE'
 JOIN profitia_access.applications ra ON ra.application_id=rb.application_id AND ra.status='ACTIVE'
  AND (ra.fixed_organisation_id IS NULL OR ra.fixed_organisation_id=b.organisation_id)
 -- Receiver deployment/configuration is admitted by this current, fenced
 -- Discovery transport binding. It must not manufacture a SERVICE actor.
 JOIN profitia_access.organisations o ON o.organisation_id=b.organisation_id AND o.status='ACTIVE'
 JOIN profitia_access.product_grants p ON p.organisation_id=o.organisation_id AND p.application_id='spendguru'
  AND p.product='SPENDGURU' AND p.status='ACTIVE' AND 'benchmark'=ANY(p.features)
 JOIN pg_roles cr ON cr.rolname=cb.login_role AND cr.rolcanlogin
  AND NOT(cr.rolsuper OR cr.rolbypassrls OR cr.rolinherit OR cr.rolcreaterole OR cr.rolcreatedb OR cr.rolreplication)
 WHERE c.component_id=b.component_id AND c.key_id=b.component_key_id AND c.status='ACTIVE'
  AND c.application_id=b.caller_application_id AND c.login_role=b.caller_login_role
  AND c.source_origin=b.source_origin AND c.deployment_id=b.caller_deployment_id
  AND c.configuration_version=b.caller_configuration_version
  AND c.receiver_application_id='profitia-source-hub-development'
  AND NOT EXISTS(SELECT 1 FROM pg_roles privileged WHERE
   (privileged.rolname LIKE '%\_owner' ESCAPE '\' OR privileged.rolname LIKE '%\_migrator' ESCAPE '\'
    OR privileged.rolsuper OR privileged.rolbypassrls OR privileged.rolcreaterole OR privileged.rolcreatedb OR privileged.rolreplication)
   AND pg_has_role(cr.oid,privileged.oid,'MEMBER'));
 IF expiry IS NULL OR NOT isfinite(expiry) OR expiry<=clock_timestamp() THEN RETURN NULL; END IF;
 RETURN jsonb_build_object(
  'contract',jsonb_build_object('id','profitia.codespace-discovery-peer','version','1.0.0','schemaDigest',installation.schema_digest),
  'binding',jsonb_build_object('id',b.binding_id,'version',b.version::text,'sourceRef',b.source_ref),
  'caller',jsonb_build_object('componentId',b.component_id,'componentKeyId',b.component_key_id,'applicationId',b.caller_application_id,
   'loginRole',b.caller_login_role,'deploymentId',b.caller_deployment_id,'configurationVersion',b.caller_configuration_version),
  'receiver',jsonb_build_object('applicationId',b.receiver_application_id,'loginRole',b.receiver_login_role,
   'deploymentId',b.receiver_deployment_id,'configurationVersion',b.receiver_configuration_version),
  'sourceOrigin',b.source_origin,'targetOrigin',b.target_origin,'transportKeyId',b.transport_key_id,
  'method',p_method,'path',p_path,'operation',p_operation,'organisationId',b.organisation_id,
  'expiresAt',to_char(expiry AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.US"Z"'),'transactionId',txid_current()::text);
END $fn$;

-- Only new objects' initial ACL is defined by this source candidate. Existing
-- ACL is unchanged; nothing here is executed on Development by source tests.
REVOKE ALL ON FUNCTION profitia_e1_authority.codespace_discovery_peer_catalog(),profitia_e1_authority.codespace_discovery_peer_immutable() FROM PUBLIC;
REVOKE ALL ON FUNCTION profitia_profile.codespace_discovery_peer(text,text,text,text,text,text,text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION profitia_profile.codespace_discovery_peer(text,text,text,text,text,text,text,text) TO sg2_private_development_runtime;
INSERT INTO profitia_e1_authority.codespace_discovery_peer_installation VALUES(true,'1.0.0',
 current_setting('profitia.install.codespace_discovery_peer_digest'),profitia_e1_authority.codespace_discovery_peer_catalog());
-- No binding is inserted. Enrollment and activation require a separate exact
-- controlled decision after source/consumer qualification and retained recovery.
