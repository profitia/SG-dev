import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import path from 'node:path'
import test from 'node:test'
import {assertTaskSdkRunBinding, decodeTaskSdkArtifact, readVerifiedTaskSdkContext} from './task-sdk-product-proof.mjs'

const workflow = '.github/workflows/platform-contracts-ci.yml'
const repository = 'profitia/SG-dev'
const candidateSha = 'a'.repeat(40)
const controlSha = 'b'.repeat(40)

function qualification() {
  const run = {id: 42, run_attempt: 2, workflow_id: 17, repository: {full_name: repository},
    path: workflow, head_branch: 'main', head_sha: controlSha, event: 'workflow_dispatch',
    actor: {login: 'profitia'}, triggering_actor: {login: 'profitia'}, status: 'completed', conclusion: 'success'}
  const jobs = ['task-sdk-qualification', 'task-sdk-independent-verification'].map((name, index) => ({
    id: index + 10, name, run_id: run.id, run_attempt: run.run_attempt, head_sha: controlSha,
    status: 'completed', conclusion: 'success',
  }))
  const proof = {schemaVersion: '1.0', scope: 'QUALIFIED_TASK_SDK_INPUTS_ONLY', sourceDisposition: 'OPEN_CANDIDATE',
    repository, workflow, workflowSha: controlSha, runId: '42', runAttempt: '2', candidatePr: '18',
    snapshot: {candidate: candidateSha, base: controlSha}}
  const artifact = {name: 'task-sdk-snapshot-2', digest: 'sha256:' + 'c'.repeat(64), expired: false,
    workflow_run: {id: run.id, head_sha: controlSha}}
  return {proof, run, jobs, artifact, workflowId: 17, candidatePr: 18, candidateSha}
}

test('requires a completed native issuer and independent verifier for the same attempt', () => {
  assert.doesNotThrow(() => assertTaskSdkRunBinding(qualification()))
  for (const change of [
    input => {input.run.head_branch = 'candidate'},
    input => {input.run.workflow_id++},
    input => {input.run.triggering_actor.login = 'untrusted'},
    input => {input.jobs.pop()},
    input => {input.jobs[1].run_attempt++},
    input => {input.jobs[1].conclusion = 'failure'},
    input => {input.jobs[1].id = input.jobs[0].id},
    input => {input.artifact.expired = true},
    input => {input.artifact.workflow_run.id++},
  ]) {
    const input = qualification()
    change(input)
    assert.throws(() => assertTaskSdkRunBinding(input))
  }
})

test('refuses historical comparison or a different candidate, PR or base', () => {
  for (const change of [
    input => {input.proof.scope = 'HISTORICAL_TASK_SDK_COMPARISON'},
    input => {input.proof.snapshot.candidate = controlSha},
    input => {input.proof.snapshot.base = candidateSha},
    input => {input.candidatePr++},
  ]) {
    const input = qualification()
    change(input)
    assert.throws(() => assertTaskSdkRunBinding(input), /SDK_PROOF_CANDIDATE_REJECTED/)
  }
})

test('only parses qualification bytes from the provider digest and sole expected ZIP entry', () => {
  const directory = mkdtempSync(path.join(tmpdir(), 'task-sdk-proof-test-'))
  const proof = qualification().proof
  function artifact(name) {
    execFileSync('zip', ['-q', '-X', 'snapshot.zip', name], {cwd: directory})
    const archive = readFileSync(path.join(directory, 'snapshot.zip'))
    return {archive, metadata: {digest: 'sha256:' + createHash('sha256').update(archive).digest('hex')}}
  }
  try {
    writeFileSync(path.join(directory, 'qualification.json'), JSON.stringify(proof))
    const exact = artifact('qualification.json')
    assert.deepEqual(decodeTaskSdkArtifact(exact.archive, exact.metadata), proof)
    assert.throws(() => decodeTaskSdkArtifact(exact.archive, qualification().artifact), /SDK_PROOF_ARCHIVE_MISMATCH/)
    writeFileSync(path.join(directory, 'ignored.txt'), 'extra')
    const extra = artifact('ignored.txt')
    assert.throws(() => decodeTaskSdkArtifact(extra.archive, extra.metadata), /SDK_PROOF_ARCHIVE_LAYOUT_REJECTED/)
  } finally {
    rmSync(directory, {recursive: true, force: true})
  }
})

test('refuses substituted snapshot bytes before passing any data to the SDK resolver', () => {
  const record = {sourceSnapshotSha: candidateSha}
  const digest = createHash('sha256').update(JSON.stringify(record) + '\n').digest('hex')
  const failRead = () => assert.fail('an unverified snapshot must not reach the SDK resolver')
  assert.throws(() => readVerifiedTaskSdkContext({candidate: candidateSha, record: {...record, extra: true},
    recordSha256: digest}, failRead, failRead), /SDK_PROOF_RECORD_CHANGED_BEFORE_PRODUCT_USE/)
  assert.throws(() => readVerifiedTaskSdkContext({candidate: controlSha, record, recordSha256: digest}, failRead, failRead),
    /SDK_PROOF_RECORD_SOURCE_MISMATCH/)
})
