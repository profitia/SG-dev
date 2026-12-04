import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {appendFileSync, readFileSync, realpathSync, writeFileSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {assertTrustedContext, REPOSITORY, WORKFLOW} from './controlled-package-ci.mjs'
import {verifyProductTaskSdkInput} from './task-sdk-product-proof.mjs'
import {trustedAdmissionById} from './development-execution.mjs'
import {assertLiveSdkAdmission} from './task-sdk-snapshot-qualification.mjs'

const numeric = /^[1-9][0-9]*$/
const repo = `repos/${REPOSITORY}`
const authority = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

async function productInput(mode, env) {
  assertTrustedContext({repository: env.GITHUB_REPOSITORY, ref: env.GITHUB_REF, workflowRef: env.GITHUB_WORKFLOW_REF,
    event: env.GITHUB_EVENT_NAME, actor: env.GITHUB_ACTOR, triggeringActor: env.GITHUB_TRIGGERING_ACTOR,
    controlSha: env.GITHUB_SHA})
  assert(env.GITHUB_EVENT_NAME === 'workflow_dispatch' && env.GITHUB_WORKFLOW_SHA === env.GITHUB_SHA,
    'SDK_PRODUCT_TRUSTED_WORKFLOW_REQUIRED')
  const runId = env.TASK_SDK_RUN_ID
  assert(numeric.test(runId ?? '') && numeric.test(env.CANDIDATE_PR ?? '')
    && /^[a-f0-9]{40}$/.test(env.EXPECTED_SHA ?? '') && env.SOURCE_ADMISSION_ID, 'SDK_PRODUCT_EXACT_INPUTS_REQUIRED')
  assert(runId !== env.GITHUB_RUN_ID, 'SDK_PRODUCT_INDEPENDENT_QUALIFICATION_REQUIRED')
  const request = endpoint => execFileSync('gh', ['api', '--method', 'GET', endpoint], {
    env: {PATH: env.PATH, GH_TOKEN: env.GH_TOKEN, GH_PROMPT_DISABLED: '1'}, maxBuffer: 8 * 1024 * 1024,
    timeout: 30000, stdio: ['ignore', 'pipe', 'pipe'],
  })
  const read = endpoint => JSON.parse(request(endpoint))
  const runnerTemp = realpathSync(env.RUNNER_TEMP)
  const snapshotPath = path.join(runnerTemp, 'task-sdk-product-input.json')
  if (mode === 'verify-use') {
    const bytes = readFileSync(snapshotPath)
    assert.equal(createHash('sha256').update(bytes).digest('hex'), env.TASK_SDK_RUNTIME_INPUT_DIGEST,
      'SDK_PRODUCT_INPUT_CHANGED_DURING_TESTS')
    const snapshot = JSON.parse(bytes)
    assert.equal(snapshot.candidate, env.EXPECTED_SHA, 'SDK_PRODUCT_EXACT_INPUTS_REQUIRED')
    const result = JSON.parse(readFileSync(path.join(runnerTemp, 'task-sdk-product-use.json'), 'utf8'))
    assert.deepEqual(result, {candidate:snapshot.candidate, tree:snapshot.tree, recordSha256:snapshot.recordSha256,
      policyDigest:snapshot.policyDigest, inputs:Object.keys(snapshot.record.inputs).length})
    await assertLiveSdkAdmission(trustedAdmissionById(env.SOURCE_ADMISSION_ID, authority), read)
    return
  }
  assert.equal(mode, 'prepare', 'SDK_PRODUCT_COMMAND_REJECTED')
  const workflow = read(`${repo}/actions/workflows/${path.basename(WORKFLOW)}`)
  assert.equal(workflow.path, WORKFLOW)
  const run = read(`${repo}/actions/runs/${runId}`)
  assert(String(run.id) === runId && Number.isSafeInteger(run.run_attempt) && run.run_attempt > 0)
  const attempt = read(`${repo}/actions/runs/${runId}/attempts/${run.run_attempt}/jobs?per_page=100`)
  assert(attempt.total_count === attempt.jobs.length && attempt.total_count < 100)
  const result = read(`${repo}/actions/runs/${runId}/artifacts?per_page=100`)
  assert(result.total_count === result.artifacts.length && result.total_count < 100)
  const selected = result.artifacts.filter(artifact => artifact.name === `task-sdk-snapshot-${run.run_attempt}`)
  assert(selected.length === 1 && Number.isSafeInteger(selected[0].id) && selected[0].id > 0,
    'SDK_PRODUCT_QUALIFICATION_ARTIFACT_REQUIRED')
  const artifact = selected[0]
  const archive = request(`${repo}/actions/artifacts/${artifact.id}/zip`)
  const snapshot = await verifyProductTaskSdkInput({run, jobs: attempt.jobs, artifact, archive, workflowId: workflow.id,
    authority, authoritySha: env.GITHUB_SHA, candidateRoot: env.CANDIDATE_ROOT, candidatePr: env.CANDIDATE_PR,
    candidateSha: env.EXPECTED_SHA, sourceAdmissionId: env.SOURCE_ADMISSION_ID, read})
  const bytes = Buffer.from(JSON.stringify(snapshot) + '\n')
  writeFileSync(snapshotPath, bytes, {flag: 'wx', mode: 0o400})
  const digest = createHash('sha256').update(bytes).digest('hex')
  appendFileSync(env.GITHUB_OUTPUT, `input_digest=${digest}\n`)
  console.log(`Verified task SDK input for ${snapshot.candidate} from independent run ${runId}`)
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  productInput(process.argv[2] ?? 'prepare', process.env).catch(error => {
    console.error(error.message?.match(/^[A-Z][A-Z0-9_]+$/) ? error.message : 'SDK_PRODUCT_INPUT_REJECTED')
    process.exitCode = 1
  })
}
