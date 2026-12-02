import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {sdkSourceContext,CURRENT_SDK_SOURCE_RECORD} from './sdk-source-context.mjs'
const hash=x=>createHash('sha256').update(x).digest('hex')
const manifest='packages/platform-contracts/package.json',code='packages/platform-contracts/src/operation-context.mjs'
const extra='apps/example/app/[locale]/layout.tsx',receipt='apps/example/operation-integration.json',coverage='apps/example/source-record.json'
function fixture(){
 const oldReceipt='{"accepted":"original"}',oldCoverage=JSON.stringify({sourceDigests:{[manifest]:hash('old manifest'),[code]:hash('old code'),[extra]:hash('old view'),'AGENTS.md':hash('old agents')}})
 const current=new Map([[manifest,JSON.stringify({version:'1.38.0'})],[code,'new actual code'],[extra,'new actual view'],[receipt,oldReceipt],['AGENTS.md','new actual root instructions']])
 const historical=new Map([['a'.repeat(40)+':'+coverage,oldCoverage],['a'.repeat(40)+':'+receipt,oldReceipt],['a'.repeat(40)+':AGENTS.md','old agents'],['b'.repeat(40)+':AGENTS.md','second known tree'],
  ['a'.repeat(40)+':'+code,'old code'],['b'.repeat(40)+':'+code,'independent accepted code']])
 const record={schemaVersion:'1.0',scope:'CURRENT_SDK_SOURCE_INTEGRITY_ONLY',platformVersion:'1.38.0',
  runtimeActivated:false,permissionsChanged:false,providerCallsPerformed:false,deploymentPerformed:false,
  inputs:Object.fromEntries([...current].map(([p,v])=>[p,hash(v)])),baselines:{first:{sha:'a'.repeat(40)},second:{sha:'b'.repeat(40)}},
  coverageRecords:[{baseline:'first',path:coverage,sha256:hash(oldCoverage)}],retainedReceipts:{[receipt]:{baseline:'first',sha256:hash(oldReceipt)}},
  metadata:{sdkDigests:{operation:hash('new actual code')},optionalPackageDigests:{fresh:hash('new actual optional source')}}}
 let historicalReads=0
 const raw=p=>{if(p===CURRENT_SDK_SOURCE_RECORD)return Buffer.from(JSON.stringify(record));if(!current.has(p))throw Object.assign(Error('Absent'),{code:'ENOENT'});return Buffer.from(current.get(p))}
 const old=(sha,p)=>{historicalReads++;assert(historical.has(sha+':'+p));return Buffer.from(historical.get(sha+':'+p))}
 return{record,current,historical,raw,old,reads:()=>historicalReads,run:()=>sdkSourceContext(raw,old)}
}
test('current bytes and immutable historical views are separate, without projecting current source',()=>{
 const f=fixture(),v=f.run()
 assert.equal(v.metadata.sdkDigests.operation,hash('new actual code'))
 assert.equal(v.currentSourceDigests[extra],hash('new actual view'))
 assert.equal(v.baseline('first')(code).toString(),'old code')
 assert.equal(v.baseline('second')(code).toString(),'independent accepted code')
 const copy=v.baseline('first')(code);copy[0]=0
 assert.equal(v.baseline('first')(code).toString(),'old code')
 assert.throws(()=>{v.record.metadata.sdkDigests.operation='forged'})
 assert.throws(()=>v.baseline('undeclared'))
})
test('a changed current source fails before any historical view is read',()=>{
 const f=fixture();f.current.set(code,'substituted code')
 assert.throws(f.run,/current SDK source/);assert.equal(f.reads(),0)
})
test('current inputs are re-read after a prior successful verification',()=>{
 const f=fixture();f.run();f.current.set(extra,'changed after verification');assert.throws(f.run)
})
test('omitting a predecessor input cannot shrink the current source closure',()=>{
 const f=fixture();delete f.record.inputs[extra];assert.throws(f.run,/retained physical source coverage/)
})
test('historical source records and current retained receipts remain immutable',()=>{
 for(const change of [
  f=>f.historical.set('a'.repeat(40)+':'+coverage,'{}'),
  f=>{f.current.set(receipt,'{"accepted":"rewritten"}');f.record.inputs[receipt]=hash(f.current.get(receipt))},
  f=>f.historical.set('a'.repeat(40)+':'+receipt,'changed history')
 ]){const f=fixture();change(f);assert.throws(f.run)}
})
test('unsafe source paths, self-references and activation flags are refused',()=>{
 for(const path of ['../secret','/absolute','a/../secret','a\\secret','a/.git/config','a/.env.local','a/node_modules/private',CURRENT_SDK_SOURCE_RECORD]){
  const f=fixture();f.record.inputs[path]='a'.repeat(64);assert.throws(f.run)
 }
 for(const flag of ['runtimeActivated','permissionsChanged','providerCallsPerformed','deploymentPerformed']){const f=fixture();f.record[flag]=true;assert.throws(f.run)}
 const f=fixture();f.record.scope='RUNTIME_AUTHORITY';assert.throws(f.run)
})
test('an older SDK keeps its own unchanged verifier and never receives this current context',()=>{
 const f=fixture();f.current.set(manifest,JSON.stringify({version:'1.37.0'}))
 assert.equal(f.run(),null);assert.equal(f.reads(),0)
 assert.equal(sdkSourceContext(()=>{throw Object.assign(Error('missing record'),{code:'ENOENT'})},()=>assert.fail()),null)
})

test('full immutable Git views preserve absence as ENOENT without falling back to another tree',()=>{
 const missing='apps/example/absent-source.json'
 for(const message of ["' does not exist in ","' exists on disk, but not in "]){
  const f=fixture(),seen=[]
  const value=sdkSourceContext(f.raw,(sha,p)=>{
   if(p===missing){seen.push(sha);throw Object.assign(Error('missing Git path'),{status:128,stderr:"fatal: path '"+p+message+"'"+sha+"'"})}
   return f.old(sha,p)
  })
  assert.throws(()=>value.baseline('first')(missing),error=>error.code==='ENOENT')
  assert.deepEqual(seen,['a'.repeat(40)])
 }
})
test('other Git failures remain errors and cannot masquerade as an absent predecessor path',()=>{
 const f=fixture(),missing='apps/example/absent-source.json'
 const failure=Object.assign(Error('bad immutable object'),{status:128,stderr:'fatal: bad object'})
 const value=sdkSourceContext(f.raw,(sha,p)=>{if(p===missing)throw failure;return f.old(sha,p)})
 assert.throws(()=>value.baseline('first')(missing),error=>error===failure)
 assert.throws(()=>value.baseline('first')('../outside'))
})

test('root instruction files cannot disappear from the current physical closure',()=>{
 const f=fixture();delete f.record.inputs['AGENTS.md']
 assert.throws(f.run,/retained physical source coverage AGENTS.md/)
})
test('a missing-path message from an unknown full SHA cannot be accepted as genuine Git absence',()=>{
 const f=fixture(),missing='apps/example/absent-source.json',unknown='c'.repeat(40)
 f.record.baselines.unknown={sha:unknown}
 const failure=Object.assign(Error('unknown historical object'),{status:128,
  stderr:"fatal: path '"+missing+"' exists on disk, but not in '"+unknown+"'"})
 const value=sdkSourceContext(f.raw,(sha,p)=>{
  if(sha===unknown&&p===missing)throw failure
  return f.old(sha,p)
 })
 assert.throws(()=>value.baseline('unknown')(missing),error=>error===failure)
})

function continuationFixture(){
 const f=fixture(),added='apps/example/new-application-test.mjs'
 f.record.sourceSnapshotSha='c'.repeat(40)
 f.record.applicationInputContinuation={sourceSnapshotSha:'d'.repeat(40),baseAbsences:[added],inputs:{[extra]:hash('qualified successor view'),[added]:hash('qualified new test')}}
 return{...f,added,successor(){f.current.set(extra,'qualified successor view');f.current.set(added,'qualified new test')}}
}
test('a closed successor preserves both exact base CI and exact successor CI without projecting history',()=>{
 const f=continuationFixture(),base=f.run()
 assert.equal(base.record.sourceSnapshotSha,'c'.repeat(40))
 assert.equal(base.currentSourceDigests[extra],hash('new actual view'))
 f.successor();const next=f.run()
 assert.equal(next.record.sourceSnapshotSha,'d'.repeat(40))
 assert.equal(next.currentSourceDigests[extra],hash('qualified successor view'))
 assert.equal(next.currentSourceDigests[f.added],hash('qualified new test'))
 assert.equal(next.baseline('first')(code).toString(),'old code')
 assert.throws(()=>{next.record.applicationInputContinuation.inputs[extra]='forged'})
})
test('partial, mixed, missing or subsequently tampered successor bytes remain rejected',()=>{
 for(const mutate of [f=>f.current.set(extra,'unqualified third view'),f=>f.current.set(extra,'qualified successor view'),f=>{f.successor();f.current.set(f.added,'tampered test')},f=>{f.successor();f.current.set(code,'changed SDK')}]){
  const f=continuationFixture();mutate(f);assert.throws(f.run,/current SDK source/);assert.equal(f.reads(),0)
 }
 const f=continuationFixture();f.successor();f.run();f.current.set(f.added,'changed after verification');assert.throws(f.run)
})
test('a successor cannot shrink coverage, overlap the base or extend authority to other input classes',()=>{
 for(const mutate of [
  f=>delete f.record.applicationInputContinuation.inputs[extra],
  f=>{f.record.applicationInputContinuation.inputs[extra]=f.record.inputs[extra]},
  f=>{f.record.applicationInputContinuation.inputs[code]=hash('changed SDK')},
  f=>{f.record.applicationInputContinuation.inputs[receipt]=hash('rewritten receipt')},
  f=>{f.record.applicationInputContinuation.inputs['scripts/governance/new-rule.mjs']=hash('new rule')},
  f=>{f.record.applicationInputContinuation.inputs['apps/example/package.json']=hash('unreviewed manifest')},
  f=>{f.record.applicationInputContinuation.inputs['apps/example/.env.local']=hash('secret')},
  f=>{f.record.applicationInputContinuation.inputs[CURRENT_SDK_SOURCE_RECORD]=hash('self')},
  f=>{f.record.applicationInputContinuation.sourceSnapshotSha='invalid'},
  f=>{f.record.applicationInputContinuation.extraAuthority=true},
  f=>{f.record.applicationInputContinuation.inputs[extra]='invalid'},
 ]){const f=continuationFixture();mutate(f);assert.throws(f.run)}
})
test('application successor metadata never permits receipt, history or activation changes',()=>{
 for(const mutate of [
  f=>{f.record.runtimeActivated=true},
  f=>{f.successor();f.current.set(receipt,'rewritten receipt')},
  f=>{f.successor();f.historical.set('a'.repeat(40)+':'+receipt,'rewritten history')},
 ]){const f=continuationFixture();mutate(f);assert.throws(f.run)}
})

function hostManifestFixture(change=()=>{}){
 const f=continuationFixture(),manifest='apps/sg-runtime/package.json'
 const before={name:'host',scripts:{'test:operation-context':'original required suite'},dependencies:{next:'14.2.35'}}
 const after=structuredClone(before);after.scripts['test:operation-context']+=' && npm run test:runtime-build-contract';change(after)
 const a=JSON.stringify(before),b=JSON.stringify(after)
 f.record.inputs[manifest]=hash(a);f.current.set(manifest,a)
 f.historical.set('c'.repeat(40)+':'+manifest,a)
 f.record.applicationInputContinuation.inputs[manifest]=hash(b)
 return{...f,manifest,b,activate(){f.successor();f.current.set(manifest,b)}}
}
test('only the required test script may be appended to the SG2 host manifest',()=>{
 const f=hostManifestFixture();f.run();f.activate()
 assert.equal(f.run().currentSourceDigests[f.manifest],hash(f.b))
 for(const change of [p=>p.dependencies.next='other',p=>p.scripts.install='unreviewed hook',p=>p.scripts['test:operation-context']='skip original suite']){
  const g=hostManifestFixture(change);g.activate();assert.throws(g.run)
 }
})
test('base view refuses every present successor-only path and every changed existing base test',()=>{
 for(const content of ['tampered new test','qualified new test']){
  const f=continuationFixture();f.current.set(f.added,content);assert.throws(f.run,/current SDK source/)
 }
 const oldTest='apps/example/existing-test.mjs'
 for(const content of ['arbitrary test','qualified successor test',null]){
  const f=continuationFixture();f.record.inputs[oldTest]=hash('qualified base test');f.current.set(oldTest,'qualified base test')
  f.record.applicationInputContinuation.inputs[oldTest]=hash('qualified successor test');f.run()
  if(content===null)f.current.delete(oldTest);else f.current.set(oldTest,content)
  assert.throws(f.run,/current SDK source/)
 }
})
test('base absence constraints are complete, unique and fail closed on read errors',()=>{
 for(const change of [f=>f.record.applicationInputContinuation.baseAbsences=[],f=>f.record.applicationInputContinuation.baseAbsences.push(f.added),f=>f.record.applicationInputContinuation.baseAbsences.push(extra)]){
  const f=continuationFixture();change(f);assert.throws(f.run,/base absence/)
 }
 const f=continuationFixture(),failure=Object.assign(Error('read forbidden'),{code:'EACCES'})
 assert.throws(()=>sdkSourceContext(p=>{if(p===f.added)throw failure;return f.raw(p)},f.old),e=>e===failure)
})

test('common current-source mismatches retain their precise path before alternate or historical reads',()=>{
 for(const successor of [false,true]){
  const f=continuationFixture();if(successor)f.successor()
  f.current.set(code,'altered immutable SDK source')
  const reads=[]
  assert.throws(()=>sdkSourceContext(p=>{reads.push(p);return f.raw(p)},f.old),
   error=>error.code==='ERR_ASSERTION'&&error.message.startsWith('current SDK source '+code))
  assert(!reads.includes(extra)&&!reads.includes(f.added));assert.equal(f.reads(),0)
 }
})
test('common input read failures propagate the original error before alternate or historical reads',()=>{
 for(const successor of [false,true])for(const name of [code,receipt])for(const errorCode of ['ENOENT','EACCES']){
  const f=continuationFixture();if(successor)f.successor()
  const failure=Object.assign(Error('synthetic original read failure'),{code:errorCode}),reads=[]
  assert.throws(()=>sdkSourceContext(p=>{reads.push(p);if(p===name)throw failure;return f.raw(p)},f.old),
   error=>error===failure)
  assert(!reads.includes(extra)&&!reads.includes(f.added));assert.equal(f.reads(),0)
 }
})


// New exact SourceAuth policy cases only; all earlier cases remain unchanged.
function exactIdentityContinuationFixture(){
 const f=fixture(),next={
 "apps/identity-runtime/src/account-page.ts": "dd46ea898fb75c40e7a33535dcdcd865dc68b2e0b821435ed6040a019ff5a806",
 "apps/identity-runtime/src/account-provisioning.ts": "79e168641afd506f55bbdf258fc5dbb18bb379bd0aea5a387e153787391f70c2",
 "apps/identity-runtime/test/account-page.test.mjs": "28cef9f172c2324ccf6948a4eec53d3e865cac788d18bb83a9357e821f9d1bbc",
 "apps/identity-runtime/test/account-provisioning.test.mjs": "af16bb64ea0886f10aacde6e8ba8a4cdf70ce077157a96ef98115a4344ce5798",
 "packages/platform-contracts/src/identity-provisioning.mjs": "fd8e498a492acd7418fe72a8e3d483c0be10c4a0feaedfafb1612eb4165d0085",
 "packages/platform-contracts/src/identity-renewal.mjs": "ba6148b1a0daefc6a3a8270b214ab7b87a9e7a6cd0970f39ba4b9083e5de6a51"
}
 f.record.sourceSnapshotSha='c'.repeat(40)
 f.record.reviewedSdkInputContinuation={"baseSha": "f75c6a5a170dd4b6597f67ab9790722657a1ef35", "recordId": "identity-existing-account-policy-denial-20261122", "scope": "SOURCE_VALIDATION_ONLY", "sourceSha": "e8a99f5e0498c5699eeef411037c90e7426ebc06", "taskId": "ARCH-REGISTRATION-AUTH-REPAIR-20261118"}
 f.record.applicationInputContinuation={sourceSnapshotSha:'e8a99f5e0498c5699eeef411037c90e7426ebc06',baseAbsences:[],inputs:{...next}}
 for(const p of Object.keys(next)){const value='synthetic accepted base '+p;f.current.set(p,value);f.record.inputs[p]=hash(value)}
 return f
}
test('exact Identity SDK admission preserves the complete base without granting runtime authority',()=>{
 const f=exactIdentityContinuationFixture(),v=f.run()
 assert.equal(v.record.sourceSnapshotSha,'c'.repeat(40))
 assert.equal(v.record.runtimeActivated,false);assert.equal(v.record.permissionsChanged,false)
 assert.equal(v.record.providerCallsPerformed,false);assert.equal(v.record.deploymentPerformed,false)
 assert.equal(v.baseline('first')(code).toString(),'old code')
})
test('exact Identity SDK admission rejects changed source identity, scope, paths and every postimage',()=>{
 const changes=[
  f=>delete f.record.reviewedSdkInputContinuation,
  f=>{f.record.reviewedSdkInputContinuation.recordId='other'},
  f=>{f.record.reviewedSdkInputContinuation.taskId='other'},
  f=>{f.record.reviewedSdkInputContinuation.sourceSha='a'.repeat(40)},
  f=>{f.record.reviewedSdkInputContinuation.baseSha='b'.repeat(40)},
  f=>{f.record.reviewedSdkInputContinuation.scope='RUNTIME_AUTHORITY'},
  f=>{f.record.reviewedSdkInputContinuation.extra=true},
  f=>{f.record.applicationInputContinuation.sourceSnapshotSha='d'.repeat(40)},
  f=>{f.record.applicationInputContinuation.baseAbsences=[extra]},
  f=>{f.record.applicationInputContinuation.inputs[code]=hash('other SDK')},
  f=>{delete f.record.applicationInputContinuation},
  ...Object.keys({
 "apps/identity-runtime/src/account-page.ts": "dd46ea898fb75c40e7a33535dcdcd865dc68b2e0b821435ed6040a019ff5a806",
 "apps/identity-runtime/src/account-provisioning.ts": "79e168641afd506f55bbdf258fc5dbb18bb379bd0aea5a387e153787391f70c2",
 "apps/identity-runtime/test/account-page.test.mjs": "28cef9f172c2324ccf6948a4eec53d3e865cac788d18bb83a9357e821f9d1bbc",
 "apps/identity-runtime/test/account-provisioning.test.mjs": "af16bb64ea0886f10aacde6e8ba8a4cdf70ce077157a96ef98115a4344ce5798",
 "packages/platform-contracts/src/identity-provisioning.mjs": "fd8e498a492acd7418fe72a8e3d483c0be10c4a0feaedfafb1612eb4165d0085",
 "packages/platform-contracts/src/identity-renewal.mjs": "ba6148b1a0daefc6a3a8270b214ab7b87a9e7a6cd0970f39ba4b9083e5de6a51"
}).flatMap(p=>[
   f=>{f.record.applicationInputContinuation.inputs[p]='0'.repeat(64)},
   f=>{delete f.record.applicationInputContinuation.inputs[p]},
   f=>{delete f.record.inputs[p]}
  ])
 ]
 for(const change of changes){const f=exactIdentityContinuationFixture();change(f);assert.throws(f.run);assert.equal(f.reads(),0)}
})
test('exact Identity SDK admission still rejects physical substitution before reading history',()=>{
 for(const p of Object.keys({
 "apps/identity-runtime/src/account-page.ts": "dd46ea898fb75c40e7a33535dcdcd865dc68b2e0b821435ed6040a019ff5a806",
 "apps/identity-runtime/src/account-provisioning.ts": "79e168641afd506f55bbdf258fc5dbb18bb379bd0aea5a387e153787391f70c2",
 "apps/identity-runtime/test/account-page.test.mjs": "28cef9f172c2324ccf6948a4eec53d3e865cac788d18bb83a9357e821f9d1bbc",
 "apps/identity-runtime/test/account-provisioning.test.mjs": "af16bb64ea0886f10aacde6e8ba8a4cdf70ce077157a96ef98115a4344ce5798",
 "packages/platform-contracts/src/identity-provisioning.mjs": "fd8e498a492acd7418fe72a8e3d483c0be10c4a0feaedfafb1612eb4165d0085",
 "packages/platform-contracts/src/identity-renewal.mjs": "ba6148b1a0daefc6a3a8270b214ab7b87a9e7a6cd0970f39ba4b9083e5de6a51"
})){
  const f=exactIdentityContinuationFixture();f.current.set(p,'unapproved physical source')
  assert.throws(f.run);assert.equal(f.reads(),0)
 }
})


// Read immutable public source as test data only; never execute the consumer.
// Fetch-depth0 CI retains this source, and product integration keeps it inmain.
let finderSourceBytes
function finderContinuationFixture(){
 const f=fixture(),hostManifest='apps/sg-runtime/package.json',sourceSha='a1e77c116a388e1eb978a36ddd0fc65a6a73a98b'
 const names=['deployment/benchmark-discovery-targets.json','instrumentation.ts','lib/benchmark/discovery-api.ts','lib/benchmark/discovery-continuity.ts','lib/benchmark/discovery-host.ts','lib/benchmark/discovery-runtime.ts','lib/benchmark/discovery-source.ts','lib/benchmark/errors.ts','lib/benchmark/macrobond.ts','package.json','scripts/verify-finder-development-bindings.mjs','tests/benchmark-discovery-unmetered.integration.test.mjs','tests/finder-development-bindings.test.mjs','tests/market-history.integration.test.mjs','tests/registration-finder-hold.test.mjs'].map(p=>'apps/sg-runtime/'+p)
 const git=(sha,p)=>execFileSync('git',['show',sha+':'+p],{encoding:'utf8',stdio:['ignore','pipe','pipe']})
 finderSourceBytes??=Object.fromEntries(names.map(p=>[p,git(sourceSha,p)]))
 const beforeManifest=git('a4a0d6400bae18e1811c00f18d90bdbbdb15a90c',hostManifest)
 f.record.sourceSnapshotSha='c'.repeat(40);f.historical.set('c'.repeat(40)+':'+hostManifest,beforeManifest)
 for(const p of names){const bytes=p===hostManifest?beforeManifest:'unchanged base '+p;f.current.set(p,bytes);f.record.inputs[p]=hash(bytes)}
 f.record.applicationInputContinuation={sourceSnapshotSha:sourceSha,baseAbsences:[],inputs:Object.fromEntries(names.map(p=>[p,hash(finderSourceBytes[p])]))}
 return{...f,names,successor(){for(const p of names)f.current.set(p,finderSourceBytes[p])}}
}
test('closed Finder recovery accepts complete base and exact successor without altering historical receipts',()=>{
 const f=finderContinuationFixture();f.run();f.successor();const value=f.run()
 assert.equal(value.record.retainedReceipts[receipt].sha256,hash('{"accepted":"original"}'))
 for(const p of f.names)assert.equal(value.currentSourceDigests[p],hash(finderSourceBytes[p]))
 for(const flag of ['runtimeActivated','permissionsChanged','providerCallsPerformed','deploymentPerformed'])assert.equal(value.record[flag],false)
})
test('closed Finder recovery rejects a mixed15-input view',()=>{
 const f=finderContinuationFixture();f.current.set(f.names[0],finderSourceBytes[f.names[0]]);assert.throws(f.run)
})
test('closed Finder recovery rejects changed source identity, scope and physical bytes',()=>{
 for(const change of [f=>{f.record.applicationInputContinuation.sourceSnapshotSha='e'.repeat(40)},f=>{delete f.record.applicationInputContinuation.inputs[f.names[0]]},f=>{f.record.applicationInputContinuation.inputs['apps/sg-runtime/extra.ts']=hash('extra')},f=>{f.current.set(f.names[0],finderSourceBytes[f.names[0]]+' ')}]){
  const f=finderContinuationFixture();f.successor();change(f);assert.throws(f.run)
 }
})
test('closed Finder recovery cannot approve dependency or lifecycle changes in the host manifest',()=>{
 const f=finderContinuationFixture();f.successor();const p='apps/sg-runtime/package.json',m=JSON.parse(f.current.get(p));m.scripts.postinstall='unapproved hook';f.current.set(p,JSON.stringify(m));assert.throws(f.run)
})


test('the checked-out SDK graph admits its actual source inputs',()=>{
 const root=new URL('../../../',import.meta.url)
 const physical=p=>readFileSync(new URL(p,root))
 const history=(sha,p)=>execFileSync('git',['show',sha+':'+p],{cwd:root,stdio:['ignore','pipe','pipe']})
 const source=sdkSourceContext(physical,history)
 assert(source,'verified current SDK input view is required')
})

test('closed invitation input view admits the frozen application and preserves the accepted SDK graph',()=>{
 const root=new URL('../../../',import.meta.url)
 // Keep exercising the exact reviewed transition after its inputs enter the
 // active base. Each current checkout is independently verified above.
 const acceptedAuthority='79ab1d6ebac0a37df9a070b0c682dc4babd75363'
 const byteCache=new Map()
 const history=(sha,p)=>{
  const key=sha+':'+p
  if(!byteCache.has(key))byteCache.set(key,execFileSync('git',['show',key],{cwd:root,maxBuffer:16*1024*1024,stdio:['ignore','pipe','pipe']}))
  return byteCache.get(key)
 }
 const physical=p=>history(acceptedAuthority,p)
 const record=JSON.parse(physical(CURRENT_SDK_SOURCE_RECORD))
 const invitation=record.invitationInputContinuation
 assert(invitation,'reviewed invitation input view is required')
 const readPinned=(sha,paths)=>new Map(paths.map(p=>[p,history(sha,p)]))
 const approved=readPinned(invitation.sourceSnapshotSha,Object.keys(invitation.inputs))
 const original=readPinned(record.sourceSnapshotSha,[...approved.keys()].filter(p=>Object.hasOwn(record.inputs,p)))
 const before=(p)=>{
  if(original.has(p))return original.get(p)
  if(approved.has(p))throw Object.assign(Error('Absent in the base'),{code:'ENOENT'})
  return physical(p)
 }
 const run=(variants=new Map(),override=record)=>sdkSourceContext(
  p=>p===CURRENT_SDK_SOURCE_RECORD?Buffer.from(JSON.stringify(override)):(variants.has(p)?variants.get(p):before(p)),history)
 const base=run()
 assert.equal(base.record.sourceSnapshotSha,record.sourceSnapshotSha)
 const next=run(approved)
 assert.equal(next.record.sourceSnapshotSha,invitation.sourceSnapshotSha)
 assert.deepEqual(next.record.retainedReceipts,base.record.retainedReceipts)
 for(const [p,bytes] of approved)assert.equal(next.currentSourceDigests[p],hash(bytes))
 const first=[...original.keys()][0]
 assert.throws(()=>run(new Map([[first,approved.get(first)]])),/current SDK source/)
 assert.throws(()=>run(new Map([...approved,[first,original.get(first)]])),/current SDK source/)
 const wrong=structuredClone(record)
 wrong.invitationInputContinuation.inputs[first]='0'.repeat(64)
 assert.throws(()=>run(approved,wrong),/exact reviewed invitation/)
 const application=record.applicationInputContinuation
 if(application){
  const parallel=readPinned(application.sourceSnapshotSha,Object.keys(application.inputs))
  assert.equal(run(parallel).record.sourceSnapshotSha,application.sourceSnapshotSha)
  assert.throws(()=>run(new Map([...parallel,...approved])),/current SDK source/)
 }
})
