#!/usr/bin/env node
import { execFileSync, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { controlPolicyDigest } from './controlled-package-ci.mjs'
import { assertSourceAdmission, readTrustedAdmissions, sourceAdmissionDigest } from './development-execution.mjs'
import { resolveProjectProfile } from './project-profile.mjs'
import { resolveProjectRouting } from './routing-engine.mjs'

const oid = /^[0-9a-f]{40}$/
const hash = /^[0-9a-f]{64}$/
const authorityRepository = 'profitia/SG-dev'
const authorityRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const gitEnvironment = {
  PATH: process.env.PATH,
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_TERMINAL_PROMPT: '0',
  GIT_AUTHOR_NAME: 'SG-dev composition',
  GIT_AUTHOR_EMAIL: 'composition@spendguru.invalid',
  GIT_AUTHOR_DATE: '2000-01-01T00:00:00Z',
  GIT_COMMITTER_NAME: 'SG-dev composition',
  GIT_COMMITTER_EMAIL: 'composition@spendguru.invalid',
  GIT_COMMITTER_DATE: '2000-01-01T00:00:00Z',
}
const gitOptions = cwd => ({ cwd, env: gitEnvironment, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024, timeout: 120_000 })
const gitArgs = (...args) => ['--no-replace-objects', '-c', 'commit.gpgsign=false', ...args]
const git = (cwd, ...args) => execFileSync('git', gitArgs(...args), {
  ...gitOptions(cwd), stdio: ['ignore', 'pipe', 'pipe'],
})
const digest = value => createHash('sha256').update(value).digest('hex')

function requireValue(valid, code) {
  if (!valid) throw new Error(code)
}

export function changeList(repo, base, head) {
  const tokens = git(repo, 'diff', '--raw', '--no-abbrev', '--no-renames', '-z', base, head, '--').split('\0')
  tokens.pop()
  const files = []
  for (let i = 0; i < tokens.length; i += 2) {
    const row = /^:(\d{6}) (\d{6}) ([0-9a-f]{40}) ([0-9a-f]{40}) ([A-Z])$/.exec(tokens[i])
    requireValue(row && tokens[i + 1], 'INVALID_GIT_DELTA')
    const [, beforeMode, mode, beforeBlob, blob, status] = row
    files.push({ path: tokens[i + 1], status, beforeMode, mode, beforeBlob, blob })
  }
  return files
}

function compatibilityAreas(file) {
  const name = file.path
  if (/^Canon\/proposals\/bsdc\/.*\.md$/u.test(name)) return []
  if (/^(Canon\/|\.github\/|scripts\/governance\/|\.devcontainer\/)/u.test(name)) return ['governance']
  if (/^(packages\/|apps\/architecture-lab\/.*sdk)|(^|\/)(package(-lock)?\.json|[^/]*integration\.json)$/iu.test(name)) return ['shared-contract']
  if (/(^|\/)(migrations?|prisma)\/|\.sql$/iu.test(name)) return ['data-schema']
  if (/(^|\/)[^/]*(identity|auth|tenant|source-hub)[^/]*(\/|\.|$)/iu.test(name)) return ['identity-source']
  if (/(^|\/)(render\.yaml|Dockerfile|\.npmrc|\.env[^/]*)$/u.test(name)) return ['deployment-config']
  return []
}

function compose(repo, parent, candidate) {
  const result = spawnSync('git', gitArgs('merge-tree', '--write-tree', '-z', parent, candidate), gitOptions(repo))
  requireValue(!result.error && [0, 1].includes(result.status), 'COMPOSITION_TOOL_FAILED')
  const tree = result.stdout.split('\0', 1)[0].trim()
  requireValue(oid.test(tree), 'COMPOSITION_TREE_MISSING')
  if (result.status === 1) return null
  return { tree, commit: git(repo, 'commit-tree', tree, '-p', parent, '-p', candidate, '-m', 'Isolated composition').trim() }
}

function overlaps(first, second) {
  const areas = new Set(second.files.flatMap(compatibilityAreas))
  const sharedAreas = [...new Set(first.files.flatMap(compatibilityAreas))].filter(area => areas.has(area))
  const resources = first.resources.filter(resource => second.resources.includes(resource))
  const contracts = Object.keys(first.contractPins ?? {}).filter(name =>
    Object.hasOwn(second.contractPins ?? {}, name) && first.contractPins[name] !== second.contractPins[name])
  return { sharedAreas, resources, contracts }
}

export function selectComposition(repo, base, items) {
  const pending = new Map(items.map(item => [item.key, item]))
  requireValue(pending.size === items.length, 'DUPLICATE_PROJECT')
  const decisions = new Map()
  const selected = []
  let composition = { commit: base, tree: git(repo, 'rev-parse', base + '^{tree}').trim() }

  while (pending.size) {
    let progressed = false
    for (const [key, item] of pending) {
      if (!item.hold && item.dependsOn.some(dependency => pending.has(dependency))) continue
      pending.delete(key)
      progressed = true
      const dependency = item.dependsOn.find(dep => decisions.get(dep)?.status !== 'READY')
      let outcome = item.hold
      if (!outcome && dependency) outcome = { status: 'DEPENDENCY_HOLD', reason: dependency }
      if (!outcome && !item.files.length) outcome = { status: 'NOT_READY', reason: 'NO_UNINTEGRATED_DELTA' }

      if (!outcome) {
        const merged = compose(repo, composition.commit, item.head)
        const collision = selected.map(peer => ({ peer: peer.key, ...overlaps(peer, item) }))
          .find(match => match.sharedAreas.length || match.resources.length || match.contracts.length)
        if (!merged) outcome = { status: 'CONFLICT', reason: 'GIT_MERGE_CONFLICT' }
        else if (collision) outcome = { status: 'CONFLICT', reason: 'SHARED_IMPACT_REVIEW_REQUIRED', ...collision }
        else {
          const cumulative = changeList(repo, base, merged.commit)
          const expected = new Map([...selected, item].flatMap(input => input.files)
            .map(file => [file.path, file]))
          const exact = cumulative.length === expected.size && cumulative.every(file => {
            const source = expected.get(file.path)
            return source && file.status === source.status && file.blob === source.blob && file.mode === source.mode
          })
          if (!exact) outcome = { status: 'CONFLICT', reason: 'COMPOSITION_CHANGED_OWNER_DELTA' }
          else {
            composition = merged
            selected.push(item)
            outcome = { status: 'READY', reason: 'READY_FOR_EXACT_QUALIFICATION' }
          }
        }
      }
      decisions.set(key, outcome)
    }
    if (!progressed) {
      for (const key of pending.keys()) decisions.set(key, { status: 'DEPENDENCY_HOLD', reason: 'UNRESOLVED_DEPENDENCY_CYCLE' })
      break
    }
  }

  return {
    compositionCommit: composition.commit,
    tree: composition.tree,
    selected: selected.map(item => item.key),
    decisions: Object.fromEntries([...decisions]),
    files: changeList(repo, base, composition.commit),
  }
}

function requestProjects(input) {
  requireValue(Array.isArray(input.projects) && input.projects.length && input.projects.length <= 15, 'PROJECTS_REQUIRED')
  const safeKey = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,119}$/
  const projects = new Set()
  const pulls = new Set()
  for (const item of input.projects) {
    requireValue(typeof item.key === 'string' && typeof item.taskId === 'string'
      && safeKey.test(item.key) && safeKey.test(item.taskId) && oid.test(item.head ?? '')
      && Number.isSafeInteger(item.pr) && item.pr > 0 && !projects.has(item.key) && !pulls.has(item.pr)
      && ['ARCHITECTURE', 'SG2', 'SRM'].includes(item.profile)
      && Array.isArray(item.dependsOn) && item.dependsOn.every(dep => typeof dep === 'string' && safeKey.test(dep))
      && Array.isArray(item.resources) && item.resources.every(resource => typeof resource === 'string' && safeKey.test(resource))
      && (item.sourceAdmissionId === undefined || typeof item.sourceAdmissionId === 'string')
      && Object.keys(item).every(key => ['key', 'taskId', 'pr', 'head', 'profile', 'dependsOn', 'resources', 'sourceAdmissionId'].includes(key)),
    'INVALID_PROJECT_INPUT')
    projects.add(item.key)
    pulls.add(item.pr)
  }
  if (input.previous) {
    requireValue(oid.test(input.previous.base ?? '') && hash.test(input.previous.policyDigest ?? ''), 'INVALID_PREVIOUS_CHECKPOINT')
  }
  return input.projects
}

function pullIdentity(pr) {
  return [pr.head?.sha, pr.base?.sha, pr.head?.ref, pr.base?.ref,
    pr.head?.repo?.full_name, pr.base?.repo?.full_name, pr.user?.login,
    pr.state, pr.draft, pr.changed_files]
}

function manifestPins(repo, file) {
  const fields = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies']
  const read = blob => /^0+$/.test(blob) ? {} : JSON.parse(git(repo, 'cat-file', 'blob', blob))
  const before = read(file.beforeBlob)
  const after = read(file.blob)
  return Object.fromEntries(fields.flatMap(field => {
    const previous = before[field] ?? {}
    const current = after[field] ?? {}
    return [...new Set([...Object.keys(previous), ...Object.keys(current)])]
      .filter(name => name.startsWith('@profitia/') && previous[name] !== current[name])
      .map(name => [name, current[name] ?? null])
  }))
}

function observeProject(repo, requested, pr, base, admissions, now, trustedRoot) {
  const item = { ...requested, observedHead: pr.head?.sha, observedBase: pr.base?.sha, branch: pr.head?.ref, actor: pr.user?.login, files: [] }
  const hold = (status, reason, extra) => ({ ...item, hold: { status, reason, ...extra } })
  if (pr.number !== requested.pr || pr.base?.ref !== 'main' || pr.base?.repo?.full_name !== authorityRepository
      || pr.head?.repo?.full_name !== authorityRepository || pr.state !== 'open') return hold('NOT_READY', 'PULL_SOURCE_NOT_ELIGIBLE')
  if (pr.head.sha !== item.head) return hold('STALE', 'HEAD_MOVED')

  const fetched = git(repo, 'rev-parse', 'refs/coordinator/pull/' + item.pr).trim()
  requireValue(fetched === item.head, 'REMOTE_HEAD_MOVED')
  const fork = git(repo, 'merge-base', base, item.head).trim()
  item.mergeBase = fork
  item.files = changeList(repo, fork, item.head)
  const profile = resolveProjectProfile(item.profile, trustedRoot)
  const routes = resolveProjectRouting({ profile, targets: item.files.map(file => file.path), repositoryRoot: trustedRoot }).results
  const byPath = new Map(routes.map(route => [route.normalizedPath, route]))
  item.files = item.files.map(file => {
    const route = byPath.get(file.path)
    return { ...file, owner: route?.currentOwner ?? null, surface: route?.matchedSurfaceId ?? null }
  })
  const matchingRecords = admissions.filter(entry =>
    requested.sourceAdmissionId ? entry.id === requested.sourceAdmissionId : entry.sourceSha === item.head)
  if (matchingRecords.length > 1) return hold('STALE', 'AMBIGUOUS_SOURCE_ADMISSION')
  const record = matchingRecords[0]
  if (requested.sourceAdmissionId || record) {
    item.source = record ? {
      id: record.id, validUntil: record.validUntil, digest: sourceAdmissionDigest(record),
      activation: record.status, head: record.sourceSha,
    } : { id: requested.sourceAdmissionId, activation: 'MISSING' }
    if (!record || record.taskId !== item.taskId) {
      return hold('STALE', 'SOURCE_ADMISSION_RECHECK_REQUIRED')
    }
    try {
      git(repo, 'merge-base', '--is-ancestor', record.sourceSha, item.head)
      const files = item.files.map(file => ({ filename: file.path, sha: file.blob,
        status: { A: 'added', M: 'modified' }[file.status] }))
      assertSourceAdmission(record, {
        repository: authorityRepository, actor: item.actor, candidateSha: item.head,
        currentMainSha: base, files, repositoryRoot: trustedRoot,
      }, trustedRoot, now)
      requireValue(record.files.every(entry => item.files.find(file => file.path === entry.path)?.mode === entry.mode),
        'SOURCE_ADMISSION_MODE_REJECTED')
    } catch (error) {
      const code = error.message.match(/^SOURCE_ADMISSION_[A-Z_]+$/)?.[0]
      return hold('STALE', code ?? 'SOURCE_BINDING_RECHECK_REQUIRED')
    }
  }

  if (item.files.length !== pr.changed_files || !item.files.length || routes.length !== item.files.length
      || item.files.some(file => !byPath.has(file.path))
      || routes.some(route => route.resolutionStatus !== 'RESOLVED' || route.highestSpecificityMatchCount !== 1
        || route.projectBoundaryStatus !== 'ALLOWED' || route.baselineClassification !== 'ALIGNED')
      || item.files.some(file => !['A', 'M'].includes(file.status) || !['100644', '100755'].includes(file.mode))) {
    return hold('NOT_READY', 'OWNER_OR_SOURCE_DELTA_REQUIRES_REVIEW')
  }
  try {
    item.contractPins = Object.assign({}, ...item.files.filter(file => /(^|\/)package\.json$/.test(file.path))
      .map(file => manifestPins(repo, file)))
  } catch {
    return hold('NOT_READY', 'CONTRACT_MANIFEST_RECHECK_REQUIRED')
  }
  if (!compose(repo, base, item.head)) return hold('CONFLICT', 'GIT_MERGE_CONFLICT')
  if (pr.draft !== false) return hold('NOT_READY', 'DRAFT')
  if (fork !== base) return hold('STALE', 'STRICT_BASE_UPDATE_REQUIRED')
  return item
}

// Required admission checks and outputs of qualification serve different phases.
// In particular, a failed producer/verifier check needs its native refusal
// interpreted before a second qualified run is considered.
const proofContexts = ['SG2 controlled operation integration', 'SG2 operation integration',
  'Architecture qualification', 'SRM operation integration']

export function isHistoricalQualification(check, run, project, base) {
  if (!run || run.path !== '.github/workflows/platform-contracts-ci.yml' || run.event !== 'pull_request'
      || run.repository?.full_name !== authorityRepository || run.head_sha !== project.head
      || check.head_sha !== project.head || check.status !== 'completed' || run.status !== 'completed') return false
  const refs = Array.isArray(run.pull_requests)
    ? run.pull_requests.filter(pr => pr.number === project.pr && pr.head?.sha === project.head)
    : []
  return refs?.length === 1 && refs[0].base?.ref === 'main'
    && oid.test(refs[0].base?.sha ?? '') && refs[0].base.sha !== base
}

export function qualificationFromChecks(head, checks, required, isHistorical = () => false) {
  const baseline = required.find(check => check.context === 'sgdev-gv02-pr-baseline'
    && Number.isSafeInteger(check.integration_id) && check.integration_id > 0)
  const exact = checks.filter(check => check.head_sha === head)
  const fromIssuer = exact.filter(check => check.app?.id === baseline?.integration_id).sort((a, b) => b.id - a.id)
  const latest = name => fromIssuer.find(check => check.name === name)
  const stop = (status, reason, check) => ({
    status, reason, ...(check ? { checkId: check.id, context: check.name } : {}),
  })
  if (!baseline) return stop('NOT_READY', 'BASELINE_ISSUER_UNVERIFIED')
  const test = latest(baseline.context)
  if (!test) return stop('NOT_READY', 'REQUIRED_BASELINE_MISSING')
  if (test.status !== 'completed') return stop('NOT_READY', 'WAITING_FOR_BASELINE', test)
  if (test.conclusion !== 'success') return stop('NOT_READY', 'BASELINE_REQUIRES_REVIEW', test)

  const governance = latest('governance')
  if (governance?.status === 'completed' && ['failure', 'timed_out', 'action_required'].includes(governance.conclusion)) {
    return stop('NOT_READY', 'GOVERNANCE_REFUSAL_REQUIRES_REVIEW', governance)
  }
  const proofChecks = fromIssuer.filter(check => proofContexts.includes(check.name)
    && !(check.status === 'completed' && ['skipped', 'neutral'].includes(check.conclusion))
    && !isHistorical(check))
  const waiting = [governance, ...proofChecks].find(check => check && check.status !== 'completed')
  if (waiting) return stop('NOT_READY', 'WAITING_FOR_EXISTING_QUALIFICATION', waiting)
  const completed = proofChecks[0]
  if (completed) return stop('NOT_READY', 'REVIEW_EXACT_NATIVE_EVIDENCE_OR_REFUSAL', completed)
  return stop('READY', 'READY_FOR_EXACT_QUALIFICATION')
}

export function readCheckRuns(api, endpoint) {
  const read = page => api(endpoint + '?filter=all&per_page=100&page=' + page)
  const first = read(1)
  const count = first.total_count
  const pages = Math.ceil(count / 100)
  const checks = []
  const append = (page, reply) => {
    requireValue(reply.total_count === count && Array.isArray(reply.check_runs)
      && reply.check_runs.length === Math.min(100, count - (page - 1) * 100), 'INCOMPLETE_CHECK_RUNS')
    checks.push(...reply.check_runs)
  }
  requireValue(Number.isSafeInteger(count) && count >= 0, 'INCOMPLETE_CHECK_RUNS')
  append(1, first)
  for (let page = 2; page <= pages; page++) append(page, read(page))
  requireValue(checks.every(check => Number.isSafeInteger(check?.id) && check.id > 0)
    && new Set(checks.map(check => check.id)).size === count, 'INCOMPLETE_CHECK_RUNS')
  return checks
}

export function capture(input, api, now = Date.now(), trustedRoot = authorityRoot) {
  const projects = requestProjects(input)
  const apiRoot = 'repos/' + authorityRepository
  const repoRef = endpoint => api(apiRoot + endpoint)
  const currentMain = () => repoRef('/git/ref/heads/main').object.sha
  const currentPr = item => repoRef('/pulls/' + item.pr)
  const base = currentMain()
  requireValue(oid.test(base) && git(trustedRoot, 'rev-parse', 'HEAD').trim() === base
    && git(trustedRoot, 'status', '--porcelain', '--untracked-files=all').trim() === '',
  'CURRENT_TRUSTED_CHECKOUT_REQUIRED')

  const policyDigest = controlPolicyDigest(trustedRoot)
  const admissions = readTrustedAdmissions(trustedRoot)
  const branchRules = () => repoRef('/rules/branches/main')
  const requirements = rules => rules.filter(rule => rule.type === 'required_status_checks')
    .flatMap(rule => rule.parameters?.required_status_checks ?? [])
  const required = requirements(branchRules())
  const pulls = projects.map(currentPr)
  const runMetadata = new Map()
  const scratch = mkdtempSync(path.join(realpathSync(tmpdir()), 'sgdev-composition-'))
  try {
    git(scratch, 'clone', '--quiet', '--bare', '--shared', '--no-tags', trustedRoot, '.')
    const eligible = pulls.filter((pr, index) => pr.number === projects[index].pr
      && pr.head?.repo?.full_name === authorityRepository && pr.head?.sha === projects[index].head)
    if (eligible.length) git(scratch, 'fetch', '--quiet', '--no-tags', 'https://github.com/' + authorityRepository + '.git',
      ...eligible.map(pr => 'refs/pull/' + pr.number + '/head:refs/coordinator/pull/' + pr.number))
    const items = projects.map((project, index) => observeProject(scratch, project, pulls[index], base, admissions, now, trustedRoot))
    for (const item of items) {
      if (item.observedHead !== item.head) continue
      let observed
      try { observed = readCheckRuns(repoRef, '/commits/' + item.head + '/check-runs') }
      catch {
        item.qualification = { status: 'NOT_READY', reason: 'CHECK_RUNS_INCOMPLETE_OR_UNAVAILABLE' }
        if (!item.hold) item.hold = item.qualification
        continue
      }
      item.checks = observed.map(check => ({
        id: check.id, app: check.app?.id ?? null, name: check.name,
        status: check.status, conclusion: check.conclusion,
      }))
      item.historicalQualificationCheckIds = []
      item.qualification = qualificationFromChecks(item.head, observed, required, check => {
        const runId = /^https:\/\/github\.com\/profitia\/SG-dev\/actions\/runs\/(\d+)\/job\/\d+$/.exec(check.details_url ?? '')?.[1]
        if (!runId) return false
        if (!runMetadata.has(runId)) {
          try { runMetadata.set(runId, repoRef('/actions/runs/' + runId)) }
          catch { runMetadata.set(runId, null) }
        }
        if (!isHistoricalQualification(check, runMetadata.get(runId), item, base)) return false
        item.historicalQualificationCheckIds.push(check.id)
        return true
      })
      if (!item.hold && item.qualification.status !== 'READY') item.hold = item.qualification
    }
    const plan = selectComposition(scratch, base, items)
    requireValue(currentMain() === base && projects.every((project, index) =>
      JSON.stringify(pullIdentity(currentPr(project))) === JSON.stringify(pullIdentity(pulls[index]))),
    'GITHUB_INPUTS_CHANGED_DURING_OBSERVATION')
    requireValue(JSON.stringify(required) === JSON.stringify(requirements(branchRules())), 'GITHUB_REQUIRED_CHECKS_CHANGED_DURING_OBSERVATION')
    const changed = input.previous ? {
      base: input.previous.base !== base,
      policy: input.previous.policyDigest !== policyDigest,
    } : null
    const patch = execFileSync('git', gitArgs('diff', '--binary', '--full-index', '--no-ext-diff', '--no-textconv',
      base, plan.compositionCommit, '--'), { ...gitOptions(scratch), encoding: null, stdio: ['ignore', 'pipe', 'pipe'] })
    const result = {
      repository: authorityRepository, targetEnvironment: 'development',
      observedAt: new Date(now).toISOString(), base, policyDigest, changed,
      qualificationAuthority: false, mergeAuthority: false, releaseAuthority: false,
      evidenceReuse: 'REQUIRES_NATIVE_VERIFICATION',
      projects: items.map(item => ({ ...item, ...plan.decisions[item.key] })),
      selected: plan.selected, tree: plan.tree, files: plan.files, patchSha256: digest(patch),
    }
    if (input.freeze) freezeComposition(scratch, result, input.freeze)
    return result
  } finally {
    rmSync(scratch, { recursive: true, force: true })
  }
}

export function freezeComposition(repo, result, freeze) {
  const exactHeads = Object.fromEntries(result.projects.filter(project => result.selected.includes(project.key))
    .map(project => [project.key, project.head]))
  requireValue(typeof freeze.output === 'string' && path.isAbsolute(freeze.output)
    && freeze.output.endsWith('.bundle') && freeze.heads && Object.keys(freeze.heads).length === result.selected.length
    && result.selected.every(key => Object.hasOwn(freeze.heads, key) && freeze.heads[key] === exactHeads[key])
    && result.selected.length > 0 && result.base === freeze.base && result.tree === freeze.tree
    && result.policyDigest === freeze.policyDigest && result.patchSha256 === freeze.patchSha256
    && JSON.stringify(result.selected) === JSON.stringify(freeze.selected), 'FREEZE_COMPOSITION_MISMATCH')
  const ref = 'refs/heads/coordinator-transport'
  const transport = git(repo, 'commit-tree', result.tree, '-p', result.base, '-m',
    'Proposed Development composition ' + result.patchSha256).trim()
  git(repo, 'update-ref', ref, transport)
  const bundle = execFileSync('git', gitArgs('bundle', 'create', '-', ref, '^' + result.base),
    { ...gitOptions(repo), encoding: null, stdio: ['ignore', 'pipe', 'pipe'] })
  writeFileSync(freeze.output, bundle, { flag: 'wx', mode: 0o600 })
  result.transport = { commit: transport, bundleSha256: digest(bundle), ref }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    requireValue(process.argv.length === 3 || process.argv.length === 4, 'USE_DEVELOPMENT_INTEGRATION_INPUT_JSON_OPTIONAL_AUTH_LAUNCHER')
    const input = JSON.parse(readFileSync(process.argv[2], 'utf8'))
    const launcher = process.argv[3]
    const api = endpoint => {
      const command = launcher ? 'bash' : 'gh'
      const prefix = launcher ? [path.resolve(launcher), 'gh'] : []
      return JSON.parse(execFileSync(command, [...prefix, 'api', '--method', 'GET', endpoint],
        { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024, timeout: 30_000, stdio: ['ignore', 'pipe', 'pipe'] }))
    }
    console.log(JSON.stringify(capture(input, api), null, 2))
  } catch (error) {
    console.error(error.status != null ? 'COORDINATOR_PROVIDER_OR_GIT_READ_FAILED' : error.message)
    process.exitCode = 1
  }
}
