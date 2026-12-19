import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {lstatSync, readFileSync, realpathSync} from 'node:fs'
import {createRequire, registerHooks} from 'node:module'
import path from 'node:path'
import {fileURLToPath, pathToFileURL} from 'node:url'
import {SDK_SOURCE_RECORD} from './task-sdk-snapshot.mjs'
import {taskSdkCurrentReaders} from './task-sdk-reader-coverage.mjs'
import {readVerifiedTaskSdkContext} from './task-sdk-product-proof.mjs'
import {nativeSdkMetadata} from './native-sdk-metadata.mjs'

const digest = value => createHash('sha256').update(value).digest('hex')
const sdkPath = 'packages/platform-contracts/test/sdk-source-context.mjs'
const productSdkReaders = new Set(taskSdkCurrentReaders)

export function isBoundProductSdkReader(name, snapshot, readCurrent) {
  return productSdkReaders.has(name)
    && !snapshot.changes.some(change => change.path === name)
    && typeof snapshot.record.inputs[name] === 'string'
    && digest(readCurrent(name)) === snapshot.record.inputs[name]
}

export function isPhysicalTaskView(current, snapshot) {
  try {
    return digest(current(SDK_SOURCE_RECORD)) === snapshot.sourceRecordDigest
      && (snapshot.integrationBase || snapshot.changes.length > 0)
      && snapshot.changes.every(change => {
        if (change.after) return digest(current(change.path)) === change.after.sha256
        try { current(change.path); return false } catch (error) {
          if (error?.code === 'ENOENT') return true
          throw error
        }
      })
  } catch (error) {
    if (error?.code === 'ENOENT' || error?.status === 128) return false
    throw error
  }
}

// A shared test clone can reuse the same pinned reader only when its objects
// come from the already bound checkout and both checkout identities match.
export function isSharedProductSdkReader(parentUrl, loaderUrl, {root, objectDirectory, snapshot}) {
  if (!parentUrl?.startsWith('file:') || !loaderUrl.startsWith('file:')) return false
  try {
    const loader = fileURLToPath(loaderUrl)
    const suffix = path.sep + sdkPath
    if (!loader.endsWith(suffix)) return false
    const checkout = loader.slice(0, -suffix.length)
    const parent = fileURLToPath(parentUrl)
    const reader = path.relative(checkout, parent).split(path.sep).join('/')
    if (checkout === root || (!snapshot.nativePhysical && !productSdkReaders.has(reader))) return false

    const alternates = path.join(checkout, '.git/objects/info/alternates')
    if (realpathSync(alternates) !== alternates || !lstatSync(alternates).isFile()) return false
    const entries = readFileSync(alternates, 'utf8').split('\n')
    if (entries.length !== 2 || entries[1] !== '' || !path.isAbsolute(entries[0])
      || realpathSync(entries[0]) !== objectDirectory) return false

    const identity = execFileSync('git', ['--no-replace-objects', 'rev-parse', '--show-toplevel', 'HEAD', 'HEAD^{tree}'], {
      cwd: checkout, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 5000,
    }).trimEnd().split('\n')
    if (identity.length !== 3 || identity[0] !== checkout
      || identity[1] !== snapshot.candidate || identity[2] !== snapshot.tree) return false
    if (realpathSync(parent) !== parent || realpathSync(loader) !== loader) return false

    if (snapshot.nativePhysical) {
      return digest(readFileSync(loader)) === snapshot.record.inputs[sdkPath]
        && digest(readFileSync(parent)) === snapshot.record.inputs[reader]
    }
    return !snapshot.changes.some(change => change.path === sdkPath)
      && digest(readFileSync(loader)) === snapshot.record.inputs[sdkPath]
      && isBoundProductSdkReader(reader, snapshot, name => readFileSync(path.join(checkout, name)))
  } catch {
    return false
  }
}

function bindRuntimeInput(env) {
  const nativePull = env.GITHUB_EVENT_NAME === 'pull_request' && /^refs\/pull\/[1-9][0-9]*\/merge$/.test(env.GITHUB_REF ?? '')
  const localNative = env.NATIVE_SDK_LOCAL === 'true'
  assert(localNative || env.GITHUB_ACTIONS === 'true' && (env.GITHUB_REF === 'refs/heads/main' || nativePull), 'TASK_SDK_RUNTIME_INPUT_REQUIRED')
  const root = realpathSync(env.CANDIDATE_ROOT)
  const temp = realpathSync(env.RUNNER_TEMP)
  assert(path.dirname(root) === temp || env.NATIVE_SDK_WORKSPACE === root, 'TASK_SDK_RUNTIME_ISOLATION_REQUIRED')
  const filename = path.join(temp, 'task-sdk-product-input.json')
  const stat = lstatSync(filename)
  assert(stat.isFile() && stat.size > 0 && stat.size <= 4 * 1024 * 1024 && realpathSync(filename) === filename,
    'TASK_SDK_RUNTIME_INPUT_REJECTED')
  const bytes = readFileSync(filename)
  assert.equal(digest(bytes), env.TASK_SDK_RUNTIME_INPUT_DIGEST, 'TASK_SDK_RUNTIME_INPUT_DIGEST_MISMATCH')
  const snapshot = JSON.parse(bytes)
  if (localNative) assert(snapshot.nativePhysical, 'NATIVE_PHYSICAL_INPUT_REQUIRED')
  const git = (...args) => execFileSync('git', ['--no-replace-objects', ...args], {cwd: root,
    maxBuffer: 24 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe']})
  assert.equal(git('rev-parse', 'HEAD').toString().trim(), snapshot.candidate, 'TASK_SDK_RUNTIME_HEAD_MISMATCH')
  assert.equal(git('rev-parse', 'HEAD^{tree}').toString().trim(), snapshot.tree, 'TASK_SDK_RUNTIME_TREE_MISMATCH')
  if(nativePull){
    assert.equal(snapshot.candidate,env.GITHUB_SHA,'TASK_SDK_NATIVE_PR_HEAD_MISMATCH')
    const [sha,base,head,...extra]=git('rev-list','--parents','-1',snapshot.candidate).toString().trim().split(' ')
    assert(sha===snapshot.candidate&&base===snapshot.integrationBase&&/^[a-f0-9]{40}$/.test(head)&&extra.length===0,'TASK_SDK_NATIVE_PR_PARENTS_MISMATCH')
  }
  const objectDirectory = realpathSync(git('rev-parse', '--path-format=absolute', '--git-path', 'objects').toString().trim())
  return {root, objectDirectory, snapshot, readCurrent: name => readFileSync(path.join(root, name)),
    readHistorical: (revision, name) => git('show', revision + ':' + name)}
}

const binding = process.env.TASK_SDK_RUNTIME_INPUT_DIGEST ? bindRuntimeInput(process.env) : null
const original = binding ? createRequire(import.meta.url)(path.join(binding.root, sdkPath)) : null
// Compute the actual current producer digests only in this test runtime. The
// independently verified physical snapshot and historical receipts stay intact.
const currentNativeMetadata = binding?.snapshot.nativePhysical
  ? await nativeSdkMetadata(binding.root, binding.snapshot.record.metadata) : null

if (binding) {
  // Node has already initialized coverage in each test worker. Clear the
  // inherited setting there so subprocess APIs preserve frozen env objects.
  if (process.env.NODE_TEST_CONTEXT === 'child-v8') delete process.env.NODE_V8_COVERAGE

  const loaderUrl = pathToFileURL(path.join(binding.root, sdkPath)).href
  const nativePhysical = Boolean(binding.snapshot.nativePhysical)
  const readerUrls = new Set(taskSdkCurrentReaders.filter(name => isBoundProductSdkReader(name, binding.snapshot, binding.readCurrent))
    .map(name => pathToFileURL(path.join(binding.root, name)).href))
  const adapterUrl = new URL('./task-sdk-product-runtime-reader.cjs', import.meta.url)
  // Use one prebound CommonJS adapter for both module formats. TS workers
  // never recompile this trusted runtime or load a second copy of the resolver.
  createRequire(import.meta.url)(fileURLToPath(adapterUrl)).bindReader({sdkSourceContext, currentSdkSourceContext,
    CURRENT_SDK_SOURCE_RECORD: original.CURRENT_SDK_SOURCE_RECORD, sdkSourcePathAbsent: original.sdkSourcePathAbsent,
    sourceDigestPaths: original.sourceDigestPaths})
  registerHooks({resolve(specifier, context, nextResolve) {
    const resolved = nextResolve(specifier, context)
    const currentProjectReader = nativePhysical && context.parentURL?.startsWith(pathToFileURL(binding.root + path.sep).href)
      && !context.parentURL.startsWith(pathToFileURL(path.join(binding.root, 'scripts/governance') + path.sep).href)
    if (((currentProjectReader || readerUrls.has(context.parentURL)) && resolved.url === loaderUrl)
      || isSharedProductSdkReader(context.parentURL, resolved.url, binding)) {
      return {url: adapterUrl.href, format: 'commonjs', shortCircuit: true}
    }
    return resolved
  }})
}

// Non-product and historical consumers keep their original reader. Only the
// unchanged, verified SDK readers in the isolated execution checkout can opt in.
const historicalReaders = new WeakSet()

export function sdkSourceContext(current, historical, options) {
  if (options !== undefined || historicalReaders.has(current) || !isPhysicalTaskView(current, binding.snapshot)) {
    return original.sdkSourceContext(current, historical, options)
  }
  const snapshot = binding.snapshot
  let context
  if (snapshot.nativePhysical) {
    // All current tracked inputs are independently reconstructed by the
    // materializer. Exact historical evidence is checked against its own tree;
    // a current code change neither rewrites nor needs to re-admit that history.
    assert.equal(digest(JSON.stringify(snapshot.record) + '\n'), snapshot.recordSha256)
    for (const [name, expected] of Object.entries(snapshot.record.inputs))
      assert.equal(digest(current(name)), expected, 'current SDK source ' + name)
    const record = JSON.parse(JSON.stringify(snapshot.record))
    record.metadata = structuredClone(currentNativeMetadata)
    // The projected context is a current technical view. The separately
    // verified snapshot record and its hash remain the reproducibility proof.
    const runtimeRecordSha256 = digest(JSON.stringify(record) + '\n')
    const freeze = value => {
      if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value) }
      return value
    }
    const baseline = alias => {
      const revision = record.baselines[alias]?.sha
      assert(/^[a-f0-9]{40}$/.test(revision ?? ''), 'declared immutable historical baseline')
      return name => {
        assert(typeof name === 'string' && !name.startsWith('/') && name.split('/').every(part => part && part !== '..' && part !== '.'), 'safe historical source path')
        try { return Buffer.from(historical(revision, name)) } catch (error) {
          if (original.sdkSourcePathAbsent(error, name, historical))
            throw Object.assign(Error('Historical source path absent: '+name), {code:'ENOENT'})
          throw error
        }
      }
    }
    for (const ref of record.coverageRecords)
      assert.equal(digest(baseline(ref.baseline)(ref.path)), ref.sha256, 'immutable predecessor record '+ref.path)
    for (const [name, proof] of Object.entries(record.retainedReceipts))
      assert.equal(digest(baseline(proof.baseline)(name)), proof.sha256, 'immutable historical receipt '+name)
    context = Object.freeze({record: freeze(record), metadata: record.metadata,
      currentSourceDigests: record.inputs, baseline, recordSha256: runtimeRecordSha256})
  } else context = readVerifiedTaskSdkContext(snapshot, current, historical)
  return Object.freeze({...context, baseline(key) {
    const read = context.baseline(key)
    historicalReaders.add(read)
    return read
  }})
}

export function currentSdkSourceContext() {
  return sdkSourceContext(binding.readCurrent, binding.readHistorical)
}
