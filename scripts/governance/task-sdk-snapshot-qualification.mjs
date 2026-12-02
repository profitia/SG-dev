import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {lstatSync, readFileSync, writeFileSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {assertArchitectureCheckout, assertPristineSourceInput, assertTrustedContext, controlPolicyDigest,
  resolveCandidateAdmission, WORKFLOW} from './controlled-package-ci.mjs'
import {sourceAdmissionDigest, trustedAdmissionById} from './development-execution.mjs'
import {normalizeRepositorySlug, resolveProjectProfile} from './project-profile.mjs'
import {materializeTaskSdkSnapshot, verifyTaskSdkSnapshot} from './task-sdk-snapshot.mjs'

const REPOSITORY = 'profitia/SG-dev'
const authority = fileURLToPath(new URL('../..', import.meta.url)).replace(/\/$/, '')
const SNAPSHOT_SCOPE = 'QUALIFIED_TASK_SDK_INPUTS_ONLY'
const DIGEST_INPUTS = ['scripts/governance/task-sdk-snapshot.mjs', 'scripts/governance/task-sdk-snapshot-qualification.mjs']
const sha = /^[a-f0-9]{40}$/
const natural = /^[1-9][0-9]*$/

function assertAdmissionWindow(admission, now) {
  const opens = Date.parse(admission.validFrom)
  const closes = Date.parse(admission.validUntil)
  assert(Number.isFinite(now) && Number.isFinite(opens) && Number.isFinite(closes)
    && opens <= now && now < closes && closes > opens, 'TASK_SDK_SOURCE_ADMISSION_EXPIRED')
}

export function taskSdkQualificationScope({context, number, runId, runAttempt, admission, resolution, registeredProject, now}) {
  assertTrustedContext(context)
  assert(context.event === 'workflow_dispatch' && natural.test(number ?? '')
    && natural.test(runId ?? '') && natural.test(runAttempt ?? ''), 'TASK_SDK_RUN_IDENTITY_REJECTED')
  assert(admission?.status === 'ACTIVE' && admission.scope === 'SOURCE_VALIDATION_ONLY'
    && admission.repository === context.repository && admission.targetEnvironment === 'development'
    && admission.id === resolution.admission?.recordId && resolution.admission?.kind === 'TRUSTED_RECORD'
    && resolution.admission.baseSha === context.controlSha && resolution.admission.actor === admission.actor
    && sha.test(resolution.sha ?? ''), 'TASK_SDK_SOURCE_ADMISSION_REQUIRED')
  assertAdmissionWindow(admission, now)
  assert(admission.files.every(file => file.projectKey === registeredProject.projectKey)
    && registeredProject.repository.slug === admission.repository,
  'TASK_SDK_PROJECT_SCOPE_REJECTED')
  return {
    schemaVersion: '1.0', scope: SNAPSHOT_SCOPE, repository: context.repository, workflow: WORKFLOW,
    workflowSha: context.controlSha, runId, runAttempt, candidatePr: number,
    sourceAdmissionId: admission.id, sourceAdmissionDigest: sourceAdmissionDigest(admission),
    originalSource: admission.sourceSha, validUntil: admission.validUntil,
    identity: {repository: normalizeRepositorySlug(context.repository), environment: 'development',
      projectKey: registeredProject.projectKey, taskId: admission.taskId},
  }
}

function policyDigest(root) {
  const hash = createHash('sha256')
  hash.update(controlPolicyDigest(root))
  for (const name of DIGEST_INPUTS) {
    hash.update('\0' + name + '\0')
    hash.update(readFileSync(path.join(root, name)))
  }
  return hash.digest('hex')
}

async function main(mode, env) {
  assert(['qualify', 'verify'].includes(mode), 'expected snapshot qualification or verification')
  const context = assertTrustedContext({repository: env.GITHUB_REPOSITORY, ref: env.GITHUB_REF,
    workflowRef: env.GITHUB_WORKFLOW_REF, event: env.GITHUB_EVENT_NAME, actor: env.GITHUB_ACTOR,
    triggeringActor: env.GITHUB_TRIGGERING_ACTOR, controlSha: env.GITHUB_SHA})
  const expected = env.EXPECTED_SHA
  const number = env.CANDIDATE_PR
  assert(natural.test(number ?? '') && sha.test(expected ?? '') && env.SOURCE_ADMISSION_ID, 'exact admitted task inputs required')
  assert.equal(execFileSync('git', ['--no-replace-objects', 'rev-parse', 'HEAD'],
    {cwd: authority, encoding: 'utf8'}).trim(), context.controlSha, 'TASK_SDK_CONTROL_CHECKOUT_MISMATCH')
  assertPristineSourceInput(authority, context.controlSha)
  assertPristineSourceInput(env.CANDIDATE_ROOT, expected)

  const resolution = await resolveCandidateAdmission(context, number, expected)
  assert.equal(resolution.admission?.kind, 'TRUSTED_RECORD', 'TASK_SDK_SOURCE_ADMISSION_REQUIRED')
  const admission = trustedAdmissionById(resolution.admission.recordId, authority)
  assertArchitectureCheckout(env.CANDIDATE_ROOT, expected, resolution.admission, authority)
  const registeredProject = resolveProjectProfile(admission.files[0].projectKey, authority)
  const scope = taskSdkQualificationScope({context, number, runId: env.GITHUB_RUN_ID, runAttempt: env.GITHUB_RUN_ATTEMPT,
    admission, resolution, registeredProject, now: Date.now()})
  const {identity, ...proof} = scope
  const request = {root: env.CANDIDATE_ROOT, identity, base: context.controlSha, candidate: expected,
    policyDigest: policyDigest(authority)}
  const artifact = path.join(env.RUNNER_TEMP, 'task-sdk-snapshot', 'qualification.json')
  if (mode === 'qualify') {
    const snapshot = materializeTaskSdkSnapshot(request)
    assertAdmissionWindow(admission, Date.now())
    writeFileSync(artifact, JSON.stringify({...proof, snapshot}) + '\n', {flag: 'wx', mode: 0o600})
    console.log(`Qualified exact SDK inputs only for ${expected} (${Object.keys(snapshot.record.inputs).length} physical paths)`)
    return
  }

  const stat = lstatSync(artifact)
  assert(stat.isFile() && stat.size <= 4 * 1024 * 1024, 'invalid task SDK qualification artifact')
  const {snapshot, ...binding} = JSON.parse(readFileSync(artifact, 'utf8'))
  assert.deepEqual(binding, proof, 'TASK_SDK_QUALIFICATION_PROVENANCE_MISMATCH')
  verifyTaskSdkSnapshot(snapshot, request)
  assertAdmissionWindow(admission, Date.now())
  console.log(`Independently verified task SDK inputs for ${expected}. Existing product and merge controls apply.`)
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv[2], process.env).catch(error => {
    console.error(error.message)
    process.exitCode = 1
  })
}
