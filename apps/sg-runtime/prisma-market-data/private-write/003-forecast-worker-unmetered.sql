-- Development continuation of 002-forecast-worker.sql. Selection supports the
-- existing authenticated Source quota modes. This migration assigns no grant,
-- budget or role and never claims or writes a forecast job.
DO $guard$ BEGIN
 IF current_user<>'profitia_ingestion_owner'
   OR NOT EXISTS(SELECT 1 FROM profitia_ingestion.installation WHERE singleton AND database_name=current_database()
     AND environment='development' AND unmetered_schema_digest='9fe56c54c22fe54aa4869966cf00e7347e8c0d040b1d3d8110fc7952a78d5e13')
   OR NOT EXISTS(SELECT 1 FROM pg_proc WHERE oid=to_regprocedure('profitia_forecast_worker.peek(text[])')
     AND proowner='profitia_ingestion_owner'::regrole AND prosecdef) THEN
   RAISE EXCEPTION 'Existing Development Forecast worker and adopted Source quota contract required' USING ERRCODE='42501';
 END IF;
END $guard$;

CREATE OR REPLACE FUNCTION profitia_forecast_worker.peek(p_kinds text[]) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,pg_temp SET TimeZone='UTC' AS $fn$
DECLARE j public.forecast_preparation_job%ROWTYPE;d jsonb;policy jsonb;
BEGIN
 d:=profitia_forecast_worker.runtime_descriptor();IF d IS NULL OR d->>'fencesInstalled'<>'true' OR p_kinds IS DISTINCT FROM ARRAY[d->>'jobKind'] THEN RETURN NULL;END IF;
 FOR j IN SELECT * FROM public.forecast_preparation_job q
   WHERE q."jobKind"=ANY(p_kinds) AND q."availableAt"<=clock_timestamp()
     AND (q.status IN('QUEUED','RETRY_WAIT') OR q.status='RUNNING' AND q."leaseExpiresAt"<clock_timestamp())
     AND profitia_forecast_worker.native_admission(q.id)
   ORDER BY q.priority,q."availableAt",q."requestedAt" LIMIT 100 LOOP
   policy:=profitia_ingestion.current_state('sg2.forecast.worker',j."seriesId")->'ingestion';
   IF (CASE policy->>'quotaMode'
     WHEN 'METERED' THEN (policy->>'used')::bigint < (policy->>'capacity')::bigint
     WHEN 'UNMETERED' THEN policy->>'unmeteredSchemaDigest'='9fe56c54c22fe54aa4869966cf00e7347e8c0d040b1d3d8110fc7952a78d5e13'
       AND policy->'capacity'='null'::jsonb AND policy->'windowStart'='null'::jsonb AND policy->'windowEnd'='null'::jsonb
     ELSE false
   END) THEN
     RETURN jsonb_build_object('jobId',j.id,'seriesId',j."seriesId",'modelId',j."modelId",'targetSemantics',j."targetSemantics",
       'jobKind',j."jobKind",'leaseVersion',j."leaseVersion",'queueVersion',j."updatedAt"::text||':'||j.status);END IF;
 END LOOP;RETURN NULL;
END $fn$;
