import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'

// A reader belongs to one repository and one test process. Only historical
// bytes and independently verified absences can be reused.
export function createHistoricalGitReader(cwd, { readAuthority = false } = {}) {
  const blobs = new Map()
  const absent = new Set()
  const commits = new Set()
  const git = (...args) => execFileSync('git', ['--no-replace-objects', ...args], {
    cwd, maxBuffer: 16 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'],
  })
  const pathAbsent = key => Object.assign(Error('Historical source path absent: ' + key), {code: 'ENOENT'})

  return (sha, file) => {
    // Some provenance tests also inspect the current authority's manifest.
    // This reference stays live and never enters either historical cache.
    if (readAuthority && sha === 'refs/remotes/origin/main') return git('show', sha + ':' + file)

    assert.match(sha, /^[a-f0-9]{40}$/, 'Immutable Git commit required')
    const key = sha + ':' + file
    if (absent.has(key)) throw pathAbsent(key)

    if (!blobs.has(key)) {
      try {
        blobs.set(key, git('show', key))
      } catch (error) {
        if (error?.code === 'ENOENT') throw Error('Historical Git reader could not run', {cause: error})
        const diagnostic = String(error?.stderr ?? '').trim()
        const missingPath = [
          `fatal: path '${file}' does not exist in '${sha}'`,
          `fatal: path '${file}' exists on disk, but not in '${sha}'`,
        ].includes(diagnostic)
        if (error?.status !== 128 || !missingPath) throw error

        // Git may report a missing path when the referenced commit is unavailable.
        try {
          if (!commits.has(sha)) {
            assert.equal(git('cat-file', '-t', sha).toString('utf8').trim(), 'commit', 'Immutable Git commit required')
            commits.add(sha)
          }
          assert.equal(git('--literal-pathspecs', 'ls-tree', '--full-tree', '-z', sha, '--', file).length, 0,
            'Historical path status is inconsistent')
        } catch (cause) {
          throw Error('Historical Git absence could not be verified: ' + key, {cause})
        }
        absent.add(key)
        throw pathAbsent(key)
      }
    }

    return Buffer.from(blobs.get(key))
  }
}
