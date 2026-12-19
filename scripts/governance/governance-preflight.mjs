#!/usr/bin/env node

import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { validateGovernanceManifest } from './validate-governance-manifest.mjs'
import { compareProviderSnapshot, loadEnvironmentTopology, resolveEnvironmentProfile, validateEnvironmentTopology } from './environment-profile.mjs'
import { normalizeRepositorySlug, resolveProjectProfile } from './project-profile.mjs'
import { resolveProjectRouting } from './routing-engine.mjs'

const governanceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')

// The owner approved one creation of this frozen evidence file in the private repository.
// This route is consumed as soon as the path exists on the actual default branch.
const asIsEvidence = Object.freeze({
  repository: 'profitia/spendguru',
  repositoryId: 1296070778,
  path: 'docs/audits/2026/11/21/SpendGuru-audyt-AS-IS-2026-11-21.md',
  sha256: '5ee32757fe85896ab14089bd936f41a8c0fd283db67b672a60d8427a49e40683',
  byteLength: 33312,
  taskId: 'ARCHITECTURE-DEV-RELEASE-OPT-ASIS-REF-01-20261121',
  branch: 'architecture/asis-ref-01-publication-20261121',
})


// PREPARATION ONLY. No live authorization has been bound. A future exact,
// independently reviewed authority-main change must bind the opaque commitment
// AND an authenticated provider/identity/protection evidence adapter. Neither a
// CLI argument, environment variable nor synthetic model input is that adapter.
// This does not alter the previous AS-IS exception or any established profile.
const PRIVATE_F3_ROUTE_COMMITMENT = null
const F3_DOMAIN = 'profitia.private-f3.route-model.v1'
const F3_TUPLE_KEYS = Object.freeze([
  'schemaVersion', 'nonce', 'profile', 'taskId', 'initiativeId', 'stage', 'environment',
  'repositoryOwner', 'repositoryName', 'repositoryId', 'organizationId', 'installationId',
  'visibility', 'branch', 'target', 'sourceSha256', 'sourceByteLength', 'receiptSha256', 'receiptByteLength',
  'rootCommit', 'frozenHeadCommit', 'frozenBranch', 'receiptBranch', 'initialNativeRulesSha256', 'publicationNativeRulesSha256',
  'writerActor', 'reviewerActor', 'oldReaderActor', 'newReaderActor', 'legacyActor',
  'approvalRef', 'validFrom', 'validUntil',
])
const F3_RULE_KEYS = Object.freeze([
  'effective', 'allowInitialCreation', 'requirePullRequest', 'requiredApprovals',
  'dismissStaleReviews', 'requireLatestPushApproval', 'noForcePush', 'noDeletion',
  'linearHistory', 'allowMergeCommit', 'bypassActors',
])
const F3_ACTIONS = Object.freeze([
  'CREATE_ROOT', 'CREATE_FROZEN_BRANCH', 'MERGE_FROZEN',
  'CREATE_RECEIPT_BRANCH', 'MERGE_RECEIPT', 'VERIFY_CLOSED',
])
const hex = (v, length) => typeof v === 'string' && v.length === length && /^[0-9a-f]+$/.test(v)
const numericId = (v) => typeof v === 'string' && /^[1-9][0-9]{0,20}$/.test(v)
const safeId = (v) => typeof v === 'string' && /^[A-Z0-9][A-Z0-9_-]{0,159}$/.test(v)
const slugPart = (v) => typeof v === 'string' && /^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/.test(v) && !v.includes('..') && !v.endsWith('.')
const branchPart = (v) => typeof v === 'string' && v.length <= 160 && v.split('/').every(part => slugPart(part) && !part.endsWith('.lock'))
const exactKeys = (value, keys) => value !== null && typeof value === 'object' && !Array.isArray(value)
  && Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key))
const actor = (value) => Array.isArray(value) && value.length === 2
  && ['user', 'installation'].includes(value[0]) && numericId(value[1])
const sameActor = (a, b) => actor(a) && actor(b) && a[0] === b[0] && a[1] === b[1]
const sameList = (a, b) => Array.isArray(a) && a.length === b.length && a.every((v, i) => v === b[i])
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex')
const gitBlobSha = (bytes) => createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex')
const instant = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(v)
  && Number.isFinite(Date.parse(v)) && new Date(v).toISOString() === v
const boundedBytes = (v) => Number.isSafeInteger(v) && v > 0 && v <= 10 * 1024 * 1024

function validF3Tuple(value) {
  return exactKeys(value, F3_TUPLE_KEYS) && value.schemaVersion === '1.0' && hex(value.nonce, 64)
    && value.profile === 'ARCHITECTURE' && safeId(value.taskId) && safeId(value.initiativeId)
    && value.stage === 'F3' && value.environment === 'development'
    && slugPart(value.repositoryOwner) && slugPart(value.repositoryName)
    && numericId(value.repositoryId) && numericId(value.organizationId) && numericId(value.installationId)
    && value.visibility === 'private' && value.branch === 'main'
    && value.target === `Canon/proposals/bsdc/ARCHITECTURE/${value.initiativeId}.md`
    && hex(value.sourceSha256, 64) && boundedBytes(value.sourceByteLength)
    && hex(value.receiptSha256, 64) && boundedBytes(value.receiptByteLength)
    && value.receiptByteLength > value.sourceByteLength && value.receiptSha256 !== value.sourceSha256
    && hex(value.rootCommit, 40) && hex(value.frozenHeadCommit, 40) && value.rootCommit !== value.frozenHeadCommit
    && branchPart(value.frozenBranch) && branchPart(value.receiptBranch)
    && new Set([value.branch, value.frozenBranch, value.receiptBranch]).size === 3
    && hex(value.initialNativeRulesSha256, 64) && hex(value.publicationNativeRulesSha256, 64) && hex(value.approvalRef, 64)
    && [value.writerActor, value.reviewerActor, value.oldReaderActor, value.newReaderActor, value.legacyActor].every(actor)
    && value.reviewerActor[0] === 'user' && value.legacyActor[0] === 'user'
    && !sameActor(value.writerActor, value.reviewerActor)
    && [value.writerActor, value.reviewerActor, value.oldReaderActor, value.newReaderActor].every(a => !sameActor(a, value.legacyActor))
    && [value.writerActor, value.oldReaderActor, value.newReaderActor].every(a => a[0] !== 'installation' || a[1] === value.installationId)
    && instant(value.validFrom) && instant(value.validUntil) && Date.parse(value.validFrom) < Date.parse(value.validUntil)
}

// Fixed field order, explicit domain, private nonce. Only the digest may be
// proposed for public authority; the manifest itself must not be logged there.
export function f3PrivateRouteModelCommitment(tuple) {
  if (!validF3Tuple(tuple)) return null
  return sha256(JSON.stringify([F3_DOMAIN, ...F3_TUPLE_KEYS.map(key => tuple[key])]))
}

export function f3PrivateRouteModelRulesDigest(rules) {
  if (!exactKeys(rules, F3_RULE_KEYS) || rules.effective !== true || typeof rules.allowInitialCreation !== 'boolean'
    || rules.requirePullRequest !== true || !Number.isSafeInteger(rules.requiredApprovals) || rules.requiredApprovals < 1
    || rules.dismissStaleReviews !== true || rules.requireLatestPushApproval !== true
    || rules.noForcePush !== true || rules.noDeletion !== true || rules.linearHistory !== false
    || rules.allowMergeCommit !== true || !sameList(rules.bypassActors, [])) return null
  return sha256(JSON.stringify([`${F3_DOMAIN}.rules`, ...F3_RULE_KEYS.map(key => rules[key])]))
}

// Model only: these structures represent facts an independent authenticated
// collector would have to establish from complete, fresh provider/Git reads.
// A caller-supplied object is NOT that collector. This code cannot publish,
// confer permissions, alter ordinary gates or return a production PASS.
// In particular no live CLI path invokes the model or accepts its result.
export function evaluateF3PrivateRouteModel({ tuple, commitment, now, action, observation } = {}) {
  const blocked = reason => ({ verdict: 'MODEL_BLOCKED', reason })
  if (!hex(commitment, 64) || f3PrivateRouteModelCommitment(tuple) !== commitment) return blocked('F3_COMMITMENT_MISMATCH')
  if (!instant(now) || Date.parse(now) < Date.parse(tuple.validFrom) || Date.parse(now) >= Date.parse(tuple.validUntil)) return blocked('F3_AUTHORIZATION_WINDOW')
  if (!F3_ACTIONS.includes(action)) return blocked('F3_UNKNOWN_ACTION')
  const o = observation
  const r = o?.repository
  if (!r || r.id !== tuple.repositoryId || r.owner !== tuple.repositoryOwner || r.name !== tuple.repositoryName
    || r.ownerId !== tuple.organizationId || r.installationId !== tuple.installationId || r.visibility !== tuple.visibility
    || r.defaultBranch !== tuple.branch || !sameActor(o.authenticatedWriter, tuple.writerActor)
    || o.writerCanPush !== true || o.completeProviderRead !== true || o.stableProviderRead !== true) return blocked('F3_REPOSITORY_OR_ACTOR')
  // Initial creation is a separate, independently approved provider fact;
  // the model does not assert that a real provider permits this under PR rules.
  const expectedRules = action === 'CREATE_ROOT' ? tuple.initialNativeRulesSha256 : tuple.publicationNativeRulesSha256
  if (f3PrivateRouteModelRulesDigest(o.nativeRules) !== expectedRules
    || (action === 'CREATE_ROOT' && o.nativeRules.allowInitialCreation !== true)) return blocked('F3_NATIVE_PROTECTION')
  if (!Array.isArray(o.refs) || o.refs.some(entry => !exactKeys(entry, ['name','oid']) || !hex(entry.oid, 40))
    || new Set(o.refs.map(entry => entry.name)).size !== o.refs.length) return blocked('F3_REF_INVENTORY')
  const refs = new Map(o.refs.map(entry => [entry.name, entry.oid]))
  const allowedRefs = [tuple.branch, tuple.frozenBranch, tuple.receiptBranch].map(ref => `refs/heads/${ref}`)
  if (o.refs.some(entry => !allowedRefs.includes(entry.name))) return blocked('F3_UNEXPECTED_REF')
  const [mainRef, frozenRef, receiptRef] = allowedRefs
  const main = refs.get(mainRef)
  const frozen = o.frozen
  const receipt = o.receipt
  const before = (v) => instant(v) && Date.parse(v) >= Date.parse(tuple.validFrom) && Date.parse(v) <= Date.parse(now)
  const file = (commit, expected, length) => {
    if (!commit || !hex(commit.oid, 40) || !Array.isArray(commit.parents) || !Array.isArray(commit.entries) || commit.entries.length !== 1) return null
    const entry = commit.entries[0]
    return entry?.path === tuple.target && entry.mode === '100644' && entry.type === 'blob'
      && Buffer.isBuffer(entry.bytes) && entry.bytes.length === length && sha256(entry.bytes) === expected
      && entry.blob === gitBlobSha(entry.bytes) ? entry : null
  }
  const candidate = (commit, base, expected, length) => file(commit, expected, length) && sameList(commit.parents, [base])
  const proof = (p, expectedActor, expectedAction, oid) => p?.repositoryId === tuple.repositoryId && p.commitment === commitment
    && p.action === expectedAction && p.oid === oid && sameActor(p.actor, expectedActor) && hex(p.proofRef, 64) && before(p.observedAt)
  const root = o.root
  if (root?.oid !== tuple.rootCommit || !sameList(root.parents, []) || !sameList(root.entries, [])
    || !proof(o.rootProof, tuple.reviewerActor, 'CREATE_ROOT', tuple.rootCommit)) return blocked('F3_ROOT_OR_INDEPENDENT_PROOF')
  // Remote refs alone cannot prove single consumption (a deleted candidate
  // branch could otherwise be recreated). The future collector must establish
  // complete irreversible event/receipt history and perform native write-time
  // compare-and-set against the re-read exact ref/PR state, not trust this model.
  const priorActions = F3_ACTIONS.slice(0, F3_ACTIONS.indexOf(action))
  const priorOids = [tuple.rootCommit, tuple.frozenHeadCommit, frozen?.oid, o.receiptHead?.oid, receipt?.oid]
  if (o.completeOperationHistory !== true || !Array.isArray(o.operationHistory)
    || o.operationHistory.length !== priorActions.length
    || new Set(o.operationHistory.map(p => p?.proofRef)).size !== priorActions.length
    || !o.operationHistory.every((p, i) => hex(priorOids[i], 40) && proof(p, tuple.writerActor, priorActions[i], priorOids[i])
      && (i === 0 || Date.parse(p.observedAt) >= Date.parse(o.operationHistory[i - 1].observedAt)))) return blocked('F3_OPERATION_HISTORY')
  const pr = (p, head, branch, base, merged, mergedCommit = null) => {
    if (!p || !Number.isSafeInteger(p.number) || p.number < 1 || p.repositoryId !== tuple.repositoryId
      || p.baseRef !== tuple.branch || p.headRef !== branch || p.baseOid !== base || p.headOid !== head
      || !sameActor(p.author, tuple.writerActor) || p.allChecksObserved !== true || p.checksPassed !== true
      || p.review?.decision !== 'APPROVED' || !sameActor(p.review.actor, tuple.reviewerActor)
      || p.review.headOid !== head || !before(p.review.observedAt) || p.review.latestReviewablePushApproved !== true
      || !hex(p.review.proofRef, 64)) return false
    return merged ? p.state === 'MERGED' && p.mergeOid === mergedCommit?.oid && sameActor(p.mergedBy, tuple.writerActor)
      && before(p.mergedAt) && Date.parse(p.mergedAt) >= Date.parse(p.review.observedAt)
      : p.state === 'OPEN' && p.mergeOid === null
  }
  const frozenCandidate = candidate(o.frozenHead, tuple.rootCommit, tuple.sourceSha256, tuple.sourceByteLength)
    && o.frozenHead.oid === tuple.frozenHeadCommit
  const frozenFile = file(frozen, tuple.sourceSha256, tuple.sourceByteLength)
  const frozenAccepted = frozenCandidate && frozenFile && sameList(frozen.parents, [tuple.rootCommit, tuple.frozenHeadCommit])
    && pr(o.frozenPr, tuple.frozenHeadCommit, tuple.frozenBranch, tuple.rootCommit, true, frozen)
  const reads = (evidence, commit, entry, mergedAt) => Array.isArray(evidence) && evidence.length === 2
    && new Set(evidence.map(read => read?.proofRef)).size === 2
    && ['OLD', 'NEW'].every((context, i) => {
      const p = evidence.find(read => read?.context === context)
      const expectedActor = i === 0 ? tuple.oldReaderActor : tuple.newReaderActor
      return proof(p, expectedActor, `READ_${context}`, commit.oid)
        && (context === 'OLD' ? p.permission === 'read' && p.organizationControlledScope === true && p.sharedOwnerCredential === false
          : ['read', 'triage', 'write', 'maintain', 'admin'].includes(p.permission))
        && p.target === tuple.target && p.blob === entry.blob && p.sha256 === sha256(entry.bytes)
        && p.byteLength === entry.bytes.length && Date.parse(p.observedAt) >= Date.parse(mergedAt)
    })
  const allowed = () => ({ verdict: 'MODEL_QUALIFIED', action })
  const checkFrozenRef = () => !refs.has(frozenRef) || refs.get(frozenRef) === tuple.frozenHeadCommit
  if (action === 'CREATE_ROOT') return refs.size === 0 ? allowed() : blocked('F3_ROOT_ALREADY_CONSUMED')
  if (action === 'CREATE_FROZEN_BRANCH') return refs.size === 1 && main === tuple.rootCommit && frozenCandidate
    ? allowed() : blocked('F3_FROZEN_CREATION_STATE')
  if (action === 'MERGE_FROZEN') return refs.size === 2 && main === tuple.rootCommit && refs.get(frozenRef) === tuple.frozenHeadCommit
    && frozenCandidate && pr(o.frozenPr, tuple.frozenHeadCommit, tuple.frozenBranch, tuple.rootCommit, false)
    ? allowed() : blocked('F3_FROZEN_MERGE_STATE')
  if (!frozenAccepted || !checkFrozenRef() || !reads(o.frozenReads, frozen, frozenFile, o.frozenPr.mergedAt)) return blocked('F3_FROZEN_READBACK')
  const receiptHead = o.receiptHead
  const receiptFile = file(receiptHead, tuple.receiptSha256, tuple.receiptByteLength)
  // This preparation model chooses an append-only receipt, not a semantic
  // classifier: separately owner-approved exact receipt bytes must already be
  // bound. Prefix equality alone does not establish a status-only decision.
  const receiptCandidate = receiptFile && candidate(receiptHead, frozen.oid, tuple.receiptSha256, tuple.receiptByteLength)
    && receiptFile.bytes.subarray(0, tuple.sourceByteLength).equals(frozenFile.bytes)
  if (!receiptCandidate) return blocked('F3_RECEIPT_BYTES_OR_PARENT')
  if (action === 'CREATE_RECEIPT_BRANCH') return main === frozen.oid && !refs.has(receiptRef)
    ? allowed() : blocked('F3_RECEIPT_CREATION_STATE')
  if (action === 'MERGE_RECEIPT') return main === frozen.oid && refs.get(receiptRef) === receiptHead.oid
    && pr(o.receiptPr, receiptHead.oid, tuple.receiptBranch, frozen.oid, false)
    ? allowed() : blocked('F3_RECEIPT_MERGE_STATE')
  const finalFile = file(receipt, tuple.receiptSha256, tuple.receiptByteLength)
  return main === receipt?.oid && (!refs.has(receiptRef) || refs.get(receiptRef) === receiptHead.oid) && finalFile
    && finalFile.bytes.subarray(0, tuple.sourceByteLength).equals(frozenFile.bytes)
    && sameList(receipt.parents, [frozen.oid, receiptHead.oid])
    && pr(o.receiptPr, receiptHead.oid, tuple.receiptBranch, frozen.oid, true, receipt)
    && reads(o.receiptReads, receipt, finalFile, o.receiptPr.mergedAt)
    ? { verdict: 'MODEL_READBACK_ONLY', action, writeAuthorized: false } : blocked('F3_FINAL_READBACK')
}

// Explicit F3 selectors fail closed before resolving paths, opening a private
// authorization file, printing provider errors or invoking any external tool.
// Returning a distinct blocked gate avoids masquerading as ordinary routing.
function inactivePrivateF3Gate(args) {
  if (!Object.keys(args).some(key => key === 'f3' || key.startsWith('f3_'))) return null
  const reason = PRIVATE_F3_ROUTE_COMMITMENT === null ? 'F3_COMMITMENT_NOT_BOUND' : 'F3_TRUSTED_ADAPTER_NOT_QUALIFIED'
  return { schemaVersion: '3.0', mode: 'development', verdict: 'BLOCKED',
    gates: { F3_PRIVATE_PUBLICATION_GATE: gate('BLOCKED', reason) }, blockingGates: ['F3_PRIVATE_PUBLICATION_GATE'] }
}

function parseArgs(argv) {
  const result = { mode: 'development', targets: [], legacyExceptions: [], json: false, ci: false, offline: false, allowDirty: false, requireBegin: false, skipRuntime: false, checkEstate: false }
  for (let index = 0; index < argv.length; index += 1) {
    const key = argv[index]
    if (key === '--target') result.targets.push(argv[++index])
    else if (key === '--legacy-exception') result.legacyExceptions.push(argv[++index])
    else if (key === '--json') result.json = true
    else if (key === '--ci') { result.ci = true; result.offline = true; result.skipRuntime = true }
    else if (key === '--offline') result.offline = true
    else if (key === '--allow-dirty') result.allowDirty = true
    else if (key === '--require-begin') result.requireBegin = true
    else if (key === '--skip-pmos-runtime') result.skipRuntime = true
    else if (key === '--check-estate') result.checkEstate = true
    else if (key === '--host-conversation-unavailable') result.hostConversationUnavailable = true
    else if (key.startsWith('--')) result[key.slice(2).replaceAll('-', '_')] = argv[++index]
    else throw new Error(`Unexpected argument: ${key}`)
  }
  return result
}

function run(command, args, cwd = governanceRoot, env = process.env) {
  const result = spawnSync(command, args, { cwd, env, encoding: 'utf8' })
  return { ok: result.status === 0, status: result.status, stdout: result.stdout?.trim() ?? '', stderr: result.stderr?.trim() ?? '' }
}

function gate(status, details) {
  return { status, details: Array.isArray(details) ? details : [details] }
}

function requiredInput(args, name) {
  return typeof args[name] === 'string' && args[name].trim().length > 0
}

function verifyAsIsEvidence({ args, profile, repositoryRoot, remote, topLevel, branch, head, originMain, status }) {
  const evidence = asIsEvidence
  if (profile?.projectKey !== 'ARCHITECTURE' || args.task_id !== evidence.taskId
    || !requiredInput(args, 'host_conversation_id') || args.mode !== 'development'
    || args.target_environment !== 'development' || args.execution_environment !== 'development'
    || args.scope !== 'documentation' || args.ci || args.offline || args.allowDirty || args.skipRuntime
    || args.targets.length !== 1 || args.targets[0] !== evidence.path || args.legacyExceptions.length !== 0) {
    throw new Error('The one-time AS-IS decision does not cover this invocation.')
  }
  if (!remote.ok || remote.stdout !== `https://github.com/${evidence.repository}.git`
    || !topLevel.ok || path.resolve(topLevel.stdout) !== repositoryRoot
    || !head.ok || !originMain.ok || !status.ok || status.stdout !== ''
    || !['main', evidence.branch].includes(branch.stdout)) {
    throw new Error('The AS-IS publication requires the clean, exact repository and publication branch.')
  }
  const repo = run('gh', ['api', `repos/${evidence.repository}`, '--jq',
    '[.id, .full_name, .private, .default_branch, .owner.login, .permissions.push] | @tsv'], repositoryRoot)
  if (!repo.ok || repo.stdout !== `${evidence.repositoryId}\t${evidence.repository}\ttrue\tmain\tprofitia\ttrue`) {
    throw new Error('GitHub did not confirm the private repository identity and push permission.')
  }
  const liveMain = run('gh', ['api', `repos/${evidence.repository}/branches/main`, '--jq', '.commit.sha'], repositoryRoot)
  if (!liveMain.ok || liveMain.stdout !== originMain.stdout) {
    throw new Error('The local origin/main does not match the current GitHub main commit.')
  }
  const existing = run('git', ['ls-tree', originMain.stdout, '--', evidence.path], repositoryRoot)
  if (!existing.ok || existing.stdout.length !== 0) {
    throw new Error('The AS-IS route permits one creation and requires an absent destination on main.')
  }
  const validBytes = (bytes) => bytes.length === evidence.byteLength
    && createHash('sha256').update(bytes).digest('hex') === evidence.sha256
  const file = fs.lstatSync(args.asis_evidence_file)
  if (!file.isFile() || file.size !== evidence.byteLength || !validBytes(fs.readFileSync(args.asis_evidence_file))) {
    throw new Error('The evidence file does not match the approved SHA-256.')
  }
  if (head.stdout !== originMain.stdout) {
    const changes = run('git', ['diff', '--name-status', '--no-renames', originMain.stdout, head.stdout, '--'], repositoryRoot)
    const entry = run('git', ['ls-tree', head.stdout, '--', evidence.path], repositoryRoot)
    const blob = spawnSync('git', ['cat-file', 'blob', `${head.stdout}:${evidence.path}`], { cwd: repositoryRoot })
    if (branch.stdout !== evidence.branch || !changes.ok || changes.stdout !== `A\t${evidence.path}`
      || !entry.ok || !entry.stdout.startsWith('100644 blob ') || blob.status !== 0 || !validBytes(blob.stdout)) {
      throw new Error('The candidate must add only the approved evidence as a regular file with identical bytes.')
    }
  }
}

export function runGovernancePreflight(args) {
  const privateF3Gate = inactivePrivateF3Gate(args)
  if (privateF3Gate) return privateF3Gate
  const repositoryRoot = args.repository_root ? path.resolve(args.repository_root) : governanceRoot
  const gates = {}
  const manifest = validateGovernanceManifest(governanceRoot)
  gates.GOVERNANCE_MANIFEST_GATE = manifest.valid ? gate('PASS', `${manifest.activeDocuments.length} active documents validated.`) : gate('BLOCKED', manifest.errors)

  let profile = null
  try {
    profile = resolveProjectProfile(args.project, governanceRoot)
    gates.PROJECT_PROFILE_GATE = gate('PASS', `${profile.projectKey} -> ${profile.repository.slug}`)
  } catch (error) {
    gates.PROJECT_PROFILE_GATE = gate('BLOCKED', error.message)
  }

  let environmentProfile = null
  if (profile?.repository?.environmentTopologyRegistry) {
    try {
      const { registry } = loadEnvironmentTopology(profile, governanceRoot)
      const topology = validateEnvironmentTopology(registry)
      gates.TOPOLOGY_REGISTRY_GATE = topology.valid ? gate('PASS', 'Registered environment identities are internally consistent.') : gate('BLOCKED', topology.errors)
      environmentProfile = resolveEnvironmentProfile({
        profile,
        targetEnvironment: args.target_environment,
        governanceRoot,
      })
      gates.TARGET_ENVIRONMENT_GATE = gate('PASS', [
        `${profile.projectKey}/${environmentProfile.targetEnvironment}`,
        `registry=${environmentProfile.registryPath}`,
        `githubEnvironmentId=${environmentProfile.environment.github.environmentId}`,
        `renderEnvironmentId=${environmentProfile.environment.render.environmentId}`,
        `neonBranchId=${environmentProfile.environment.neon.branchId}`,
      ])
      if (args.provider_snapshot) {
        try {
          const snapshot = JSON.parse(fs.readFileSync(path.resolve(args.provider_snapshot), 'utf8'))
          const drift = compareProviderSnapshot(registry, environmentProfile.targetEnvironment, snapshot)
          gates.LIVE_PROVIDER_DRIFT_GATE = drift.valid ? gate('PASS', `Read-only provider snapshot verified at ${snapshot.capturedAt}.`) : gate('BLOCKED', drift.errors)
        } catch (error) {
          gates.LIVE_PROVIDER_DRIFT_GATE = gate('BLOCKED', `Provider snapshot could not be read: ${error.message}`)
        }
      } else if (args.ci || environmentProfile.targetEnvironment === 'development') {
        gates.LIVE_PROVIDER_DRIFT_GATE = gate('NOT_APPLICABLE', args.ci ? 'CI validates static topology; live provider evidence is required before Staging or Production mutation.' : 'Live provider snapshot was not requested for Development source work.')
      } else {
        gates.LIVE_PROVIDER_DRIFT_GATE = gate('BLOCKED', 'A fresh read-only Render and Neon provider snapshot is required for Staging or Production work.')
      }
    } catch (error) {
      gates.TARGET_ENVIRONMENT_GATE = gate('BLOCKED', error.message)
      gates.LIVE_PROVIDER_DRIFT_GATE = gate('BLOCKED', 'Target environment could not be verified.')
    }
  } else {
    gates.TARGET_ENVIRONMENT_GATE = gate('NOT_APPLICABLE', `${profile?.projectKey ?? '<unknown>'} is not yet onboarded to an environment topology registry.`)
    gates.LIVE_PROVIDER_DRIFT_GATE = gate('NOT_APPLICABLE', 'Project has no environment topology registry.')
  }

  let pmosLifecycleApplicable = true
  try {
    const continuityEnvironment = profile?.continuity?.controlPlaneEnvironment ?? null
    if (continuityEnvironment !== null && !['development', 'staging', 'production'].includes(continuityEnvironment)) {
      throw new Error(`Invalid continuity.controlPlaneEnvironment for ${profile?.projectKey ?? '<unknown>'}: ${String(continuityEnvironment)}`)
    }
    pmosLifecycleApplicable = continuityEnvironment === null || environmentProfile?.targetEnvironment === continuityEnvironment
    if (!pmosLifecycleApplicable) {
      gates.PMOS_CONTROL_PLANE_GATE = gate('NOT_APPLICABLE', `PMOS continuity applies only to ${profile.projectKey}/${continuityEnvironment}; product target ${args.target_environment} creates no PMOS history or closeout.`)
    } else if (args.ci) {
      gates.PMOS_CONTROL_PLANE_GATE = gate('NOT_APPLICABLE', `CI validates the registered ${profile?.projectKey ?? '<unknown>'} control-plane policy without executing PMOS.`)
    } else if (continuityEnvironment === null) {
      gates.PMOS_CONTROL_PLANE_GATE = gate('NOT_APPLICABLE', `${profile?.projectKey ?? '<unknown>'} does not declare a continuity control-plane environment.`)
    } else if (!['development', 'staging', 'production'].includes(args.execution_environment) || args.execution_environment === continuityEnvironment) {
      gates.PMOS_CONTROL_PLANE_GATE = gate('PASS', [
        `controlPlaneEnvironment=${continuityEnvironment}`,
        `productTargetEnvironment=${args.target_environment}`,
      ])
    } else {
      gates.PMOS_CONTROL_PLANE_GATE = gate('BLOCKED', `PMOS execution environment ${args.execution_environment ?? '<missing>'} conflicts with ${profile.projectKey} continuity control plane ${continuityEnvironment}.`)
    }
  } catch (error) {
    gates.PMOS_CONTROL_PLANE_GATE = gate('BLOCKED', error.message)
  }

  const remote = run('git', ['remote', 'get-url', 'origin'], repositoryRoot)
  const topLevel = run('git', ['rev-parse', '--show-toplevel'], repositoryRoot)
  const repositoryMatches = Boolean(profile) && remote.ok
    && normalizeRepositorySlug(remote.stdout) === profile.repository.slug.toLowerCase()
    && topLevel.ok && path.resolve(topLevel.stdout) === repositoryRoot
  gates.REPOSITORY_GATE = repositoryMatches
    ? gate('PASS', [`origin=${remote.stdout}`, `root=${topLevel.stdout}`])
    : gate('BLOCKED', [`origin=${remote.stdout || '<missing>'}`, `root=${topLevel.stdout || '<missing>'}`])

  const authorityBranch = profile?.repository.defaultBranch ?? 'main'
  if (!args.offline) run('git', ['fetch', '--quiet', 'origin', authorityBranch], repositoryRoot)
  const branch = run('git', ['branch', '--show-current'], repositoryRoot)
  const head = run('git', ['rev-parse', 'HEAD'], repositoryRoot)
  const originMain = run('git', ['rev-parse', `origin/${authorityBranch}`], repositoryRoot)
  const ancestry = head.ok && originMain.ok ? run('git', ['merge-base', '--is-ancestor', originMain.stdout, head.stdout], repositoryRoot) : { ok: false }
  const status = run('git', ['status', '--porcelain'], repositoryRoot)
  const dirtyAccepted = status.ok && (status.stdout === '' || args.allowDirty)
  gates.CODE_STATE_GATE = head.ok && originMain.ok && ancestry.ok && dirtyAccepted
    ? gate(status.stdout === '' ? 'PASS' : 'WARNING', [`branch=${branch.stdout || '<detached>'}`, `HEAD=${head.stdout}`, `origin/${authorityBranch}=${originMain.stdout}`, `dirty=${status.stdout !== ''}`])
    : gate('BLOCKED', [`branch=${branch.stdout || '<detached>'}`, `HEAD=${head.stdout || '<missing>'}`, `origin/${authorityBranch}=${originMain.stdout || '<missing>'}`, `dirty=${status.stdout !== ''}`])

  const asIsPublication = Object.hasOwn(args, 'asis_evidence_file')
  if (asIsPublication) {
    try {
      verifyAsIsEvidence({ args, profile, repositoryRoot, remote, topLevel, branch, head, originMain, status })
      gates.REPOSITORY_GATE = gate('PASS', [`origin=${remote.stdout}`, `root=${topLevel.stdout}`, `private repository ID=${asIsEvidence.repositoryId}`])
      gates.ASIS_EVIDENCE_GATE = gate('PASS', `Confirmed creation-only scope and SHA-256 ${asIsEvidence.sha256}.`)
    } catch (error) {
      gates.ASIS_EVIDENCE_GATE = gate('BLOCKED', error.message)
    }
  }

  const requiredNames = ['task_id', 'title', 'project', 'workspace', 'execution_environment', 'scope']
  if (profile?.repository?.environmentTopologyRegistry) requiredNames.push('target_environment')
  const missing = requiredNames.filter((name) => !requiredInput(args, name))
  const identityModes = [requiredInput(args, 'host_conversation_id'), requiredInput(args, 'conversation_id'), args.hostConversationUnavailable === true].filter(Boolean).length
  if (identityModes !== 1) missing.push('provide exactly one of host_conversation_id, conversation_id (historical), or host_conversation_unavailable')
  if (args.mode === 'development' && args.targets.length === 0) missing.push('target')
  gates.TASK_INPUT_GATE = missing.length === 0 ? gate('PASS', `task=${args.task_id}`) : gate('BLOCKED', `Invalid or missing inputs: ${missing.join(', ')}`)

  const routing = asIsPublication && gates.ASIS_EVIDENCE_GATE.status === 'PASS'
    ? { ok: true, results: [{ normalizedPath: asIsEvidence.path, currentOwner: 'Governance Source Layer', baselineClassification: 'ALIGNED' }] }
    : profile
    ? resolveProjectRouting({ profile, targets: args.targets, repositoryRoot })
    : { ok: false, results: [], error: 'Project profile is unavailable.' }
  const legacyWithoutException = routing.results.filter((entry) => entry.baselineClassification === 'LEGACY' && !args.legacyExceptions.includes(entry.normalizedPath))
  gates.ROUTING_GATE = routing.ok && legacyWithoutException.length === 0
    ? gate('PASS', routing.results.map((entry) => `${entry.normalizedPath} -> ${entry.currentOwner} / ${entry.baselineClassification}`))
    : gate('BLOCKED', [routing.error ?? '', ...legacyWithoutException.map((entry) => `Legacy target requires explicit exception: ${entry.normalizedPath}`)].filter(Boolean))

  if (!pmosLifecycleApplicable) {
    gates.PMOS_RUNTIME_GATE = gate('NOT_APPLICABLE', `PMOS continuity does not apply to target environment ${args.target_environment}.`)
  } else if (args.skipRuntime) {
    gates.PMOS_RUNTIME_GATE = gate('NOT_APPLICABLE', args.ci ? 'Live PMOS runtime verification is not available in CI.' : 'Explicitly skipped for this invocation.')
  } else {
    const runtime = run('npm', ['run', 'pmos:verify-runtime'], path.join(governanceRoot, 'apps', 'pmos'))
    gates.PMOS_RUNTIME_GATE = runtime.ok ? gate('PASS', 'Current PMOS runtime verification passed.') : gate('BLOCKED', runtime.stderr || runtime.stdout)
  }

  let sdkRegistration
  if (!pmosLifecycleApplicable) {
    gates.PMOS_BEGIN_GATE = gate('NOT_APPLICABLE', `PMOS registration is forbidden for target environment ${args.target_environment}.`)
  } else if (args.requireBegin) {
    const checkArgs = ['run', ...(args.includeSdkRegistration ? ['--silent'] : []), 'pmos:begin', '--', '--check-task-id', args.task_id]
    if (requiredInput(args, 'host_conversation_id')) checkArgs.push('--check-host-conversation-id', args.host_conversation_id)
    else if (args.hostConversationUnavailable === true) checkArgs.push('--check-host-conversation-unavailable')
    else if (requiredInput(args, 'conversation_id')) checkArgs.push('--check-conversation-id', args.conversation_id)
    checkArgs.push('--check-project', args.project)
    if (args.target_environment) checkArgs.push('--check-target-environment', args.target_environment)
    const begin = run('npm', checkArgs, path.join(governanceRoot, 'apps', 'pmos'))
    gates.PMOS_BEGIN_GATE = begin.ok ? gate('PASS', `Registered task ${args.task_id}.`) : gate('BLOCKED', begin.stderr || begin.stdout)
    if (args.includeSdkRegistration && begin.ok) {
      try {
        const {status, taskId, registrationId, executionStatus, sdkReservation} = JSON.parse(begin.stdout)
        if (status === 'PASS' && taskId === args.task_id && registrationId && sdkReservation) {
          // Canonical pmos:begin readback ends in a newline, which run() trims.
          const readbackSha256 = createHash('sha256').update(begin.stdout + '\n').digest('hex')
          sdkRegistration = {taskId, registrationId, executionStatus, reservation: sdkReservation, readbackSha256}
        }
      } catch {
        // The ordinary preflight remains unchanged. Materialization requires this readback.
      }
    }
  } else {
    gates.PMOS_BEGIN_GATE = gate('PASS', 'READY_TO_REGISTER — run pmos:begin before implementation, then rerun with --require-begin.')
  }

  if (args.checkEstate) {
    const estate = run('npm', ['run', 'pmos:audit-estate'], path.join(governanceRoot, 'apps', 'pmos'))
    gates.PMOS_ESTATE_GATE = estate.ok ? gate('PASS', 'Historical estate verification passed.') : gate('WARNING', estate.stderr || estate.stdout)
  } else {
    gates.PMOS_ESTATE_GATE = gate('NOT_APPLICABLE', 'Historical estate audit was not requested; it is independent of runtime readiness.')
  }

  const blockingGates = Object.entries(gates).filter(([, value]) => value.status === 'BLOCKED').map(([name]) => name)
  return {
    schemaVersion: '3.0',
    mode: args.mode,
    projectKey: profile?.projectKey ?? null,
    targetEnvironment: environmentProfile?.targetEnvironment ?? null,
    governanceRoot,
    repositoryRoot,
    ...(sdkRegistration ? {sdkRegistration} : {}),
    gates,
    verdict: blockingGates.length === 0 ? 'PASS' : 'BLOCKED',
    blockingGates,
  }
}

const isDirectExecution = process.argv[1] && import.meta.url === new URL(`file://${path.resolve(process.argv[1])}`).href
if (isDirectExecution) {
  try {
    const args = parseArgs(process.argv.slice(2))
    const result = runGovernancePreflight(args)
    console.log(JSON.stringify(result, null, 2))
    if (result.verdict !== 'PASS') process.exitCode = 1
  } catch (error) {
    console.error(JSON.stringify({ schemaVersion: '3.0', verdict: 'BLOCKED', error: error.message }, null, 2))
    process.exitCode = 1
  }
}
