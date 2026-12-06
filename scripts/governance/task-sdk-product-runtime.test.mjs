import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import test from 'node:test'
import {isBoundProductSdkReader, isSharedProductSdkReader} from './task-sdk-product-runtime.mjs'
import {assertTaskSdkReaderCoverage} from './task-sdk-reader-coverage.mjs'

const digest = value => createHash('sha256').update(value).digest('hex')
const reader = 'apps/architecture-lab/private-recurring-source.mjs'
const knowledge = 'apps/architecture-lab/knowledge-source.mjs'
const untrusted = 'apps/sg-runtime/lib/candidate.mjs'
const source = 'verified Git bytes'
const inputs = {[reader]: digest(source), [knowledge]: digest(source), [untrusted]: digest(source)}
const frozen = {changes: [], record: {inputs}}

test('canonical source readers use the task view only with unchanged, verified bytes', () => {
  assert(isBoundProductSdkReader(reader, frozen, () => source))
  assert(isBoundProductSdkReader(knowledge, frozen, () => source))
  assert(!isBoundProductSdkReader(reader, frozen, () => 'different working-tree bytes'))
  assert(!isBoundProductSdkReader(reader, {...frozen, changes: [{path: reader}]}, () => source))
  assert(!isBoundProductSdkReader(untrusted, frozen, () => source))
})

test('inventory checks Git bytes and refuses an unclassified reader before product execution', t => {
  const root = mkdtempSync(path.join(realpathSync(tmpdir()), 'task-sdk-reader-inventory-'))
  t.after(() => rmSync(root, {recursive: true, force: true}))
  const git = (...args) => execFileSync('git', args, {cwd: root, encoding: 'utf8'}).trim()
  git('init', '--quiet')
  mkdirSync(path.dirname(path.join(root, reader)), {recursive: true})
  writeFileSync(path.join(root, reader), "export {sdkSourceContext as readSdk} from './sdk-source-context.mjs'\n")
  const commit = () => {
    git('add', '.')
    git('-c', 'user.name=SDK fixture', '-c', 'user.email=sdk-fixture@example.invalid', 'commit', '--quiet', '-m', 'fixture')
    return git('rev-parse', 'HEAD')
  }
  const candidate = commit()
  const state = {candidate, changes: [], record: {inputs}}
  assert.deepEqual(assertTaskSdkReaderCoverage(root, state), [reader])
  assert.throws(() => assertTaskSdkReaderCoverage(root, {...state, record: {inputs: {}}}),
    /TASK_SDK_UNPINNED_READERS/)
  assert.throws(() => assertTaskSdkReaderCoverage(root, {...state, changes: [{path: reader}]}),
    /TASK_SDK_CURRENT_READERS_CHANGED/)
  writeFileSync(path.join(root, 'unclassified.ts'), "export const descriptor = 'apps/architecture-lab/current-sdk-source.json'\n")
  const next = commit()
  assert.throws(() => assertTaskSdkReaderCoverage(root, {...state, candidate: next}),
    /TASK_SDK_UNCLASSIFIED_READERS: .*unclassified[.]ts/)
  assert.deepEqual(assertTaskSdkReaderCoverage(root, state), [reader])
})

test('a shared exact Git test checkout may reuse only unchanged declared reader and resolver bytes', t => {
  const temp = mkdtempSync(path.join(realpathSync(tmpdir()), 'task-sdk-shared-checkout-'))
  t.after(() => rmSync(temp, {recursive: true, force: true}))
  const root = path.join(temp, 'source')
  const shared = path.join(temp, 'shared')
  const independent = path.join(temp, 'independent')
  const resolver = 'packages/platform-contracts/test/sdk-source-context.mjs'
  const git = (cwd, ...args) => execFileSync('git', args, {cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']}).trim()
  mkdirSync(root)
  git(root, 'init', '--quiet')
  for (const name of [reader, resolver, untrusted]) {
    const file = path.join(root, name)
    mkdirSync(path.dirname(file), {recursive: true})
    writeFileSync(file, source)
  }
  git(root, 'add', '.')
  git(root, '-c', 'user.name=SDK fixture', '-c', 'user.email=sdk-fixture@example.invalid', 'commit', '--quiet', '-m', 'fixture')
  const candidate = git(root, 'rev-parse', 'HEAD')
  const tree = git(root, 'rev-parse', 'HEAD^{tree}')
  const objectDirectory = realpathSync(path.join(root, '.git/objects'))
  const binding = {root, objectDirectory, snapshot: {candidate, tree, changes: [],
    record: {inputs: {...inputs, [resolver]: digest(source)}}}}
  git(temp, 'clone', '--quiet', '--shared', root + path.sep, shared)
  git(temp, 'clone', '--quiet', '--no-hardlinks', root, independent)

  const matches = (checkout, parent = reader, context = binding) =>
    isSharedProductSdkReader(pathToFileURL(path.join(checkout, parent)).href,
      pathToFileURL(path.join(checkout, resolver)).href, context)
  assert(matches(shared))
  assert(!matches(independent))
  assert(!matches(shared, untrusted))
  assert(!matches(shared, reader, {...binding, snapshot: {...binding.snapshot, tree: 'f'.repeat(40)}}))

  for (const name of [reader, resolver]) {
    const file = path.join(shared, name)
    writeFileSync(file, 'changed bytes')
    assert(!matches(shared))
    writeFileSync(file, source)
  }

  const alternates = path.join(shared, '.git/objects/info/alternates')
  const original = readFileSync(alternates, 'utf8')
  writeFileSync(alternates, original + path.join(independent, '.git/objects') + '\n')
  assert(!matches(shared))
  writeFileSync(alternates, original)
  assert(matches(shared))
})
