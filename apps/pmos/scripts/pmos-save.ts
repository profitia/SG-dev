#!/usr/bin/env tsx
// pmos-save.ts — PMOS Automated Persistence Utility (GOV-3-2 hardened)
//
// Reads from apps/pmos/.pmos/pending-artifact.json
// Inserts ConversationArtifact into PMOS DB
// Writes .md and .json lineage artifacts to apps/pmos/.pmos/conversations/
//
// GOVERNANCE: Hard validates PMOS-owned execution metadata before any DB write.
//             Foreign planning metadata is preserved as opaque compatibility payload.
//
// Usage:
//   npx tsx scripts/pmos-save.ts
//   npm run pmos:save
//
// The pending-artifact.json file must be placed at:
//   apps/pmos/.pmos/pending-artifact.json
// before running this script. It is cleared after successful save.

import {
  PrismaClient,
  Prisma,
  ConversationType as PrismaConversationType,
  ImportanceLevel as PrismaImportanceLevel,
  ArtifactKind as PrismaArtifactKind,
  ArtifactNature as PrismaArtifactNature,
  ArtifactStatus as PrismaArtifactStatus,
} from '@prisma/client'
import fs from 'fs'
import path from 'path'
import { pathToFileURL } from 'url'

// ── Governance import (canonical single source of truth) ─────────────────────
import {
  ArtifactKind,
  ArtifactNature,
  ArtifactStatus,
  CANONICAL_SCOPE_CLASSIFICATIONS,
  type CloseoutEvidence,
  ConversationType,
  type FlightRecordV1,
  type GptHandoffArtifactV1,
  type PendingArtifact,
  ExecutionTrailEventSeverity,
  ExecutionTrailEventStatus,
  ExecutionTrailEventType,
  ExecutionTrailStatus,
  FactPreservationStatus,
  validatePendingArtifact,
  createObjectIntegrityMetadata,
  createArtifactLock,
  verifyArtifactLock,
  verifyObjectIntegrity,
  hashObject,
  CloseoutState,
  verifyTextIntegrity,
  type ArtifactLockMetadata,
  type IntegrityMetadata,
  validateGptHandoffArtifact,
} from '../../../packages/governance/src'

import { validateConversationArtifactSet } from '../src/lib/pmos/archive-completeness'
import {
  appendExecutionTrailEvent,
  getExecutionTrailPaths,
  readExecutionTrailEvents,
  validateExecutionTrail,
} from '../src/lib/pmos/execution-trail'
import {
  buildRuntimeAuthorityIntegrity,
  readRuntimeAuthoritySnapshot,
  renderRuntimeAuthorityMarkdown,
} from '../src/lib/pmos/runtime-authority'
import { createCanonicalFlightRecordPayload } from '../src/lib/pmos/flight-record-snapshot'
import { assertDatabaseUrl } from '../src/lib/pmos/operator-preflight'
import { assertPmosCloseoutIdentity, assertDatabaseIdentity, assertTaskConversationBinding } from '../src/lib/pmos/execution-registration'
import {
  atomicCopyFile,
  atomicWriteFileSet,
  atomicWriteJsonFile,
  quarantineTextArtifact,
  readJsonFileSafe,
} from '../src/lib/pmos/atomic-io'
import { materializePendingArtifactFromBootstrap } from '../src/lib/pmos/completion-authority'
import {
  isSuccessfulPhrPublicationStatus,
  publishPhrPublicationOnCompletedCloseout,
  readSuccessfulPhrPublicationStatusFromSidecar,
  type PhrPublicationResult,
} from '../src/lib/pmos/phr-publication'
import { repairRuntimeContextArtifacts } from '../src/lib/pmos/runtime-context-write'
import {
  CANONICAL_PMOS_PROJECT_NAMES,
  CANONICAL_PMOS_WORKSPACE_NAMES,
  getConfiguredPmosWorkspaceName,
  normalizePmosProjectName,
  normalizePmosWorkspaceName,
  requireCanonicalMemorosProjectId,
  requirePmosProjectProfile,
  resolvePmosProjectProfile,
  runMemorosPublicationIfEnabled,
  type PmosProjectProfile,
  SRM_PMOS_PROJECT_NAME,
} from '../src/lib/pmos/project-profile'

import { isDeepStrictEqual } from 'node:util'
import { acquirePmosLock } from '../src/lib/pmos/advisory-lock'
import { resumePublishedCloseout, sameRecoverySource, type RecoveryOperations, type PublishedProof } from '../src/lib/pmos/published-closeout-recovery'
import { writePhrPublicationSidecar } from '../src/lib/pmos/phr-publication'

const prisma = new PrismaClient()
const SG_DEV_ROOT = path.resolve(__dirname, '../../..')

const PMOS_DIR = path.resolve(__dirname, '../.pmos')
const PENDING_FILE = path.join(PMOS_DIR, 'pending-artifact.json')
const CONVERSATIONS_DIR = path.join(PMOS_DIR, 'conversations')
const RECOVERY_DIR = path.join(PMOS_DIR, 'recovery')
const PENDING_BACKUP_DIR = path.join(RECOVERY_DIR, 'pending-artifacts')
const FAILED_ARTIFACTS_DIR = path.join(RECOVERY_DIR, 'failed-artifacts')
const QUARANTINE_DIR = path.join(RECOVERY_DIR, 'quarantine')
const CLOSEOUTS_DIR = path.join(RECOVERY_DIR, 'closeouts')
const OPERATIONS_DIR = path.join(RECOVERY_DIR, 'operations')
const RUNTIME_RECOVERY_DIR = path.join(RECOVERY_DIR, 'runtime')
const ACTIVE_CLOSEOUT_FILE = path.join(RECOVERY_DIR, 'active-closeout.json')
const PHR_PUBLICATIONS_DIR = path.join(RECOVERY_DIR, 'phr-publications')
const RUNTIME_CONTEXT_FILE = path.resolve(__dirname, '../.context/runtime-context.md')
const RUNTIME_CONTEXT_INTEGRITY_FILE = path.resolve(__dirname, '../.context/runtime-context.integrity.json')
const MEMOROS_IMPORT_ROUTE = '/api/import/pmos-artifact'

const CANONICAL_PROJECT_NAMES = CANONICAL_PMOS_PROJECT_NAMES

const CANONICAL_WORKSPACE_NAMES = CANONICAL_PMOS_WORKSPACE_NAMES

const CANONICAL_CONVERSATION_TYPE_NAMES: ReadonlySet<string> = new Set(
  Object.values(ConversationType),
)

// ── Advisory File Lock ────────────────────────────────────────────────────────
// Prevents concurrent pmos-save invocations from racing on the same artifact.
// This is a simple filesystem advisory lock — not a distributed/Redis lock.
// Save and recovery reclaim only a lock whose local owner process has exited.
const ADVISORY_LOCK_FILE = path.join(PMOS_DIR, '.pmos-save.lock')

type ParsedArgs = {
  bootstrapInputPath: string | null
  usedLegacyInputFlag: boolean
  refreshHandoffTaskId: string | null
  recoveryTaskId: string | null
  recoveryStateRoot: string | null
  publicationCommit: string | null
  publicationBundle: string | null
}

type PersistedConversationArtifactForPublication = {
  id: string
  conversationId: string
  timestamp: Date
  project: string
  taskId: string | null
  scope: string | null
  etap: string | null
  subetap: string | null
  summary: string
  conversationType: PrismaConversationType | null
  importanceLevel: PrismaImportanceLevel | null
  filesPath: string | null
  flightRecordJson: Prisma.JsonValue | null
}

type PmosConversationArtifactPublicationRecord = {
  id: string
  conversationId: string
  timestamp: string
  project: string | null
  taskId: string | null
  etap: string | null
  subetap: string | null
  scope: string | null
  summary: string | null
  conversationType: string | null
  importanceLevel: string | null
  filesPath: string | null
  flightRecordJson: Record<string, unknown>
}

type MemorosPublicationTargetSnapshot = {
  baseUrl: string
  endpoint: string
  projectId: string | null
}

type MemorosPublicationConfig = {
  endpoint: string
  projectId: string
}

type MemorosPublicationAck = {
  threadId: string
  sourceRecordId: string | null
  title: string
  projectId: string
  contractVersion: string
  sourceTable: string
  sourceRecordExternalId: string
  alreadyImported: boolean
  knowledgeProcessingId: string | null
  knowledgeProcessingStatus: 'pending' | 'running' | 'knowledge_ready' | 'failed' | null
  consumerReadinessStatus: 'pending' | 'ready' | 'failed' | null
}

type MemorosConsumerReadiness = {
  consumer: 'MEMOROS'
  status: 'pending' | 'ready' | 'failed'
  knowledgeProcessingId: string | null
  currentStage: string | null
  threadId: string | null
  sourceRecordId: string | null
  projectId: string | null
  metrics: Record<string, unknown> | null
  retrievalProbe: Record<string, unknown> | null
  acknowledgedAt: string | null
  error: { code: string | null; message: string | null } | null
}

type MemorosPublicationPayloadV1 = {
  targetSystem: 'MEMOROS'
  endpoint: string
  projectId: string | null
  attemptedAt: string
  publishedAt: string | null
  sourceConversationArtifactId: string
  sourceConversationId: string
  sourceHandoffArtifactId: string | null
  ack: MemorosPublicationAck | null
  consumerReadiness: MemorosConsumerReadiness | null
  error: string | null
}

type MemorosPublicationArtifactV1 = {
  id: string
  artifactKind: ArtifactKind
  artifactNature: ArtifactNature
  version: string
  status: ArtifactStatus
  taskId: string
  conversationId: string
  createdAt: string
  sourceRefs: Array<{
    sourceArtifactKind: ArtifactKind
    sourceArtifactRef: string
  }>
  payload: MemorosPublicationPayloadV1
}

type HandoffFinalizationContext = {
  publicationArtifact: MemorosPublicationArtifactV1 | null
  publicationAck: MemorosPublicationAck | null
  pendingArtifactSlotFinal: 'CLEAR' | 'OCCUPIED' | 'INVALID' | 'UNKNOWN'
  memorosMode: 'required' | 'disabled'
  memorosAuditStatus: 'MEMOROS_REQUIRED' | 'MEMOROS_DISABLED_BY_PROJECT_PROFILE'
  phrPublicationStatus: PhrPublicationResult['status'] | 'NOT_ATTEMPTED'
  phrRequiredForCompletion?: boolean
  phrPublicationPostcondition?: 'SATISFIED_ON_PUBLISHER_SUCCESS'
}

type ArtifactProjectProfileMetadata = Record<string, unknown> & {
  project: string
  workspace?: string
}

type ArtifactProjectProfileSource = {
  metadata: ArtifactProjectProfileMetadata
}

// ── Filename Helpers ──────────────────────────────────────────────────────────

function formatTimestampForFilename(date: Date): string {
  // Always use Polish local time (Europe/Warsaw = CET UTC+1 / CEST UTC+2)
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Warsaw',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date)
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00'
  return `${get('year')}-${get('month')}-${get('day')}-${get('hour')}:${get('minute')}`
}

function buildArtifactBaseName(artifact: PendingArtifact): string {
  const date = new Date(artifact.metadata.timestamp)
  const prefix = formatTimestampForFilename(date)
  const slug = artifact.metadata.taskId
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return `${prefix}_${slug}`
}

function parseArgs(): ParsedArgs {
  const args = process.argv.slice(2)
  let bootstrapInputPath: string | null = null
  let usedLegacyInputFlag = false
  let refreshHandoffTaskId: string | null = null

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index]
    if (arg === '--bootstrap-input') {
      bootstrapInputPath = args[index + 1] ?? null
      index += 1
      continue
    }
    if (arg === '--input') {
      bootstrapInputPath = args[index + 1] ?? null
      usedLegacyInputFlag = true
      index += 1
      continue
    }
    if (arg === '--refresh-handoff-task-id') {
      refreshHandoffTaskId = args[index + 1] ?? null
      index += 1
    }
  }

  const value = (flag: string) => { const index = args.indexOf(flag); return index < 0 ? null : args[index + 1] ?? null }
  const recoveryTaskId = value('--recover-published-task-id')
  const recoveryStateRoot = value('--state-root')
  if (recoveryTaskId && (bootstrapInputPath || refreshHandoffTaskId)) throw new Error('Published recovery cannot be combined with another PMOS save mode.')
  if (recoveryStateRoot && !recoveryTaskId) throw new Error('--state-root is restricted to published recovery.')
  return { bootstrapInputPath, usedLegacyInputFlag, refreshHandoffTaskId, recoveryTaskId, recoveryStateRoot, publicationCommit: value('--publication-commit'), publicationBundle: value('--publication-bundle') }
}

function ensurePendingArtifactReady(params: ParsedArgs): void {
  if (params.refreshHandoffTaskId) {
    return
  }

  if (fs.existsSync(PENDING_FILE)) {
    if (params.bootstrapInputPath) {
      console.warn('[pmos-save] WARNING: Ignoring bootstrap input because pending-artifact.json already exists.')
    }
    return
  }

  if (!params.bootstrapInputPath) {
    console.error(`[pmos-save] ERROR: No pending artifact found at ${PENDING_FILE}`)
    console.error('[pmos-save] Provide apps/pmos/.pmos/pending-artifact.json or rerun with --bootstrap-input <path-to-bootstrap-json>.')
    process.exit(1)
  }

  if (params.usedLegacyInputFlag) {
    console.warn('[pmos-save] WARNING: --input is a legacy transitional alias. Prefer --bootstrap-input.')
  }

  try {
    const artifact = materializePendingArtifactFromBootstrap({
      bootstrapInputPath: params.bootstrapInputPath,
      pendingFilePath: PENDING_FILE,
    })
    console.log(`[pmos-save] Preflight created pending-artifact.json for ${artifact.metadata.taskId}`)
  } catch (error) {
    console.error(`[pmos-save] ERROR: ${(error as Error).message}`)
    process.exit(1)
  }
}

function normalizeWhitespace(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

function normalizeOptionalString(value: string | undefined): string | undefined {
  if (typeof value !== 'string') return value
  const normalized = normalizeWhitespace(value)
  return normalized.length > 0 ? normalized : undefined
}

function appendFactPreservationNote(evidence: CloseoutEvidence, note: string): void {
  if (!evidence.factPreservationNotes.includes(note)) {
    evidence.factPreservationNotes.push(note)
  }
}

function getArtifactWorkspaceName(metadata: Record<string, unknown>): string | undefined {
  if (typeof metadata.workspace === 'string' && metadata.workspace.trim().length > 0) {
    return metadata.workspace
  }

  return getConfiguredPmosWorkspaceName()
}

function resolveArtifactProjectProfile(artifactLike: ArtifactProjectProfileSource): PmosProjectProfile {
  return resolvePmosProjectProfile({
    projectName: artifactLike.metadata.project,
    workspaceName: getArtifactWorkspaceName(artifactLike.metadata),
    memorosMode: process.env.PMOS_MEMOROS_MODE,
  })
}

function buildDefaultHandoffFinalizationContext(artifact: FlightRecordV1): HandoffFinalizationContext {
  const profile = resolveArtifactProjectProfile(artifact)

  return {
    publicationArtifact: null,
    publicationAck: null,
    pendingArtifactSlotFinal: fs.existsSync(PENDING_FILE) ? 'OCCUPIED' : 'CLEAR',
    memorosMode: profile.memorosMode,
    memorosAuditStatus: profile.memorosAuditStatus,
    phrPublicationStatus: 'NOT_ATTEMPTED',
    phrRequiredForCompletion: profile.phrRequiredForCloseout,
  }
}

function readLegacyPlanningContext(metadata: Record<string, unknown>): { etap?: string; subetap?: string } {
  const compatibility = typeof metadata.compatibility === 'object' && metadata.compatibility !== null
    ? metadata.compatibility as Record<string, unknown>
    : null
  const legacyPlanningContext = compatibility && typeof compatibility.legacyPlanningContext === 'object' && compatibility.legacyPlanningContext !== null
    ? compatibility.legacyPlanningContext as Record<string, unknown>
    : null

  const etap = typeof legacyPlanningContext?.etap === 'string'
    ? legacyPlanningContext.etap
    : typeof metadata.etap === 'string'
      ? metadata.etap
      : undefined

  const subetap = typeof legacyPlanningContext?.subetap === 'string'
    ? legacyPlanningContext.subetap
    : typeof metadata.subetap === 'string'
      ? metadata.subetap
      : undefined

  return { etap, subetap }
}

function normalizeLegacyPlanningCompatibility(metadata: Record<string, unknown>): Record<string, unknown> | undefined {
  const legacyPlanningContext = readLegacyPlanningContext(metadata)
  const etap = normalizeOptionalString(legacyPlanningContext.etap)
  const subetap = normalizeOptionalString(legacyPlanningContext.subetap)

  if (!etap && !subetap) {
    return undefined
  }

  return {
    legacyPlanningContext: {
      ...(etap ? { etap } : {}),
      ...(subetap ? { subetap } : {}),
    },
  }
}

function normalizeStringList(values: string[]): string[] {
  return values
    .map((value) => normalizeWhitespace(value))
    .filter((value) => value.length > 0)
}

function getMemorosPublicationTargetSnapshot(profile = resolvePmosProjectProfile({
  projectName: normalizePmosProjectName(process.env.PMOS_PROJECT_NAME ?? 'SpendGuru 2.0'),
  workspaceName: getConfiguredPmosWorkspaceName(),
  memorosMode: process.env.PMOS_MEMOROS_MODE,
})): MemorosPublicationTargetSnapshot {
  const configuredBaseUrl = normalizeOptionalString(process.env.MEMOROS_API_BASE_URL)
  const baseUrl = configuredBaseUrl ? configuredBaseUrl.replace(/\/+$/, '') : ''

  return {
    baseUrl,
    endpoint: baseUrl ? `${baseUrl}${MEMOROS_IMPORT_ROUTE}` : '',
    projectId: profile.memorosEnabled ? requireCanonicalMemorosProjectId(profile) : null,
  }
}

function getMemorosPublicationConfigOrThrow(): MemorosPublicationConfig {
  const profile = resolvePmosProjectProfile({
    projectName: normalizePmosProjectName(process.env.PMOS_PROJECT_NAME ?? 'SpendGuru 2.0'),
    workspaceName: getConfiguredPmosWorkspaceName(),
    memorosMode: process.env.PMOS_MEMOROS_MODE,
  })

  if (!profile.memorosEnabled) {
    throw new Error('MEMOROS publication is disabled by project profile.')
  }

  const snapshot = getMemorosPublicationTargetSnapshot(profile)

  if (!snapshot.baseUrl) {
    throw new Error('MEMOROS_API_BASE_URL is not configured. Publication aborted.')
  }
  if (!snapshot.projectId) {
    throw new Error(`Canonical MEMOROS project id is unavailable for ${profile.projectKey}. Publication aborted.`)
  }

  return {
    endpoint: snapshot.endpoint,
    projectId: snapshot.projectId,
  }
}

function buildPmosConversationArtifactPublicationRecord(
  record: PersistedConversationArtifactForPublication,
): PmosConversationArtifactPublicationRecord {
  if (!record.flightRecordJson || typeof record.flightRecordJson !== 'object' || Array.isArray(record.flightRecordJson)) {
    throw new Error(`ConversationArtifact ${record.id} is missing a valid flightRecordJson payload for MEMOROS publication.`)
  }

  return {
    id: record.id,
    conversationId: record.conversationId,
    timestamp: record.timestamp.toISOString(),
    project: record.project,
    taskId: record.taskId,
    etap: record.etap,
    subetap: record.subetap,
    scope: record.scope,
    summary: record.summary,
    conversationType: record.conversationType,
    importanceLevel: record.importanceLevel,
    filesPath: record.filesPath,
    flightRecordJson: record.flightRecordJson as Record<string, unknown>,
  }
}

function normalizeProjectName(project: string): string {
  return normalizePmosProjectName(project)
}

function normalizeWorkspaceName(workspace: string): string {
  return normalizePmosWorkspaceName(workspace)
}

function normalizeScopeValue(scope: string): string {
  const normalized = normalizeWhitespace(scope).toLowerCase()

  if (normalized === 'impl') return 'implementation'
  if (normalized === 'gov') return 'governance'
  if (normalized === 'arch') return 'architecture'
  if (normalized === 'doc' || normalized === 'docs') return 'documentation'

  return normalized
}

function normalizeConversationTypeValue(conversationType: string | undefined): string | undefined {
  if (typeof conversationType !== 'string') return conversationType

  const normalized = normalizeWhitespace(conversationType).toLowerCase()

  if (normalized === 'impl') return ConversationType.IMPLEMENTATION
  if (normalized === 'arch') return ConversationType.ARCHITECTURE
  if (normalized === 'debug') return ConversationType.DEBUGGING
  if (normalized === 'runtime analysis' || normalized === 'runtime-analysis') return ConversationType.RUNTIME_ANALYSIS
  if (normalized === 'orchestrator') return ConversationType.ORCHESTRATION
  if (normalized === 'ui') return ConversationType.UX
  if (normalized === 'gov') return ConversationType.GOVERNANCE
  if (normalized === 'infra') return ConversationType.INFRASTRUCTURE

  return normalized.length > 0 ? normalized : undefined
}

function validateCanonicalizedMetadata(artifact: PendingArtifact): string[] {
  const errors: string[] = []
  const rawMetadata = artifact.metadata as Record<string, unknown>
  const workspace = typeof rawMetadata.workspace === 'string' ? rawMetadata.workspace : undefined
  const legacyPlanningContext = readLegacyPlanningContext(rawMetadata)

  if (!CANONICAL_PROJECT_NAMES.has(artifact.metadata.project)) {
    errors.push(`metadata.project normalization failed: "${artifact.metadata.project}" is not canonical — valid: ${[...CANONICAL_PROJECT_NAMES].join(', ')}`)
  }

  if (workspace !== undefined && !CANONICAL_WORKSPACE_NAMES.has(workspace)) {
    errors.push(`metadata.workspace normalization failed: "${workspace}" is not canonical — valid: ${[...CANONICAL_WORKSPACE_NAMES].join(', ')}`)
  }

  if (!CANONICAL_SCOPE_CLASSIFICATIONS.has(artifact.metadata.scope)) {
    errors.push(`metadata.scope normalization failed: "${artifact.metadata.scope}" is not canonical — valid: ${[...CANONICAL_SCOPE_CLASSIFICATIONS].join(', ')}`)
  }

  if (
    artifact.metadata.conversationType !== undefined
    && !CANONICAL_CONVERSATION_TYPE_NAMES.has(artifact.metadata.conversationType)
  ) {
    errors.push(`metadata.conversationType normalization failed: "${artifact.metadata.conversationType}" is not canonical — valid: ${[...CANONICAL_CONVERSATION_TYPE_NAMES].join(', ')}`)
  }

  return errors
}

export function normalizePendingArtifact(artifact: PendingArtifact): PendingArtifact {
  const rawMetadata = artifact.metadata as Record<string, unknown>
  const rawWorkspace = getArtifactWorkspaceName(rawMetadata)
  const compatibility = normalizeLegacyPlanningCompatibility(rawMetadata)
  const { etap: _legacyEtap, subetap: _legacySubetap, compatibility: _legacyCompatibility, ...metadataWithoutLegacyPlanning } = artifact.metadata as FlightRecordV1['metadata'] & Record<string, unknown>
  const legacyRuntimeRefreshStatus = artifact.completionEvidence.runtimeContextRefreshStatus
    ?? artifact.completionEvidence.vectorRebuildStatus
    ?? 'NOT_STARTED'
  const { vectorRebuildStatus: _legacyVectorRebuildStatus, ...completionEvidenceWithoutVector } = artifact.completionEvidence
  const conversationType = normalizeConversationTypeValue(artifact.metadata.conversationType)
  const importanceLevel = normalizeOptionalString(artifact.metadata.importanceLevel)

  return {
    ...artifact,
    metadata: {
      ...metadataWithoutLegacyPlanning,
      conversationId: normalizeWhitespace(artifact.metadata.conversationId),
      ...(artifact.metadata.hostConversationId !== undefined
        ? { hostConversationId: normalizeWhitespace(artifact.metadata.hostConversationId) } : {}),
      project: normalizeProjectName(artifact.metadata.project),
      taskId: normalizeWhitespace(artifact.metadata.taskId),
      scope: normalizeScopeValue(artifact.metadata.scope),
      timestamp: normalizeWhitespace(artifact.metadata.timestamp),
      ...(conversationType !== undefined ? { conversationType } : {}),
      ...(importanceLevel !== undefined ? { importanceLevel } : {}),
      ...(compatibility ? { compatibility } : {}),
      ...(rawWorkspace ? { workspace: normalizeWorkspaceName(rawWorkspace) } : {}),
    },
    task: {
      ...artifact.task,
      originalTaskRequest: artifact.task.originalTaskRequest.trim(),
    },
    analysis: {
      ...artifact.analysis,
      executionSummary: artifact.analysis.executionSummary.trim(),
      reasoningSummary: artifact.analysis.reasoningSummary.trim(),
    },
    findings: {
      findings: normalizeStringList(artifact.findings.findings),
      blockers: normalizeStringList(artifact.findings.blockers),
      residualRisks: normalizeStringList(artifact.findings.residualRisks),
    },
    decisions: {
      decisions: normalizeStringList(artifact.decisions.decisions),
    },
    actions: {
      recommendations: normalizeStringList(artifact.actions.recommendations),
      validationsExecuted: normalizeStringList(artifact.actions.validationsExecuted),
      validationsNotExecuted: normalizeStringList(artifact.actions.validationsNotExecuted),
      artifactsCreated: normalizeStringList(artifact.actions.artifactsCreated),
      artifactsModified: normalizeStringList(artifact.actions.artifactsModified),
    },
    result: {
      ...artifact.result,
    },
    completionEvidence: {
      ...completionEvidenceWithoutVector,
      runtimeContextRefreshStatus: legacyRuntimeRefreshStatus,
    },
    ...(artifact.contextLinks ? { contextLinks: { ...artifact.contextLinks } } : {}),
  }
}

let releaseOwnedPmosLock: (() => void) | null = null
function acquireAdvisoryLock(conversationId: string): void {
  releaseOwnedPmosLock = acquirePmosLock(ADVISORY_LOCK_FILE, conversationId)
}
function releaseAdvisoryLock(): void {
  releaseOwnedPmosLock?.()
  releaseOwnedPmosLock = null
}

let artifact: PendingArtifact | null = null
let baseName = 'unknown-artifact'
let closeoutEvidencePath: string | null = null
let evidence: CloseoutEvidence | null = null
let pendingBackupPath: string | null = null
let persistedDbRecordId: string | null = null
let persistedConversationArtifactForPublication: PersistedConversationArtifactForPublication | null = null
let persistedHandoffArtifactForPublication: GptHandoffArtifactV1 | null = null


function ensureDir(dir: string): void {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
}

function relativize(filePath: string): string {
  return path.relative(SG_DEV_ROOT, filePath)
}

function buildRecoverySuffix(): string {
  return new Date().toISOString().replace(/[:.]/g, '-').replace('T', '__')
}

function appendState(evidence: CloseoutEvidence, state: CloseoutState): void {
  if (!evidence.stateHistory) evidence.stateHistory = []
  if (evidence.stateHistory[evidence.stateHistory.length - 1] !== state) {
    evidence.stateHistory.push(state)
  }
  evidence.closeoutState = state
}

function createInitialEvidence(backupPath: string): CloseoutEvidence {
  const now = new Date().toISOString()
  return {
    closeoutState: CloseoutState.INITIATED,
    closeoutStartedAt: now,
    closeoutCompletedAt: null,
    pmosSaveStatus: 'NOT_STARTED',
    pmosSaveStartedAt: null,
    pmosSaveCompletedAt: null,
    pmosSaveError: null,
    pmosSaveArtifactPaths: [],
    pmosSaveDbRecordId: null,
    pmosSaveConversationMdPath: null,
    pmosSaveConversationJsonPath: null,
    pmosSaveIntegrityPath: null,
    pmosSaveLockPath: null,
    runtimeContextRefreshStatus: 'NOT_STARTED',
    runtimeContextRefreshStartedAt: null,
    runtimeContextRefreshCompletedAt: null,
    runtimeContextRefreshError: null,
    handoffPublicationStatus: 'NOT_STARTED',
    handoffPublicationStartedAt: null,
    handoffPublicationCompletedAt: null,
    handoffPublicationError: null,
    runtimeContextPath: null,
    runtimeContextIntegrityPath: null,
    runtimeContextIntegrityStatus: 'UNKNOWN',
    runtimeContextVerificationSource: null,
    archiveCompletenessStatus: 'UNKNOWN',
    archiveCompletenessErrors: [],
    executionTrailPath: null,
    executionTrailMarkdownPath: null,
    executionTrailStatus: ExecutionTrailStatus.MISSING,
    factPreservationStatus: FactPreservationStatus.MISSING,
    factPreservationNotes: [],
    pendingArtifactBackupPath: relativize(backupPath),
    recoveryRequired: false,
    recoveryReason: null,
    manualRecoveryInstructions: [
      'Do not call task_complete until closeoutState = CLOSEOUT_COMPLETE.',
      'If PMOS save fails or is partial, inspect the recovery sidecar and restore from pending-artifact backup or quarantine copy.',
      'If runtime-context finalization fails after PMOS save, rerun cd apps/pmos && npm run pmos:context and treat the task as INCOMPLETE until verification passes.',
      'If handoff publication fails after runtime verification, treat the task as INCOMPLETE until the HANDOFF artifact is persisted and read back successfully.',
    ],
    stateHistory: [CloseoutState.INITIATED],
  }
}

function writeJson(filePath: string, data: unknown): void {
  ensureDir(path.dirname(filePath))
  atomicWriteJsonFile(filePath, data, {
    label: `json:${path.basename(filePath)}`,
    journalPath: path.join(OPERATIONS_DIR, `${path.basename(filePath)}.json-write.json`),
  })
}

function syncPendingArtifactSnapshot(artifact: FlightRecordV1): void {
  if (!fs.existsSync(PENDING_FILE)) {
    return
  }

  writeJson(PENDING_FILE, artifact)
}

function hasCompletedExecutionTrail(baseName: string): boolean {
  try {
    const events = readExecutionTrailEvents(baseName)
    return events.some((event) => event.eventType === ExecutionTrailEventType.TASK_COMPLETED && event.status === ExecutionTrailEventStatus.SUCCEEDED)
  } catch {
    return false
  }
}

function hasMatchingPendingArtifactBackup(baseName: string, artifact: PendingArtifact): boolean {
  if (!fs.existsSync(PENDING_BACKUP_DIR)) return false

  const entryPrefix = `${baseName}__backup_`
  const entries = fs.readdirSync(PENDING_BACKUP_DIR, { withFileTypes: true })
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.startsWith(entryPrefix) || !entry.name.endsWith('.json')) {
      continue
    }

    const candidate = readJsonFileSafe<PendingArtifact>(path.join(PENDING_BACKUP_DIR, entry.name))
    if (!candidate.value) continue

    const normalizedCandidate = normalizePendingArtifact(candidate.value)
    if (hashObject(normalizedCandidate) === hashObject(artifact)) {
      return true
    }
  }

  return false
}

function hasSynchronizedCompletedCloseout(baseName: string): boolean {
  const closeoutPath = path.join(CLOSEOUTS_DIR, `${baseName}.closeout.json`)
  const conversationJsonPath = path.join(CONVERSATIONS_DIR, `${baseName}.json`)

  const closeout = readJsonFileSafe<CloseoutEvidence>(closeoutPath)
  const conversationArtifact = readJsonFileSafe<FlightRecordV1>(conversationJsonPath)

  if (!closeout.value || !conversationArtifact.value) {
    return false
  }

  const expectedCompletionEvidence = projectFlightRecordCompletionEvidence(closeout.value)
  const actualCompletionEvidence = conversationArtifact.value.completionEvidence

  return collectJsonDiffs(expectedCompletionEvidence, actualCompletionEvidence, 'completionEvidence').length === 0
}

function copyToRecoveryTarget(sourcePath: string, targetDir: string, fileName: string): string | null {
  if (!fs.existsSync(sourcePath)) return null
  ensureDir(targetDir)
  const targetPath = path.join(targetDir, fileName)
  atomicCopyFile(sourcePath, targetPath, {
    label: `recovery-copy:${fileName}`,
    journalPath: path.join(OPERATIONS_DIR, `${fileName}.copy.json`),
  })
  return targetPath
}

function writeConversationArtifactFiles(params: {
  artifact: FlightRecordV1
  baseName: string
  mdPath: string
  jsonPath: string
  integrityPath: string
  lockPath: string
  recoveryDir: string
  operationsDirectory?: string
  handoff?: GptHandoffArtifactV1 | null
  traceability: {
    executionTrailPath?: string | null
    executionTrailMarkdownPath?: string | null
    closeoutEvidencePath?: string | null
    pendingArtifactBackupPath?: string | null
  }
}): void {
  const { artifact, baseName, mdPath, jsonPath, integrityPath, lockPath, recoveryDir, handoff, traceability } = params
  const nextMarkdown = `${buildMarkdown(artifact, traceability, handoff ?? null)}\n`
  const currentMarkdown = fs.existsSync(mdPath) ? fs.readFileSync(mdPath, 'utf-8') : null
  const currentJson = fs.existsSync(jsonPath) ? fs.readFileSync(jsonPath, 'utf-8') : null
  const currentIntegrity = readJsonFileSafe<IntegrityMetadata>(integrityPath)
  const currentLock = readJsonFileSafe<ArtifactLockMetadata>(lockPath)
  const markdownMatches = currentMarkdown === nextMarkdown
  const jsonMatches = currentJson ? hashObject(JSON.parse(currentJson)) === hashObject(artifact) : false
  const integrityMatches = currentIntegrity.value ? verifyObjectIntegrity(artifact, currentIntegrity.value).valid : false
  const lockMatches = currentLock.value ? verifyArtifactLock(artifact, currentLock.value).valid : false

  if (markdownMatches && jsonMatches && integrityMatches && lockMatches) {
    return
  }

  if (currentIntegrity.error) quarantineTextArtifact(integrityPath, recoveryDir, `${baseName}-corrupt-integrity`)
  if (currentLock.error) quarantineTextArtifact(lockPath, recoveryDir, `${baseName}-corrupt-lock`)

  atomicWriteFileSet([
    { filePath: mdPath, content: nextMarkdown },
    { filePath: jsonPath, content: `${JSON.stringify(artifact, null, 2)}\n` },
    {
      filePath: integrityPath,
      content: `${JSON.stringify(createObjectIntegrityMetadata(artifact, {
        generatedBy: 'pmos-save.ts',
        sourceRuntime: 'PMOS',
        sourceProjection: `conversation-artifact:${artifact.metadata.conversationId}`,
      }), null, 2)}\n`,
    },
    { filePath: lockPath, content: `${JSON.stringify(createArtifactLock(artifact), null, 2)}\n` },
  ], {
    label: `conversation-artifact:${artifact.metadata.conversationId}`,
    journalPath: path.join(params.operationsDirectory ?? OPERATIONS_DIR, `${baseName}.conversation-write.json`),
  })
}

function pushMarkdownListSection(lines: string[], title: string, items: string[], emptyLabel: string): void {
  lines.push(title)
  lines.push('')
  if (items.length > 0) {
    items.forEach((item) => lines.push(`- ${item}`))
  } else {
    lines.push(emptyLabel)
  }
  lines.push('')
}

function buildMarkdown(
  artifact: FlightRecordV1,
  traceability?: {
    executionTrailPath?: string | null
    executionTrailMarkdownPath?: string | null
    closeoutEvidencePath?: string | null
    pendingArtifactBackupPath?: string | null
  },
  handoff?: GptHandoffArtifactV1 | null,
): string {
  const lines: string[] = []
  const legacyPlanningContext = readLegacyPlanningContext(artifact.metadata as Record<string, unknown>)

  lines.push(`# PMOS Flight Record — ${artifact.metadata.taskId}`)
  lines.push('')
  lines.push(`> **Conversation ID:** ${artifact.metadata.conversationId}`)
  lines.push(`> **Timestamp:** ${artifact.metadata.timestamp}`)
  lines.push(`> **Project:** ${artifact.metadata.project}`)
  if (legacyPlanningContext.etap) lines.push(`> **Legacy ETAP (compatibility):** ${legacyPlanningContext.etap}`)
  lines.push(`> **Scope:** ${artifact.metadata.scope}`)
  if (legacyPlanningContext.subetap) lines.push(`> **Legacy Node (compatibility):** ${legacyPlanningContext.subetap}`)
  if (artifact.metadata.conversationType) lines.push(`> **Type:** ${artifact.metadata.conversationType}`)
  if (artifact.metadata.importanceLevel) lines.push(`> **Importance:** ${artifact.metadata.importanceLevel}`)
  lines.push('')
  lines.push('---')
  lines.push('')

  lines.push('## Task')
  lines.push('')
  lines.push(artifact.task.originalTaskRequest)
  lines.push('')

  lines.push('## Analysis')
  lines.push('')
  lines.push('### Execution Summary')
  lines.push('')
  lines.push(artifact.analysis.executionSummary)
  lines.push('')
  lines.push('### Reasoning Summary')
  lines.push('')
  lines.push(artifact.analysis.reasoningSummary)
  lines.push('')

  lines.push('## Findings')
  lines.push('')
  lines.push('### Findings')
  lines.push('')
  if (artifact.findings.findings.length > 0) {
    artifact.findings.findings.forEach((finding) => lines.push(`- ${finding}`))
  } else {
    lines.push('_None recorded._')
  }
  lines.push('')
  lines.push('### Blockers')
  lines.push('')
  if (artifact.findings.blockers.length > 0) {
    artifact.findings.blockers.forEach((blocker) => lines.push(`- ${blocker}`))
  } else {
    lines.push('_None._')
  }
  lines.push('')
  lines.push('### Residual Risks')
  lines.push('')
  if (artifact.findings.residualRisks.length > 0) {
    artifact.findings.residualRisks.forEach((risk) => lines.push(`- ${risk}`))
  } else {
    lines.push('_None._')
  }
  lines.push('')

  lines.push('## Decisions')
  lines.push('')
  if (artifact.decisions.decisions.length > 0) {
    artifact.decisions.decisions.forEach((decision) => lines.push(`- ${decision}`))
  } else {
    lines.push('_None recorded._')
  }
  lines.push('')

  lines.push('## Actions')
  lines.push('')
  lines.push('### Recommendations')
  lines.push('')
  if (artifact.actions.recommendations.length > 0) {
    artifact.actions.recommendations.forEach((recommendation) => lines.push(`- ${recommendation}`))
  } else {
    lines.push('_None recorded._')
  }
  lines.push('')
  lines.push('### Validations Executed')
  lines.push('')
  if (artifact.actions.validationsExecuted.length > 0) {
    artifact.actions.validationsExecuted.forEach((validation) => lines.push(`- ${validation}`))
  } else {
    lines.push('_None recorded._')
  }
  lines.push('')
  lines.push('### Validations Not Executed')
  lines.push('')
  if (artifact.actions.validationsNotExecuted.length > 0) {
    artifact.actions.validationsNotExecuted.forEach((validation) => lines.push(`- ${validation}`))
  } else {
    lines.push('_None._')
  }
  lines.push('')
  lines.push('### Artifacts Created')
  lines.push('')
  if (artifact.actions.artifactsCreated.length > 0) {
    artifact.actions.artifactsCreated.forEach((createdArtifact) => lines.push(`- ${createdArtifact}`))
  } else {
    lines.push('_None recorded._')
  }
  lines.push('')
  lines.push('### Artifacts Modified')
  lines.push('')
  if (artifact.actions.artifactsModified.length > 0) {
    artifact.actions.artifactsModified.forEach((modifiedArtifact) => lines.push(`- ${modifiedArtifact}`))
  } else {
    lines.push('_None recorded._')
  }
  lines.push('')

  lines.push('## Result')
  lines.push('')
  lines.push(`Final status: ${artifact.result.finalStatus}`)
  lines.push('')

  lines.push('## Completion Evidence')
  lines.push('')
  lines.push(`- closeoutState: ${artifact.completionEvidence.closeoutState}`)
  lines.push(`- pmosSaveStatus: ${artifact.completionEvidence.pmosSaveStatus}`)
  lines.push(`- runtimeContextRefreshStatus: ${artifact.completionEvidence.runtimeContextRefreshStatus}`)
  if (artifact.completionEvidence.handoffPublicationStatus) {
    lines.push(`- handoffPublicationStatus: ${artifact.completionEvidence.handoffPublicationStatus}`)
  }
  lines.push(`- archiveCompletenessStatus: ${artifact.completionEvidence.archiveCompletenessStatus}`)
  lines.push(`- executionTrailStatus: ${artifact.completionEvidence.executionTrailStatus}`)
  lines.push('')

  if (handoff) {
    lines.push('## GPT HANDOFF')
    lines.push('')
    lines.push(`Artifact ID: ${handoff.id}`)
    lines.push('Persistence: POSTGRESQL')
    lines.push(`Status: ${handoff.status}`)
    lines.push('Source: Closeout')
    lines.push(`Conversation ID: ${handoff.conversationId}`)
    lines.push(`Task ID: ${handoff.taskId}`)
    lines.push(`Artifact Nature: ${handoff.artifactNature}`)
    lines.push(`Artifact Kind: ${handoff.artifactKind}`)
    lines.push(`Created At: ${handoff.createdAt}`)
    lines.push('Lineage:')
    lines.push('Conversation')
    lines.push('→ Flight Record')
    lines.push('→ Closeout')
    lines.push('→ HANDOFF')
    lines.push('')

    lines.push('## HANDOFF SUMMARY')
    lines.push('')
    lines.push('### Original Objective')
    lines.push('')
    lines.push(handoff.payload.originalObjective)
    lines.push('')
    pushMarkdownListSection(lines, '### CURRENT STATE', handoff.payload.currentState ?? [], '_None recorded._')
    pushMarkdownListSection(lines, '### Completed Work', handoff.payload.completedWork, '_None recorded._')
    pushMarkdownListSection(lines, '### Not Completed', handoff.payload.notCompleted, '_None recorded._')
    pushMarkdownListSection(lines, '### Key Findings', handoff.payload.keyFindings, '_None recorded._')
    pushMarkdownListSection(lines, '### Decisions', handoff.payload.decisions, '_None recorded._')
    pushMarkdownListSection(lines, '### Blockers', handoff.payload.blockers, '_None recorded._')
    pushMarkdownListSection(lines, '### Residual Risks', handoff.payload.residualRisks, '_None recorded._')
    pushMarkdownListSection(lines, '### Open Questions', handoff.payload.openQuestions, '_None recorded._')
    pushMarkdownListSection(lines, '### Outstanding Topics', handoff.payload.outstandingTopics, '_None recorded._')

    lines.push('## GPT BRIDGE PAYLOAD')
    lines.push('')
    lines.push(handoff.payload.bridgePayloadText)
    lines.push('')
  }

  if (
    traceability?.executionTrailPath ||
    traceability?.executionTrailMarkdownPath ||
    traceability?.closeoutEvidencePath ||
    traceability?.pendingArtifactBackupPath
  ) {
    lines.push('## Traceability Links')
    lines.push('')
    if (traceability.executionTrailPath) lines.push(`- Execution trail JSONL: ${traceability.executionTrailPath}`)
    if (traceability.executionTrailMarkdownPath) lines.push(`- Execution trail Markdown: ${traceability.executionTrailMarkdownPath}`)
    if (traceability.closeoutEvidencePath) lines.push(`- Closeout evidence: ${traceability.closeoutEvidencePath}`)
    if (traceability.pendingArtifactBackupPath) lines.push(`- Pending artifact backup: ${traceability.pendingArtifactBackupPath}`)
    lines.push('')
  }

  lines.push('---')
  return lines.join('\n')
}

function appendTrailEventSafe(
  baseName: string,
  taskId: string,
  eventType: ExecutionTrailEventType,
  summary: string,
  options: Partial<{
    details: string | Record<string, unknown> | null
    relatedFiles: string[]
    relatedCommands: string[]
    status: ExecutionTrailEventStatus
    severity: ExecutionTrailEventSeverity
    source: string
  }> = {},
): void {
  try {
    appendExecutionTrailEvent({
      baseName,
      taskId,
      eventType,
      summary,
      details: options.details,
      relatedFiles: options.relatedFiles,
      relatedCommands: options.relatedCommands,
      status: options.status,
      severity: options.severity,
      source: options.source ?? 'pmos-save',
    })
  } catch (error) {
    console.warn(`[pmos-save] ⚠️  Execution trail append failed for ${eventType}: ${(error as Error).message}`)
  }
}

function bootstrapExecutionTrail(baseName: string, artifact: PendingArtifact): void {
  if (readExecutionTrailEvents(baseName).length > 0) return

  appendTrailEventSafe(baseName, artifact.metadata.taskId, ExecutionTrailEventType.TASK_RECEIVED, 'Task received into PMOS persistence flow.', {
    details: { conversationId: artifact.metadata.conversationId, project: artifact.metadata.project },
    status: ExecutionTrailEventStatus.RECORDED,
    source: 'pmos-save/bootstrap',
  })
  appendTrailEventSafe(baseName, artifact.metadata.taskId, ExecutionTrailEventType.PROMPT_CAPTURED, 'Initial prompt captured in pending artifact.', {
    details: { originalTaskRequest: artifact.task.originalTaskRequest },
    status: ExecutionTrailEventStatus.RECORDED,
    source: 'pmos-save/bootstrap',
  })
  appendTrailEventSafe(baseName, artifact.metadata.taskId, ExecutionTrailEventType.PLAN_DECLARED, 'Plan baseline captured from pending artifact recommendations and validations.', {
    details: {
      recommendations: artifact.actions.recommendations,
      validationsExecuted: artifact.actions.validationsExecuted,
      validationsNotExecuted: artifact.actions.validationsNotExecuted,
    },
    status: ExecutionTrailEventStatus.RECORDED,
    source: 'pmos-save/bootstrap',
  })
}

function formatJsonValue(value: unknown): string {
  if (value === undefined) return 'undefined'
  return JSON.stringify(value)
}

function collectJsonDiffs(expected: unknown, actual: unknown, currentPath = 'flightRecordJson', diffs: string[] = []): string[] {
  if (diffs.length >= 50) return diffs

  if (Array.isArray(expected) || Array.isArray(actual)) {
    if (!Array.isArray(expected) || !Array.isArray(actual)) {
      diffs.push(`${currentPath}: expected ${Array.isArray(expected) ? 'array' : typeof expected}, got ${Array.isArray(actual) ? 'array' : typeof actual}`)
      return diffs
    }

    if (expected.length !== actual.length) {
      diffs.push(`${currentPath}.length: expected ${expected.length}, got ${actual.length}`)
    }

    const maxLength = Math.max(expected.length, actual.length)
    for (let index = 0; index < maxLength && diffs.length < 50; index += 1) {
      collectJsonDiffs(expected[index], actual[index], `${currentPath}[${index}]`, diffs)
    }

    return diffs
  }

  const expectedIsObject = typeof expected === 'object' && expected !== null
  const actualIsObject = typeof actual === 'object' && actual !== null

  if (expectedIsObject || actualIsObject) {
    if (!expectedIsObject || !actualIsObject) {
      diffs.push(`${currentPath}: expected ${expectedIsObject ? 'object' : typeof expected}, got ${actualIsObject ? 'object' : typeof actual}`)
      return diffs
    }

    const expectedKeys = Object.keys(expected as Record<string, unknown>).sort()
    const actualKeys = Object.keys(actual as Record<string, unknown>).sort()
    const allKeys = Array.from(new Set([...expectedKeys, ...actualKeys])).sort()

    for (const key of allKeys) {
      if (diffs.length >= 50) break
      const hasExpectedKey = Object.prototype.hasOwnProperty.call(expected, key)
      const hasActualKey = Object.prototype.hasOwnProperty.call(actual, key)

      if (!hasExpectedKey) {
        diffs.push(`${currentPath}.${key}: unexpected value ${formatJsonValue((actual as Record<string, unknown>)[key])}`)
        continue
      }

      if (!hasActualKey) {
        diffs.push(`${currentPath}.${key}: missing value, expected ${formatJsonValue((expected as Record<string, unknown>)[key])}`)
        continue
      }

      collectJsonDiffs(
        (expected as Record<string, unknown>)[key],
        (actual as Record<string, unknown>)[key],
        `${currentPath}.${key}`,
        diffs,
      )
    }

    return diffs
  }

  if (!Object.is(expected, actual)) {
    diffs.push(`${currentPath}: expected ${formatJsonValue(expected)}, got ${formatJsonValue(actual)}`)
  }

  return diffs
}

function collectMissingFactPaths(expected: unknown, actual: unknown, currentPath = 'artifact', diffs: string[] = []): string[] {
  if (diffs.length >= 50) return diffs

  if (Array.isArray(expected)) {
    if (!Array.isArray(actual)) {
      diffs.push(`${currentPath}: expected array, got ${typeof actual}`)
      return diffs
    }

    for (let index = 0; index < expected.length && diffs.length < 50; index += 1) {
      if (index >= actual.length) {
        diffs.push(`${currentPath}[${index}]: missing array item`)
        continue
      }
      collectMissingFactPaths(expected[index], actual[index], `${currentPath}[${index}]`, diffs)
    }

    return diffs
  }

  const expectedIsObject = typeof expected === 'object' && expected !== null
  if (!expectedIsObject) {
    if (actual === undefined) {
      diffs.push(`${currentPath}: missing value`)
    }
    return diffs
  }

  if (typeof actual !== 'object' || actual === null || Array.isArray(actual)) {
    diffs.push(`${currentPath}: expected object, got ${Array.isArray(actual) ? 'array' : typeof actual}`)
    return diffs
  }

  for (const key of Object.keys(expected as Record<string, unknown>).sort()) {
    if (diffs.length >= 50) break
    if (!Object.prototype.hasOwnProperty.call(actual, key)) {
      diffs.push(`${currentPath}.${key}: missing field`)
      continue
    }

    collectMissingFactPaths(
      (expected as Record<string, unknown>)[key],
      (actual as Record<string, unknown>)[key],
      `${currentPath}.${key}`,
      diffs,
    )
  }

  return diffs
}

function stripCompletionEvidence(artifact: FlightRecordV1): Omit<FlightRecordV1, 'completionEvidence'> {
  const { completionEvidence, ...rest } = artifact
  void completionEvidence
  return rest
}

function projectConversationArtifactScalarParity(record: {
  conversationId: string
  timestamp: Date
  project: string
  taskId: string
  scope: string
  etap: string
  subetap: string | null
  conversationType: PrismaConversationType | null
  importanceLevel: PrismaImportanceLevel | null
  userPrompt: string
  llmResponse: string
  summary: string
  filesPath: string | null
}): Record<string, unknown> {
  const metadata: Record<string, unknown> = {
    conversationId: record.conversationId,
    project: record.project,
    taskId: record.taskId,
    scope: record.scope,
    timestamp: record.timestamp.toISOString(),
    ...(record.etap !== null ? { etap: record.etap } : {}),
    ...(record.subetap !== null ? { subetap: record.subetap } : {}),
  }

  if (record.conversationType !== null) {
    metadata.conversationType = record.conversationType
  }

  if (record.importanceLevel !== null) {
    metadata.importanceLevel = record.importanceLevel
  }

  return {
    metadata,
    task: {
      originalTaskRequest: record.userPrompt,
    },
    analysis: {
      executionSummary: record.llmResponse,
      reasoningSummary: record.summary,
    },
    summary: record.summary,
    filesPath: record.filesPath,
  }
}

export function projectCanonicalFlightRecordScalarParity(
  artifact: FlightRecordV1,
  filesPath: string,
  summary: string,
): Record<string, unknown> {
  const metadata: Record<string, unknown> = {
    conversationId: artifact.metadata.conversationId,
    project: artifact.metadata.project,
    taskId: artifact.metadata.taskId,
    scope: artifact.metadata.scope,
    // Prisma persists the scalar through Date; retain full precision in the immutable JSON snapshot.
    timestamp: new Date(artifact.metadata.timestamp).toISOString(),
    ...(artifact.metadata.etap != null ? { etap: artifact.metadata.etap } : {}),
    ...(artifact.metadata.subetap != null ? { subetap: artifact.metadata.subetap } : {}),
    ...(artifact.metadata.conversationType != null ? { conversationType: artifact.metadata.conversationType } : {}),
    ...(artifact.metadata.importanceLevel != null ? { importanceLevel: artifact.metadata.importanceLevel } : {}),
  }

  return {
    metadata,
    task: {
      originalTaskRequest: artifact.task.originalTaskRequest,
    },
    analysis: {
      executionSummary: artifact.analysis.executionSummary,
      reasoningSummary: summary,
    },
    summary,
    filesPath,
  }
}

function projectFlightRecordCompletionEvidence(closeout: CloseoutEvidence): FlightRecordV1['completionEvidence'] {
  return {
    closeoutState: closeout.closeoutState,
    pmosSaveStatus: closeout.pmosSaveStatus,
    runtimeContextRefreshStatus: closeout.runtimeContextRefreshStatus,
    handoffPublicationStatus: closeout.handoffPublicationStatus,
    archiveCompletenessStatus: closeout.archiveCompletenessStatus,
    executionTrailStatus: closeout.executionTrailStatus,
  }
}

function readConversationJsonArtifactOrThrow(jsonPath: string): FlightRecordV1 {
  const artifact = readJsonFileSafe<FlightRecordV1>(jsonPath)
  if (!artifact.value) {
    throw new Error(artifact.error ?? `Conversation JSON artifact missing at ${jsonPath}`)
  }

  const validation = validatePendingArtifact(artifact.value)
  if (!validation.valid) {
    throw new Error(`Conversation JSON artifact failed ValidatorV2: ${validation.errors.join(' | ')}`)
  }

  return artifact.value
}

function buildConversationArtifactProjection(
  artifact: FlightRecordV1,
  filesPath: string,
  flightRecordPayload: FlightRecordV1,
  closeout: CloseoutEvidence,
  finalizationContext?: HandoffFinalizationContext,
) {
  const summary = buildConversationArtifactSummary(artifact, closeout, finalizationContext)

  return {
    timestamp: new Date(artifact.metadata.timestamp),
    project: artifact.metadata.project,
    taskId: artifact.metadata.taskId,
    scope: artifact.metadata.scope,
    etap: artifact.metadata.etap,
    subetap: artifact.metadata.subetap ?? null,
    domains: [],
    conversationType: (artifact.metadata.conversationType ?? null) as PrismaConversationType | null,
    importanceLevel: (artifact.metadata.importanceLevel ?? null) as PrismaImportanceLevel | null,
    userPrompt: artifact.task.originalTaskRequest,
    llmResponse: artifact.analysis.executionSummary,
    summary,
    tags: [],
    chronologyOrder: 0,
    flightRecordJson: flightRecordPayload as unknown as Prisma.InputJsonValue,
    filesPath,
  }
}

function buildConversationArtifactMutableProjection(
  artifact: FlightRecordV1,
  filesPath: string,
  closeout: CloseoutEvidence,
  finalizationContext?: HandoffFinalizationContext,
) {
  const summary = buildConversationArtifactSummary(artifact, closeout, finalizationContext)

  return {
    timestamp: new Date(artifact.metadata.timestamp),
    project: artifact.metadata.project,
    taskId: artifact.metadata.taskId,
    scope: artifact.metadata.scope,
    etap: artifact.metadata.etap,
    subetap: artifact.metadata.subetap ?? null,
    domains: [],
    conversationType: (artifact.metadata.conversationType ?? null) as PrismaConversationType | null,
    importanceLevel: (artifact.metadata.importanceLevel ?? null) as PrismaImportanceLevel | null,
    userPrompt: artifact.task.originalTaskRequest,
    llmResponse: artifact.analysis.executionSummary,
    summary,
    tags: [],
    chronologyOrder: 0,
    filesPath,
  }
}

function uniqueIds(values: string[] | undefined): string[] {
  if (!values || values.length === 0) return []
  return Array.from(new Set(values.filter((value) => typeof value === 'string' && value.trim().length > 0)))
}

function buildConversationArtifactRelationCreateWrites(artifact: FlightRecordV1) {
  const links = artifact.contextLinks

  return {
    linkedDecisions: {
      create: uniqueIds(links?.decisionIds).map((decisionId) => ({
        decision: { connect: { id: decisionId } },
      })),
    },
    linkedWarnings: {
      create: uniqueIds(links?.warningIds).map((warningId) => ({
        warning: { connect: { id: warningId } },
      })),
    },
    linkedLogs: {
      create: uniqueIds(links?.logIds).map((logId) => ({
        log: { connect: { id: logId } },
      })),
    },
    linkedPrinciples: {
      create: uniqueIds(links?.principleIds).map((principleId) => ({
        principle: { connect: { id: principleId } },
      })),
    },
    linkedPrompts: {
      create: uniqueIds(links?.promptExecutionIds).map((promptExecutionId) => ({
        promptExecution: { connect: { id: promptExecutionId } },
      })),
    },
  }
}

function buildConversationArtifactRelationUpdateWrites(artifact: FlightRecordV1) {
  const createWrites = buildConversationArtifactRelationCreateWrites(artifact)

  return {
    linkedDecisions: {
      deleteMany: {},
      create: createWrites.linkedDecisions.create,
    },
    linkedWarnings: {
      deleteMany: {},
      create: createWrites.linkedWarnings.create,
    },
    linkedLogs: {
      deleteMany: {},
      create: createWrites.linkedLogs.create,
    },
    linkedPrinciples: {
      deleteMany: {},
      create: createWrites.linkedPrinciples.create,
    },
    linkedPrompts: {
      deleteMany: {},
      create: createWrites.linkedPrompts.create,
    },
  }
}

function reconstructFlightRecordFromDbOrThrow(dbRecord: { conversationId: string; flightRecordJson: unknown }): FlightRecordV1 {
  if (typeof dbRecord.flightRecordJson !== 'object' || dbRecord.flightRecordJson === null) {
    throw new Error(`DB record ${dbRecord.conversationId} does not contain flightRecordJson`)
  }

  const reconstructed = dbRecord.flightRecordJson as FlightRecordV1
  const validation = validatePendingArtifact(reconstructed)
  if (!validation.valid) {
    throw new Error(`DB flightRecordJson failed ValidatorV2: ${validation.errors.join(' | ')}`)
  }

  if (reconstructed.metadata.conversationId !== dbRecord.conversationId) {
    throw new Error(
      `DB conversationId mismatch: row=${dbRecord.conversationId}, flightRecord=${reconstructed.metadata.conversationId}`,
    )
  }

  return reconstructed
}

function syncFlightRecordCompletionEvidence(artifact: FlightRecordV1, closeout: CloseoutEvidence): FlightRecordV1 {
  artifact.completionEvidence.closeoutState = closeout.closeoutState
  artifact.completionEvidence.pmosSaveStatus = closeout.pmosSaveStatus
  artifact.completionEvidence.runtimeContextRefreshStatus = closeout.runtimeContextRefreshStatus
  artifact.completionEvidence.handoffPublicationStatus = closeout.handoffPublicationStatus
  artifact.completionEvidence.archiveCompletenessStatus = closeout.archiveCompletenessStatus
  artifact.completionEvidence.executionTrailStatus = closeout.executionTrailStatus
  return artifact
}

function syncFactPreservationEvidence(baseName: string, evidence: CloseoutEvidence): void {
  const trailValidation = validateExecutionTrail(baseName)
  evidence.executionTrailPath = relativize(trailValidation.jsonlPath)
  evidence.executionTrailMarkdownPath = relativize(trailValidation.markdownPath)
  evidence.executionTrailStatus = trailValidation.status
  evidence.factPreservationStatus = trailValidation.factPreservationStatus
  evidence.factPreservationNotes = trailValidation.issues.map((issue) => `${issue.severity}: ${issue.message}`)
}

function buildHandoffTextSection(title: string, items: string[]): string {
  if (items.length === 0) {
    return `${title}:\n- None recorded.`
  }

  return `${title}:\n${items.map((item) => `- ${item}`).join('\n')}`
}

function buildDerivedHandoffPayload(
  artifact: FlightRecordV1,
  closeout: CloseoutEvidence,
  finalizationContext?: HandoffFinalizationContext,
) {
  return buildDerivedHandoffPayloadWithContext(
    artifact,
    closeout,
    finalizationContext ?? buildDefaultHandoffFinalizationContext(artifact),
  )
}

function mapMemorosPublicationStatus(context: HandoffFinalizationContext): 'SUCCEEDED' | 'FAILED' | 'NOT_STARTED' | 'UNKNOWN' | 'MEMOROS_DISABLED_BY_PROJECT_PROFILE' {
  if (context.memorosMode === 'disabled') return 'MEMOROS_DISABLED_BY_PROJECT_PROFILE'
  if (context.publicationArtifact?.status === ArtifactStatus.DELIVERED) return 'SUCCEEDED'
  if (context.publicationArtifact?.status === ArtifactStatus.FAILED) return 'FAILED'
  if (context.publicationArtifact?.status === ArtifactStatus.GENERATED) return 'NOT_STARTED'
  return 'UNKNOWN'
}

function mapPublicationAck(context: HandoffFinalizationContext): 'YES' | 'NO' | 'UNKNOWN' | 'NOT_REQUIRED' {
  if (context.memorosMode === 'disabled') return 'NOT_REQUIRED'
  if (context.publicationAck) return 'YES'
  if (context.publicationArtifact?.status === ArtifactStatus.FAILED) return 'NO'
  return 'UNKNOWN'
}

function mapKnowledgeProcessingStatus(context: HandoffFinalizationContext): 'STARTED' | 'READY' | 'FAILED' | 'UNKNOWN' | 'NOT_AVAILABLE' {
  if (context.memorosMode === 'disabled') return 'NOT_AVAILABLE'
  const status = context.publicationAck?.knowledgeProcessingStatus
  if (status === 'knowledge_ready') return 'READY'
  if (status === 'failed') return 'FAILED'
  if (status === 'pending' || status === 'running') return 'STARTED'
  if (context.publicationArtifact?.status === ArtifactStatus.DELIVERED) return 'UNKNOWN'
  return 'NOT_AVAILABLE'
}

function mapKnowledgeReady(context: HandoffFinalizationContext): 'YES' | 'NO' | 'UNKNOWN' | 'NOT_REQUIRED' {
  if (context.memorosMode === 'disabled') return 'NOT_REQUIRED'
  const status = context.publicationAck?.knowledgeProcessingStatus
  const readiness = context.publicationAck?.consumerReadinessStatus
  if (status === 'knowledge_ready' || readiness === 'ready') return 'YES'
  if (status === 'pending' || status === 'running' || readiness === 'pending') return 'NO'
  if (status === 'failed' || readiness === 'failed') return 'NO'
  if (context.publicationArtifact?.status === ArtifactStatus.DELIVERED) return 'UNKNOWN'
  return 'NOT_REQUIRED'
}

function mapPublicationConfiguration(closeout: CloseoutEvidence, context: HandoffFinalizationContext): 'PASS' | 'FAIL' | 'NOT_REQUIRED' {
  if (context.memorosMode === 'disabled') return 'NOT_REQUIRED'
  if (context.publicationArtifact || context.publicationAck) return 'PASS'
  if (closeout.handoffPublicationStatus === 'FAILED') return 'FAIL'
  return 'NOT_REQUIRED'
}

function mapFinalVerdict(closeout: CloseoutEvidence, context: HandoffFinalizationContext): 'PASS' | 'PASS_WITH_DOWNSTREAM_PROCESSING_PENDING' | 'WARNING' | 'BLOCKED' | 'FAIL' {
  if (closeout.pmosSaveStatus !== 'SUCCEEDED') return closeout.pmosSaveStatus === 'FAILED' ? 'FAIL' : 'BLOCKED'
  if (closeout.closeoutState !== CloseoutState.CLOSEOUT_COMPLETE) return 'WARNING'
  if (context.memorosMode === 'disabled') {
    if (!context.phrRequiredForCompletion || isSuccessfulPhrPublicationStatus(context.phrPublicationStatus)) {
      return 'PASS'
    }

    return context.phrPublicationPostcondition === 'SATISFIED_ON_PUBLISHER_SUCCESS'
      ? 'PASS'
      : 'WARNING'
  }
  if (mapMemorosPublicationStatus(context) !== 'SUCCEEDED' || mapPublicationAck(context) !== 'YES') return 'WARNING'
  if (mapKnowledgeReady(context) === 'YES') return 'PASS'
  return 'PASS_WITH_DOWNSTREAM_PROCESSING_PENDING'
}

function shouldKeepValidationNotExecuted(
  item: string,
  closeout: CloseoutEvidence,
  context: HandoffFinalizationContext,
): boolean {
  const normalized = item.toLowerCase()

  if (closeout.pmosSaveStatus === 'SUCCEEDED' && /pmos persistence|canonical pmos:save|pmos save/.test(normalized)) {
    return false
  }

  if (closeout.runtimeContextRefreshStatus === 'SUCCEEDED' && /runtime rebuild|runtime refresh|pmos:context|runtime-context/.test(normalized)) {
    return false
  }

  if (closeout.runtimeContextIntegrityStatus === 'PASS' && /runtime verification|verify-runtime|runtime integrity/.test(normalized)) {
    return false
  }

  if (mapMemorosPublicationStatus(context) === 'SUCCEEDED' && /memoros publication|publication artifact/.test(normalized)) {
    return false
  }

  if (mapPublicationAck(context) === 'YES' && /publication ack|publication acknowledgment|acknowledg/.test(normalized)) {
    return false
  }

  return true
}

function buildDerivedHandoffPayloadWithContext(
  artifact: FlightRecordV1,
  closeout: CloseoutEvidence,
  context: HandoffFinalizationContext,
) {
  const completedWork = [
    ...artifact.findings.findings,
    ...artifact.actions.artifactsCreated.map((item) => `Created: ${item}`),
    ...artifact.actions.artifactsModified.map((item) => `Modified: ${item}`),
    ...artifact.actions.validationsExecuted.map((item) => `Validated: ${item}`),
  ]

  completedWork.push(`Finalized: PMOS_SAVE=${closeout.pmosSaveStatus}`)
  completedWork.push(`Finalized: closeoutState=${closeout.closeoutState}`)

  if (mapMemorosPublicationStatus(context) === 'SUCCEEDED') {
    completedWork.push('Finalized: MEMOROS publication acknowledged and publication artifact delivered.')
  }
  if (context.memorosMode === 'disabled') {
    completedWork.push(`Finalized: ${context.memorosAuditStatus}`)
    if (context.phrRequiredForCompletion) {
      completedWork.push(`Finalized: PHR publication is the mandatory completion gate for ${artifact.metadata.project} closeout.`)
    }
  }

  const notCompleted = [
    ...artifact.actions.validationsNotExecuted
      .filter((item) => shouldKeepValidationNotExecuted(item, closeout, context))
      .map((item) => `Validation not executed: ${item}`),
    ...(closeout.recoveryRequired ? [`Recovery required: ${closeout.recoveryReason ?? 'unknown reason'}`] : []),
  ]

  const openQuestions = artifact.actions.recommendations.filter((item) => item.trim().endsWith('?'))
  const outstandingTopics = artifact.actions.recommendations.filter((item) => !item.trim().endsWith('?'))
  const unresolvedAreas = [
    ...artifact.findings.blockers,
    ...artifact.findings.residualRisks,
    ...artifact.actions.validationsNotExecuted.filter((item) => shouldKeepValidationNotExecuted(item, closeout, context)),
  ]
  const recommendedNextDecision = outstandingTopics[0] ?? openQuestions[0] ?? 'None recorded.'
  const currentState = buildCurrentStateSnapshot(artifact, closeout, context)
  const bridgePayloadText = buildBridgePayloadText({
    originalObjective: artifact.task.originalTaskRequest,
    resultStatus: artifact.result.finalStatus,
    currentState,
    completedWork,
    notCompleted,
    keyFindings: artifact.findings.findings,
    decisions: artifact.decisions.decisions,
    residualRisks: artifact.findings.residualRisks,
    openQuestions,
    recommendedNextDecision,
  })

  return {
    originalObjective: artifact.task.originalTaskRequest,
    resultStatus: artifact.result.finalStatus,
    currentState,
    completedWork,
    notCompleted,
    keyFindings: artifact.findings.findings,
    decisions: artifact.decisions.decisions,
    blockers: artifact.findings.blockers,
    residualRisks: artifact.findings.residualRisks,
    openQuestions,
    outstandingTopics,
    unresolvedAreas,
    recommendedNextDecision,
    bridgePayloadText,
    copyReadyText: bridgePayloadText,
  }
}

export function buildConversationArtifactSummary(
  artifact: FlightRecordV1,
  closeout: CloseoutEvidence,
  finalizationContext?: HandoffFinalizationContext,
): string {
  const payload = buildDerivedHandoffPayload(artifact, closeout, finalizationContext)

  return [
    artifact.analysis.reasoningSummary,
    '',
    'Handoff:',
    payload.bridgePayloadText,
  ].join('\n').trim()
}

function getPmosMemorosKnowledgeReadyCallbackUrl(): string | null {
  const baseUrl = (process.env.PMOS_CONSUMER_ACK_BASE_URL ?? process.env.NEXT_PUBLIC_APP_URL ?? '').trim()
  if (!baseUrl) return null
  return `${baseUrl.replace(/\/$/, '')}/api/publication/memoros/knowledge-ready`
}

function buildCurrentStateSnapshot(
  artifact: FlightRecordV1,
  closeout: CloseoutEvidence,
  context: HandoffFinalizationContext,
): string[] {
  const currentState: string[] = []

  const memorosPublication = mapMemorosPublicationStatus(context)
  const publicationAck = mapPublicationAck(context)
  const knowledgeProcessingStatus = mapKnowledgeProcessingStatus(context)
  const knowledgeReady = mapKnowledgeReady(context)
  const publicationConfiguration = mapPublicationConfiguration(closeout, context)
  const finalVerdict = mapFinalVerdict(closeout, context)

  currentState.push(`Persisted HANDOFF: ${closeout.closeoutState === CloseoutState.CLOSEOUT_COMPLETE ? 'ACTIVE' : closeout.handoffPublicationStatus === 'FAILED' ? 'FAILED' : 'PENDING'}`)
  currentState.push(`PMOS_SAVE = ${closeout.pmosSaveStatus}`)
  currentState.push(`closeoutState = ${closeout.closeoutState}`)
  currentState.push(`CONVERSATION_ARTIFACT_PERSISTED = ${closeout.pmosSaveStatus === 'SUCCEEDED' ? 'YES' : closeout.pmosSaveStatus === 'FAILED' ? 'NO' : 'UNKNOWN'}`)
  currentState.push('HANDOFF_ARTIFACT_PERSISTED = YES')
  currentState.push(`PUBLICATION_CONFIGURATION = ${publicationConfiguration}`)
  currentState.push(`PostgreSQL Persistence: ${closeout.pmosSaveStatus === 'SUCCEEDED' ? 'ACTIVE' : closeout.pmosSaveStatus === 'FAILED' ? 'FAILED' : 'PENDING'}`)
  currentState.push(`MEMOROS Publication: ${memorosPublication}`)
  currentState.push(`PUBLICATION_ACK = ${publicationAck}`)
  currentState.push(`PHR_COMPLETION_GATE = ${context.phrRequiredForCompletion ? 'REQUIRED' : 'NOT_REQUIRED'}`)
  currentState.push(`PHR Publication: ${context.phrPublicationStatus}`)
  if (context.phrPublicationPostcondition === 'SATISFIED_ON_PUBLISHER_SUCCESS') {
    currentState.push('PHR_PUBLICATION_POSTCONDITION = SATISFIED_ON_PUBLISHER_SUCCESS')
  }
  if (context.publicationAck?.threadId) {
    currentState.push(`MEMOROS_THREAD_ID = ${context.publicationAck.threadId}`)
  }
  if (context.publicationAck?.sourceRecordId) {
    currentState.push(`MEMOROS_SOURCE_RECORD_ID = ${context.publicationAck.sourceRecordId}`)
  }
  if (context.publicationAck?.knowledgeProcessingId) {
    currentState.push(`MEMOROS_KNOWLEDGE_PROCESSING_ID = ${context.publicationAck.knowledgeProcessingId}`)
  }
  currentState.push(`MEMOROS_KNOWLEDGE_PROCESSING_STATUS = ${knowledgeProcessingStatus}`)
  currentState.push(`MEMOROS_KNOWLEDGE_READY = ${knowledgeReady}`)
  currentState.push(`PENDING_ARTIFACT_SLOT_FINAL = ${context.pendingArtifactSlotFinal}`)
  currentState.push(`RUNTIME_VERIFICATION = ${closeout.runtimeContextIntegrityStatus === 'PASS' ? 'PASS' : closeout.runtimeContextIntegrityStatus === 'FAIL' ? 'FAIL' : 'NOT_AVAILABLE'}`)
  currentState.push(`FINAL_VERDICT = ${finalVerdict}`)

  const eventLedgerVisibility = artifact.actions.validationsExecuted.some((item) => /event details|event ledger/i.test(item))
    ? 'ACTIVE'
    : artifact.actions.validationsNotExecuted.some((item) => /event details|event ledger/i.test(item))
      ? 'PENDING'
      : 'UNKNOWN'
  currentState.push(`Event Ledger Visibility: ${eventLedgerVisibility}`)

  const isHostedRenderValidation = (value: string): boolean => /render-hosted|onrender|deployed build|render ui verification|shared render environment/i.test(value)

  const renderValidation = artifact.actions.validationsExecuted.some((item) => isHostedRenderValidation(item))
    ? 'VERIFIED'
    : artifact.actions.validationsNotExecuted.some((item) => isHostedRenderValidation(item))
      ? 'PENDING'
      : artifact.findings.blockers.some((item) => isHostedRenderValidation(item))
        ? 'FAILED'
        : 'PENDING'
  currentState.push(`Render Validation: ${renderValidation}`)

  return currentState
}

function buildBridgePayloadText(payload: {
  originalObjective: string
  resultStatus: string
  currentState?: string[]
  completedWork: string[]
  notCompleted: string[]
  keyFindings: string[]
  decisions: string[]
  residualRisks: string[]
  openQuestions: string[]
  recommendedNextDecision: string
}): string {
  return [
    `Task:\n${payload.originalObjective}`,
    '',
    `Result:\n${payload.resultStatus}`,
    '',
    buildHandoffTextSection('CURRENT STATE', payload.currentState ?? []),
    '',
    buildHandoffTextSection('Completed', payload.completedWork),
    '',
    buildHandoffTextSection('Not Completed', payload.notCompleted),
    '',
    buildHandoffTextSection('Findings', payload.keyFindings),
    '',
    buildHandoffTextSection('Decisions', payload.decisions),
    '',
    buildHandoffTextSection('Risks', payload.residualRisks),
    '',
    buildHandoffTextSection('Open Questions', payload.openQuestions),
    '',
    `Recommended Next Decision:\n- ${payload.recommendedNextDecision}`,
  ].join('\n')
}

type PersistedHandoffArtifact = GptHandoffArtifactV1 & {
  createdAtDate: Date
}

function readPersistedHandoffArtifactOrThrow(row: {
  id: string
  artifactKind: PrismaArtifactKind
  artifactNature: PrismaArtifactNature
  version: string
  status: PrismaArtifactStatus
  taskId: string
  conversationId: string
  sourceRefs: Prisma.JsonValue
  payload: Prisma.JsonValue
  createdAt: Date
}): PersistedHandoffArtifact {
  if (!Array.isArray(row.sourceRefs)) {
    throw new Error(`Persisted handoff artifact ${row.id} has invalid sourceRefs`)
  }
  if (!row.payload || typeof row.payload !== 'object' || Array.isArray(row.payload)) {
    throw new Error(`Persisted handoff artifact ${row.id} has invalid payload`)
  }

  const candidate: GptHandoffArtifactV1 = {
    id: row.id,
    artifactKind: row.artifactKind,
    artifactNature: row.artifactNature,
    version: row.version,
    status: row.status,
    taskId: row.taskId,
    conversationId: row.conversationId,
    createdAt: row.createdAt.toISOString(),
    sourceRefs: row.sourceRefs as unknown as GptHandoffArtifactV1['sourceRefs'],
    payload: row.payload as unknown as GptHandoffPayloadV1,
  }

  const validation = validateGptHandoffArtifact(candidate)
  if (!validation.valid) {
    throw new Error(`Persisted handoff artifact validation failed: ${validation.errors.join(' | ')}`)
  }

  return {
    ...candidate,
    createdAtDate: row.createdAt,
  }
}

function createGptHandoffArtifact(params: {
  artifact: FlightRecordV1
  closeout: CloseoutEvidence
  closeoutRef: string
  finalizationContext: HandoffFinalizationContext
  createdAt?: string
}): GptHandoffArtifactV1 {
  const payload = buildDerivedHandoffPayloadWithContext(params.artifact, params.closeout, params.finalizationContext)

  return {
    id: `${params.artifact.metadata.conversationId}:${ArtifactKind.HANDOFF}:v1`,
    artifactKind: ArtifactKind.HANDOFF,
    artifactNature: ArtifactNature.DERIVED,
    version: 'v1',
    status: ArtifactStatus.GENERATED,
    taskId: params.artifact.metadata.taskId,
    conversationId: params.artifact.metadata.conversationId,
    createdAt: params.createdAt ?? new Date().toISOString(),
    sourceRefs: [
      {
        sourceArtifactKind: ArtifactKind.CLOSEOUT,
        sourceArtifactRef: params.closeoutRef,
      },
      ...(params.finalizationContext.publicationArtifact
        ? [{
            sourceArtifactKind: ArtifactKind.PUBLICATION,
            sourceArtifactRef: params.finalizationContext.publicationArtifact.id,
          }]
        : []),
    ],
    payload,
  }
}

function buildHandoffFinalizationContext(params: {
  profile: PmosProjectProfile
  pendingArtifactSlotFinal: HandoffFinalizationContext['pendingArtifactSlotFinal']
  phrPublicationStatus: PhrPublicationResult['status'] | 'NOT_ATTEMPTED'
  publicationArtifact?: MemorosPublicationArtifactV1 | null
  publicationAck?: MemorosPublicationAck | null
  phrPublicationPostcondition?: HandoffFinalizationContext['phrPublicationPostcondition']
}): HandoffFinalizationContext {
  return {
    publicationArtifact: params.publicationArtifact ?? null,
    publicationAck: params.publicationAck ?? null,
    pendingArtifactSlotFinal: params.pendingArtifactSlotFinal,
    memorosMode: params.profile.memorosMode,
    memorosAuditStatus: params.profile.memorosAuditStatus,
    phrPublicationStatus: params.phrPublicationStatus,
    phrRequiredForCompletion: params.profile.phrRequiredForCloseout,
    ...(params.phrPublicationPostcondition
      ? { phrPublicationPostcondition: params.phrPublicationPostcondition }
      : {}),
  }
}

function getStablePhrOnlyPublicationTimestamp(artifact: FlightRecordV1): string {
  return new Date(artifact.metadata.timestamp).toISOString()
}

function buildDeterministicPhrOnlyStateHistory(): CloseoutState[] {
  return [
    CloseoutState.INITIATED,
    CloseoutState.PENDING_ARTIFACT_CREATED,
    CloseoutState.PENDING_ARTIFACT_VALIDATED,
    CloseoutState.PMOS_SAVE_STARTED,
    CloseoutState.PMOS_SAVE_SUCCEEDED,
    CloseoutState.RUNTIME_CONTEXT_REFRESH_STARTED,
    CloseoutState.RUNTIME_CONTEXT_REFRESH_SUCCEEDED,
    CloseoutState.RUNTIME_CONTEXT_VERIFIED,
    CloseoutState.HANDOFF_PUBLICATION_STARTED,
    CloseoutState.HANDOFF_PUBLICATION_SUCCEEDED,
    CloseoutState.CLOSEOUT_COMPLETE,
  ]
}

function buildDeterministicPhrOnlyFactPreservationNotes(): string[] {
  return ['MEMOROS_DISABLED_BY_PROJECT_PROFILE']
}

function buildDeterministicPhrOnlyCloseoutSnapshot(params: {
  artifact: FlightRecordV1
  closeout: CloseoutEvidence
  projectName: string
}): CloseoutEvidence {
  const completedAt = getStablePhrOnlyPublicationTimestamp(params.artifact)
  const candidateCloseout: CloseoutEvidence = {
    closeoutStartedAt: null,
    closeoutState: CloseoutState.CLOSEOUT_COMPLETE,
    closeoutCompletedAt: completedAt,
    pmosSaveStatus: params.closeout.pmosSaveStatus,
    pmosSaveStartedAt: null,
    pmosSaveCompletedAt: null,
    pmosSaveError: null,
    pmosSaveArtifactPaths: [],
    pmosSaveDbRecordId: null,
    pmosSaveConversationMdPath: null,
    pmosSaveConversationJsonPath: null,
    pmosSaveIntegrityPath: null,
    pmosSaveLockPath: null,
    runtimeContextRefreshStatus: params.closeout.runtimeContextRefreshStatus,
    runtimeContextRefreshStartedAt: null,
    runtimeContextRefreshCompletedAt: null,
    runtimeContextRefreshError: null,
    handoffPublicationStartedAt: null,
    handoffPublicationStatus: 'SUCCEEDED',
    handoffPublicationCompletedAt: completedAt,
    handoffPublicationError: null,
    runtimeContextPath: null,
    runtimeContextIntegrityPath: null,
    runtimeContextIntegrityStatus: params.closeout.runtimeContextIntegrityStatus,
    runtimeContextVerificationSource: null,
    archiveCompletenessStatus: params.closeout.archiveCompletenessStatus,
    archiveCompletenessErrors: [],
    executionTrailPath: null,
    executionTrailMarkdownPath: null,
    executionTrailStatus: params.closeout.executionTrailStatus,
    factPreservationStatus: params.closeout.factPreservationStatus,
    pendingArtifactBackupPath: null,
    recoveryRequired: false,
    recoveryReason: null,
    manualRecoveryInstructions: [
      `PHR publication is the mandatory completion gate for ${params.projectName} closeout.`,
      'This canonical closeout candidate may be materialized only after the publisher returns PUBLISHED or IDEMPOTENT.',
    ],
    stateHistory: buildDeterministicPhrOnlyStateHistory(),
    factPreservationNotes: buildDeterministicPhrOnlyFactPreservationNotes(),
  }

  return candidateCloseout
}

export function buildPhrPublicationReadyHandoff(params: {
  artifact: FlightRecordV1
  closeout: CloseoutEvidence
  closeoutRef: string
  finalizationContext: HandoffFinalizationContext
  createdAt?: string
}): GptHandoffArtifactV1 {
  return createGptHandoffArtifact({
    artifact: params.artifact,
    closeout: params.closeout,
    closeoutRef: params.closeoutRef,
    finalizationContext: params.finalizationContext,
    createdAt: params.createdAt,
  })
}

export function buildPhrOnlyPublicationCandidate(params: {
  artifact: FlightRecordV1
  closeout: CloseoutEvidence
  closeoutRef: string
  projectProfile: PmosProjectProfile
  pendingArtifactSlotFinal?: HandoffFinalizationContext['pendingArtifactSlotFinal']
}): { closeout: CloseoutEvidence; handoff: GptHandoffArtifactV1 } {
  if (params.projectProfile.memorosMode !== 'disabled' || !params.projectProfile.phrRequiredForCloseout) {
    throw new Error('PHR-only closeout requires a profile with MEMOROS disabled and PHR required.')
  }
  if (normalizePmosProjectName(params.artifact.metadata.project) !== params.projectProfile.projectName) {
    throw new Error('PHR-only closeout project does not match the task artifact.')
  }
  const completedAt = getStablePhrOnlyPublicationTimestamp(params.artifact)
  const candidateCloseout = buildDeterministicPhrOnlyCloseoutSnapshot({
    artifact: params.artifact,
    closeout: params.closeout,
    projectName: params.projectProfile.projectName,
  })

  return {
    closeout: candidateCloseout,
    handoff: buildPhrPublicationReadyHandoff({
      artifact: params.artifact,
      closeout: candidateCloseout,
      closeoutRef: params.closeoutRef,
      finalizationContext: buildHandoffFinalizationContext({
        profile: params.projectProfile,
        pendingArtifactSlotFinal: params.pendingArtifactSlotFinal ?? 'OCCUPIED',
        phrPublicationStatus: 'NOT_ATTEMPTED',
        phrPublicationPostcondition: 'SATISFIED_ON_PUBLISHER_SUCCESS',
      }),
      createdAt: completedAt,
    }),
  }
}

// Retain the existing SRM helper contract for callers and recovery tooling.
// New runtime calls use the profile already verified by the PMOS identity gates.
export function buildSrmPhrPublicationCandidate(params: Omit<Parameters<typeof buildPhrOnlyPublicationCandidate>[0], 'projectProfile'>): ReturnType<typeof buildPhrOnlyPublicationCandidate> {
  return buildPhrOnlyPublicationCandidate({
    ...params,
    projectProfile: resolvePmosProjectProfile({ projectName: SRM_PMOS_PROJECT_NAME, memorosMode: 'disabled' }),
  })
}

export function publishOptionalSpendGuruPhrAfterPendingClear(params: {
  pendingArtifactPath: string
  artifact: FlightRecordV1
  closeout: CloseoutEvidence
  closeoutRef: string
  conversationArtifactPath: string
  sidecarPath: string
  repositoryPath: string
  projectProfile: PmosProjectProfile
  publicationArtifact?: MemorosPublicationArtifactV1 | null
  publicationAck?: MemorosPublicationAck | null
  clearPendingArtifact?: (pendingArtifactPath: string) => void
  publishPhr?: typeof publishPhrPublicationOnCompletedCloseout
}): {
  handoffForPublication: GptHandoffArtifactV1
  publication: { attempted: boolean; attemptedAt: string | null; result: PhrPublicationResult | null }
} {
  const clearPendingArtifact = params.clearPendingArtifact ?? ((pendingArtifactPath) => fs.unlinkSync(pendingArtifactPath))
  const publishPhr = params.publishPhr ?? publishPhrPublicationOnCompletedCloseout

  clearPendingArtifact(params.pendingArtifactPath)

  const handoffForPublication = buildPhrPublicationReadyHandoff({
    artifact: params.artifact,
    closeout: params.closeout,
    closeoutRef: params.closeoutRef,
    finalizationContext: buildHandoffFinalizationContext({
      profile: params.projectProfile,
      publicationArtifact: params.publicationArtifact ?? null,
      publicationAck: params.publicationAck ?? null,
      pendingArtifactSlotFinal: 'CLEAR',
      phrPublicationStatus: 'NOT_ATTEMPTED',
    }),
    createdAt: params.closeout.closeoutCompletedAt ?? params.closeout.handoffPublicationCompletedAt ?? params.artifact.metadata.timestamp,
  })

  const publication = publishPhr({
    artifact: params.artifact,
    handoff: handoffForPublication,
    closeout: params.closeout,
    closeoutRef: params.closeoutRef,
    conversationArtifactPath: params.conversationArtifactPath,
    sidecarPath: params.sidecarPath,
    repositoryPath: params.repositoryPath,
  })

  return {
    handoffForPublication,
    publication,
  }
}

export function publishRequiredSpendGuruPhrBeforePendingClear(params: Omit<Parameters<typeof publishOptionalSpendGuruPhrAfterPendingClear>[0], 'clearPendingArtifact'>): ReturnType<typeof publishOptionalSpendGuruPhrAfterPendingClear> {
  const publishPhr = params.publishPhr ?? publishPhrPublicationOnCompletedCloseout
  const handoffForPublication = buildPhrPublicationReadyHandoff({
    artifact: params.artifact,
    closeout: params.closeout,
    closeoutRef: params.closeoutRef,
    finalizationContext: buildHandoffFinalizationContext({
      profile: params.projectProfile,
      publicationArtifact: params.publicationArtifact ?? null,
      publicationAck: params.publicationAck ?? null,
      pendingArtifactSlotFinal: 'OCCUPIED',
      phrPublicationStatus: 'NOT_ATTEMPTED',
      phrPublicationPostcondition: 'SATISFIED_ON_PUBLISHER_SUCCESS',
    }),
    createdAt: params.closeout.closeoutCompletedAt ?? params.closeout.handoffPublicationCompletedAt ?? params.artifact.metadata.timestamp,
  })
  return {
    handoffForPublication,
    publication: publishPhr({
      artifact: params.artifact,
      handoff: handoffForPublication,
      closeout: params.closeout,
      closeoutRef: params.closeoutRef,
      conversationArtifactPath: params.conversationArtifactPath,
      sidecarPath: params.sidecarPath,
      repositoryPath: params.repositoryPath,
    }),
  }
}

export function applyRequiredPhrPublicationOutcome(params: {
  evidence: CloseoutEvidence
  publication: { status: PhrPublicationResult['status']; error: string | null }
  projectName: string
}): { canCompleteTask: boolean; canClearPending: boolean } {
  if (isSuccessfulPhrPublicationStatus(params.publication.status)) {
    return { canCompleteTask: true, canClearPending: true }
  }
  params.evidence.recoveryRequired = true
  params.evidence.recoveryReason = `PHR publication is mandatory for ${params.projectName} closeout and did not succeed.`
  params.evidence.manualRecoveryInstructions = [
    'Resolve the retryable PHR publication failure and rerun canonical closeout.',
    'Do not clear pending-artifact.json or report task completion.',
  ]
  appendState(params.evidence, CloseoutState.CLOSEOUT_PARTIAL)
  appendState(params.evidence, CloseoutState.RECOVERY_REQUIRED)
  return { canCompleteTask: false, canClearPending: false }
}

export function applyPhrOnlyPublicationOutcome(params: {
  evidence: CloseoutEvidence
  publication: { status: PhrPublicationResult['status']; error: string | null }
  projectName: string
}): { canCompleteTask: boolean; canClearPending: boolean } {
  const completedAt = new Date().toISOString()

  if (isSuccessfulPhrPublicationStatus(params.publication.status)) {
    params.evidence.handoffPublicationStatus = 'SUCCEEDED'
    params.evidence.handoffPublicationCompletedAt = completedAt
    params.evidence.handoffPublicationError = null
    appendState(params.evidence, CloseoutState.HANDOFF_PUBLICATION_SUCCEEDED)
    appendState(params.evidence, CloseoutState.CLOSEOUT_COMPLETE)
    params.evidence.closeoutCompletedAt = completedAt
    params.evidence.recoveryRequired = false
    params.evidence.recoveryReason = null
    params.evidence.manualRecoveryInstructions = ['Closeout completed in PMOS with required PHR publication. No recovery action required.']
    return { canCompleteTask: true, canClearPending: true }
  }

  params.evidence.handoffPublicationStatus = 'FAILED'
  params.evidence.handoffPublicationCompletedAt = completedAt
  params.evidence.handoffPublicationError = `PHR publication required for ${params.projectName} failed: ${params.publication.error ?? params.publication.status}`
  params.evidence.recoveryRequired = true
  params.evidence.recoveryReason = `PHR publication is mandatory for ${params.projectName} closeout and did not succeed.`
  params.evidence.manualRecoveryInstructions = [
    'Resolve the PHR publication failure and rerun the closeout publication step.',
    'Do not call task_complete. Task state is INCOMPLETE — RECOVERY REQUIRED.',
  ]
  appendState(params.evidence, CloseoutState.HANDOFF_PUBLICATION_FAILED)
  appendState(params.evidence, CloseoutState.CLOSEOUT_PARTIAL)
  appendState(params.evidence, CloseoutState.RECOVERY_REQUIRED)
  return { canCompleteTask: false, canClearPending: false }
}

export function applySrmPhrPublicationOutcome(params: Parameters<typeof applyPhrOnlyPublicationOutcome>[0]): ReturnType<typeof applyPhrOnlyPublicationOutcome> {
  return applyPhrOnlyPublicationOutcome(params)
}

async function persistGptHandoffArtifact(params: {
  artifact: FlightRecordV1
  closeout: CloseoutEvidence
  closeoutRef: string
  finalizationContext?: HandoffFinalizationContext
}): Promise<GptHandoffArtifactV1> {
  const finalizationContext = params.finalizationContext ?? {
    ...buildDefaultHandoffFinalizationContext(params.artifact),
    publicationArtifact: null,
    publicationAck: null,
  }

  const handoffArtifact = createGptHandoffArtifact({
    artifact: params.artifact,
    closeout: params.closeout,
    closeoutRef: params.closeoutRef,
    finalizationContext,
  })
  const validation = validateGptHandoffArtifact(handoffArtifact)

  if (!validation.valid) {
    throw new Error(`GPT handoff artifact validation failed: ${validation.errors.join(' | ')}`)
  }

  await prisma.artifact.upsert({
    where: { id: handoffArtifact.id },
    update: {
      artifactKind: PrismaArtifactKind.HANDOFF,
      artifactNature: PrismaArtifactNature.DERIVED,
      version: handoffArtifact.version,
      status: PrismaArtifactStatus.GENERATED,
      taskId: handoffArtifact.taskId,
      conversationId: handoffArtifact.conversationId,
      sourceRefs: handoffArtifact.sourceRefs as unknown as Prisma.InputJsonValue,
      payload: handoffArtifact.payload as unknown as Prisma.InputJsonValue,
      copyReadyText: handoffArtifact.payload.copyReadyText,
    },
    create: {
      id: handoffArtifact.id,
      artifactKind: PrismaArtifactKind.HANDOFF,
      artifactNature: PrismaArtifactNature.DERIVED,
      version: handoffArtifact.version,
      status: PrismaArtifactStatus.GENERATED,
      taskId: handoffArtifact.taskId,
      conversationId: handoffArtifact.conversationId,
      sourceRefs: handoffArtifact.sourceRefs as unknown as Prisma.InputJsonValue,
      payload: handoffArtifact.payload as unknown as Prisma.InputJsonValue,
      copyReadyText: handoffArtifact.payload.copyReadyText,
    },
  })

  const persisted = await prisma.artifact.findUnique({
    where: { id: handoffArtifact.id },
    select: {
      id: true,
      artifactKind: true,
      artifactNature: true,
      version: true,
      status: true,
      taskId: true,
      conversationId: true,
      sourceRefs: true,
      payload: true,
      createdAt: true,
    },
  })

  if (!persisted) {
    throw new Error(`GPT handoff artifact persistence failed: ${handoffArtifact.id} not found in PostgreSQL after upsert.`)
  }

  const persistedArtifact = readPersistedHandoffArtifactOrThrow(persisted)
  const { createdAtDate: _createdAtDate, createdAt: _persistedCreatedAt, ...persistedComparable } = persistedArtifact
  const { createdAt: _expectedCreatedAt, ...expectedComparable } = handoffArtifact
  const handoffParityDiffs = collectJsonDiffs(expectedComparable, persistedComparable, 'gptHandoffArtifact')
  if (handoffParityDiffs.length > 0) {
    throw new Error([
      `GPT handoff artifact parity failed for ${handoffArtifact.id}`,
      ...handoffParityDiffs.map((diff) => `- ${diff}`),
    ].join('\n'))
  }

  return handoffArtifact
}

async function readMemorosPublicationArtifactByConversationIdOrThrow(conversationId: string): Promise<MemorosPublicationArtifactV1> {
  const publicationArtifactId = `${conversationId}:${ArtifactKind.PUBLICATION}:MEMOROS:v1`
  const persisted = await prisma.artifact.findUnique({
    where: { id: publicationArtifactId },
    select: {
      id: true,
      artifactKind: true,
      artifactNature: true,
      version: true,
      status: true,
      taskId: true,
      conversationId: true,
      sourceRefs: true,
      payload: true,
      createdAt: true,
    },
  })

  if (!persisted) {
    throw new Error(`MEMOROS publication artifact not found for conversation ${conversationId}.`)
  }

  return readPersistedMemorosPublicationArtifactOrThrow(persisted)
}

function buildConversationTraceability(baseName: string, closeout: CloseoutEvidence) {
  return {
    executionTrailPath: closeout.executionTrailPath ?? relativize(getExecutionTrailPaths(baseName).jsonlPath),
    executionTrailMarkdownPath: closeout.executionTrailMarkdownPath ?? relativize(getExecutionTrailPaths(baseName).markdownPath),
    closeoutEvidencePath: relativize(path.join(CLOSEOUTS_DIR, `${baseName}.closeout.json`)),
    pendingArtifactBackupPath: closeout.pendingArtifactBackupPath ?? 'NOT_AVAILABLE',
  }
}

async function refreshPersistedHandoffForCompletedTask(taskId: string): Promise<void> {
  console.log(`[pmos-save] Refreshing persisted HANDOFF for completed task ${taskId}...`)

  const conversationArtifact = await prisma.conversationArtifact.findFirst({
    where: { taskId },
    orderBy: { timestamp: 'desc' },
    select: {
      id: true,
      conversationId: true,
      timestamp: true,
      project: true,
      taskId: true,
      scope: true,
      etap: true,
      subetap: true,
      summary: true,
      conversationType: true,
      importanceLevel: true,
      filesPath: true,
      flightRecordJson: true,
    },
  })

  if (!conversationArtifact) {
    throw new Error(`ConversationArtifact not found for task ${taskId}.`)
  }

  const artifact = reconstructFlightRecordFromDbOrThrow({
    conversationId: conversationArtifact.conversationId,
    flightRecordJson: conversationArtifact.flightRecordJson,
  })
  const baseName = buildArtifactBaseName(artifact)
  const closeoutPath = path.join(CLOSEOUTS_DIR, `${baseName}.closeout.json`)
  const closeoutResult = readJsonFileSafe<CloseoutEvidence>(closeoutPath)
  if (!closeoutResult.value) {
    throw new Error(closeoutResult.error ?? `Closeout evidence missing for task ${taskId}.`)
  }

  const closeout = closeoutResult.value
  if (closeout.closeoutState !== CloseoutState.CLOSEOUT_COMPLETE || closeout.pmosSaveStatus !== 'SUCCEEDED') {
    throw new Error(`Task ${taskId} is not lawfully complete enough for HANDOFF refresh.`)
  }

  const profile = resolveArtifactProjectProfile(artifact)

  const publicationArtifact = profile.memorosEnabled
    ? await readMemorosPublicationArtifactByConversationIdOrThrow(conversationArtifact.conversationId)
    : null
  if (publicationArtifact && publicationArtifact.status !== ArtifactStatus.DELIVERED) {
    throw new Error(`Task ${taskId} does not have a delivered MEMOROS publication artifact.`)
  }

  const phrPublicationStatus = readSuccessfulPhrPublicationStatusFromSidecar(
    path.join(PHR_PUBLICATIONS_DIR, `${baseName}.json`),
  )
  if (profile.phrRequiredForCloseout && !phrPublicationStatus) {
    throw new Error(`Task ${taskId} does not have a successful PHR publication sidecar.`)
  }

  const finalizationContext: HandoffFinalizationContext = {
    publicationArtifact,
    publicationAck: publicationArtifact?.payload.ack ?? null,
    pendingArtifactSlotFinal: fs.existsSync(PENDING_FILE) ? 'OCCUPIED' : 'CLEAR',
    memorosMode: profile.memorosMode,
    memorosAuditStatus: profile.memorosAuditStatus,
    phrPublicationStatus: phrPublicationStatus ?? 'NOT_ATTEMPTED',
    phrRequiredForCompletion: profile.phrRequiredForCloseout,
  }

  const refreshedHandoff = await persistGptHandoffArtifact({
    artifact,
    closeout,
    closeoutRef: relativize(closeoutPath),
    finalizationContext,
  })

  const mdPath = path.join(CONVERSATIONS_DIR, `${baseName}.md`)
  const jsonPath = path.join(CONVERSATIONS_DIR, `${baseName}.json`)
  const lockPath = path.join(CONVERSATIONS_DIR, `${baseName}.lock.json`)
  const integrityPath = path.join(CONVERSATIONS_DIR, `${baseName}.integrity.json`)
  writeConversationArtifactFiles({
    artifact,
    baseName,
    mdPath,
    jsonPath,
    integrityPath,
    lockPath,
    recoveryDir: QUARANTINE_DIR,
    handoff: refreshedHandoff,
    traceability: buildConversationTraceability(baseName, closeout),
  })

  console.log(`[pmos-save] ✓ Refreshed persisted HANDOFF: ${refreshedHandoff.id}`)
}

function buildMemorosPublicationArtifact(params: {
  conversationArtifact: PersistedConversationArtifactForPublication
  handoffArtifactId: string | null
  closeoutRef: string
  target: MemorosPublicationTargetSnapshot
  attemptedAt: string
  publishedAt: string | null
  ack: MemorosPublicationAck | null
  consumerReadiness: MemorosConsumerReadiness | null
  error: string | null
  status: ArtifactStatus
}): MemorosPublicationArtifactV1 {
  return {
    id: `${params.conversationArtifact.conversationId}:${ArtifactKind.PUBLICATION}:MEMOROS:v1`,
    artifactKind: ArtifactKind.PUBLICATION,
    artifactNature: ArtifactNature.DERIVED,
    version: 'v1',
    status: params.status,
    taskId: params.conversationArtifact.taskId ?? params.conversationArtifact.conversationId,
    conversationId: params.conversationArtifact.conversationId,
    createdAt: new Date().toISOString(),
    sourceRefs: [
      {
        sourceArtifactKind: ArtifactKind.CLOSEOUT,
        sourceArtifactRef: params.closeoutRef,
      },
      ...(params.handoffArtifactId
        ? [{
            sourceArtifactKind: ArtifactKind.HANDOFF,
            sourceArtifactRef: params.handoffArtifactId,
          }]
        : []),
    ],
    payload: {
      targetSystem: 'MEMOROS',
      endpoint: params.target.endpoint,
      projectId: params.target.projectId,
      attemptedAt: params.attemptedAt,
      publishedAt: params.publishedAt,
      sourceConversationArtifactId: params.conversationArtifact.id,
      sourceConversationId: params.conversationArtifact.conversationId,
      sourceHandoffArtifactId: params.handoffArtifactId,
      ack: params.ack,
      consumerReadiness: params.consumerReadiness,
      error: params.error,
    },
  }
}

function readPersistedMemorosPublicationArtifactOrThrow(row: {
  id: string
  artifactKind: PrismaArtifactKind
  artifactNature: PrismaArtifactNature
  version: string
  status: PrismaArtifactStatus
  taskId: string
  conversationId: string
  sourceRefs: Prisma.JsonValue
  payload: Prisma.JsonValue
  createdAt: Date
}) {
  return {
    id: row.id,
    artifactKind: row.artifactKind as unknown as ArtifactKind,
    artifactNature: row.artifactNature as unknown as ArtifactNature,
    version: row.version,
    status: row.status as unknown as ArtifactStatus,
    taskId: row.taskId,
    conversationId: row.conversationId,
    createdAt: row.createdAt.toISOString(),
    sourceRefs: row.sourceRefs as unknown as MemorosPublicationArtifactV1['sourceRefs'],
    payload: row.payload as unknown as MemorosPublicationPayloadV1,
  }
}

async function persistMemorosPublicationArtifact(params: {
  conversationArtifact: PersistedConversationArtifactForPublication
  handoffArtifactId: string | null
  closeoutRef: string
  target: MemorosPublicationTargetSnapshot
  attemptedAt: string
  publishedAt: string | null
  ack: MemorosPublicationAck | null
  consumerReadiness: MemorosConsumerReadiness | null
  error: string | null
  status: ArtifactStatus
}): Promise<MemorosPublicationArtifactV1> {
  const publicationArtifact = buildMemorosPublicationArtifact(params)

  const prismaStatus = publicationArtifact.status === ArtifactStatus.DELIVERED
    ? PrismaArtifactStatus.DELIVERED
    : publicationArtifact.status === ArtifactStatus.FAILED
      ? PrismaArtifactStatus.FAILED
      : PrismaArtifactStatus.GENERATED

  await prisma.artifact.upsert({
    where: { id: publicationArtifact.id },
    update: {
      artifactKind: PrismaArtifactKind.PUBLICATION,
      artifactNature: PrismaArtifactNature.DERIVED,
      version: publicationArtifact.version,
      status: prismaStatus,
      taskId: publicationArtifact.taskId,
      conversationId: publicationArtifact.conversationId,
      sourceRefs: publicationArtifact.sourceRefs as unknown as Prisma.InputJsonValue,
      payload: publicationArtifact.payload as unknown as Prisma.InputJsonValue,
    },
    create: {
      id: publicationArtifact.id,
      artifactKind: PrismaArtifactKind.PUBLICATION,
      artifactNature: PrismaArtifactNature.DERIVED,
      version: publicationArtifact.version,
      status: prismaStatus,
      taskId: publicationArtifact.taskId,
      conversationId: publicationArtifact.conversationId,
      sourceRefs: publicationArtifact.sourceRefs as unknown as Prisma.InputJsonValue,
      payload: publicationArtifact.payload as unknown as Prisma.InputJsonValue,
    },
  })

  const persisted = await prisma.artifact.findUnique({
    where: { id: publicationArtifact.id },
    select: {
      id: true,
      artifactKind: true,
      artifactNature: true,
      version: true,
      status: true,
      taskId: true,
      conversationId: true,
      sourceRefs: true,
      payload: true,
      createdAt: true,
    },
  })

  if (!persisted) {
    throw new Error(`MEMOROS publication artifact persistence failed: ${publicationArtifact.id} not found after upsert.`)
  }

  const persistedArtifact = readPersistedMemorosPublicationArtifactOrThrow(persisted)
  const { createdAt: _persistedCreatedAt, ...persistedComparable } = persistedArtifact
  const { createdAt: _expectedCreatedAt, ...expectedComparable } = publicationArtifact
  const parityDiffs = collectJsonDiffs(expectedComparable, persistedComparable, 'memorosPublicationArtifact')
  if (parityDiffs.length > 0) {
    throw new Error([
      `MEMOROS publication artifact parity failed for ${publicationArtifact.id}`,
      ...parityDiffs.map((diff) => `- ${diff}`),
    ].join('\n'))
  }

  return publicationArtifact
}

async function publishConversationArtifactToMemoros(params: {
  conversationArtifact: PersistedConversationArtifactForPublication
  handoffArtifactId: string
  closeoutRef: string
}): Promise<{ ack: MemorosPublicationAck; publicationArtifact: MemorosPublicationArtifactV1 }> {
  const config = getMemorosPublicationConfigOrThrow()
  const target = getMemorosPublicationTargetSnapshot()
  const attemptedAt = new Date().toISOString()

  await persistMemorosPublicationArtifact({
    conversationArtifact: params.conversationArtifact,
    handoffArtifactId: params.handoffArtifactId,
    closeoutRef: params.closeoutRef,
    target,
    attemptedAt,
    publishedAt: null,
    ack: null,
    consumerReadiness: null,
    error: null,
    status: ArtifactStatus.GENERATED,
  })

  const callbackUrl = getPmosMemorosKnowledgeReadyCallbackUrl()

  const response = await fetch(config.endpoint, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      projectId: config.projectId,
      callbackUrl,
      artifact: buildPmosConversationArtifactPublicationRecord(params.conversationArtifact),
    }),
  })

  const responseBody = await response.json().catch(() => null) as {
    ok?: boolean
    data?: MemorosPublicationAck
    error?: { code?: string; message?: string }
  } | null

  if (!response.ok || !responseBody?.ok || !responseBody.data) {
    const errorMessage = responseBody?.error?.message
      ?? `HTTP ${response.status} ${response.statusText || 'MEMOROS publication failed'}`
    throw new Error(`MEMOROS publication failed: ${errorMessage}`)
  }

  const ack = responseBody.data
  if (!ack.threadId || !ack.projectId || !ack.contractVersion || !ack.sourceTable || !ack.sourceRecordExternalId) {
    throw new Error('MEMOROS publication failed: response ACK is missing required fields.')
  }

  const publishedAt = new Date().toISOString()
  const consumerReadiness: MemorosConsumerReadiness = {
    consumer: 'MEMOROS',
    status: ack.consumerReadinessStatus === 'ready'
      ? 'ready'
      : ack.consumerReadinessStatus === 'failed'
        ? 'failed'
        : 'pending',
    knowledgeProcessingId: ack.knowledgeProcessingId,
    currentStage: ack.knowledgeProcessingStatus,
    threadId: ack.threadId,
    sourceRecordId: ack.sourceRecordId,
    projectId: ack.projectId,
    metrics: null,
    retrievalProbe: null,
    acknowledgedAt: null,
    error: null,
  }
  const publicationArtifact = await persistMemorosPublicationArtifact({
    conversationArtifact: params.conversationArtifact,
    handoffArtifactId: params.handoffArtifactId,
    closeoutRef: params.closeoutRef,
    target,
    attemptedAt,
    publishedAt,
    ack,
    consumerReadiness,
    error: null,
    status: ArtifactStatus.DELIVERED,
  })

  return { ack, publicationArtifact }
}

async function finalizeRuntimeContextCloseout(params: {
  artifact: FlightRecordV1
  conversationArtifactSnapshot: FlightRecordV1
  evidence: CloseoutEvidence
  baseName: string
  mdPath: string
  jsonPath: string
  integrityPath: string
  lockPath: string
  traceability: {
    executionTrailPath: string
    executionTrailMarkdownPath: string
    closeoutEvidencePath: string
    pendingArtifactBackupPath: string
  }
}): Promise<void> {
  const { artifact, conversationArtifactSnapshot, evidence, baseName, mdPath, jsonPath, integrityPath, lockPath, traceability } = params

  evidence.runtimeContextRefreshStatus = 'STARTED'
  evidence.runtimeContextRefreshStartedAt = new Date().toISOString()
  appendState(evidence, CloseoutState.RUNTIME_CONTEXT_REFRESH_STARTED)
  appendTrailEventSafe(baseName, artifact.metadata.taskId, ExecutionTrailEventType.RUNTIME_CONTEXT_REFRESH_STARTED, 'PMOS runtime-context refresh started from canonical PMOS authority.', {
    relatedCommands: ['cd apps/pmos && npm run pmos:context'],
    status: ExecutionTrailEventStatus.STARTED,
    source: 'pmos-save/runtime-context',
  })
  syncFactPreservationEvidence(baseName, evidence)
  writeJson(closeoutEvidencePath!, evidence)

  const snapshot = await readRuntimeAuthoritySnapshot(prisma)
  const runtimeContextContent = renderRuntimeAuthorityMarkdown(snapshot)
  const runtimeContextIntegrity = buildRuntimeAuthorityIntegrity(snapshot, runtimeContextContent)

  ensureDir(path.dirname(RUNTIME_CONTEXT_FILE))
  const runtimeRepair = repairRuntimeContextArtifacts({
    contextFilePath: RUNTIME_CONTEXT_FILE,
    integrityFilePath: RUNTIME_CONTEXT_INTEGRITY_FILE,
    recoveryDir: RUNTIME_RECOVERY_DIR,
    content: runtimeContextContent,
    integrity: runtimeContextIntegrity as unknown as Record<string, unknown>,
    label: baseName,
  })

  const persistedRuntimeIntegrity = readJsonFileSafe<IntegrityMetadata & { runtimeStateHash?: string }>(RUNTIME_CONTEXT_INTEGRITY_FILE)
  if (!persistedRuntimeIntegrity.value) {
    throw new Error(persistedRuntimeIntegrity.error ?? 'Runtime context integrity file missing after write.')
  }

  const verification = verifyTextIntegrity(
    fs.readFileSync(RUNTIME_CONTEXT_FILE, 'utf-8'),
    persistedRuntimeIntegrity.value,
  )

  evidence.runtimeContextRefreshCompletedAt = new Date().toISOString()
  evidence.runtimeContextPath = relativize(RUNTIME_CONTEXT_FILE)
  evidence.runtimeContextIntegrityPath = relativize(RUNTIME_CONTEXT_INTEGRITY_FILE)
  evidence.runtimeContextVerificationSource = 'PMOS runtime authority'
  evidence.runtimeContextIntegrityStatus = verification.status === 'FAIL' ? 'FAIL' : 'PASS'
  if (runtimeRepair.quarantinedPaths.length > 0) {
    evidence.factPreservationNotes.push(`runtime quarantine: ${runtimeRepair.quarantinedPaths.map(relativize).join(', ')}`)
  }

  if (!verification.valid) {
    evidence.runtimeContextRefreshStatus = 'FAILED'
    evidence.runtimeContextRefreshError = 'PMOS runtime-context integrity verification failed after write.'
    appendState(evidence, CloseoutState.RUNTIME_CONTEXT_REFRESH_FAILED)
    appendState(evidence, CloseoutState.RUNTIME_CONTEXT_VERIFICATION_FAILED)
    appendState(evidence, CloseoutState.CLOSEOUT_FAILED)
    appendState(evidence, CloseoutState.RECOVERY_REQUIRED)
    evidence.recoveryRequired = true
    evidence.recoveryReason = evidence.runtimeContextRefreshError
    evidence.manualRecoveryInstructions = [
      'Inspect apps/pmos/.context/runtime-context.md and its .integrity.json companion.',
      'Rerun cd apps/pmos && npm run pmos:context after resolving the integrity mismatch.',
      'Do not call task_complete. Task state is INCOMPLETE - RECOVERY REQUIRED.',
    ]
    appendTrailEventSafe(baseName, artifact.metadata.taskId, ExecutionTrailEventType.RUNTIME_CONTEXT_REFRESH_FAILED, 'PMOS runtime-context verification failed.', {
      details: { integrityStatus: verification.status, findings: verification.findings },
      relatedFiles: [evidence.runtimeContextPath, evidence.runtimeContextIntegrityPath].filter(Boolean) as string[],
      status: ExecutionTrailEventStatus.FAILED,
      severity: ExecutionTrailEventSeverity.ERROR,
      source: 'pmos-save/runtime-context',
    })
    syncFactPreservationEvidence(baseName, evidence)
    syncFlightRecordCompletionEvidence(artifact, evidence)
    writeConversationArtifactFiles({ artifact: conversationArtifactSnapshot, baseName, mdPath, jsonPath, integrityPath, lockPath, recoveryDir: QUARANTINE_DIR, traceability })
    writeJson(closeoutEvidencePath!, evidence)
    throw new Error(evidence.runtimeContextRefreshError)
  }

  evidence.runtimeContextRefreshStatus = 'SUCCEEDED'
  evidence.runtimeContextRefreshError = null
  appendState(evidence, CloseoutState.RUNTIME_CONTEXT_REFRESH_SUCCEEDED)
  appendState(evidence, CloseoutState.RUNTIME_CONTEXT_VERIFIED)
  evidence.recoveryRequired = false
  evidence.recoveryReason = null
  evidence.manualRecoveryInstructions = [
    'Runtime verification completed in PMOS.',
    'Do not call task_complete until HANDOFF publication succeeds and closeoutState = CLOSEOUT_COMPLETE.',
  ]

  appendTrailEventSafe(baseName, artifact.metadata.taskId, ExecutionTrailEventType.RUNTIME_CONTEXT_REFRESH_SUCCEEDED, 'PMOS runtime-context refresh succeeded.', {
    details: { runtimeContextPath: evidence.runtimeContextPath },
    relatedFiles: [evidence.runtimeContextPath, evidence.runtimeContextIntegrityPath].filter(Boolean) as string[],
    status: ExecutionTrailEventStatus.SUCCEEDED,
    source: 'pmos-save/runtime-context',
  })

  syncFactPreservationEvidence(baseName, evidence)
  syncFlightRecordCompletionEvidence(artifact, evidence)

  writeConversationArtifactFiles({ artifact: conversationArtifactSnapshot, baseName, mdPath, jsonPath, integrityPath, lockPath, recoveryDir: QUARANTINE_DIR, traceability })

  writeJson(closeoutEvidencePath!, evidence)
}


/** Production adapter also used by isolated PostgreSQL regression tests. */
export function createPublishedRecoveryOperations(params: {
  client: PrismaClient
  stateRoot: string
  profile: PmosProjectProfile
  taskId: string
  databaseIdentity?: () => Promise<void>
}): RecoveryOperations {
  const { client, stateRoot, profile, taskId } = params
  const local = (...parts: string[]) => path.join(stateRoot, ...parts)
  // Recovery uses the registration contract, even on databases without roadmap columns.
  const registrationSelect = {
    id: true,
    taskId: true,
    conversationId: true,
    project: true,
    workspace: true,
    gateSnapshot: true,
    status: true,
  } as const satisfies Prisma.PromptExecutionSelect
  let registration: Prisma.PromptExecutionGetPayload<{ select: typeof registrationSelect }> | null = null
  let persistedHandoffCreatedAt: string | null = null
  let memoros: MemorosPublicationArtifactV1 | null = null
  let publicationProof: PublishedProof | null = null
  const readHandoff = async (conversationId: string): Promise<GptHandoffArtifactV1 | null> => {
    const row = await client.artifact.findUnique({ where: { id: `${conversationId}:HANDOFF:v1` } })
    if (!row) return null
    const parsed = readPersistedHandoffArtifactOrThrow(row)
    const { createdAtDate: _date, ...handoff } = parsed
    return handoff
  }
  return {
    async load() {
      registration = await client.promptExecution.findUnique({ where: { taskId }, select: registrationSelect })
      if (!registration?.conversationId) throw new Error('Original task registration is missing.')
      const row = await client.conversationArtifact.findUnique({ where: { conversationId: registration.conversationId } })
      if (!row?.flightRecordJson) throw new Error('Original ConversationArtifact is not durably persisted.')
      const handoff = await readHandoff(row.conversationId)
      persistedHandoffCreatedAt = handoff?.createdAt ?? null
      return { registrationStatus: registration.status, artifact: reconstructFlightRecordFromDbOrThrow({ conversationId: row.conversationId, flightRecordJson: row.flightRecordJson }), handoff }
    },
    async assertIdentity(state) {
      if (!registration?.project
        || requirePmosProjectProfile(registration.project).projectKey !== profile.projectKey
        || registration.workspace !== (state.artifact.metadata as unknown as { workspace: string }).workspace
        || state.artifact.metadata.taskId !== taskId
        || normalizePmosProjectName(state.artifact.metadata.project) !== profile.projectName) {
        throw new Error('Recovery registration/project/workspace identity mismatch.')
      }
      assertTaskConversationBinding(registration.project, taskId, state.artifact.metadata.conversationId, registration.gateSnapshot, state.artifact.metadata.hostConversationId)
      assertPmosCloseoutIdentity(state.artifact.metadata.project, registration.project, registration.gateSnapshot, (state.artifact.metadata as unknown as { targetEnvironment?: string }).targetEnvironment)
      if (params.databaseIdentity) await params.databaseIdentity()
      else {
        const rows = await client.$queryRaw<Array<{ current_database: string }>>`SELECT current_database()`
        assertDatabaseIdentity(rows[0]?.current_database ?? '', profile.projectName, process.env.DATABASE_URL)
      }
      if (profile.memorosEnabled) {
        const row = await client.artifact.findUnique({ where: { id: `${state.artifact.metadata.conversationId}:PUBLICATION:MEMOROS:v1` } })
        if (!row || row.status !== PrismaArtifactStatus.DELIVERED) throw new Error('Required MEMOROS delivery is not verified; published PHR cannot bypass it.')
        memoros = readPersistedMemorosPublicationArtifactOrThrow(row)
        if (!memoros.payload.ack?.threadId || memoros.taskId !== taskId) throw new Error('MEMOROS acknowledgement does not match this task.')
      }
    },
    verifyOriginalArchive(artifact) {
      const base = buildArtifactBaseName(artifact)
      const stem = local('.pmos/conversations', base)
      const archived = readJsonFileSafe<FlightRecordV1>(`${stem}.json`).value
      const integrity = readJsonFileSafe<IntegrityMetadata>(`${stem}.integrity.json`).value
      const lock = readJsonFileSafe<ArtifactLockMetadata>(`${stem}.lock.json`).value
      if (!archived || !integrity || !lock || !sameRecoverySource(artifact, archived) || !verifyObjectIntegrity(archived, integrity).valid || !verifyArtifactLock(archived, lock).valid || validateConversationArtifactSet(stem).status !== 'PASS' || validateExecutionTrail(base, stateRoot).status !== ExecutionTrailStatus.PRESENT) throw new Error('Original local archive/lock/source verification failed.')
    },
    buildHandoff(artifact, closeout, pending) {
      if (!publicationProof) throw new Error('A verified existing publication is required before HANDOFF finalization.')
      const handoff = createGptHandoffArtifact({
        artifact,
        closeout,
        closeoutRef: `apps/pmos/.pmos/recovery/closeouts/${buildArtifactBaseName(artifact)}.closeout.json`,
        createdAt: persistedHandoffCreatedAt ?? new Date(artifact.metadata.timestamp).toISOString(),
        finalizationContext: buildHandoffFinalizationContext({ profile, pendingArtifactSlotFinal: pending, phrPublicationStatus: 'IDEMPOTENT', publicationArtifact: memoros, publicationAck: memoros?.payload.ack ?? null }),
      })
      handoff.payload.currentState = [...(handoff.payload.currentState ?? []), 'PHR_PUBLICATION_ACK = VERIFIED_EXISTING', `PHR_PUBLICATION_ID = ${publicationProof.publicationId}`, `PHR_PUBLICATION_COMMIT = ${publicationProof.commitSha}`, `PHR_BUNDLE_HASH = ${publicationProof.bundleHash}`]
      return handoff
    },
    acknowledge(proof, base) {
      publicationProof = proof
      const sidecarPath = local('.pmos/recovery/phr-publications', `${base}.json`)
      const existing = readJsonFileSafe<{ status: string; commitSha: string; verification?: { bundleHash: string; sourceSha256: string; verifiedAt: string } }>(sidecarPath).value
      if (existing?.verification && (existing.commitSha !== proof.commitSha || existing.verification.bundleHash !== proof.bundleHash || existing.verification.sourceSha256 !== proof.sourceSha256)) throw new Error('The accepted publication proof is immutable; another binding cannot replace it.')
      if (existing?.status === 'IDEMPOTENT' && existing.commitSha === proof.commitSha && existing.verification?.bundleHash === proof.bundleHash && existing.verification.sourceSha256 === proof.sourceSha256) {
        proof.verifiedAt = existing.verification.verifiedAt
        return
      }
      const result = { status: 'IDEMPOTENT' as const, retryable: false, bundlePath: proof.bundlePath, manifestPath: proof.manifestPath, commitSha: proof.commitSha, publicationId: proof.publicationId, taskId, artifactCount: 5, repositoryPath: process.env.PHR_REPOSITORY_PATH ?? null, error: null, verification: { mode: 'VERIFIED_EXISTING', bundleHash: proof.bundleHash, sourceSha256: proof.sourceSha256, verifiedAt: proof.verifiedAt, conversationId: proof.conversationId } }
      writePhrPublicationSidecar({ sidecarPath, result, attemptedAt: proof.verifiedAt, closeoutRef: `apps/pmos/.pmos/recovery/closeouts/${base}.closeout.json`, handoffArtifactId: `${proof.conversationId}:HANDOFF:v1`, conversationArtifactPath: `apps/pmos/.pmos/conversations/${base}.json` })
      const acknowledged = readJsonFileSafe<typeof result>(sidecarPath).value
      if (acknowledged?.status !== 'IDEMPOTENT' || acknowledged.commitSha !== proof.commitSha || acknowledged.verification?.bundleHash !== proof.bundleHash || acknowledged.publicationId !== proof.publicationId) throw new Error('Verified publication acknowledgement readback failed.')
    },
    async persist(artifact, closeout, handoff) {
      const validation = validateGptHandoffArtifact(handoff)
      if (!validation.valid) throw new Error(validation.errors.join('; '))
      await client.$transaction(async tx => {
        const row = await tx.conversationArtifact.findUnique({ where: { conversationId: artifact.metadata.conversationId } })
        if (!row?.flightRecordJson || !sameRecoverySource(row.flightRecordJson as unknown as FlightRecordV1, artifact)) throw new Error('Original database source changed during recovery.')
        const currentHandoff = await tx.artifact.findUnique({ where: { id: handoff.id } })
        if (currentHandoff && (currentHandoff.taskId !== taskId || currentHandoff.conversationId !== artifact.metadata.conversationId || currentHandoff.artifactKind !== PrismaArtifactKind.HANDOFF)) throw new Error('Another task owns the HANDOFF identity.')
        const context = buildHandoffFinalizationContext({ profile, pendingArtifactSlotFinal: (handoff.payload.currentState ?? []).some(line => line === 'PENDING_ARTIFACT_SLOT_FINAL = CLEAR') ? 'CLEAR' : 'OCCUPIED', phrPublicationStatus: 'IDEMPOTENT', publicationArtifact: memoros, publicationAck: memoros?.payload.ack ?? null })
        const projection = buildConversationArtifactProjection(artifact, `apps/pmos/.pmos/conversations/${buildArtifactBaseName(artifact)}.md`, artifact, closeout, context)
        if (!isDeepStrictEqual(row.flightRecordJson, artifact) || row.summary !== projection.summary) await tx.conversationArtifact.update({ where: { id: row.id }, data: projection })
        const data = { artifactKind: PrismaArtifactKind.HANDOFF, artifactNature: PrismaArtifactNature.DERIVED, version: handoff.version, status: PrismaArtifactStatus.GENERATED, taskId, conversationId: handoff.conversationId, sourceRefs: handoff.sourceRefs as unknown as Prisma.InputJsonValue, payload: handoff.payload as unknown as Prisma.InputJsonValue, copyReadyText: handoff.payload.copyReadyText }
        if (!currentHandoff) await tx.artifact.create({ data: { ...data, id: handoff.id, createdAt: new Date(handoff.createdAt) } })
        else if (!isDeepStrictEqual(currentHandoff.payload, handoff.payload) || !isDeepStrictEqual(currentHandoff.sourceRefs, handoff.sourceRefs)) await tx.artifact.update({ where: { id: handoff.id }, data })
      })
      const record = await client.conversationArtifact.findUnique({ where: { conversationId: artifact.metadata.conversationId } })
      if (!isDeepStrictEqual(record?.flightRecordJson, artifact) || !isDeepStrictEqual(await readHandoff(artifact.metadata.conversationId), handoff)) throw new Error('Recovery PostgreSQL readback failed.')
    },
    writeArchive(artifact, closeout, handoff, base) {
      const stem = local('.pmos/conversations', base)
      writeConversationArtifactFiles({ artifact, baseName: base, mdPath: `${stem}.md`, jsonPath: `${stem}.json`, integrityPath: `${stem}.integrity.json`, lockPath: `${stem}.lock.json`, recoveryDir: local('.pmos/recovery/quarantine'), operationsDirectory: local('.pmos/recovery/operations'), handoff, traceability: { closeoutEvidencePath: `apps/pmos/.pmos/recovery/closeouts/${base}.closeout.json`, pendingArtifactBackupPath: closeout.pendingArtifactBackupPath, executionTrailPath: `apps/pmos/.pmos/conversations/logs/${base}.execution-trail.jsonl`, executionTrailMarkdownPath: `apps/pmos/.pmos/conversations/logs/${base}.execution-trail.md` } })
    },
    async refreshRuntime() {
      const snapshot = await readRuntimeAuthoritySnapshot(client)
      const content = renderRuntimeAuthorityMarkdown(snapshot)
      const integrity = buildRuntimeAuthorityIntegrity(snapshot, content)
      const result = repairRuntimeContextArtifacts({ contextFilePath: local('.context/runtime-context.md'), integrityFilePath: local('.context/runtime-context.integrity.json'), recoveryDir: local('.pmos/recovery/runtime'), content, integrity: integrity as unknown as Record<string, unknown>, label: `published-recovery:${taskId}` })
      if (!result.verificationPassed) throw new Error('PMOS runtime context refresh failed.')
    },
    runtimeValid() {
      const content = local('.context/runtime-context.md')
      const integrity = readJsonFileSafe<IntegrityMetadata>(local('.context/runtime-context.integrity.json')).value
      return fs.existsSync(content) && Boolean(integrity && verifyTextIntegrity(fs.readFileSync(content, 'utf8'), integrity).valid)
    },
    async completeRegistration() {
      if (!registration) throw new Error('Original registration was not loaded.')
      const row = await client.promptExecution.findUnique({
        where: { id: registration.id },
        select: { id: true, taskId: true, conversationId: true, status: true },
      })
      if (row?.status === 'completed') return
      if (!row || !['running','queued'].includes(row.status) || row.taskId !== taskId || row.conversationId !== registration.conversationId) throw new Error('Registration ownership changed.')
      const completed = await client.conversationArtifact.findUnique({ where: { conversationId: row.conversationId! } })
      const flight = completed?.flightRecordJson as unknown as FlightRecordV1
      if (!flight || flight.completionEvidence.closeoutState !== 'CLOSEOUT_COMPLETE') throw new Error('Final conversation evidence is not persisted.')
      await client.promptExecution.update({
        where: { id: row.id },
        data: {
          status: 'completed',
          completedAt: new Date(),
          executionSummary: flight.analysis.executionSummary,
          changedFiles: [...new Set([...flight.actions.artifactsCreated, ...flight.actions.artifactsModified])],
          blockers: flight.findings.blockers.join('\n') || null,
          nextSteps: flight.actions.recommendations.join('\n') || null,
        },
        select: { id: true },
      })
    },
    appendCompleted(base) {
      const events = readExecutionTrailEvents(base, stateRoot)
      for (const type of [ExecutionTrailEventType.HANDOFF_PUBLICATION_SUCCEEDED, ExecutionTrailEventType.CLOSEOUT_COMPLETED, ExecutionTrailEventType.TASK_COMPLETED]) if (!events.some(event => event.eventType === type && event.taskId === taskId)) appendExecutionTrailEvent({ baseName: base, taskId, eventType: type, actor: 'pmos', source: 'pmos-save/published-recovery', summary: 'Existing PHR verified; missing canonical PMOS finalization completed without publication.', status: ExecutionTrailEventStatus.SUCCEEDED }, stateRoot)
    },
    trailComplete(base) { return readExecutionTrailEvents(base, stateRoot).some(event => event.taskId === taskId && event.eventType === ExecutionTrailEventType.TASK_COMPLETED) },
  }
}

async function main() {
  const args = parseArgs()
  assertDatabaseUrl('pmos:save')
  console.log('[pmos-save] Starting PMOS persistence routine...')

  if (args.recoveryTaskId) {
    if (!args.publicationCommit || !args.publicationBundle) throw new Error('Published recovery requires exact --publication-commit and --publication-bundle.')
    const stateRoot = path.resolve(args.recoveryStateRoot ?? path.join(SG_DEV_ROOT, 'apps/pmos'))
    const profile = resolvePmosProjectProfile({ projectName: process.env.PMOS_PROJECT_NAME ?? '' })
    const repositoryRoot = path.resolve(stateRoot, '../..')
    const remote = (await import('node:child_process')).execFileSync('git', ['remote', 'get-url', 'origin'], { cwd: repositoryRoot, encoding: 'utf8' }).trim()
    if (!new RegExp('^(https://github\\.com/|git@github\\.com:)' + profile.repository.slug + '(\\.git)?$','i').test(remote) || fs.realpathSync(stateRoot) !== stateRoot || !stateRoot.endsWith('/apps/pmos')) throw new Error('Recovery state root is not the registered repository PMOS workspace.')
    const phrRoot = process.env.PHR_REPOSITORY_PATH ?? ''
    const phrRemote = (await import('node:child_process')).execFileSync('git', ['remote', 'get-url', 'origin'], { cwd: phrRoot, encoding: 'utf8' }).trim()
    if (!/^(https:\/\/github\.com\/|git@github\.com:)profitia\/project-history-repository(?:\.git)?$/i.test(phrRemote)) throw new Error('Wrong production PHR authority.')
    const operations = createPublishedRecoveryOperations({ client: prisma, stateRoot, profile, taskId: args.recoveryTaskId })
    const result = await resumePublishedCloseout({ stateRoot, repositoryPath: phrRoot, commitSha: args.publicationCommit, bundlePath: args.publicationBundle, projectKey: profile.projectKey, taskId: args.recoveryTaskId, operations })
    console.log(JSON.stringify({ status: result.status, taskId: args.recoveryTaskId, publicationId: result.proof.publicationId, publicationCommit: result.proof.commitSha, publication: 'VERIFIED_EXISTING', bundleHash: result.proof.bundleHash }, null, 2))
    return
  }
  if (args.refreshHandoffTaskId) {
    await refreshPersistedHandoffForCompletedTask(args.refreshHandoffTaskId)
    console.log('[pmos-save] PMOS handoff refresh COMPLETE.')
    return
  }

  // 1. Preflight the pending artifact handoff surface.
  ensurePendingArtifactReady(args)

  const raw = fs.readFileSync(PENDING_FILE, 'utf-8')
  try {
    artifact = JSON.parse(raw)
  } catch (error) {
    ensureDir(QUARANTINE_DIR)
    const quarantinedPending = quarantineTextArtifact(PENDING_FILE, QUARANTINE_DIR, 'corrupt-pending-artifact')
    console.error('[pmos-save] ❌ CORRUPT PENDING ARTIFACT: pending-artifact.json is not valid JSON.')
    console.error(`[pmos-save]    Parse error: ${(error as Error).message}`)
    if (quarantinedPending) {
      console.error(`[pmos-save]    Quarantined copy: ${relativize(quarantinedPending)}`)
    }
    console.error('[pmos-save]    Fix or replace pending-artifact.json, then rerun npm run pmos:save.')
    process.exit(1)
  }
  if (!artifact) {
    throw new Error('Pending artifact payload is empty.')
  }
  artifact = normalizePendingArtifact(artifact)
  const projectProfile = resolveArtifactProjectProfile(artifact)
  const executionRegistration = await prisma.promptExecution.findUnique({
    where: { taskId: artifact.metadata.taskId },
    select: {
      id: true,
      conversationId: true,
      project: true,
      gateSnapshot: true,
      status: true,
    },
  })
  if (!executionRegistration) {
    throw new Error(`PMOS_BEGIN_GATE failed: no pmos:begin registration exists for task ${artifact.metadata.taskId}.`)
  }
  if (executionRegistration.conversationId !== artifact.metadata.conversationId) {
    throw new Error(`PMOS_BEGIN_GATE failed: conversation identity does not match task ${artifact.metadata.taskId}.`)
  }
  assertTaskConversationBinding(
    executionRegistration.project ?? '',
    artifact.metadata.taskId,
    artifact.metadata.conversationId,
    executionRegistration.gateSnapshot,
    artifact.metadata.hostConversationId,
  )
  if (normalizePmosProjectName(executionRegistration.project ?? '') !== projectProfile.projectName) {
    throw new Error(`PMOS_BEGIN_GATE failed: project identity does not match task ${artifact.metadata.taskId}.`)
  }
  assertPmosCloseoutIdentity(
    String(artifact.metadata.project), executionRegistration.project ?? '', executionRegistration.gateSnapshot,
    (artifact.metadata as unknown as Record<string, unknown>).targetEnvironment,
  )
  const databaseRows = await prisma.$queryRaw<Array<{ current_database: string }>>`SELECT current_database()`
  assertDatabaseIdentity(databaseRows[0]?.current_database ?? '', executionRegistration.project ?? '', process.env.DATABASE_URL)
  if (!['queued', 'running'].includes(executionRegistration.status)) {
    throw new Error(`PMOS_BEGIN_GATE failed: registration status ${executionRegistration.status} cannot enter closeout.`)
  }
  artifact.contextLinks = {
    ...(artifact.contextLinks ?? {}),
    promptExecutionIds: [...new Set([...(artifact.contextLinks?.promptExecutionIds ?? []), executionRegistration.id])],
  }

  const normalizedPendingArtifactPayload = createCanonicalFlightRecordPayload(artifact)
  const canonicalizationErrors = validateCanonicalizedMetadata(artifact)
  baseName = buildArtifactBaseName(artifact)

  ensureDir(PENDING_BACKUP_DIR)
  ensureDir(FAILED_ARTIFACTS_DIR)
  ensureDir(QUARANTINE_DIR)
  ensureDir(CLOSEOUTS_DIR)
  ensureDir(OPERATIONS_DIR)
  ensureDir(RUNTIME_RECOVERY_DIR)

  console.log(`[pmos-save] Artifact: ${artifact.metadata.conversationId}`)
  console.log(`[pmos-save] Task: ${artifact.metadata.taskId}`)
  console.log(`[pmos-save] PMOS begin registration: ${executionRegistration.id}`)
  console.log(`[pmos-save] Project: ${projectProfile.projectName}`)
  console.log(`[pmos-save] MEMOROS mode: ${projectProfile.memorosMode}`)
  const legacyPlanningContext = readLegacyPlanningContext(artifact.metadata as Record<string, unknown>)
  console.log(`[pmos-save] Legacy ETAP compatibility: ${legacyPlanningContext.etap ?? '<none>'}`)

  // ── Acquire advisory lock (prevents concurrent pmos-save for same artifact) ─
  acquireAdvisoryLock(artifact.metadata.conversationId)

  const orphanReplayDetected = (
    !fs.existsSync(ACTIVE_CLOSEOUT_FILE)
    && hasCompletedExecutionTrail(baseName)
    && hasMatchingPendingArtifactBackup(baseName, artifact)
    && hasSynchronizedCompletedCloseout(baseName)
  )

  if (orphanReplayDetected) {
    fs.unlinkSync(PENDING_FILE)
    await prisma.promptExecution.update({
      where: { id: executionRegistration.id },
      data: { status: 'completed', completedAt: new Date() },
      select: { id: true },
    })
    console.log('[pmos-save] ✓ Reconciled orphaned pending-artifact from completed closeout evidence')
    console.log('[pmos-save] ✓ Cleared pending-artifact.json')
    releaseAdvisoryLock()
    console.log('[pmos-save] PMOS persistence COMPLETE.')
    return
  }

  pendingBackupPath = path.join(PENDING_BACKUP_DIR, `${baseName}__backup_${buildRecoverySuffix()}.json`)
  closeoutEvidencePath = path.join(CLOSEOUTS_DIR, `${baseName}.closeout.json`)
  evidence = createInitialEvidence(pendingBackupPath)
  writeJson(closeoutEvidencePath, evidence)

  atomicCopyFile(PENDING_FILE, pendingBackupPath, {
    label: `pending-backup:${baseName}`,
    journalPath: path.join(OPERATIONS_DIR, `${baseName}.pending-backup.json`),
  })
  appendState(evidence, CloseoutState.PENDING_ARTIFACT_CREATED)
  writeJson(closeoutEvidencePath, evidence)
  bootstrapExecutionTrail(baseName, artifact)
  appendTrailEventSafe(baseName, artifact.metadata.taskId, ExecutionTrailEventType.PENDING_ARTIFACT_CREATED, 'Pending artifact created and backed up before PMOS save.', {
    details: { pendingArtifactBackupPath: relativize(pendingBackupPath) },
    status: ExecutionTrailEventStatus.SUCCEEDED,
  })

  // ── GOV-3-2 Hard Governance Validation ─────────────────────────────────────
  // PMOS enforces execution-domain legality and preserves foreign metadata as payload.
  console.log('[pmos-save] Running governance validation (GOV-3-2)...')
  const validation = validatePendingArtifact(artifact)
  appendState(evidence, CloseoutState.PMOS_SAVE_STARTED)
  evidence.pmosSaveStatus = 'STARTED'
  evidence.pmosSaveStartedAt = new Date().toISOString()
  syncFactPreservationEvidence(baseName, evidence)
  writeJson(closeoutEvidencePath, evidence)
  appendTrailEventSafe(baseName, artifact.metadata.taskId, ExecutionTrailEventType.PMOS_SAVE_STARTED, 'PMOS save started.', {
    relatedCommands: ['cd apps/pmos && npm run pmos:save'],
    status: ExecutionTrailEventStatus.STARTED,
  })

  if (!validation.valid) {
    const hardErrors = validation.errors

    if (hardErrors.length > 0) {
      const quarantinePath = copyToRecoveryTarget(
        pendingBackupPath,
        QUARANTINE_DIR,
        `${baseName}__validation-failed_${buildRecoverySuffix()}.json`,
      )
      evidence.pmosSaveStatus = 'FAILED'
      evidence.pmosSaveError = hardErrors.join(' | ')
      evidence.recoveryRequired = true
      evidence.recoveryReason = 'Pending artifact failed governance validation.'
      evidence.manualRecoveryInstructions = [
        'Fix pending-artifact.json and rerun cd apps/pmos && npm run pmos:save.',
        `Inspect backup: ${relativize(pendingBackupPath)}.`,
        quarantinePath ? `Inspect quarantine copy: ${relativize(quarantinePath)}.` : 'Quarantine copy unavailable.',
        'Do not call task_complete. Task state is INCOMPLETE — RECOVERY REQUIRED.',
      ]
      appendState(evidence, CloseoutState.PMOS_SAVE_FAILED)
      appendState(evidence, CloseoutState.RECOVERY_REQUIRED)
      syncFactPreservationEvidence(baseName, evidence)
      writeJson(closeoutEvidencePath, evidence)
      appendTrailEventSafe(baseName, artifact.metadata.taskId, ExecutionTrailEventType.PMOS_SAVE_FAILED, 'PMOS save failed governance validation.', {
        details: { errors: hardErrors },
        status: ExecutionTrailEventStatus.FAILED,
        severity: ExecutionTrailEventSeverity.ERROR,
      })
      appendTrailEventSafe(baseName, artifact.metadata.taskId, ExecutionTrailEventType.TASK_INCOMPLETE, 'Task incomplete because PMOS save governance validation failed.', {
        details: { recoveryRequired: true },
        status: ExecutionTrailEventStatus.INCOMPLETE,
        severity: ExecutionTrailEventSeverity.ERROR,
      })
      console.error('\n[pmos-save] ❌ GOVERNANCE FAIL — invalid artifact:')
      hardErrors.forEach((e) => console.error(`  → ${e}`))
      console.error('\n[pmos-save] Fix pending-artifact.json before retrying.')
      console.error('[pmos-save] Run: npm run audit:governance to see full report.')
      throw new Error(`Governance validation failed: ${hardErrors.join(' | ')}`)
    }

  }

  if (canonicalizationErrors.length > 0) {
    const quarantinePath = copyToRecoveryTarget(
      pendingBackupPath,
      QUARANTINE_DIR,
      `${baseName}__canonicalization-failed_${buildRecoverySuffix()}.json`,
    )
    evidence.pmosSaveStatus = 'FAILED'
    evidence.pmosSaveError = canonicalizationErrors.join(' | ')
    evidence.recoveryRequired = true
    evidence.recoveryReason = 'Pending artifact normalization did not resolve to canonical PMOS metadata.'
    evidence.manualRecoveryInstructions = [
      'Fix the non-canonical metadata values in pending-artifact.json and rerun cd apps/pmos && npm run pmos:save.',
      `Inspect backup: ${relativize(pendingBackupPath)}.`,
      quarantinePath ? `Inspect quarantine copy: ${relativize(quarantinePath)}.` : 'Quarantine copy unavailable.',
      'Do not call task_complete. Task state is INCOMPLETE — RECOVERY REQUIRED.',
    ]
    appendState(evidence, CloseoutState.PMOS_SAVE_FAILED)
    appendState(evidence, CloseoutState.RECOVERY_REQUIRED)
    syncFactPreservationEvidence(baseName, evidence)
    writeJson(closeoutEvidencePath, evidence)
    appendTrailEventSafe(baseName, artifact.metadata.taskId, ExecutionTrailEventType.PMOS_SAVE_FAILED, 'Pending artifact normalization did not resolve to canonical PMOS metadata.', {
      details: { errors: canonicalizationErrors },
      status: ExecutionTrailEventStatus.FAILED,
      severity: ExecutionTrailEventSeverity.ERROR,
    })
    appendTrailEventSafe(baseName, artifact.metadata.taskId, ExecutionTrailEventType.TASK_INCOMPLETE, 'Task incomplete because PMOS normalization did not resolve to canonical metadata.', {
      details: { recoveryRequired: true },
      status: ExecutionTrailEventStatus.INCOMPLETE,
      severity: ExecutionTrailEventSeverity.ERROR,
    })
    console.error('\n[pmos-save] ❌ CANONICALIZATION FAIL — normalized metadata is still non-canonical:')
    canonicalizationErrors.forEach((error) => console.error(`  → ${error}`))
    throw new Error(`Canonicalization validation failed: ${canonicalizationErrors.join(' | ')}`)
  }
  appendState(evidence, CloseoutState.PENDING_ARTIFACT_VALIDATED)
  writeJson(closeoutEvidencePath, evidence)
  console.log('[pmos-save] ✓ Governance validation passed.')

  // 2. Write auxiliary archive artifacts first. Postgres remains the only
  // canonical source of truth, but helper artifacts can be generated before the
  // final DB upsert as long as DB persistence stays fail-closed.
  if (!fs.existsSync(CONVERSATIONS_DIR)) {
    fs.mkdirSync(CONVERSATIONS_DIR, { recursive: true })
  }

  const mdPath = path.join(CONVERSATIONS_DIR, `${baseName}.md`)
  const jsonPath = path.join(CONVERSATIONS_DIR, `${baseName}.json`)
  const lockPath = path.join(CONVERSATIONS_DIR, `${baseName}.lock.json`)
  const integrityPath = path.join(CONVERSATIONS_DIR, `${baseName}.integrity.json`)
  console.log(`[pmos-save] Artifact filename base: ${baseName}`)
  const conversationMdPath = `apps/pmos/.pmos/conversations/${buildArtifactBaseName(artifact)}.md`

  const trailPaths = getExecutionTrailPaths(baseName)
  // Phase D — Immutable artifact lock: if lock already exists, verify before overwriting
  if (fs.existsSync(lockPath)) {
    const existingLock = JSON.parse(fs.readFileSync(lockPath, 'utf-8'))
    const lockResult = verifyArtifactLock(artifact, existingLock)
    if (!lockResult.valid) {
      evidence.pmosSaveStatus = 'FAILED'
      evidence.pmosSaveError = 'Immutable artifact violation — artifact content changed since lock.'
      evidence.recoveryRequired = true
      evidence.recoveryReason = 'Artifact content changed after immutable lock.'
      appendState(evidence, CloseoutState.PMOS_SAVE_FAILED)
      appendState(evidence, CloseoutState.RECOVERY_REQUIRED)
      writeJson(closeoutEvidencePath, evidence)
      console.error(`[pmos-save] ❌ IMMUTABLE ARTIFACT VIOLATION: artifact ${artifact.metadata.conversationId} has been mutated since lock`)
      console.error(`[pmos-save]   Expected hash: ${existingLock.integrityHash}`)
      console.error(`[pmos-save]   Actual hash:   ${lockResult.computedHash}`)
      console.error(`[pmos-save]   Locked since:  ${existingLock.immutableSince}`)
      throw new Error('Immutable artifact violation')
    }
    console.log(`[pmos-save] ✓ Immutable artifact lock verified (no mutation)`)
  }

  const traceability = {
    executionTrailPath: relativize(trailPaths.jsonlPath),
    executionTrailMarkdownPath: relativize(trailPaths.markdownPath),
    closeoutEvidencePath: relativize(closeoutEvidencePath),
    pendingArtifactBackupPath: relativize(pendingBackupPath),
  }

  syncFlightRecordCompletionEvidence(artifact, evidence)
  writeConversationArtifactFiles({ artifact, baseName, mdPath, jsonPath, integrityPath, lockPath, recoveryDir: QUARANTINE_DIR, traceability })
  syncPendingArtifactSnapshot(artifact)

  console.log(`[pmos-save] ✓ .md artifact: ${mdPath}`)
  console.log(`[pmos-save] ✓ .json artifact: ${jsonPath}`)
  console.log(`[pmos-save] ✓ .integrity.json: ${integrityPath}`)
  console.log(`[pmos-save] ✓ .lock.json: ${lockPath}`)

  evidence.pmosSaveConversationMdPath = relativize(mdPath)
  evidence.pmosSaveConversationJsonPath = relativize(jsonPath)
  evidence.pmosSaveIntegrityPath = relativize(integrityPath)
  evidence.pmosSaveLockPath = relativize(lockPath)
  evidence.pmosSaveArtifactPaths = [
    evidence.pmosSaveConversationMdPath,
    evidence.pmosSaveConversationJsonPath,
    evidence.pmosSaveIntegrityPath,
    evidence.pmosSaveLockPath,
  ]

  const archiveCheck = validateConversationArtifactSet(path.join(CONVERSATIONS_DIR, baseName))
  evidence.archiveCompletenessStatus = archiveCheck.status
  evidence.archiveCompletenessErrors = archiveCheck.issues.map((issue) => `${issue.severity}: ${issue.message}`)
  appendTrailEventSafe(baseName, artifact.metadata.taskId, ExecutionTrailEventType.ARTIFACT_CREATED, 'Conversation archive artifacts written.', {
    relatedFiles: [relativize(mdPath), relativize(jsonPath), relativize(integrityPath), relativize(lockPath)],
    status: ExecutionTrailEventStatus.SUCCEEDED,
  })

  if (archiveCheck.status !== 'PASS') {
    evidence.pmosSaveStatus = 'PARTIAL'
    evidence.recoveryRequired = true
    evidence.recoveryReason = 'Archive completeness check did not pass for the freshly written artifact.'
    evidence.manualRecoveryInstructions = [
      'Inspect the freshly written archive artifact and sidecars.',
      'Run npm run recovery:check-archive -- --base ' + baseName,
      'Do not delete pending-artifact.json. Task state is INCOMPLETE — RECOVERY REQUIRED.',
    ]
    appendState(evidence, CloseoutState.PMOS_SAVE_PARTIAL)
    appendState(evidence, CloseoutState.CLOSEOUT_PARTIAL)
    appendState(evidence, CloseoutState.RECOVERY_REQUIRED)
    syncFactPreservationEvidence(baseName, evidence)
    writeJson(closeoutEvidencePath, evidence)
    appendTrailEventSafe(baseName, artifact.metadata.taskId, ExecutionTrailEventType.PMOS_SAVE_FAILED, 'Archive completeness check did not pass for the freshly written artifact.', {
      details: { archiveCompletenessStatus: archiveCheck.status, archiveCompletenessErrors: evidence.archiveCompletenessErrors },
      status: ExecutionTrailEventStatus.PARTIAL,
      severity: ExecutionTrailEventSeverity.ERROR,
    })
    throw new Error(`Archive completeness check ${archiveCheck.status}`)
  }

  evidence.pmosSaveStatus = 'SUCCEEDED'
  evidence.pmosSaveCompletedAt = new Date().toISOString()
  evidence.recoveryRequired = false
  evidence.recoveryReason = null
  evidence.manualRecoveryInstructions = [
    'Continue closeout with PMOS-owned runtime-context finalization inside pmos-save.',
    'Do not call task_complete until closeoutState = CLOSEOUT_COMPLETE.',
  ]
  appendState(evidence, CloseoutState.PMOS_SAVE_SUCCEEDED)
  appendTrailEventSafe(baseName, artifact.metadata.taskId, ExecutionTrailEventType.PMOS_SAVE_SUCCEEDED, 'PMOS save succeeded and archive artifacts passed completeness check.', {
    details: { archiveCompletenessStatus: archiveCheck.status },
    relatedFiles: evidence.pmosSaveArtifactPaths,
    status: ExecutionTrailEventStatus.SUCCEEDED,
  })
  syncFactPreservationEvidence(baseName, evidence)
  syncFlightRecordCompletionEvidence(artifact, evidence)

  writeConversationArtifactFiles({ artifact, baseName, mdPath, jsonPath, integrityPath, lockPath, traceability })
  syncPendingArtifactSnapshot(artifact)

  // 3. Persist the final canonical FlightRecordV1 to Postgres.
  let canonicalFlightRecordPayload = createCanonicalFlightRecordPayload(artifact)
  const pendingArtifactSharedDiffs = collectJsonDiffs(
    stripCompletionEvidence(normalizedPendingArtifactPayload),
    stripCompletionEvidence(canonicalFlightRecordPayload),
    'pendingArtifact',
  )
  if (pendingArtifactSharedDiffs.length > 0) {
    throw new Error([
      `PendingArtifact parity failed for ${artifact.metadata.conversationId}`,
      ...pendingArtifactSharedDiffs.map((diff) => `- ${diff}`),
    ].join('\n'))
  }

  const closeoutCompletionDiffs = collectJsonDiffs(
    canonicalFlightRecordPayload.completionEvidence,
    projectFlightRecordCompletionEvidence(evidence),
    'completionEvidence',
  )
  if (closeoutCompletionDiffs.length > 0) {
    throw new Error([
      `Closeout completion evidence drift detected for ${artifact.metadata.conversationId}`,
      ...closeoutCompletionDiffs.map((diff) => `- ${diff}`),
    ].join('\n'))
  }

  const jsonMirrorBeforeDb = readConversationJsonArtifactOrThrow(jsonPath)
  const preDbMirrorDiffs = collectJsonDiffs(canonicalFlightRecordPayload, jsonMirrorBeforeDb, 'conversationJsonMirror')
  if (preDbMirrorDiffs.length > 0) {
    throw new Error([
      `Conversation JSON mirror drift detected before DB persistence for ${artifact.metadata.conversationId}`,
      ...preDbMirrorDiffs.map((diff) => `- ${diff}`),
    ].join('\n'))
  }

  const persistenceProjection = buildConversationArtifactProjection(artifact, conversationMdPath, canonicalFlightRecordPayload, evidence)
  const mutableProjection = buildConversationArtifactMutableProjection(artifact, conversationMdPath, evidence)
  const relationCreateWrites = buildConversationArtifactRelationCreateWrites(artifact)
  const relationUpdateWrites = buildConversationArtifactRelationUpdateWrites(artifact)
  const existing = await prisma.conversationArtifact.findUnique({
    where: { conversationId: artifact.metadata.conversationId },
    select: {
      id: true,
      conversationId: true,
      flightRecordJson: true,
    },
  })

  if (existing) {
    if (existing.flightRecordJson != null) {
      const immutableSnapshotDiffs = collectJsonDiffs(canonicalFlightRecordPayload, existing.flightRecordJson)
      if (immutableSnapshotDiffs.length > 0) {
        const immutableSharedDiffs = collectJsonDiffs(
          stripCompletionEvidence(canonicalFlightRecordPayload),
          stripCompletionEvidence(existing.flightRecordJson as unknown as FlightRecordV1),
        )

        if (immutableSharedDiffs.length > 0) {
          throw new Error([
            `Immutable flightRecordJson violation for ${artifact.metadata.conversationId}`,
            'ConversationArtifact already contains a canonical PMOS snapshot and the incoming save would change it.',
            ...immutableSnapshotDiffs.map((diff) => `- ${diff}`),
          ].join('\n'))
        }

        canonicalFlightRecordPayload = existing.flightRecordJson as unknown as FlightRecordV1
        writeConversationArtifactFiles({ artifact: canonicalFlightRecordPayload, baseName, mdPath, jsonPath, integrityPath, lockPath, traceability })
        syncPendingArtifactSnapshot(canonicalFlightRecordPayload)
      }

      const updated = await prisma.conversationArtifact.update({
        where: { conversationId: artifact.metadata.conversationId },
        data: {
          ...mutableProjection,
          ...relationUpdateWrites,
        },
      })
      persistedDbRecordId = updated.id
    } else {
      const updated = await prisma.conversationArtifact.update({
        where: { conversationId: artifact.metadata.conversationId },
        data: {
          ...persistenceProjection,
          ...relationUpdateWrites,
        },
      })
      persistedDbRecordId = updated.id
    }
  } else {
    const created = await prisma.conversationArtifact.create({
      data: {
        conversationId: artifact.metadata.conversationId,
        ...persistenceProjection,
        ...relationCreateWrites,
      },
    })
    persistedDbRecordId = created.id
  }

  evidence.pmosSaveDbRecordId = persistedDbRecordId
  writeJson(closeoutEvidencePath, evidence)

  const persistedRecord = await prisma.conversationArtifact.findUnique({
    where: { conversationId: artifact.metadata.conversationId },
    select: {
      id: true,
      conversationId: true,
      timestamp: true,
      project: true,
      taskId: true,
      scope: true,
      etap: true,
      subetap: true,
      conversationType: true,
      importanceLevel: true,
      userPrompt: true,
      llmResponse: true,
      summary: true,
      filesPath: true,
      flightRecordJson: true,
    },
  })

  if (!persistedRecord) {
    throw new Error(`DB read-back failed for ${artifact.metadata.conversationId}`)
  }

  persistedConversationArtifactForPublication = persistedRecord

  const saveIntegrityDiffs = collectJsonDiffs(canonicalFlightRecordPayload, persistedRecord.flightRecordJson)
  if (saveIntegrityDiffs.length > 0) {
    throw new Error([
      `Save integrity validation failed for ${artifact.metadata.conversationId}`,
      ...saveIntegrityDiffs.map((diff) => `- ${diff}`),
    ].join('\n'))
  }

  const dbScalarParityDiffs = collectJsonDiffs(
    projectCanonicalFlightRecordScalarParity(
      canonicalFlightRecordPayload,
      conversationMdPath,
      buildConversationArtifactSummary(canonicalFlightRecordPayload, evidence),
    ),
    projectConversationArtifactScalarParity(persistedRecord),
    'conversationArtifactRow',
  )
  if (dbScalarParityDiffs.length > 0) {
    throw new Error([
      `ConversationArtifact scalar parity failed for ${artifact.metadata.conversationId}`,
      ...dbScalarParityDiffs.map((diff) => `- ${diff}`),
    ].join('\n'))
  }

  const reconstructedFlightRecord = reconstructFlightRecordFromDbOrThrow(persistedRecord)
  const postDbMirrorDiffs = collectJsonDiffs(canonicalFlightRecordPayload, readConversationJsonArtifactOrThrow(jsonPath), 'conversationJsonMirror')
  if (postDbMirrorDiffs.length > 0) {
    throw new Error([
      `Conversation JSON mirror drift detected after DB persistence for ${artifact.metadata.conversationId}`,
      ...postDbMirrorDiffs.map((diff) => `- ${diff}`),
    ].join('\n'))
  }

  console.log('[pmos-save] ✓ DB record persisted.')
  writeJson(closeoutEvidencePath, evidence)

  writeJson(ACTIVE_CLOSEOUT_FILE, {
    conversationId: artifact.metadata.conversationId,
    taskId: artifact.metadata.taskId,
    closeoutEvidencePath: relativize(closeoutEvidencePath),
    createdAt: new Date().toISOString(),
  })

  await finalizeRuntimeContextCloseout({
    artifact,
    conversationArtifactSnapshot: canonicalFlightRecordPayload,
    evidence,
    baseName,
    mdPath,
    jsonPath,
    integrityPath,
    lockPath,
    traceability,
  })

  const postCloseoutMirrorDiffs = collectJsonDiffs(canonicalFlightRecordPayload, readConversationJsonArtifactOrThrow(jsonPath), 'conversationJsonMirror')
  if (postCloseoutMirrorDiffs.length > 0) {
    throw new Error([
      `Conversation JSON mirror drift detected after runtime-context closeout for ${artifact.metadata.conversationId}`,
      ...postCloseoutMirrorDiffs.map((diff) => `- ${diff}`),
    ].join('\n'))
  }

  evidence.handoffPublicationStatus = 'STARTED'
  evidence.handoffPublicationStartedAt = new Date().toISOString()
  evidence.handoffPublicationError = null
  appendState(evidence, CloseoutState.HANDOFF_PUBLICATION_STARTED)
  appendTrailEventSafe(
    baseName,
    artifact.metadata.taskId,
    ExecutionTrailEventType.HANDOFF_PUBLICATION_STARTED,
    projectProfile.memorosEnabled
      ? 'MEMOROS publication started after PMOS runtime verification passed.'
      : 'PHR publication gate started after PMOS runtime verification passed.',
    {
    details: { closeoutState: evidence.closeoutState },
    status: ExecutionTrailEventStatus.STARTED,
    source: 'pmos-save/handoff',
    },
  )
  if (!projectProfile.memorosEnabled) {
    appendFactPreservationNote(evidence, projectProfile.memorosAuditStatus)
  }
  syncFactPreservationEvidence(baseName, evidence)
  syncFlightRecordCompletionEvidence(artifact, evidence)
  writeConversationArtifactFiles({ artifact: canonicalFlightRecordPayload, baseName, mdPath, jsonPath, integrityPath, lockPath, traceability })
  syncPendingArtifactSnapshot(canonicalFlightRecordPayload)
  writeJson(closeoutEvidencePath, evidence)

  let persistedHandoff: GptHandoffArtifactV1 | null = null
  let phrOnlyPublicationCandidate: { closeout: CloseoutEvidence; handoff: GptHandoffArtifactV1 } | null = null
  if (projectProfile.memorosEnabled) {
    persistedHandoff = await persistGptHandoffArtifact({
      artifact,
      closeout: evidence,
      closeoutRef: relativize(closeoutEvidencePath),
    })
    persistedHandoffArtifactForPublication = persistedHandoff

    appendTrailEventSafe(baseName, artifact.metadata.taskId, ExecutionTrailEventType.ARTIFACT_CREATED, 'GPT handoff artifact generated from finalized closeout state.', {
      details: {
        artifactKind: ArtifactKind.HANDOFF,
        artifactId: persistedHandoff.id,
        closeoutState: evidence.closeoutState,
      },
      status: ExecutionTrailEventStatus.SUCCEEDED,
      source: 'pmos-save/handoff',
    })
  } else {
    phrOnlyPublicationCandidate = buildPhrOnlyPublicationCandidate({
      artifact,
      closeout: evidence,
      projectProfile,
      closeoutRef: relativize(closeoutEvidencePath),
      pendingArtifactSlotFinal: 'OCCUPIED',
    })
    appendTrailEventSafe(baseName, artifact.metadata.taskId, ExecutionTrailEventType.ARTIFACT_CREATED, `Prepared canonical ${projectProfile.projectKey} closeout candidate for the required PHR publication gate.`, {
      details: {
        artifactKind: ArtifactKind.HANDOFF,
        artifactId: phrOnlyPublicationCandidate.handoff.id,
        closeoutState: phrOnlyPublicationCandidate.closeout.closeoutState,
      },
      status: ExecutionTrailEventStatus.SUCCEEDED,
      source: 'pmos-save/handoff',
    })
  }

  const memorosPublicationAttempt = await runMemorosPublicationIfEnabled(projectProfile, async () => publishConversationArtifactToMemoros({
    conversationArtifact: persistedConversationArtifactForPublication,
    handoffArtifactId: persistedHandoff?.id ?? null,
    closeoutRef: relativize(closeoutEvidencePath),
  }))
  const memorosPublication = memorosPublicationAttempt.result

  if (persistedHandoff) {
    writeConversationArtifactFiles({
      artifact: canonicalFlightRecordPayload,
      baseName,
      mdPath,
      jsonPath,
      integrityPath,
      lockPath,
      recoveryDir: QUARANTINE_DIR,
      handoff: persistedHandoff,
      traceability,
    })

    const postHandoffMirrorDiffs = collectJsonDiffs(canonicalFlightRecordPayload, readConversationJsonArtifactOrThrow(jsonPath), 'conversationJsonMirror')
    if (postHandoffMirrorDiffs.length > 0) {
      throw new Error([
        `Conversation JSON mirror drift detected after GPT handoff persistence for ${artifact.metadata.conversationId}`,
        ...postHandoffMirrorDiffs.map((diff) => `- ${diff}`),
      ].join('\n'))
    }
  }
  if (memorosPublication) {
    evidence.handoffPublicationStatus = 'SUCCEEDED'
    evidence.handoffPublicationCompletedAt = new Date().toISOString()
    evidence.handoffPublicationError = null
    appendState(evidence, CloseoutState.HANDOFF_PUBLICATION_SUCCEEDED)

    appendTrailEventSafe(baseName, artifact.metadata.taskId, ExecutionTrailEventType.ARTIFACT_CREATED, 'MEMOROS publication record persisted after import ACK.', {
      details: {
        artifactKind: ArtifactKind.PUBLICATION,
        artifactId: memorosPublication.publicationArtifact.id,
        closeoutState: evidence.closeoutState,
        threadId: memorosPublication.ack.threadId,
        sourceRecordId: memorosPublication.ack.sourceRecordId,
      },
      status: ExecutionTrailEventStatus.SUCCEEDED,
      source: 'pmos-save/handoff',
    })
    appendTrailEventSafe(baseName, artifact.metadata.taskId, ExecutionTrailEventType.HANDOFF_PUBLICATION_SUCCEEDED, 'MEMOROS acknowledged publication after Thread and SourceRecord persistence.', {
      details: {
        artifactId: memorosPublication.publicationArtifact.id,
        closeoutState: evidence.closeoutState,
        threadId: memorosPublication.ack.threadId,
        sourceRecordId: memorosPublication.ack.sourceRecordId,
        alreadyImported: memorosPublication.ack.alreadyImported,
      },
      status: ExecutionTrailEventStatus.SUCCEEDED,
      source: 'pmos-save/handoff',
    })
    appendState(evidence, CloseoutState.CLOSEOUT_COMPLETE)
    evidence.closeoutCompletedAt = new Date().toISOString()
    evidence.recoveryRequired = false
    evidence.recoveryReason = null
    evidence.manualRecoveryInstructions = ['Closeout completed in PMOS. No recovery action required.']
  }

  let phrPublicationResult: { attempted: boolean; attemptedAt: string | null; result: PhrPublicationResult | null }
  if (!projectProfile.memorosEnabled) {
    phrPublicationResult = publishPhrPublicationOnCompletedCloseout({
      artifact: canonicalFlightRecordPayload,
      handoff: phrOnlyPublicationCandidate?.handoff ?? null,
      closeout: phrOnlyPublicationCandidate?.closeout ?? evidence,
      closeoutRef: relativize(closeoutEvidencePath),
      conversationArtifactPath: relativize(jsonPath),
      sidecarPath: path.join(PHR_PUBLICATIONS_DIR, `${baseName}.json`),
      repositoryPath: process.env.PHR_REPOSITORY_PATH ?? '',
    })

    const publicationOutcome = applyPhrOnlyPublicationOutcome({
      evidence,
      publication: {
        status: phrPublicationResult.result?.status ?? 'FAILED',
        error: phrPublicationResult.result?.error ?? 'PHR publication did not return a completion result.',
      },
      projectName: projectProfile.projectName,
    })

    if (!publicationOutcome.canCompleteTask) {
      appendTrailEventSafe(baseName, artifact.metadata.taskId, ExecutionTrailEventType.HANDOFF_PUBLICATION_FAILED, `PHR publication failed for ${projectProfile.projectKey} profile with MEMOROS disabled.`, {
        details: { error: evidence.handoffPublicationError, phrStatus: phrPublicationResult.result?.status ?? 'FAILED' },
        status: ExecutionTrailEventStatus.FAILED,
        severity: ExecutionTrailEventSeverity.ERROR,
        source: 'pmos-save/handoff',
      })
      throw new Error(evidence.handoffPublicationError)
    }

    appendTrailEventSafe(baseName, artifact.metadata.taskId, ExecutionTrailEventType.HANDOFF_PUBLICATION_SUCCEEDED, `PHR publication satisfied ${projectProfile.projectKey} closeout with MEMOROS disabled by project profile.`, {
      details: { phrStatus: phrPublicationResult.result?.status ?? 'FAILED', auditStatus: projectProfile.memorosAuditStatus },
      status: ExecutionTrailEventStatus.SUCCEEDED,
      source: 'pmos-save/handoff',
    })
  } else {
    phrPublicationResult = { attempted: false, attemptedAt: null, result: null }
  }

  syncFactPreservationEvidence(baseName, evidence)
  if (!projectProfile.memorosEnabled) {
    appendFactPreservationNote(evidence, projectProfile.memorosAuditStatus)
  }
  syncFlightRecordCompletionEvidence(artifact, evidence)

  canonicalFlightRecordPayload = createCanonicalFlightRecordPayload(artifact)

  if (projectProfile.memorosEnabled) {
    const spendGuruRequiredPhr = publishRequiredSpendGuruPhrBeforePendingClear({
      pendingArtifactPath: PENDING_FILE,
      artifact: canonicalFlightRecordPayload,
      closeout: evidence,
      closeoutRef: relativize(closeoutEvidencePath),
      conversationArtifactPath: relativize(jsonPath),
      sidecarPath: path.join(PHR_PUBLICATIONS_DIR, `${baseName}.json`),
      repositoryPath: process.env.PHR_REPOSITORY_PATH ?? '',
      projectProfile,
      publicationArtifact: memorosPublication?.publicationArtifact ?? null,
      publicationAck: memorosPublication?.ack ?? null,
    })
    phrPublicationResult = spendGuruRequiredPhr.publication
    const publicationOutcome = applyRequiredPhrPublicationOutcome({
      evidence,
      publication: {
        status: phrPublicationResult.result?.status ?? 'FAILED',
        error: phrPublicationResult.result?.error ?? 'PHR publication did not return a completion result.',
      },
      projectName: projectProfile.projectName,
    })
    if (!publicationOutcome.canCompleteTask) {
      writeJson(closeoutEvidencePath, evidence)
      throw new Error(evidence.recoveryReason ?? 'Required PHR publication failed.')
    }
    fs.unlinkSync(PENDING_FILE)
  } else {
    fs.unlinkSync(PENDING_FILE)
  }
  console.log('[pmos-save] ✓ Cleared pending-artifact.json')

  const finalHandoffContext = buildHandoffFinalizationContext({
    profile: projectProfile,
    publicationArtifact: memorosPublication?.publicationArtifact ?? null,
    publicationAck: memorosPublication?.ack ?? null,
    pendingArtifactSlotFinal: 'CLEAR',
    phrPublicationStatus: phrPublicationResult.result?.status ?? 'NOT_ATTEMPTED',
  })

  const finalPersistenceProjection = buildConversationArtifactProjection(
    artifact,
    conversationMdPath,
    canonicalFlightRecordPayload,
    evidence,
    finalHandoffContext,
  )

  await prisma.conversationArtifact.update({
    where: { conversationId: artifact.metadata.conversationId },
    data: {
      ...finalPersistenceProjection,
      ...relationUpdateWrites,
    },
  })

  const refreshedHandoff = await persistGptHandoffArtifact({
    artifact,
    closeout: evidence,
    closeoutRef: relativize(closeoutEvidencePath),
    finalizationContext: finalHandoffContext,
  })
  persistedHandoffArtifactForPublication = refreshedHandoff

  writeJson(closeoutEvidencePath, evidence)
  writeConversationArtifactFiles({
    artifact: canonicalFlightRecordPayload,
    baseName,
    mdPath,
    jsonPath,
    integrityPath,
    lockPath,
    recoveryDir: QUARANTINE_DIR,
    handoff: refreshedHandoff,
    traceability,
  })
  syncPendingArtifactSnapshot(canonicalFlightRecordPayload)

  if (phrPublicationResult.attempted) {
    if (phrPublicationResult.result && isSuccessfulPhrPublicationStatus(phrPublicationResult.result.status)) {
      console.log(`[pmos-save] ✓ PHR publication ${phrPublicationResult.result.status.toLowerCase()} for ${artifact.metadata.conversationId}`)
    } else if (phrPublicationResult.result) {
      console.warn(`[pmos-save] ⚠️  PHR publication ${phrPublicationResult.result.status.toLowerCase()} for ${artifact.metadata.conversationId}: ${phrPublicationResult.result.error ?? 'unknown error'}`)
    }
  }

  appendTrailEventSafe(baseName, artifact.metadata.taskId, ExecutionTrailEventType.CLOSEOUT_COMPLETED, 'Closeout completed after PMOS save, runtime verification, and required downstream handoff publication all passed.', {
    details: { closeoutState: evidence.closeoutState, handoffPublicationStatus: evidence.handoffPublicationStatus },
    relatedFiles: [traceability.closeoutEvidencePath, evidence.runtimeContextPath, evidence.runtimeContextIntegrityPath].filter(Boolean) as string[],
    status: ExecutionTrailEventStatus.SUCCEEDED,
    source: 'pmos-save/handoff',
  })
  appendTrailEventSafe(baseName, artifact.metadata.taskId, ExecutionTrailEventType.TASK_COMPLETED, 'Task completed only after PMOS persistence, runtime verification, and required downstream handoff publication succeeded.', {
    details: {
      closeoutState: evidence.closeoutState,
      runtimeContextIntegrityStatus: evidence.runtimeContextIntegrityStatus,
      handoffPublicationStatus: evidence.handoffPublicationStatus,
    },
    status: ExecutionTrailEventStatus.SUCCEEDED,
    source: 'pmos-save/handoff',
  })

  await prisma.promptExecution.update({
    where: { id: executionRegistration.id },
    data: {
      status: 'completed',
      completedAt: new Date(),
      executionSummary: artifact.analysis.executionSummary,
      changedFiles: [...new Set([...artifact.actions.artifactsCreated, ...artifact.actions.artifactsModified])],
      blockers: artifact.findings.blockers.join('\n') || null,
      nextSteps: artifact.actions.recommendations.join('\n') || null,
    },
    select: { id: true },
  })

  if (fs.existsSync(ACTIVE_CLOSEOUT_FILE)) {
    fs.unlinkSync(ACTIVE_CLOSEOUT_FILE)
  }

  // 5. Release advisory lock
  releaseAdvisoryLock()

  console.log('[pmos-save] PMOS persistence COMPLETE.')
}

const isDirectExecution = typeof process.argv[1] === 'string'
  && import.meta.url === pathToFileURL(process.argv[1]).href

if (isDirectExecution) {
  main()
    .catch((e) => {
      const error = e as Error
      if (artifact && evidence && closeoutEvidencePath) {
        if (persistedConversationArtifactForPublication && evidence.handoffPublicationStatus === 'STARTED' && resolveArtifactProjectProfile(artifact).memorosEnabled) {
        void persistMemorosPublicationArtifact({
          conversationArtifact: persistedConversationArtifactForPublication,
          handoffArtifactId: persistedHandoffArtifactForPublication?.id ?? null,
          closeoutRef: relativize(closeoutEvidencePath),
          target: getMemorosPublicationTargetSnapshot(),
          attemptedAt: evidence.handoffPublicationStartedAt ?? new Date().toISOString(),
          publishedAt: null,
          ack: null,
          error: error.message,
          status: ArtifactStatus.FAILED,
        }).catch((publicationPersistenceError) => {
          console.error(`[pmos-save] Failed to persist MEMOROS publication failure state: ${(publicationPersistenceError as Error).message}`)
        })
      }

        const recoveryCopy = copyToRecoveryTarget(
          pendingBackupPath ?? PENDING_FILE,
          evidence.pmosSaveStatus === 'FAILED' ? QUARANTINE_DIR : FAILED_ARTIFACTS_DIR,
          `${baseName}__recovery_${buildRecoverySuffix()}.json`,
        )

        if (evidence.pmosSaveStatus !== 'PARTIAL' && evidence.pmosSaveStatus !== 'FAILED') {
          evidence.pmosSaveStatus = persistedDbRecordId || evidence.pmosSaveConversationMdPath ? 'PARTIAL' : 'FAILED'
        }
        if (evidence.handoffPublicationStatus === 'STARTED') {
          evidence.handoffPublicationStatus = 'FAILED'
          evidence.handoffPublicationCompletedAt = new Date().toISOString()
          evidence.handoffPublicationError = error.message
          appendState(evidence, CloseoutState.HANDOFF_PUBLICATION_FAILED)
          appendTrailEventSafe(baseName, artifact.metadata.taskId, ExecutionTrailEventType.HANDOFF_PUBLICATION_FAILED, 'Required downstream handoff publication failed or did not complete.', {
            details: { error: error.message },
            status: ExecutionTrailEventStatus.FAILED,
            severity: ExecutionTrailEventSeverity.ERROR,
          })
        }
        if (!evidence.pmosSaveError) evidence.pmosSaveError = error.message
        evidence.recoveryRequired = true
        if (!evidence.recoveryReason) evidence.recoveryReason = error.message
        evidence.manualRecoveryInstructions = [
          'Inspect the closeout evidence sidecar and archive paths recorded in recovery/closeouts.',
          pendingBackupPath ? `Restore or inspect backup: ${relativize(pendingBackupPath)}.` : 'Pending-artifact backup unavailable.',
          recoveryCopy ? `Inspect recovery copy: ${relativize(recoveryCopy)}.` : 'Recovery copy unavailable.',
          'Do not call task_complete. Task state is INCOMPLETE — RECOVERY REQUIRED.',
        ]

        if (evidence.pmosSaveStatus === 'PARTIAL') {
          appendState(evidence, CloseoutState.PMOS_SAVE_PARTIAL)
          appendState(evidence, CloseoutState.CLOSEOUT_PARTIAL)
        } else {
          appendState(evidence, CloseoutState.PMOS_SAVE_FAILED)
          appendState(evidence, CloseoutState.CLOSEOUT_FAILED)
        }
        appendState(evidence, CloseoutState.RECOVERY_REQUIRED)
        appendTrailEventSafe(baseName, artifact.metadata.taskId, ExecutionTrailEventType.PMOS_SAVE_FAILED, 'PMOS save failed or produced a partial result.', {
          details: { error: error.message, pmosSaveStatus: evidence.pmosSaveStatus },
          status: evidence.pmosSaveStatus === 'PARTIAL' ? ExecutionTrailEventStatus.PARTIAL : ExecutionTrailEventStatus.FAILED,
          severity: ExecutionTrailEventSeverity.ERROR,
        })
        appendTrailEventSafe(baseName, artifact.metadata.taskId, ExecutionTrailEventType.RECOVERY_REQUIRED, 'Recovery required after PMOS save failure or partial state.', {
          details: { recoveryReason: evidence.recoveryReason },
          status: ExecutionTrailEventStatus.BLOCKED,
          severity: ExecutionTrailEventSeverity.CRITICAL,
        })
        appendTrailEventSafe(baseName, artifact.metadata.taskId, ExecutionTrailEventType.TASK_INCOMPLETE, 'Task incomplete because PMOS closeout did not complete.', {
          details: { closeoutEvidencePath: closeoutEvidencePath ? relativize(closeoutEvidencePath) : null },
          status: ExecutionTrailEventStatus.INCOMPLETE,
          severity: ExecutionTrailEventSeverity.ERROR,
        })
        syncFactPreservationEvidence(baseName, evidence)
        writeJson(closeoutEvidencePath, evidence)
      }

      console.error('[pmos-save] FATAL:', e)
      releaseAdvisoryLock()
      process.exit(1)
    })
    .finally(() => prisma.$disconnect())
}
