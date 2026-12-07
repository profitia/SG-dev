// SYNTHETIC_ONLY. Private Unix-socket cluster; no DATABASE_URL or cloud API.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {createHash,randomBytes,randomUUID,generateKeyPairSync} from 'node:crypto'
import pg from '../../../apps/architecture-lab/node_modules/pg/lib/index.js'

const load=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8')
const digest=s=>createHash('sha256').update(s).digest('hex')
const sql=load('migrations/profile/017-codespace-discovery-peer.sql'),schemaDigest=digest(sql)
const F='sg2_private_development_runtime',C='sg2_finder_preview_development',OWNER='profitia_access_owner'
const A='11111111-1111-4111-8111-111111111111',B='22222222-2222-4222-8222-222222222222'
const source='https://potential-space-succotash-x5jj67ggxg57fp5x9-3001.app.github.dev',target='https://sg2-development-runtime.onrender.com'
const prefix='/api/internal/finder-peer/v1/',signature='profitia_profile.codespace_discovery_peer(text,text,text,text,text,text,text,text)'
const bindingId='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
const expectedKeys=['contract','binding','caller','receiver','sourceOrigin','targetOrigin','transportKeyId','method','path','operation','organisationId','expiresAt','transactionId'].sort()

async function fixture(){
 const configuredBin=spawnSync('pg_config',['--bindir'],{encoding:'utf8'})
 const candidates=process.env.B1_PG_BIN?[process.env.B1_PG_BIN]:[
  '/opt/homebrew/opt/postgresql@16/bin','/usr/lib/postgresql/16/bin',
  ...(configuredBin.status===0?[configuredBin.stdout.trim()]:[])]
 const bin=candidates.find(p=>['initdb','pg_ctl','postgres'].every(n=>fs.existsSync(path.join(p,n))))
 const version=bin&&spawnSync(path.join(bin,'postgres'),['--version'],{encoding:'utf8'})
 if(!bin||version.status!==0||Number(version.stdout.match(/PostgreSQL\) (\d+)/)?.[1]??0)<16)throw Error('Local PostgreSQL16+ required; no cloud fallback')
 const directory=fs.mkdtempSync(path.join(os.tmpdir(),'finder-peer017-')),clients=[]
 let admin,started=false
 const run=(name,args)=>{const r=spawnSync(path.join(bin,name),args,{encoding:'utf8'});if(r.status!==0)throw Error('Local PostgreSQL '+name+' failed: '+(r.stderr??'').slice(-1500))}
 const connect=async(user,database='platform_private')=>{const c=new pg.Client({host:directory,user,database,connectionTimeoutMillis:3000});await c.connect();clients.push(c);return c}
 const close=async()=>{await Promise.all(clients.map(c=>c.end().catch(()=>{})));if(started)spawnSync(path.join(bin,'pg_ctl'),['-D',directory+'/data','-m','immediate','-w','stop']);fs.rmSync(directory,{recursive:true,force:true})}
 try{
  run('initdb',['-D',directory+'/data','-U','peer_fixture_operator','-A','trust','--no-locale','-E','UTF8','--wal-segsize=1'])
  run('pg_ctl',['-D',directory+'/data','-l',directory+'/server.log','-o',`-c listen_addresses='' -c shared_buffers=16MB -c max_wal_size=64MB -c min_wal_size=16MB -k ${directory}`,'-w','start']);started=true
  const root=await connect('peer_fixture_operator','postgres');await root.query('CREATE DATABASE platform_private');admin=await connect('peer_fixture_operator')
  for(const name of[OWNER,'identity_b1_runtime',F,C,'peer_forecast_fixture','peer_pci_fixture','peer_outsider'])await admin.query(`CREATE ROLE ${name} ${name===OWNER?'NOLOGIN':'LOGIN'} NOINHERIT NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE NOREPLICATION`)
  await admin.query('CREATE EXTENSION pgcrypto');await admin.query('GRANT CREATE ON DATABASE platform_private TO '+OWNER)
  const controlled=async action=>{await admin.query('BEGIN');try{await admin.query('SET LOCAL ROLE '+OWNER);const r=await action(admin);await admin.query('COMMIT');return r}catch(e){await admin.query('ROLLBACK');throw e}}
  await controlled(async c=>{
   const access=load('migrations/access/001-internal-access.sql');assert.equal(digest(access),'356463492c3304ca11fa533f6e99f1d41628a3ab830488142c6030fb9a920ff2');await c.query(access)
   await c.query("INSERT INTO profitia_access.installation(schema_version,schema_digest,environment,project_id,branch_id,database_name) VALUES('1.0.0',$1,'development','spring-bread-28217539','br-sparkling-term-b99l107x',current_database())",[digest(access)])
   await c.query(load('migrations/profile/001-user-profile.sql'))
   await c.query('INSERT INTO profitia_profile.installation VALUES(true,\'1.0.0\',$1)',[digest(load('migrations/profile/001-user-profile.sql'))])
   await c.query(load('migrations/access/005-service-read.sql'))
   await c.query("INSERT INTO profitia_services.installation VALUES(true,'1.0.0',$1,'SYNTHETIC_ONLY')",[digest(load('migrations/access/005-service-read.sql'))])
   await c.query(load('current-e1-authority/migrations/001-authority.sql'));await c.query(load('current-e1-authority/migrations/003-first-party-authority.sql'))
   await c.query("INSERT INTO profitia_access.organisations(organisation_id,status) VALUES($1,'ACTIVE'),($2,'ACTIVE')",[A,B])
   for(const app of['spendguru','profitia-source-hub-development','sg2-finder-private-preview','peer-forecasts','peer-pci'])await c.query("INSERT INTO profitia_access.applications VALUES($1,'ACTIVE',$2)",[app,app.startsWith('peer-')||app==='sg2-finder-private-preview'?A:null])
   const entries=[[F,'spendguru','receiver-code','receiver-v1'],[C,'sg2-finder-private-preview','caller-code','sg2-codespace-development-v1'],['peer_forecast_fixture','peer-forecasts','forecast-code','sg2-codespace-development-v1'],['peer_pci_fixture','peer-pci','pci-code','sg2-codespace-development-v1']]
   for(const[role,app,deployment,configuration]of entries){
    await c.query("INSERT INTO profitia_access.runtime_bindings VALUES($1,$2,'ACTIVE')",[role,app])
    if(role!==F)await c.query("INSERT INTO profitia_services.runtime_bindings(login_role,binding_id,service_id,profile_id,deployment_id,configuration_version,status,source_ref,expires_at) VALUES($1,$2,$3,'SPENDGURU_SAAS',$4,$5,'ACTIVE','SYNTHETIC_ONLY',clock_timestamp()+interval '1 hour')",[role,randomUUID(),randomUUID(),deployment,configuration])
   }
   for(const org of[A,B])await c.query("INSERT INTO profitia_access.product_grants VALUES('spendguru',$1,'SPENDGURU',ARRAY['benchmark','market','forecast'],'ACTIVE',1,'EXPLICIT_OFFER','SYNTHETIC_ONLY',clock_timestamp()+interval '1 hour')",[org])
   const origins=[source,'https://forecasts-fixture-3671.app.github.dev','https://pci-fixture-3672.app.github.dev']
   await c.query("INSERT INTO profitia_e1_authority.receivers VALUES('profitia-source-hub-development','{}','https://fixture.clerk.accounts.dev',$1,'source-hub-private','fixture-receiver-key',$2,'ACTIVE','SYNTHETIC_ONLY',clock_timestamp()+interval '1 hour')",[origins,randomBytes(32)])
   await c.query("INSERT INTO profitia_e1_authority.source_receivers VALUES('profitia-source-hub-development','https://source-hub.fixture.test','spendguru','ACTIVE',1,'SYNTHETIC_ONLY',clock_timestamp()+interval '1 hour')")
   const publicKey=generateKeyPairSync('ed25519').publicKey.export({format:'pem',type:'spki'})
   for(let i=1;i<entries.length;i++){
    const[role,app,deployment,configuration]=entries[i]
    await c.query("INSERT INTO profitia_e1_authority.source_components VALUES($1,'fixture-source-key',$1,$2,'profitia-source-hub-development',$3,$4,$5,$6,'ACTIVE',1,'SYNTHETIC_ONLY',clock_timestamp()+interval '1 hour')",[app,role,origins[i-1],publicKey,deployment,configuration])
   }
   await c.query('GRANT USAGE ON SCHEMA profitia_profile TO '+F)
   await c.query(load('migrations/profile/013-codespace-stored-market-peer.sql'))
  })
  const ordinary=await connect(F),foreign=await connect('peer_outsider')
  const args=(changes={})=>Object.values({source,target,method:'POST',path:prefix+'discovery-request',operation:'benchmark.discovery.request',key:'finder-transport-fixture',deployment:'receiver-code',configuration:'receiver-v1',...changes})
  const query=(client=ordinary,changes={})=>client.query('SELECT '+signature.replace('(text,text,text,text,text,text,text,text)','($1,$2,$3,$4,$5,$6,$7,$8)')+' AS descriptor',args(changes)).then(r=>r.rows[0].descriptor)
  const install=()=>controlled(async c=>{await c.query("SELECT set_config('profitia.install.codespace_discovery_peer_digest',$1,true)",[schemaDigest]);await c.query(sql)})
  const enroll=(id=bindingId)=>controlled(c=>c.query(`INSERT INTO profitia_e1_authority.codespace_discovery_peer_bindings(
   binding_id,component_id,component_key_id,caller_application_id,caller_login_role,caller_deployment_id,caller_configuration_version,
   organisation_id,receiver_application_id,receiver_login_role,receiver_deployment_id,receiver_configuration_version,source_origin,target_origin,transport_key_id,status,source_ref,expires_at)
   VALUES($1,'sg2-finder-private-preview','fixture-source-key','sg2-finder-private-preview',$2,'caller-code','sg2-codespace-development-v1',
   $3,'spendguru',$4,'receiver-code','receiver-v1',$5,$6,'finder-transport-fixture','ACTIVE','SYNTHETIC_ONLY',clock_timestamp()+interval '45 minutes')`,[id,C,A,F,source,target]))
  return{admin,ordinary,foreign,connect,controlled,args,query,install,enroll,close}
 }catch(e){await close();throw e}
}

test('SQL017 is a bounded current metadata projection over the existing Root fence',async t=>{
 const f=await fixture();try{
  await t.test('wrong installer and an interrupted transaction leave no new objects',async()=>{
   await assert.rejects(f.admin.query(sql),e=>e.code==='42501')
   await assert.rejects(f.controlled(c=>c.query(sql)),e=>e.code==='42501')
   await f.admin.query('BEGIN');await f.admin.query('SET LOCAL ROLE '+OWNER)
   await f.admin.query("SELECT set_config('profitia.install.codespace_discovery_peer_digest',$1,true)",[schemaDigest])
   await f.admin.query(sql);await assert.rejects(f.admin.query('SELECT 1/0'));await f.admin.query('ROLLBACK')
   assert.equal((await f.admin.query("SELECT to_regclass('profitia_e1_authority.codespace_discovery_peer_bindings') AS table")).rows[0].table,null)
  })
  const snapshot=async()=> (await f.admin.query(`SELECT
   (SELECT jsonb_agg(to_jsonb(c) ORDER BY component_id) FROM profitia_e1_authority.source_components c) AS components,
   (SELECT jsonb_agg(to_jsonb(r) ORDER BY application_id) FROM profitia_e1_authority.receivers r) AS receivers,
   (SELECT pg_get_functiondef('profitia_profile.codespace_stored_market_peer(text)'::regprocedure)) AS sql013,
   (SELECT jsonb_agg(jsonb_build_array(n.nspname,p.proname,p.proacl) ORDER BY p.oid) FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
    WHERE n.nspname IN('profitia_access','profitia_services','profitia_profile','profitia_e1_authority') AND p.proname NOT LIKE 'codespace_discovery_peer%') AS old_function_acl,
   (SELECT jsonb_agg(jsonb_build_array(n.nspname,c.relname,c.relacl) ORDER BY c.oid) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
    WHERE n.nspname IN('profitia_access','profitia_services','profitia_profile','profitia_e1_authority') AND c.relname NOT LIKE 'codespace_discovery_peer%') AS old_relation_acl,
   (SELECT jsonb_agg(jsonb_build_array(nspname,nspacl) ORDER BY nspname) FROM pg_namespace WHERE nspname IN('profitia_access','profitia_services','profitia_profile','profitia_e1_authority')) AS schema_acl`)).rows[0]
  const before=await snapshot()
  await t.test('installation is empty and preserves old SourceHub/SQL013/peer records',async()=>{
   await f.install();assert.deepEqual(await snapshot(),before);assert.equal(await f.query(),null)
   assert.equal((await f.admin.query('SELECT count(*)::int n FROM profitia_e1_authority.codespace_discovery_peer_bindings')).rows[0].n,0)
  })
  await t.test('actual ordinary role receives only the closed current descriptor and transaction id',async()=>{
   assert.equal((await f.admin.query("SELECT count(*)::int AS n FROM profitia_services.runtime_bindings WHERE login_role=$1",[F])).rows[0].n,0)
   assert.equal((await f.admin.query("SELECT has_schema_privilege($1,'profitia_services','USAGE') AS allowed",[F])).rows[0].allowed,false)
   const serviceFunctions=(await f.admin.query("SELECT count(*)::int AS n,bool_or(has_function_privilege($1,p.oid,'EXECUTE')) AS allowed FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='profitia_services' AND p.proname IN('runtime_descriptor','read_allowed','lock_read','scope_allows','append_audit')",[F])).rows[0]
   assert.equal(serviceFunctions.n,5);assert.equal(serviceFunctions.allowed,false)
   await f.enroll();await f.ordinary.query('BEGIN')
   const d=await f.query(),tx=(await f.ordinary.query('SELECT txid_current()::text AS id')).rows[0].id
   assert.deepEqual(Object.keys(d).sort(),expectedKeys);assert.deepEqual(Object.keys(d.contract).sort(),['id','schemaDigest','version'])
   assert.deepEqual(d.contract,{id:'profitia.codespace-discovery-peer',version:'1.0.0',schemaDigest})
   assert.deepEqual(d.binding,{id:bindingId,version:'1',sourceRef:'SYNTHETIC_ONLY'})
   assert.deepEqual(d.caller,{componentId:'sg2-finder-private-preview',componentKeyId:'fixture-source-key',applicationId:'sg2-finder-private-preview',loginRole:C,deploymentId:'caller-code',configurationVersion:'sg2-codespace-development-v1'})
   assert.deepEqual(d.receiver,{applicationId:'spendguru',loginRole:F,deploymentId:'receiver-code',configurationVersion:'receiver-v1'})
   assert.equal(d.organisationId,A);assert.equal(d.transactionId,tx);assert(Date.parse(d.expiresAt)>Date.now());assert.match(d.expiresAt,/Z$/)
   t.diagnostic('SQL017_SYNTHETIC_DESCRIPTOR '+JSON.stringify(d))
   await f.ordinary.query('COMMIT')
  })
  await t.test('only the four exact route/operation pairs are admitted',async()=>{
   for(const[path,operation]of[['discovery-request','benchmark.discovery.request'],['discovery-request','benchmark.discovery.read'],['discovery-recovery','benchmark.discovery.request'],['discovery-result','benchmark.discovery.read']])assert(await f.query(undefined,{path:prefix+path,operation}))
   for(const change of[{path:prefix+'discovery-recovery',operation:'benchmark.discovery.read'},{path:prefix+'discovery-result'},{path:prefix+'selection-read',operation:'benchmark.selection.read'},{path:prefix+'market-preview',operation:'knowledge.read'},{method:'GET'},{operation:'knowledge.read'},{path:prefix+'discovery-request?x=1'},{operation:null}])assert.equal(await f.query(undefined,change),null)
  })
  await t.test('wrong origin, port, target, key or receiver deployment/config denies',async()=>{
   for(const change of[{source:source.replace('-3001.','-3002.')},{source:'https://outside.fixture.test'},{target:target+'/'},{key:'foreign-key'},{deployment:'foreign-code'},{configuration:'foreign-config'},{key:null}])assert.equal(await f.query(undefined,change),null)
   await assert.rejects(f.query(f.foreign),e=>e.code==='42501')
   await f.admin.query('SET ROLE '+F);try{assert.equal(await f.query(f.admin),null)}finally{await f.admin.query('RESET ROLE')}
  })
  await t.test('ordinary roles cannot read/write the private enrollment or assume its owner',async()=>{
   await assert.rejects(f.ordinary.query('SELECT * FROM profitia_e1_authority.codespace_discovery_peer_bindings'),e=>e.code==='42501')
   await assert.rejects(f.ordinary.query("UPDATE profitia_e1_authority.codespace_discovery_peer_bindings SET status='ACTIVE'"),e=>e.code==='42501')
   await assert.rejects(f.ordinary.query('SET ROLE '+OWNER),e=>e.code==='42501')
   assert.equal((await f.ordinary.query("SELECT has_schema_privilege(current_user,'profitia_e1_authority','USAGE') AS allowed")).rows[0].allowed,false)
   await assert.rejects(f.controlled(c=>c.query('UPDATE profitia_e1_authority.codespace_discovery_peer_installation SET schema_digest=repeat(\'a\',64)')),e=>e.code==='42501')
  })
  await t.test('binding revocation/expiry and version changes are current, not cached',async()=>{
   const first=await f.query();await f.controlled(c=>c.query("UPDATE profitia_e1_authority.codespace_discovery_peer_bindings SET status='REVOKED'"));assert.equal(await f.query(),null)
   await f.controlled(c=>c.query("UPDATE profitia_e1_authority.codespace_discovery_peer_bindings SET status='ACTIVE',expires_at=clock_timestamp()-interval '1 second'"));assert.equal(await f.query(),null)
   await f.controlled(c=>c.query("UPDATE profitia_e1_authority.codespace_discovery_peer_bindings SET expires_at=clock_timestamp()+interval '45 minutes',source_ref='SYNTHETIC_UPDATED'"))
   const current=await f.query();assert(BigInt(current.binding.version)>BigInt(first.binding.version));assert.notEqual(current.binding.sourceRef,first.binding.sourceRef)
  })
  const withRollback=async action=>{await f.admin.query('BEGIN');try{await f.admin.query('SET LOCAL ROLE '+OWNER);await action(f.admin)}finally{await f.admin.query('ROLLBACK')}}
  await t.test('caller, receiver, fixed organisation and product drift fail closed',async()=>{
   const changes=["UPDATE profitia_e1_authority.source_components SET status='REVOKED' WHERE component_id='sg2-finder-private-preview'",
    "INSERT INTO profitia_services.runtime_bindings(login_role,binding_id,service_id,profile_id,deployment_id,configuration_version,status,source_ref,expires_at) VALUES('"+F+"',gen_random_uuid(),gen_random_uuid(),'SPENDGURU_SAAS','receiver-code','receiver-v1','ACTIVE','SYNTHETIC_ONLY',clock_timestamp()+interval '1 hour')",
    "GRANT USAGE ON SCHEMA profitia_services TO "+F,
    "GRANT EXECUTE ON FUNCTION profitia_services.runtime_descriptor() TO "+F,
    "UPDATE profitia_e1_authority.source_components SET deployment_id='changed' WHERE component_id='sg2-finder-private-preview'",
    "UPDATE profitia_services.runtime_bindings SET expires_at=clock_timestamp()-interval '1 second' WHERE login_role='"+C+"'",
    "UPDATE profitia_e1_authority.codespace_discovery_peer_bindings SET receiver_configuration_version='changed'",
    "UPDATE profitia_access.applications SET fixed_organisation_id='"+B+"' WHERE application_id='sg2-finder-private-preview'",
    "UPDATE profitia_access.organisations SET status='SUSPENDED' WHERE organisation_id='"+A+"'",
    "UPDATE profitia_access.product_grants SET features=ARRAY['market','forecast'] WHERE organisation_id='"+A+"'",
    "UPDATE profitia_access.product_grants SET expires_at=clock_timestamp()-interval '1 second' WHERE organisation_id='"+A+"'"]
   // See uncommitted drift as the ordinary session identity inside the private
   // test operator's transaction, then rollback all test-only data changes.
   for(const statement of changes){
    await withRollback(async c=>{await c.query(statement);await c.query('RESET ROLE');await c.query('SET SESSION AUTHORIZATION '+F);try{assert.equal(await f.query(c),null)}finally{await c.query('RESET SESSION AUTHORIZATION');await c.query('SET LOCAL ROLE '+OWNER)}})
   }
   assert(await f.query())
  })
  await t.test('catalog changes to new RLS, ACL, policy or function configuration deny',async()=>{
   for(const statement of[
    'ALTER TABLE profitia_e1_authority.codespace_discovery_peer_bindings NO FORCE ROW LEVEL SECURITY',
    'CREATE POLICY unaccepted ON profitia_e1_authority.codespace_discovery_peer_bindings FOR SELECT TO PUBLIC USING(true)',
    'GRANT SELECT ON profitia_e1_authority.codespace_discovery_peer_bindings TO '+F,
    'GRANT EXECUTE ON FUNCTION '+signature+' TO peer_outsider',
    "ALTER FUNCTION "+signature+" SET search_path='public'",
    'ALTER TABLE profitia_access.product_grants NO FORCE ROW LEVEL SECURITY',
   ])await withRollback(async c=>{await c.query(statement);await c.query('RESET ROLE');await c.query('SET SESSION AUTHORIZATION '+F);try{assert.equal(await f.query(c),null)}finally{await c.query('RESET SESSION AUTHORIZATION');await c.query('SET LOCAL ROLE '+OWNER)}})
   assert(await f.query())
  })
  await t.test('privileged caller membership or ordinary-role attribute drift deny',async()=>{
   for(const statement of['ALTER ROLE '+C+' INHERIT','GRANT '+OWNER+' TO '+C+' WITH INHERIT FALSE, SET FALSE','ALTER ROLE '+F+' INHERIT','ALTER ROLE '+F+' REPLICATION','ALTER ROLE '+F+' NOLOGIN','ALTER ROLE '+OWNER+' LOGIN','GRANT '+OWNER+' TO '+F+' WITH INHERIT FALSE, SET FALSE']){
    await f.admin.query('BEGIN')
    try{
     await f.admin.query(statement);await f.admin.query('SET SESSION AUTHORIZATION '+F)
     try { assert.equal(await f.query(f.admin),null) }
     catch(error){assert.equal(error.code,'42501')}
    }finally{await f.admin.query('ROLLBACK');await f.admin.query('RESET SESSION AUTHORIZATION')}
   }
   assert(await f.query())
  })
  await t.test('source references and duplicate active associations cannot widen enrollment',async()=>{
   for(const sourceRef of['x'.repeat(257),' bad ','line\nfeed'])await assert.rejects(f.controlled(c=>c.query('UPDATE profitia_e1_authority.codespace_discovery_peer_bindings SET source_ref=$1',[sourceRef])),e=>e.code==='23514')
   await assert.rejects(f.enroll(randomUUID()),e=>e.code==='23505')
   assert.equal((await f.admin.query('SELECT count(*)::int n FROM profitia_e1_authority.codespace_discovery_peer_bindings')).rows[0].n,1)
   assert(await f.query())
  })
  await t.test('Root fence serializes reader then revocation without lock inversion',async()=>{
   const writer=await f.connect('peer_fixture_operator');await f.ordinary.query('BEGIN');assert(await f.query())
   await writer.query('BEGIN');await writer.query('SET LOCAL ROLE '+OWNER);await writer.query("SET LOCAL lock_timeout='150ms'")
   await assert.rejects(writer.query("UPDATE profitia_e1_authority.codespace_discovery_peer_bindings SET status='REVOKED'"),e=>e.code==='55P03');await writer.query('ROLLBACK')
   assert(await f.query());await f.ordinary.query('COMMIT')
   await f.controlled(c=>c.query("UPDATE profitia_e1_authority.codespace_discovery_peer_bindings SET status='REVOKED'"));assert.equal(await f.query(),null)
   await f.controlled(c=>c.query("UPDATE profitia_e1_authority.codespace_discovery_peer_bindings SET status='ACTIVE'"))
  })
  await t.test('revocation first is visible when a blocked reader acquires the fence',async()=>{
   const writer=await f.connect('peer_fixture_operator'),reader=await f.connect(F)
   await writer.query('BEGIN');await writer.query('SET LOCAL ROLE '+OWNER);await writer.query("UPDATE profitia_e1_authority.codespace_discovery_peer_bindings SET status='REVOKED'")
   let completed=false;const pending=f.query(reader).then(v=>{completed=true;return v});await new Promise(r=>setTimeout(r,40));assert.equal(completed,false)
   await writer.query('COMMIT');assert.equal(await pending,null)
   await f.controlled(c=>c.query("UPDATE profitia_e1_authority.codespace_discovery_peer_bindings SET status='ACTIVE'"))
  })
  await t.test('receiver SERVICE classification is checked after waiting for the fence',async()=>{
   const writer=await f.connect('peer_fixture_operator'),reader=await f.connect(F)
   await writer.query('BEGIN');await writer.query('SET LOCAL ROLE '+OWNER)
   await writer.query("INSERT INTO profitia_services.runtime_bindings(login_role,binding_id,service_id,profile_id,deployment_id,configuration_version,status,source_ref,expires_at) VALUES($1,gen_random_uuid(),gen_random_uuid(),'SPENDGURU_SAAS','receiver-code','receiver-v1','ACTIVE','SYNTHETIC_ONLY',clock_timestamp()+interval '1 hour')",[F])
   let completed=false;const pending=f.query(reader).then(v=>{completed=true;return v});await new Promise(r=>setTimeout(r,40));assert.equal(completed,false)
   await writer.query('COMMIT');assert.equal(await pending,null)
   await f.controlled(c=>c.query('DELETE FROM profitia_services.runtime_bindings WHERE login_role=$1',[F]));assert(await f.query())
  })
  await t.test('expiry is evaluated after waiting for the authority fence',async()=>{
   const writer=await f.connect('peer_fixture_operator'),reader=await f.connect(F)
   await writer.query('BEGIN');await writer.query('SET LOCAL ROLE '+OWNER)
   await writer.query("UPDATE profitia_e1_authority.codespace_discovery_peer_bindings SET expires_at=clock_timestamp()+interval '100 milliseconds'")
   const pending=f.query(reader);await new Promise(r=>setTimeout(r,150));await writer.query('COMMIT');assert.equal(await pending,null)
   await f.controlled(c=>c.query("UPDATE profitia_e1_authority.codespace_discovery_peer_bindings SET expires_at=clock_timestamp()+interval '45 minutes'"))
  })
  await t.test('overlapping ordinary lookups keep their own route and transaction identity',async()=>{
   const left=await f.connect(F),right=await f.connect(F);await Promise.all([left.query('BEGIN'),right.query('BEGIN')])
   const[a,b]=await Promise.all([f.query(left),f.query(right,{path:prefix+'discovery-result',operation:'benchmark.discovery.read'})])
   assert.equal(a.operation,'benchmark.discovery.request');assert.equal(b.operation,'benchmark.discovery.read');assert.equal(a.organisationId,A);assert.equal(b.organisationId,A)
   assert.notEqual(a.transactionId,b.transactionId);assert.equal(a.binding.version,b.binding.version)
   await Promise.all([left.query('COMMIT'),right.query('COMMIT')])
  })
  await t.test('SourceHub/SQL013 and Forecasts/PCI behavior remains independent',async()=>{
   assert.deepEqual(await snapshot(),before)
   assert.equal((await snapshot()).sql013,before.sql013)
   for(const origin of[source,'https://forecasts-fixture-3671.app.github.dev','https://pci-fixture-3672.app.github.dev'])assert.equal((await f.ordinary.query('SELECT profitia_profile.codespace_stored_market_peer($1) AS peer',[origin])).rows[0].peer.organisationId,A)
   assert.equal((await f.ordinary.query('SELECT profitia_profile.codespace_stored_market_peer($1) AS peer',[source.replace('-3001.','-3002.')])).rows[0].peer,null)
   assert((await f.query()).binding.version!=='1')
  })
 }finally{await f.close()}
})
