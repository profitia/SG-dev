import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {trustedAdmissionById} from './development-execution.mjs'
import {REPOSITORY, assertPristineSourceInput} from './controlled-package-ci.mjs'
import {materializeTaskSdkSnapshot, reserveTaskSdkIdentity} from './task-sdk-snapshot.mjs'
import {qualificationPolicyDigest} from './task-sdk-snapshot-qualification.mjs'

export function assertRegisteredTaskSdkReservation(reservation, registration) {
  assert(reservation?.taskId, 'A registered Development task is required for SDK materialization')
  const identity = reserveTaskSdkIdentity(reservation)
  assert.deepEqual(identity, reservation, 'Task SDK reservation identity changed')
  assert(registration?.executionStatus === 'running' && registration.taskId === identity.taskId,
    'PROVISIONED_SDK_PMOS_REGISTRATION_REQUIRED')
  assert.deepEqual(registration.reservation, identity, 'PROVISIONED_SDK_PMOS_IDENTITY_MISMATCH')
  return identity
}

export function materializeProvisionedTaskSdk({authority, candidate, admissionId, reservation, registration, now = Date.now()}) {
  const identity = assertRegisteredTaskSdkReservation(reservation, registration)
  const git = (...args) => execFileSync('git', ['--no-replace-objects', ...args], {cwd: authority,
    encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']}).trim()
  const base = git('rev-parse', 'refs/remotes/origin/main')
  assertPristineSourceInput(authority, base)
  const admission = trustedAdmissionById(admissionId, authority)
  const from = Date.parse(admission?.validFrom)
  const until = Date.parse(admission?.validUntil)
  assert(admission?.status === 'ACTIVE' && admission.scope === 'SOURCE_VALIDATION_ONLY'
    && admission.repository === REPOSITORY && identity.repository === REPOSITORY.toLowerCase()
    && admission.targetEnvironment === identity.environment && admission.taskId === identity.taskId
    && from <= now && now < until && admission.files.length > 0
    && admission.files.every(file => file.projectKey === identity.projectKey),
  'PROVISIONED_SDK_ADMISSION_REQUIRED')
  git('merge-base', '--is-ancestor', admission.sourceSha, candidate)
  const snapshot = materializeTaskSdkSnapshot({root: authority, identity, base, candidate,
    policyDigest: qualificationPolicyDigest(authority)})
  const admitted = new Map(admission.files.map(file => [file.path, file]))
  assert.equal(snapshot.changes.length, admitted.size, 'PROVISIONED_SDK_DELTA_MISMATCH')
  for (const change of snapshot.changes) {
    const expected = admitted.get(change.path)
    assert(expected && change.after?.blob === expected.blob && change.after.mode === expected.mode
      && (change.before ? 'modified' : 'added') === expected.status, 'PROVISIONED_SDK_DELTA_MISMATCH')
  }
  return {scope: 'LOCAL_TASK_SDK_FROZEN_INPUTS', sourceAdmissionId: admission.id, snapshot}
}
