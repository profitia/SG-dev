import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname, join} from 'node:path'
import test from 'node:test'
import {reserveTaskSdkIdentity} from './task-sdk-snapshot.mjs'
import {assertRegisteredTaskSdkReservation, materializeProvisionedTaskSdk} from './task-sdk-provisioning.mjs'

const reservation = reserveTaskSdkIdentity({repository: 'profitia/sg-dev', environment: 'development',
  projectKey: 'SG2', initiativeId: 'NEW-LOCAL-INITIATIVE', taskId: 'NEW-LOCAL-T01'})
const registration = {taskId: reservation.taskId, executionStatus: 'running', reservation}

test('only the existing active registration can materialize its task snapshot', () => {
  assert.deepEqual(assertRegisteredTaskSdkReservation(reservation, registration), reservation)
  for (const invalid of [undefined, {...registration, taskId: 'OTHER-TASK'}, {...registration, executionStatus: 'completed'}]) {
    assert.throws(() => assertRegisteredTaskSdkReservation(reservation, invalid), /PROVISIONED_SDK_PMOS_REGISTRATION_REQUIRED/)
  }
})

test('the same task id cannot be reattached to a different initiative during materialization', () => {
  const otherProfile = reserveTaskSdkIdentity({...reservation, initiativeId: 'OTHER-INITIATIVE'})
  assert.equal(otherProfile.reservationId, reservation.reservationId)
  assert.notEqual(otherProfile.profileId, reservation.profileId)
  assert.throws(() => assertRegisteredTaskSdkReservation(otherProfile, registration), /PROVISIONED_SDK_PMOS_IDENTITY_MISMATCH/)
})


test('local provisioning enforces the current authority and trusted Native PMOS commitment before materializing', async t => {
  const authority = mkdtempSync(join(realpathSync(tmpdir()), 'provisioning-native-test-'))
  t.after(() => rmSync(authority, {recursive: true, force: true}))
  const git = (...args) => execFileSync('git', args, {cwd: authority, encoding: 'utf8'}).trim()
  const write = (file, data) => {
    mkdirSync(dirname(join(authority, file)), {recursive: true})
    writeFileSync(join(authority, file), data)
  }
  git('init', '-q')
  git('config', 'user.name', 'SDK regression tests')
  git('config', 'user.email', 'sdk-tests@example.invalid')
  const pdr = 'Canon/proposals/bsdc/SG2/TEST-CARD.md'
  write(pdr, `| initiativeId | ${reservation.initiativeId} |\n| Status projektu / etap BSDC | OWNER_ACCEPTED |\n`)
  git('add', '--all')
  git('commit', '-qm', 'Accepted test Card')
  const sourceSha = git('rev-parse', 'HEAD')
  const id = `SG2:${reservation.taskId}`
  const start = Date.now() - 60000
  const record = {
    id, status: 'ACTIVE', scope: 'SOURCE_VALIDATION_ONLY', repository: 'profitia/SG-dev',
    taskId: reservation.taskId, targetEnvironment: 'development', sourceSha,
    approvalRef: 'unit-test-reference', validFrom: new Date(start).toISOString(),
    validUntil: new Date(start + 3600000).toISOString(), files: [{projectKey: 'SG2'}],
    sdkIdentityBinding: {
      schemaVersion: '1.0', initiativeId: reservation.initiativeId,
      pdr: {path: pdr, commit: sourceSha, blob: git('rev-parse', `${sourceSha}:${pdr}`)},
      pmos: {...reservation, executionStatus: 'running', verifiedAt: new Date(start).toISOString(), readbackSha256: 'a'.repeat(64)},
    },
  }
  const ledger = {schemaVersion: '1.0', records: [record]}
  write('Canon/registries/controlled-source-admissions-v1.json', JSON.stringify(ledger))
  git('add', '--all')
  git('commit', '-qm', 'Trusted test registry')
  const main = git('rev-parse', 'HEAD')
  git('update-ref', 'refs/remotes/origin/main', main)
  const read = endpoint => endpoint.endsWith('/git/ref/heads/main') ? {object: {sha: main}}
    : {encoding: 'base64', content: Buffer.from(JSON.stringify(ledger)).toString('base64')}
  const options = {authority, admissionId: id, candidate: main, reservation, registration, read}
  await assert.rejects(materializeProvisionedTaskSdk({...options, read: () => ({object: {sha: sourceSha}})}),
    /PROVISIONED_SDK_AUTHORITY_CHANGED/)
  await assert.rejects(materializeProvisionedTaskSdk(options), /PROVISIONED_SDK_PMOS_READBACK_MISMATCH/)
  const legacy = reserveTaskSdkIdentity({...reservation, initiativeId: null})
  await assert.rejects(materializeProvisionedTaskSdk({...options, reservation: legacy,
    registration: {...registration, reservation: legacy}}), /PROVISIONED_SDK_SOURCE_IDENTITY_MISMATCH/)
})
