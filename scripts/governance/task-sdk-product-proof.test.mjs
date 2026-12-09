import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import path from 'node:path'
import test from 'node:test'
import {pathToFileURL} from 'node:url'
import {assertProductTaskSdkBinding, assertTaskSdkRunBinding, decodeTaskSdkArtifact, readVerifiedTaskSdkContext} from './task-sdk-product-proof.mjs'
import {collectProductWorkerCoverage, productQualificationRequired} from './task-sdk-product-run-input.mjs'

const workflow = '.github/workflows/platform-contracts-ci.yml'
const repository = 'profitia/SG-dev'
const candidateSha = 'a'.repeat(40)
const controlSha = 'b'.repeat(40)

test('product qualification is mandatory for a Native admission selected by the controller', () => {
  const context = {controlSha, runId: '813'}
  const lookup = id => {
    assert.equal(id, 'selected-record')
    return {sdkIdentityBinding: null}
  }
  const resolution = {...context, admission: {kind: 'TRUSTED_RECORD', recordId: 'selected-record'}}
  assert.equal(productQualificationRequired(resolution, context, lookup), true)
  assert.equal(productQualificationRequired(resolution, context, () => ({taskId: 'historical-task'})), false)
  assert.equal(productQualificationRequired(context, context, () => assert.fail('unexpected record lookup')), false)
  assert.throws(() => productQualificationRequired({...resolution, runId: '812'}, context, lookup),
    /SDK_PRODUCT_RESOLUTION_MISMATCH/)
})

test('only coverage that places the exact product test and trusted resolver in one worker is evidence', t => {
  const directory = mkdtempSync(path.join(realpathSync(tmpdir()), 'task-sdk-worker-'))
  t.after(() => rmSync(directory, {force: true, recursive: true}))
  const testUrl = 'file:///execution/apps/sg-runtime/tests/private-host.integration.test.mjs'
  const resolverUrl = 'file:///control/scripts/governance/task-sdk-product-proof.mjs'
  const testUrls = new Map([[testUrl, 'apps/sg-runtime/tests/private-host.integration.test.mjs']])
  const moduleRange = {startOffset: 0, endOffset: 50, count: 1}
  const callbackRange = {startOffset: 21, endOffset: 48, count: 1}
  const product = {url: testUrl, functions: [{ranges: [moduleRange]}, {ranges: [callbackRange]}]}
  const resolverRanges = [{startOffset: 10, endOffset: 37, count: 2}]
  const resolver = {url: resolverUrl, functions: [{functionName: 'readVerifiedTaskSdkContext', ranges: resolverRanges}]}
  const save = (number, result, sourceMaps) => writeFileSync(path.join(directory, `coverage-${number}-1000-0.json`),
    JSON.stringify({result, 'source-map-cache': sourceMaps}))

  save(1, [product])
  save(2, [resolver])
  save(3, [product, {...resolver, url: 'file:///execution/scripts/governance/task-sdk-product-proof.mjs'}])
  save(4, [product, {...resolver, functions: [{functionName: 'readVerifiedTaskSdkContext', ranges: [{count: 0}]}]}])
  save(6, [{...product, functions: [{ranges: [moduleRange]}, {ranges: [{...callbackRange, count: 0}]}]}, resolver])
  save(7, [product, resolver], {[testUrl]: {lineLengths: [50], data: {version: 3, sources: ['file:///unrelated.mjs'], mappings: 'AAAA'}}})
  assert.throws(() => collectProductWorkerCoverage(directory, testUrls, resolverUrl), /SDK_PRODUCT_WORKER_COVERAGE_REQUIRED/)

  save(5, [product, resolver], {[testUrl]: {lineLengths: [50], data: {version: 3, sources: [testUrl], mappings: 'AAAA',
    sourcesContent: ['excluded'], names: ['excluded']}}})
  const [worker, ...other] = collectProductWorkerCoverage(directory, testUrls, resolverUrl)
  assert.deepEqual(other, [])
  assert.equal(worker.file, 'coverage-5-1000-0.json')
  assert.deepEqual(worker.tests, [...testUrls.values()])
  assert.equal(worker.verifiedResolverInvocations, 2)
  assert.match(worker.coverageSha256, /^[0-9a-f]{64}$/)
  assert.deepEqual(worker.trace, {resolver: resolverRanges, tests: [{path: [...testUrls.values()][0],
    functions: [[moduleRange], [callbackRange]], sourceMap: {version: 3, mappings: 'AAAA', lineLengths: [50]}}]})
  assert.equal(worker.traceSha256, createHash('sha256').update(JSON.stringify(worker.trace)).digest('hex'))

  const inlineMap = (source) => 'data:application/json;base64,' + Buffer.from(JSON.stringify({
    version: 3, sources: [source], mappings: 'AAAA', sourcesContent: ['excluded'],
  })).toString('base64')
  const cache = (url) => ({[testUrl]: {lineLengths: [50], data: null, url}})
  save(8, [product, resolver], cache(inlineMap('/execution/apps/sg-runtime/tests/private-host.integration.test.mjs')))
  save(9, [product, resolver], cache(inlineMap('/foreign/apps/sg-runtime/tests/private-host.integration.test.mjs')))
  save(10, [product, resolver], cache('https://unrelated.example/test.map'))
  save(11, [product, resolver], cache('data:application/json;base64,not-valid-base64'))
  const mappedWorkers = collectProductWorkerCoverage(directory, testUrls, resolverUrl)
  assert.deepEqual(mappedWorkers.map(entry => entry.file), ['coverage-5-1000-0.json', 'coverage-8-1000-0.json'])
  assert.deepEqual(mappedWorkers[1].trace, worker.trace)
})

test('reads native V8 coverage from a Node test subprocess', t => {
  const directory = mkdtempSync(path.join(realpathSync(tmpdir()), 'task-sdk-native-'))
  t.after(() => rmSync(directory, {force: true, recursive: true}))
  const coverage = path.join(directory, 'coverage')
  mkdirSync(coverage)
  const product = path.join(directory, 'product.test.mjs')
  const resolver = path.join(directory, 'resolver.mjs')
  writeFileSync(resolver, 'export function readVerifiedTaskSdkContext() { return 1 }\n')
  writeFileSync(product, `import test from 'node:test'
import assert from 'node:assert/strict'
import {readVerifiedTaskSdkContext} from './resolver.mjs'
test('fixture', () => assert.equal(readVerifiedTaskSdkContext(), 1))
`)
  execFileSync(process.execPath, ['--test', product], {env: {NODE_V8_COVERAGE: coverage}})
  const [worker, ...other] = collectProductWorkerCoverage(coverage,
    new Map([[pathToFileURL(product).href, 'product.test.mjs']]), pathToFileURL(resolver).href)
  assert.deepEqual(other, [])
  assert.deepEqual(worker.tests, ['product.test.mjs'])
  assert.equal(worker.verifiedResolverInvocations, 1)
})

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


test('product verifies the binding and keeps legacy proofs task-only', () => {
  const trusted = {pdr: {blob: 'a'.repeat(40)}, pmos: {readbackSha256: 'c'.repeat(64)}}
  const nativeProof = {schemaVersion: '2.0', sdkIdentityBinding: trusted}
  const legacyProof = {schemaVersion: '1.0'}
  assert.doesNotThrow(() => assertProductTaskSdkBinding(nativeProof, trusted))
  assert.doesNotThrow(() => assertProductTaskSdkBinding(legacyProof, undefined))
  assert.throws(() => assertProductTaskSdkBinding(legacyProof, trusted), /SDK_PROOF_IDENTITY_BINDING_VERSION_MISMATCH/)
  assert.throws(() => assertProductTaskSdkBinding(nativeProof, undefined), /SDK_PROOF_IDENTITY_BINDING_VERSION_MISMATCH/)
  assert.throws(() => assertProductTaskSdkBinding(nativeProof, {...trusted, pmos: {readbackSha256: 'd'.repeat(64)}}),
    /SDK_PROOF_IDENTITY_BINDING_MISMATCH/)
})
