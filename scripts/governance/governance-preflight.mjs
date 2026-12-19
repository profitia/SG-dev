#!/usr/bin/env node

import { spawnSync } from 'node:child_process'
import { createHash, randomBytes } from 'node:crypto'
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
const F3_DOMAIN = 'profitia.private-f3.route-model.v2'
const F3_TUPLE_KEYS = Object.freeze([
  'schemaVersion', 'nonce', 'profile', 'taskId', 'initiativeId', 'stage', 'environment',
  'repositoryOwner', 'repositoryName', 'repositoryId', 'organizationId', 'installationId',
  'visibility', 'branch', 'target', 'sourceSha256', 'sourceByteLength', 'receiptTemplateSha256',
  'rootCommit', 'frozenHeadCommit', 'frozenBranch', 'receiptBranch', 'initialNativeRulesSha256', 'publicationNativeRulesSha256',
  'writerActor', 'reviewerActors', 'oldReaderActor', 'newReaderActor', 'legacyActor',
  'writerCredentialRef', 'reviewerCredentialRefs', 'oldReaderCredentialRef', 'newReaderCredentialRef',
  'approvalRef', 'validFrom', 'validUntil',
])
const F3_RULE_KEYS = Object.freeze([
  'effective', 'allowInitialCreation', 'requirePullRequest', 'requiredApprovals',
  'dismissStaleReviews', 'requireLatestPushApproval', 'noForcePush', 'noDeletion',
  'linearHistory', 'allowMergeCommit', 'bypassActors', 'requireBranchesUpToDate', 'requiredChecks',
  'targetRef', 'deleteBranchOnMerge',
])
const F3_ACTIONS = Object.freeze([
  'CREATE_ROOT', 'CREATE_FROZEN_BRANCH', 'MERGE_FROZEN',
  'CREATE_RECEIPT_BRANCH', 'MERGE_RECEIPT', 'VERIFY_CLOSED',
])
const F3_RECEIPT_FIELDS = Object.freeze([
  'initiative', 'profile', 'stage', 'sourceSha256', 'sourceByteLength', 'ownerApprovalRef',
  'designStatus', 'roadmapStatus', 'rootOid', 'frozenHeadOid', 'frozenMergeOid', 'frozenPrNumber', 'frozenMergedAt',
  'oldReadProofRef', 'newReadProofRef', 'legacyDeniedProofRef', 'frozenBaseline', 'formalF3', 'E1', 'E2',
])
const F3_RECEIPT_PREFIX = '\n\n## F3 — status-only evidence\n\n```json\n'
const F3_RECEIPT_SUFFIX = '\n```\n'
const hex = (v, length) => typeof v === 'string' && v.length === length && /^[0-9a-f]+$/.test(v)
const numericId = (v) => typeof v === 'string' && /^[1-9][0-9]{0,20}$/.test(v)
const safeId = (v) => typeof v === 'string' && /^[A-Z0-9][A-Z0-9_-]{0,159}$/.test(v)
const slugPart = (v) => typeof v === 'string' && /^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/.test(v) && !v.includes('..') && !v.endsWith('.')
const branchPart = (v) => typeof v === 'string' && v.length <= 160 && v.split('/').every(part => slugPart(part) && !part.endsWith('.lock'))
const exactKeys = (value, keys) => value !== null && typeof value === 'object' && !Array.isArray(value)
  && [Object.prototype, null].includes(Object.getPrototypeOf(value))
  && Reflect.ownKeys(value).length === keys.length && keys.every(key => {
    const d = Object.getOwnPropertyDescriptor(value,key)
    return d?.enumerable === true && Object.hasOwn(d,'value')
  })
const dense = (v) => Array.isArray(v) && Object.getPrototypeOf(v) === Array.prototype && Reflect.ownKeys(v).length === v.length + 1
  && Array.from({length: v.length}, (_, i) => {
    const d = Object.getOwnPropertyDescriptor(v,i)
    return d?.enumerable === true && Object.hasOwn(d,'value')
  }).every(Boolean)
const actor = (value) => dense(value) && value.length === 2
  && ['user', 'installation'].includes(value[0]) && numericId(value[1])
const sameActor = (a, b) => actor(a) && actor(b) && a[0] === b[0] && a[1] === b[1]
const sameList = (a, b) => dense(a) && a.length === b.length && a.every((v, i) => v === b[i])
const orderedUnique = (a, key) => dense(a) && a.every((v, i) => i === 0 || key(a[i - 1]) < key(v))
const actorKey = (value) => value.join(':')
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex')
const domainDigest = (label, values) => sha256(JSON.stringify([F3_DOMAIN, label, ...values]))
const gitBlobSha = (bytes) => createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex')
const instant = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(v)
  && Number.isFinite(Date.parse(v)) && new Date(v).toISOString() === v
const boundedBytes = (v) => Number.isSafeInteger(v) && v > 0 && v <= 10 * 1024 * 1024
const validNonce = value => hex(value, 64) && new Set(value.match(/../g)).size >= 16
const permittedActor = (a, t) => actor(a) && !sameActor(a, t.legacyActor)
  && (a[0] !== 'installation' || a[1] === t.installationId)

// Generation is cryptographically strong; validation cannot establish a
// supplied nonce's entropy/origin. A future trusted private binder MUST
// generate it, keep it undisclosed and never use a fixture or low-entropy
// supplied manifest. No nonce/manifest is placed in public authority/logs.
export function generateF3ModelNonce() {
  let nonce
  do { nonce = randomBytes(32).toString('hex') } while (!validNonce(nonce))
  return nonce
}

export function f3PrivateRouteModelReceiptTemplateDigest() {
  // The domain versions the deterministic semantics as well as the syntax.
  return domainDigest('receipt-template', [F3_RECEIPT_PREFIX, F3_RECEIPT_FIELDS, F3_RECEIPT_SUFFIX,
    'OWNER_APPROVED', 'PERSISTED_AND_READ_BACK', 'CONDITIONAL_ON_PROTECTED_RECEIPT_READBACK', 'NO_GO'])
}

function validF3Tuple(t) {
  if (!exactKeys(t, F3_TUPLE_KEYS) || t.schemaVersion !== '2.0' || !validNonce(t.nonce)
    || t.profile !== 'ARCHITECTURE' || !safeId(t.taskId) || !safeId(t.initiativeId)
    || t.stage !== 'F3' || t.environment !== 'development'
    || !slugPart(t.repositoryOwner) || !slugPart(t.repositoryName)
    || ![t.repositoryId, t.organizationId, t.installationId].every(numericId)
    || t.visibility !== 'private' || t.branch !== 'main'
    || t.target !== `Canon/proposals/bsdc/ARCHITECTURE/${t.initiativeId}.md`
    || !hex(t.sourceSha256, 64) || !boundedBytes(t.sourceByteLength)
    || t.receiptTemplateSha256 !== f3PrivateRouteModelReceiptTemplateDigest()
    || !hex(t.rootCommit, 40) || !hex(t.frozenHeadCommit, 40) || t.rootCommit === t.frozenHeadCommit
    || !branchPart(t.frozenBranch) || !branchPart(t.receiptBranch)
    || new Set([t.branch, t.frozenBranch, t.receiptBranch]).size !== 3
    || ![t.initialNativeRulesSha256, t.publicationNativeRulesSha256, t.approvalRef].every(v => hex(v, 64))
    || !actor(t.legacyActor) || t.legacyActor[0] !== 'user'
    || ![t.writerActor, t.oldReaderActor, t.newReaderActor].every(a => permittedActor(a, t))
    || sameActor(t.oldReaderActor,t.writerActor) || sameActor(t.oldReaderActor,t.newReaderActor)
    || !dense(t.reviewerActors) || t.reviewerActors.length < 1 || t.reviewerActors.length > 10
    || !t.reviewerActors.every(a => permittedActor(a, t) && a[0] === 'user' && !sameActor(a, t.writerActor))
    || !orderedUnique(t.reviewerActors, actorKey)
    || !dense(t.reviewerCredentialRefs) || t.reviewerCredentialRefs.length !== t.reviewerActors.length
    || ![t.writerCredentialRef, ...t.reviewerCredentialRefs, t.oldReaderCredentialRef, t.newReaderCredentialRef].every(v => hex(v, 64))
    || new Set([t.writerCredentialRef, ...t.reviewerCredentialRefs, t.oldReaderCredentialRef]).size !== t.reviewerActors.length + 2
    || !instant(t.validFrom) || !instant(t.validUntil) || Date.parse(t.validFrom) >= Date.parse(t.validUntil)) return false
  // NEW may reuse an explicitly bound writer/reviewer credential with the
  // same actor; OLD always uses its separate least-privilege credential.
  const refs = [t.writerCredentialRef, ...t.reviewerCredentialRefs, t.oldReaderCredentialRef]
  const actors = [t.writerActor, ...t.reviewerActors, t.oldReaderActor]
  const reused = refs.indexOf(t.newReaderCredentialRef)
  return reused < 0 || (reused !== refs.length - 1 && sameActor(actors[reused], t.newReaderActor))
}

// A single canonical byte representation; the array is positional and typed,
// with no object-key ambiguity. Strict decoding rejects unknown/duplicate
// fields, noncanonical syntax and alternate encodings.
export function f3PrivateRouteModelManifest(tuple) {
  return validF3Tuple(tuple) ? Buffer.from(JSON.stringify([F3_DOMAIN, ...F3_TUPLE_KEYS.map(key => tuple[key])])) : null
}
export function parseF3PrivateRouteModelManifest(bytes) {
  if (!Buffer.isBuffer(bytes) || bytes.length > 64 * 1024) return null
  try {
    const list = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
    if (!Array.isArray(list) || list.length !== F3_TUPLE_KEYS.length + 1 || list[0] !== F3_DOMAIN) return null
    const tuple = Object.fromEntries(F3_TUPLE_KEYS.map((key, index) => [key, list[index + 1]]))
    return f3PrivateRouteModelManifest(tuple)?.equals(bytes) ? tuple : null
  } catch { return null }
}
export function f3PrivateRouteModelCommitment(tuple) {
  const bytes = f3PrivateRouteModelManifest(tuple)
  return bytes ? sha256(bytes) : null
}

const checkKey = v => JSON.stringify(v)
export function f3PrivateRouteModelRulesDigest(rules) {
  if (!exactKeys(rules, F3_RULE_KEYS) || rules.effective !== true || typeof rules.allowInitialCreation !== 'boolean'
    || rules.requirePullRequest !== true || !Number.isSafeInteger(rules.requiredApprovals) || rules.requiredApprovals < 1 || rules.requiredApprovals > 10
    || rules.dismissStaleReviews !== true || rules.requireLatestPushApproval !== true
    || rules.noForcePush !== true || rules.noDeletion !== true || rules.linearHistory !== false
    || rules.allowMergeCommit !== true || !sameList(rules.bypassActors, [])
    || rules.targetRef !== 'refs/heads/main' || rules.deleteBranchOnMerge !== false
    || rules.requireBranchesUpToDate !== true || !dense(rules.requiredChecks) || rules.requiredChecks.length===0 || !rules.requiredChecks.every(c => dense(c) && c.length === 2
      && typeof c[0] === 'string' && /^[A-Za-z0-9][A-Za-z0-9 _./:-]{0,159}$/.test(c[0]) && numericId(c[1]))
    || !orderedUnique(rules.requiredChecks, checkKey)) return null
  return domainDigest('rules', F3_RULE_KEYS.map(key => rules[key]))
}

// This canonical receipt is generated AFTER the frozen merge and readback.
// Callers cannot select arbitrary append-only text. Its exact bytes are bound
// in a second private commitment, with independent review before publication.
// The receipt cannot prove its own publication; no premature formal F3 PASS.
export function f3PrivateRouteModelReceiptPlan({ tuple, commitment, source, frozen, frozenPr, frozenReads, legacyDenied } = {}) {
  if (f3PrivateRouteModelCommitment(tuple) !== commitment || !hex(commitment, 64) || !Buffer.isBuffer(source)
    || source.length !== tuple.sourceByteLength || sha256(source) !== tuple.sourceSha256
    || !hex(frozen?.oid, 40) || !Number.isSafeInteger(frozenPr?.number) || frozenPr.number < 1
    || !instant(frozenPr.mergedAt) || !Array.isArray(frozenReads)) return null
  const old = frozenReads.find(p => p?.context === 'OLD')
  const fresh = frozenReads.find(p => p?.context === 'NEW')
  if (![old?.proofRef, fresh?.proofRef, legacyDenied?.proofRef].every(v => hex(v, 64))) return null
  const values = [tuple.initiativeId, tuple.profile, tuple.stage, tuple.sourceSha256, tuple.sourceByteLength, tuple.approvalRef,
    'OWNER_APPROVED', 'OWNER_APPROVED', tuple.rootCommit, tuple.frozenHeadCommit, frozen.oid, frozenPr.number, frozenPr.mergedAt,
    old.proofRef, fresh.proofRef, legacyDenied.proofRef, 'PERSISTED_AND_READ_BACK', 'CONDITIONAL_ON_PROTECTED_RECEIPT_READBACK', 'NO_GO', 'NO_GO']
  const suffix = F3_RECEIPT_PREFIX + JSON.stringify(Object.fromEntries(F3_RECEIPT_FIELDS.map((key, i) => [key, values[i]])), null, 2) + F3_RECEIPT_SUFFIX
  const bytes = Buffer.concat([source, Buffer.from(suffix)])
  if (!boundedBytes(bytes.length)) return null
  const digest = sha256(bytes)
  return { bytes, sha256: digest, byteLength: bytes.length,
    commitment: domainDigest('status-only-receipt', [commitment, tuple.receiptTemplateSha256, values, digest, bytes.length]) }
}

// Compare-and-set INTENT, not a provider mutation or a proof that a
// provider implements atomic protection. It binds exact pre-state and the
// prior durable consumption receipt. CREATE and MERGE must atomically consume
// that state; GitHub head-only merge protection alone is insufficient.
export function f3PrivateRouteModelWriteIntent({commitment, action, refs, rulesSha256, previousProofRef, targetOid, prNumber = null, receiptCommitment = null} = {}) {
  if (!hex(commitment, 64) || !F3_ACTIONS.slice(0, -1).includes(action) || !hex(rulesSha256, 64)
    || !(previousProofRef === null || hex(previousProofRef, 64)) || !hex(targetOid, 40)
    || !dense(refs) || !refs.every(r => exactKeys(r, ['name','oid']) && typeof r.name === 'string' && r.name.startsWith('refs/heads/') && hex(r.oid, 40))
    || new Set(refs.map(r => r.name)).size !== refs.length
    || (action.startsWith('MERGE_') ? !Number.isSafeInteger(prNumber) || prNumber < 1 : prNumber !== null)
    || (action.endsWith('RECEIPT') || action === 'CREATE_RECEIPT_BRANCH' ? !hex(receiptCommitment, 64) : receiptCommitment !== null)) return null
  const sortedRefs = refs.map(r => [r.name, r.oid]).sort((a,b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)
  return domainDigest('atomic-one-use-intent', [commitment, action, sortedRefs, rulesSha256, previousProofRef, targetOid, prNumber, receiptCommitment])
}

// Model only: these structures represent facts an independent authenticated
// collector would have to establish from complete, fresh provider/Git reads.
// Caller objects are NOT such a collector. In particular a synthetic intent,
// attestation or history CANNOT claim a durable atomic provider operation.
// No live CLI path invokes the model or accepts its result.
export function evaluateF3PrivateRouteModel(input) {
  try { return evaluateF3PrivateRouteModelInput(input) }
  catch { return { verdict: 'MODEL_BLOCKED', reason: 'F3_INVALID_MODEL_INPUT' } }
}

function evaluateF3PrivateRouteModelInput({ tuple, commitment, now, action, observation } = {}) {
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
  const credentialBindings = [[tuple.writerCredentialRef, tuple.writerActor, 'writer','NEW'],
    ...tuple.reviewerCredentialRefs.map((ref,i) => [ref,tuple.reviewerActors[i],'reviewer','NEW']),
    [tuple.oldReaderCredentialRef, tuple.oldReaderActor, 'reader','OLD']]
  if (!credentialBindings.some(([ref]) => ref === tuple.newReaderCredentialRef)) credentialBindings.push([tuple.newReaderCredentialRef,tuple.newReaderActor,'reader','NEW'])
  const before = (v) => instant(v) && Date.parse(v) >= Date.parse(tuple.validFrom) && Date.parse(v) <= Date.parse(now)
  // Conservative MODEL freshness cap. Actual activation must independently
  // qualify the provider's observation/atomic execution window.
  const current = (v, reference=now) => before(v) && instant(reference)
    && Date.parse(v) <= Date.parse(reference) && Date.parse(reference)-Date.parse(v) <= 5*60*1000
  if (!current(o.providerObservedAt) || !current(o.nativeRulesObservedAt)) return blocked('F3_PROVIDER_STALE')
  const scopeMatches = (p, [ref, expectedActor, role, context]) => {
    const permissions = p?.permissions
    return p && p.ref === ref && sameActor(p.actor, expectedActor) && p.organizationId === tuple.organizationId
      && p.installationId === tuple.installationId && sameList(p.repositoryScope, [tuple.repositoryId])
      && p.completeEffectiveScope === true && p.organizationControlledScope === true && p.sharedOwnerCredential === false
      && p.executionContext === context && p.actualExecutionContextVerified === true && hex(p.executionContextProofRef,64)
      && hex(p.proofRef,64) && exactKeys(permissions, ['metadata','contents','pullRequests','other'])
      && permissions.metadata === 'read' && sameList(permissions.other, [])
      && (role === 'writer' ? permissions.contents === 'write' && permissions.pullRequests === 'write' && p.branchWriteAvailable === true
        : role === 'reviewer' ? permissions.contents === 'read' && permissions.pullRequests === 'write'
          && p.reviewEligible === true && p.branchWriteAvailable === false
          : permissions.contents === 'read' && ['none','read'].includes(permissions.pullRequests) && p.branchWriteAvailable === false)
  }
  const credentialValid = binding => {
    const p = o.credentials.find(c => c?.ref === binding[0])
    return scopeMatches(p,binding) && current(p.observedAt)
  }
  if (!dense(o.credentials) || o.credentials.length !== credentialBindings.length
    || new Set(o.credentials.map(c => c?.ref)).size !== o.credentials.length
    || new Set(o.credentials.map(c => c?.proofRef)).size !== o.credentials.length
    || !credentialBindings.every(credentialValid) || o.authenticatedWriterCredentialRef !== tuple.writerCredentialRef) return blocked('F3_CREDENTIAL_SCOPE')
  // Separate native policy phase for first ref. This is hypothetical until
  // provider support without a bypass is independently demonstrated.
  const expectedRules = action === 'CREATE_ROOT' ? tuple.initialNativeRulesSha256 : tuple.publicationNativeRulesSha256
  if (f3PrivateRouteModelRulesDigest(o.nativeRules) !== expectedRules
    || f3PrivateRouteModelRulesDigest(o.initialRules) !== tuple.initialNativeRulesSha256
    || f3PrivateRouteModelRulesDigest(o.publicationRules) !== tuple.publicationNativeRulesSha256
    || o.initialRules.allowInitialCreation !== true || o.publicationRules.allowInitialCreation !== false) return blocked('F3_NATIVE_PROTECTION')
  if (!dense(o.refs) || o.refs.some(entry => !exactKeys(entry, ['name','oid']) || !hex(entry.oid, 40))
    || new Set(o.refs.map(entry => entry.name)).size !== o.refs.length) return blocked('F3_REF_INVENTORY')
  const refs = new Map(o.refs.map(entry => [entry.name, entry.oid]))
  const allowedRefs = [tuple.branch, tuple.frozenBranch, tuple.receiptBranch].map(ref => `refs/heads/${ref}`)
  if (o.refs.some(entry => !allowedRefs.includes(entry.name))) return blocked('F3_UNEXPECTED_REF')
  const [mainRef, frozenRef, receiptRef] = allowedRefs
  const main = refs.get(mainRef)
  const frozen = o.frozen
  const receipt = o.receipt
  const file = (commit, expected, length) => {
    if (!commit || !hex(commit.oid, 40) || !dense(commit.parents) || !dense(commit.entries) || commit.entries.length !== 1) return null
    const entry = commit.entries[0]
    return entry?.path === tuple.target && entry.mode === '100644' && entry.type === 'blob'
      && Buffer.isBuffer(entry.bytes) && entry.bytes.length === length && sha256(entry.bytes) === expected
      && entry.blob === gitBlobSha(entry.bytes) ? entry : null
  }
  const candidate = (commit, base, expected, length) => sameList(commit?.parents, [base]) ? file(commit, expected, length) : null
  const proof = (p, expectedActor, credentialRef, expectedAction, oid) => {
    const binding = credentialBindings.find(b=>b[0]===credentialRef)
    return p?.repositoryId === tuple.repositoryId && p.commitment === commitment
      && p.action === expectedAction && p.oid === oid && sameActor(p.actor, expectedActor) && p.credentialRef === credentialRef
      && p.authenticatedActorAndScopeAtEvent === true && binding && scopeMatches(p.scopeAtEvent,binding)
      && p.scopeAtEvent.observedAt === p.observedAt && p.scopeAtEvent.proofRef === p.credentialScopeProofRef
      && hex(p.proofRef,64) && before(p.observedAt)
  }
  const reviewerProof = (p, action, oid) => {
    const i = tuple.reviewerActors.findIndex(a => sameActor(a,p?.actor))
    return i >= 0 && proof(p, tuple.reviewerActors[i], tuple.reviewerCredentialRefs[i], action, oid)
  }
  const approvals = (records, action, oid, rules, condition) => dense(records) && records.length >= rules.requiredApprovals
    && records.length <= tuple.reviewerActors.length
    && records.every(p => reviewerProof(p,action,oid) && condition(p))
    && new Set(records.map(p => actorKey(p.actor))).size === records.length
    && new Set(records.map(p => p.proofRef)).size === records.length
  const root = o.root
  if (root?.oid !== tuple.rootCommit || !sameList(root.parents, []) || !sameList(root.entries, [])
    || !approvals(o.rootProofs,'CREATE_ROOT',tuple.rootCommit,o.initialRules,p => p.rulesSha256 === tuple.initialNativeRulesSha256)) return blocked('F3_ROOT_OR_INDEPENDENT_PROOF')
  const pr = (p, head, branch, base, merged, mergedCommit = null) => {
    if (!p || !Number.isSafeInteger(p.number) || p.number < 1 || p.repositoryId !== tuple.repositoryId
      || p.baseRepositoryId !== tuple.repositoryId || p.headRepositoryId !== tuple.repositoryId
      || p.baseRef !== tuple.branch || p.headRef !== branch || p.baseOid !== base || p.headOid !== head || p.headBaseUpToDate !== true
      || !sameActor(p.author, tuple.writerActor) || p.authorCredentialRef !== tuple.writerCredentialRef
      || p.allChecksObserved !== true || p.allReviewsObserved !== true || !dense(p.checks)
      || p.effectiveReviewDecision !== 'APPROVED' || !sameList(p.nativeMergeBlockers, [])
      || p.effectiveMergeability !== 'MERGEABLE' || !current(p.effectiveDecisionObservedAt, merged ? p.mergedAt : now)
      || p.checks.length !== o.publicationRules.requiredChecks.length
      || !p.checks.every((c,i) => c?.repositoryId === tuple.repositoryId && c.prNumber === p.number && c.headOid === head
        && sameList([c.name,c.appId],o.publicationRules.requiredChecks[i]) && c.conclusion === 'SUCCESS' && before(c.observedAt) && hex(c.proofRef,64))
      || new Set(p.checks.map(c=>c.proofRef)).size !== p.checks.length
      || !approvals(p.reviews,'APPROVE_PR',head,o.publicationRules,review => review.decision === 'APPROVED'
        && review.prNumber === p.number && review.baseRepositoryId === tuple.repositoryId && review.headRepositoryId === tuple.repositoryId
        && review.latestReviewablePushApproved === true && review.dismissed === false
        && (!merged || Date.parse(review.observedAt) <= Date.parse(p.mergedAt)))) return false
    return merged ? p.state === 'MERGED' && p.mergeOid === mergedCommit?.oid && sameActor(p.mergedBy, tuple.writerActor)
      && p.mergedByCredentialRef === tuple.writerCredentialRef && before(p.mergedAt)
      && p.checks.every(c => Date.parse(c.observedAt) <= Date.parse(p.mergedAt))
      : p.state === 'OPEN' && p.mergeOid === null
  }
  const frozenCandidate = candidate(o.frozenHead, tuple.rootCommit, tuple.sourceSha256, tuple.sourceByteLength)
    && o.frozenHead.oid === tuple.frozenHeadCommit
  const frozenFile = file(frozen, tuple.sourceSha256, tuple.sourceByteLength)
  const frozenAccepted = frozenCandidate && frozenFile && new Set([tuple.rootCommit,tuple.frozenHeadCommit,frozen.oid]).size === 3 && sameList(frozen.parents, [tuple.rootCommit, tuple.frozenHeadCommit])
    && pr(o.frozenPr, tuple.frozenHeadCommit, tuple.frozenBranch, tuple.rootCommit, true, frozen)
  const reads = (evidence, denied, commit, entry, mergedAt) => dense(evidence) && evidence.length === 2
    && new Set([...evidence.map(read => read?.proofRef),denied?.proofRef]).size === 3
    && ['OLD', 'NEW'].every((context, i) => {
      const p = evidence.find(read => read?.context === context)
      const expectedActor = i === 0 ? tuple.oldReaderActor : tuple.newReaderActor
      const credentialRef = i === 0 ? tuple.oldReaderCredentialRef : tuple.newReaderCredentialRef
      return proof(p, expectedActor, credentialRef, `READ_${context}`, commit.oid)
        && p.target === tuple.target && p.blob === entry.blob && p.sha256 === sha256(entry.bytes)
        && p.byteLength === entry.bytes.length && Date.parse(p.observedAt) >= Date.parse(mergedAt)
    }) && denied?.repositoryId === tuple.repositoryId && denied.commitment === commitment && denied.oid === commit.oid
    && sameActor(denied.actor,tuple.legacyActor) && denied.actualAuthenticatedLegacyContext === true && denied.target === tuple.target
    && denied.action === 'LEGACY_DENIED' && [403,404].includes(denied.httpStatus) && denied.accessGranted === false
    && hex(denied.proofRef,64) && before(denied.observedAt) && Date.parse(denied.observedAt) >= Date.parse(mergedAt)
  const checkFrozenRef = () => refs.get(frozenRef) === tuple.frozenHeadCommit
  const index = F3_ACTIONS.indexOf(action)
  let receiptPlan = null
  if (index >= 3) {
    if (!frozenAccepted || !checkFrozenRef() || !reads(o.frozenReads,o.frozenLegacyDenied,frozen,frozenFile,o.frozenPr.mergedAt)) return blocked('F3_FROZEN_READBACK')
    receiptPlan = f3PrivateRouteModelReceiptPlan({tuple,commitment,source:frozenFile.bytes,frozen,frozenPr:o.frozenPr,
      frozenReads:o.frozenReads,legacyDenied:o.frozenLegacyDenied})
    const approvalAfter = Math.max(...[...o.frozenReads,o.frozenLegacyDenied].map(p => Date.parse(p.observedAt)))
    const receiptFile = receiptPlan && candidate(o.receiptHead,frozen.oid,receiptPlan.sha256,receiptPlan.byteLength)
    if (!receiptFile || !receiptFile.bytes.equals(receiptPlan.bytes)
      || new Set([tuple.rootCommit,tuple.frozenHeadCommit,frozen.oid,o.receiptHead.oid]).size!==4) return blocked('F3_RECEIPT_BYTES_OR_PARENT')
    if (!approvals(o.receiptApprovals,'APPROVE_RECEIPT',o.receiptHead.oid,o.publicationRules,p => p.receiptCommitment === receiptPlan.commitment
      && p.receiptSha256 === receiptPlan.sha256 && Date.parse(p.observedAt) >= approvalAfter)) return blocked('F3_RECEIPT_INDEPENDENT_PROOF')
  }
  // Exact durable prior-event chain; validate each consumed intent from its
  // previous provider ref inventory, required rule phase, target and actual
  // PR. Future trusted adapter must obtain authenticated, non-replayable
  // provider/CAS receipts, not infer consumption from ref absence alone.
  const priorActions = F3_ACTIONS.slice(0,index)
  const priorOids = [tuple.rootCommit,tuple.frozenHeadCommit,frozen?.oid,o.receiptHead?.oid,receipt?.oid]
  const history = o.operationHistory
  const historyRefs = (i,h) => {
    if (!dense(h) || h.some(r => !exactKeys(r,['name','oid']))) return false
    const map = new Map(h.map(r=>[r.name,r.oid]))
    if (map.size !== h.length || h.some(r=>!allowedRefs.includes(r.name))) return false
    if (i===0) return map.size===0
    if (i===1) return map.size===1 && map.get(mainRef)===tuple.rootCommit
    if (i===2) return map.size===2 && map.get(mainRef)===tuple.rootCommit && map.get(frozenRef)===tuple.frozenHeadCommit
    if (i===3 || i===4) return map.size===i-1 && map.get(mainRef)===frozen?.oid && map.get(frozenRef)===tuple.frozenHeadCommit
      && (i===3 ? !map.has(receiptRef) : map.get(receiptRef)===o.receiptHead?.oid)
    return false
  }
  const intent = (i, refInventory, previousProofRef, targetOid) => f3PrivateRouteModelWriteIntent({
    commitment,action:F3_ACTIONS[i],refs:refInventory,rulesSha256:i===0?tuple.initialNativeRulesSha256:tuple.publicationNativeRulesSha256,
    previousProofRef,targetOid,prNumber:i===2?o.frozenPr?.number:i===4?o.receiptPr?.number:null,
    receiptCommitment:i>=3?receiptPlan?.commitment:null,
  })
  if (o.completeOperationHistory !== true || !dense(history) || history.length !== priorActions.length
    || new Set(history.map(p=>p?.proofRef)).size !== history.length
    || new Set(history.map(p=>p?.atomicReceiptRef)).size !== history.length
    || new Set(history.map(p=>p?.intentDigest)).size !== history.length
    || !history.every((p,i) => hex(priorOids[i],40) && proof(p,tuple.writerActor,tuple.writerCredentialRef,priorActions[i],priorOids[i])
      && p.previousProofRef === (i===0?null:history[i-1].proofRef) && historyRefs(i,p.beforeRefs)
      && hex(p.atomicReceiptRef,64) && p.atomicConsumed === true
      && p.intentDigest === intent(i,p.beforeRefs,p.previousProofRef,i===2?tuple.frozenHeadCommit:i===4?o.receiptHead?.oid:priorOids[i])
      && (i===0 ? o.rootProofs.every(a=>Date.parse(a.observedAt)<=Date.parse(p.observedAt)) :
        Date.parse(p.observedAt)>Date.parse(history[i-1].observedAt))
      && (i!==2 || before(o.frozenPr?.mergedAt) && Date.parse(p.observedAt)>=Date.parse(o.frozenPr.mergedAt)
        && Date.parse(o.frozenPr.mergedAt)>=Date.parse(history[i-1].observedAt))
      && (i!==3 || o.receiptApprovals.every(a=>Date.parse(a.observedAt)<=Date.parse(p.observedAt)))
      && (i!==4 || before(o.receiptPr?.mergedAt) && Date.parse(p.observedAt)>=Date.parse(o.receiptPr.mergedAt)
        && Date.parse(o.receiptPr.mergedAt)>=Date.parse(history[i-1].observedAt)))) return blocked('F3_OPERATION_HISTORY')
  const prAfterBranchCreation = (p,event) => p?.reviews?.every(a=>Date.parse(a.observedAt)>=Date.parse(event?.observedAt))
    && p?.checks?.every(c=>Date.parse(c.observedAt)>=Date.parse(event?.observedAt))
  if (index >= 2 && !prAfterBranchCreation(o.frozenPr,history[1])) return blocked('F3_FROZEN_PR_CHRONOLOGY')
  if (index >= 4 && !prAfterBranchCreation(o.receiptPr,history[3])) return blocked('F3_RECEIPT_PR_CHRONOLOGY')
  const allowed = () => {
    const target = index===0?tuple.rootCommit:index===1||index===2?tuple.frozenHeadCommit:o.receiptHead?.oid
    // Merge intent binds reviewed HEAD and current base via pre-state refs.
    // Consumed merge event additionally records resultant merge OID; these
    // are distinct, so history uses the reviewed head as intent target.
    const expected = intent(index,o.refs,history.at(-1)?.proofRef??null,target)
    const claim = o.atomicIntent
    return expected && claim?.intentDigest===expected && claim.mode===(action.startsWith('MERGE_')?'MERGE_IF_EXACT_BASE_AND_HEAD':'CREATE_IF_ABSENT')
      && claim.atomicScopeVerified===true && claim.unconsumed===true && hex(claim.proofRef,64) && current(claim.observedAt)
      && !history.some(p=>p.intentDigest===expected || p.atomicReceiptRef===claim.proofRef)
      && (!history.length || Date.parse(claim.observedAt)>=Date.parse(history.at(-1).observedAt))
      ? { verdict:'MODEL_QUALIFIED', action } : blocked('F3_ATOMIC_INTENT')
  }
  if (action === 'CREATE_ROOT') return refs.size === 0 ? allowed() : blocked('F3_ROOT_ALREADY_CONSUMED')
  if (action === 'CREATE_FROZEN_BRANCH') return refs.size === 1 && main === tuple.rootCommit && frozenCandidate
    ? allowed() : blocked('F3_FROZEN_CREATION_STATE')
  if (action === 'MERGE_FROZEN') return refs.size === 2 && main === tuple.rootCommit && refs.get(frozenRef) === tuple.frozenHeadCommit
    && frozenCandidate && pr(o.frozenPr, tuple.frozenHeadCommit, tuple.frozenBranch, tuple.rootCommit, false)
    ? allowed() : blocked('F3_FROZEN_MERGE_STATE')
  const receiptHead = o.receiptHead
  if (action === 'CREATE_RECEIPT_BRANCH') return refs.size===2 && main === frozen.oid && !refs.has(receiptRef)
    ? allowed() : blocked('F3_RECEIPT_CREATION_STATE')
  if (action === 'MERGE_RECEIPT') return refs.size===3 && main === frozen.oid && refs.get(receiptRef) === receiptHead.oid
    && o.receiptPr?.number !== o.frozenPr.number && pr(o.receiptPr, receiptHead.oid, tuple.receiptBranch, frozen.oid, false)
    ? allowed() : blocked('F3_RECEIPT_MERGE_STATE')
  const finalFile = file(receipt, receiptPlan.sha256, receiptPlan.byteLength)
  return refs.size===3 && main === receipt?.oid && refs.get(receiptRef) === receiptHead.oid && finalFile
    && new Set([tuple.rootCommit,tuple.frozenHeadCommit,frozen.oid,receiptHead.oid,receipt.oid]).size===5
    && finalFile.bytes.equals(receiptPlan.bytes) && sameList(receipt.parents, [frozen.oid, receiptHead.oid])
    && o.receiptPr?.number !== o.frozenPr.number && pr(o.receiptPr, receiptHead.oid, tuple.receiptBranch, frozen.oid, true, receipt)
    && reads(o.receiptReads,o.receiptLegacyDenied,receipt,finalFile,o.receiptPr.mergedAt)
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
