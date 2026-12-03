-- X016 only. Apply transactionally on the admitted Source Development installation.
-- The predecessor migrations, existing records, policy versions and grants are unchanged.
DO $guard$ BEGIN
 IF current_user<>'profitia_ingestion_owner' OR NOT EXISTS(
  SELECT 1 FROM profitia_ingestion.installation
  WHERE singleton AND environment='development' AND project_id='autumn-waterfall-65938876'
   AND branch_id='br-dry-hall-b294222f' AND database_name=current_database()
 ) THEN RAISE EXCEPTION 'X016 requires the accepted Source Development installation' USING ERRCODE='42501';END IF;
END $guard$;

ALTER TABLE profitia_model_execution.policies DROP CONSTRAINT policies_model_check,
 ADD CONSTRAINT policies_model_check CHECK(
  (model='gpt-6.1-sol' AND profile_id<>'oil-x016-private-1')
  OR (model='gpt-6.2-astra' AND profile_id='oil-x016-private-1'
   AND maximum_input_tokens=15000 AND maximum_output_tokens=16000
   AND maximum_body_bytes=65536 AND reservation_micro_usd=950000
   AND verified_key_project_ref='proj_2K9cBEJw2V9ZRe1l9RsnBo9s')
 );

CREATE OR REPLACE FUNCTION profitia_model_execution.descriptor(p_source text,p_resource text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,pg_temp AS $fn$
DECLARE d jsonb;p profitia_model_execution.policies%ROWTYPE;i profitia_model_execution.installation%ROWTYPE;BEGIN
 d:=profitia_external_native.descriptor(p_source,p_resource);
 IF d IS NULL OR d->>'origin' IS DISTINCT FROM 'https://api.openai.com' OR d->>'transport' IS DISTINCT FROM 'HTTPS'
  OR d->'pathRules' IS DISTINCT FROM '[{"method":"POST","path":"/v1/responses"}]'::jsonb
  OR (d->>'timeoutMs')::integer NOT IN(120000,600000) THEN RETURN NULL;END IF;
 SELECT * INTO i FROM profitia_model_execution.installation WHERE singleton;
 IF NOT FOUND OR (SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
  WHERE n.nspname='profitia_model_execution' AND c.relkind='r' AND c.relowner='profitia_ingestion_owner'::regrole AND c.relrowsecurity AND c.relforcerowsecurity)<>3 THEN RETURN NULL;END IF;
 SELECT * INTO p FROM profitia_model_execution.policies WHERE policy_id=(d->>'policyId')::uuid AND status='ACTIVE' AND expires_at>clock_timestamp();
 IF NOT FOUND OR has_schema_privilege(session_user,'profitia_model_execution','CREATE')
  OR EXISTS(SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='profitia_model_execution'
   AND c.relkind='r' AND (has_table_privilege(session_user,c.oid,'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
    OR has_any_column_privilege(session_user,c.oid,'INSERT,UPDATE,REFERENCES')))
  OR has_function_privilege(session_user,'profitia_external_call.apply_control(uuid,uuid,text)','EXECUTE')
  OR NOT EXISTS(SELECT 1 FROM pg_trigger WHERE tgrelid='profitia_external_call.calls'::regclass AND tgname='model_call_cost_coupling'
   AND tgenabled='O' AND tgdeferrable AND tginitdeferred AND tgfoid='profitia_model_execution.enforce_cost_hold()'::regprocedure) THEN RETURN NULL;END IF;
 IF p.model='gpt-6.2-astra' AND (
   session_user<>'sg2_pi_x016_composer'
   OR p_source IS DISTINCT FROM 'sg2.insights-report.openai'
   OR p_resource IS DISTINCT FROM 'insights-report:c206c255ff20a36dacd771116ee030dd1f119bd5dd7569d512fbd555f2a2b537'
   OR NOT EXISTS(
    SELECT 1 FROM profitia_report_model.reservations r
    JOIN profitia_ingestion.runtime_bindings b ON b.login_role=r.login_role
    WHERE r.policy_id=p.policy_id AND r.login_role=session_user
     AND r.edition_key='c206c255ff20a36dacd771116ee030dd1f119bd5dd7569d512fbd555f2a2b537'
     AND r.request_digest='18068a33ed0710e628dbad8c70c68fdaa7236394ca843a75888f1834ba364379'
     AND b.application_id='sg2-pi-x016-openai-development'
     AND b.status='ACTIVE' AND b.expires_at>clock_timestamp()
   )
 ) THEN RETURN NULL;END IF;
 RETURN d||jsonb_build_object('modelSchemaVersion',i.schema_version,'modelSchemaDigest',i.schema_digest,
  'modelPolicyVersion',p.version::text,'modelProfileId',p.profile_id,'model',p.model,
  'modelMaximumInputTokens',p.maximum_input_tokens,'modelMaximumOutputTokens',p.maximum_output_tokens,
  'modelMaximumBodyBytes',p.maximum_body_bytes,'modelReservationMicroUsd',p.reservation_micro_usd,
  'modelMaximumAttempts',p.maximum_attempts,'modelExpiresAt',p.expires_at,'modelRequestIdHeader','x-request-id','modelClientRequestIdHeader','x-client-request-id');
END $fn$;

CREATE OR REPLACE FUNCTION profitia_report_model.prepare_attempt(p_key text,p_digest text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,profitia_report_model AS $fn$
DECLARE t profitia_report_model.templates%ROWTYPE;r profitia_report_model.reservations%ROWTYPE;pid uuid;resource text;path text;used bigint;n integer;model_id text:='gpt-6.1-sol';
BEGIN
 IF p_key!~'^[a-f0-9]{64}$' OR p_digest!~'^[a-f0-9]{64}$' OR profitia_ingestion.runtime_descriptor() IS NULL THEN RETURN NULL; END IF;
 SELECT * INTO t FROM profitia_report_model.templates WHERE login_role=session_user AND status='ACTIVE' AND expires_at>clock_timestamp() FOR UPDATE;
 IF NOT FOUND THEN RETURN NULL; END IF;
 IF t.profile_id='oil-x016-private-1' OR session_user IN('sg2_pi_x016_counter','sg2_pi_x016_composer') THEN
  IF t.profile_id<>'oil-x016-private-1' OR p_key IS DISTINCT FROM 'c206c255ff20a36dacd771116ee030dd1f119bd5dd7569d512fbd555f2a2b537'
   OR t.key_project_ref<>'proj_2K9cBEJw2V9ZRe1l9RsnBo9s' OR t.maximum_editions<>1
   OR t.maximum_input_tokens<>15000 OR t.maximum_output_tokens<>16000
   OR t.total_budget_micro_usd<>t.reservation_micro_usd
   OR NOT EXISTS(SELECT 1 FROM profitia_ingestion.runtime_bindings b
      WHERE b.login_role=session_user AND b.application_id='sg2-pi-x016-openai-development'
       AND b.status='ACTIVE' AND b.expires_at>clock_timestamp())
   THEN RETURN NULL;END IF;
  IF t.kind='COMPOSER' AND session_user='sg2_pi_x016_composer'
   AND t.source_id='sg2.insights-report.openai' AND t.reservation_micro_usd=950000
   AND p_digest='18068a33ed0710e628dbad8c70c68fdaa7236394ca843a75888f1834ba364379' THEN
    model_id:='gpt-6.2-astra';
  ELSIF NOT(t.kind='COUNTER' AND session_user='sg2_pi_x016_counter'
   AND t.source_id='sg2.insights-report.input-tokens' AND t.reservation_micro_usd=100000
   AND p_digest='75068470010c5788564f164c96139636dbeea195c6302900fedbece80677d9b8') THEN RETURN NULL;
  END IF;
 END IF;
 SELECT * INTO r FROM profitia_report_model.reservations WHERE login_role=session_user AND edition_key=p_key;
 IF FOUND THEN
  IF r.request_digest<>p_digest THEN RETURN NULL; END IF;pid:=r.policy_id;
 ELSE
  SELECT count(*),coalesce(sum(reserved_micro_usd),0) INTO n,used FROM profitia_report_model.reservations WHERE login_role=session_user;
  IF n>=t.maximum_editions OR used+t.reservation_micro_usd>t.total_budget_micro_usd THEN RETURN NULL; END IF;
  pid:=gen_random_uuid();resource:='insights-report:'||p_key;path:=CASE WHEN t.kind='COMPOSER' THEN '/v1/responses' ELSE '/v1/responses/input_tokens' END;
  INSERT INTO profitia_external_call.policies(policy_id,login_role,source_id,resource_id,configuration_version,origin,transport,path_rules,maximum_request_bytes,maximum_response_bytes,timeout_ms,unit,capacity,window_start,window_end,expires_at,status,source_ref)
   VALUES(pid,session_user,t.source_id,resource,'insights-report-v1','https://api.openai.com','HTTPS',jsonb_build_array(jsonb_build_object('method','POST','path',path)),65584,CASE WHEN t.kind='COMPOSER' THEN 4000000 ELSE 65536 END,CASE WHEN t.kind='COMPOSER' THEN 600000 ELSE 20000 END,'UPSTREAM_ATTEMPT_ADMISSION',1,clock_timestamp(),t.expires_at,t.expires_at,'ACTIVE',t.source_ref);
  INSERT INTO profitia_external_native.policies(policy_id,base_policy_version,path_rules,redirect_origins,maximum_response_bytes,credential_mode,completion_mode,status,expires_at,source_ref)
   VALUES(pid,1,jsonb_build_array(jsonb_build_object('method','POST','path',path,'requestFormat','JSON')),'[]',CASE WHEN t.kind='COMPOSER' THEN 4000000 ELSE 65536 END,'SERVER_HEADERS','ADMITTED_ATTEMPT_CURRENT_SETTLEMENT','ACTIVE',t.expires_at,t.source_ref);
  IF t.kind='COMPOSER' THEN
   INSERT INTO profitia_model_execution.policies VALUES(pid,t.profile_id,model_id,t.maximum_input_tokens,t.maximum_output_tokens,65536,t.reservation_micro_usd,1,t.key_project_ref,t.liability_ref,t.candidate_ref,t.release_ref,t.source_ref||':'||p_key,t.expires_at,'ACTIVE',1);
  END IF;
  INSERT INTO profitia_report_model.reservations VALUES(session_user,p_key,p_digest,pid,t.reservation_micro_usd);
 END IF;
 RETURN jsonb_build_object('policyId',pid,'resourceId','insights-report:'||p_key,'sourceId',t.source_id,'configurationVersion','insights-report-v1','profileId',t.profile_id,'reservationMicroUsd',t.reservation_micro_usd,'expiresAt',t.expires_at);
END $fn$;

CREATE OR REPLACE FUNCTION profitia_model_execution.record_usage(p_call uuid,p_usage jsonb,p_request text,p_response text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,pg_temp AS $fn$
DECLARE r profitia_external_call.calls%ROWTYPE;h profitia_model_execution.holds%ROWTYPE;d jsonb;i bigint;o bigint;c bigint;cost bigint;BEGIN
 SELECT * INTO r FROM profitia_external_call.calls WHERE call_id=p_call AND login_role=session_user AND status='RESPONSE';
 IF NOT FOUND THEN RAISE EXCEPTION 'Settled provider response required' USING ERRCODE='42501';END IF;
 d:=profitia_model_execution.descriptor(r.source_id,r.resource_id);
 IF d IS NULL OR d->>'policyId' IS DISTINCT FROM r.policy_id::text THEN RAISE EXCEPTION 'Current model authority required' USING ERRCODE='42501';END IF;
 SELECT * INTO h FROM profitia_model_execution.holds WHERE call_id=p_call FOR UPDATE;
 IF NOT FOUND OR h.policy_version::text IS DISTINCT FROM d->>'modelPolicyVersion' OR h.policy_id IS DISTINCT FROM r.policy_id
  OR h.status NOT IN('RESPONSE_USAGE_PENDING','RESPONSE_USAGE_RECORDED') OR jsonb_typeof(p_usage) IS DISTINCT FROM 'object'
  OR (SELECT count(*) FROM jsonb_object_keys(p_usage))<>3 OR NOT(p_usage ?& ARRAY['inputTokens','outputTokens','cachedInputTokens'])
  OR jsonb_typeof(p_usage->'inputTokens') IS DISTINCT FROM 'number' OR jsonb_typeof(p_usage->'outputTokens') IS DISTINCT FROM 'number'
  OR jsonb_typeof(p_usage->'cachedInputTokens') IS DISTINCT FROM 'number'
  OR (p_usage->>'inputTokens') !~ '^[0-9]{1,8}$' OR (p_usage->>'outputTokens') !~ '^[0-9]{1,8}$'
  OR (p_usage->>'cachedInputTokens') !~ '^[0-9]{1,8}$' OR p_request IS NULL OR p_response IS NULL
  OR length(p_request) NOT BETWEEN 1 AND 512 OR length(p_response) NOT BETWEEN 1 AND 512
  OR p_request !~ '^[A-Za-z0-9._:-]+$' OR p_response !~ '^[A-Za-z0-9._:-]+$' THEN
  RAISE EXCEPTION 'Bounded provider usage required' USING ERRCODE='42501';END IF;
 i:=(p_usage->>'inputTokens')::bigint;o:=(p_usage->>'outputTokens')::bigint;c:=(p_usage->>'cachedInputTokens')::bigint;
 IF i>(d->>'modelMaximumInputTokens')::bigint OR o>(d->>'modelMaximumOutputTokens')::bigint OR c>i THEN
  RAISE EXCEPTION 'Usage exceeds accepted execution; retain hold for reconciliation' USING ERRCODE='42501';END IF;
 IF d->>'model'='gpt-6.2-astra' THEN
  -- openai-gpt-6.2-astra-standard-20261203. USD per 1M tokens:
  -- uncached 8, cached 0.40, max Standard short-context cache write 20,
  -- output 40. Use the max write rate when the exact write class is unknown.
  -- Reasoning is included in output. The invoice remains unknown.
  cost:=ceil(((i-c)*200+c*4+o*400)::numeric/10)::bigint;
  IF cost>h.reserved_micro_usd THEN
   RAISE EXCEPTION 'Usage exceeds accepted estimation bound; retain hold for reconciliation' USING ERRCODE='42501';END IF;
 ELSE
  cost:=ceil(((i-c)*25+c+o*100)::numeric/10)::bigint;
 END IF;
 IF h.status='RESPONSE_USAGE_RECORDED' THEN
  IF h.usage IS DISTINCT FROM p_usage OR h.request_id IS DISTINCT FROM p_request OR h.response_id IS DISTINCT FROM p_response THEN
   RAISE EXCEPTION 'Immutable usage conflict' USING ERRCODE='42501';END IF;
 ELSE
  UPDATE profitia_model_execution.holds SET status='RESPONSE_USAGE_RECORDED',usage=p_usage,estimated_cost_micro_usd=cost,
   request_id=p_request,response_id=p_response,updated_at=clock_timestamp() WHERE call_id=p_call;
 END IF;
 RETURN jsonb_build_object('callId',p_call,'currency','USD','estimatedCostMicroUsd',cost,'billingCost','UNKNOWN','holdRetained',true,'retryAllowed',false)
  ||CASE WHEN d->>'model'='gpt-6.2-astra'
     THEN jsonb_build_object('pricingVersion','openai-gpt-6.2-astra-standard-20261203')
     ELSE '{}'::jsonb END;
END $fn$;
