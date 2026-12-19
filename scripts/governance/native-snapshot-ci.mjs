// Native Snapshot SDK: physical immutable inputs only, independent of PMOS and
// Source Admission. A snapshot is reproducibility evidence, not merge authority.
import assert from 'node:assert/strict'
import {execFileSync,spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,mkdtempSync,realpathSync,rmSync} from 'node:fs'
import path from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'
import {materializeTaskSdkSnapshot, verifyTaskSdkSnapshot, reserveTaskSdkIdentity, SDK_SOURCE_RECORD} from './task-sdk-snapshot.mjs'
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

export function materializeNativeSnapshot(input, {legacyFormat=false}={}) {
  const parameters=nativeSnapshotParameters(input)
  // Source metadata stays immutable. Reconstruct the physical view from the
  // exact first-parent commit that published the descriptor, not by regenerating
  // its previously accepted hashes on every ordinary main integration.
  assert.equal(text(input.root,'merge-base',input.base,input.candidate),input.base,'candidate must contain integration base')
  const sourceBase=text(input.root,'log','--first-parent','-1','--format=%H',input.base,'--',SDK_SOURCE_RECORD)
  assert(oid.test(sourceBase),'immutable descriptor publication commit required')
  assert.equal(text(input.root,'merge-base',sourceBase,input.base),sourceBase,'descriptor origin must be in integration-base ancestry')
  assert.equal(text(input.root,'rev-parse',`${sourceBase}:${SDK_SOURCE_RECORD}`),text(input.root,'rev-parse',`${input.base}:${SDK_SOURCE_RECORD}`),'descriptor publication identity mismatch')
  const snapshot=materializeTaskSdkSnapshot({...parameters,base:sourceBase,nativePhysical:!legacyFormat})
  return {...snapshot,integrationBase:input.base,sourceBase,...(legacyFormat?{}:{nativePhysical:true})}
}
export function verifyNativeSnapshot(snapshot,input) {
  // The earlier physical-only evidence format remains independently verifiable.
  if(!Object.hasOwn(snapshot,'integrationBase'))return verifyTaskSdkSnapshot(snapshot,nativeSnapshotParameters(input))
  const rebuilt=materializeNativeSnapshot(input,{legacyFormat:!snapshot.nativePhysical})
  assert.deepEqual(snapshot,rebuilt,'native snapshot does not match the independently reconstructed view')
  return rebuilt
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  try {
    const [mode,root,projectKey,taskId,base,candidate,filename,initiativeId]=process.argv.slice(2)
    assert(['materialize','verify','test'].includes(mode)&&filename,'Use materialize|verify ROOT PROJECT TASK BASE_SHA CANDIDATE_SHA FILE [INITIATIVE], or test ROOT PROJECT TASK BASE_SHA CANDIDATE_SHA -- COMMAND [ARG...]')
    const profile=resolveProjectProfile(projectKey,root)
    const input={root:realpathSync(root),identity:{repository:normalizeRepositorySlug(profile.repository.slug),environment:'development',projectKey:profile.projectKey,taskId,initiativeId:mode==='test'?null:initiativeId??null},base,candidate}
    if(mode==='materialize') writeFileSync(filename,JSON.stringify(materializeNativeSnapshot(input))+'\n',{flag:'wx',mode:0o600})
    else if(mode==='verify') verifyNativeSnapshot(JSON.parse(readFileSync(filename,'utf8')),input)
    else {
      assert.equal(filename,'--')
      const [command,...args]=process.argv.slice(9)
      assert(command,'actual test command required')
      assert.equal(text(input.root,'rev-parse','HEAD'),candidate,'test checkout must be the candidate')
      const directory=mkdtempSync(path.join(realpathSync(tmpdir()),'sgdev-native-sdk-'))
      try {
        const snapshot=materializeNativeSnapshot(input)
        const bytes=JSON.stringify(snapshot)+'\n'
        writeFileSync(path.join(directory,'task-sdk-product-input.json'),bytes,{flag:'wx',mode:0o400})
        verifyNativeSnapshot(JSON.parse(bytes),input)
        const loader=path.join(input.root,'scripts/governance/task-sdk-product-runtime.mjs')
        const result=spawnSync(command,args,{cwd:input.root,stdio:'inherit',env:{...process.env,
          NATIVE_SDK_LOCAL:'true',NATIVE_SDK_WORKSPACE:input.root,CANDIDATE_ROOT:input.root,RUNNER_TEMP:directory,
          TASK_SDK_RUNTIME_INPUT_DIGEST:hashParts(bytes),
          NODE_OPTIONS:[process.env.NODE_OPTIONS,`--import="${loader}"`].filter(Boolean).join(' ')}})
        if(result.error)throw result.error
        if(result.status!==0)process.exitCode=result.status??1
      } finally {rmSync(directory,{recursive:true,force:true})}
    }
    if(!process.exitCode)console.log(`Native SDK physical ${mode} PASS for ${candidate}`)
  } catch(e){console.error(e.message);process.exitCode=1}
}
