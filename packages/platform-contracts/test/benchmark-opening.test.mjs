import assert from 'node:assert/strict'
import test from 'node:test'
import {randomUUID} from 'node:crypto'
import {createOperationExecutor,OPERATION_CONTRACT,IMPLEMENTED_OPERATIONS,BENCHMARK_OPENING_ROOT_CONTRACT,BENCHMARK_OPENING_CONTRACT,
  BENCHMARK_OPENING_OPERATION,benchmarkOpeningResourceId,readBenchmarkOpening,assertBenchmarkOpeningPublication,benchmarkOpeningSourceDigest,isOperationDenied} from '../src/operation-context.mjs'
import {createPrivateOperationHost,BENCHMARK_OPENING_HOST_CONTRACT} from '../src/private-operation-host.mjs'

const user='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',org='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'
const opening=()=>({openingId:'finder_'+randomUUID(),seriesId:'bls_wpu101504',range:'1Y'})
function fixture(){
  let time=Date.parse('2026-12-06T12:00:00Z')
  const expires=()=>new Date(time+60000).toISOString(),body=opening(),events=[],committed=[]
  const actor={kind:'HUMAN',actorId:user,userId:user,proofRef:'synthetic-official-proof',issuer:'https://synthetic.clerk.test',audience:'spendguru',environment:'development',expiresAt:expires()}
  const application={appId:'spendguru',profileId:'SPENDGURU_SAAS',environment:'development',organisationId:null,deploymentId:'synthetic',configurationVersion:'opening-v1',identityIssuer:actor.issuer,features:['benchmark'],operations:[BENCHMARK_OPENING_OPERATION]}
  const state={applicationId:'spendguru',environment:'development',policyVersion:'1',usagePolicy:'NOT_APPLICABLE',
    access:{type:'MEMBERSHIP',actorId:user,organisationId:org,status:'ACTIVE',version:'1',sourceRef:'synthetic-membership',expiresAt:expires(),permissions:[],denies:[]},
    resource:{id:benchmarkOpeningResourceId(body),type:'benchmark_history_opening',dataClass:'OPERATION_AUDIT',environment:'development',ownerOrganisationId:org,ownerUserId:user,version:'benchmark-opening-intent-v1',projectionVersion:'benchmark-opening-receipt-v1'},
    products:[{product:'SPENDGURU',features:['benchmark','market'],organisationId:org,environment:'development',applicationId:'spendguru',status:'ACTIVE',version:'1',sourceRef:'synthetic-entitlement',source:'CONTRACT',expiresAt:expires()}]}
  const module={moduleId:'benchmark',moduleBindingId:randomUUID(),version:'1',sourceRef:'synthetic-module',expiresAt:expires(),transactionId:'42',moduleSchemaDigest:'a'.repeat(64),auditSchemaDigest:'b'.repeat(64)}
  const control={failIntent:false,failOutcome:false,project:v=>v,active:true,beforeAuth:()=>{},afterIntent:()=>{}}
  let authCalls=0,actionCalls=0,transactions=0
  const options={application,benchmarkOpening:{contractVersion:'1.0.0'},now:()=>time,
    authenticate:async()=>{authCalls++;await control.beforeAuth();return control.active?structuredClone(actor):null},
    recordAudit:async e=>{if(e.phase==='INTENT'&&control.failIntent)throw Error('synthetic audit unavailable');events.push(e);if(e.phase==='INTENT')control.afterIntent()},
    withTransaction:async(_,run)=>{transactions++;const pending=[];const value=await run({state,transaction:pending,transactionalEffects:true,outputBoundaryVersion:state.resource.projectionVersion,moduleEvidence:module,
      reserveUsage:async()=>assert.fail('Opening cannot reserve a quota or dispatch'),recordOutcome:async e=>{if(control.failOutcome)throw Error('synthetic outcome unavailable');pending.push(e)},projectOutput:async(v,c)=>control.project(v,c)});committed.push(...pending);return value}}
  const request=(method='POST',headers={},value=body)=>new Request('https://sg2.fixture.test/api/benchmark/open',{method,headers:{origin:'https://sg2.fixture.test','content-type':'application/json',...headers},...(method==='GET'?{}:{body:JSON.stringify(value)})})
  const input=(req=request())=>({contractId:'profitia.operation-context',contractVersion:'1.0.0',operation:BENCHMARK_OPENING_OPERATION,organisationId:org,resourceId:state.resource.id,payload:body,request:req})
  const receipt={actorId:user,organisationId:org,seriesId:body.seriesId,openingId:body.openingId,runId:randomUUID()}
  const action=async(_,tx)=>{actionCalls++;tx.push({cycle:receipt.runId});return structuredClone(receipt)}
  return {options,state,body,actor,module,events,committed,control,request,input,receipt,action,advance:ms=>{time+=ms},counts:()=>({authCalls,actionCalls,transactions})}
}
const denied=(reason)=>error=>isOperationDenied(error)&&(!reason||error.reasonCode===reason)
test('opening is explicit additive adoption; base catalogue and version remain unchanged',()=>{
  const f=fixture();assert.equal(OPERATION_CONTRACT.implementation,'1.0.0-candidate.16');assert(!IMPLEMENTED_OPERATIONS.includes(BENCHMARK_OPENING_OPERATION))
  assert.throws(()=>createOperationExecutor({...f.options,benchmarkOpening:undefined}),TypeError)
  assert.equal(createOperationExecutor(f.options).contract,BENCHMARK_OPENING_ROOT_CONTRACT)
  assert.deepEqual(BENCHMARK_OPENING_CONTRACT,{id:'profitia.benchmark-history-opening',version:'1.0.0'})
})
test('current module/product presence admits one local cycle without an operation grant or quota',async()=>{
  const f=fixture();const result=await createOperationExecutor(f.options).execute(f.input(),f.action)
  assert.equal(result.contractId,'profitia.operation-context');assert.deepEqual(result.value,f.receipt);assert(Object.isFrozen(result.value))
  assert.equal(f.state.access.permissions.length,0);assert.equal(f.counts().actionCalls,1);assert.equal(f.committed.filter(v=>v.cycle).length,1)
  assert.equal(f.events.filter(e=>e.phase==='INTENT').length,1);assert.equal(f.committed.filter(e=>e.phase==='OUTCOME').length,1)
  assert.equal(f.events[0].effect,'WRITE');assert.equal(f.events[0].resourceType,'benchmark_history_opening')
})
for(const adoption of [null,false,{}, {contractVersion:'2.0.0'},{contractVersion:'1.0.0',allow:true}])test('malformed adoption cannot enable opening '+JSON.stringify(adoption),()=>{
  assert.throws(()=>createOperationExecutor({...fixture().options,benchmarkOpening:adoption}),TypeError)
})
for(const change of [{appId:'another-app'},{environment:'staging'},{environment:'production'},{features:['market']},{operations:[BENCHMARK_OPENING_OPERATION,'knowledge.read']}])test('isolated adoption rejects incompatible application '+JSON.stringify(change),()=>{
  const f=fixture();assert.throws(()=>createOperationExecutor({...f.options,application:{...f.options.application,...change}}),TypeError)
})
for(const [method,headers]of [['GET',{}],['HEAD',{}],['POST',{purpose:'prefetch'}],['POST',{'sec-purpose':'prefetch;prerender'}],['POST',{'next-router-prefetch':'1'}],['POST',{'x-middleware-prefetch':'1'}],['POST',{origin:'https://foreign.test'}],['POST',{'content-type':'text/plain'}]])test('non-conscious request cannot authenticate or reserve '+method+JSON.stringify(headers),async()=>{
  const f=fixture();const req=method==='HEAD'?new Request('https://sg2.fixture.test/api/benchmark/open',{method}):f.request(method,headers)
  await assert.rejects(createOperationExecutor(f.options).execute(f.input(req),f.action),denied('CONTEXT_INVALID'));assert.equal(f.counts().authCalls,0);assert.equal(f.counts().actionCalls,0)
})
for(const mutate of [v=>({...v,actorId:user}),v=>({...v,organisationId:org}),v=>({...v,runId:randomUUID()}),v=>({...v,source:{allow:true}}),v=>({...v,openingId:'not-an-opening'}),v=>({...v,seriesId:' '})])test('closed request body does not accept caller authority or invalid selectors '+mutate,async()=>{
  const f=fixture();const value=mutate(f.body),i={...f.input(f.request('POST',{},value)),payload:value}
  await assert.rejects(createOperationExecutor(f.options).execute(i,f.action),denied('CONTEXT_INVALID'));assert.equal(f.counts().actionCalls,0)
})
test('HTTP body cannot differ from the native bound payload',async()=>{
  const f=fixture();await assert.rejects(createOperationExecutor(f.options).execute(f.input(f.request('POST',{}, {...f.body,seriesId:'other'})),f.action),denied('CONTEXT_INVALID'))
})
test('opening and receipt validators reject accessor authority and prototype tricks',async()=>{
  const f=fixture(),value={...f.body};Object.defineProperty(value,'seriesId',{enumerable:true,get:()=>f.body.seriesId});assert.throws(()=>readBenchmarkOpening(value),TypeError)
  const receipt={...f.receipt};Object.defineProperty(receipt,'actorId',{enumerable:true,get:()=>user})
  await assert.rejects(createOperationExecutor(f.options).execute(f.input(),async()=>receipt),denied('RESOURCE_SCOPE_MISMATCH'))
})
for(const [label,mutate]of [
  ['membership revoked',f=>{f.state.access.status='REVOKED'}],['organisation mismatch',f=>{f.state.access.organisationId=randomUUID()}],
  ['product revoked',f=>{f.state.products[0].status='REVOKED'}],['feature absent',f=>{f.state.products[0].features=['market']}],
  ['foreign resource organisation',f=>{f.state.resource.ownerOrganisationId=randomUUID()}],['foreign resource user',f=>{f.state.resource.ownerUserId=randomUUID()}],
  ['foreign module',f=>{f.module.moduleId='category'}],['expired module',f=>{f.module.expiresAt='2000-01-01T00:00:00Z'}],
  ['wrong resource',f=>{f.state.resource.id='other'}],['foreign projection',f=>{f.state.resource.projectionVersion='other'}],
  ['fixed quota supplied',f=>{f.state.usagePolicy='PRODUCT_POLICY'}],['no current identity',f=>{f.control.active=false}],
])test('opening fails closed: '+label,async()=>{const f=fixture();mutate(f);await assert.rejects(createOperationExecutor(f.options).execute(f.input(),f.action),denied());assert.equal(f.counts().actionCalls,0);assert.equal(f.committed.length,0)})
test('SERVICE cannot enter the HUMAN transaction',async()=>{
  const f=fixture();f.options.authenticate=async()=>({...f.actor,kind:'SERVICE',userId:undefined,serviceId:user});await assert.rejects(createOperationExecutor(f.options).execute(f.input(),f.action),denied('DELEGATION_INVALID'));assert.equal(f.counts().transactions,0)
})
test('explicit denial overrides presence without requiring a positive operation grant',async()=>{
  const f=fixture();f.state.access.denies.push({operation:BENCHMARK_OPENING_OPERATION,feature:'benchmark',resourceId:null})
  await assert.rejects(createOperationExecutor(f.options).execute(f.input(),f.action),denied('EXPLICIT_DENY'));assert.equal(f.counts().actionCalls,0)
})
test('input mutation cannot substitute another request or organisation across authentication',async()=>{
  const f=fixture(),i=f.input();let seen
  f.options.authenticate=async req=>{seen=req;i.request=f.request();i.organisationId=randomUUID();i.resourceId='other';i.payload.seriesId='forged';return f.actor}
  const original=i.request;const result=await createOperationExecutor(f.options).execute(i,f.action)
  assert.equal(seen,original);assert.equal(result.value.organisationId,org);assert.equal(result.value.seriesId,'bls_wpu101504')
})
test('header mutation during identity or after INTENT cannot reserve a cycle',async()=>{
  for(const phase of ['identity','intent']){const f=fixture(),req=f.request();f.control[phase==='identity'?'beforeAuth':'afterIntent']=()=>req.headers.set('authorization','synthetic-mutated-proof')
    await assert.rejects(createOperationExecutor(f.options).execute(f.input(req),f.action),denied('CONTEXT_INVALID'));assert.equal(f.counts().actionCalls,0);assert.equal(f.committed.length,0)}
})
for(const phase of ['failIntent','failOutcome'])test('audit failure rolls back the cycle: '+phase,async()=>{
  const f=fixture();f.control[phase]=true;await assert.rejects(createOperationExecutor(f.options).execute(f.input(),f.action),denied('AUDIT_UNAVAILABLE'));assert.equal(f.committed.length,0)
})
test('expiry after callback withholds receipt and rolls back the local effect',async()=>{
  const f=fixture();await assert.rejects(createOperationExecutor(f.options).execute(f.input(),async(c,tx)=>{const v=await f.action(c,tx);f.advance(61000);return v}),denied());assert.equal(f.committed.length,0)
})
for(const change of [{actorId:'foreign'},{organisationId:'foreign'},{seriesId:'foreign'},{openingId:'foreign'},{runId:'client-correlation'},{history:[]}])test('a cycle receipt cannot substitute authority or publish data '+JSON.stringify(change),async()=>{
  const f=fixture();await assert.rejects(createOperationExecutor(f.options).execute(f.input(),async()=>({...f.receipt,...change})),denied('RESOURCE_SCOPE_MISMATCH'));assert.equal(f.committed.length,0)
})
test('projector cannot replace the persisted run with another valid UUID',async()=>{
  const f=fixture();f.control.project=v=>({...v,runId:randomUUID()});await assert.rejects(createOperationExecutor(f.options).execute(f.input(),f.action),denied('RESOURCE_SCOPE_MISMATCH'));assert.equal(f.committed.length,0)
})
test('publication binds a separate fresh native read to the same person, organisation, series and version',async()=>{
  const f=fixture();const admitted=await createOperationExecutor(f.options).execute(f.input(),f.action)
  f.options.application={...f.options.application,features:['market'],operations:['knowledge.read']};delete f.options.benchmarkOpening
  f.state.access.permissions=[{operation:'knowledge.read',feature:'market',resourceId:null}]
  f.state.resource={...f.state.resource,id:'market-history:'+f.body.seriesId,type:'market_knowledge',dataClass:'SHARED_KNOWLEDGE',ownerOrganisationId:null,ownerUserId:null,approvedSharedProjection:true,version:'sg2-stored-market-preview-v1',projectionVersion:'sg2-stored-market-preview-v1'}
  const input={...f.input(new Request('https://sg2.fixture.test/api/preview')),operation:'knowledge.read',resourceId:f.state.resource.id,payload:{seriesName:f.body.seriesId,range:'1Y'}}
  const check=context=>assertBenchmarkOpeningPublication({receipt:admitted.value,context,verifiedVersion:'revision:2',storedVersion:'revision:2'})
  await createOperationExecutor(f.options).execute(input,async c=>{check(c);for(const patch of [{actorId:'foreign'},{organisationId:'foreign'},{resourceId:'market-history:foreign'}])assert.throws(()=>check({...c,...patch}),TypeError)
    assert.throws(()=>assertBenchmarkOpeningPublication({receipt:admitted.value,context:c,verifiedVersion:'revision:2',storedVersion:'revision:1'}),TypeError);return {version:'revision:2'}})
  assert.equal(f.counts().authCalls,2)
  f.control.active=false;await assert.rejects(createOperationExecutor(f.options).execute(input,async()=>assert.fail('Revoked publication cannot disclose')),denied('UNVERIFIED_IDENTITY'))
})
test('native host uses explicit closed adoption, without a new ledger or provider adapter',()=>{
  const f=fixture(),unexpected=()=>assert.fail('Constructor I/O'),binding={applicationId:'spendguru',environment:'development',projectId:'synthetic',branchId:'synthetic',databaseName:'synthetic',role:'synthetic',schemaDigest:'a'.repeat(64)}
  const o={application:f.options.application,binding,benchmarkOpening:{contractVersion:'1.0.0'},module:{id:'benchmark',schemaDigest:'a'.repeat(64),auditSchemaDigest:'b'.repeat(64)},independentQuery:unexpected,transact:unexpected,createAuthenticator:unexpected,readResources:unexpected,projectOutput:unexpected}
  const host=createPrivateOperationHost(o);assert.equal(host.contract,BENCHMARK_OPENING_ROOT_CONTRACT);assert.equal(host.hostContract,BENCHMARK_OPENING_HOST_CONTRACT)
  for(const key of ['requestLedger','prepareInputs','sourceDelivery','reportAdmission'])assert.throws(()=>createPrivateOperationHost({...o,[key]:{}}),TypeError)
})
test('the opening implementation has an independent complete source fingerprint',async()=>assert.match(await benchmarkOpeningSourceDigest(),/^[a-f0-9]{64}$/))
