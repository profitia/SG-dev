import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {assertPristineSourceInput, assertTrustedContext, REPOSITORY, WORKFLOW} from './controlled-package-ci.mjs'
import {sourceAdmissionDigest, trustedAdmissionById} from './development-execution.mjs'
import {assertLiveSdkAdmission, qualificationPolicyDigest, taskSdkIdentityFromAdmission} from './task-sdk-snapshot-qualification.mjs'
import {verifyTaskSdkSnapshot} from './task-sdk-snapshot.mjs'
import {sdkSourceContext} from '../../packages/platform-contracts/test/sdk-source-context.mjs'

const qualificationJob = 'task-sdk-qualification'
const verificationJob = 'task-sdk-independent-verification'
const scope = 'QUALIFIED_TASK_SDK_INPUTS_ONLY'
const taskRecordPath = 'apps/architecture-lab/task-sdk-snapshots/descriptor.json'

export function assertTaskSdkRunBinding({proof, run, jobs, artifact, workflowId, candidatePr, candidateSha}) {
  assertTrustedContext({repository: run.repository?.full_name, ref: 'refs/heads/' + run.head_branch,
    workflowRef: REPOSITORY + '/' + run.path + '@refs/heads/' + run.head_branch,
    event: run.event, actor: run.actor?.login, triggeringActor: run.triggering_actor?.login, controlSha: run.head_sha})
  assert(run.workflow_id === workflowId && run.event === 'workflow_dispatch'
    && run.status === 'completed' && run.conclusion === 'success', 'SDK_PROOF_RUN_REJECTED')
  const identityVersion = Object.hasOwn(proof, 'sdkIdentityBinding') ? '2.0' : '1.0'
  assert(proof.schemaVersion === identityVersion && proof.scope === scope && proof.sourceDisposition === 'OPEN_CANDIDATE'
    && proof.repository === REPOSITORY && proof.workflow === WORKFLOW
    && proof.workflowSha === run.head_sha && proof.runId === String(run.id)
    && proof.runAttempt === String(run.run_attempt) && proof.candidatePr === String(candidatePr)
    && proof.snapshot?.candidate === candidateSha && proof.snapshot?.base === run.head_sha,
  'SDK_PROOF_CANDIDATE_REJECTED')
  const selectedJobs = [qualificationJob, verificationJob].map(name => {
    const matches = jobs.filter(job => job.name === name)
    assert(matches.length === 1 && matches[0].run_id === run.id && matches[0].run_attempt === run.run_attempt
      && matches[0].head_sha === run.head_sha && matches[0].status === 'completed'
      && matches[0].conclusion === 'success', 'SDK_PROOF_VERIFICATION_JOB_REQUIRED')
    return matches[0].id
  })
  assert(selectedJobs[0] !== selectedJobs[1] && artifact.workflow_run?.id === run.id
    && artifact.workflow_run?.head_sha === run.head_sha && artifact.expired === false
    && artifact.name === 'task-sdk-snapshot-' + run.run_attempt
    && /^sha256:[a-f0-9]{64}$/.test(artifact.digest ?? ''), 'SDK_PROOF_ARTIFACT_REJECTED')
}

export function decodeTaskSdkArtifact(archive, artifact) {
  assert(Buffer.isBuffer(archive) && archive.length <= 8 * 1024 * 1024
    && 'sha256:' + createHash('sha256').update(archive).digest('hex') === artifact.digest, 'SDK_PROOF_ARCHIVE_MISMATCH')
  const directory = mkdtempSync(path.join(tmpdir(), 'task-sdk-proof-'))
  try {
    const compressed = path.join(directory, 'snapshot.zip')
    writeFileSync(compressed, archive, {flag: 'wx', mode: 0o600})
    const unzip = (args, maxBuffer) => execFileSync('unzip', args, {
      encoding: 'utf8', maxBuffer, timeout: 5000, stdio: ['ignore', 'pipe', 'ignore'],
    })
    assert.equal(unzip(['-Z1', compressed], 1024), 'qualification.json\n', 'SDK_PROOF_ARCHIVE_LAYOUT_REJECTED')
    return JSON.parse(unzip(['-p', compressed, 'qualification.json'], 4 * 1024 * 1024))
  } finally {
    rmSync(directory, {recursive: true, force: true})
  }
}

export function assertProductTaskSdkBinding(proof, sdkIdentityBinding) {
  assert.equal(proof.schemaVersion, sdkIdentityBinding ? '2.0' : '1.0', 'SDK_PROOF_IDENTITY_BINDING_VERSION_MISMATCH')
  assert.deepEqual(proof.sdkIdentityBinding, sdkIdentityBinding, 'SDK_PROOF_IDENTITY_BINDING_MISMATCH')
}

// The trusted caller obtains run, job and artifact metadata directly from GitHub.
export async function verifyProductTaskSdkInput({run, jobs, artifact, archive, workflowId,
  authority, authoritySha, candidateRoot, candidatePr, candidateSha, sourceAdmissionId, read}) {
  const proof = decodeTaskSdkArtifact(archive, artifact)
  assertTaskSdkRunBinding({proof, run, jobs, artifact, workflowId, candidatePr, candidateSha})
  assertPristineSourceInput(authority, authoritySha)
  assertPristineSourceInput(candidateRoot, candidateSha)
  const admission = trustedAdmissionById(sourceAdmissionId, authority)
  assert(admission?.id && proof.sourceAdmissionId === admission.id
    && proof.sourceAdmissionDigest === sourceAdmissionDigest(admission)
    && proof.validUntil === admission.validUntil && proof.originalSource === admission.sourceSha,
  'SDK_PROOF_SOURCE_ADMISSION_REJECTED')
  await assertLiveSdkAdmission(admission, read)
  const expectedBinding = taskSdkIdentityFromAdmission(admission, {root: authority, controlSha: authoritySha})
  assertProductTaskSdkBinding(proof, expectedBinding.sdkIdentityBinding)
  const snapshot = verifyTaskSdkSnapshot(proof.snapshot, {root: candidateRoot, base: run.head_sha,
    candidate: candidateSha, policyDigest: qualificationPolicyDigest(authority),
    identity: expectedBinding.identity})
  assert(!snapshot.changes.some(change => change.path.startsWith('packages/platform-contracts/')),
    'TASK_SDK_CORE_CHANGE_REQUIRES_CANONICAL_ADOPTION')
  await assertLiveSdkAdmission(admission, read)
  return snapshot
}

export function readVerifiedTaskSdkContext(snapshot, readCurrent, readHistorical) {
  const recordBytes = Buffer.from(JSON.stringify(snapshot.record) + '\n')
  assert.equal(createHash('sha256').update(recordBytes).digest('hex'), snapshot.recordSha256,
    'SDK_PROOF_RECORD_CHANGED_BEFORE_PRODUCT_USE')
  assert.equal(snapshot.record.sourceSnapshotSha, snapshot.candidate, 'SDK_PROOF_RECORD_SOURCE_MISMATCH')
  const context = sdkSourceContext(file => file === taskRecordPath ? recordBytes : readCurrent(file),
    readHistorical, {recordPath: taskRecordPath})
  assert.equal(context?.recordSha256, snapshot.recordSha256, 'SDK_PROOF_RECORD_NOT_CONSUMED')
  return context
}
