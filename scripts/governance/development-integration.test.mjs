import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { changeList, freezeComposition, selectComposition } from './development-integration.mjs'

function fixture(t) {
  const root = mkdtempSync(path.join(tmpdir(), 'composition-test-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
  git('init', '-q', '-b', 'main')
  git('config', 'user.name', 'Test')
  git('config', 'user.email', 'test@example.invalid')
  git('config', 'commit.gpgsign', 'false')
  function commit(files) {
    for (const [name, value] of Object.entries(files)) {
      const file = path.join(root, name)
      mkdirSync(path.dirname(file), { recursive: true })
      writeFileSync(file, value)
    }
    git('add', '--all')
    git('commit', '-qm', 'Fixture change')
    return git('rev-parse', 'HEAD')
  }
  const base = commit({ 'shared.txt': 'common\n', 'isolated/a.txt': 'before\n', 'isolated/b.txt': 'before\n' })
  function candidate(key, files, options = {}) {
    git('switch', '--detach', base)
    const head = commit(files)
    return { key, head, dependsOn: [], resources: [], files: changeList(root, base, head), ...options }
  }
  return { root, base, candidate, git }
}

test('skips a genuine Git conflict and its dependent while preserving independent changes', t => {
  const { root, base, candidate, git } = fixture(t)
  const a = candidate('a', { 'shared.txt': 'first\n' })
  const b = candidate('b', { 'isolated/b.txt': 'second\n' })
  const c = candidate('c', { 'shared.txt': 'third\n' })
  const d = candidate('d', { 'isolated/a.txt': 'fourth\n' }, { dependsOn: ['c'] })
  const priorHead = git('rev-parse', 'HEAD')
  const result = selectComposition(root, base, [a, d, b, c])
  assert.deepEqual(result.selected, ['a', 'b'])
  assert.deepEqual(result.decisions.c, { status: 'CONFLICT', reason: 'GIT_MERGE_CONFLICT' })
  assert.deepEqual(result.decisions.d, { status: 'DEPENDENCY_HOLD', reason: 'c' })
  assert.equal(git('rev-parse', 'HEAD'), priorHead)
  assert.equal(git('status', '--porcelain'), '')
  assert.equal(git('show', result.tree + ':shared.txt'), 'first')
  assert.equal(git('show', result.tree + ':isolated/b.txt'), 'second')
  assert.deepEqual(selectComposition(root, base, [a, d, b, c]), result)
})

test('reports incompatible declarations even when Git can combine the files', t => {
  const { root, base, candidate } = fixture(t)
  const name = '@profitia/platform-contracts'
  const pin = version => JSON.stringify({ dependencies: { [name]: version } })
  const producer = candidate('producer', { 'apps/one/package.json': pin('1.0.0') }, { contractPins: { [name]: '1.0.0' } })
  const consumer = candidate('consumer', { 'apps/two/package.json': pin('2.0.0') }, { contractPins: { [name]: '2.0.0' } })
  const result = selectComposition(root, base, [producer, consumer])
  assert.deepEqual(result.selected, ['producer'])
  assert.deepEqual(result.decisions.consumer, {
    status: 'CONFLICT', reason: 'SHARED_IMPACT_REVIEW_REQUIRED', peer: 'producer',
    sharedAreas: ['shared-contract'], resources: [], contracts: [name],
  })
})

test('holds releases with a shared resource and independent file deltas', t => {
  const { root, base, candidate } = fixture(t)
  const resource = ['development-resource']
  const a = candidate('a', { 'isolated/a.txt': 'a\n' }, { resources: resource })
  const b = candidate('b', { 'isolated/b.txt': 'b\n' }, { resources: resource })
  const result = selectComposition(root, base, [a, b])
  assert.deepEqual(result.selected, ['a'])
  assert.deepEqual(result.decisions.b.resources, resource)
})

test('holds missing, expired and cyclic dependencies, then allows a corrected fresh selection', t => {
  const { root, base, candidate } = fixture(t)
  const stale = candidate('stale', { 'isolated/a.txt': 'updated a\n' },
    { hold: { status: 'STALE', reason: 'SOURCE_ADMISSION_RECHECK_REQUIRED' } })
  const b = candidate('b', { 'isolated/b.txt': 'updated b\n' }, { dependsOn: ['stale'] })
  const c = candidate('c', { 'isolated/c.txt': 'c\n' }, { dependsOn: ['d'] })
  const d = candidate('d', { 'isolated/d.txt': 'd\n' }, { dependsOn: ['c'] })
  const missing = candidate('missing', { 'isolated/e.txt': 'e\n' }, { dependsOn: ['unknown'] })
  const result = selectComposition(root, base, [b, stale, c, d, missing])
  assert.deepEqual(result.selected, [])
  assert.equal(result.decisions.stale.status, 'STALE')
  assert.equal(result.decisions.b.status, 'DEPENDENCY_HOLD')
  assert.equal(result.decisions.c.reason, 'UNRESOLVED_DEPENDENCY_CYCLE')
  assert.equal(result.decisions.d.reason, 'UNRESOLVED_DEPENDENCY_CYCLE')
  assert.equal(result.decisions.missing.reason, 'unknown')
  const { hold, ...refreshed } = stale
  assert.deepEqual(selectComposition(root, base, [b, refreshed]).selected, ['stale', 'b'])
})

test('rejects a clean Git composition whose merged blob differs from both exact owner deltas', t => {
  const { root, base, candidate } = fixture(t)
  const initial = candidate('init', { 'shared.txt': 'one\nmiddle1\nmiddle2\nmiddle3\nthree\n' })
  const git = (...args) => execFileSync('git', args, {
    cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  }).trim()
  function change(key, data) {
    git('switch', '--detach', initial.head)
    writeFileSync(path.join(root, 'shared.txt'), data)
    git('commit', '-qam', key)
    const head = git('rev-parse', 'HEAD')
    return { key, head, dependsOn: [], resources: [], files: changeList(root, initial.head, head) }
  }
  assert.notEqual(initial.head, base)
  const a = change('a', 'first\nmiddle1\nmiddle2\nmiddle3\nthree\n')
  const b = change('b', 'one\nmiddle1\nmiddle2\nmiddle3\nlast\n')
  const result = selectComposition(root, initial.head, [a, b])
  assert.deepEqual(result.selected, ['a'])
  assert.equal(result.decisions.b.reason, 'COMPOSITION_CHANGED_OWNER_DELTA')
})

test('creates an exact local transport only for the confirmed composition and owner HEADs', t => {
  const { root, base, candidate, git } = fixture(t)
  const a = candidate('a', { 'isolated/a.txt': 'updated a\n' })
  const plan = selectComposition(root, base, [a])
  const result = { ...plan, base, projects: [a], policyDigest: 'a'.repeat(64), patchSha256: 'b'.repeat(64) }
  const freeze = {
    output: path.join(root, 'proposal.bundle'), base, tree: plan.tree, policyDigest: result.policyDigest,
    patchSha256: result.patchSha256, selected: ['a'], heads: { a: a.head },
  }
  assert.throws(() => freezeComposition(root, result, { ...freeze, heads: { a: base } }), /FREEZE_COMPOSITION_MISMATCH/)
  assert.throws(() => freezeComposition(root, result, { ...freeze, policyDigest: 'c'.repeat(64) }), /FREEZE_COMPOSITION_MISMATCH/)
  freezeComposition(root, result, freeze)
  git('bundle', 'verify', freeze.output)
  assert.equal(git('rev-parse', result.transport.commit + '^{tree}'), plan.tree)
  assert.equal(git('rev-parse', result.transport.commit + '^'), base)
  assert.equal(git('rev-parse', 'HEAD'), a.head)
  assert.throws(() => freezeComposition(root, result, freeze), /EEXIST/)
})
