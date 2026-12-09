import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {lstatSync, readFileSync, writeFileSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {assertArchitectureCheckout, assertPristineSourceInput, assertTrustedContext, controlPolicyDigest,
  WORKFLOW as SNAPSHOT_WORKFLOW} from './controlled-package-ci.mjs'
import {sourceAdmissionDigest, trustedAdmissionById} from './development-execution.mjs'
import {normalizeRepositorySlug, resolveProjectProfile} from './project-profile.mjs'
import {materializeTaskSdkSnapshot, reserveTaskSdkIdentity, verifyTaskSdkSnapshot} from './task-sdk-snapshot.mjs'
import {assertTaskSdkReaderCoverage} from './task-sdk-reader-coverage.mjs'

const REPOSITORY = 'profitia/SG-dev'
const authority = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const SNAPSHOT_SCOPE = 'QUALIFIED_TASK_SDK_INPUTS_ONLY'
const HISTORICAL_SCOPE = 'HISTORICAL_TASK_SDK_COMPARISON'
export {SNAPSHOT_WORKFLOW}
const DIGEST_INPUTS = ['scripts/governance/task-sdk-snapshot.mjs',
  'scripts/governance/task-sdk-snapshot-qualification.mjs', 'scripts/governance/task-sdk-product-proof.mjs',
  'scripts/governance/task-sdk-product-run-input.mjs', 'scripts/governance/task-sdk-product-runtime.mjs',
  'scripts/governance/task-sdk-product-runtime-reader.cjs', 'scripts/governance/task-sdk-reader-coverage.mjs']
const sha = /^[a-f0-9]{40}$/
const natural = /^[1-9][0-9]*$/
const sha256 = /^[a-f0-9]{64}$/
const cardPath = /^Canon\/proposals\/bsdc\/[A-Z][A-Z0-9_-]*\/[A-Za-z0-9][A-Za-z0-9-]*\.md$/

function readAcceptedPdr(root, controlSha, pdr) {
  const git = (...args) => execFileSync('git', ['--no-replace-objects', ...args], {
    cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 2 * 1024 * 1024,
  }).trimEnd()
  assert(git('log', '--first-parent', '--format=%H', controlSha).split('\n').includes(pdr.commit),
    'TASK_SDK_PDR_NOT_ON_AUTHORITY_HISTORY')
  assert.equal(git('ls-tree', pdr.commit, '--', pdr.path),
    `100644 blob ${pdr.blob}\t${pdr.path}`, 'TASK_SDK_PDR_BLOB_MISMATCH')
  return git('show', `${pdr.commit}:${pdr.path}`)
}

// Only call with a record from trusted main. GSL accepts the exact PDR and verifies
// the private PMOS readback before publishing its commitment in that record.
export function taskSdkIdentityFromAdmission(admission, {root, controlSha}) {
  const projectKey = admission.files?.[0]?.projectKey
  assert(projectKey && admission.files.every(file => file.projectKey === projectKey), 'TASK_SDK_PROJECT_SCOPE_REJECTED')
  const identity = {repository: normalizeRepositorySlug(admission.repository), environment: admission.targetEnvironment,
    projectKey, taskId: admission.taskId}
  if (!Object.hasOwn(admission, 'sdkIdentityBinding')) return {identity}

  const binding = admission.sdkIdentityBinding
  assert(binding?.schemaVersion === '1.0' && sha.test(controlSha ?? '') && admission.approvalRef,
    'TASK_SDK_NATIVE_BINDING_INVALID')
  const {pdr, pmos} = binding
  assert(cardPath.test(pdr?.path ?? '') && sha.test(pdr?.commit ?? '') && sha.test(pdr?.blob ?? ''),
    'TASK_SDK_PDR_BINDING_INVALID')
  assert(typeof binding.initiativeId === 'string' && binding.initiativeId.length > 0,
    'TASK_SDK_INITIATIVE_BINDING_INVALID')
  const boundIdentity = {...identity, initiativeId: binding.initiativeId}
  const reservation = reserveTaskSdkIdentity(boundIdentity)
  assert(sha256.test(pmos?.readbackSha256 ?? '') && pmos.executionStatus === 'running'
    && Number.isFinite(Date.parse(pmos.verifiedAt)) && Date.parse(pmos.verifiedAt) <= Date.parse(admission.validFrom)
    && pmos.taskId === reservation.taskId
    && pmos.projectKey === reservation.projectKey && pmos.reservationId === reservation.reservationId
    && pmos.profileId === reservation.profileId, 'TASK_SDK_PMOS_BINDING_MISMATCH')

  const acceptedCard = readAcceptedPdr(root, controlSha, pdr)
  const cardLines = acceptedCard.split(/\r?\n/)
  assert(cardLines.some(line => /^\|\s*(Status projektu \/ etap BSDC|Akceptacja projektu i roadmapy)\s*\|[^|]*\bOWNER_ACCEPTED\b/.test(line)),
    'TASK_SDK_PDR_ACCEPTANCE_MISSING')
  const initiatives = cardLines.flatMap(line => {
    const row = /^\|\s*`?initiativeId`?\s*\|\s*`?([A-Za-z0-9][A-Za-z0-9._:-]*)`?\s*\|/.exec(line)
    return row ? [row[1]] : []
  })
  assert.deepEqual(initiatives, [binding.initiativeId], 'TASK_SDK_PDR_INITIATIVE_MISMATCH')
  const sdkIdentityBinding = {
    schemaVersion: '1.0', initiativeId: binding.initiativeId,
    pdr: {path: pdr.path, commit: pdr.commit, blob: pdr.blob},
    pmos: {taskId: pmos.taskId, projectKey: pmos.projectKey, reservationId: pmos.reservationId,
      profileId: pmos.profileId, readbackSha256: pmos.readbackSha256,
      executionStatus: pmos.executionStatus, verifiedAt: pmos.verifiedAt},
  }
  return {identity: boundIdentity, sdkIdentityBinding}
}

function assertAdmissionWindow(admission, now) {
  const opens = Date.parse(admission.validFrom)
  const closes = Date.parse(admission.validUntil)
  assert(Number.isFinite(now) && Number.isFinite(opens) && Number.isFinite(closes)
    && opens <= now && now < closes && closes > opens, 'TASK_SDK_SOURCE_ADMISSION_EXPIRED')
}

function assertTrustedIssuer(context) {
  assertTrustedContext(context)
  assert(context.event === 'workflow_dispatch' && context.controlSha === context.workflowSha, 'UNTRUSTED_EXECUTION')
  return context
}

export function taskSdkQualificationScope({context, number, runId, runAttempt, admission, resolution, registeredProject, now, root = authority}) {
  assertTrustedIssuer(context)
  assert(context.event === 'workflow_dispatch' && natural.test(number ?? '')
    && natural.test(runId ?? '') && natural.test(runAttempt ?? ''), 'TASK_SDK_RUN_IDENTITY_REJECTED')
  const historical = resolution.disposition === 'ACCEPTED_HISTORICAL_SOURCE'
  assert(historical || resolution.disposition === 'OPEN_CANDIDATE', 'TASK_SDK_SOURCE_ADMISSION_REQUIRED')
  assert(admission?.status === 'ACTIVE' && admission.scope === 'SOURCE_VALIDATION_ONLY'
    && admission.repository === context.repository && admission.targetEnvironment === 'development'
    && admission.id === resolution.admission?.recordId && resolution.admission?.kind === 'TRUSTED_RECORD'
    && resolution.admission.baseSha === (historical ? admission.baseSha : context.controlSha)
    && resolution.admission.actor === admission.actor
    && (!historical || resolution.sha === admission.sourceSha)
    && sha.test(resolution.sha ?? ''), 'TASK_SDK_SOURCE_ADMISSION_REQUIRED')
  assertAdmissionWindow(admission, now)
  assert(admission.files.every(file => file.projectKey === registeredProject.projectKey)
    && registeredProject.repository.slug === admission.repository,
  'TASK_SDK_PROJECT_SCOPE_REJECTED')
  const {identity, sdkIdentityBinding} = taskSdkIdentityFromAdmission(admission, {root, controlSha: context.controlSha})
  return {
    schemaVersion: sdkIdentityBinding ? '2.0' : '1.0', scope: historical ? HISTORICAL_SCOPE : SNAPSHOT_SCOPE,
    repository: context.repository, workflow: SNAPSHOT_WORKFLOW,
    workflowSha: context.controlSha, runId, runAttempt, candidatePr: number,
    sourceDisposition: resolution.disposition,
    sourceAdmissionId: admission.id, sourceAdmissionDigest: sourceAdmissionDigest(admission),
    originalSource: admission.sourceSha, validUntil: admission.validUntil,
    ...(sdkIdentityBinding ? {sdkIdentityBinding} : {}),
    identity,
  }
}

export function qualificationPolicyDigest(root) {
  const hash = createHash('sha256')
  hash.update(controlPolicyDigest(root))
  for (const name of DIGEST_INPUTS) {
    hash.update('\0' + name + '\0')
    hash.update(readFileSync(path.join(root, name)))
  }
  return hash.digest('hex')
}

export async function resolveTaskSdkAdmission({context, number, expected, desiredId, read, root = authority}) {
  assertTrustedIssuer(context)
  assert(natural.test(number ?? '') && sha.test(expected ?? ''), 'invalid task SDK selector')
  const record = trustedAdmissionById(desiredId, root)
  assert(Array.isArray(record?.files) && record.files.length > 0 && record.files.length <= 300,
    'TASK_SDK_SOURCE_ADMISSION_REQUIRED')
  const endpoint = `repos/${context.repository}/pulls/${number}`
  function disposition(pull) {
    assert(pull.user?.login === record.actor && pull.head?.repo?.full_name === context.repository
      && /^(architecture|sg2|srm)\/.+/.test(pull.head.ref ?? '')
      && pull.base?.repo?.full_name === context.repository && pull.base.ref === 'main'
      && pull.changed_files === record.files.length, 'TASK_SDK_PR_BINDING_REJECTED')
    if (pull.state === 'open' && pull.head.sha === expected && sha.test(pull.base.sha ?? '')) return 'OPEN_CANDIDATE'
    assert(pull.state === 'closed' && pull.merged === true && expected === record.sourceSha
      && sha.test(pull.merge_commit_sha ?? ''), 'TASK_SDK_PR_BINDING_REJECTED')
    try {
      for (const [previous, next] of [[expected, pull.merge_commit_sha], [pull.merge_commit_sha, context.controlSha]]) {
        execFileSync('git', ['--no-replace-objects', 'merge-base', '--is-ancestor', previous, next], {cwd: root, stdio: 'pipe'})
      }
    } catch {
      throw new Error('TASK_SDK_HISTORICAL_SOURCE_ANCESTRY_REJECTED')
    }
    return 'ACCEPTED_HISTORICAL_SOURCE'
  }
  const first = await read(endpoint)
  const sourceDisposition = disposition(first)
  const changes = []
  for (let page = 1; changes.length < first.changed_files; page++) {
    const files = await read(`${endpoint}/files?per_page=100&page=${page}`)
    assert(Array.isArray(files) && files.length > 0 && files.length <= 100, 'TASK_SDK_PR_FILES_REJECTED')
    changes.push(...files)
    assert(changes.length <= first.changed_files, 'TASK_SDK_PR_FILES_REJECTED')
  }
  const last = await read(endpoint)
  assert.equal(disposition(last), sourceDisposition, 'TASK_SDK_PR_BINDING_REJECTED')
  assert.equal(last.head.sha, first.head.sha, 'TASK_SDK_PR_BINDING_REJECTED')
  assert.equal(last.base.sha, first.base.sha, 'TASK_SDK_PR_BINDING_REJECTED')
  assert.equal(last.merge_commit_sha, first.merge_commit_sha, 'TASK_SDK_PR_BINDING_REJECTED')
  return {record, resolution: {sha: expected, disposition: sourceDisposition,
    admission: {kind: 'TRUSTED_RECORD', recordId: record.id, actor: record.actor,
      baseSha: sourceDisposition === 'OPEN_CANDIDATE' ? context.controlSha : record.baseSha, files: changes}}}
}

export async function assertLiveSdkAdmission(record, read, now) {
  const file = await read(`repos/${REPOSITORY}/contents/Canon/registries/controlled-source-admissions-v1.json?ref=main`)
  assert(file.encoding === 'base64' && typeof file.content === 'string' && file.content.length <= 2 * 1024 * 1024,
    'TASK_SDK_LIVE_ADMISSION_READ_REJECTED')
  const ledger = JSON.parse(Buffer.from(file.content, 'base64'))
  assert(ledger.schemaVersion === '1.0' && Array.isArray(ledger.records), 'TASK_SDK_LIVE_ADMISSION_READ_REJECTED')
  const matching = ledger.records.filter(entry => entry.id === record.id)
  assert(matching.length === 1 && matching[0].status === 'ACTIVE'
    && sourceAdmissionDigest(matching[0]) === sourceAdmissionDigest(record), 'TASK_SDK_LIVE_ADMISSION_CHANGED')
  assertAdmissionWindow(record, now ?? Date.now())
}

async function main(mode, env) {
  assert(['qualify', 'verify'].includes(mode), 'expected snapshot qualification or verification')
  const context = assertTrustedIssuer({repository: env.GITHUB_REPOSITORY, ref: env.GITHUB_REF,
    workflowRef: env.GITHUB_WORKFLOW_REF, event: env.GITHUB_EVENT_NAME, actor: env.GITHUB_ACTOR,
    triggeringActor: env.GITHUB_TRIGGERING_ACTOR, controlSha: env.GITHUB_SHA, workflowSha: env.GITHUB_WORKFLOW_SHA})
  const expected = env.EXPECTED_SHA
  const number = env.CANDIDATE_PR
  assert(natural.test(number ?? '') && sha.test(expected ?? '') && env.SOURCE_ADMISSION_ID, 'exact admitted task inputs required')
  assert.equal(execFileSync('git', ['--no-replace-objects', 'rev-parse', 'HEAD'],
    {cwd: authority, encoding: 'utf8'}).trim(), context.controlSha, 'TASK_SDK_CONTROL_CHECKOUT_MISMATCH')
  assertPristineSourceInput(authority, context.controlSha)
  assertPristineSourceInput(env.CANDIDATE_ROOT, expected)

  async function read(endpoint) {
    const response = await fetch(`https://api.github.com/${endpoint}`, {redirect: 'error',
      headers: {Accept: 'application/vnd.github+json', Authorization: `Bearer ${env.GH_TOKEN}`}})
    assert(response.ok, 'TASK_SDK_PR_READ_FAILED')
    return response.json()
  }
  const {record: admission, resolution} = await resolveTaskSdkAdmission({context, number, expected,
    desiredId: env.SOURCE_ADMISSION_ID, read})
  await assertLiveSdkAdmission(admission, read)
  assertArchitectureCheckout(env.CANDIDATE_ROOT, expected, resolution.admission, authority)
  const registeredProject = resolveProjectProfile(admission.files[0].projectKey, authority)
  const scope = taskSdkQualificationScope({context, number, runId: env.GITHUB_RUN_ID, runAttempt: env.GITHUB_RUN_ATTEMPT,
    admission, resolution, registeredProject, now: Date.now()})
  const {identity, ...proof} = scope
  const request = {root: env.CANDIDATE_ROOT, identity, base: resolution.admission.baseSha, candidate: expected,
    policyDigest: qualificationPolicyDigest(authority)}
  const artifact = path.join(env.RUNNER_TEMP, 'task-sdk-snapshot', 'qualification.json')
  if (mode === 'qualify') {
    const snapshot = materializeTaskSdkSnapshot(request)
    assert(!snapshot.changes.some(change => change.path.startsWith('packages/platform-contracts/')),
      'TASK_SDK_CORE_CHANGE_REQUIRES_CANONICAL_ADOPTION')
    if (proof.scope === SNAPSHOT_SCOPE) assertTaskSdkReaderCoverage(env.CANDIDATE_ROOT, snapshot)
    await assertLiveSdkAdmission(admission, read)
    writeFileSync(artifact, JSON.stringify({...proof, snapshot}) + '\n', {flag: 'wx', mode: 0o600})
    console.log(`${proof.scope} for ${expected} (${Object.keys(snapshot.record.inputs).length} physical paths)`)
    return
  }

  const stat = lstatSync(artifact)
  assert(stat.isFile() && stat.size <= 4 * 1024 * 1024, 'invalid task SDK qualification artifact')
  const {snapshot, ...binding} = JSON.parse(readFileSync(artifact, 'utf8'))
  assert.deepEqual(binding, proof, 'TASK_SDK_QUALIFICATION_PROVENANCE_MISMATCH')
  const verified = verifyTaskSdkSnapshot(snapshot, request)
  assert(!verified.changes.some(change => change.path.startsWith('packages/platform-contracts/')),
    'TASK_SDK_CORE_CHANGE_REQUIRES_CANONICAL_ADOPTION')
  if (proof.scope === SNAPSHOT_SCOPE) assertTaskSdkReaderCoverage(env.CANDIDATE_ROOT, verified)
  await assertLiveSdkAdmission(admission, read)
  console.log(`Independently verified task SDK inputs for ${expected}. Existing product and merge controls apply.`)
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv[2], process.env).catch(error => {
    console.error(error.message)
    process.exitCode = 1
  })
}
