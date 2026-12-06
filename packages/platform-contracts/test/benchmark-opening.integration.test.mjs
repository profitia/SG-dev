import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs'
import {createHash,randomUUID} from 'node:crypto'
import pg from '../../../apps/architecture-lab/node_modules/pg/lib/index.js'
import {postgresFixture,clerkFixture} from './fixtures/identity-profile-postgres.mjs'
import {createClerkIdentityAuthenticator} from '../src/identity-provider.mjs'
import {createPrivateOperationHost} from '../src/private-operation-host.mjs'
import {benchmarkOpeningResourceId,assertBenchmarkOpeningPublication,isOperationDenied} from '../src/operation-context.mjs'

const hash=v=>createHash('sha256').update(v).digest('hex')
test('ordinary native E1 host: presence, private cycle, audit rollback and fresh publication',{timeout:60000},async t=>{
  const db=await postgresFixture({pg,phoneParser:()=>assert.fail('No profile operation')})
  try{
    const user=randomUUID(),other=randomUUID(),org=randomUUID(),foreign=randomUUID(),f=clerkFixture('opening-user'),g=clerkFixture('other-user')
    db.binding.applicationId='spendguru'
    const sql=name=>fs.readFileSync(new URL('../migrations/access/'+name,import.meta.url),'utf8')
    const moduleSql=sql('002-module-scope.sql'),auditSql=sql('003-module-audit.sql')
    await db.admin.query('BEGIN')
    await db.admin.query("INSERT INTO profitia_access.applications VALUES('spendguru','ACTIVE',NULL);UPDATE profitia_access.runtime_bindings SET application_id='spendguru' WHERE login_role='identity_b1_runtime'")
    for(const [u,o,subject]of [[user,org,f.subject],[other,foreign,g.subject]]){
      await db.admin.query("INSERT INTO profitia_access.accounts VALUES($1,'ACTIVE',1)",[u])
      await db.admin.query("INSERT INTO profitia_access.external_identities VALUES($1,$2,$3,$4,'ACTIVE',1,'SYNTHETIC',clock_timestamp()+interval '1 hour')",[randomUUID(),f.issuer,subject,u])
      await db.admin.query("INSERT INTO profitia_access.organisations VALUES($1,'ACTIVE',1)",[o])
      await db.admin.query("INSERT INTO profitia_access.memberships VALUES($1,$2,'ACTIVE',1,'SYNTHETIC',clock_timestamp()+interval '1 hour')",[o,u])
      await db.admin.query("INSERT INTO profitia_access.product_grants VALUES('spendguru',$1,'SPENDGURU',ARRAY['benchmark','market'],'ACTIVE',1,'CONTRACT','SYNTHETIC',clock_timestamp()+interval '1 hour')",[o])
      await db.admin.query("INSERT INTO profitia_access.permission_grants VALUES($1,'spendguru',$2,$3,'ALLOW','knowledge.read','market',NULL)",[randomUUID(),o,u])
    }
    await db.admin.query(moduleSql);await db.admin.query(auditSql)
    await db.admin.query("INSERT INTO profitia_modules.installation VALUES(true,'1.0.0',$1)",[hash(moduleSql)])
    await db.admin.query("INSERT INTO profitia_modules.audit_installation VALUES(true,'1.0.0',$1,'SYNTHETIC')",[hash(auditSql)])
    await db.admin.query("INSERT INTO profitia_modules.application_bindings VALUES('spendguru','benchmark',$1,'ACTIVE',1,'SYNTHETIC',clock_timestamp()+interval '1 hour')",[randomUUID()])
    await db.admin.query(`GRANT USAGE ON SCHEMA profitia_modules TO identity_b1_runtime;
      GRANT EXECUTE ON FUNCTION profitia_modules.runtime_descriptor(),profitia_modules.bind_scope(text),profitia_modules.scope_allows(text,uuid,uuid),profitia_modules.audit_descriptor() TO identity_b1_runtime;
      CREATE SCHEMA benchmark_opening_fixture AUTHORIZATION profitia_access_owner;
      CREATE TABLE benchmark_opening_fixture.cycles(run_id uuid PRIMARY KEY,user_id uuid NOT NULL,organisation_id uuid NOT NULL,opening_id text NOT NULL,series_id text NOT NULL);
      ALTER TABLE benchmark_opening_fixture.cycles ENABLE ROW LEVEL SECURITY;ALTER TABLE benchmark_opening_fixture.cycles FORCE ROW LEVEL SECURITY;
      CREATE POLICY controlled_owner ON benchmark_opening_fixture.cycles TO profitia_access_owner USING(true) WITH CHECK(true);
      CREATE POLICY own_cycle ON benchmark_opening_fixture.cycles TO identity_b1_runtime USING(profitia_access.scope_allows('spendguru',organisation_id,user_id)) WITH CHECK(profitia_access.scope_allows('spendguru',organisation_id,user_id));
      GRANT USAGE ON SCHEMA benchmark_opening_fixture TO identity_b1_runtime;GRANT SELECT,INSERT ON benchmark_opening_fixture.cycles TO identity_b1_runtime;`)
    await db.admin.query('COMMIT')
    const open=()=>({openingId:'finder_'+randomUUID(),seriesId:'bls_wpu101504',range:'1Y'})
    const request=(body,method='POST',client=f)=>new Request(client.origin+'/api/benchmark/open',{method,headers:{origin:client.origin,'content-type':'application/json'},...(method==='GET'?{}:{body:JSON.stringify(body)})})
    const options=(client=f)=>({binding:db.binding,benchmarkOpening:{contractVersion:'1.0.0'},module:{id:'benchmark',schemaDigest:hash(moduleSql),auditSchemaDigest:hash(auditSql)},
      application:{appId:'spendguru',profileId:'SPENDGURU_SAAS',environment:'development',organisationId:null,deploymentId:'SYNTHETIC',configurationVersion:'opening-v1',identityIssuer:f.issuer,features:['benchmark'],operations:['benchmark.history.open']},
      independentQuery:db.independentQuery,transact:db.transact,
      createAuthenticator:({resolveBinding})=>createClerkIdentityAuthenticator({client:client.client,application:{appId:'spendguru',environment:'development',issuer:client.issuer,authorizedParties:[client.origin]},resolveBinding}),
      readResources:async({request,scope})=>({resource:{id:benchmarkOpeningResourceId(request.payload),type:'benchmark_history_opening',dataClass:'OPERATION_AUDIT',environment:'development',ownerOrganisationId:scope.organisationId,ownerUserId:scope.userId,version:'benchmark-opening-intent-v1',projectionVersion:'benchmark-opening-receipt-v1'}}),
      projectOutput:v=>v})
    const input=(b,method='POST',organisationId=org,client=f)=>({contractId:'profitia.operation-context',contractVersion:'1.0.0',operation:'benchmark.history.open',organisationId,resourceId:benchmarkOpeningResourceId(b),payload:b,request:request(b,method,client)})
    const persist=async(c,tx)=>{const runId=randomUUID();await tx.query('INSERT INTO benchmark_opening_fixture.cycles VALUES($1,$2,$3,$4,$5)',[runId,c.actorId,c.organisationId,c.payload.openingId,c.payload.seriesId]);return{runId,actorId:c.actorId,organisationId:c.organisationId,openingId:c.payload.openingId,seriesId:c.payload.seriesId}}
    const count=async()=>Number((await db.admin.query('SELECT count(*) n FROM benchmark_opening_fixture.cycles')).rows[0].n)
    let receipt
    await t.test('actual ordinary SQL role commits one private receipt with no opening permission row',async()=>{
      const b=open(),out=await createPrivateOperationHost(options()).execute(input(b),persist);receipt=out.value
      assert.equal(await count(),1);assert.equal(receipt.actorId,user)
      assert.equal(Number((await db.admin.query("SELECT count(*) n FROM profitia_access.permission_grants WHERE operation='benchmark.history.open'")).rows[0].n),0)
      const phases=(await db.admin.query("SELECT phase FROM profitia_access.security_events WHERE decision_id=$1 ORDER BY event_id",[out.decisionId])).rows.map(x=>x.phase);assert.deepEqual(phases,['INTENT','OUTCOME'])
      assert.deepEqual((await db.pool.query('SELECT * FROM benchmark_opening_fixture.cycles')).rows,[])
      await assert.rejects(db.pool.query('INSERT INTO benchmark_opening_fixture.cycles VALUES($1,$2,$3,$4,$5)',[randomUUID(),user,org,'outside-root','bls_wpu101504']))
    })
    await t.test('GET, foreign organisation and disabled official account cannot reserve',async()=>{
      const host=createPrivateOperationHost(options());await assert.rejects(host.execute(input(open(),'GET'),persist))
      await assert.rejects(host.execute(input(open(),'POST',foreign),persist))
      f.banned=true;try{await assert.rejects(host.execute(input(open()),persist))}finally{f.banned=false}
      assert.equal(await count(),1)
    })
    await t.test('physical OUTCOME failure rolls back the ordinary cycle and retains audit failure',async()=>{
      await db.admin.query(`CREATE FUNCTION benchmark_opening_fixture.reject_outcome() RETURNS trigger LANGUAGE plpgsql AS $$BEGIN IF NEW.phase='OUTCOME' AND NEW.event->>'operation'='benchmark.history.open' THEN RAISE EXCEPTION 'SYNTHETIC_OUTCOME_FAILURE';END IF;RETURN NEW;END$$;
        CREATE TRIGGER opening_synthetic_outcome BEFORE INSERT ON profitia_access.security_events FOR EACH ROW EXECUTE FUNCTION benchmark_opening_fixture.reject_outcome()`)
      try{await assert.rejects(createPrivateOperationHost(options()).execute(input(open()),persist),e=>isOperationDenied(e)&&e.reasonCode==='AUDIT_UNAVAILABLE');assert.equal(await count(),1)}
      finally{await db.admin.query('DROP TRIGGER opening_synthetic_outcome ON profitia_access.security_events;DROP FUNCTION benchmark_opening_fixture.reject_outcome()')}
    })
    await t.test('module expiry during the same real transaction rolls back its receipt',async()=>{
      await db.admin.query("UPDATE profitia_modules.application_bindings SET expires_at=clock_timestamp()+interval '350 milliseconds'")
      try{await assert.rejects(createPrivateOperationHost(options()).execute(input(open()),async(c,tx)=>{const v=await persist(c,tx);await tx.query('SELECT pg_sleep(0.5)');return v}));assert.equal(await count(),1)}
      finally{await db.admin.query("UPDATE profitia_modules.application_bindings SET expires_at=clock_timestamp()+interval '1 hour'")}
    })
    await t.test('publication reauthenticates, binds the confirmed version and denies revoked membership',async()=>{
      const o=options();delete o.benchmarkOpening;o.application={...o.application,features:['market'],operations:['knowledge.read']}
      o.readResources=async()=>({resource:{id:'market-history:'+receipt.seriesId,type:'market_knowledge',dataClass:'SHARED_KNOWLEDGE',environment:'development',ownerOrganisationId:null,ownerUserId:null,approvedSharedProjection:true,version:'sg2-stored-market-preview-v1',projectionVersion:'sg2-stored-market-preview-v1'}})
      o.projectOutput=(v,c)=>{assertBenchmarkOpeningPublication({receipt,context:c,verifiedVersion:'revision:2',storedVersion:v.version});return v}
      const i={...input(open(),'GET'),operation:'knowledge.read',resourceId:'market-history:'+receipt.seriesId,payload:{seriesName:receipt.seriesId,range:'1Y'}}
      const host=createPrivateOperationHost(o),read=async(c,tx)=>{const row=(await tx.query('SELECT run_id FROM benchmark_opening_fixture.cycles WHERE run_id=$1',[receipt.runId])).rows[0];assert.equal(row.run_id,receipt.runId);return{version:'revision:2'}}
      const prior=f.calls.filter(x=>x==='sdk').length;assert.equal((await host.execute(i,read)).value.version,'revision:2');assert.equal(f.calls.filter(x=>x==='sdk').length,prior+1)
      await assert.rejects(host.execute(i,async()=>({version:'revision:1'})))
      await db.admin.query("UPDATE profitia_access.memberships SET status='SUSPENDED' WHERE user_id=$1 AND organisation_id=$2",[user,org])
      try{await assert.rejects(host.execute(i,()=>assert.fail('Revoked publication cannot read')))}finally{await db.admin.query("UPDATE profitia_access.memberships SET status='ACTIVE' WHERE user_id=$1 AND organisation_id=$2",[user,org])}
      assert.equal(await count(),1)
    })
  }finally{await db.close()}
})
