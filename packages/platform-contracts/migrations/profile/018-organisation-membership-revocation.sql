-- A separate effect for an active membership created by a specific accepted invitation.
-- Installation leaves existing lifecycle policies and membership grants unchanged.
DO $guard$
BEGIN
 IF current_user <> 'profitia_access_owner'
  OR EXISTS (SELECT 1 FROM pg_roles WHERE rolname=current_user
     AND (rolcanlogin OR rolinherit OR rolsuper OR rolbypassrls OR rolcreatedb OR rolcreaterole))
  OR to_regclass('profitia_profile.organisation_lifecycle_installation') IS NULL
 THEN RAISE EXCEPTION 'Accepted organisation lifecycle and controlled owner required'; END IF;
END $guard$;

CREATE TABLE profitia_profile.organisation_membership_revocation_installation (
 singleton boolean PRIMARY KEY CHECK (singleton),
 schema_digest text NOT NULL CHECK (schema_digest ~ '^[0-9a-f]{64}$')
);
CREATE TABLE profitia_profile.organisation_membership_revocation_receipts (
 organisation_id uuid NOT NULL REFERENCES profitia_access.organisations(organisation_id),
 actor_id uuid NOT NULL REFERENCES profitia_access.accounts(user_id),
 command_id uuid NOT NULL,
 invitation_id uuid NOT NULL REFERENCES profitia_profile.organisation_invitations(invitation_id),
 PRIMARY KEY (organisation_id,actor_id,command_id)
);
ALTER TABLE profitia_profile.organisation_membership_revocation_installation ENABLE ROW LEVEL SECURITY;
ALTER TABLE profitia_profile.organisation_membership_revocation_installation FORCE ROW LEVEL SECURITY;
ALTER TABLE profitia_profile.organisation_membership_revocation_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE profitia_profile.organisation_membership_revocation_receipts FORCE ROW LEVEL SECURITY;
CREATE POLICY controlled_owner ON profitia_profile.organisation_membership_revocation_installation
 TO profitia_access_owner USING (true) WITH CHECK (true);
CREATE POLICY controlled_owner ON profitia_profile.organisation_membership_revocation_receipts
 TO profitia_access_owner USING (true) WITH CHECK (true);
REVOKE ALL ON profitia_profile.organisation_membership_revocation_installation,
 profitia_profile.organisation_membership_revocation_receipts FROM PUBLIC;

CREATE OR REPLACE FUNCTION profitia_profile.organisation_lifecycle_descriptor() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,profitia_profile AS $fn$
DECLARE d jsonb;p profitia_profile.organisation_lifecycle_policies%ROWTYPE;dg text;e jsonb;
BEGIN
 d:=profitia_profile.runtime_descriptor();
 SELECT * INTO p FROM profitia_profile.organisation_lifecycle_policies WHERE login_role=session_user AND enabled
  AND expires_at>clock_timestamp() AND membership_expires_at>clock_timestamp();
 IF NOT FOUND OR d->>'environment'<>'development' OR d->>'fixedOrganisationId' IS NOT NULL
 THEN RAISE EXCEPTION 'Lifecycle policy unavailable' USING ERRCODE='PT403';END IF;
 SELECT schema_digest INTO dg FROM profitia_profile.organisation_lifecycle_installation WHERE singleton AND schema_version='1.0.0';
 IF dg IS NULL OR jsonb_array_length(p.operations) NOT BETWEEN 1 AND 9
  OR NOT(p.operations <@ '["organisation.onboarding.read","organisation.company.lookup","organisation.slug.check","organisation.procurement.write","organisation.invitation.create","organisation.invitation.accept","organisation.membership.revoke","organisation.activation.read","organisation.access.synchronise"]'::jsonb)
  OR jsonb_array_length(p.operations)<>(SELECT count(DISTINCT v) FROM jsonb_array_elements(p.operations) AS a(v))
 THEN RAISE EXCEPTION 'Lifecycle installation unavailable' USING ERRCODE='PT403';END IF;
 FOR e IN SELECT value FROM jsonb_array_elements(p.member_permissions) LOOP
  IF jsonb_typeof(e)<>'object' OR(SELECT count(*) FROM jsonb_object_keys(e))<>2
   OR NOT(e?'operation' AND e?'feature') OR jsonb_typeof(e->'operation') IS DISTINCT FROM 'string' OR jsonb_typeof(e->'feature') IS DISTINCT FROM 'string' OR e->>'operation'!~'^[a-z][a-z0-9_.]{1,127}$'
   OR e->>'feature'!~'^[a-z][a-z0-9_]{1,127}$'
   OR e->>'operation' IN('organisation.create','organisation.invitation.create','organisation.membership.revoke','identity.provision','job.execute','knowledge.ingest')
  THEN RAISE EXCEPTION 'Explicit bounded member permissions required' USING ERRCODE='PT403';END IF;
 END LOOP;
 RETURN jsonb_build_object('schemaDigest',dg,'policyId',p.policy_id,'policyVersion',p.version::text,
  'sourceRef',p.source_ref,'operations',p.operations,'sourcePolicyRef',p.source_policy_ref,
  'expiresAt',least(p.expires_at,clock_timestamp()+interval '30 seconds'));
END $fn$;

CREATE FUNCTION profitia_profile.organisation_membership_revocation_descriptor() RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,profitia_profile AS $fn$
DECLARE digest text;
BEGIN
 IF NOT (profitia_profile.organisation_lifecycle_descriptor()->'operations' ? 'organisation.membership.revoke')
 THEN RAISE EXCEPTION 'Membership revocation policy unavailable' USING ERRCODE='PT403'; END IF;
 SELECT schema_digest INTO STRICT digest FROM profitia_profile.organisation_membership_revocation_installation WHERE singleton;
 RETURN digest;
END $fn$;

CREATE FUNCTION profitia_profile.organisation_lifecycle_revoke_membership(
 p_payload text,p_until bigint,p_signature text,p_decision uuid
) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,profitia_profile,profitia_access AS $fn$
DECLARE
 actor uuid;
 org uuid;
 payload jsonb;
 command uuid;
 invite uuid;
 previously_revoked uuid;
 target uuid;
BEGIN
 PERFORM profitia_profile.organisation_membership_revocation_descriptor();
 actor:=profitia_profile.organisation_lifecycle_commit('organisation.membership.revoke',p_payload,p_until,p_signature,p_decision);
 org:=nullif(current_setting('profitia.lifecycle.organisation',true),'')::uuid;
 IF org IS NULL OR NOT EXISTS (
  SELECT 1 FROM profitia_profile.organisation_member_profiles
  WHERE organisation_id=org AND user_id=actor AND role_label='OWNER'
 ) THEN RETURN jsonb_build_object('status','FORBIDDEN'); END IF;

 payload:=p_payload::jsonb;
 IF jsonb_typeof(payload) IS DISTINCT FROM 'object'
  OR (SELECT count(*) FROM jsonb_object_keys(payload))<>2
  OR jsonb_typeof(payload->'commandId') IS DISTINCT FROM 'string'
  OR jsonb_typeof(payload->'invitationId') IS DISTINCT FROM 'string'
 THEN RAISE EXCEPTION 'Bound membership command required' USING ERRCODE='PT403'; END IF;
 command:=(payload->>'commandId')::uuid;
 invite:=(payload->>'invitationId')::uuid;
 SELECT invitation_id INTO previously_revoked FROM profitia_profile.organisation_membership_revocation_receipts
 WHERE organisation_id=org AND actor_id=actor AND command_id=command;
 IF FOUND THEN
  IF previously_revoked<>invite THEN RETURN jsonb_build_object('status','COMMAND_CONFLICT'); END IF;
  RETURN jsonb_build_object('status','MEMBERSHIP_REVOKED');
 END IF;

 SELECT accepted_by INTO target FROM profitia_profile.organisation_invitations
 WHERE invitation_id=invite AND organisation_id=org AND status='ACCEPTED';
 IF target IS NULL OR target=actor OR NOT EXISTS (
  SELECT 1 FROM profitia_profile.organisation_member_profiles
  WHERE organisation_id=org AND user_id=target AND role_label='MEMBER'
 ) THEN RETURN jsonb_build_object('status','MEMBERSHIP_UNAVAILABLE'); END IF;

 -- Only the membership created by this invitation can be suspended. Accepting
 -- another invitation as an existing member must not make that membership revocable here.
 UPDATE profitia_access.memberships
 SET status='SUSPENDED'
 WHERE organisation_id=org AND user_id=target AND status='ACTIVE' AND expires_at>clock_timestamp()
 AND right(source_ref,length(':invitation:'||invite::text))=':invitation:'||invite::text;
 IF NOT FOUND THEN RETURN jsonb_build_object('status','MEMBERSHIP_UNAVAILABLE'); END IF;
 INSERT INTO profitia_profile.organisation_membership_revocation_receipts
  (organisation_id,actor_id,command_id,invitation_id) VALUES(org,actor,command,invite);

 -- The existing exclusive lifecycle fence covers the mutation and the Root outcome audit.
 PERFORM set_config('profitia.policy_version','access-v1:'||
  (SELECT revision::text FROM profitia_access.installation WHERE singleton),true);
 RETURN jsonb_build_object('status','MEMBERSHIP_REVOKED');
END $fn$;
REVOKE ALL ON FUNCTION profitia_profile.organisation_membership_revocation_descriptor(),
 profitia_profile.organisation_lifecycle_revoke_membership(text,bigint,text,uuid) FROM PUBLIC;
