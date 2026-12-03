-- Expose only the verified founder's creation receipt in their current organisation.
DO $guard$ BEGIN
 IF current_user<>'profitia_access_owner' OR current_database()<>'platform_private'
 OR NOT EXISTS(SELECT 1 FROM profitia_access.installation WHERE singleton AND environment='development'
  AND project_id='spring-bread-28217539' AND branch_id='br-sparkling-term-b99l107x' AND database_name=current_database())
 THEN RAISE EXCEPTION 'PRIVATE_DEVELOPMENT_OWNER_REQUIRED';END IF;
END $guard$;

CREATE FUNCTION profitia_limits_identity_read.onboarding_creation_descriptor() RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,profitia_limits_identity_read AS $fn$
BEGIN
 PERFORM workspace_descriptor();
 RETURN '__ONBOARDING_IDENTITY_DIGEST__';
END $fn$;

CREATE FUNCTION profitia_limits_identity_read.onboarding_creation(p_actor uuid,p_org uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,profitia_access,profitia_profile,profitia_limits_identity_read AS $fn$
DECLARE result jsonb;c jsonb;
BEGIN
 PERFORM onboarding_creation_descriptor();
 c:=workspace_context(p_actor);
 IF p_org IS NULL OR c->>'organisationId' IS DISTINCT FROM p_org::text THEN RETURN NULL;END IF;
 SELECT jsonb_build_object('commandId',b.command_id,'createdAt',to_char(b.created_at AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.US"Z"'),
  'organisationVersion',o.version::text) INTO result
 FROM profitia_profile.organisation_profiles p JOIN profitia_access.organisations o USING(organisation_id)
 JOIN profitia_profile.organisation_bootstrap_commands b ON b.user_id=p.created_by AND b.receipt->>'organisationId'=p_org::text
 WHERE p.organisation_id=p_org AND p.created_by=p_actor AND o.status='ACTIVE' AND b.receipt->>'status'='CREATED'
 ORDER BY b.created_at,b.command_id LIMIT 1 FOR SHARE OF b;
 RETURN result;
END $fn$;

REVOKE ALL ON FUNCTION profitia_limits_identity_read.onboarding_creation_descriptor(),profitia_limits_identity_read.onboarding_creation(uuid,uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION profitia_limits_identity_read.onboarding_creation_descriptor(),profitia_limits_identity_read.onboarding_creation(uuid,uuid) TO profitia_limits_identity_reader;
