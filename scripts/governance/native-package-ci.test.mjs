import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync, writeFileSync, rmSync, symlinkSync, realpathSync, mkdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import path from 'node:path'
import test from 'node:test'
import {assertRegularDelta,nativeIntegrationIdentity,assertExecutionSourceAfter} from './native-package-ci.mjs'
function fixture(t) {
  const root=mkdtempSync(path.join(realpathSync(tmpdir()),'github-native-input-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim()
  git('init','-q','-b','main');git('config','user.name','CI fixture');git('config','user.email','fixture@example.invalid')
  writeFileSync(path.join(root,'file'),'base');git('add','.');git('commit','-qm','base');const base=git('rev-parse','HEAD')
  git('switch','-qc','other');writeFileSync(path.join(root,'file'),'change');git('commit','-qam','change');const head=git('rev-parse','HEAD')
  git('switch','-q','main');git('merge','--no-ff','-qm','test merge','other');const candidate=git('rev-parse','HEAD')
  const env={GITHUB_REPOSITORY:'profitia/SG-dev',GITHUB_REPOSITORY_ID:'1247665550',GITHUB_SHA:candidate,GITHUB_EVENT_NAME:'pull_request',GITHUB_REF:'refs/pull/42/merge'}
  const event={repository:{id:1247665550},number:42,pull_request:{base:{repo:{id:1247665550},ref:'main',sha:base},head:{repo:{id:1247665550},sha:head}}}
  return {root,git,base,head,candidate,env,event}
}
test('native PR event binds the exact provider integration tree without a Source record',t=>{
  const f=fixture(t), actual=nativeIntegrationIdentity(f.event,f.env,f.root)
  assert.equal(actual.base,f.base);assert.equal(actual.candidate,f.candidate);assert.equal(actual.head,f.head)
  assert.equal(actual.tree,f.git('rev-parse','HEAD^{tree}'))
  const fork=structuredClone(f.event);fork.pull_request.head.repo.id=5
  assert.throws(()=>nativeIntegrationIdentity(fork,f.env,f.root),/fork PRs/)
  const stale=structuredClone(f.event);stale.pull_request.base.sha=f.head
  assert.throws(()=>nativeIntegrationIdentity(stale,f.env,f.root),/both GitHub parents/)
  assert.throws(()=>nativeIntegrationIdentity(f.event,{...f.env,GITHUB_SHA:f.head},f.root),/CHECKOUT_MISMATCH/)
})
test('credential phase rejects non-regular changed Git objects, but permits ordinary files',t=>{
  const f=fixture(t);assertRegularDelta(f.root,f.base,f.candidate)
  symlinkSync('file',path.join(f.root,'symlink'));f.git('add','symlink');f.git('commit','-qm','non regular')
  assert.throws(()=>assertRegularDelta(f.root,f.base,f.git('rev-parse','HEAD')),/non-regular/)
})

test('trusted base event binds GitHub merge commit without treating base event SHA as candidate',t=>{
  const f=fixture(t)
  const env={...f.env,GITHUB_EVENT_NAME:'pull_request_target',GITHUB_REF:'refs/heads/main',GITHUB_SHA:f.base,NATIVE_TEST_MERGE_SHA:f.candidate}
  assert.deepEqual(nativeIntegrationIdentity(f.event,env,f.root),nativeIntegrationIdentity(f.event,f.env,f.root))
  assert.throws(()=>nativeIntegrationIdentity(f.event,{...env,GITHUB_SHA:f.head},f.root),/both GitHub parents/)
  assert.throws(()=>nativeIntegrationIdentity(f.event,{...env,NATIVE_TEST_MERGE_SHA:f.head},f.root),/CHECKOUT_MISMATCH/)
  const fork=structuredClone(f.event);fork.pull_request.head.repo.id=5
  assert.throws(()=>nativeIntegrationIdentity(fork,env,f.root),/fork PRs/)
})

test('native workflow_run starts trusted integration for exactly one same-repository PR',t=>{
  const f=fixture(t), pr={...f.event.pull_request,number:42}
  const event={repository:f.event.repository,workflow_run:{event:'pull_request',head_repository:{id:1247665550},head_sha:f.head,pull_requests:[pr]}}
  const env={...f.env,GITHUB_EVENT_NAME:'workflow_run',GITHUB_REF:'refs/heads/main',GITHUB_SHA:f.base,NATIVE_TEST_MERGE_SHA:f.candidate}
  assert.deepEqual(nativeIntegrationIdentity(event,env,f.root),nativeIntegrationIdentity(f.event,f.env,f.root))
  const fork=structuredClone(event);fork.workflow_run.head_repository.id=5
  assert.throws(()=>nativeIntegrationIdentity(fork,env,f.root))
  const stale=structuredClone(event);stale.workflow_run.head_sha=f.base
  assert.throws(()=>nativeIntegrationIdentity(stale,env,f.root))
  const ambiguous=structuredClone(event);ambiguous.workflow_run.pull_requests.push(pr)
  assert.throws(()=>nativeIntegrationIdentity(ambiguous,env,f.root))
})


test('regenerated tracked Prisma outputs allow only nondeterministic path and trailing whitespace changes',t=>{
  const f=fixture(t), folder=path.join(f.root,'apps/sg-runtime/generated/market-data-client')
  mkdirSync(folder,{recursive:true})
  const declaration=path.join(folder,'index.d.ts'), runtime=path.join(folder,'index.js')
  const generated=(root,platform='darwin-arm64')=>{
    const engine=platform==='darwin-arm64'?'libquery_engine-darwin-arm64.dylib.node':'libquery_engine-debian-openssl-3.0.x.so.node'
    return `const config = {"value": "${root}/apps/sg-runtime/generated/market-data-client", "sourceFilePath": "${root}/apps/sg-runtime/prisma-market-data/schema.prisma", "binaryTargets": [{"value": "${platform}", "native": true}]}\npath.join(__dirname, "${engine}");\npath.join(process.cwd(), "generated/market-data-client/${engine}")\nexport const contract = 1\n`
  }
  writeFileSync(declaration,'export type Contract = 1\n');writeFileSync(runtime,generated('/historic'))
  f.git('add','.');f.git('commit','-qm','generated fixtures')
  writeFileSync(declaration,'export type Contract = 1 \n');writeFileSync(runtime,generated('/runner','debian-openssl-3.0.x'))
  assert.doesNotThrow(()=>assertExecutionSourceAfter(f.root))
  const syntheticPrivateMarker='PRIVATE_CANDIDATE_FIXTURE_DO_NOT_LOG'
  writeFileSync(runtime,generated('/runner','debian-openssl-3.0.x').replace('contract = 1','contract = '+syntheticPrivateMarker))
  assert.throws(()=>assertExecutionSourceAfter(f.root),error=>{
    assert.match(error.message,/does not reproduce/)
    assert.doesNotMatch(error.message,new RegExp(syntheticPrivateMarker))
    return true
  })
  writeFileSync(runtime,generated('/runner','debian-openssl-3.0.x').replace('libquery_engine-debian-openssl-3.0.x.so.node','libquery_engine-darwin-arm64.dylib.node'))
  assert.throws(()=>assertExecutionSourceAfter(f.root),/engine references disagree/)
  writeFileSync(runtime,generated('/runner','debian-openssl-3.0.x'))
  writeFileSync(path.join(f.root,'file'),'changed authored source')
  assert.throws(()=>assertExecutionSourceAfter(f.root),/authored tracked/)
  f.git('restore','file');f.git('add',path.relative(f.root,declaration))
  assert.throws(()=>assertExecutionSourceAfter(f.root),/authored tracked/)
})
