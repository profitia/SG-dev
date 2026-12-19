import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync, writeFileSync, rmSync, symlinkSync, realpathSync} from 'node:fs'
import {tmpdir} from 'node:os'
import path from 'node:path'
import test from 'node:test'
import {assertRegularDelta,nativeIntegrationIdentity} from './native-package-ci.mjs'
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
