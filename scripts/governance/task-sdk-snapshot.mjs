import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {sdkSourceContext} from '../../packages/platform-contracts/test/sdk-source-context.mjs'

export const SDK_SOURCE_RECORD = 'apps/architecture-lab/current-sdk-source.json'
const SNAPSHOT_RECORD = 'apps/architecture-lab/task-sdk-snapshots/descriptor.json'
const oid = /^[0-9a-f]{40}$/
const sha256 = /^[0-9a-f]{64}$/
const id = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,199}$/
const recordMode = /^(100644|100755)$/
const technicalScopes = new Set(['architecture', 'governance', 'implementation', 'product'])
const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const identifier = value => typeof value === 'string' && id.test(value)

function isSourcePath(name) {
  return typeof name === 'string' && name.length <= 1024
    && /^[A-Za-z0-9_.@/\[\]-]+$/.test(name)
    && name.split('/').every(part => part && !['.', '..', '.git', 'node_modules', '.pmos', '.context'].includes(part)
      && (!part.startsWith('.env') || part === '.env.example'))
}

export function reserveTaskSdkIdentity({repository, environment, projectKey, initiativeId = null, taskId = null}) {
  assert(typeof repository === 'string' && /^[a-z0-9][a-z0-9_.-]*\/[a-z0-9][a-z0-9_.-]*$/.test(repository),
    'canonical repository identity required')
  assert.equal(environment, 'development', 'snapshot provisioning is scoped to Development')
  assert(identifier(projectKey), 'registered project identity required')
  assert(initiativeId === null || identifier(initiativeId), 'invalid initiative identifier')
  assert(taskId === null || identifier(taskId), 'invalid task identifier')
  assert(initiativeId || taskId, 'an initiative or a task identity is required')

  const taskNamespace = {repository, environment, projectKey}
  const identity = {...taskNamespace, initiativeId}
  const profileId = 'sdk-profile-' + hash(JSON.stringify(initiativeId ? identity : {...identity, taskId}))
  return Object.freeze({...identity, taskId, profileId, reservationId: taskId
    ? 'sdk-task-' + hash(JSON.stringify({...taskNamespace, taskId}))
    : profileId})
}

export function taskSdkReservation({repository, environment, projectKey, scope, taskId, initiativeId = null}) {
  if (repository.toLowerCase() !== 'profitia/sg-dev' || environment !== 'development'
    || !technicalScopes.has(scope)) return null
  return reserveTaskSdkIdentity({repository: repository.toLowerCase(), environment, projectKey, taskId, initiativeId})
}

function gitObjects(root) {
  const git = (args, input) => execFileSync('git', ['--no-replace-objects', ...args], {
    cwd: root, input, stdio: ['pipe', 'pipe', 'pipe'], maxBuffer: 128 * 1024 * 1024,
  })
  const text = args => git(args).toString('utf8').trimEnd()
  const trees = new Map()
  const blobs = new Map()

  function tree(revision) {
    if (!trees.has(revision)) {
      const entries = git(['ls-tree', '-r', '-z', revision]).toString('utf8').split('\0').filter(Boolean)
      trees.set(revision, new Map(entries.map(line => {
        const tab = line.indexOf('\t')
        const [mode, kind, object] = line.slice(0, tab).split(' ')
        return [line.slice(tab + 1), {mode, kind, object}]
      })))
    }
    return trees.get(revision)
  }

  function pin(revision, name) {
    assert(isSourcePath(name), 'invalid physical source path')
    const entry = tree(revision).get(name)
    if (!entry) throw Object.assign(new Error('Missing Git source path ' + name), {code: 'ENOENT'})
    assert(entry.kind === 'blob' && recordMode.test(entry.mode) && oid.test(entry.object),
      'expected a regular Git blob at ' + name)
    return entry
  }

  function load(entries) {
    const missing = [...new Set(entries.map(entry => entry.object))].filter(object => !blobs.has(object))
    for (let start = 0; start < missing.length; start += 128) {
      const batch = missing.slice(start, start + 128)
      const buffer = git(['cat-file', '--batch'], batch.join('\n') + '\n')
      let offset = 0
      for (const object of batch) {
        const lineEnd = buffer.indexOf(10, offset)
        const [actual, kind, length] = buffer.subarray(offset, lineEnd).toString().split(' ')
        assert(lineEnd >= offset && actual === object && kind === 'blob' && /^\d+$/.test(length),
          'unexpected Git blob framing')
        const end = lineEnd + 1 + Number(length)
        assert(end < buffer.length && buffer[end] === 10, 'incomplete Git blob bytes')
        blobs.set(object, buffer.subarray(lineEnd + 1, end))
        offset = end + 1
      }
      assert.equal(offset, buffer.length, 'unexpected extra Git blob data')
    }
  }

  function read(revision, name) {
    const entry = pin(revision, name)
    load([entry])
    return blobs.get(entry.object)
  }

  return {git, text, tree, pin, load, read}
}

function inputPaths(record) {
  return new Set([
    ...Object.keys(record.inputs ?? {}),
    ...Object.keys(record.applicationInputContinuation?.inputs ?? {}),
    ...Object.keys(record.invitationInputContinuation?.inputs ?? {}),
    ...Object.keys(record.retainedReceipts ?? {}),
  ])
}

function ordered(entries) {
  return Object.fromEntries([...entries].sort(([left], [right]) => left < right ? -1 : left > right ? 1 : 0))
}

/** Reconstruct one complete view using a verified authority base and immutable Git objects.
 * The result binds physical integrity only. The caller verifies admission and release separately.
 */
export function materializeTaskSdkSnapshot({root, identity, base, candidate, policyDigest, reviewedSdkDigests = {}, nativePhysical = false}) {
  const reservation = reserveTaskSdkIdentity(identity)
  assert(reservation.taskId, 'an exact task is required to materialize a snapshot')
  assert(oid.test(base ?? '') && oid.test(candidate ?? '') && sha256.test(policyDigest ?? ''),
    'full base, candidate and policy digests are required')
  const objects = gitObjects(root)
  assert.equal(objects.text(['rev-parse', '--verify', base + '^{commit}']), base, 'base is not an exact commit')
  assert.equal(objects.text(['rev-parse', '--verify', candidate + '^{commit}']), candidate, 'candidate is not an exact commit')
  assert.equal(objects.text(['merge-base', base, candidate]), base, 'candidate must contain the authority base')
  const baseBytes = objects.read(base, SDK_SOURCE_RECORD)
  const baseRecord = JSON.parse(baseBytes)
  const baseTree = objects.tree(base)
  objects.load([...inputPaths(baseRecord)].filter(name => baseTree.has(name)).map(name => objects.pin(base, name)))
  const historical = (revision, name) => objects.read(revision, name)
  const accepted = sdkSourceContext(name => objects.read(base, name), historical)
  assert(accepted, 'the authority base must have a verified SDK source view')

  const paths = objects.git(['diff', '--name-only', '--no-renames', '-z', base, candidate])
    .toString('utf8').split('\0').filter(Boolean).sort()
  assert(!paths.includes(SDK_SOURCE_RECORD), 'a task cannot replace the shared SDK descriptor')
  const candidateTree = objects.tree(candidate)
  const inputs = new Set([...Object.keys(accepted.currentSourceDigests), ...paths.filter(name => candidateTree.has(name))].filter(name => !nativePhysical || candidateTree.has(name)))
  objects.load([...inputs].map(name => objects.pin(candidate, name)))
  objects.load(paths.filter(name => baseTree.has(name)).map(name => objects.pin(base, name)))
  const describe = (revision, name) => {
    const entry = objects.pin(revision, name)
    return {mode: entry.mode, blob: entry.object, sha256: hash(objects.read(revision, name))}
  }
  const changes = paths.map(name => ({
    path: name,
    before: baseTree.has(name) ? describe(base, name) : null,
    after: candidateTree.has(name) ? describe(candidate, name) : null,
  }))

  const record = structuredClone(accepted.record)
  // The trusted SDK loader has already selected the complete physical base.
  // Carry its selected inputs and all historical evidence into a single task view.
  delete record.applicationInputContinuation
  delete record.invitationInputContinuation
  delete record.reviewedSdkInputContinuation
  record.status = 'TASK_SDK_INPUTS_ONLY'
  record.sourceAdmission = {status: 'NOT_ADMITTED'}
  record.sourceSnapshotSha = candidate
  if (nativePhysical) record.platformVersion = JSON.parse(objects.read(candidate, 'packages/platform-contracts/package.json')).version
  record.inputs = ordered([...inputs].map(name => [name, hash(objects.read(candidate, name))]))
  for (const [key, digest] of Object.entries(reviewedSdkDigests)) {
    assert(Object.hasOwn(record.metadata.sdkDigests, key) && sha256.test(digest),
      'reviewed SDK metadata must update an existing digest')
    record.metadata.sdkDigests[key] = digest
  }
  const recordBytes = Buffer.from(JSON.stringify(record) + '\n')
  // Native current inputs are derived from actual Git objects, not from an
  // authorization-era closure with an ever-growing list of frozen paths.
  // The original descriptor and all historical receipts are verified above.
  const verified = nativePhysical ? {recordSha256: hash(recordBytes)} :
    sdkSourceContext(name => name === SNAPSHOT_RECORD ? recordBytes : objects.read(candidate, name),
      historical, {recordPath: SNAPSHOT_RECORD})
  assert(verified, 'task snapshot is incompatible with the verified SDK Core')
  return {
    schemaVersion: '1.0', scope: 'TASK_SDK_INPUTS_ONLY', identity: reservation,
    base, candidate, tree: objects.text(['rev-parse', candidate + '^{tree}']),
    sourceRecordDigest: hash(baseBytes), policyDigest, deltaDigest: hash(JSON.stringify(changes)),
    changes, recordSha256: verified.recordSha256, record,
  }
}

/** Reconstruct with the expected task, candidate and policy supplied by the verifier. */
export function verifyTaskSdkSnapshot(snapshot, expected) {
  const rebuilt = materializeTaskSdkSnapshot(expected)
  assert(JSON.stringify(snapshot) === JSON.stringify(rebuilt), 'task SDK snapshot does not match the independently reconstructed view')
  return rebuilt
}
