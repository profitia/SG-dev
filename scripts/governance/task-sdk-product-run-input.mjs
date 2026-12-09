import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {appendFileSync, closeSync, constants, fstatSync, lstatSync, openSync, readFileSync, readdirSync,
  realpathSync, writeFileSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath, pathToFileURL} from 'node:url'
import {assertTrustedContext, REPOSITORY, WORKFLOW} from './controlled-package-ci.mjs'
import {verifyProductTaskSdkInput} from './task-sdk-product-proof.mjs'
import {trustedAdmissionById} from './development-execution.mjs'
import {assertLiveSdkAdmission} from './task-sdk-snapshot-qualification.mjs'

const numeric = /^[1-9][0-9]*$/
const repo = `repos/${REPOSITORY}`
const authority = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

function portableRanges({ranges}) {
  return ranges.map(({startOffset, endOffset, count}) => {
    assert([startOffset, endOffset, count].every(Number.isSafeInteger) && startOffset >= 0
      && endOffset > startOffset && count >= 0, 'SDK_PRODUCT_COVERAGE_RANGE_REJECTED')
    return {startOffset, endOffset, count}
  })
}

function inlineSourceMap(value, url) {
  const prefix = 'data:application/json;base64,'
  if (typeof value !== 'string' || value.length > 2 * 1024 * 1024 || !value.startsWith(prefix)) return null
  const encoded = value.slice(prefix.length)
  const bytes = Buffer.from(encoded, 'base64')
  if (bytes.toString('base64') !== encoded) return null
  try {
    const data = JSON.parse(bytes.toString('utf8'))
    if (!Array.isArray(data?.sources) || data.sources.length !== 1) return null
    if (data.sources[0] !== url && data.sources[0] !== fileURLToPath(url)) return null
    return {...data, sources: [url]}
  } catch {
    return null
  }
}

function portableSourceMap(entry, url) {
  if (!entry) return undefined
  const {lineLengths} = entry
  // Some Node workers retain an inline map URL while leaving parsed data null.
  const data = entry.data === null ? inlineSourceMap(entry.url, url) : entry.data
  if (!(data?.version === 3 && !data.sourceRoot && data.sources?.length === 1 && data.sources[0] === url
    && typeof data.mappings === 'string' && /^[A-Za-z0-9+/,;]*$/.test(data.mappings)
    && Array.isArray(lineLengths) && lineLengths.every(value => Number.isSafeInteger(value) && value >= 0))) return null
  return {version: 3, mappings: data.mappings, lineLengths}
}

export function collectProductWorkerCoverage(directory, testUrls, resolverUrl) {
  assert(realpathSync(directory) === directory && lstatSync(directory).isDirectory(), 'SDK_PRODUCT_COVERAGE_DIRECTORY_REJECTED')
  const entries = readdirSync(directory).sort()
  assert(entries.length > 0 && entries.length <= 2048, 'SDK_PRODUCT_COVERAGE_COUNT_REJECTED')
  const workers = []
  for (const name of entries) {
    assert(/^coverage-\d+-\d+-\d+\.json$/.test(name), 'SDK_PRODUCT_COVERAGE_FILE_REJECTED')
    const file = path.join(directory, name)
    const fd = openSync(file, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK)
    let raw
    try {
      const stat = fstatSync(fd)
      assert(stat.isFile() && stat.size <= 32 * 1024 * 1024, 'SDK_PRODUCT_COVERAGE_FILE_REJECTED')
      raw = readFileSync(fd)
    } finally { closeSync(fd) }
    const {result, 'source-map-cache': sourceMaps} = JSON.parse(raw)
    assert(Array.isArray(result), 'SDK_PRODUCT_COVERAGE_FORMAT_REJECTED')
    const executedTestScripts = result.filter(script => testUrls.has(script.url)
      && script.functions.slice(1).some(fn => fn.ranges[0]?.count > 0))
    if (executedTestScripts.length === 0) continue
    const resolver = result.filter(script => script.url === resolverUrl)
    if (resolver.length === 0) continue
    assert.equal(resolver.length, 1, 'SDK_PRODUCT_COVERAGE_RESOLVER_REJECTED')
    const resolverFunction = resolver[0].functions.find(fn => fn.functionName === 'readVerifiedTaskSdkContext')
    const counter = resolverFunction?.ranges[0]?.count
    if (counter === undefined || counter === 0) continue
    assert(Number.isSafeInteger(counter) && counter > 0, 'SDK_PRODUCT_COVERAGE_COUNTER_REJECTED')
    // Keep source offsets and mapping coordinates for independent review. Do
    // not publish the rest of the worker's modules, paths or source contents.
    const testTraces = executedTestScripts.map(script => ({path: testUrls.get(script.url),
      functions: script.functions.map(portableRanges),
      sourceMap: portableSourceMap(sourceMaps?.[script.url], script.url)})).filter(test => test.sourceMap !== null)
    if (testTraces.length === 0) continue
    const trace = {
      resolver: portableRanges(resolverFunction),
      tests: testTraces,
    }
    const tests = [...new Set(trace.tests.map(test => test.path))].sort()
    workers.push({file: name, coverageSha256: createHash('sha256').update(raw).digest('hex'), tests,
      verifiedResolverInvocations: counter, traceSha256: createHash('sha256').update(JSON.stringify(trace)).digest('hex'), trace})
  }
  assert(workers.length > 0, 'SDK_PRODUCT_WORKER_COVERAGE_REQUIRED')
  return workers
}

function saveProductWorkerEvidence(env, runnerTemp, snapshot, runId) {
  const execution = realpathSync(env.EXECUTION_ROOT)
  assert(path.dirname(execution) === runnerTemp && env.GITHUB_JOB === 'controlled-sg2'
    && numeric.test(env.GITHUB_RUN_ID ?? '') && numeric.test(env.GITHUB_RUN_ATTEMPT ?? ''), 'SDK_PRODUCT_WORKER_CONTEXT_REJECTED')
  const git = (...args) => execFileSync('git', ['--no-replace-objects', ...args], {cwd: execution, encoding: 'utf8'})
  assert.equal(git('rev-parse', 'HEAD').trim(), snapshot.candidate, 'SDK_PRODUCT_EXACT_INPUTS_REQUIRED')
  assert.equal(git('rev-parse', 'HEAD^{tree}').trim(), snapshot.tree, 'SDK_PRODUCT_EXACT_INPUTS_REQUIRED')
  const tests = git('ls-tree', '-r', '-z', '--name-only', 'HEAD', '--', 'apps/sg-runtime/tests').split('\0')
    .filter(name => /\.test\.(?:[cm]?js|tsx?)$/.test(name))
  const testUrls = new Map(tests.map(name => [pathToFileURL(path.join(execution, name)).href, name]))
  const resolverPath = 'scripts/governance/task-sdk-product-proof.mjs'
  const resolverUrl = pathToFileURL(path.join(authority, resolverPath)).href
  const authorityGit = (...args) => execFileSync('git', ['--no-replace-objects', ...args], {cwd: authority, encoding: 'utf8'}).trim()
  const resolverBlob = authorityGit('rev-parse', `${env.GITHUB_WORKFLOW_SHA}:${resolverPath}`)
  assert.equal(authorityGit('hash-object', '--no-filters', '--', resolverPath), resolverBlob, 'SDK_PRODUCT_WORKER_RESOLVER_CHANGED')
  const workers = collectProductWorkerCoverage(path.join(runnerTemp, 'task-sdk-worker-coverage'), testUrls, resolverUrl)
  const testBlobs = Object.fromEntries([...new Set(workers.flatMap(worker => worker.tests))].sort().map(name => {
    const file = path.join(execution, name)
    const blob = git('rev-parse', `HEAD:${name}`).trim()
    assert(realpathSync(file) === file && lstatSync(file).isFile(), 'SDK_PRODUCT_WORKER_TEST_PATH_REJECTED')
    assert.equal(git('hash-object', '--no-filters', '--', name).trim(), blob, 'SDK_PRODUCT_WORKER_TEST_CHANGED')
    return [name, blob]
  }))
  const evidence = {schemaVersion: '1.1', scope: 'EXACT_TASK_SDK_PRODUCT_WORKER_OBSERVATION',
    repository: env.GITHUB_REPOSITORY, workflow: WORKFLOW, workflowSha: env.GITHUB_WORKFLOW_SHA, runId: env.GITHUB_RUN_ID,
    runAttempt: env.GITHUB_RUN_ATTEMPT, job: env.GITHUB_JOB, qualificationRunId: runId,
    candidatePr: env.CANDIDATE_PR, candidate: snapshot.candidate, tree: snapshot.tree,
    sourceAdmissionId: env.SOURCE_ADMISSION_ID, inputSha256: env.TASK_SDK_RUNTIME_INPUT_DIGEST,
    recordSha256: snapshot.recordSha256, policyDigest: snapshot.policyDigest, resolverBlob, testBlobs, workers}
  writeFileSync(path.join(runnerTemp, 'task-sdk-product-worker-evidence.json'), JSON.stringify(evidence) + '\n', {flag: 'wx', mode: 0o400})
}

export function productQualificationRequired(resolution, {controlSha, runId}, readAdmission) {
  assert(resolution?.controlSha === controlSha && resolution.runId === runId,
    'SDK_PRODUCT_RESOLUTION_MISMATCH')
  if (resolution.admission?.kind !== 'TRUSTED_RECORD') return false
  const recordId = resolution.admission.recordId
  assert(typeof recordId === 'string' && recordId.length > 0, 'SDK_PRODUCT_RESOLUTION_MISMATCH')
  return Object.hasOwn(readAdmission(recordId), 'sdkIdentityBinding')
}

async function productInput(mode, env) {
  assertTrustedContext({repository: env.GITHUB_REPOSITORY, ref: env.GITHUB_REF, workflowRef: env.GITHUB_WORKFLOW_REF,
    event: env.GITHUB_EVENT_NAME, actor: env.GITHUB_ACTOR, triggeringActor: env.GITHUB_TRIGGERING_ACTOR,
    controlSha: env.GITHUB_SHA})
  assert(env.GITHUB_EVENT_NAME === 'workflow_dispatch' && env.GITHUB_WORKFLOW_SHA === env.GITHUB_SHA,
    'SDK_PRODUCT_TRUSTED_WORKFLOW_REQUIRED')
  const runnerTemp = realpathSync(env.RUNNER_TEMP)
  const runId = env.TASK_SDK_RUN_ID
  if (mode === 'prepare' && !runId) {
    // Use the trusted controller's selection, including admissions found by SHA.
    const resolution = JSON.parse(readFileSync(path.join(runnerTemp, 'controlled-package-resolution.json'), 'utf8'))
    const required = productQualificationRequired(resolution,
      {controlSha: env.GITHUB_SHA, runId: env.GITHUB_RUN_ID}, id => trustedAdmissionById(id, authority))
    assert(!required, 'SDK_PRODUCT_NATIVE_QUALIFICATION_REQUIRED')
    return
  }
  assert(numeric.test(runId ?? '') && numeric.test(env.CANDIDATE_PR ?? '')
    && /^[a-f0-9]{40}$/.test(env.EXPECTED_SHA ?? '') && env.SOURCE_ADMISSION_ID, 'SDK_PRODUCT_EXACT_INPUTS_REQUIRED')
  assert(runId !== env.GITHUB_RUN_ID, 'SDK_PRODUCT_INDEPENDENT_QUALIFICATION_REQUIRED')
  const request = endpoint => execFileSync('gh', ['api', '--method', 'GET', endpoint], {
    env: {PATH: env.PATH, GH_TOKEN: env.GH_TOKEN, GH_PROMPT_DISABLED: '1'}, maxBuffer: 8 * 1024 * 1024,
    timeout: 30000, stdio: ['ignore', 'pipe', 'pipe'],
  })
  const read = endpoint => JSON.parse(request(endpoint))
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
    saveProductWorkerEvidence(env, runnerTemp, snapshot, runId)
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
