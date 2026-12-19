import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'

// Each of these exact modules has a physical-current branch. Synthetic,
// historical and explicitly selected record readers still use the stock resolver.
export const taskSdkCurrentReaders = Object.freeze([
  'apps/architecture-lab/knowledge-source.mjs',
  'apps/architecture-lab/private-recurring-source.mjs',
  'apps/newsfeed-runtime/test/runtime.test.mjs',
  'apps/sg-runtime/tests/finder-monitor-source-integrity.mjs',
  'apps/sg-runtime/tests/procurement-insights-editorial-integrity.mjs',
  'apps/sg-runtime/tests/procurement-insights-editorial-package-integrity.mjs',
  'apps/srm/scripts/build-krs-contract.mjs',
  'apps/srm/src/server/company-source-policy.test.ts',
  'packages/platform-contracts/test/assistant-reservation-source.mjs',
  'packages/platform-contracts/test/assistant-reservation-source.test.mjs',
  'packages/platform-contracts/test/benchmark-unmetered-source.mjs',
  'packages/platform-contracts/test/benchmark-unmetered-source.test.mjs',
  'packages/platform-contracts/test/organisation-lifecycle-sdk-compatibility.mjs',
  'packages/platform-contracts/test/organisation-lifecycle-sdk-compatibility.test.mjs',
  'packages/platform-contracts/test/organisation-sdk-compatibility.mjs',
  'packages/platform-contracts/test/sdk-source-context.test.mjs',
])

// These own the stock resolver, produce or verify proof, or test the policy
// itself. They must never receive the product adapter.
const controlReaders = [
  'apps/platform-source-hub/scripts/ci-routing.mjs',
  'packages/platform-contracts/test/sdk-source-context.mjs',
  'scripts/governance/controlled-package-ci-path-coverage.test.mjs',
  'scripts/governance/controlled-package-ci.mjs',
  'scripts/governance/development-execution.test.mjs',
  'scripts/governance/task-sdk-product-proof.mjs',
  'scripts/governance/task-sdk-product-runtime-reader.cjs',
  'scripts/governance/task-sdk-product-runtime.mjs',
  'scripts/governance/task-sdk-product-runtime.test.mjs',
  'scripts/governance/task-sdk-reader-coverage.mjs',
  'scripts/governance/task-sdk-snapshot.mjs',
]
const classified = new Set([...taskSdkCurrentReaders, ...controlReaders])

export function assertTaskSdkReaderCoverage(root, snapshot) {
  const {candidate, changes} = snapshot
  assert(/^[a-f0-9]{40}$/.test(candidate), 'TASK_SDK_READER_INVALID_CANDIDATE')
  // Inventory the immutable Git object without importing any candidate module.
  // Include resolver references, aliases and direct descriptor reads. A hit
  // is an audit obligation and does not grant authorization.
  const matches = execFileSync('git', ['--no-replace-objects', 'grep', '-l', '-z', '-F',
    '-e', 'sdk-source-context', '-e', 'sdkSourceContext', '-e', 'current-sdk-source.json', candidate, '--',
    '*.js', '*.mjs', '*.cjs', '*.jsx', '*.ts', '*.mts', '*.cts', '*.tsx'],
  {cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']})
  const paths = matches.split('\0').filter(Boolean).map(entry => entry.slice(candidate.length + 1))
  const unknown = paths.filter(name => !classified.has(name))
  assert(!unknown.length, 'TASK_SDK_UNCLASSIFIED_READERS: ' + JSON.stringify(unknown))
  const changedReaders = changes.filter(change => taskSdkCurrentReaders.includes(change.path))
  assert(!changedReaders.length, 'TASK_SDK_CURRENT_READERS_CHANGED: ' + JSON.stringify(changedReaders.map(change => change.path)))
  const unpinned = paths.filter(name => taskSdkCurrentReaders.includes(name)
    && !/^[a-f0-9]{64}$/.test(snapshot.record.inputs[name] ?? ''))
  assert(!unpinned.length, 'TASK_SDK_UNPINNED_READERS: ' + JSON.stringify(unpinned))
  return paths
}
