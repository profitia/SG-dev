-- Project only the current tenant-scoped Development peer from the existing E1 registry.
-- SG2's normal Identity, operation-grant and Source checks still apply to every read.
DO $guard$
BEGIN
 IF current_user <> 'profitia_access_owner'
   OR to_regclass('profitia_e1_authority.source_components') IS NULL
   OR to_regclass('profitia_services.runtime_bindings') IS NULL
   OR NOT EXISTS (
     SELECT 1 FROM profitia_access.installation
     WHERE singleton AND environment='development' AND project_id='spring-bread-28217539'
       AND branch_id='br-sparkling-term-b99l107x' AND database_name=current_database()
   )
 THEN RAISE EXCEPTION 'Existing controlled Development E1 registry required'; END IF;
END $guard$;

CREATE FUNCTION profitia_profile.codespace_stored_market_peer(p_origin text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,pg_temp AS $fn$
DECLARE context jsonb; organisation text; expiry timestamptz;
BEGIN
 IF session_user <> 'sg2_private_development_runtime' THEN RETURN NULL; END IF;
 context := profitia_access.runtime_descriptor();
 IF context->>'environment' IS DISTINCT FROM 'development'
   OR context->>'applicationId' IS DISTINCT FROM 'spendguru'
   OR p_origin IS NULL
   OR p_origin !~ '^https://[a-z0-9][a-z0-9-]{0,62}-[1-9][0-9]{0,4}\.app\.github\.dev$'
 THEN RETURN NULL; END IF;

 SELECT min(a.fixed_organisation_id::text),
   max(least(c.expires_at,b.expires_at,s.expires_at,r.expires_at,product.expires_at))
 INTO organisation,expiry
 FROM profitia_e1_authority.source_components c
 JOIN profitia_access.runtime_bindings rb
   ON rb.login_role=c.login_role AND rb.application_id=c.application_id AND rb.status='ACTIVE'
 JOIN profitia_access.applications a ON a.application_id=rb.application_id AND a.status='ACTIVE'
 JOIN profitia_services.runtime_bindings b
   ON b.login_role=rb.login_role AND b.status='ACTIVE' AND b.profile_id='SPENDGURU_SAAS'
     AND b.deployment_id=c.deployment_id AND b.configuration_version=c.configuration_version
 JOIN profitia_e1_authority.source_receivers s
   ON s.application_id=c.receiver_application_id AND s.status='ACTIVE' AND s.product_application_id='spendguru'
 JOIN profitia_e1_authority.receivers r ON r.application_id=s.application_id AND r.status='ACTIVE'
 JOIN profitia_access.organisations o ON o.organisation_id=a.fixed_organisation_id AND o.status='ACTIVE'
 JOIN profitia_access.product_grants product
   ON product.organisation_id=o.organisation_id AND product.application_id='spendguru'
     AND product.product='SPENDGURU' AND product.status='ACTIVE'
     AND product.features && ARRAY['market','forecast']
 JOIN pg_roles role ON role.rolname=rb.login_role AND role.rolcanlogin
   AND NOT (role.rolinherit OR role.rolsuper OR role.rolbypassrls OR role.rolcreaterole OR role.rolcreatedb OR role.rolreplication)
 WHERE c.source_origin=p_origin AND c.status='ACTIVE' AND c.configuration_version='sg2-codespace-development-v1'
   AND p_origin=ANY(r.authorized_parties)
   AND least(c.expires_at,b.expires_at,s.expires_at,r.expires_at,product.expires_at)>clock_timestamp()
 HAVING count(DISTINCT c.application_id)=1 AND count(DISTINCT c.login_role)=1;
 IF organisation IS NULL OR expiry<=clock_timestamp() THEN RETURN NULL; END IF;
 RETURN jsonb_build_object('organisationId',organisation,'expiresAt',expiry);
END $fn$;

REVOKE ALL ON FUNCTION profitia_profile.codespace_stored_market_peer(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION profitia_profile.codespace_stored_market_peer(text) TO sg2_private_development_runtime;
