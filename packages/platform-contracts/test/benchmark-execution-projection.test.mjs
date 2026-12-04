import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {randomUUID,createHash} from 'node:crypto'
import {postgresFixture,clerkFixture} from './fixtures/identity-profile-postgres.mjs'
import {createIdentityProvisioner} from '../src/identity-provisioning.mjs'
import {createOrganisationLifecycleBackend,createOrganisationLifecycleSql,organisationLifecycleSchemaDigest,organisationAccessProjectionSchemaDigest} from '../src/organisation-lifecycle.mjs'
import {ORGANISATION_LIFECYCLE_OPERATIONS} from '../src/operation-context.mjs'
import {organisationOnboardingSchemaDigest} from '../src/organisation-profile.mjs'
import {organisationBootstrapSchemaDigest} from '../src/organisation-bootstrap.mjs'

test('ordinary organisation onboarding projects revocable Finder execution for every entitled organisation',{timeout:60000},async t=>{
 const db=await postgresFixture(),runtimePools=[];t.after(async()=>{await Promise.all(runtimePools.map(pool=>pool.end()));await db.close()})
 for(const file of ['007-organisation-onboarding.sql','008-organisation-create.sql','009-organisation-lifecycle.sql','010-organisation-access-projection.sql'])await db.admin.query(fs.readFileSync(new URL('../migrations/profile/'+file,import.meta.url),'utf8'))
 for(const [table,values] of [
 ['organisation_onboarding_installation',[true,'1.0.0',organisationOnboardingSchemaDigest()]],
 ['organisation_bootstrap_installation',[true,'1.0.0',organisationBootstrapSchemaDigest()]],
 ['organisation_lifecycle_installation',[true,'1.0.0',organisationLifecycleSchemaDigest()]],
 ['organisation_access_installation',[true,organisationAccessProjectionSchemaDigest()]]]){
  await db.admin.query('INSERT INTO profitia_profile.'+table+' VALUES('+values.map((_,i)=>'$'+(i+1)).join(',')+')',values)
 }
 const hash=x=>createHash('sha256').update(x).digest('hex'),load=n=>fs.readFileSync(new URL('../migrations/access/'+n,import.meta.url),'utf8')
 await db.admin.query("UPDATE profitia_access.applications SET status='DISABLED'")
 const files=['002-module-scope.sql','003-module-audit.sql','005-service-read.sql','006-request-reservation.sql','007-delegated-jobs.sql','010-external-request-admission.sql','011-request-continuation.sql','013-supplier-delegation.sql','014-delegated-private-phases.sql','015-delegated-private-inspection.sql','016-delegated-native-work.sql','017-additional-request-operations.sql']
 const tables=['profitia_modules.installation','profitia_modules.audit_installation','profitia_services.installation','profitia_requests.installation','profitia_jobs.installation','profitia_requests.external_installation','profitia_request_phases.installation','profitia_supplier_jobs.installation','profitia_delegated_phases.installation','profitia_request_inspection.installation','profitia_request_work.installation','profitia_requests.operation_installation']
 for(let i=0;i<files.length;i++){const sql=load(files[i]);await db.admin.query(sql);await db.admin.query(`INSERT INTO ${tables[i]} VALUES(true,'1.0.0',$1${i===0?'':",'SYNTHETIC_ONLY_NOT_RELEASE'"})`,[hash(sql)])}
 await db.admin.query("UPDATE profitia_access.applications SET status='ACTIVE'")
 const actor=clerkFixture('user_access_projection'),options=db.options(actor)
 const {userId}=await createIdentityProvisioner(options).ensureAccount(actor.request('POST'))
 const org=randomUUID(),otherOrg=randomUUID(),policyId=randomUUID(),op='organisation.access.synchronise'
 await db.admin.query("INSERT INTO profitia_access.organisations(organisation_id,status) VALUES($1,'ACTIVE'),($2,'ACTIVE')",[org,otherOrg])
 await db.admin.query("INSERT INTO profitia_access.applications VALUES('spendguru','ACTIVE',NULL)")
 await db.admin.query("INSERT INTO profitia_access.memberships(organisation_id,user_id,status,source_ref,expires_at) VALUES($1,$2,'ACTIVE','synthetic-member',clock_timestamp()+interval '1 hour')",[org,userId])
 await db.admin.query("INSERT INTO profitia_profile.organisation_profiles(organisation_id,country,nip,slug,company,registry_ref,registry_version,industry,team_range,created_by) VALUES($1,'PL','1234563218','projection-company',$2::jsonb,'synthetic-registry','one','{\"id\":\"construction\",\"label\":\"Budownictwo\"}','{\"id\":\"1-5\",\"label\":\"1–5\"}',$3)",[org,JSON.stringify({entityType:'COMPANY',country:'PL',nip:'1234563218',krs:'0000123456',regon:'123456789',legalName:'Synthetic Projection S.A.',address:'Testowa 1',postalCode:'00-001'}),userId])
 await db.admin.query("INSERT INTO profitia_profile.organisation_user_context VALUES($1,$2)",[userId,org])
 await db.admin.query("INSERT INTO profitia_access.permission_grants VALUES($1,$2,$3,$4,'ALLOW',$5,'organisation_admin',NULL)",[randomUUID(),db.binding.applicationId,org,userId,op])
 const deny=randomUUID()
 await db.admin.query("INSERT INTO profitia_access.permission_grants VALUES($1,'spendguru',$2,$3,'DENY','benchmark.selection.write','benchmark',NULL)",[deny,org,userId])
 await db.admin.query("INSERT INTO profitia_profile.organisation_lifecycle_policies(login_role,enabled,policy_id,source_ref,expires_at,membership_expires_at,operations) VALUES('identity_b1_runtime',true,$1,'synthetic-lifecycle',clock_timestamp()+interval '1 hour',clock_timestamp()+interval '1 hour',$2::jsonb)",[randomUUID(),JSON.stringify(ORGANISATION_LIFECYCLE_OPERATIONS)])
 const mappings=[{capabilityId:'BENCHMARK',applicationId:'spendguru',product:'SPENDGURU',feature:'benchmark',operations:['benchmark.selection.read','benchmark.selection.write','benchmark.discovery.request','benchmark.discovery.read']}]
 await db.admin.query("INSERT INTO profitia_profile.organisation_access_policies VALUES('identity_b1_runtime',false,$1,1,'synthetic-package-policy',clock_timestamp()+interval '1 hour',$2::jsonb)",[policyId,JSON.stringify(mappings)])
 const funcs=(await db.admin.query("SELECT p.oid::regprocedure::text AS signature FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='profitia_profile' AND(p.proname LIKE 'organisation_lifecycle_%' OR p.proname='organisation_access_descriptor')")).rows
 for(const {signature}of funcs)await db.admin.query('GRANT EXECUTE ON FUNCTION '+signature+' TO identity_b1_runtime')
 const backend=createOrganisationLifecycleBackend({...options,application:{...options.application,features:['organisation_admin'],operations:[op]}})
 const sql=createOrganisationLifecycleSql({...options,issuer:actor.issuer})
 const assignmentRef='package-assignment:'+randomUUID()+':1'
 const snapshot=()=>({status:'ACTIVE',userId,organisationId:org,applicationId:'spendguru',assignmentRef,capabilities:['BENCHMARK'],expiresAt:new Date(Date.now()+4000).toISOString(),assignmentUntil:new Date(Date.now()+3600000).toISOString()})
 const run=(value,rollback=false)=>backend.execute(actor.request('POST'),op,{},async unit=>{
  const body=JSON.stringify(value),proof=await sql.attest(unit.query,{operation:op+'.commit',principal:userId,issuer:createHash('sha256').update(body).digest('hex'),expiresAt:Date.parse(unit.expiresAt)})
  const result=(await unit.query('SELECT profitia_profile.organisation_lifecycle_access_project($1,$2::bigint,$3,$4::uuid) AS result',[body,proof.until,proof.signature,unit.context.decisionId])).rows[0].result
  if(rollback)throw Error('synthetic outcome failure')
  return result
 })
 const W='finder_projection_dispatch',F='finder_projection_foreground',bindingId=randomUUID()
 await db.admin.query(`RESET ROLE;CREATE ROLE ${W} LOGIN NOINHERIT NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE;CREATE ROLE ${F} LOGIN NOINHERIT NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE;SET ROLE profitia_access_owner`)
 await db.admin.query("INSERT INTO profitia_access.applications VALUES('spendguru-benchmark-dispatch','ACTIVE',NULL)")
 await db.admin.query("INSERT INTO profitia_access.runtime_bindings VALUES($1,'spendguru','ACTIVE'),($2,'spendguru-benchmark-dispatch','ACTIVE')",[F,W])
 await db.admin.query("INSERT INTO profitia_services.runtime_bindings(login_role,binding_id,service_id,profile_id,deployment_id,configuration_version,status,source_ref,expires_at) VALUES($1,$2,$3,'PLATFORM_INTERNAL','synthetic-deployment','dispatch-v1','ACTIVE','SYNTHETIC_ONLY',clock_timestamp()+interval '1 hour')",[W,randomUUID(),randomUUID()])
 await db.admin.query("INSERT INTO profitia_modules.application_bindings(application_id,module_id,binding_id,status,source_ref,expires_at) VALUES('spendguru','benchmark',$1,'ACTIVE','SYNTHETIC_ONLY',clock_timestamp()+interval '1 hour')",[randomUUID()])
 await db.admin.query("INSERT INTO profitia_jobs.operation_bindings(binding_id,application_id,operation,foreground_role,profile_id,configuration_version,executor_application_id,source_id,source_project_id,source_branch_id,source_database_name,source_application_id,source_schema_digest,source_payload_schema,source_quality_version,source_classification_version,delegation_ttl_seconds,max_attempts,status,source_ref,expires_at) VALUES($1,'spendguru','benchmark.discovery.request',$2,'SPENDGURU_SAAS','request-v1','spendguru-benchmark-dispatch','sg2.discovery.control','synthetic-source-project','synthetic-source-branch','synthetic_source','spendguru-benchmark-source',$3,'technical-command-v1','quality-v1','technical-v1',300,3,'ACTIVE','SYNTHETIC_ONLY',clock_timestamp()+interval '1 hour')",[bindingId,F,'a'.repeat(64)])
 const extension=load('037-benchmark-execution-projection.sql')
 const install=async()=>{await db.admin.query('RESET ROLE;REVOKE CREATE ON DATABASE identity_profile_b1_test FROM profitia_access_owner;CREATE SCHEMA profitia_benchmark_execution AUTHORIZATION profitia_access_owner;SET ROLE profitia_access_owner');await db.admin.query("SELECT set_config('profitia.install.benchmark_execution_digest',$1,true)",[hash(extension)]);await db.admin.query(extension)}
 await t.test('installation is owner-only, atomic and does not activate or seed grants',async()=>{
  await assert.rejects(db.pool.query(extension))
  await db.admin.query('BEGIN');await install();await db.admin.query('ROLLBACK')
  assert.equal((await db.admin.query("SELECT to_regnamespace('profitia_benchmark_execution') n")).rows[0].n,null)
  await db.admin.query('BEGIN');await install();await db.admin.query('COMMIT')
  assert.equal((await db.admin.query('SELECT count(*)::int n FROM profitia_jobs.execution_grants')).rows[0].n,0)
  for(const sql of ["SELECT * FROM profitia_benchmark_execution.policy","SELECT profitia_benchmark_execution.reconcile(gen_random_uuid())"])await assert.rejects(db.pool.query(sql))
 })
 await db.admin.query("INSERT INTO profitia_benchmark_execution.policy(singleton,status,binding_id,login_role,source_ref) VALUES(true,'ACTIVE',$1,$2,'SYNTHETIC_OWNER_DECISION')",[bindingId,W])
 await db.admin.query('UPDATE profitia_profile.organisation_access_policies SET enabled=true')
 const managed=async organisationId=>(await db.admin.query('SELECT g.*,m.blocked FROM profitia_jobs.execution_grants g JOIN profitia_benchmark_execution.managed_grants m USING(grant_id) WHERE m.organisation_id=$1',[organisationId])).rows[0]
 const ordinary=new db.pool.constructor({...db.config,user:W,max:2});runtimePools.push(ordinary)
 await db.admin.query(`GRANT USAGE ON SCHEMA profitia_access,profitia_services,profitia_jobs TO ${W};GRANT EXECUTE ON FUNCTION profitia_access.runtime_descriptor(),profitia_services.runtime_descriptor(),profitia_jobs.runtime_descriptor(),profitia_jobs.current_job(uuid) TO ${W}`)
 // Fixture dispatch records model already accepted E1 requests. Execution grants
 // are NEVER seeded: only the signed ordinary SQL010 projection may create them.
 const jobFor=async(uid,oid)=>{
  const requestId=randomUUID(),delegation=randomUUID(),job=randomUUID(),policy=randomUUID(),resource='finder-test:'+requestId,digest=hash(resource)
  await db.admin.query("INSERT INTO profitia_requests.policies(policy_id,application_id,organisation_id,operation,status,source_ref,window_start,window_end,expires_at,capacity) VALUES($1,'spendguru',$2,'benchmark.discovery.request','ACTIVE','SYNTHETIC_ONLY',now(),now()+interval '1 hour',now()+interval '1 hour',1000) ON CONFLICT DO NOTHING",[policy,oid])
  const pol=(await db.admin.query("SELECT policy_id FROM profitia_requests.policies WHERE organisation_id=$1",[oid])).rows[0].policy_id
  await db.admin.query("INSERT INTO profitia_requests.intents(request_id,key_digest,binding_fingerprint,application_id,environment,organisation_id,user_id,operation,resource_id,payload_digest,policy_id,policy_version,decision_id,status,receipt) VALUES($1::uuid,$2,$2,'spendguru','development',$3,$4,'benchmark.discovery.request',$5,$2,$6,1,$7,'ACCEPTED',jsonb_build_object('requestId',$1::text,'status','ACCEPTED'))",[requestId,digest,oid,uid,resource,pol,randomUUID()])
  await db.admin.query("INSERT INTO profitia_jobs.delegations(delegation_id,request_id,application_id,environment,organisation_id,user_id,operation,resource_id,payload_digest,binding_id,binding_version,identity_binding_id,identity_binding_version,account_version,status,source_ref,expires_at) SELECT $1,$2,'spendguru','development',$3,$4,'benchmark.discovery.request',$5,$6,$7,b.version,e.binding_id,e.version,a.version,'ACTIVE','SYNTHETIC_ONLY',clock_timestamp()+interval '1 hour' FROM profitia_access.external_identities e JOIN profitia_access.accounts a USING(user_id) CROSS JOIN profitia_jobs.operation_bindings b WHERE e.user_id=$4 AND b.binding_id=$7",[delegation,requestId,oid,uid,resource,digest,bindingId])
  await db.admin.query("INSERT INTO profitia_jobs.dispatches(job_id,request_id,delegation_id,source_id,delivery_key,status) VALUES($1,$2,$3,'sg2.discovery.control',$4,'PENDING')",[job,requestId,delegation,digest])
  return job
 }
 const readJob=async job=>(await ordinary.query('SELECT profitia_jobs.current_job($1) v',[job])).rows[0].v
 let firstJob,secondJob,otherUser
 await t.test('real signed onboarding projection creates the exact org-scoped execution grant; unchanged SQL017 admits it',async()=>{
  assert.equal((await run(snapshot())).status,'SYNCHRONISED')
  const g=await managed(org),product=(await db.admin.query("SELECT * FROM profitia_access.product_grants WHERE organisation_id=$1",[org])).rows[0]
  assert.equal(g.login_role,W);assert.equal(g.binding_id,bindingId);assert.equal(g.organisation_id,org);assert.equal(g.resource_id,null)
  assert.equal(g.expires_at.getTime(),product.expires_at.getTime());assert.equal(g.source_ref,'SYNTHETIC_OWNER_DECISION')
  firstJob=await jobFor(userId,org);assert.equal((await readJob(firstJob)).delegation.subjectUserId,userId)
  assert.equal((await db.admin.query('SELECT count(*)::int n FROM profitia_benchmark_execution.events')).rows[0].n,1)
 })
 await t.test('a second entitled user and organisation receive automatic execution without any manual grant',async()=>{
  const actorB=clerkFixture('user_projection_b'),optionsB=db.options(actorB);otherUser=(await createIdentityProvisioner(optionsB).ensureAccount(actorB.request('POST'))).userId
  await db.admin.query("INSERT INTO profitia_access.memberships VALUES($1,$2,'ACTIVE',1,'SYNTHETIC_MEMBER',clock_timestamp()+interval '1 hour')",[otherOrg,otherUser])
  await db.admin.query("INSERT INTO profitia_profile.organisation_profiles(organisation_id,country,nip,slug,company,registry_ref,registry_version,industry,team_range,created_by) SELECT $1,country,'1234563219','projection-second',company,registry_ref,registry_version,industry,team_range,$2 FROM profitia_profile.organisation_profiles WHERE organisation_id=$3",[otherOrg,otherUser,org])
  await db.admin.query("INSERT INTO profitia_profile.organisation_user_context VALUES($1,$2)",[otherUser,otherOrg])
  await db.admin.query("INSERT INTO profitia_access.permission_grants VALUES($1,$2,$3,$4,'ALLOW',$5,'organisation_admin',NULL)",[randomUUID(),db.binding.applicationId,otherOrg,otherUser,op])
  const backendB=createOrganisationLifecycleBackend({...optionsB,application:{...optionsB.application,features:['organisation_admin'],operations:[op]}}),sqlB=createOrganisationLifecycleSql({...optionsB,issuer:actorB.issuer})
  await backendB.execute(actorB.request('POST'),op,{},async unit=>{const body=JSON.stringify({...snapshot(),userId:otherUser,organisationId:otherOrg,assignmentRef:'package-assignment:'+randomUUID()+':1'}),proof=await sqlB.attest(unit.query,{operation:op+'.commit',principal:otherUser,issuer:hash(body),expiresAt:Date.parse(unit.expiresAt)});return unit.query('SELECT profitia_profile.organisation_lifecycle_access_project($1,$2::bigint,$3,$4::uuid)',[body,proof.until,proof.signature,unit.context.decisionId])})
  assert.equal((await managed(otherOrg)).organisation_id,otherOrg)
  secondJob=await jobFor(otherUser,otherOrg);const a=await readJob(firstJob),b=await readJob(secondJob)
  assert.equal(a.access.organisationId,org);assert.equal(b.access.organisationId,otherOrg)
  assert.equal(a.resource.ownerOrganisationId,org);assert.equal(b.resource.ownerOrganisationId,otherOrg)
  assert.notEqual(a.delegation.subjectUserId,b.delegation.subjectUserId)
 })
 await t.test('idempotent renewal preserves the grant ID; revocation, absent entitlement and technical DENY still deny execution',async()=>{
  const before=await managed(org);await run(snapshot());const same=await managed(org);assert.equal(before.grant_id,same.grant_id);assert.equal(before.version,same.version)
  const denyId=randomUUID();await db.admin.query("INSERT INTO profitia_jobs.execution_grants(grant_id,login_role,binding_id,organisation_id,effect,status,source_ref,expires_at) VALUES($1,$2,$3,$4,'DENY','ACTIVE','SYNTHETIC_DENY',clock_timestamp()+interval '1 hour')",[denyId,W,bindingId,org]);assert.equal(await readJob(firstJob),null)
  await db.admin.query("UPDATE profitia_jobs.execution_grants SET status='REVOKED' WHERE grant_id=$1",[denyId]);assert.ok(await readJob(firstJob))
  await run({...snapshot(),status:'INACTIVE',assignmentRef:null,assignmentUntil:null,capabilities:[]});assert.equal((await managed(org)).status,'REVOKED');assert.equal(await readJob(firstJob),null)
  await run(snapshot());assert.equal((await managed(org)).status,'ACTIVE');assert.ok(await readJob(firstJob))
  await db.admin.query("DELETE FROM profitia_access.permission_grants WHERE application_id='spendguru' AND organisation_id=$1 AND user_id=$2 AND operation='benchmark.discovery.request' AND effect='ALLOW'",[org,userId]);assert.equal(await readJob(firstJob),null)
  await run(snapshot());assert.ok(await readJob(firstJob))
 })
 await t.test('product expiry and renewal use the ordinary access projection, never a periodic manual pool reset',async()=>{
  await run({...snapshot(),assignmentUntil:new Date(Date.now()+700).toISOString()});await new Promise(r=>setTimeout(r,900));assert.equal(await readJob(firstJob),null)
  const old=await managed(org);await run(snapshot());const renewed=await managed(org);assert.equal(old.grant_id,renewed.grant_id);assert(renewed.version>old.version);assert.ok(await readJob(firstJob))
 })
 await t.test('current parent rights and policy revocation remain effective across runtime redeployment',async()=>{
  await db.admin.query("UPDATE profitia_services.runtime_bindings SET deployment_id='synthetic-redeployment' WHERE login_role=$1",[W]);await run(snapshot());assert.ok(await readJob(firstJob))
  await db.admin.query("UPDATE profitia_benchmark_execution.policy SET status='REVOKED'");assert.equal(await readJob(firstJob),null);assert.equal(await readJob(secondJob),null)
  await db.admin.query("UPDATE profitia_benchmark_execution.policy SET status='ACTIVE'");assert.ok(await readJob(firstJob))
  await db.admin.query("UPDATE profitia_access.memberships SET status='SUSPENDED' WHERE organisation_id=$1 AND user_id=$2",[org,userId]);assert.equal(await readJob(firstJob),null)
  await db.admin.query("UPDATE profitia_access.memberships SET status='ACTIVE' WHERE organisation_id=$1 AND user_id=$2",[org,userId])
 })
 await t.test('failed product projection rolls back its execution grant and audit in the same transaction',async()=>{
  const before=await managed(org),events=(await db.admin.query('SELECT count(*)::int n FROM profitia_benchmark_execution.events')).rows[0].n
  await assert.rejects(run({...snapshot(),status:'INACTIVE',assignmentRef:null,assignmentUntil:null,capabilities:[]},true))
  assert.deepEqual(await managed(org),before);assert.equal((await db.admin.query('SELECT count(*)::int n FROM profitia_benchmark_execution.events')).rows[0].n,events)
 })
 await t.test('independent grants are preserved; an organisation without benchmark entitlement receives no grant',async()=>{
  const independent=randomUUID(),without=randomUUID(),grant=randomUUID()
  await db.admin.query("INSERT INTO profitia_access.organisations(organisation_id,status) VALUES($1,'ACTIVE'),($2,'ACTIVE')",[independent,without])
  await db.admin.query("INSERT INTO profitia_jobs.execution_grants(grant_id,login_role,binding_id,organisation_id,effect,status,source_ref,expires_at) VALUES($1,$2,$3,$4,'ALLOW','REVOKED','INDEPENDENT_OWNER_BASIS',now()+interval '1 hour')",[grant,W,bindingId,independent])
  await db.admin.query("INSERT INTO profitia_access.product_grants(application_id,organisation_id,product,features,status,source,source_ref,expires_at) VALUES('spendguru',$1,'SPENDGURU',ARRAY['benchmark'],'ACTIVE','EXPLICIT_OFFER','SYNTHETIC_PRODUCT',now()+interval '1 hour'),('spendguru',$2,'SPENDGURU',ARRAY['market'],'ACTIVE','EXPLICIT_OFFER','SYNTHETIC_PRODUCT',now()+interval '1 hour')",[independent,without])
  assert.equal(await managed(independent),undefined);assert.equal(await managed(without),undefined)
  assert.equal((await db.admin.query('SELECT status,version,source_ref FROM profitia_jobs.execution_grants WHERE grant_id=$1',[grant])).rows[0].status,'REVOKED')
 })
 await t.test('external grant revocation is preserved, flagged once and never silently recreated',async()=>{
  const g=await managed(org);await db.admin.query("UPDATE profitia_jobs.execution_grants SET status='REVOKED' WHERE grant_id=$1",[g.grant_id]);await db.admin.query('SELECT profitia_benchmark_execution.reconcile($1)',[org])
  assert.equal((await managed(org)).blocked,true);await run(snapshot());assert.equal((await managed(org)).status,'REVOKED');assert.equal(await readJob(firstJob),null)
  assert.equal((await db.admin.query("SELECT count(*)::int n FROM profitia_benchmark_execution.events WHERE action='CONFLICT' AND organisation_id=$1",[org])).rows[0].n,1)
 })
 await t.test('ordinary roles cannot call or mutate projection authority and its audit is append-only',async()=>{
  for(const pool of[db.pool,ordinary])for(const q of["SELECT * FROM profitia_benchmark_execution.policy","SELECT profitia_benchmark_execution.reconcile(gen_random_uuid())","UPDATE profitia_benchmark_execution.managed_grants SET blocked=false"])await assert.rejects(pool.query(q))
  await assert.rejects(db.admin.query('DELETE FROM profitia_benchmark_execution.events'),e=>e.code==='42501')
  await assert.rejects(db.admin.query("UPDATE profitia_benchmark_execution.policy SET login_role='identity_b1_runtime'"))
  assert.equal((await db.admin.query("SELECT count(*)::int n FROM profitia_requests.policies WHERE accepted_count<>0")).rows[0].n,0)
 })
})
