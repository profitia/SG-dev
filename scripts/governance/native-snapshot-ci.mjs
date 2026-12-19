// Native Snapshot SDK: physical immutable inputs only, independent of PMOS and
// Source Admission. A snapshot is reproducibility evidence, not merge authority.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {materializeTaskSdkSnapshot, verifyTaskSdkSnapshot, reserveTaskSdkIdentity} from './task-sdk-snapshot.mjs'
import {normalizeRepositorySlug, resolveProjectProfile} from './project-profile.mjs'

const oid=/^[0-9a-f]{40}$/
// The snapshot core independently verifies the reader and every physical input
// through the canonical descriptor; this digest identifies its materializer.
const core=['scripts/governance/task-sdk-snapshot.mjs']
const git=(root,...args)=>execFileSync('git',['--no-replace-objects',...args],{cwd:root,stdio:['ignore','pipe','pipe'],maxBuffer:128*1024*1024})
const hashParts=(...parts)=>{const h=createHash('sha256');parts.forEach(p=>h.update(p));return h.digest('hex')}
const text=(root,...args)=>git(root,...args).toString('utf8').trimEnd()

export function nativeSnapshotParameters({root,identity,base,candidate}) {
  assert(oid.test(base??'')&&oid.test(candidate??''),'full Git object ids required')
  const reservation=reserveTaskSdkIdentity(identity)
  const profile=resolveProjectProfile(reservation.projectKey,root)
  assert.equal(reservation.repository,normalizeRepositorySlug(profile.repository.slug),'snapshot repository/profile mismatch')
  assert.equal(normalizeRepositorySlug(text(root,'remote','get-url','origin')),reservation.repository,'snapshot Git remote mismatch')
  const digest=hashParts('native-sdk-integrity/v1\0',...core.flatMap(p=>[p,'\0',git(root,'show',`${base}:${p}`),'\0']))
  return {root,identity:reservation,base,candidate,policyDigest:digest}
}

export function materializeNativeSnapshot(input) {
  return materializeTaskSdkSnapshot(nativeSnapshotParameters(input))
}
export function verifyNativeSnapshot(snapshot,input) {
  return verifyTaskSdkSnapshot(snapshot,nativeSnapshotParameters(input))
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  try {
    const [mode,root,projectKey,taskId,base,candidate,filename,initiativeId]=process.argv.slice(2)
    assert(['materialize','verify'].includes(mode)&&filename,'Use materialize|verify ROOT PROJECT TASK BASE_SHA CANDIDATE_SHA FILE [INITIATIVE]')
    const profile=resolveProjectProfile(projectKey,root)
    const input={root:path.resolve(root),identity:{repository:normalizeRepositorySlug(profile.repository.slug),environment:'development',projectKey:profile.projectKey,taskId,initiativeId:initiativeId??null},base,candidate}
    if(mode==='materialize') writeFileSync(filename,JSON.stringify(materializeNativeSnapshot(input))+'\n',{flag:'wx',mode:0o600})
    else verifyNativeSnapshot(JSON.parse(readFileSync(filename,'utf8')),input)
    console.log(`Native SDK physical ${mode} PASS for ${candidate}`)
  } catch(e){console.error(e.message);process.exitCode=1}
}
