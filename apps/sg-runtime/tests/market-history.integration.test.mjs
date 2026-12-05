import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import http from 'node:http'
import {fileURLToPath} from 'node:url'
import {randomUUID,createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {assertIsolatedTestConnection} from '../../architecture-lab/src/operation-postgres-fixture.mjs'
import {historySourcePolicy} from '../lib/market-data/history-source.ts'
import {HISTORY_PERSIST_SOURCE} from '../lib/market-data/history-contract.ts'
import {createStoredMarketHistoryReader} from '../lib/market-data/stored-read.ts'
const {Client}=createRequire(new URL('../../architecture-lab/package.json',import.meta.url))('pg'),{PrismaClient}=createRequire(import.meta.url)('@prisma/client')
const hash=s=>createHash('sha256').update(s).digest('hex'),read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8')
const sourceSql=read('../../../packages/platform-contracts/migrations/access/008-platform-ingestion.sql'),externalSql=read('../../../packages/platform-contracts/migrations/access/009-external-call-admission.sql'),nativeSql=read('../../../packages/platform-contracts/migrations/access/012-native-external-transport.sql'),unmeteredSql=read('../../../packages/platform-contracts/migrations/access/024-unmetered-public-sources.sql'),writerSql=read('../prisma-market-data/private-write/003-market-history.sql'),readSql=read('../prisma-market-data/private-read/001-stored-history-read.sql')
const ROLE='sg2_history_fixture',READ_ROLE='sg2_history_read_fixture',DATABASE='sg2_history_'+randomUUID().replaceAll('-','')
const continuitySql=read('../../../packages/platform-contracts/migrations/access/035-source-technical-continuity.sql')
const coordinationSql=read('../prisma-market-data/private-write/004-market-history-coordination.sql')

test('real Source UNMETERED admission and ordinary-role canonical history persistence, audit, idempotency and recovery',async t=>{
 const rootUrl=assertIsolatedTestConnection(process.env.SG2_OPERATION_TEST_OWNER_URL,'sg2_operation_test','architecture_test_owner'),root=new Client({connectionString:rootUrl});await root.connect()
 const u=new URL(rootUrl);u.pathname='/'+DATABASE;let owner,prisma,auditPrisma,reader,server,created=false,hits=0,mode='NORMAL',hook=null,holdSeries=null,points=[-37.63,null,72.5]
 let providerDates=['2026-10-28','2026-10-29','2026-10-30']
 const credentials={clientId:'fixture-client',clientSecret:'fixture-secret'},selected=[]
 try{
  server=http.createServer(async(req,res)=>{
   hits++;let data='';for await(const b of req)data+=b;const action=hook;hook=null;if(action)await action()
   if(mode==='DISCONNECT'){req.socket.destroy();return}if(mode==='REDIRECT'){res.writeHead(302,{location:'https://outside.invalid/history'});res.end();return}
   res.setHeader('content-type','application/json')
   if(req.url==='/mbauth/connect/token'){res.end(JSON.stringify({access_token:'fixture-token',expires_in:3600}));return}
   const body=JSON.parse(data),id=body[0]?.name;selected.push(id)
   const dates=mode==='LARGE'?Array.from({length:12000},(_,i)=>new Date(Date.UTC(1980,0,1+i)).toISOString()):providerDates
   const metadata={Name:id,PrimName:id,FullDescription:'PRIVATE_LICENSED_MARKET_SERIES',Frequency:'daily',Currency:'usd',DisplayUnit:'Currency Unit/Barrel',Source:'src_fixture',LastValueDate:dates.at(-1)}
   if(req.url==='/v1/series/fetchentities')res.end(JSON.stringify([{metadata}]))
   else if(req.url==='/v1/series/fetchseries'){
    const values=mode==='TRUNCATED'?[1]:mode==='LARGE'?Array(12000).fill(71.25):points.slice()
    if(holdSeries?.id===id){
     const hold=holdSeries;holdSeries=null;hold.entered.resolve();await hold.release.promise
    }
    res.end(JSON.stringify([{metadata,dates,values}]))
   }
   else{res.statusCode=404;res.end('{}')}
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin='http://127.0.0.1:'+server.address().port
  await root.query(`CREATE DATABASE ${DATABASE}`);created=true
  await root.query("BEGIN;SELECT pg_advisory_xact_lock(170001,20261017)")
  try{for(const [role,login,limit]of[['profitia_ingestion_owner',false,-1],['profitia_market_read_owner',false,-1],[ROLE,true,2],[READ_ROLE,true,1]]){
   if(!(await root.query('SELECT 1 FROM pg_roles WHERE rolname=$1',[role])).rowCount)await root.query(`CREATE ROLE ${role} ${login?"LOGIN PASSWORD 'isolated_ci_only'":'NOLOGIN'} NOINHERIT NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE CONNECTION LIMIT ${limit}`)
   assert.deepEqual((await root.query('SELECT rolsuper,rolbypassrls,rolinherit,rolcanlogin FROM pg_roles WHERE rolname=$1',[role])).rows[0],{rolsuper:false,rolbypassrls:false,rolinherit:false,rolcanlogin:login})
  }await root.query('COMMIT')}catch(e){await root.query('ROLLBACK');throw e}
  owner=new Client({connectionString:u.href});await owner.connect()
  await owner.query(`GRANT CREATE ON DATABASE ${DATABASE} TO profitia_ingestion_owner,profitia_market_read_owner`)
  await owner.query(`CREATE TABLE public.market_series(id text PRIMARY KEY,"providerCode" text NOT NULL,"providerSeriesId" text NOT NULL,"providerSeriesKey" text,"displayName" text NOT NULL,frequency text,currency text,unit text,"sourceLabel" text,"createdAt" timestamptz NOT NULL,"updatedAt" timestamptz NOT NULL,UNIQUE("providerCode","providerSeriesId"));
   CREATE TABLE public.market_observations(id text PRIMARY KEY,"seriesId" text NOT NULL REFERENCES public.market_series(id),"observedAt" timestamptz NOT NULL,value numeric(24,8),"createdAt" timestamptz NOT NULL,"updatedAt" timestamptz NOT NULL,UNIQUE("seriesId","observedAt"));
   CREATE TABLE public.market_hydration_state(id text PRIMARY KEY,"seriesId" text UNIQUE NOT NULL REFERENCES public.market_series(id),"lastProviderFetchAt" timestamptz,"earliestStoredObservationAt" timestamptz,"latestStoredObservationAt" timestamptz,"lastHydrationStatus" text,"lastHydrationMessage" text,"lastHydratedObservationCount" integer,"createdAt" timestamptz NOT NULL,"updatedAt" timestamptz NOT NULL);
   GRANT SELECT,INSERT,UPDATE ON public.market_series,public.market_observations,public.market_hydration_state TO profitia_ingestion_owner;
   GRANT SELECT ON public.market_series,public.market_observations,public.market_hydration_state TO profitia_market_read_owner;`)
  const controlled=async(role,work)=>{await owner.query('BEGIN;SET LOCAL ROLE '+role);try{const x=await work();await owner.query('COMMIT');return x}catch(e){await owner.query('ROLLBACK');throw e}}
  await controlled('profitia_ingestion_owner',async()=>{
   await owner.query(sourceSql);await owner.query("INSERT INTO profitia_ingestion.installation(schema_version,schema_digest,environment,project_id,branch_id,database_name) VALUES('1.0.0',$1,'development','isolated-history','isolated-history-branch',$2)",[hash(sourceSql),DATABASE])
   await owner.query(externalSql);await owner.query("INSERT INTO profitia_external_call.installation VALUES(true,'1.0.0',$1,$2,'development','isolated-history','isolated-history-branch',$3)",[hash(externalSql),hash(sourceSql),DATABASE])
   await owner.query(nativeSql);await owner.query("INSERT INTO profitia_external_native.installation VALUES(true,'1.0.0',$1,'SYNTHETIC_ONLY')",[hash(nativeSql)])
   await owner.query("SELECT set_config('profitia.install.unmetered_digest',$1,true)",[hash(unmeteredSql)]);await owner.query(unmeteredSql)
   await owner.query(writerSql)
   await owner.query("INSERT INTO profitia_ingestion.runtime_bindings(login_role,binding_id,service_id,application_id,profile_id,deployment_id,configuration_version,status,source_ref,expires_at) VALUES($1,$2,$3,'spendguru-market-history','PLATFORM_INTERNAL','synthetic-history','history-v1','ACTIVE','SYNTHETIC_ONLY',now()+interval '1 hour')",[ROLE,randomUUID(),randomUUID()])
   for(const kind of ['TOKEN','API']){
    const p=historySourcePolicy(kind),policy=randomUUID()
    await owner.query("INSERT INTO profitia_ingestion.sources(source_id,effect_kind,data_class,payload_schema,quality_version,classification_version,projection_version,status,source_ref,expires_at) VALUES($1,'STORED_SQL_TRANSACTION','SHARED_KNOWLEDGE',$2,$3,$4,'source-receipt-v1','ACTIVE','SYNTHETIC_ONLY',now()+interval '1 hour')",Object.values(p.source))
    await owner.query("INSERT INTO profitia_ingestion.grants(grant_id,login_role,source_id,effect,status,source_ref,expires_at) VALUES($1,$2,$3,'ALLOW','ACTIVE','SYNTHETIC_ONLY',now()+interval '1 hour')",[randomUUID(),ROLE,p.source.id])
    await owner.query("INSERT INTO profitia_ingestion.budgets(policy_id,application_id,source_id,unit,quota_mode,status,source_ref) VALUES($1,'spendguru-market-history',$2,'SOURCE_TRANSACTION','UNMETERED','ACTIVE','SYNTHETIC_ONLY')",[randomUUID(),p.source.id])
    await owner.query("INSERT INTO profitia_external_call.policies(policy_id,login_role,source_id,resource_id,configuration_version,origin,transport,path_rules,maximum_request_bytes,maximum_response_bytes,timeout_ms,unit,quota_mode,status,source_ref) VALUES($1,$2,$3,$4,'history-http-v1',$5,'LOCAL_SYNTHETIC_HTTP',$6::jsonb,65536,8388608,20000,'UPSTREAM_ATTEMPT_ADMISSION','UNMETERED','ACTIVE','SYNTHETIC_ONLY')",[policy,ROLE,p.source.id,p.resourceId,origin,JSON.stringify(p.basePathRules)])
    await owner.query("INSERT INTO profitia_external_native.policies(policy_id,base_policy_version,path_rules,redirect_origins,maximum_response_bytes,credential_mode,completion_mode,status,expires_at,source_ref) VALUES($1,1,$2::jsonb,'[]',8388608,$3,'ADMITTED_ATTEMPT_CURRENT_SETTLEMENT','ACTIVE',now()+interval '1 hour','SYNTHETIC_ONLY')",[policy,JSON.stringify(p.pathRules),p.credentialMode])
   }
   await owner.query("INSERT INTO profitia_ingestion.sources(source_id,effect_kind,data_class,payload_schema,quality_version,classification_version,projection_version,status,source_ref,expires_at) VALUES($1,'STORED_SQL_TRANSACTION','SHARED_KNOWLEDGE',$2,$3,$4,'source-receipt-v1','ACTIVE','SYNTHETIC_ONLY',now()+interval '1 hour')",Object.values(HISTORY_PERSIST_SOURCE))
   await owner.query("INSERT INTO profitia_ingestion.grants(grant_id,login_role,source_id,effect,status,source_ref,expires_at) VALUES($1,$2,$3,'ALLOW','ACTIVE','SYNTHETIC_ONLY',now()+interval '1 hour')",[randomUUID(),ROLE,HISTORY_PERSIST_SOURCE.id])
   await owner.query("INSERT INTO profitia_ingestion.budgets(policy_id,application_id,source_id,unit,quota_mode,status,source_ref) VALUES($1,'spendguru-market-history',$2,'SOURCE_TRANSACTION','UNMETERED','ACTIVE','SYNTHETIC_ONLY')",[randomUUID(),HISTORY_PERSIST_SOURCE.id])
   const owners=(await owner.query("SELECT jsonb_object_agg(c.relname,pg_get_userbyid(c.relowner)) owners FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relname IN('market_series','market_observations','market_hydration_state')")).rows[0].owners
   await owner.query("INSERT INTO profitia_market_history.installation VALUES(true,'1.0.0',$1,'isolated-history','isolated-history-branch',$2,$3,$4::jsonb,'SYNTHETIC_ONLY','dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd',now()+interval '1 hour')",[hash(writerSql),DATABASE,ROLE,JSON.stringify(owners)])
   await owner.query(`GRANT USAGE ON SCHEMA profitia_ingestion,profitia_external_call,profitia_external_native,profitia_market_history TO ${ROLE};GRANT EXECUTE ON FUNCTION profitia_ingestion.runtime_descriptor(),profitia_ingestion.current_state(text,text),profitia_ingestion.lock_ingestion(text,text,text),profitia_ingestion.scope_allows(text,text),profitia_ingestion.reserve(text,text,text,text,uuid),profitia_ingestion.complete(uuid,uuid),profitia_ingestion.receipt(text,text,text,text),profitia_ingestion.append_audit(jsonb),profitia_external_call.descriptor(text,text),profitia_external_call.apply_control(uuid,uuid,text),profitia_external_call.read_status(uuid,text,text),profitia_external_native.descriptor(text,text),profitia_external_native.permits_status(uuid,integer),profitia_market_history.runtime_descriptor(),profitia_market_history.apply_history(uuid,uuid,text),profitia_market_history.read_receipt(text,text),profitia_market_history.due_series(text,timestamptz,integer) TO ${ROLE}`)
  })
  await controlled('profitia_market_read_owner',async()=>{
   await owner.query(readSql);await owner.query("INSERT INTO profitia_market_read.installation VALUES(true,'1.0.0',$1,'isolated-history','isolated-history-branch',$2,$3,'SYNTHETIC_ONLY',now()+interval '1 hour')",[hash(readSql),DATABASE,READ_ROLE])
   await owner.query(`GRANT USAGE ON SCHEMA profitia_market_read TO ${READ_ROLE};GRANT SELECT ON ALL TABLES IN SCHEMA profitia_market_read TO ${READ_ROLE}`)
  })
  // Finder installs SQL035 in the shared Source database. Qualify the current
  // history writer against that exact extension without granting it renewal.
  await controlled('profitia_ingestion_owner',async()=>{
   await owner.query("SELECT set_config('profitia.install.source_continuity_digest',$1,true)",[hash(continuitySql)])
   await owner.query(continuitySql)
   await owner.query("SELECT set_config('profitia.install.market_history_coordination_digest',$1,true)",[hash(coordinationSql)])
   await owner.query(coordinationSql)
  })
  const runtimeUrl=new URL(u);runtimeUrl.username=ROLE;runtimeUrl.password='isolated_ci_only';runtimeUrl.searchParams.set('connection_limit','1')
  prisma=new PrismaClient({datasources:{db:{url:runtimeUrl.href}}});auditPrisma=new PrismaClient({datasources:{db:{url:runtimeUrl.href}}})
  const readUrl=new URL(runtimeUrl);readUrl.username=READ_ROLE;reader=new PrismaClient({datasources:{db:{url:readUrl.href}}})
  const readHistory=createStoredMarketHistoryReader(reader,{projectId:'isolated-history',branchId:'isolated-history-branch',databaseName:DATABASE,role:READ_ROLE,schemaDigest:hash(readSql)})
  process.env.MACROBOND_CLIENT_ID=credentials.clientId;process.env.MACROBOND_CLIENT_SECRET=credentials.clientSecret
  const {createMarketHistoryIngestion}=await import('../lib/market-data/history-ingestion.ts')
  const base={prisma,auditPrisma,readHistory,boundaryDigest:hash(writerSql),coordinationDigest:hash(coordinationSql),application:{appId:'spendguru-market-history',profileId:'PLATFORM_INTERNAL',environment:'development',deploymentId:'synthetic-history',configurationVersion:'history-v1',identityIssuer:'urn:profitia:database-service-runtime:v1',organisationId:null,operations:['knowledge.ingest'],features:['knowledge_ingestion']},binding:{applicationId:'spendguru-market-history',environment:'development',projectId:'isolated-history',branchId:'isolated-history-branch',databaseName:DATABASE,role:ROLE,schemaDigest:hash(sourceSql),unmeteredSchemaDigest:hash(unmeteredSql),deploymentId:'synthetic-history',configurationVersion:'history-v1'},external:{configurationVersion:'history-http-v1',schemaDigest:hash(externalSql),nativeSchemaDigest:hash(nativeSql)},credentials,syntheticOrigin:origin}
  const create=()=>createMarketHistoryIngestion(base),api=create()
  await t.test('Finder continuity extension leaves History Writer ordinary-role access and renewal separation intact',async()=>{
   const rights=await prisma.$queryRawUnsafe("SELECT has_function_privilege(current_user,'profitia_ingestion.maintain_source_technical_access(text)','EXECUTE') AS can_renew")
   assert.equal(rights[0].can_renew,false)
   assert.equal((await owner.query('SELECT schema_digest FROM profitia_source_continuity.installation')).rows[0].schema_digest,hash(continuitySql))
  })
  await t.test('owner-enrolled Writer extends both technical boundaries without granting raw SQL035 or resurrecting expiry',async()=>{
   const ownerBasis='owner-decision:sha256:'+'1'.repeat(64),transport=['sg2.market.history.token','sg2.market.history.api']
   const app='spendguru-market-history'
   const renew=()=>prisma.$queryRawUnsafe('SELECT profitia_market_history.maintain_technical_access($1,$2) AS r',hash(coordinationSql),hash(continuitySql))
   await controlled('profitia_ingestion_owner',async()=>{
    await owner.query(`GRANT EXECUTE ON FUNCTION profitia_market_history.maintain_technical_access(text,text) TO ${ROLE}`)
   })
   await assert.rejects(renew(),/enrollment required/)
   await controlled('profitia_ingestion_owner',async()=>{
    const [review]=(await owner.query(`SELECT b.version::text AS version,
     (SELECT jsonb_object_agg(v->>'id',v->'definition'->>'version') FROM
       jsonb_array_elements(profitia_ingestion.continuity_controls($1,$2,$3)) v) AS versions
     FROM profitia_ingestion.runtime_bindings b WHERE b.login_role=$1`,[ROLE,app,transport])).rows
    await owner.query('SELECT profitia_ingestion.activate_unmetered_sources($1,$2,$3,$4,$5::jsonb,$6::bigint)',[ROLE,app,transport,ownerBasis,JSON.stringify(review.versions),review.version])
    await owner.query(`UPDATE profitia_market_history.installation
     SET continuity_owner_basis=$1,persist_fingerprints=(SELECT jsonb_object_agg(v->>'id',v->'fingerprint')
     FROM jsonb_array_elements(profitia_ingestion.continuity_controls($2,$3,ARRAY['sg2.market.history.persist'])) v
     WHERE v->>'id' IN('source:sg2.market.history.persist','grant:sg2.market.history.persist','budget:sg2.market.history.persist'))`,
     [ownerBasis,ROLE,app])
   })
   const first=(await renew())[0].r
   assert.equal(first.status,'RENEWED')
   assert(Date.parse(first.installationExpiresAt)>Date.now()+86_400_000)
   const result=(await owner.query(`SELECT
    (SELECT expires_at FROM profitia_market_history.installation) AS writer_expiry,
    (SELECT expires_at FROM profitia_ingestion.sources WHERE source_id='sg2.market.history.persist') AS persist_expiry,
    (SELECT count(*)::int FROM profitia_source_continuity.events WHERE controls->>'kind'='MARKET_HISTORY_INSTALLATION_RENEWAL') AS events`)).rows[0]
   assert.equal(result.writer_expiry.getTime(),result.persist_expiry.getTime())
   assert.equal(result.events,1)
   const next=(await renew())[0].r
   assert.equal(next.status,'CURRENT')
   assert.equal(next.installationExpiresAt,first.installationExpiresAt)
   await controlled('profitia_ingestion_owner',()=>owner.query("UPDATE profitia_market_history.installation SET expires_at=now()-interval '1 minute'"))
   await assert.rejects(renew(),/Current exact writer installation required/)
   await controlled('profitia_ingestion_owner',()=>owner.query("UPDATE profitia_market_history.installation SET expires_at=$1",[first.installationExpiresAt]))
  })
  await t.test('generic licensed history crosses actual Source and restricted SQL into the existing canonical reader',async()=>{
   const r=await api.refresh('licensed_alpha','cycle-1');assert.equal(r.history.historical.length,3);assert.equal(r.history.historical[0].value,-37.63);assert.equal(r.receipt.changedObservationCount,3);assert.equal(r.receipt.latestObservationDate,'2026-10-30T00:00:00.000Z');assert.equal(hits,3)
   const replay=await create().refresh('licensed_alpha','cycle-1');assert.equal(replay.replayed,true);assert.equal(hits,3,'completed replay does not repeat provider effects')
   const again=await api.refresh('licensed_alpha','cycle-2');assert.equal(again.receipt.changedObservationCount,0);assert.equal(hits,6)
   assert.equal((await owner.query('SELECT count(*)::int n FROM profitia_market_history.ingestions')).rows[0].n,2)
  })
  await t.test('incremental revisions preserve previous values and never delete absent old dates',async()=>{
   points=[-36.5,null,73];const r=await api.refresh('licensed_alpha','cycle-3');assert.equal(r.receipt.changedObservationCount,2);assert.equal((await owner.query('SELECT count(*)::int n FROM profitia_market_history.revisions')).rows[0].n,5)
   assert.equal((await owner.query('SELECT previous_value::text FROM profitia_market_history.revisions WHERE previous_value IS NOT NULL ORDER BY observed_at LIMIT 1')).rows[0].previous_value,'-37.63000000')
   assert.equal((await owner.query('SELECT count(*)::int n FROM public.market_observations')).rows[0].n,3)
   const before=hits,old=await api.refresh('licensed_alpha','cycle-1')
   assert.equal(hits,before,'prior run cannot repeat provider effects')
   assert.equal(old.replayed,true);assert.equal(old.superseded,true)
   assert.notEqual(old.verifiedVersion,old.receipt.effectId)
   assert.equal(old.history.historical[0].value,-36.5)
  })
  await t.test('raw runtime cannot write canonical tables, forge an effect or alter provenance',async()=>{
   for(const sql of ['UPDATE public.market_observations SET value=0','DELETE FROM public.market_series','TRUNCATE profitia_market_history.revisions',"SELECT profitia_market_history.apply_history(null,null,'{}')",'CREATE TABLE public.bypass(id integer)'])await assert.rejects(prisma.$executeRawUnsafe(sql))
   const acl=await prisma.$queryRawUnsafe("SELECT has_table_privilege(current_user,'public.market_observations','INSERT,UPDATE') AS can_write");assert.equal(acl[0].can_write,false)
  })
  await t.test('truncated provider history is rejected before canonical writes',async()=>{
   mode='TRUNCATED';await assert.rejects(api.refresh('licensed_beta','bad-shape'));mode='NORMAL';assert.equal((await owner.query("SELECT count(*)::int n FROM public.market_series WHERE \"providerSeriesId\"='licensed_beta'")).rows[0].n,0)
  })
  await t.test('SQL persistence failure rolls back observations, revisions and receipts atomically',async()=>{
   const before=(await readHistory('licensed_alpha')).history.historical
   await owner.query('REVOKE INSERT ON public.market_observations FROM profitia_ingestion_owner')
   points=[1,2,3];await assert.rejects(api.refresh('licensed_alpha','failed-write'))
   await owner.query('GRANT INSERT ON public.market_observations TO profitia_ingestion_owner')
   assert.deepEqual((await readHistory('licensed_alpha')).history.historical,before)
   assert.equal((await owner.query("SELECT count(*)::int n FROM profitia_market_history.ingestions WHERE run_id='failed-write'")).rows[0].n,0)
  })
  await t.test('automatic due-list and successful follow-up use the same generic operation',async()=>{
   const due=await api.dueSeries('',new Date().toISOString(),200);assert.deepEqual(due,['licensed_alpha']);const r=await api.refresh('licensed_gamma','cycle-gamma');assert.equal(r.history.historical.length,3);assert(selected.includes('licensed_gamma'))
  })
  await t.test('UNMETERED is explicit and never removes source counters or byte/concurrency limits',async()=>{
   await controlled('profitia_ingestion_owner',()=>owner.query("UPDATE profitia_ingestion.budgets SET consumed_count=1000001 WHERE source_id='sg2.market.history.persist'"))
   const r=await api.refresh('licensed_gamma','unmetered-large-counter');assert.equal(r.receipt.status,'UNCHANGED')
   const b=(await owner.query("SELECT capacity,quota_mode,consumed_count FROM profitia_ingestion.budgets WHERE source_id='sg2.market.history.persist'")).rows[0];assert.equal(b.capacity,null);assert.equal(b.quota_mode,'UNMETERED');assert(Number(b.consumed_count)>1000001)
  })
  await t.test('revocation blocks receipt replay and no new upstream call or persistence occurs',async()=>{
   const before=hits;await controlled('profitia_ingestion_owner',()=>owner.query("UPDATE profitia_ingestion.grants SET status='REVOKED' WHERE source_id='sg2.market.history.persist'"));await assert.rejects(api.refresh('licensed_alpha','cycle-1'));assert.equal(hits,before)
   await controlled('profitia_ingestion_owner',()=>owner.query("UPDATE profitia_ingestion.grants SET status='ACTIVE' WHERE source_id='sg2.market.history.persist'"))
   hook=()=>controlled('profitia_ingestion_owner',()=>owner.query("UPDATE profitia_ingestion.grants SET status='REVOKED' WHERE source_id='sg2.market.history.api'"))
   await assert.rejects(api.refresh('licensed_alpha','revoked-in-flight'))
   assert.equal((await owner.query("SELECT count(*)::int n FROM profitia_market_history.ingestions WHERE run_id='revoked-in-flight'")).rows[0].n,0)
   await controlled('profitia_ingestion_owner',()=>owner.query("UPDATE profitia_ingestion.grants SET status='ACTIVE' WHERE source_id='sg2.market.history.api'"))
  })
  await t.test('uncertain upstream cannot be silently retried by reconstructing the same cycle',async()=>{
   mode='DISCONNECT';await assert.rejects(api.refresh('licensed_delta','uncertain-cycle'));const before=hits;mode='NORMAL';await assert.rejects(create().refresh('licensed_delta','uncertain-cycle'));assert.equal(hits,before)
  })
  await t.test('full histories larger than the original WTI sample are persisted and read back without truncation',async()=>{
   mode='LARGE';const r=await api.refresh('licensed_large','large-cycle');mode='NORMAL';assert.equal(r.history.historical.length,12000);assert.equal(r.receipt.changedObservationCount,12000)
  })
  await t.test('independent series progress during a held acquisition and identical cycles share the in-flight write',async()=>{
   const hold={id:'licensed_concurrent',entered:Promise.withResolvers(),release:Promise.withResolvers()}
   holdSeries=hold
   const pending=api.refresh(hold.id,'one')
   const duplicate=api.refresh(hold.id,'one')
   try{
    await Promise.race([hold.entered.promise,pending])
    const other=await api.refresh('licensed_other','two')
    assert.equal(other.history.providerSeries.providerSeriesId,'licensed_other')
   }finally{hold.release.resolve();holdSeries=null}
   const [original,repeated]=await Promise.all([pending,duplicate])
   assert.equal(original.receipt.effectId,repeated.receipt.effectId)
   assert.equal(selected.filter(id=>id===hold.id).length,2,'one metadata and one history request')
  })
  await t.test('a late older response cannot overwrite a newer acquisition from another writer',async()=>{
   const hold={id:'licensed_recency',entered:Promise.withResolvers(),release:Promise.withResolvers()}
   holdSeries=hold
   points=[20,null,21]
   const old=api.refresh(hold.id,'older-arrival')
   let current
   try{
    await Promise.race([hold.entered.promise,old])
    points=[40,null,41]
    current=await create().refresh(hold.id,'newer-arrival')
   }finally{hold.release.resolve();holdSeries=null}
   const stale=await old
   assert.equal(stale.receipt.status,'SUPERSEDED')
   assert.equal(stale.receipt.changedObservationCount,0)
   assert.equal(stale.verifiedVersion,current.receipt.effectId)
   assert.deepEqual(stale.history.historical.map(p=>p.value),[40,null,41])
   assert.deepEqual((await readHistory(hold.id)).history.historical.map(p=>p.value),[40,null,41])
  })
  await t.test('a newer commit during readback preserves the first receipt and returns a verified newer version',async()=>{
   const started=Promise.withResolvers(),release=Promise.withResolvers()
   let first=true
   const writer=createMarketHistoryIngestion({...base,async readHistory(id){
    const value=await readHistory(id)
    if(first){first=false;started.resolve();await release.promise}
    return value
   }})
   points=[12,null,13]
   const previous=writer.refresh('licensed_readback','first-readback')
   let current
   try{
    await Promise.race([started.promise,previous])
    points=[25,null,26]
    current=await create().refresh('licensed_readback','next-readback')
   }finally{release.resolve()}
   const result=await previous
   assert.notEqual(result.receipt.effectId,current.receipt.effectId)
   assert.equal(result.verifiedVersion,current.receipt.effectId)
   assert.equal(result.superseded,true)
   assert.deepEqual(result.history.historical.map(p=>p.value),[25,null,26])
  })
  await t.test('Source audit/control contain no provider credentials or raw financial payload',async()=>{
   const data=(await owner.query("SELECT jsonb_build_object('events',(SELECT jsonb_agg(event) FROM profitia_ingestion.security_events),'calls',(SELECT jsonb_agg(to_jsonb(c)) FROM profitia_external_call.calls c))::text AS data")).rows[0].data
   for(const secret of [credentials.clientSecret,'fixture-token','PRIVATE_LICENSED_MARKET_SERIES'])assert(!data.includes(secret))
   assert.equal((await owner.query("SELECT count(*)::int n FROM profitia_ingestion.security_events WHERE phase='OUTCOME'")).rows[0].n>0,true)
  })
  await t.test('cold acquisition and a held warm refresh project one confirmed Writer revision', async () => {
   const { getBenchmarkPreview, projectBenchmarkHistorySnapshot } = await import('../lib/benchmark/service.ts')
   const seriesId = 'licensed_finder_projection'
   const range = '1M'
   providerDates = ['2026-08-31', '2026-09-15', '2026-10-30']
   points = [80, 100, 120]

   const callsBeforeOpen = hits
   await assert.rejects(getBenchmarkPreview(seriesId, range, readHistory), { code: 'STORED_HISTORY_NOT_AVAILABLE' })
   assert.equal(hits, callsBeforeOpen, 'cold stored preview does not acquire provider history')

   const acquired = await api.refresh(seriesId, 'finder-cold-open')
   assert.equal(hits - callsBeforeOpen, 3)
   assert.equal(acquired.verifiedVersion, acquired.receipt.effectId)
   assert.equal(acquired.receipt.storedObservationCount, 3)
   const first = projectBenchmarkHistorySnapshot(acquired.history, range)
   assert.deepEqual(first.analytics.historical.map(point => point.value), [120])
   assert.equal(first.preview.latestValue, 120)
   assert.equal(first.preview.changeMetrics['1M'], 20)
   assert.deepEqual(await getBenchmarkPreview(seriesId, range, readHistory), first.preview)

   providerDates = [...providerDates, '2026-11-10']
   points = [80, 125, 120, 160]
   const held = { id: seriesId, entered: Promise.withResolvers(), release: Promise.withResolvers() }
   holdSeries = held
   const callsBeforeReopen = hits
   const refresh = api.refresh(seriesId, 'finder-warm-reopen')
   try {
    await Promise.race([held.entered.promise, refresh])
    const warm = await getBenchmarkPreview(seriesId, range, readHistory)
    assert.deepEqual(warm, first.preview, 'confirmed history remains readable during provider acquisition')
    assert.equal(hits - callsBeforeReopen, 3)
   } finally {
    held.release.resolve()
   }

   const refreshed = await refresh
   assert.notEqual(refreshed.verifiedVersion, acquired.verifiedVersion)
   assert.equal(refreshed.verifiedVersion, refreshed.receipt.effectId)
   assert.equal(refreshed.receipt.storedObservationCount, 4)
   assert.equal(refreshed.receipt.changedObservationCount, 2)
   const next = projectBenchmarkHistorySnapshot(refreshed.history, range)
   assert.deepEqual(next.analytics.historical.map(point => point.value), [120, 160])
   assert.deepEqual(next.preview.historical, next.analytics.historical)
   assert.equal(next.preview.latestValue, next.analytics.latestValue)
   assert.equal(next.preview.latestValue, 160)
   assert(Math.abs(next.preview.changeMetrics['1M'] - 28) < 1e-10)
   assert.deepEqual(await getBenchmarkPreview(seriesId, range, readHistory), next.preview)
  })
 }finally{
  await Promise.allSettled([prisma?.$disconnect(),auditPrisma?.$disconnect(),reader?.$disconnect()]);if(server)await new Promise(resolve=>server.close(resolve));if(owner)await owner.end();if(created)await root.query(`DROP DATABASE ${DATABASE} WITH(FORCE)`);await root.end()
 }
})

test('reviewed installer is transactional, preserves old metered policies and replays without rewriting history',async()=>{
 const {execFileSync}=await import('node:child_process')
 const rootUrl=assertIsolatedTestConnection(process.env.SG2_OPERATION_TEST_OWNER_URL,'sg2_operation_test','architecture_test_owner'),root=new Client({connectionString:rootUrl});await root.connect()
 const database='sg2_history_install_'+randomUUID().replaceAll('-',''),u=new URL(rootUrl);u.pathname='/'+database
 const migrationRole='sg2_market_history_development_migrator',runtimeRole='sg2_market_history_development_runtime'
 let owner,created=false
 try{
  await root.query(`CREATE DATABASE ${database}`);created=true;owner=new Client({connectionString:u.href});await owner.connect()
  await root.query('BEGIN;SELECT pg_advisory_xact_lock(170001,20261017)')
  try{
   if(!(await root.query("SELECT 1 FROM pg_roles WHERE rolname='profitia_ingestion_owner'")).rowCount)await root.query('CREATE ROLE profitia_ingestion_owner NOLOGIN NOINHERIT NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE')
   assert.equal((await root.query('SELECT 1 FROM pg_roles WHERE rolname=$1',[migrationRole])).rowCount,0,'Dedicated test migrator must not preexist')
   await root.query(`CREATE ROLE ${migrationRole} LOGIN NOINHERIT CREATEROLE PASSWORD 'isolated_ci_only';GRANT profitia_ingestion_owner TO ${migrationRole}`);await root.query('COMMIT')
  }catch(e){await root.query('ROLLBACK');throw e}
  await owner.query(`GRANT CREATE ON DATABASE ${database} TO profitia_ingestion_owner;GRANT CREATE ON DATABASE ${database} TO ${migrationRole} WITH GRANT OPTION;
   CREATE TABLE public.market_series(id text PRIMARY KEY,"providerCode" text NOT NULL,"providerSeriesId" text NOT NULL,"providerSeriesKey" text,"displayName" text NOT NULL,frequency text,currency text,unit text,"sourceLabel" text,"createdAt" timestamptz NOT NULL,"updatedAt" timestamptz NOT NULL,UNIQUE("providerCode","providerSeriesId"));
   CREATE TABLE public.market_observations(id text PRIMARY KEY,"seriesId" text NOT NULL REFERENCES public.market_series(id),"observedAt" timestamptz NOT NULL,value numeric(24,8),"createdAt" timestamptz NOT NULL,"updatedAt" timestamptz NOT NULL,UNIQUE("seriesId","observedAt"));
   CREATE TABLE public.market_hydration_state(id text PRIMARY KEY,"seriesId" text UNIQUE NOT NULL REFERENCES public.market_series(id),"lastProviderFetchAt" timestamptz,"earliestStoredObservationAt" timestamptz,"latestStoredObservationAt" timestamptz,"lastHydrationStatus" text,"lastHydrationMessage" text,"lastHydratedObservationCount" integer,"createdAt" timestamptz NOT NULL,"updatedAt" timestamptz NOT NULL);
   GRANT SELECT,INSERT,UPDATE ON public.market_series,public.market_observations,public.market_hydration_state TO profitia_ingestion_owner;`)
  await owner.query('BEGIN;SET LOCAL ROLE profitia_ingestion_owner')
  await owner.query(sourceSql);await owner.query("INSERT INTO profitia_ingestion.installation(schema_version,schema_digest,environment,project_id,branch_id,database_name) VALUES('1.0.0',$1,'development','installer-test','installer-test-branch',$2)",[hash(sourceSql),database])
  await owner.query(externalSql);await owner.query("INSERT INTO profitia_external_call.installation VALUES(true,'1.0.0',$1,$2,'development','installer-test','installer-test-branch',$3)",[hash(externalSql),hash(sourceSql),database])
  await owner.query(nativeSql);await owner.query("INSERT INTO profitia_external_native.installation VALUES(true,'1.0.0',$1,'SYNTHETIC_ONLY')",[hash(nativeSql)])
  await owner.query("INSERT INTO profitia_ingestion.runtime_bindings(login_role,binding_id,service_id,application_id,profile_id,deployment_id,configuration_version,status,source_ref,expires_at) VALUES('existing_fixture',gen_random_uuid(),gen_random_uuid(),'existing-app','PLATFORM_INTERNAL','unchanged','existing-v1','ACTIVE','SYNTHETIC_ONLY',now()+interval '1 hour')")
  await owner.query("INSERT INTO profitia_ingestion.sources VALUES('existing.source','STORED_SQL_TRANSACTION','SHARED_KNOWLEDGE','existing-v1','quality-v1','classification-v1','receipt-v1','ACTIVE',1,'SYNTHETIC_ONLY',now()+interval '1 hour')")
  await owner.query("INSERT INTO profitia_ingestion.budgets(policy_id,application_id,source_id,unit,capacity,consumed_count,window_start,window_end,expires_at,status,source_ref) VALUES(gen_random_uuid(),'existing-app','existing.source','SOURCE_TRANSACTION',7,5,now()-interval '1 hour',now()+interval '1 hour',now()+interval '1 hour','ACTIVE','SYNTHETIC_ONLY')")
  await owner.query('COMMIT')
  await owner.query(`REVOKE CREATE ON DATABASE ${database} FROM profitia_ingestion_owner`)
  const m=new URL(u);m.username=migrationRole;m.password='isolated_ci_only'
  const path=new URL('../prisma-market-data/private-write/003-market-history-install.sql',import.meta.url)
  const variables={project_id:'installer-test',branch_id:'installer-test-branch',database_name:database,source_sha:'a'.repeat(40),boundary_digest:hash(writerSql),unmetered_digest:hash(unmeteredSql),source_digest:hash(sourceSql),external_digest:hash(externalSql),native_digest:hash(nativeSql),approval_digest:'d'.repeat(64),valid_until:new Date(Date.now()+365*86400000).toISOString()}
  const args=['--no-psqlrc','--single-transaction','--dbname',m.href,...Object.entries(variables).flatMap(([k,v])=>['--set',k+'='+v]),'--file',fileURLToPath(path)]
  await owner.query("BEGIN;SET LOCAL ROLE profitia_ingestion_owner;INSERT INTO profitia_ingestion.sources VALUES('sg2.market.history.persist','STORED_SQL_TRANSACTION','SHARED_KNOWLEDGE','collision-v1','quality-v1','classification-v1','receipt-v1','ACTIVE',1,'SYNTHETIC_ONLY',now()+interval '1 hour');COMMIT")
  assert.throws(()=>execFileSync('psql',args,{stdio:['ignore','pipe','pipe'],maxBuffer:4e6}),'late Source-ID collision must roll back all DDL and role creation')
  assert.equal((await owner.query("SELECT to_regnamespace('profitia_market_history') AS n")).rows[0].n,null)
  assert.equal((await owner.query("SELECT has_database_privilege('profitia_ingestion_owner',current_database(),'CREATE') AS v")).rows[0].v,false)
  assert.equal((await owner.query('SELECT count(*)::integer n FROM pg_roles WHERE rolname=$1',[runtimeRole])).rows[0].n,0)
  assert.equal((await owner.query("SELECT count(*)::integer n FROM pg_attribute a JOIN pg_class c ON c.oid=a.attrelid JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='profitia_ingestion' AND c.relname='budgets' AND a.attname='quota_mode' AND NOT a.attisdropped")).rows[0].n,0)
  assert.equal((await owner.query("SELECT status FROM profitia_ingestion.runtime_bindings WHERE login_role='existing_fixture'")).rows[0].status,'ACTIVE')
  await owner.query("BEGIN;SET LOCAL ROLE profitia_ingestion_owner;DELETE FROM profitia_ingestion.sources WHERE source_id='sg2.market.history.persist';COMMIT")
  execFileSync('psql',args,{stdio:['ignore','pipe','pipe'],maxBuffer:4e6})
  assert.deepEqual((await owner.query("SELECT capacity,consumed_count::integer,quota_mode FROM profitia_ingestion.budgets WHERE source_id='existing.source'")).rows[0],{capacity:7,consumed_count:5,quota_mode:'METERED'})
  assert.equal((await owner.query("SELECT status FROM profitia_ingestion.runtime_bindings WHERE login_role='existing_fixture'")).rows[0].status,'ACTIVE')
  assert.equal((await owner.query('SELECT count(*)::integer n FROM profitia_ingestion.budgets WHERE quota_mode=\'UNMETERED\'')).rows[0].n,3)
  assert.equal((await owner.query("SELECT has_database_privilege('profitia_ingestion_owner',current_database(),'CREATE') AS v")).rows[0].v,false,'temporary schema privilege removed')
  const roles=(await owner.query('SELECT rolsuper,rolbypassrls,rolinherit,rolcreatedb,rolcreaterole,rolreplication,rolconnlimit FROM pg_roles WHERE rolname=$1',[runtimeRole])).rows[0]
  assert.deepEqual(roles,{rolsuper:false,rolbypassrls:false,rolinherit:false,rolcreatedb:false,rolcreaterole:false,rolreplication:false,rolconnlimit:2})
  assert.equal((await owner.query("SELECT has_table_privilege($1,'public.market_observations','SELECT,INSERT,UPDATE,DELETE') AS any_table_access",[runtimeRole])).rows[0].any_table_access,false)
  const before=(await owner.query('SELECT revision::text FROM profitia_ingestion.installation')).rows[0].revision
  execFileSync('psql',args,{stdio:['ignore','pipe','pipe'],maxBuffer:4e6});assert.equal((await owner.query('SELECT revision::text FROM profitia_ingestion.installation')).rows[0].revision,before,'exact replay cannot change policy version or counters')
  const wrong=args.map(x=>x.startsWith('approval_digest=')?'approval_digest='+ 'e'.repeat(64):x);assert.throws(()=>execFileSync('psql',wrong,{stdio:['ignore','pipe','pipe']}))
  assert.equal((await owner.query('SELECT count(*)::integer n FROM public.market_observations')).rows[0].n,0,'installation never hydrates business data')
 }finally{
  if(owner)await owner.end();if(created)await root.query(`DROP DATABASE ${database} WITH(FORCE)`)
  await root.query(`DROP ROLE IF EXISTS ${runtimeRole};DROP ROLE IF EXISTS ${migrationRole}`);await root.end()
 }
})
