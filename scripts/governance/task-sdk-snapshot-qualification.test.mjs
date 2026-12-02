import assert from 'node:assert/strict'
import test from 'node:test'
import {assertLiveSdkAdmission, SNAPSHOT_WORKFLOW, taskSdkQualificationScope} from './task-sdk-snapshot-qualification.mjs'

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
