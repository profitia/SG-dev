-- Admit the first organisation for a completed Development registration.
-- The existing E1 operation still owns creation, memberships and invitations.
DO $guard$
BEGIN
 IF current_user <> 'profitia_access_owner'
 OR NOT EXISTS (SELECT 1 FROM profitia_access.installation WHERE singleton AND environment='development')
 THEN RAISE EXCEPTION 'DEVELOPMENT_ORGANISATION_OWNER_REQUIRED'; END IF;
END $guard$;

CREATE FUNCTION profitia_profile.organisation_self_service_allowed(p_organisation uuid,p_start timestamptz) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,pg_temp AS $fn$
DECLARE
 d jsonb;
 actor uuid;
BEGIN
 d:=profitia_profile.runtime_descriptor();
 actor:=nullif(current_setting('profitia.user_id',true),'')::uuid;
 IF actor IS NULL OR d->>'environment' IS DISTINCT FROM 'development'
 OR p_start IS NULL OR NOT isfinite(p_start) OR p_start>clock_timestamp()
 OR (profitia_access.scope_allows(d->>'applicationId',p_organisation,actor) IS NOT TRUE
     AND profitia_access.scope_allows(d->>'applicationId',NULL,actor) IS NOT TRUE)
 THEN RETURN false; END IF;

 IF p_organisation IS NULL THEN
  RETURN EXISTS(
   SELECT 1 FROM profitia_profile.registrations r
   JOIN profitia_access.external_identities e
    ON e.user_id=r.user_id AND e.subject=r.provider_subject AND e.issuer=d->>'issuer'
   WHERE r.user_id=actor AND e.status='ACTIVE' AND r.registration_status='Finished' AND r.organisation_status='Unassigned')
   AND NOT EXISTS(SELECT 1 FROM profitia_access.memberships m WHERE m.user_id=actor)
   AND NOT EXISTS(SELECT 1 FROM profitia_profile.organisation_bootstrap_commands b
                  WHERE b.user_id=actor AND b.receipt->>'status'='CREATED');
 END IF;

 RETURN EXISTS(
  SELECT 1 FROM profitia_access.organisations o
  JOIN profitia_access.memberships m USING(organisation_id)
  JOIN profitia_profile.organisation_profiles p USING(organisation_id)
  JOIN profitia_profile.organisation_bootstrap_commands b
   ON b.user_id=p.created_by AND b.receipt->>'organisationId'=o.organisation_id::text
  WHERE o.organisation_id=p_organisation AND o.status='ACTIVE'
   AND m.user_id=actor AND m.status='ACTIVE' AND m.expires_at>clock_timestamp()
   AND b.receipt->>'status'='CREATED' AND b.created_at>=p_start);
END $fn$;

REVOKE ALL ON FUNCTION profitia_profile.organisation_self_service_allowed(uuid,timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION profitia_profile.organisation_self_service_allowed(uuid,timestamptz) TO identity_b1_runtime;
