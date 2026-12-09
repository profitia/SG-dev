import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {sourceAdmissionDigest, trustedAdmissionById} from './development-execution.mjs'
import {REPOSITORY, assertPristineSourceInput} from './controlled-package-ci.mjs'
import {materializeTaskSdkSnapshot, reserveTaskSdkIdentity} from './task-sdk-snapshot.mjs'
import {assertLiveSdkAdmission, qualificationPolicyDigest, taskSdkIdentityFromAdmission} from './task-sdk-snapshot-qualification.mjs'

export function assertRegisteredTaskSdkReservation(reservation, registration) {
  assert(reservation?.taskId, 'A registered Development task is required for SDK materialization')
  const identity = reserveTaskSdkIdentity(reservation)
  assert.deepEqual(identity, reservation, 'Task SDK reservation identity changed')
  assert(registration?.executionStatus === 'running' && registration.taskId === identity.taskId,
    'PROVISIONED_SDK_PMOS_REGISTRATION_REQUIRED')
  assert.deepEqual(registration.reservation, identity, 'PROVISIONED_SDK_PMOS_IDENTITY_MISMATCH')
  return identity
}

function readGitHub(endpoint) {
  return JSON.parse(execFileSync('gh', ['api', '--method', 'GET', endpoint], {
    encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 30000,
  }))
}

export async function materializeProvisionedTaskSdk({authority, candidate, admissionId, reservation, registration, read = readGitHub}) {
  const identity = assertRegisteredTaskSdkReservation(reservation, registration)
  const git = (...args) => execFileSync('git', ['--no-replace-objects', ...args], {cwd: authority,
    encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']}).trim()
  const base = git('rev-parse', 'refs/remotes/origin/main')
  assertPristineSourceInput(authority, base)
  const authorityRef = `repos/${REPOSITORY}/git/ref/heads/main`
  assert.equal((await read(authorityRef)).object?.sha, base, 'PROVISIONED_SDK_AUTHORITY_CHANGED')
  const admission = trustedAdmissionById(admissionId, authority)
  assert(admission?.scope === 'SOURCE_VALIDATION_ONLY' && admission.repository === REPOSITORY
    && identity.repository === REPOSITORY.toLowerCase() && admission.files?.length > 0,
  'PROVISIONED_SDK_ADMISSION_REQUIRED')
  await assertLiveSdkAdmission(admission, read)
  const admitted = taskSdkIdentityFromAdmission(admission, {root: authority, controlSha: base})
  assert.deepEqual(reserveTaskSdkIdentity(admitted.identity), identity, 'PROVISIONED_SDK_SOURCE_IDENTITY_MISMATCH')
  const {sdkIdentityBinding} = admitted
  if (sdkIdentityBinding) {
    assert.equal(registration.readbackSha256, sdkIdentityBinding.pmos.readbackSha256,
      'PROVISIONED_SDK_PMOS_READBACK_MISMATCH')
  }
  git('merge-base', '--is-ancestor', admission.sourceSha, candidate)
  const snapshot = materializeTaskSdkSnapshot({root: authority, identity, base, candidate,
    policyDigest: qualificationPolicyDigest(authority)})
  const admittedFiles = new Map(admission.files.map(file => [file.path, file]))
  assert.equal(snapshot.changes.length, admittedFiles.size, 'PROVISIONED_SDK_DELTA_MISMATCH')
  for (const change of snapshot.changes) {
    const expected = admittedFiles.get(change.path)
    assert(expected && change.after?.blob === expected.blob && change.after.mode === expected.mode
      && (change.before ? 'modified' : 'added') === expected.status, 'PROVISIONED_SDK_DELTA_MISMATCH')
  }
  await assertLiveSdkAdmission(admission, read)
  assert.equal((await read(authorityRef)).object?.sha, base, 'PROVISIONED_SDK_AUTHORITY_CHANGED')
  return {scope: 'LOCAL_TASK_SDK_FROZEN_INPUTS', sourceAdmissionId: admission.id,
    sourceAdmissionDigest: sourceAdmissionDigest(admission),
    ...(sdkIdentityBinding ? {sdkIdentityBinding} : {}), snapshot}
}
