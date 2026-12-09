import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import path from 'node:path'
import test from 'node:test'
import {assertLiveSdkAdmission, SNAPSHOT_WORKFLOW, taskSdkIdentityFromAdmission, taskSdkQualificationScope} from './task-sdk-snapshot-qualification.mjs'

import {reserveTaskSdkIdentity} from './task-sdk-snapshot.mjs'

const now = Date.parse('2026-12-02T13:00:00Z')
const repository = 'profitia/SG-dev'
const authority = 'a'.repeat(40)
const branch = 'refs/heads/main'
const context = {repository, actor: 'profitia', triggeringActor: 'profitia', ref: branch,
  workflowRef: `${repository}/${SNAPSHOT_WORKFLOW}@${branch}`, event: 'workflow_dispatch',
  controlSha: authority, workflowSha: authority}
const projectKey = 'REGISTERED-PROJECT'
const record = {
  id: 'one-admission', status: 'ACTIVE', scope: 'SOURCE_VALIDATION_ONLY', targetEnvironment: 'development',
  repository, actor: 'profitia', taskId: 'NEW-TASK', sourceSha: 'b'.repeat(40), baseSha: authority,
  validFrom: '2026-12-02T12:00:00Z', validUntil: '2026-12-02T14:00:00Z',
  files: [{projectKey}],
}
const resolution = {
  sha: 'c'.repeat(40), disposition: 'OPEN_CANDIDATE',
  admission: {kind: 'TRUSTED_RECORD', recordId: record.id, baseSha: authority, actor: record.actor},
}
const input = {context, number: '101', runId: '1201', runAttempt: '1', admission: record, resolution,
  registeredProject: {projectKey, repository: {slug: repository}}, now}

test('a protected main run binds the task, proof run, source admission and original source', () => {
  const first = taskSdkQualificationScope(input)
  const second = taskSdkQualificationScope({...input, admission: {...record, taskId: 'NEXT-TASK'}})
  assert.equal(first.scope, 'QUALIFIED_TASK_SDK_INPUTS_ONLY')
  assert.equal(first.candidatePr, '101')
  assert.equal(first.runId, '1201')
  assert.equal(first.identity.taskId, 'NEW-TASK')
  assert.equal(first.originalSource, record.sourceSha)
  assert.notEqual(first.sourceAdmissionDigest, second.sourceAdmissionDigest)
})

test('foreign runner, untrusted or expired admission and other project are refused', () => {
  assert.throws(() => taskSdkQualificationScope({...input, context: {...context, ref: 'refs/heads/candidate'}}),
    /UNTRUSTED_WORKFLOW_SOURCE/)
  assert.throws(() => taskSdkQualificationScope({...input, context: {...context, actor: 'candidate'}}),
    /UNTRUSTED_EXECUTION/)
  assert.throws(() => taskSdkQualificationScope({...input, context: {...context, workflowSha: 'd'.repeat(40)}}),
    /UNTRUSTED_EXECUTION/)
  assert.throws(() => taskSdkQualificationScope({...input, resolution: {...resolution, admission: undefined}}),
    /TASK_SDK_SOURCE_ADMISSION_REQUIRED/)
  assert.throws(() => taskSdkQualificationScope({...input, admission: {...record, status: 'REVOKED'}}),
    /TASK_SDK_SOURCE_ADMISSION_REQUIRED/)
  assert.throws(() => taskSdkQualificationScope({...input, now: Date.parse(record.validUntil)}),
    /TASK_SDK_SOURCE_ADMISSION_EXPIRED/)
  assert.throws(() => taskSdkQualificationScope({...input, registeredProject: {...input.registeredProject, projectKey: 'OTHER'}}),
    /TASK_SDK_PROJECT_SCOPE_REJECTED/)
})

test('a historical comparison can bind only the original admitted source', () => {
  const historical = {...resolution, disposition: 'ACCEPTED_HISTORICAL_SOURCE', sha: record.sourceSha}
  assert.equal(taskSdkQualificationScope({...input, resolution: historical}).sourceDisposition, historical.disposition)
  assert.equal(taskSdkQualificationScope({...input, resolution: historical}).scope, 'HISTORICAL_TASK_SDK_COMPARISON')
  assert.throws(() => taskSdkQualificationScope({...input, resolution: {...historical, sha: resolution.sha}}),
    /TASK_SDK_SOURCE_ADMISSION_REQUIRED/)
})

test('revocation and authority changes invalidate a previously positive snapshot admission', async () => {
  const contents = records => async () => ({encoding: 'base64',
    content: Buffer.from(JSON.stringify({schemaVersion: '1.0', records})).toString('base64')})
  await assert.doesNotReject(() => assertLiveSdkAdmission(record, contents([record]), now))
  await assert.rejects(() => assertLiveSdkAdmission(record, contents([{...record, status: 'REVOKED'}]), now),
    /TASK_SDK_LIVE_ADMISSION_CHANGED/)
  await assert.rejects(() => assertLiveSdkAdmission(record, contents([record]), Date.parse(record.validUntil)),
    /TASK_SDK_SOURCE_ADMISSION_EXPIRED/)
  await assert.rejects(() => assertLiveSdkAdmission(record, contents([{...record, sourceSha: authority}]), now),
    /TASK_SDK_LIVE_ADMISSION_CHANGED/)
})


test('Native proof binds a reviewed PMOS readback to an accepted exact PDR on main', async t => {
  const root = mkdtempSync(path.join(tmpdir(), 'task-sdk-native-card-'))
  t.after(() => rmSync(root, {recursive: true, force: true}))
  const git = (...args) => execFileSync('git', args, {
    cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  }).trim()
  git('init', '--quiet', '--initial-branch=main')
  const pdrPath = 'Canon/proposals/bsdc/ARCHITECTURE/ACCEPTED-CARD.md'
  mkdirSync(path.join(root, path.dirname(pdrPath)), {recursive: true})
  const acceptedCard = '| initiativeId | INITIATIVE-EXAMPLE |\n| Akceptacja projektu i roadmapy | OWNER_ACCEPTED |\n'
  writeFileSync(path.join(root, pdrPath), acceptedCard)
  git('add', pdrPath)
  git('-c', 'user.name=Test', '-c', 'user.email=test@example.test', 'commit', '-qm', 'Accepted fixture')
  const commit = git('rev-parse', 'HEAD')
  const blob = git('rev-parse', `${commit}:${pdrPath}`)
  writeFileSync(path.join(root, pdrPath), acceptedCard + '\nExecution register update.\n')
  git('add', pdrPath)
  git('-c', 'user.name=Test', '-c', 'user.email=test@example.test', 'commit', '-qm', 'Update register')
  const controlSha = git('rev-parse', 'HEAD')
  const context = {...input.context, controlSha, workflowSha: controlSha}
  const fixture = {...record, approvalRef: 'REVIEWED-FIXTURE'}
  const sdk = reserveTaskSdkIdentity({repository: repository.toLowerCase(), environment: 'development',
    projectKey, taskId: fixture.taskId, initiativeId: 'INITIATIVE-EXAMPLE'})
  fixture.sdkIdentityBinding = {
    schemaVersion: '1.0', initiativeId: sdk.initiativeId, pdr: {path: pdrPath, commit, blob},
    pmos: {taskId: sdk.taskId, projectKey: sdk.projectKey, reservationId: sdk.reservationId,
      profileId: sdk.profileId, readbackSha256: 'a'.repeat(64),
      executionStatus: 'running', verifiedAt: '2026-12-02T11:59:00Z'},
  }
  const exact = {...input, context, admission: fixture, root,
    resolution: {...resolution, admission: {...resolution.admission, baseSha: controlSha}}}
  const proof = taskSdkQualificationScope(exact)
  assert.equal(proof.schemaVersion, '2.0')
  assert.equal(proof.identity.initiativeId, sdk.initiativeId)
  assert.deepEqual(proof.sdkIdentityBinding, fixture.sdkIdentityBinding)
  const otherSource = structuredClone(fixture)
  otherSource.sdkIdentityBinding.pmos.readbackSha256 = 'b'.repeat(64)
  await assert.rejects(() => assertLiveSdkAdmission(fixture, async () => ({encoding: 'base64',
    content: Buffer.from(JSON.stringify({schemaVersion: '1.0', records: [otherSource]})).toString('base64')}), now),
  /TASK_SDK_LIVE_ADMISSION_CHANGED/)
  const legacy = taskSdkQualificationScope({...exact, admission: record})
  assert.equal(legacy.schemaVersion, '1.0')
  assert.equal(legacy.sdkIdentityBinding, undefined)

  const checks = [
    ['TASK_SDK_NATIVE_BINDING_INVALID', binding => {binding.schemaVersion = 'unknown'}],
    ['TASK_SDK_PDR_BLOB_MISMATCH', binding => {binding.pdr.blob = 'b'.repeat(40)}],
    ['TASK_SDK_PDR_BLOB_MISMATCH', binding => {binding.pdr.path = pdrPath.replace('ACCEPTED-CARD', 'OTHER-CARD')}],
    ['TASK_SDK_PDR_NOT_ON_AUTHORITY_HISTORY', binding => {binding.pdr.commit = 'b'.repeat(40)}],
    ['TASK_SDK_PMOS_BINDING_MISMATCH', binding => {binding.pmos.taskId = 'OTHER-TASK'}],
    ['TASK_SDK_PMOS_BINDING_MISMATCH', binding => {binding.pmos.projectKey = 'OTHER-PROJECT'}],
    ['TASK_SDK_PMOS_BINDING_MISMATCH', binding => {binding.pmos.readbackSha256 = 'invalid'}],
    ['TASK_SDK_PMOS_BINDING_MISMATCH', binding => {binding.pmos.profileId = 'different-profile'}],
    ['TASK_SDK_PMOS_BINDING_MISMATCH', binding => {binding.pmos.executionStatus = 'completed'}],
    ['TASK_SDK_PMOS_BINDING_MISMATCH', binding => {binding.pmos.verifiedAt = '2026-12-02T12:01:00Z'}],
  ]
  for (const [result, change] of checks) {
    const admission = structuredClone(fixture)
    change(admission.sdkIdentityBinding)
    assert.throws(() => taskSdkIdentityFromAdmission(admission, {root, controlSha}), new RegExp(result))
  }

  const wrongInitiative = structuredClone(fixture)
  wrongInitiative.sdkIdentityBinding.initiativeId = 'OTHER-INITIATIVE'
  const other = reserveTaskSdkIdentity({...sdk, initiativeId: 'OTHER-INITIATIVE'})
  assert.equal(other.reservationId, sdk.reservationId)
  wrongInitiative.sdkIdentityBinding.pmos.profileId = other.profileId
  assert.throws(() => taskSdkIdentityFromAdmission(wrongInitiative, {root, controlSha}), /TASK_SDK_PDR_INITIATIVE_MISMATCH/)
})
