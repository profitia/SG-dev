import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {chmodSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname, join} from 'node:path'
import test from 'node:test'
import {planSdkProvisioning} from './development-bridge.mjs'
import {materializeTaskSdkSnapshot, reserveTaskSdkIdentity, SDK_SOURCE_RECORD, verifyTaskSdkSnapshot} from './task-sdk-snapshot.mjs'

const hash = input => createHash('sha256').update(input).digest('hex')
const manifest = 'packages/platform-contracts/package.json'
const receipt = 'evidence/sdk-receipt.json'
const coverage = 'evidence/predecessor.json'
const first = 'apps/alpha/source.mjs'
const second = 'apps/beta/consumer.ts'
const common = {repository: 'example/platform', environment: 'development'}
const profile = {...common, projectKey: 'NEW_PROFILE', initiativeId: 'NEW-INITIATIVE'}
const policyDigest = 'a'.repeat(64)

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'task-sdk-snapshot-'))
  t.after(() => rmSync(root, {force: true, recursive: true}))
  const git = (...args) => execFileSync('git', args, {cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']}).trim()
  function write(name, bytes) {
    mkdirSync(dirname(join(root, name)), {recursive: true})
    writeFileSync(join(root, name), bytes)
  }
  function commit(message) {
    git('add', '--all')
    git('commit', '-qm', message)
    return git('rev-parse', 'HEAD')
  }
  git('init', '-q')
  git('config', 'user.email', 'sdk-tests@example.invalid')
  git('config', 'user.name', 'SDK tests')
  const original = {
    [manifest]: '{"version":"1.0.0"}\n',
    [receipt]: '{"retained":true}\n',
    [first]: 'export const one = 1\n',
    [second]: 'export const two = 2\n',
  }
  for (const [name, content] of Object.entries(original)) write(name, content)
  const inputs = Object.fromEntries(Object.entries(original).map(([name, content]) => [name, hash(content)]))
  const previous = JSON.stringify({inputs})
  write(coverage, previous)
  const baseline = commit('accepted historical SDK inputs')
  const record = {
    schemaVersion: '1.0',
    scope: 'CURRENT_SDK_SOURCE_INTEGRITY_ONLY',
    platformVersion: '1.0.0',
    sourceSnapshotSha: baseline,
    runtimeActivated: false,
    permissionsChanged: false,
    providerCallsPerformed: false,
    deploymentPerformed: false,
    inputs,
    baselines: {history: {sha: baseline}},
    coverageRecords: [{baseline: 'history', path: coverage, sha256: hash(previous)}],
    retainedReceipts: {[receipt]: {baseline: 'history', sha256: inputs[receipt]}},
    metadata: {sdkDigests: {testDigest: 'b'.repeat(64)}, optionalPackageDigests: {}},
  }
  write(SDK_SOURCE_RECORD, JSON.stringify(record))
  const base = commit('accepted SDK descriptor')
  function compose(message, mutate) {
    git('switch', '--quiet', '--detach', base)
    mutate()
    return commit(message)
  }
  function context(candidate, identity = {...profile, taskId: 'FIRST-TASK'}) {
    return {root, identity, base, candidate, policyDigest}
  }
  return {root, git, write, record, compose, context, original}
}

test('reservation is stable per registered profile and distinct per task', () => {
  const card = reserveTaskSdkIdentity(profile)
  const alpha = reserveTaskSdkIdentity({...profile, taskId: 'TASK-ALPHA'})
  const beta = reserveTaskSdkIdentity({...profile, taskId: 'TASK-BETA'})
  assert.deepEqual(reserveTaskSdkIdentity(profile), card)
  assert.equal(alpha.profileId, card.profileId)
  assert.equal(beta.profileId, card.profileId)
  assert.equal(alpha.reservationId, reserveTaskSdkIdentity({...profile, initiativeId: null, taskId: 'TASK-ALPHA'}).reservationId)
  assert.notEqual(alpha.reservationId, beta.reservationId)
  assert.notEqual(reserveTaskSdkIdentity({...profile, projectKey: 'ANOTHER_PROFILE'}).profileId, card.profileId)
  assert.notEqual(reserveTaskSdkIdentity({...common, projectKey: 'UNSEEN', taskId: 'TASK-BETA'}).profileId, card.profileId)
  assert.throws(() => reserveTaskSdkIdentity({...profile, environment: 'production'}), /Development/)
})

test('a new or existing BSDC card and its tasks use the same logical profile', t => {
  const f = fixture(t)
  const plan = {repository: 'profitia/SG-dev', targetEnvironment: 'development', projectKey: 'NEW_PROFILE'}
  const cardPath = 'Canon/proposals/bsdc/NEW_PROFILE/example-development.md'
  const launch = {targets: [cardPath], initiativeId: 'NEW-INITIATIVE', taskId: 'CREATE-CARD', scope: 'documentation'}
  const creation = planSdkProvisioning(plan, launch, f.root)
  assert.equal(creation.cards.length, 1)
  assert.equal(creation.task, null)
  f.write(cardPath, '# Project card\n\n| `initiativeId` | `NEW-INITIATIVE` |\n')
  const resume = planSdkProvisioning(plan, {targets: [first], sdkCardPath: cardPath,
    taskId: 'IMPLEMENT', scope: 'implementation'}, f.root)
  assert.equal(resume.task.profileId, creation.cards[0].reservation.profileId)
  assert.throws(() => planSdkProvisioning(plan, {...launch, initiativeId: 'FOREIGN-INITIATIVE'}, f.root),
    /identities do not match/)
})

test('two disjoint exact Git candidates can share a base and keep independent physical proofs', t => {
  const f = fixture(t)
  const alpha = f.compose('alpha source', () => f.write(first, 'export const one = 10\n'))
  const beta = f.compose('beta consumer', () => {
    f.write(second, 'export const two = 20\n')
    f.write('apps/beta/additional.mjs', 'export const extra = 1\n')
  })
  const alphaContext = f.context(alpha)
  const betaContext = f.context(beta, {...common, projectKey: 'UNSEEN', taskId: 'BETA-TASK'})
  const a = materializeTaskSdkSnapshot(alphaContext)
  const b = materializeTaskSdkSnapshot(betaContext)
  assert.equal(a.record.inputs[second], hash(f.original[second]))
  assert.equal(b.record.inputs[first], hash(f.original[first]))
  assert.equal(b.record.inputs['apps/beta/additional.mjs'], hash('export const extra = 1\n'))
  assert.equal(a.record.inputs[first], hash('export const one = 10\n'))
  assert.deepEqual(a.record.baselines, b.record.baselines)
  assert.deepEqual(a.record.retainedReceipts, f.record.retainedReceipts)
  assert.deepEqual(a.record.coverageRecords, f.record.coverageRecords)
  assert.equal(a.record.sourceAdmission.status, 'NOT_ADMITTED')
  assert.equal(a.deltaDigest.length, 64)
  assert.deepEqual(verifyTaskSdkSnapshot(a, alphaContext), a)
  assert.deepEqual(verifyTaskSdkSnapshot(b, betaContext), b)
  assert.throws(() => verifyTaskSdkSnapshot(a, betaContext), /independently reconstructed/)
  assert.throws(() => verifyTaskSdkSnapshot(a, {...alphaContext, policyDigest: '0'.repeat(64)}), /independently reconstructed/)
  const changed = structuredClone(a)
  delete changed.record.inputs[second]
  assert.throws(() => verifyTaskSdkSnapshot(changed, alphaContext), /independently reconstructed/)
})

test('a shared descriptor edit, missing covered input, replaced receipt or symlink is rejected', t => {
  const f = fixture(t)
  const wrongRecord = f.compose('change shared descriptor', () => f.write(SDK_SOURCE_RECORD, '{}'))
  assert.throws(() => materializeTaskSdkSnapshot(f.context(wrongRecord)), /replace the shared SDK descriptor/)
  const missing = f.compose('remove accepted input', () => rmSync(join(f.root, first)))
  assert.throws(() => materializeTaskSdkSnapshot(f.context(missing)), /Missing Git source path/)
  const wrongReceipt = f.compose('replace receipt', () => f.write(receipt, '{}'))
  assert.throws(() => materializeTaskSdkSnapshot(f.context(wrongReceipt)), /unchanged current historical receipt/)
  const link = f.compose('add symlink', () => symlinkSync('consumer.ts', join(f.root, 'apps/beta/link.mjs')))
  assert.throws(() => materializeTaskSdkSnapshot(f.context(link)), /regular Git blob/)
})

test('Git mode changes are bound even when the SDK input bytes are identical', t => {
  const f = fixture(t)
  const candidate = f.compose('mark source executable', () => chmodSync(join(f.root, first), 0o755))
  const snapshot = materializeTaskSdkSnapshot(f.context(candidate))
  assert.equal(snapshot.changes[0].before.blob, snapshot.changes[0].after.blob)
  assert.equal(snapshot.changes[0].before.mode, '100644')
  assert.equal(snapshot.changes[0].after.mode, '100755')
})
