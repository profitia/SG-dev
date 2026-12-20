import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdirSync,mkdtempSync,writeFileSync,rmSync,readFileSync,realpathSync} from 'node:fs'
import path from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'
import test from 'node:test'
import {materializeNativeSnapshot,verifyNativeSnapshot} from './native-snapshot-ci.mjs'
import {SDK_SOURCE_RECORD} from './task-sdk-snapshot.mjs'
const digest=b=>createHash('sha256').update(b).digest('hex')
function fixture(t) {
  const root=mkdtempSync(path.join(realpathSync(tmpdir()),'sdk-github-native-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim()
  const write=(p,b)=>{mkdirSync(path.dirname(path.join(root,p)),{recursive:true});writeFileSync(path.join(root,p),b)}
  const commit=m=>{git('add','.');git('commit','-qm',m);return git('rev-parse','HEAD')}
  git('init','-q','-b','main');git('config','user.name','CI fixture');git('config','user.email','fixture@example.invalid');git('remote','add','origin','https://github.com/profitia/SG-dev.git')
  const profilePath='Canon/registries/profitia-projects-v1.json'
  write(profilePath,readFileSync(new URL('../../'+profilePath,import.meta.url)))
  const source='apps/alpha/code.mjs', bytes='export const a=1\n', manifest='packages/platform-contracts/package.json', mb='{"version":"1.0.0"}\n'
  write('scripts/governance/task-sdk-snapshot.mjs','// frozen core\n')
  write(source,bytes);write(manifest,mb)
  const inputs={[source]:digest(bytes),[manifest]:digest(mb)}
  const coverage='evidence/predecessor.json', previous=JSON.stringify({inputs})
  write(coverage,previous)
  const history=commit('historical bytes')
  // Use the canonical integrity-only descriptor, not a Source Admission or PMOS record.
  write(SDK_SOURCE_RECORD,JSON.stringify({schemaVersion:'1.0',scope:'CURRENT_SDK_SOURCE_INTEGRITY_ONLY',platformVersion:'1.0.0',sourceSnapshotSha:history,inputs,baselines:{history:{sha:history}},coverageRecords:[{baseline:'history',path:coverage,sha256:digest(previous)}],retainedReceipts:{},metadata:{sdkDigests:{},optionalPackageDigests:{}},runtimeActivated:false,permissionsChanged:false,providerCallsPerformed:false,deploymentPerformed:false})+'\n')
  const base=commit('accepted descriptor');write(source,'export const a=2\n');const candidate=commit('ordinary task')
  return {root,base,candidate,source,identity:{repository:'profitia/sg-dev',environment:'development',projectKey:'ARCHITECTURE',taskId:'NATIVE-FIXTURE'}}
}
test('Native SDK snapshot and independent reconstruction require Git objects, not SA or PMOS', t=>{
  const f=fixture(t), snap=materializeNativeSnapshot(f)
  assert.equal(snap.candidate,f.candidate);assert.equal(snap.record.inputs[f.source],digest('export const a=2\n'))
  assert.deepEqual(verifyNativeSnapshot(snap,f),snap)
  const bad=structuredClone(snap);bad.record.inputs[f.source]='0'.repeat(64)
  assert.throws(()=>verifyNativeSnapshot(bad,f),/independently reconstructed/)
  assert.throws(()=>materializeNativeSnapshot({...f,identity:{...f.identity,repository:'other/repo'}}),/repository\/profile mismatch/)
})

test('successive ordinary integrations use immutable descriptor publication, not a new admission record',t=>{
  const f=fixture(t)
  const git=(...args)=>execFileSync('git',args,{cwd:f.root,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim()
  writeFileSync(path.join(f.root,f.source),'export const a=3\n');git('add','.');git('commit','-qm','next ordinary code change')
  const candidate=git('rev-parse','HEAD')
  const next={...f,base:f.candidate,candidate}, snap=materializeNativeSnapshot(next)
  assert.equal(snap.integrationBase,f.candidate);assert.equal(snap.sourceBase,f.base)
  assert.equal(snap.record.inputs[f.source],digest('export const a=3\n'))
  assert.deepEqual(verifyNativeSnapshot(snap,next),snap)
  assert.throws(()=>verifyNativeSnapshot({...snap,integrationBase:f.base},next),/independently reconstructed/)
})

test('native SDK keeps history while permitting ordinary deletion of a previous physical input',t=>{
  const f=fixture(t)
  const git=(...args)=>execFileSync('git',args,{cwd:f.root,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim()
  git('rm',f.source);git('commit','-qm','ordinary source removal')
  const candidate=git('rev-parse','HEAD')
  const input={...f,base:f.candidate,candidate},snap=materializeNativeSnapshot(input)
  assert.equal(snap.nativePhysical,true)
  assert.equal(snap.changes.find(change=>change.path===f.source).after,null)
  assert(!Object.hasOwn(snap.record.inputs,f.source))
  assert.equal(git('show',f.base+':'+f.source),'export const a=1')
  assert.deepEqual(verifyNativeSnapshot(snap,input),snap)
})

test('prior native pilot evidence still reconstructs in the original format',t=>{
  const f=fixture(t),prior=materializeNativeSnapshot(f,{legacyFormat:true})
  assert(!Object.hasOwn(prior,'nativePhysical'))
  assert.deepEqual(verifyNativeSnapshot(prior,f),prior)
})

test('current SDK fingerprints follow actual ordinary producer changes without a new historical receipt',async t=>{
  const {cpSync,appendFileSync}=await import('node:fs')
  const {nativeSdkMetadata}=await import('./native-sdk-metadata.mjs')
  const repo=new URL('../../',import.meta.url), root=mkdtempSync(path.join(realpathSync(tmpdir()),'sgdev-native-sdk-current-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const historical=JSON.parse(readFileSync(new URL(SDK_SOURCE_RECORD,repo))).metadata
  const before=await nativeSdkMetadata(fileURLToPath(repo),historical)
  const target=path.join(root,'packages/platform-contracts')
  mkdirSync(path.dirname(target),{recursive:true})
  cpSync(new URL('packages/platform-contracts/',repo),target,{recursive:true,filter:f=>!['node_modules','.git','dist'].includes(path.basename(f))})
  appendFileSync(path.join(target,'src/operation-context.mjs'),'\n// ordinary producer source change\n')
  const after=await nativeSdkMetadata(root,historical)
  assert.notEqual(after.sdkDigests.operationSourceDigest,before.sdkDigests.operationSourceDigest)
  assert.notEqual(after.optionalPackageDigests.currentFreshReportSourceDigest,before.optionalPackageDigests.currentFreshReportSourceDigest)
  assert.equal(after.sdkDigests.identitySourceDigest,before.sdkDigests.identitySourceDigest)
  assert.deepEqual(historical,JSON.parse(readFileSync(new URL(SDK_SOURCE_RECORD,repo))).metadata)
})
