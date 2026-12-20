import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createHash,randomUUID} from 'node:crypto'
import {createRequire} from 'node:module'
import test from 'node:test'
import {assertIsolatedTestConnection} from '../../../apps/architecture-lab/src/operation-postgres-fixture.mjs'
import {createPrivateOperationHost} from '../src/private-operation-host.mjs'
import {OPERATION_CONTRACT,isOperationDenied,createOperationExecutor} from '../src/operation-context.mjs'
import {requestOperationPolicy} from '../src/request-operations.mjs'
const {Client}=createRequire(new URL('../../../apps/architecture-lab/package.json',import.meta.url))('pg')
const source=n=>fs.readFileSync(new URL('../migrations/access/'+n,import.meta.url),'utf8'),hash=s=>createHash('sha256').update(s).digest('hex')
const files=['001-internal-access.sql','002-module-scope.sql','003-module-audit.sql','005-service-read.sql','006-request-reservation.sql','007-delegated-jobs.sql','010-external-request-admission.sql','011-request-continuation.sql','013-supplier-delegation.sql','014-delegated-private-phases.sql','015-delegated-private-inspection.sql','016-delegated-native-work.sql','017-additional-request-operations.sql','019-supplier-location-operations.sql','020-supplier-location-admission.sql']
const tables=['profitia_access.installation','profitia_modules.installation','profitia_modules.audit_installation','profitia_services.installation','profitia_requests.installation','profitia_jobs.installation','profitia_requests.external_installation','profitia_request_phases.installation','profitia_supplier_jobs.installation','profitia_delegated_phases.installation','profitia_request_inspection.installation','profitia_request_work.installation','profitia_requests.operation_installation','profitia_requests.location_installation','profitia_requests.location_admission_installation']
const ROLE='benchmark_quota_foreground_fixture',FORECAST_ROLE='forecast_quota_foreground_fixture',DB='benchmark_quota_'+randomUUID().replaceAll('-',''),A=randomUUID(),B=randomUUID(),U=randomUUID(),V=randomUUID(),ISSUER='https://identity.fixture.test'
const extension=source('034-unmetered-benchmark-requests.sql'),Q=hash(extension)
const forecastExtension=source('038-unmetered-forecast-requests.sql'),FQ=hash(forecastExtension),future=()=>new Date(Date.now()+3600000).toISOString()

test('SQL034 keeps actual request history and current E1 authority with explicit unmetered benchmark requests',{skip:!process.env.OPERATION_FIXTURE_OWNER_URL},async t=>{
 const rootUrl=assertIsolatedTestConnection(process.env.OPERATION_FIXTURE_OWNER_URL,'sg2_operation_test','architecture_test_owner'),root=new Client({connectionString:rootUrl})
 await root.connect();let owner,audit,forecastAudit
 const url=new URL(rootUrl);url.pathname='/'+DB
 try{
  await root.query(`CREATE DATABASE ${DB}`)
  await root.query('BEGIN;SELECT pg_advisory_xact_lock(170001,20261017)')
  try{for(const[name,login]of[['profitia_access_owner',false],[ROLE,true],[FORECAST_ROLE,true]]){
   if(!(await root.query('SELECT 1 FROM pg_roles WHERE rolname=$1',[name])).rowCount)await root.query(`CREATE ROLE ${name} ${login?"LOGIN PASSWORD 'isolated_ci_only'":'NOLOGIN'} NOINHERIT NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE`)
  }await root.query('COMMIT')}catch(e){await root.query('ROLLBACK');throw e}
  owner=new Client({connectionString:url.toString()});await owner.connect();await owner.query(`CREATE EXTENSION pgcrypto;GRANT CREATE ON DATABASE ${DB} TO profitia_access_owner`)
  const controlled=async fn=>{await owner.query('BEGIN;SET LOCAL ROLE profitia_access_owner');try{const r=await fn();await owner.query('COMMIT');return r}catch(e){await owner.query('ROLLBACK');throw e}}
  await controlled(async()=>{for(let i=0;i<files.length;i++){
   const sql=source(files[i]);await owner.query(sql)
   if(i===0)await owner.query("INSERT INTO profitia_access.installation(schema_version,schema_digest,environment,project_id,branch_id,database_name) VALUES('1.0.0',$1,'development','isolated-quota-project','isolated-quota-branch',$2)",[hash(sql),DB])
   else if(i===1)await owner.query("INSERT INTO profitia_modules.installation(schema_version,schema_digest) VALUES('1.0.0',$1)",[hash(sql)])
   else await owner.query(`INSERT INTO ${tables[i]} VALUES(true,'1.0.0',$1,'SYNTHETIC_NOT_RELEASE')`,[hash(sql)])
  }})
  await controlled(async()=>{const old=source('027-unmetered-supplier-requests.sql');await owner.query("SELECT set_config('profitia.install.request_quota_digest',$1,true)",[hash(old)]);await owner.query(old)})
  const install=async()=>{await owner.query("SELECT set_config('profitia.install.benchmark_quota_digest',$1,true)",[Q]);await owner.query(extension)}
  await t.test('wrong installer and interrupted installation preserve the old schema',async()=>{
   await assert.rejects(owner.query(extension),e=>e.code==='42501')
   await assert.rejects(controlled(async()=>{await install();throw Error('Interrupted installation')}))
   assert.equal((await owner.query("SELECT to_regclass('profitia_requests.benchmark_quota_installation') v")).rows[0].v,null)
  })
  await controlled(install)
  // SQL037 and SQL038 have distinct migration identities on the same access
  // installation. Use the actual accepted Finder SQL, not a mock projection.
  const finderExtension=source('037-benchmark-execution-projection.sql')
  await owner.query('CREATE SCHEMA profitia_benchmark_execution AUTHORIZATION profitia_access_owner')
  await controlled(async()=>{
    await owner.query("SELECT set_config('profitia.install.benchmark_execution_digest',$1,true)",[hash(finderExtension)])
    await owner.query(finderExtension)
  })
  const finderSnapshot=async()=>{
    const installation=(await owner.query('SELECT to_jsonb(i) AS value FROM profitia_benchmark_execution.installation i')).rows[0].value
    const functions=(await owner.query("SELECT p.proname,pg_get_functiondef(p.oid) AS definition FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='profitia_benchmark_execution' ORDER BY p.proname")).rows
    const policy=(await owner.query('SELECT count(*)::int AS n FROM profitia_benchmark_execution.policy')).rows[0].n
    return {installation,functions,policy}
  }
  const finderBefore=await finderSnapshot()
  assert.equal(finderBefore.installation.schema_digest,hash(finderExtension))
  assert.equal(finderBefore.policy,0)
  await t.test('the installation seeds no user grants or policies and its records are forced-RLS immutable',async()=>{
   assert.equal((await owner.query('SELECT count(*)::int n FROM profitia_access.permission_grants')).rows[0].n,0)
   assert.equal((await owner.query('SELECT count(*)::int n FROM profitia_requests.policies')).rows[0].n,0)
   assert.deepEqual((await owner.query("SELECT relrowsecurity,relforcerowsecurity FROM pg_class WHERE oid='profitia_requests.benchmark_quota_installation'::regclass")).rows[0],{relrowsecurity:true,relforcerowsecurity:true})
   await assert.rejects(controlled(()=>owner.query("UPDATE profitia_requests.benchmark_quota_installation SET source_ref='forged'")),e=>e.code==='42501')
  })
  const policies={}
  await controlled(async()=>{
   await owner.query("INSERT INTO profitia_access.applications(application_id,status) VALUES('consumer','ACTIVE')")
   await owner.query("INSERT INTO profitia_access.runtime_bindings(login_role,application_id,status) VALUES($1,'consumer','ACTIVE')",[ROLE])
   await owner.query("INSERT INTO profitia_access.accounts(user_id,status) VALUES($1,'ACTIVE')",[U])
   await owner.query("INSERT INTO profitia_access.external_identities(binding_id,issuer,subject,user_id,status,source_ref,expires_at) VALUES($1,$2,'fixture-user',$3,'ACTIVE','SYNTHETIC',$4)",[randomUUID(),ISSUER,U,future()])
   for(const org of[A,B]){
    await owner.query("INSERT INTO profitia_access.organisations(organisation_id,status) VALUES($1,'ACTIVE')",[org])
    await owner.query("INSERT INTO profitia_access.memberships(organisation_id,user_id,status,source_ref,expires_at) VALUES($1,$2,'ACTIVE','SYNTHETIC',$3)",[org,U,future()])
    await owner.query("INSERT INTO profitia_access.product_grants(application_id,organisation_id,product,features,status,source,source_ref,expires_at) VALUES('consumer',$1,'SPENDGURU',ARRAY['benchmark'],'ACTIVE','EXPLICIT_OFFER','SYNTHETIC',$2)",[org,future()])
    for(const operation of['benchmark.discovery.request']){
     await owner.query("INSERT INTO profitia_access.permission_grants(grant_id,application_id,organisation_id,user_id,effect,operation,feature) VALUES($1,'consumer',$2,$3,'ALLOW',$4,'benchmark')",[randomUUID(),org,U,operation])
     const id=randomUUID();policies[org+operation]=id
     await owner.query("INSERT INTO profitia_requests.policies(policy_id,application_id,organisation_id,operation,status,source_ref,window_start,window_end,expires_at,capacity) VALUES($1,'consumer',$2,$3,'ACTIVE','METERED_FIXTURE',now()-interval '1 hour',now()+interval '1 hour',now()+interval '1 hour',1)",[id,org,operation])
    }
   }
   await owner.query("INSERT INTO profitia_modules.application_bindings(application_id,module_id,binding_id,status,source_ref,expires_at) VALUES('consumer','benchmark',$1,'ACTIVE','SYNTHETIC',$2)",[randomUUID(),future()])
   await owner.query(`GRANT USAGE ON SCHEMA profitia_access,profitia_modules,profitia_requests TO ${ROLE};GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA profitia_access,profitia_modules,profitia_requests TO ${ROLE}`)
  })
  await controlled(async()=>{
   await owner.query("INSERT INTO profitia_access.accounts(user_id,status) VALUES($1,'ACTIVE')",[V]);
   await owner.query("INSERT INTO profitia_access.external_identities(binding_id,issuer,subject,user_id,status,source_ref,expires_at) VALUES($1,$2,'fixture-user-v',$3,'ACTIVE','SYNTHETIC',$4)",[randomUUID(),ISSUER,V,future()]);
   for(const org of[A,B]){await owner.query("INSERT INTO profitia_access.memberships(organisation_id,user_id,status,source_ref,expires_at) VALUES($1,$2,'ACTIVE','SYNTHETIC',$3)",[org,V,future()]);await owner.query("INSERT INTO profitia_access.permission_grants(grant_id,application_id,organisation_id,user_id,effect,operation,feature) VALUES($1,'consumer',$2,$3,'ALLOW','benchmark.discovery.request','benchmark')",[randomUUID(),org,V]);}
  })
  const connect=async(role=ROLE)=>{const u=new URL(url);u.username=role;u.password='isolated_ci_only';const c=new Client({connectionString:u.toString()});await c.connect();return c}
  audit=await connect()
  const count=async id=>(await owner.query('SELECT accepted_count::text n,quota_mode,version::text version FROM profitia_requests.policies WHERE policy_id=$1',[id])).rows[0]
  const fixture=(operation,opts={})=>{
   let actions=0
   const target=requestOperationPolicy(operation)
   const forecast=operation==='forecast.request'
   const appId=forecast?'spendguru':'consumer',role=forecast?FORECAST_ROLE:ROLE
   const application={appId,profileId:'SPENDGURU_SAAS',deploymentId:opts.deploymentId??'isolated-quota',configurationVersion:opts.configurationVersion??'1',environment:'development',identityIssuer:ISSUER,organisationId:null,operations:[operation],features:[target.feature]}
   const host=createPrivateOperationHost({application,binding:{applicationId:appId,environment:'development',projectId:'isolated-quota-project',branchId:'isolated-quota-branch',databaseName:DB,role,schemaDigest:hash(source(files[0]))},module:{id:'benchmark',schemaDigest:hash(source(files[1])),auditSchemaDigest:hash(source(files[2]))},requestLedger:{schemaDigest:hash(source('006-request-reservation.sql')),...(target.external?{externalSchemaDigest:hash(source('010-external-request-admission.sql'))}:{}),...(target.additional?{operationSchemaDigest:hash(source('017-additional-request-operations.sql'))}:{}),...(opts.legacy?{}:forecast?{forecastQuotaSchemaDigest:opts.digest??FQ}:{benchmarkQuotaSchemaDigest:opts.digest??Q})},independentQuery:forecast?forecastAudit.query.bind(forecastAudit):audit.query.bind(audit),transact:async fn=>{const c=await connect(role);try{await c.query('BEGIN');const r=await fn({query:c.query.bind(c),transaction:c});await c.query('COMMIT');return r}catch(e){await c.query('ROLLBACK');throw e}finally{await c.end()}},
    createAuthenticator:({resolveBinding})=>async()=>{const b=await resolveBinding({environment:'development',issuer:ISSUER,subject:opts.subject??'fixture-user'});return b?{kind:'HUMAN',actorId:b.userId,userId:b.userId,proofRef:'VERIFIED_SYNTHETIC',issuer:ISSUER,audience:appId,environment:'development',expiresAt:b.expiresAt}:null},readResources:async({actor,request})=>({resource:{id:request.resourceId,type:target.resourceType,dataClass:'OPERATION_AUDIT',environment:'development',ownerOrganisationId:request.organisationId,ownerUserId:actor.userId,version:'creation-intent-1',projectionVersion:'request-accepted-v1'}}),projectOutput:v=>v})
   const execute=(key='quota_request_'+randomUUID(),org=A,payload={mode:'fixture'})=>host.execute({contractId:OPERATION_CONTRACT.id,contractVersion:OPERATION_CONTRACT.version,operation,organisationId:org,resourceId:'quota-fixture-request',idempotencyKey:key,payload,request:{}},async context=>{actions++;if(opts.fail)throw Error('Interrupted business action');return{requestId:context.requestReservation.requestId,status:'ACCEPTED'}})
   return{execute,get actions(){return actions}}
  }
  const denied=code=>e=>isOperationDenied(e)&&e.reasonCode===code
  for(const operation of['benchmark.discovery.request'])await t.test(operation,async st=>{
   const id=policies[A+operation],f=fixture(operation)
   await st.test('fixed package policy still enforces its finite capacity',async()=>{const legacy=fixture(operation,{legacy:true});await legacy.execute();await assert.rejects(legacy.execute(),denied('LIMIT_EXCEEDED'));await assert.rejects(f.execute(),denied('LIMIT_POLICY_UNAVAILABLE'));assert.equal((await count(id)).n,'1')})
   const before=(await owner.query('SELECT to_jsonb(p) p FROM profitia_requests.policies p WHERE policy_id=$1',[id])).rows[0].p
   await controlled(()=>owner.query("UPDATE profitia_requests.policies SET quota_mode='UNMETERED',version=version+1,source_ref='OWNER_UNMETERED_FIXTURE' WHERE policy_id=$1",[id]))
   await st.test('mode transition preserves all accounting/history and records its revision',async()=>{
    const after=(await owner.query('SELECT to_jsonb(p) p FROM profitia_requests.policies p WHERE policy_id=$1',[id])).rows[0].p
    for(const k of Object.keys(before))if(!['quota_mode','version','source_ref'].includes(k))assert.deepEqual(after[k],before[k],k)
    assert.equal((await owner.query('SELECT accepted_count::text n FROM profitia_requests.quota_mode_events WHERE policy_id=$1',[id])).rows[0].n,'1')
   })
   await st.test('new requests exceed the old cap while same-key concurrency accounts exactly once',async()=>{
    await f.execute();const key='same_key_'+randomUUID();const[a,b]=await Promise.all([f.execute(key),f.execute(key)]);assert.equal(a.value.requestId,b.value.requestId);assert.equal((await count(id)).n,'3')
    await assert.rejects(f.execute(key,A,{different:'payload'}),denied('IDEMPOTENCY_CONFLICT'));assert.equal((await count(id)).n,'3')
   })
   await st.test('failed business action rolls back its intent and count',async()=>{const f2=fixture(operation,{fail:true});await assert.rejects(f2.execute());assert.equal((await count(id)).n,'3')})
   await st.test('old SDK and wrong accepted schema fail closed',async()=>{await assert.rejects(fixture(operation,{legacy:true}).execute(),denied('LIMIT_POLICY_UNAVAILABLE'));await assert.rejects(fixture(operation,{digest:'f'.repeat(64)}).execute());assert.equal((await count(id)).n,'3')})
   await st.test('an authorised second organisation has its own metered quota and cannot borrow unlimited',async()=>{const legacy=fixture(operation,{legacy:true});await legacy.execute(undefined,B);await assert.rejects(legacy.execute(undefined,B),denied('LIMIT_EXCEEDED'));await assert.rejects(f.execute(undefined,B),denied('LIMIT_POLICY_UNAVAILABLE'));assert.equal((await count(id)).n,'3')})
   await st.test('revoked membership still prevents a request',async()=>{
    await controlled(()=>owner.query("UPDATE profitia_access.memberships SET status='SUSPENDED' WHERE organisation_id=$1 AND user_id=$2",[A,U]))
    await assert.rejects(f.execute(),isOperationDenied);assert.equal((await count(id)).n,'3')
    await controlled(()=>owner.query("UPDATE profitia_access.memberships SET status='ACTIVE' WHERE organisation_id=$1 AND user_id=$2",[A,U]))
   })
  })
  await t.test('two current users and organisations retain access without sharing private receipts',async()=>{
   await controlled(()=>owner.query("UPDATE profitia_requests.policies SET quota_mode='UNMETERED',version=version+1,source_ref='OWNER_UNMETERED_FIXTURE' WHERE policy_id=$1",[policies[B+'benchmark.discovery.request']]));
   const u=await fixture('benchmark.discovery.request').execute('shared_key_'+ 'a'.repeat(24),A),v=await fixture('benchmark.discovery.request',{subject:'fixture-user-v'}).execute('shared_key_'+ 'a'.repeat(24),B);assert.notEqual(u.value.requestId,v.value.requestId);
   await assert.rejects(fixture('benchmark.discovery.request',{subject:'unknown-user'}).execute(),isOperationDenied);
   const rows=(await owner.query('SELECT request_id,organisation_id,user_id FROM profitia_requests.intents WHERE request_id=ANY($1::uuid[])',[[u.value.requestId,v.value.requestId]])).rows;assert.equal(rows.length,2);assert.ok(rows.some(r=>r.organisation_id===A&&r.user_id===U));assert.ok(rows.some(r=>r.organisation_id===B&&r.user_id===V));
  })
  await t.test('a newly entitled organisation receives the same owner UNMETERED default without a search pool',async()=>{
   const org=randomUUID();await controlled(async()=>{
    const versions=(await owner.query("SELECT jsonb_object_agg(policy_id::text,version::text) value FROM profitia_requests.policies WHERE application_id='consumer' AND operation='benchmark.discovery.request' AND status='ACTIVE'")).rows[0].value;
    await owner.query('SELECT profitia_requests.activate_benchmark_unmetered($1,$2,$3)',['consumer','owner-decision:sha256:'+'b'.repeat(64),versions]);
    await owner.query("INSERT INTO profitia_access.organisations VALUES($1,'ACTIVE')",[org]);
    await owner.query("INSERT INTO profitia_access.memberships(organisation_id,user_id,status,source_ref,expires_at) VALUES($1,$2,'ACTIVE','SYNTHETIC',$3)",[org,V,future()]);
    await owner.query("INSERT INTO profitia_access.product_grants(application_id,organisation_id,product,features,status,source,source_ref,expires_at) VALUES('consumer',$1,'SPENDGURU',ARRAY['benchmark'],'ACTIVE','EXPLICIT_OFFER','SYNTHETIC',$2)",[org,future()]);
    await owner.query("INSERT INTO profitia_access.permission_grants(grant_id,application_id,organisation_id,user_id,effect,operation,feature) VALUES($1,'consumer',$2,$3,'ALLOW','benchmark.discovery.request','benchmark')",[randomUUID(),org,V]);
   });
   const f=fixture('benchmark.discovery.request',{subject:'fixture-user-v'});await f.execute(undefined,org);await f.execute(undefined,org);
   const row=(await owner.query('SELECT quota_mode,accepted_count::text n FROM profitia_requests.policies WHERE organisation_id=$1',[org])).rows[0];assert.deepEqual(row,{quota_mode:'UNMETERED',n:'2'});
   await assert.rejects(fixture('benchmark.discovery.request').execute(undefined,org),isOperationDenied);
  })
  await t.test('a verified member without benchmark permission cannot spend an unmetered request',async()=>{
   const deniedUser=randomUUID();await controlled(async()=>{
    await owner.query("INSERT INTO profitia_access.accounts VALUES($1,'ACTIVE')",[deniedUser]);
    await owner.query("INSERT INTO profitia_access.external_identities(binding_id,issuer,subject,user_id,status,source_ref,expires_at) VALUES($1,$2,'fixture-without-benchmark',$3,'ACTIVE','SYNTHETIC',$4)",[randomUUID(),ISSUER,deniedUser,future()]);
    await owner.query("INSERT INTO profitia_access.memberships(organisation_id,user_id,status,source_ref,expires_at) VALUES($1,$2,'ACTIVE','SYNTHETIC',$3)",[A,deniedUser,future()]);
   });const before=await count(policies[A+'benchmark.discovery.request']);await assert.rejects(fixture('benchmark.discovery.request',{subject:'fixture-without-benchmark'}).execute(),isOperationDenied);assert.deepEqual(await count(policies[A+'benchmark.discovery.request']),before);
  })
  await t.test('quota mode cannot be applied to forecast; ordinary SQL cannot change modes or remove history',async()=>{
   await assert.rejects(controlled(()=>owner.query("INSERT INTO profitia_requests.policies(policy_id,application_id,organisation_id,operation,status,source_ref,window_start,window_end,expires_at,capacity,quota_mode) VALUES($1,'consumer',$2,'forecast.request','ACTIVE','FORGED',now(),now()+interval '1 hour',now()+interval '1 hour',1,'UNMETERED')",[randomUUID(),A])),e=>e.code==='23514')
   await assert.rejects(audit.query("UPDATE profitia_requests.policies SET quota_mode='FIXED'"),e=>e.code==='42501')
   await assert.rejects(controlled(()=>owner.query('DELETE FROM profitia_requests.quota_mode_events')),e=>e.code==='42501')
   await assert.rejects(controlled(()=>owner.query('UPDATE profitia_requests.policies SET accepted_count=0')),e=>e.code==='42501')
  })
  await t.test('UNMETERED ignores an expired historical quota window, not current user/module/product expiry',async()=>{
   const id=randomUUID();await controlled(async()=>{
    await owner.query("UPDATE profitia_requests.policies SET status='REVOKED' WHERE policy_id=$1",[policies[A+'benchmark.discovery.request']])
    await owner.query("INSERT INTO profitia_requests.policies(policy_id,application_id,organisation_id,operation,status,source_ref,window_start,window_end,expires_at,capacity,quota_mode,accepted_count) VALUES($1,'consumer',$2,'benchmark.discovery.request','ACTIVE','PERMANENT_OWNER_POLICY',now()-interval '2 hours',now()-interval '1 hour',now()-interval '1 hour',1,'UNMETERED',1000)",[id,A])
   });await fixture('benchmark.discovery.request').execute();assert.equal((await count(id)).n,'1001')
   await controlled(()=>owner.query("UPDATE profitia_access.product_grants SET status='REVOKED' WHERE organisation_id=$1",[A]))
   await assert.rejects(fixture('benchmark.discovery.request').execute(),isOperationDenied)
  })
  await t.test('SQL038 extends only the SG2 Development Forecast ledger',async st=>{
    const policyA=randomUUID(),policyB=randomUUID(),op='forecast.request'
    const installForecast=async()=>{
      await owner.query("SELECT set_config('profitia.install.forecast_quota_digest',$1,true)",[FQ])
      await owner.query(forecastExtension)
    }

    await controlled(async()=>{
      await owner.query("INSERT INTO profitia_access.applications(application_id,status) VALUES('spendguru','ACTIVE')")
      await owner.query("INSERT INTO profitia_access.runtime_bindings(login_role,application_id,status) VALUES($1,'spendguru','ACTIVE')",[FORECAST_ROLE])
      await owner.query("INSERT INTO profitia_modules.application_bindings(application_id,module_id,binding_id,status,source_ref,expires_at) VALUES('spendguru','benchmark',$1,'ACTIVE','SYNTHETIC',$2)",[randomUUID(),future()])
      for(const [org,id] of [[A,policyA],[B,policyB]]){
        await owner.query("INSERT INTO profitia_access.product_grants(application_id,organisation_id,product,features,status,source,source_ref,expires_at) VALUES('spendguru',$1,'SPENDGURU',ARRAY['benchmark','forecast'],'ACTIVE','EXPLICIT_OFFER','SYNTHETIC',$2)",[org,future()])
        await owner.query("INSERT INTO profitia_access.permission_grants(grant_id,application_id,organisation_id,user_id,effect,operation,feature) VALUES($1,'spendguru',$2,$3,'ALLOW','forecast.request','forecast')",[randomUUID(),org,U])
        await owner.query("INSERT INTO profitia_requests.policies(policy_id,application_id,organisation_id,operation,status,source_ref,window_start,window_end,expires_at,capacity) VALUES($1,'spendguru',$2,'forecast.request','ACTIVE','METERED_FIXTURE',now()-interval '1 hour',now()+interval '1 hour',now()+interval '1 hour',1)",[id,org])
      }
      await owner.query(`GRANT USAGE ON SCHEMA profitia_access,profitia_modules,profitia_requests TO ${FORECAST_ROLE};
        GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA profitia_access,profitia_modules,profitia_requests TO ${FORECAST_ROLE}`)
    })
    forecastAudit=await connect(FORECAST_ROLE)
    const legacy=fixture(op,{legacy:true})
    const historicKey='historic_forecast_'+randomUUID()
    const original=(await legacy.execute(historicKey)).value
    await assert.rejects(legacy.execute(),denied('LIMIT_EXCEEDED'))

    await st.test('wrong role and interrupted setup cannot install the extension',async()=>{
      await assert.rejects(owner.query(forecastExtension),e=>e.code==='42501')
      await assert.rejects(controlled(async()=>{await installForecast();throw Error('Interrupted installation')}))
      assert.equal((await owner.query("SELECT to_regclass('profitia_requests.forecast_quota_installation') v")).rows[0].v,null)
    })
    const before=(await owner.query('SELECT to_jsonb(p) p FROM profitia_requests.policies p WHERE policy_id=$1',[policyA])).rows[0].p
    await controlled(installForecast)
    await st.test('SQL038 leaves the accepted SQL037 Finder installation and functions unchanged',async()=>assert.deepEqual(await finderSnapshot(),finderBefore))
    assert.deepEqual((await owner.query('SELECT to_jsonb(p) p FROM profitia_requests.policies p WHERE policy_id=$1',[policyA])).rows[0].p,before)
    await assert.rejects(forecastAudit.query('SELECT profitia_requests.forecast_quota_runtime_descriptor()'),e=>e.code==='42501')
    await assert.rejects(forecastAudit.query('SELECT profitia_requests.forecast_request_accept(NULL,NULL,true)'),e=>e.code==='42501')
    await controlled(()=>owner.query(`GRANT EXECUTE ON FUNCTION profitia_requests.forecast_quota_runtime_descriptor(),
      profitia_requests.forecast_quota_policy(uuid,uuid,text),
      profitia_requests.forecast_quota_reserve(uuid,uuid,text,text,text,text,uuid,uuid,bigint),
      profitia_requests.forecast_quota_accept(uuid,uuid) TO ${FORECAST_ROLE}`))

    const current=fixture(op)
    await st.test('adoption with a FIXED row preserves the old enforcement',async()=>{
      assert.deepEqual((await current.execute(historicKey)).value,original)
      await assert.rejects(current.execute(),denied('LIMIT_EXCEEDED'))
      await assert.rejects(fixture(op,{digest:'f'.repeat(64)}).execute(),denied('POLICY_UNAVAILABLE'))
      assert.deepEqual(await count(policyA),{n:'1',quota_mode:'FIXED',version:'1'})
    })
    await controlled(()=>owner.query("UPDATE profitia_requests.policies SET quota_mode='UNMETERED',version=version+1,source_ref='OWNER_FORECAST_FIXTURE' WHERE policy_id=$1",[policyA]))
    await st.test('mode change and concurrent replay preserve historical receipts and accounting',async()=>{
      const after=(await owner.query('SELECT to_jsonb(p) p FROM profitia_requests.policies p WHERE policy_id=$1',[policyA])).rows[0].p
      for(const key of Object.keys(before))if(!['quota_mode','version','source_ref'].includes(key))assert.deepEqual(after[key],before[key])
      assert.equal((await owner.query('SELECT accepted_count::text AS n FROM profitia_requests.quota_mode_events WHERE policy_id=$1',[policyA])).rows[0].n,'1')
      assert.deepEqual((await current.execute(historicKey)).value,original)
      const key='concurrent_forecast_'+randomUUID()
      const [a,b]=await Promise.all([current.execute(key),current.execute(key)])
      assert.deepEqual(a.value,b.value)
      await assert.rejects(current.execute(key,A,{different:true}),denied('IDEMPOTENCY_CONFLICT'))
      await assert.rejects(fixture(op,{fail:true}).execute())
      assert.deepEqual(await count(policyA),{n:'2',quota_mode:'UNMETERED',version:'2'})
    })
    await st.test('a compatible replacement recovers a lost response after exceeding the Forecast quota', async () => {
      const readReceipts = async () => (await owner.query(
        'SELECT request_id, receipt FROM profitia_requests.intents WHERE policy_id=$1 ORDER BY request_id', [policyA],
      )).rows
      const previous = await readReceipts()
      const key = 'recovery_forecast_' + randomUUID()
      await assert.rejects(current.execute(key).then(() => { throw Error('Synthetic committed response lost') }),
        /Synthetic committed response lost/)
      const committed = await readReceipts()
      const retained = committed.find(row => !previous.some(old => old.request_id === row.request_id))
      assert.equal(committed.length, previous.length + 1)
      assert.deepEqual(await count(policyA), { n: '3', quota_mode: 'UNMETERED', version: '2' })
      assert(retained?.receipt)

      const replacement = fixture(op, { deploymentId: 'isolated-quota-recovered', configurationVersion: '2' })
      assert.deepEqual((await replacement.execute(key)).value, retained.receipt)
      assert.equal(replacement.actions, 0)
      assert.deepEqual(await readReceipts(), committed)
      assert.deepEqual(await count(policyA), { n: '3', quota_mode: 'UNMETERED', version: '2' })
      await assert.rejects(replacement.execute(key, A, { different: true }), denied('IDEMPOTENCY_CONFLICT'))
      assert.notEqual((await replacement.execute()).value.requestId, retained.request_id)
      assert.equal(replacement.actions, 1)
      assert.deepEqual(await count(policyA), { n: '4', quota_mode: 'UNMETERED', version: '2' })
    })
    await st.test('legacy callers, other organisations, and revoked permissions stay isolated',async()=>{
      await assert.rejects(legacy.execute(),denied('LIMIT_POLICY_UNAVAILABLE'))
      await current.execute(undefined,B)
      await assert.rejects(current.execute(undefined,B),denied('LIMIT_EXCEEDED'))
      await assert.rejects(fixture(op,{subject:'fixture-user-v'}).execute(undefined,A),isOperationDenied)
      await controlled(()=>owner.query("INSERT INTO profitia_access.permission_grants(grant_id,application_id,organisation_id,user_id,effect,operation,feature) VALUES($1,'spendguru',$2,$3,'DENY','forecast.request','forecast')",[randomUUID(),A,U]))
      await assert.rejects(current.execute(),isOperationDenied)
      assert.deepEqual(await count(policyA),{n:'4',quota_mode:'UNMETERED',version:'2'})
      assert.deepEqual(await count(policyB),{n:'1',quota_mode:'FIXED',version:'1'})
    })
  })
 }finally{
  if(forecastAudit)await forecastAudit.end();if(audit)await audit.end();if(owner)await owner.end();await root.query(`DROP DATABASE IF EXISTS ${DB} WITH(FORCE)`);await root.end()
 }
})

// Constructor boundary: choosing a quota family cannot select another Root.
test('Benchmark Root25 refuses every mixed authority before any server adapter runs',()=>{
 let calls=0;const unexpected=()=>{calls++;assert.fail('No adapter may run during contract selection')}
 const options={application:{appId:'fixture',profileId:'SPENDGURU_SAAS',environment:'development',deploymentId:'isolated',configurationVersion:'1',identityIssuer:ISSUER,organisationId:null,features:['benchmark'],operations:['benchmark.discovery.request']},requestBenchmarkQuotaSchemaDigest:Q,authenticate:unexpected,withTransaction:unexpected,recordAudit:unexpected}
 assert.equal(createOperationExecutor(options).contract.implementation,'1.0.0-candidate.25')
 for(const other of ['knowledgeSchemaDigest','organisationBootstrapSchemaDigest','organisationLifecycleSchemaDigest','recurringSchemaDigest','assistantSchemaDigest','requestQuotaSchemaDigest','locationAdmissionSchemaDigest','reportAdmissionSchemaDigest'])assert.throws(()=>createOperationExecutor({...options,[other]:'a'.repeat(64)}),/isolated Benchmark/,other)
 for(const operation of ['organisation.create','organisation.profile.read','knowledge.ingest','supplier.report.refresh','benchmark.discovery.read','forecast.run.request'])assert.throws(()=>createOperationExecutor({...options,application:{...options.application,operations:[operation]}}),/isolated Benchmark/,operation)
 for(const digest of [null,{},[],0,'','f'.repeat(63)])assert.throws(()=>createOperationExecutor({...options,requestBenchmarkQuotaSchemaDigest:digest}),TypeError)
 assert.equal(calls,0)
})

test('Forecast quota opts into the exact operation, app and environment',()=>{
  const unexpected=()=>assert.fail('Scope selection must never call adapters')
  const application={appId:'spendguru',profileId:'SPENDGURU_SAAS',deploymentId:'isolated',configurationVersion:'1',
    environment:'development',identityIssuer:ISSUER,organisationId:null,features:['forecast'],operations:['forecast.request']}
  const options={application,requestForecastQuotaSchemaDigest:FQ,authenticate:unexpected,withTransaction:unexpected,recordAudit:unexpected}
  assert.equal(createOperationExecutor(options).contract.implementation,'1.0.0-candidate.26')
  for(const settings of [{environment:'staging'},{appId:'other'},{operations:['supplier.report.refresh']}]){
    assert.throws(()=>createOperationExecutor({...options,application:{...application,...settings}}),/isolated SG2 Development Forecast/)
  }
  assert.throws(()=>createOperationExecutor({...options,requestBenchmarkQuotaSchemaDigest:Q}),/isolated SG2 Development Forecast/)
})
