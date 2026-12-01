-- Additive, disabled until explicitly installed and enrolled. Existing 009
-- remains the source of the lifecycle decision, payload attestation and outbox.
DO $guard$
BEGIN
  IF current_user<>'profitia_access_owner'
    OR EXISTS (SELECT 1 FROM pg_roles WHERE rolname=current_user
      AND (rolcanlogin OR rolinherit OR rolsuper OR rolbypassrls OR rolcreatedb OR rolcreaterole))
    OR to_regclass('profitia_profile.organisation_lifecycle_installation') IS NULL
  THEN RAISE EXCEPTION 'Accepted organisation lifecycle and controlled owner required'; END IF;
END $guard$;

CREATE TABLE profitia_profile.organisation_invitation_management_installation (
  singleton boolean PRIMARY KEY CHECK (singleton),
  schema_digest text NOT NULL CHECK (schema_digest ~ '^[0-9a-f]{64}$')
);

ALTER TABLE profitia_profile.organisation_invitation_management_installation ENABLE ROW LEVEL SECURITY;
ALTER TABLE profitia_profile.organisation_invitation_management_installation FORCE ROW LEVEL SECURITY;
CREATE POLICY controlled_owner ON profitia_profile.organisation_invitation_management_installation
  TO profitia_access_owner USING (true) WITH CHECK (true);
REVOKE ALL ON profitia_profile.organisation_invitation_management_installation FROM PUBLIC;

CREATE FUNCTION profitia_profile.organisation_invitation_management_descriptor() RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,profitia_profile AS $fn$
DECLARE digest text;
BEGIN
  IF NOT (profitia_profile.organisation_lifecycle_descriptor()->'operations' ? 'organisation.invitation.create')
  THEN RAISE EXCEPTION 'Invitation lifecycle unavailable' USING ERRCODE='PT403'; END IF;
  SELECT schema_digest INTO STRICT digest FROM profitia_profile.organisation_invitation_management_installation WHERE singleton;
  RETURN digest;
END $fn$;

-- Generate the management handles inside the enqueue transaction. A retried
-- command returns its stored receipt even if the invitation later changed.
CREATE FUNCTION profitia_profile.organisation_lifecycle_enqueue_managed(p_payload text,p_until bigint,p_signature text,p_decision uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,profitia_profile,profitia_access AS $fn$
DECLARE uid uuid; oid uuid; payload jsonb; receipt jsonb; amended jsonb;
BEGIN
  PERFORM profitia_profile.organisation_invitation_management_descriptor();
  uid:=profitia_profile.organisation_lifecycle_require('organisation.invitation.create',p_decision);
  oid:=nullif(current_setting('profitia.lifecycle.organisation',true),'')::uuid;
  payload:=p_payload::jsonb;
  receipt:=profitia_profile.organisation_lifecycle_enqueue(p_payload,p_until,p_signature,p_decision);
  SELECT jsonb_agg(
      CASE WHEN NOT (r.item ? 'invitationId') AND i.invitation_id IS NOT NULL
        THEN r.item||jsonb_build_object('invitationId',i.invitation_id) ELSE r.item END
      ORDER BY r.pos) INTO amended
    FROM jsonb_array_elements(receipt->'items') WITH ORDINALITY AS r(item,pos)
    LEFT JOIN profitia_profile.organisation_invitations i ON i.organisation_id=oid AND i.inviter_user_id=uid
      AND (
        (r.item->>'status'='ENQUEUED' AND i.invitation_id::text=
          payload->'items'->((r.item->>'index')::integer)->'delivery'->>'invitationId')
        OR (r.item->>'status'='ALREADY_INVITED' AND i.status='PENDING'
          AND i.recipient_key=payload->'items'->((r.item->>'index')::integer)->>'recipientKey')
      );
  IF amended IS DISTINCT FROM receipt->'items' THEN
    receipt:=jsonb_build_object('items',amended);
    UPDATE profitia_profile.organisation_invitation_batches SET receipt=amended_receipt.receipt
      FROM (SELECT jsonb_build_object('items',amended) AS receipt) AS amended_receipt
      WHERE organisation_id=oid AND user_id=uid AND command_id=(payload->>'commandId')::uuid;
  END IF;
  RETURN receipt;
END $fn$;

CREATE FUNCTION profitia_profile.organisation_lifecycle_manage_invitation(p_payload text,p_until bigint,p_signature text,p_decision uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,profitia_profile,profitia_access AS $fn$
DECLARE
  uid uuid; oid uuid; target uuid; recipient uuid; current_invitation profitia_profile.organisation_invitations%ROWTYPE;
  membership profitia_access.memberships%ROWTYPE;
  payload jsonb; delivery jsonb; receipt jsonb; outbox_status text; outcome text;
  created timestamptz; expires timestamptz;
BEGIN
  PERFORM profitia_profile.organisation_invitation_management_descriptor();
  uid:=profitia_profile.organisation_lifecycle_commit('organisation.invitation.create',p_payload,p_until,p_signature,p_decision);
  oid:=nullif(current_setting('profitia.lifecycle.organisation',true),'')::uuid;
  payload:=p_payload::jsonb;
  IF profitia_profile.organisation_lifecycle_inviter(oid,uid) IS NOT TRUE
    OR jsonb_typeof(payload) IS DISTINCT FROM 'object'
    OR NOT (payload ?& ARRAY['action','commandId','expectedInvitationId','recipientKey','subject','delivery'])
    OR (SELECT count(*) FROM jsonb_object_keys(payload))<>6
    OR payload->>'action' IS NULL OR payload->>'action' NOT IN ('REVOKE','RESEND')
    OR coalesce(payload->>'recipientKey','') !~ '^[0-9a-f]{64}$'
    OR (payload->>'action'='REVOKE' AND (payload->'subject'<>'null'::jsonb OR payload->'delivery'<>'null'::jsonb))
  THEN RAISE EXCEPTION 'Bound invitation management command required' USING ERRCODE='PT403'; END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended('organisation-invitations:'||oid::text,0));
  receipt:=profitia_profile.organisation_lifecycle_invitation_replay((payload->>'commandId')::uuid,p_decision);
  IF receipt IS NOT NULL THEN RETURN receipt; END IF;

  SELECT invitation_id INTO target FROM profitia_profile.organisation_invitations
    WHERE organisation_id=oid AND recipient_key=payload->>'recipientKey'
    ORDER BY (status='PENDING') DESC,created_at DESC,invitation_id DESC LIMIT 1;
  IF target IS DISTINCT FROM (payload->>'expectedInvitationId')::uuid THEN target:=NULL; END IF;
  IF target IS NOT NULL THEN
    -- Settle also takes the outbox lock before updating an invitation. The
    -- lifecycle's authority fence serializes acceptance of the old token.
    SELECT status INTO outbox_status FROM profitia_profile.organisation_invitation_outbox
      WHERE invitation_id=target FOR UPDATE;
    SELECT * INTO current_invitation FROM profitia_profile.organisation_invitations
      WHERE invitation_id=target FOR UPDATE;
  END IF;

  IF target IS NULL OR outbox_status IS NULL OR current_invitation.inviter_user_id<>uid
    OR current_invitation.status='ACCEPTED'
  THEN
    outcome:='INVITATION_UNAVAILABLE';
  ELSIF payload->>'action'='REVOKE' THEN
    outcome:='REVOKED';
  ELSIF outbox_status='SENDING' OR (outbox_status='UNKNOWN' AND current_invitation.status<>'CANCELLED') THEN
    outcome:='DELIVERY_UNCERTAIN';
  ELSE
    IF payload->>'subject' IS NOT NULL THEN
      SELECT user_id INTO recipient FROM profitia_access.external_identities
        WHERE issuer=profitia_profile.runtime_descriptor()->>'issuer' AND subject=payload->>'subject';
    END IF;
    SELECT * INTO membership FROM profitia_access.memberships WHERE organisation_id=oid AND user_id=recipient;
    IF recipient=uid THEN
      outcome:='SELF';
    ELSIF FOUND THEN
      outcome:=CASE WHEN membership.status='ACTIVE' AND membership.expires_at>clock_timestamp()
        THEN 'ALREADY_MEMBER' ELSE 'MEMBERSHIP_REQUIRES_REVIEW' END;
    ELSE
      delivery:=payload->'delivery';
      IF jsonb_typeof(delivery) IS DISTINCT FROM 'object'
        OR coalesce(delivery->>'tokenHash','') !~ '^[0-9a-f]{64}$'
        OR jsonb_typeof(delivery->'encryptedPayload') IS DISTINCT FROM 'object'
      THEN RAISE EXCEPTION 'Encrypted delivery required' USING ERRCODE='PT403'; END IF;
      created:=(delivery->>'createdAt')::timestamptz;
      expires:=(delivery->>'expiresAt')::timestamptz;
      IF created IS NULL OR expires IS NULL OR NOT isfinite(created) OR NOT isfinite(expires)
        OR created>clock_timestamp() OR created<clock_timestamp()-interval '1 minute'
        OR expires-created<>interval '7 days'
      THEN RAISE EXCEPTION 'Seven-day invitation required' USING ERRCODE='PT403'; END IF;
      outcome:='ENQUEUED';
    END IF;
  END IF;

  IF outcome IN ('REVOKED','ENQUEUED') THEN
    UPDATE profitia_profile.organisation_invitations SET status='CANCELLED'
      WHERE invitation_id=target AND status IN ('PENDING','EXPIRED');
    UPDATE profitia_profile.organisation_invitation_outbox
      SET status='CANCELLED',encrypted_payload='{}'::jsonb,lease_id=NULL,lease_until=NULL,nonce=NULL,updated_at=clock_timestamp()
      WHERE invitation_id=target AND status IN ('PENDING','CLAIMED');
  END IF;
  IF outcome='ENQUEUED' THEN
    INSERT INTO profitia_profile.organisation_invitations
      (invitation_id,organisation_id,inviter_user_id,recipient_key,token_hash,created_at,expires_at)
      VALUES ((delivery->>'invitationId')::uuid,oid,uid,payload->>'recipientKey',delivery->>'tokenHash',created,expires);
    INSERT INTO profitia_profile.organisation_invitation_outbox (invitation_id,encrypted_payload)
      VALUES ((delivery->>'invitationId')::uuid,delivery->'encryptedPayload');
  END IF;
  receipt:=jsonb_build_object('items',jsonb_build_array(
    jsonb_build_object('index',0,'status',outcome) ||
    CASE WHEN outcome='ENQUEUED' THEN jsonb_build_object('invitationId',(delivery->>'invitationId')::uuid)
      ELSE '{}'::jsonb END));
  INSERT INTO profitia_profile.organisation_invitation_batches
    VALUES (oid,uid,(payload->>'commandId')::uuid,current_setting('profitia.lifecycle.digest',true),receipt);
  RETURN receipt;
END $fn$;

REVOKE ALL ON FUNCTION profitia_profile.organisation_invitation_management_descriptor(),
  profitia_profile.organisation_lifecycle_enqueue_managed(text,bigint,text,uuid),
  profitia_profile.organisation_lifecycle_manage_invitation(text,bigint,text,uuid) FROM PUBLIC;
