import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import test from 'node:test'

import { ArtifactKind, ArtifactNature, ArtifactStatus, CloseoutState, createArtifactLock, hashObject, verifyArtifactLock } from '../../../packages/governance/src'

import {
  applyRequiredPhrPublicationOutcome,
  applyPhrOnlyPublicationOutcome,
  applySrmPhrPublicationOutcome,
  buildConversationArtifactSummary,
  buildPhrPublicationReadyHandoff,
  buildPhrOnlyPublicationCandidate,
  buildSrmPhrPublicationCandidate,
  normalizePendingArtifact,
  projectCanonicalFlightRecordScalarParity,
  publishRequiredSpendGuruPhrBeforePendingClear,
} from './pmos-save'

test('normalizing a persisted artifact with absent optional metadata preserves its immutable hash', () => {
  const persisted = {
    metadata: {
      conversationId: 'pmos-task-v2:example',
      taskId: 'SG2-RECOVERY-EXAMPLE',
      project: 'SpendGuru 2.0',
      workspace: 'SG-dev',
      scope: 'implementation',
      timestamp: '2026-09-23T06:51:46.535Z',
      targetEnvironment: 'development',
    },
    task: { originalTaskRequest: 'Recover a completed PHR publication' },
    analysis: { executionSummary: 'Work completed', reasoningSummary: 'Evidence verified' },
    findings: { findings: [], blockers: [], residualRisks: [] },
    decisions: { decisions: [] },
    actions: { recommendations: [], validationsExecuted: [], validationsNotExecuted: [], artifactsCreated: [], artifactsModified: [] },
    result: { finalStatus: 'SUCCESS' },
    completionEvidence: { runtimeContextRefreshStatus: 'NOT_STARTED' },
  } as never
  const lock = createArtifactLock(persisted)
  const normalized = normalizePendingArtifact(JSON.parse(JSON.stringify(persisted)))

  assert.equal(hashObject(normalized), lock.integrityHash)
  assert.equal(verifyArtifactLock(normalized, lock).valid, true)
  assert.equal(Object.hasOwn(normalized.metadata, 'conversationType'), false)
  assert.equal(Object.hasOwn(normalized.metadata, 'importanceLevel'), false)
})
import { buildPhrPublicationInput, publishPhrPublicationOnCompletedCloseout, writePhrPublicationAttempt } from '../src/lib/pmos/phr-publication'
import { DEFAULT_PMOS_PROJECT_NAME, resolvePmosProjectProfile } from '../src/lib/pmos/project-profile'

function runGit(cwd: string, args: string[]) {
  const result = spawnSync('git', args, { cwd, encoding: 'utf8' })
  if (result.status !== 0) {
    throw new Error(result.stderr || result.stdout || `git ${args.join(' ')} failed`)
  }
}

function createHistoryLayoutPhrRepo(_originRemote: string) {
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'pmos-phr-history-layout-'))
  const repoPath = path.join(tempRoot, 'phr')
  const originPath = path.join(tempRoot, 'profitia', 'project-history-repository.git')

  fs.mkdirSync(path.dirname(originPath), { recursive: true })
  runGit(tempRoot, ['init', '--bare', originPath])
  runGit(tempRoot, ['init', repoPath])
  runGit(repoPath, ['config', 'user.email', 'phr-test@example.com'])
  runGit(repoPath, ['config', 'user.name', 'PHR Test'])

  fs.mkdirSync(path.join(repoPath, 'scripts'), { recursive: true })
  fs.mkdirSync(path.join(repoPath, 'schemas'), { recursive: true })
  fs.mkdirSync(path.join(repoPath, 'history'), { recursive: true })
  fs.writeFileSync(path.join(repoPath, 'history', 'README.md'), 'history\n', 'utf8')
  fs.writeFileSync(path.join(repoPath, 'schemas', 'publication-manifest-v1.schema.json'), '{}\n', 'utf8')
  fs.writeFileSync(path.join(repoPath, 'scripts', 'publish-bundle.mjs'), [
    '#!/usr/bin/env node',
    'import { execFileSync } from "node:child_process"',
    'import fs from "node:fs"',
    'import path from "node:path"',
    'import { createHash } from "node:crypto"',
    'const inputIndex = process.argv.indexOf("--input")',
    'if (inputIndex === -1 || !process.argv[inputIndex + 1]) {',
    '  console.error("Missing --input")',
    '  process.exit(1)',
    '}',
    'const publication = JSON.parse(fs.readFileSync(process.argv[inputIndex + 1], "utf8"))',
    'const slug = String(publication.publicationId).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")',
    'const stamp = new Date(publication.publishedAt).toISOString().replace(/\\.\\d{3}Z$/, "Z").replace("T", "-").replace(/:/g, "-")',
    'const date = new Date(publication.publishedAt)',
    'const yyyy = String(date.getUTCFullYear())',
    'const mm = String(date.getUTCMonth() + 1).padStart(2, "0")',
    'const dd = String(date.getUTCDate()).padStart(2, "0")',
    'const historyRoot = path.join(process.env.PHR_REPOSITORY_PATH, "history", yyyy, mm, dd, `${stamp}__${slug}`)',
    'const fingerprint = createHash("sha256").update(JSON.stringify(publication)).digest("hex")',
    'const fingerprintPath = path.join(historyRoot, "fingerprint.json")',
    'const manifestPath = path.join(historyRoot, "manifest.json")',
    'if (!fs.existsSync(historyRoot)) {',
    '  fs.mkdirSync(historyRoot, { recursive: true })',
    '  fs.writeFileSync(fingerprintPath, JSON.stringify({ fingerprint }, null, 2))',
    '  fs.writeFileSync(manifestPath, JSON.stringify({ fingerprint, publicationId: publication.publicationId }, null, 2))',
    '  execFileSync("git", ["add", "."], { cwd: process.env.PHR_REPOSITORY_PATH })',
    '  execFileSync("git", ["commit", "-m", `Publish ${publication.publicationId}`], { cwd: process.env.PHR_REPOSITORY_PATH })',
    '  execFileSync("git", ["push", "origin", "HEAD:main"], { cwd: process.env.PHR_REPOSITORY_PATH })',
    '  const commitSha = execFileSync("git", ["rev-parse", "HEAD"], { cwd: process.env.PHR_REPOSITORY_PATH, encoding: "utf8" }).trim()',
    '  console.log(JSON.stringify({ status: "PUBLISHED", bundlePath: historyRoot, manifestPath, commitSha, publicationId: publication.publicationId, taskId: publication.taskId, artifactCount: publication.artifacts.length }))',
    '  process.exit(0)',
    '}',
    'const existing = JSON.parse(fs.readFileSync(fingerprintPath, "utf8")).fingerprint',
    'if (existing === fingerprint) {',
    '  const commitSha = execFileSync("git", ["rev-parse", "HEAD"], { cwd: process.env.PHR_REPOSITORY_PATH, encoding: "utf8" }).trim()',
    '  console.log(JSON.stringify({ status: "IDEMPOTENT", bundlePath: historyRoot, manifestPath, commitSha, publicationId: publication.publicationId, taskId: publication.taskId, artifactCount: publication.artifacts.length }))',
    '  process.exit(0)',
    '}',
    'console.error("Bundle conflict detected for immutable publication input")',
    'process.exit(1)',
  ].join('\n'), 'utf8')
  runGit(repoPath, ['add', '.'])
  runGit(repoPath, ['commit', '-m', 'init history layout phr'])
  runGit(repoPath, ['branch', '-M', 'main'])
  runGit(repoPath, ['remote', 'add', 'origin', originPath])
  runGit(repoPath, ['push', '-u', 'origin', 'main'])

  return { tempRoot, repoPath }
}

function makeArtifact() {
  return {
    metadata: {
      conversationId: 'conversation',
      taskId: 'SRM-BOOTSTRAP-0001',
      project: 'SRM',
      timestamp: '2026-09-14T09:00:00.000Z',
      workspace: 'SG-dev Codespaces SRM',
    },
    task: {
      originalTaskRequest: 'Fix SRM closeout ordering',
    },
    result: {
      finalStatus: 'SUCCESS',
    },
    analysis: {
      reasoningSummary: 'summary',
    },
    findings: {
      findings: [],
      blockers: [],
      residualRisks: [],
    },
    decisions: {
      decisions: [],
    },
    actions: {
      artifactsCreated: [],
      artifactsModified: [],
      validationsExecuted: [],
      validationsNotExecuted: [],
      recommendations: [],
    },
  } as never
}

function makeSpendGuruArtifact() {
  return {
    ...makeArtifact(),
    metadata: {
      ...makeArtifact().metadata,
      project: DEFAULT_PMOS_PROJECT_NAME,
    },
  } as never
}

function makeEvidence() {
  return {
    closeoutState: CloseoutState.HANDOFF_PUBLICATION_STARTED,
    closeoutStartedAt: '2026-09-14T09:00:00.000Z',
    closeoutCompletedAt: null,
    pmosSaveStatus: 'SUCCEEDED',
    pmosSaveStartedAt: '2026-09-14T09:00:00.000Z',
    pmosSaveCompletedAt: '2026-09-14T09:01:00.000Z',
    pmosSaveError: null,
    pmosSaveArtifactPaths: [],
    pmosSaveDbRecordId: 'db-id',
    pmosSaveConversationMdPath: 'conversation.md',
    pmosSaveConversationJsonPath: 'conversation.json',
    pmosSaveIntegrityPath: 'conversation.integrity.json',
    pmosSaveLockPath: 'conversation.lock.json',
    runtimeContextRefreshStatus: 'SUCCEEDED',
    runtimeContextRefreshStartedAt: '2026-09-14T09:01:00.000Z',
    runtimeContextRefreshCompletedAt: '2026-09-14T09:02:00.000Z',
    runtimeContextRefreshError: null,
    handoffPublicationStatus: 'STARTED',
    handoffPublicationStartedAt: '2026-09-14T09:02:00.000Z',
    handoffPublicationCompletedAt: null,
    handoffPublicationError: null,
    runtimeContextPath: 'runtime-context.md',
    runtimeContextIntegrityPath: 'runtime-context.integrity.json',
    runtimeContextIntegrityStatus: 'PASS',
    runtimeContextIntegrityDetails: [],
    pendingArtifactBackupPath: 'pending.json',
    executionTrailPath: 'trail.jsonl',
    executionTrailMarkdownPath: 'trail.md',
    factPreservationStatus: 'PASS',
    factPreservationNotes: [],
    manualRecoveryInstructions: [],
    recoveryRequired: false,
    recoveryReason: null,
    stateHistory: [CloseoutState.HANDOFF_PUBLICATION_STARTED],
  } as never
}

function makeRetryEvidence(params: {
  closeoutStartedAt: string
  pmosSaveStartedAt: string
  pmosSaveCompletedAt: string
  runtimeContextRefreshStartedAt: string
  runtimeContextRefreshCompletedAt: string
  handoffPublicationStartedAt: string
  pendingArtifactBackupPath: string
  executionTrailPath: string
  executionTrailMarkdownPath: string
  dbRecordId: string
  factPreservationNotes: string[]
  stateHistory: CloseoutState[]
  retryTelemetryProbe: string
}) {
  return {
    ...makeEvidence(),
    closeoutStartedAt: params.closeoutStartedAt,
    pmosSaveStartedAt: params.pmosSaveStartedAt,
    pmosSaveCompletedAt: params.pmosSaveCompletedAt,
    runtimeContextRefreshStartedAt: params.runtimeContextRefreshStartedAt,
    runtimeContextRefreshCompletedAt: params.runtimeContextRefreshCompletedAt,
    handoffPublicationStartedAt: params.handoffPublicationStartedAt,
    pendingArtifactBackupPath: params.pendingArtifactBackupPath,
    executionTrailPath: params.executionTrailPath,
    executionTrailMarkdownPath: params.executionTrailMarkdownPath,
    pmosSaveDbRecordId: params.dbRecordId,
    factPreservationNotes: params.factPreservationNotes,
    stateHistory: params.stateHistory,
    retryTelemetryProbe: params.retryTelemetryProbe,
  } as never
}

function makeFinalizationContext(status: 'PUBLISHED' | 'IDEMPOTENT' | 'FAILED' | 'FAILED_RETRYABLE' | 'CONFLICT', pending: 'CLEAR' | 'OCCUPIED') {
  return {
    publicationArtifact: null,
    publicationAck: null,
    pendingArtifactSlotFinal: pending,
    memorosMode: 'disabled',
    memorosAuditStatus: 'MEMOROS_DISABLED_BY_PROJECT_PROFILE',
    phrPublicationStatus: status,
    phrRequiredForCompletion: true,
  } as const
}

function makeSpendGuruFinalizationContext(params?: {
  pendingArtifactSlotFinal?: 'CLEAR' | 'OCCUPIED'
  phrPublicationStatus?: 'NOT_ATTEMPTED' | 'FAILED' | 'PUBLISHED' | 'IDEMPOTENT'
}) {
  return {
    publicationArtifact: {
      id: 'conversation:PUBLICATION:MEMOROS:v1',
      status: 'DELIVERED',
      payload: {
        ack: {
          threadId: 'thread-1',
          sourceRecordId: 'source-1',
          knowledgeProcessingStatus: 'knowledge_ready',
          consumerReadinessStatus: 'ready',
        },
      },
    },
    publicationAck: {
      threadId: 'thread-1',
      sourceRecordId: 'source-1',
      knowledgeProcessingStatus: 'knowledge_ready',
      consumerReadinessStatus: 'ready',
    },
    pendingArtifactSlotFinal: params?.pendingArtifactSlotFinal ?? 'OCCUPIED',
    memorosMode: 'required',
    memorosAuditStatus: 'MEMOROS_REQUIRED',
    phrPublicationStatus: params?.phrPublicationStatus ?? 'NOT_ATTEMPTED',
    phrRequiredForCompletion: true,
  } as never
}

test('scalar date parity uses the Prisma Date representation while preserving immutable source bytes', () => {
  for (const [timestamp, expected] of [
    ['2026-10-22T20:43:36.784682+00:00', '2026-10-22T20:43:36.784Z'],
    ['2026-10-22T22:43:36.784682+02:00', '2026-10-22T20:43:36.784Z'],
    ['2026-10-22T20:43:36Z', '2026-10-22T20:43:36.000Z'],
    ['2026-10-22T20:43:36.784Z', '2026-10-22T20:43:36.784Z'],
  ]) {
    const artifact = makeArtifact()
    artifact.metadata.timestamp = timestamp
    const before = JSON.stringify(artifact)
    const lock = createArtifactLock(artifact)
    const projected = projectCanonicalFlightRecordScalarParity(artifact as never, 'conversation.md', 'summary') as { metadata: Record<string, unknown> }
    assert.equal(projected.metadata.timestamp, expected)
    assert.equal(JSON.stringify(artifact), before)
    assert.equal(verifyArtifactLock(artifact, lock).valid, true)
  }
})

test('scalar date parity rejects an invalid date rather than masking it', () => {
  const artifact = makeArtifact()
  artifact.metadata.timestamp = 'not-a-date'
  assert.throws(() => projectCanonicalFlightRecordScalarParity(artifact as never, 'conversation.md', 'summary'), RangeError)
})

test('PHR publication dates satisfy the UTC contract without rewriting source timestamps', () => {
  for (const timestamp of ['2026-10-22T20:43:36.784682+00:00', '2026-10-22T22:43:36.784682+02:00']) {
    const artifact = makeArtifact()
    artifact.metadata.timestamp = timestamp
    const before = JSON.stringify(artifact)
    const lock = createArtifactLock(artifact)
    const candidate = buildSrmPhrPublicationCandidate({
      artifact: artifact as never, closeout: makeEvidence(), closeoutRef: 'closeout.json',
    })
    const publication = buildPhrPublicationInput({
      artifact: artifact as never, handoff: candidate.handoff, closeout: candidate.closeout,
      closeoutRef: 'closeout.json', conversationArtifactPath: 'conversation.json',
    })
    assert.equal(publication.publishedAt, '2026-10-22T20:43:36.784Z')
    assert.equal(candidate.handoff.createdAt, publication.publishedAt)
    assert.equal(publication.createdAt, timestamp)
    for (const item of publication.artifacts.filter(item => ['flight-record.json', 'conversation-artifact.json'].includes(item.type))) {
      assert.equal((item.content as typeof artifact).metadata.timestamp, timestamp)
    }
    assert.equal(JSON.stringify(artifact), before)
    assert.equal(verifyArtifactLock(artifact, lock).valid, true)
  }
})

test('scalar parity omits absent legacy ETAP metadata', () => {
  const projected = projectCanonicalFlightRecordScalarParity(
    makeSpendGuruArtifact(),
    'conversation.md',
    'summary',
  ) as { metadata: Record<string, unknown> }

  assert.equal(Object.hasOwn(projected.metadata, 'etap'), false)
  assert.equal(Object.hasOwn(projected.metadata, 'subetap'), false)
})

test('SRM bundle passed to PHR is already canonical and gated', () => {
  const candidate = buildSrmPhrPublicationCandidate({
    artifact: makeArtifact(),
    closeout: makeEvidence(),
    closeoutRef: 'apps/pmos/.pmos/recovery/closeouts/test.closeout.json',
    pendingArtifactSlotFinal: 'OCCUPIED',
  })

  assert.equal(candidate.closeout.closeoutState, CloseoutState.CLOSEOUT_COMPLETE)
  assert.equal(candidate.closeout.handoffPublicationStatus, 'SUCCEEDED')
  assert.equal(candidate.closeout.factPreservationNotes.includes('MEMOROS_DISABLED_BY_PROJECT_PROFILE'), true)
  assert.equal(candidate.handoff.payload.currentState.includes('closeoutState = CLOSEOUT_COMPLETE'), true)
  assert.equal(candidate.handoff.payload.currentState.includes('PHR_COMPLETION_GATE = REQUIRED'), true)
  assert.equal(candidate.handoff.payload.currentState.includes('PENDING_ARTIFACT_SLOT_FINAL = OCCUPIED'), true)
  assert.equal(candidate.handoff.payload.currentState.includes('PHR_PUBLICATION_POSTCONDITION = SATISFIED_ON_PUBLISHER_SUCCESS'), true)
  assert.equal(candidate.handoff.payload.currentState.includes('FINAL_VERDICT = PASS'), true)
  assert.equal(candidate.handoff.payload.completedWork.includes('Finalized: MEMOROS_DISABLED_BY_PROJECT_PROFILE'), true)
  assert.equal(candidate.closeout.closeoutCompletedAt, '2026-09-14T09:00:00.000Z')
  assert.equal(candidate.closeout.handoffPublicationCompletedAt, '2026-09-14T09:00:00.000Z')
  assert.equal(candidate.handoff.createdAt, '2026-09-14T09:00:00.000Z')
})

test('SpendGuru keeps pending occupied until required PHR publication succeeds', () => {
  const artifact = makeSpendGuruArtifact()
  const spendGuruProfile = resolvePmosProjectProfile({ projectName: DEFAULT_PMOS_PROJECT_NAME })
  const statuses = ['PUBLISHED', 'IDEMPOTENT'] as const

  for (const status of statuses) {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), `pmos-spendguru-${status.toLowerCase()}-`))
    const pendingArtifactPath = path.join(tempDir, 'pending-artifact.json')
    const sidecarPath = path.join(tempDir, 'phr-sidecar.json')
    fs.writeFileSync(pendingArtifactPath, '{"pending":true}\n', 'utf8')

    const evidence = {
      ...makeEvidence(),
      closeoutState: CloseoutState.CLOSEOUT_COMPLETE,
      closeoutCompletedAt: '2026-09-14T09:03:00.000Z',
      handoffPublicationStatus: 'SUCCEEDED',
      handoffPublicationCompletedAt: '2026-09-14T09:03:00.000Z',
    } as never

    let publisherCalls = 0

    const requiredPhr = publishRequiredSpendGuruPhrBeforePendingClear({
      pendingArtifactPath,
      artifact,
      closeout: evidence,
      closeoutRef: 'apps/pmos/.pmos/recovery/closeouts/test.closeout.json',
      conversationArtifactPath: 'apps/pmos/.pmos/conversations/test.json',
      sidecarPath,
      repositoryPath: '/tmp/phr',
      projectProfile: spendGuruProfile,
      publicationArtifact: makeSpendGuruFinalizationContext().publicationArtifact,
      publicationAck: makeSpendGuruFinalizationContext().publicationAck,
      publishPhr: (params) => {
        publisherCalls += 1
        assert.equal(fs.existsSync(pendingArtifactPath), true)
        assert.equal(params.handoff?.payload.currentState.includes('PENDING_ARTIFACT_SLOT_FINAL = OCCUPIED'), true)
        assert.equal(params.handoff?.payload.currentState.includes('PHR_PUBLICATION_POSTCONDITION = SATISFIED_ON_PUBLISHER_SUCCESS'), true)
        assert.equal(params.handoff?.payload.currentState.includes('FINAL_VERDICT = PASS'), true)
        assert.equal(params.handoff?.payload.currentState.includes('MEMOROS Publication: SUCCEEDED'), true)
        return {
          attempted: true,
          attemptedAt: '2026-09-14T09:03:30.000Z',
          result: {
            status,
            retryable: false,
            bundlePath: null,
            manifestPath: null,
            commitSha: null,
            publicationId: artifact.metadata.taskId,
            taskId: artifact.metadata.taskId,
            artifactCount: 5,
            repositoryPath: '/tmp/phr',
            error: null,
          },
        }
      },
    })

    const finalContext = makeSpendGuruFinalizationContext({
      pendingArtifactSlotFinal: 'CLEAR',
      phrPublicationStatus: status,
    })
    const finalHandoff = buildPhrPublicationReadyHandoff({
      artifact,
      closeout: evidence,
      closeoutRef: 'apps/pmos/.pmos/recovery/closeouts/test.closeout.json',
      finalizationContext: finalContext,
      createdAt: evidence.closeoutCompletedAt,
    })
    const finalSummary = buildConversationArtifactSummary(artifact, evidence, finalContext)

    const outcome = applyRequiredPhrPublicationOutcome({
      evidence,
      publication: { status, error: null },
      projectName: spendGuruProfile.projectName,
    })

    assert.equal(fs.existsSync(pendingArtifactPath), true)
    assert.equal(requiredPhr.handoffForPublication.payload.currentState.includes('PENDING_ARTIFACT_SLOT_FINAL = OCCUPIED'), true)
    assert.equal(requiredPhr.publication.attempted, true)
    assert.equal(requiredPhr.publication.result?.status, status)
    assert.deepEqual(outcome, { canCompleteTask: true, canClearPending: true })
    assert.equal(publisherCalls, 1)
    assert.equal(finalHandoff.payload.currentState.includes('PENDING_ARTIFACT_SLOT_FINAL = CLEAR'), true)
    assert.equal(finalSummary.includes('PENDING_ARTIFACT_SLOT_FINAL = CLEAR'), true)
    assert.equal(finalSummary.includes(`PHR Publication: ${status}`), true)
    assert.equal(finalSummary.includes('FINAL_VERDICT = PASS'), true)
    assert.equal(evidence.recoveryRequired, false)
  }

  assert.equal(spendGuruProfile.memorosEnabled, true)
  assert.equal(spendGuruProfile.phrRequiredForCloseout, true)
})

test('SpendGuru required PHR failure retains pending and marks recovery required', () => {
  const artifact = makeSpendGuruArtifact()
  const evidence = makeEvidence()
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pmos-spendguru-required-failure-'))
  const pendingArtifactPath = path.join(tempDir, 'pending-artifact.json')
  fs.writeFileSync(pendingArtifactPath, '{"pending":true}\n', 'utf8')

  const publication = publishRequiredSpendGuruPhrBeforePendingClear({
    pendingArtifactPath,
    artifact,
    closeout: evidence,
    closeoutRef: 'apps/pmos/.pmos/recovery/closeouts/test.closeout.json',
    conversationArtifactPath: 'apps/pmos/.pmos/conversations/test.json',
    sidecarPath: path.join(tempDir, 'phr-sidecar.json'),
    repositoryPath: '/tmp/phr',
    projectProfile: resolvePmosProjectProfile({ projectName: DEFAULT_PMOS_PROJECT_NAME }),
    publishPhr: () => ({
      attempted: true,
      attemptedAt: '2026-09-14T09:03:30.000Z',
      result: {
        status: 'FAILED_RETRYABLE',
        retryable: true,
        bundlePath: null,
        manifestPath: null,
        commitSha: null,
        publicationId: artifact.metadata.taskId,
        taskId: artifact.metadata.taskId,
        artifactCount: 5,
        repositoryPath: '/tmp/phr',
        error: 'non-fast-forward after bounded retry',
      },
    }),
  })
  const outcome = applyRequiredPhrPublicationOutcome({
    evidence,
    publication: {
      status: publication.publication.result?.status ?? 'FAILED',
      error: publication.publication.result?.error ?? null,
    },
    projectName: DEFAULT_PMOS_PROJECT_NAME,
  })

  assert.equal(fs.existsSync(pendingArtifactPath), true)
  assert.deepEqual(outcome, { canCompleteTask: false, canClearPending: false })
  assert.equal(evidence.recoveryRequired, true)
  assert.equal(evidence.stateHistory.includes(CloseoutState.RECOVERY_REQUIRED), true)
})

test('PUBLISHED gives final SRM summary and handoff state with PASS and pending CLEAR', () => {
  const artifact = makeArtifact()
  const evidence = makeEvidence()

  applySrmPhrPublicationOutcome({
    evidence,
    publication: { status: 'PUBLISHED', error: null },
    projectName: 'SRM',
  })

  const summary = buildConversationArtifactSummary(artifact, evidence, makeFinalizationContext('PUBLISHED', 'CLEAR'))
  assert.match(summary, /PHR Publication: PUBLISHED/)
  assert.match(summary, /FINAL_VERDICT = PASS/)
  assert.match(summary, /PENDING_ARTIFACT_SLOT_FINAL = CLEAR/)
  assert.match(summary, /MEMOROS_DISABLED_BY_PROJECT_PROFILE/)
})

test('IDEMPOTENT gives final SRM summary and handoff state with PASS and pending CLEAR', () => {
  const artifact = makeArtifact()
  const evidence = makeEvidence()

  applySrmPhrPublicationOutcome({
    evidence,
    publication: { status: 'IDEMPOTENT', error: null },
    projectName: 'SRM',
  })

  const summary = buildConversationArtifactSummary(artifact, evidence, makeFinalizationContext('IDEMPOTENT', 'CLEAR'))
  assert.match(summary, /PHR Publication: IDEMPOTENT/)
  assert.match(summary, /FINAL_VERDICT = PASS/)
  assert.match(summary, /PENDING_ARTIFACT_SLOT_FINAL = CLEAR/)
  assert.match(summary, /MEMOROS_DISABLED_BY_PROJECT_PROFILE/)
})

test('successful SRM publication stays OCCUPIED before pending removal and becomes CLEAR only after explicit finalization', () => {
  const artifact = makeArtifact()
  const evidence = makeEvidence()

  applySrmPhrPublicationOutcome({
    evidence,
    publication: { status: 'PUBLISHED', error: null },
    projectName: 'SRM',
  })

  const preClearSummary = buildConversationArtifactSummary(artifact, evidence, makeFinalizationContext('PUBLISHED', 'OCCUPIED'))
  assert.match(preClearSummary, /FINAL_VERDICT = PASS/)
  assert.match(preClearSummary, /PENDING_ARTIFACT_SLOT_FINAL = OCCUPIED/)
  assert.doesNotMatch(preClearSummary, /PENDING_ARTIFACT_SLOT_FINAL = CLEAR/)

  const postClearSummary = buildConversationArtifactSummary(artifact, evidence, makeFinalizationContext('PUBLISHED', 'CLEAR'))
  assert.match(postClearSummary, /PENDING_ARTIFACT_SLOT_FINAL = CLEAR/)
})

test('SRM retry builds identical publication input and maps to one history bundle with real layout semantics', () => {
  const evidenceOne = makeRetryEvidence({
    closeoutStartedAt: '2026-09-14T09:00:00.000Z',
    pmosSaveStartedAt: '2026-09-14T09:00:10.000Z',
    pmosSaveCompletedAt: '2026-09-14T09:00:20.000Z',
    runtimeContextRefreshStartedAt: '2026-09-14T09:00:30.000Z',
    runtimeContextRefreshCompletedAt: '2026-09-14T09:00:40.000Z',
    handoffPublicationStartedAt: '2026-09-14T09:00:50.000Z',
    pendingArtifactBackupPath: 'pending-attempt-1.json',
    executionTrailPath: 'trail-attempt-1.jsonl',
    executionTrailMarkdownPath: 'trail-attempt-1.md',
    dbRecordId: 'db-record-attempt-1',
    factPreservationNotes: [
      'runtime quarantine: /attempt-1/quarantine/closeout.json',
      'MEMOROS_DISABLED_BY_PROJECT_PROFILE',
      'runtime quarantine: /attempt-1/quarantine/closeout.json',
    ],
    stateHistory: [
      CloseoutState.INITIATED,
      CloseoutState.PENDING_ARTIFACT_CREATED,
      CloseoutState.PENDING_ARTIFACT_VALIDATED,
      CloseoutState.PMOS_SAVE_STARTED,
      CloseoutState.PMOS_SAVE_SUCCEEDED,
      CloseoutState.RUNTIME_CONTEXT_REFRESH_STARTED,
      CloseoutState.RUNTIME_CONTEXT_REFRESH_SUCCEEDED,
      CloseoutState.RUNTIME_CONTEXT_VERIFIED,
      CloseoutState.HANDOFF_PUBLICATION_STARTED,
      CloseoutState.HANDOFF_PUBLICATION_STARTED,
    ],
    retryTelemetryProbe: 'attempt-1',
  })
  const evidenceTwo = makeRetryEvidence({
    closeoutStartedAt: '2026-09-14T10:10:00.000Z',
    pmosSaveStartedAt: '2026-09-14T10:10:10.000Z',
    pmosSaveCompletedAt: '2026-09-14T10:10:20.000Z',
    runtimeContextRefreshStartedAt: '2026-09-14T10:10:30.000Z',
    runtimeContextRefreshCompletedAt: '2026-09-14T10:10:40.000Z',
    handoffPublicationStartedAt: '2026-09-14T10:10:50.000Z',
    pendingArtifactBackupPath: 'pending-attempt-2.json',
    executionTrailPath: 'trail-attempt-2.jsonl',
    executionTrailMarkdownPath: 'trail-attempt-2.md',
    dbRecordId: 'db-record-attempt-2',
    factPreservationNotes: [
      'recovery evidence: /attempt-2/recovery/closeout.json',
      'MEMOROS_DISABLED_BY_PROJECT_PROFILE',
    ],
    stateHistory: [
      CloseoutState.HANDOFF_PUBLICATION_STARTED,
      CloseoutState.RUNTIME_CONTEXT_VERIFIED,
      CloseoutState.RUNTIME_CONTEXT_REFRESH_SUCCEEDED,
      CloseoutState.RUNTIME_CONTEXT_REFRESH_STARTED,
      CloseoutState.PMOS_SAVE_SUCCEEDED,
      CloseoutState.PMOS_SAVE_STARTED,
      CloseoutState.PENDING_ARTIFACT_VALIDATED,
      CloseoutState.PENDING_ARTIFACT_CREATED,
      CloseoutState.INITIATED,
      CloseoutState.PMOS_SAVE_STARTED,
    ],
    retryTelemetryProbe: 'attempt-2',
  })

  assert.notDeepEqual(evidenceOne, evidenceTwo)
  assert.notEqual(JSON.stringify(evidenceOne).includes('attempt-1'), JSON.stringify(evidenceTwo).includes('attempt-1'))
  assert.notEqual(JSON.stringify(evidenceOne).includes('retryTelemetryProbe'), false)
  assert.notEqual(JSON.stringify(evidenceTwo).includes('retryTelemetryProbe'), false)

  const candidateOne = buildSrmPhrPublicationCandidate({
    artifact: makeArtifact(),
    closeout: evidenceOne,
    closeoutRef: 'apps/pmos/.pmos/recovery/closeouts/test.closeout.json',
    pendingArtifactSlotFinal: 'OCCUPIED',
  })
  const candidateTwo = buildSrmPhrPublicationCandidate({
    artifact: makeArtifact(),
    closeout: evidenceTwo,
    closeoutRef: 'apps/pmos/.pmos/recovery/closeouts/test.closeout.json',
    pendingArtifactSlotFinal: 'OCCUPIED',
  })

  const publicationOne = buildPhrPublicationInput({
    artifact: makeArtifact(),
    handoff: candidateOne.handoff,
    closeout: candidateOne.closeout,
    closeoutRef: 'apps/pmos/.pmos/recovery/closeouts/test.closeout.json',
    conversationArtifactPath: 'apps/pmos/.pmos/conversations/test.json',
  })
  const publicationTwo = buildPhrPublicationInput({
    artifact: makeArtifact(),
    handoff: candidateTwo.handoff,
    closeout: candidateTwo.closeout,
    closeoutRef: 'apps/pmos/.pmos/recovery/closeouts/test.closeout.json',
    conversationArtifactPath: 'apps/pmos/.pmos/conversations/test.json',
  })

  assert.deepEqual(candidateOne.closeout, candidateTwo.closeout)
  assert.deepEqual(publicationTwo, publicationOne)

  const serializedPublication = JSON.stringify(publicationOne)
  assert.equal(serializedPublication.includes('attempt-1'), false)
  assert.equal(serializedPublication.includes('attempt-2'), false)
  assert.equal(serializedPublication.includes('retryTelemetryProbe'), false)
  assert.equal(serializedPublication.includes('runtime quarantine:'), false)
  assert.equal(serializedPublication.includes('recovery evidence:'), false)
  assert.deepEqual(candidateOne.closeout.factPreservationNotes, ['MEMOROS_DISABLED_BY_PROJECT_PROFILE'])
  assert.deepEqual(candidateOne.closeout.stateHistory, [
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
  ])

  const { repoPath } = createHistoryLayoutPhrRepo('https://github.com/profitia/project-history-repository.git')
  const first = writePhrPublicationAttempt({ publication: publicationOne, repositoryPath: repoPath })
  const second = writePhrPublicationAttempt({ publication: publicationTwo, repositoryPath: repoPath })
  assert.equal(first.status, 'PUBLISHED')
  assert.equal(second.status, 'IDEMPOTENT')
  assert.equal(first.bundlePath, second.bundlePath)
  assert.match(first.bundlePath ?? '', /history\/2026\/09\/14\/2026-09-14-09-00-00Z__srm-srm-bootstrap-0001$/)

  const conflictingPublication = buildPhrPublicationInput({
    artifact: makeArtifact(),
    handoff: {
      ...candidateOne.handoff,
      payload: {
        ...candidateOne.handoff.payload,
        bridgePayloadText: 'conflicting retry payload',
      },
    } as never,
    closeout: candidateOne.closeout,
    closeoutRef: 'apps/pmos/.pmos/recovery/closeouts/test.closeout.json',
    conversationArtifactPath: 'apps/pmos/.pmos/conversations/test.json',
  })
  const conflict = writePhrPublicationAttempt({ publication: conflictingPublication, repositoryPath: repoPath })
  assert.equal(conflict.status, 'CONFLICT')
})

test('FAILED and FAILED_RETRYABLE do not satisfy the SRM completion gate', () => {
  const failedEvidence = makeEvidence()
  const failed = applySrmPhrPublicationOutcome({
    evidence: failedEvidence,
    publication: { status: 'FAILED', error: 'publish failed' },
    projectName: 'SRM',
  })

  assert.equal(failed.canCompleteTask, false)
  assert.equal(failed.canClearPending, false)
  assert.equal(failedEvidence.closeoutState, CloseoutState.RECOVERY_REQUIRED)
  assert.equal(failedEvidence.recoveryRequired, true)
  const failedSummary = buildConversationArtifactSummary(makeArtifact(), failedEvidence, makeFinalizationContext('FAILED', 'OCCUPIED'))
  assert.doesNotMatch(failedSummary, /FINAL_VERDICT = PASS/)
  assert.doesNotMatch(failedSummary, /PENDING_ARTIFACT_SLOT_FINAL = CLEAR/)

  const retryableEvidence = makeEvidence()
  const retryable = applySrmPhrPublicationOutcome({
    evidence: retryableEvidence,
    publication: { status: 'FAILED_RETRYABLE', error: 'retry later' },
    projectName: 'SRM',
  })

  assert.equal(retryable.canCompleteTask, false)
  assert.equal(retryable.canClearPending, false)
  assert.equal(retryableEvidence.closeoutState, CloseoutState.RECOVERY_REQUIRED)
  const retryableSummary = buildConversationArtifactSummary(makeArtifact(), retryableEvidence, makeFinalizationContext('FAILED_RETRYABLE', 'OCCUPIED'))
  assert.doesNotMatch(retryableSummary, /FINAL_VERDICT = PASS/)
  assert.doesNotMatch(retryableSummary, /PENDING_ARTIFACT_SLOT_FINAL = CLEAR/)
})

test('PUBLISHED and IDEMPOTENT satisfy the SRM completion gate and only then allow pending clear', () => {
  const publishedEvidence = makeEvidence()
  const published = applySrmPhrPublicationOutcome({
    evidence: publishedEvidence,
    publication: { status: 'PUBLISHED', error: null },
    projectName: 'SRM',
  })

  assert.equal(published.canCompleteTask, true)
  assert.equal(published.canClearPending, true)
  assert.equal(publishedEvidence.closeoutState, CloseoutState.CLOSEOUT_COMPLETE)
  assert.equal(publishedEvidence.recoveryRequired, false)

  const idempotentEvidence = makeEvidence()
  const idempotent = applySrmPhrPublicationOutcome({
    evidence: idempotentEvidence,
    publication: { status: 'IDEMPOTENT', error: null },
    projectName: 'SRM',
  })

  assert.equal(idempotent.canCompleteTask, true)
  assert.equal(idempotent.canClearPending, true)
  assert.equal(idempotentEvidence.closeoutState, CloseoutState.CLOSEOUT_COMPLETE)
})

// Synthetic, pure-function fixture: this never registers ARCHITECTURE or writes
// to a real PMOS database. It is not proof of operational activation.
function makeArchitectureFixture() {
  const profile = {
    ...resolvePmosProjectProfile({ projectName: 'SRM' }),
    projectKey: 'ARCHITECTURE',
    displayName: 'Architecture Fixture',
    projectName: 'Architecture Fixture',
    aliases: [],
    workspaces: ['synthetic-architecture-workspace'],
    database: { provider: 'neon' as const, projectId: 'synthetic-pmos-project', databaseName: 'fixture_pmos', allowedHosts: ['fixture.invalid'] },
  }
  const source = makeArtifact()
  const artifact = {
    ...source,
    metadata: { ...source.metadata, project: profile.projectName, taskId: 'ARCHITECTURE-FIXTURE-0001', conversationId: 'synthetic-architecture-conversation' },
    task: { originalTaskRequest: 'Probe a synthetic Architecture closeout' },
  }
  return { profile, artifact }
}

test('PHR-only candidate uses the actual task profile and keeps deterministic retry content', () => {
  const { profile, artifact } = makeArchitectureFixture()
  const params = { artifact, closeout: makeEvidence(), closeoutRef: 'synthetic/closeout.json', projectProfile: profile }
  const first = buildPhrOnlyPublicationCandidate(params)
  const second = buildPhrOnlyPublicationCandidate({ ...params, closeout: { ...makeEvidence(), pmosSaveDbRecordId: 'different-local-row', handoffPublicationCompletedAt: '2026-10-01T00:00:00.000Z' } })
  assert.equal(hashObject(first), hashObject(second))
  assert.equal(first.handoff.taskId, artifact.metadata.taskId)
  assert.equal(first.handoff.conversationId, artifact.metadata.conversationId)
  assert.equal(first.closeout.manualRecoveryInstructions[0], 'PHR publication is the mandatory completion gate for Architecture Fixture closeout.')
  assert.equal(first.handoff.payload.completedWork.includes('Finalized: PHR publication is the mandatory completion gate for Architecture Fixture closeout.'), true)
  assert.equal(first.handoff.payload.currentState.includes('PHR_COMPLETION_GATE = REQUIRED'), true)
  assert.equal(first.handoff.payload.currentState.includes('PENDING_ARTIFACT_SLOT_FINAL = OCCUPIED'), true)
  assert.equal(first.handoff.payload.currentState.includes('PHR_PUBLICATION_POSTCONDITION = SATISFIED_ON_PUBLISHER_SUCCESS'), true)
  assert.doesNotMatch(JSON.stringify(first), /SRM closeout/)
})

test('PHR-only candidate rejects wrong task identity and incompatible continuity policies', () => {
  const { profile, artifact } = makeArchitectureFixture()
  const params = { artifact, closeout: makeEvidence(), closeoutRef: 'synthetic/closeout.json', projectProfile: profile }
  assert.throws(() => buildPhrOnlyPublicationCandidate({ ...params, artifact: makeArtifact() }), /project does not match/)
  assert.throws(() => buildPhrOnlyPublicationCandidate({ ...params, projectProfile: resolvePmosProjectProfile({ projectName: DEFAULT_PMOS_PROJECT_NAME }) }), /MEMOROS disabled and PHR required/)
  assert.throws(() => buildPhrOnlyPublicationCandidate({ ...params, projectProfile: { ...profile, phrRequiredForCloseout: false } }), /MEMOROS disabled and PHR required/)
})

test('new profile PHR failures preserve recovery and never satisfy completion', () => {
  const { profile, artifact } = makeArchitectureFixture()
  for (const status of ['FAILED', 'FAILED_RETRYABLE', 'CONFLICT'] as const) {
    const evidence = makeEvidence()
    const outcome = applyPhrOnlyPublicationOutcome({ evidence, publication: { status, error: 'synthetic failure' }, projectName: profile.projectName })
    assert.equal(outcome.canCompleteTask, false)
    assert.equal(outcome.canClearPending, false)
    assert.equal(evidence.recoveryRequired, true)
    assert.match(evidence.recoveryReason, /Architecture Fixture/)
    assert.doesNotMatch(evidence.recoveryReason, /SRM/)
    const summary = buildConversationArtifactSummary(artifact, evidence, makeFinalizationContext(status, 'OCCUPIED'))
    assert.doesNotMatch(summary, /FINAL_VERDICT = PASS/)
    assert.doesNotMatch(summary, /PENDING_ARTIFACT_SLOT_FINAL = CLEAR/)
  }
})

test('new profile PHR completion requires publisher success while SG2 retains MEMOROS policy', () => {
  const { profile, artifact } = makeArchitectureFixture()
  for (const status of ['PUBLISHED', 'IDEMPOTENT'] as const) {
    const evidence = makeEvidence()
    const outcome = applyPhrOnlyPublicationOutcome({ evidence, publication: { status, error: null }, projectName: profile.projectName })
    assert.equal(outcome.canCompleteTask, true)
    assert.equal(outcome.canClearPending, true)
    assert.equal(evidence.closeoutState, CloseoutState.CLOSEOUT_COMPLETE)
    const summary = buildConversationArtifactSummary(artifact, evidence, makeFinalizationContext(status, 'CLEAR'))
    assert.match(summary, /FINAL_VERDICT = PASS/)
    assert.match(summary, /Architecture Fixture closeout/)
    assert.doesNotMatch(summary, /SRM closeout/)
  }
  assert.equal(resolvePmosProjectProfile({ projectName: DEFAULT_PMOS_PROJECT_NAME }).memorosMode, 'required')
  assert.equal(resolvePmosProjectProfile({ projectName: 'CIC' }).memorosMode, 'required')
  assert.equal(resolvePmosProjectProfile({ projectName: 'SRM' }).memorosMode, 'disabled')
  assert.equal(resolvePmosProjectProfile({ projectName: 'ARCHITECTURE' }).memorosMode, 'disabled')
  assert.throws(() => resolvePmosProjectProfile({ projectName: 'UNREGISTERED_ARCHITECTURE' }), /Unknown PMOS project/)
})

import { PrismaClient, Prisma } from '@prisma/client'
import { createHash } from 'node:crypto'
import net from 'node:net'
import { createObjectIntegrityMetadata } from '../../../packages/governance/src'
import { deriveTaskConversationId } from '../src/lib/pmos/execution-registration'
import { createPublishedRecoveryOperations } from './pmos-save'
import { resumePublishedCloseout } from '../src/lib/pmos/published-closeout-recovery'
import { readRuntimeAuthoritySnapshot, renderRuntimeAuthorityMarkdown, buildRuntimeAuthorityIntegrity } from '../src/lib/pmos/runtime-authority'
import { acquirePmosLock } from '../src/lib/pmos/advisory-lock'
import { appendExecutionTrailEvent } from '../src/lib/pmos/execution-trail'
import { ExecutionTrailEventType, ExecutionTrailEventStatus } from '../../../packages/governance/src'

function recoveryCommand(cmd: string, args: string[], cwd: string, env = process.env) {
  const r = spawnSync(cmd, args, { cwd, encoding: 'utf8', env, maxBuffer: 8 * 1024 * 1024 })
  assert.equal(r.status, 0, r.stderr || r.stdout)
  return r.stdout.trim()
}
function recoveryJson(file: string, value: unknown) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n')
}
function recoveryHashes(dir: string) {
  return Object.fromEntries(fs.readdirSync(dir).sort().map(name => [name, createHash('sha256').update(fs.readFileSync(path.join(dir, name))).digest('hex')]))
}

test('published recovery uses real PostgreSQL/JSONB and the pinned real PHR publisher', async t => {
  const pgConfig = spawnSync('pg_config', ['--bindir'], { encoding: 'utf8' })
  const installed = ['/usr/lib/postgresql', '/opt/homebrew/opt', '/usr/local/opt'].flatMap(parent =>
    fs.existsSync(parent) ? fs.readdirSync(parent).filter(name => parent.endsWith('/opt') ? name.startsWith('postgresql') : /^\d+$/.test(name)).map(name => path.join(parent, name, 'bin')) : [])
  const bin = [process.env.PG_BIN, pgConfig.status === 0 ? pgConfig.stdout.trim() : undefined, ...installed, ...(process.env.PATH || '').split(path.delimiter)]
    .find(p => p && ['initdb', 'pg_ctl', 'postgres'].every(command => fs.existsSync(path.join(p, command))))
  assert.ok(bin, 'PostgreSQL test binaries are required; PG_BIN may select their directory.')
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pmos-published-recovery-'))
  const socket = net.createServer()
  await new Promise<void>(resolve => socket.listen(0, '127.0.0.1', resolve))
  const port = (socket.address() as net.AddressInfo).port
  await new Promise<void>(resolve => socket.close(() => resolve()))
  const data = path.join(root, 'postgres')
  recoveryCommand(path.join(bin, 'initdb'), ['-D', data, '-A', 'trust', '--no-locale', '-E', 'UTF8', '-U', 'pmos_fixture', '--no-sync'], root)
  recoveryCommand(path.join(bin, 'pg_ctl'), ['-D', data, '-l', path.join(root, 'postgres.log'), '-w', 'start', '-o', `-h 127.0.0.1 -p ${port} -k ${root} -F -c full_page_writes=off -c max_connections=20`], root)
  const url = `postgresql://pmos_fixture@127.0.0.1:${port}/postgres?schema=public`
  const client = new PrismaClient({ datasources: { db: { url } } })
  let sequence = 0
  try {
    const app = path.resolve(__dirname, '..')
    recoveryCommand(path.join(app, 'node_modules/.bin/prisma'), ['db', 'push', '--skip-generate', '--schema', path.join(app, 'prisma/schema.prisma')], app, { ...process.env, DATABASE_URL: url, DIRECT_URL: url })
    const authority = JSON.parse(fs.readFileSync(path.join(app, 'test-fixtures/phr-publication-authority-v1.json'), 'utf8')) as { files: Record<string, { sha256: string; content: string }> }
    async function fixture(project = 'ARCHITECTURE', deliveredMemoros = false) {
      const id = ++sequence, dir = path.join(root, `case-${id}`)
      fs.mkdirSync(dir)
      const stateRoot = path.join(dir, 'pmos'), repositoryPath = path.join(dir, 'phr'), remote = path.join(dir, 'profitia/project-history-repository.git')
      fs.mkdirSync(path.dirname(remote), { recursive: true })
      recoveryCommand('git', ['init', '--bare', remote], dir)
      recoveryCommand('git', ['init', repositoryPath], dir)
      recoveryCommand('git', ['config', 'user.email', 'recovery-fixture@example.invalid'], repositoryPath)
      recoveryCommand('git', ['config', 'user.name', 'Recovery fixture'], repositoryPath)
      for (const [name, file] of Object.entries(authority.files)) {
        assert.equal(createHash('sha256').update(file.content).digest('hex'), file.sha256)
        fs.mkdirSync(path.dirname(path.join(repositoryPath, name)), { recursive: true })
        fs.writeFileSync(path.join(repositoryPath, name), file.content)
      }
      for (const args of [['add', '.'], ['commit', '-m', 'Pinned real publisher fixture'], ['branch', '-M', 'main'], ['remote', 'add', 'origin', remote], ['push', '-u', 'origin', 'main']]) recoveryCommand('git', args, repositoryPath)
      const profile = resolvePmosProjectProfile({ projectName: project }), taskId = `${profile.projectKey}-PUBLISHED-RECOVERY-FIXTURE-${id}`
      const conversationId = deriveTaskConversationId(profile.projectKey, taskId)
      const artifact = { ...makeArtifact(), metadata: { conversationId, hostConversationId: 'fixture-host-001', taskId, project: profile.projectName, workspace: profile.workspaces[0], scope: 'implementation', targetEnvironment: 'development', timestamp: '2026-11-02T10:58:28.028Z' }, analysis: { executionSummary: 'Synthetic completed source', reasoningSummary: 'Isolated publication crash fixture' }, findings: { findings: ['Offline fixture'], blockers: [], residualRisks: [] }, completionEvidence: { closeoutState: 'PMOS_SAVE_SUCCEEDED', pmosSaveStatus: 'SUCCEEDED', runtimeContextRefreshStatus: 'NOT_STARTED', archiveCompletenessStatus: 'PASS', executionTrailStatus: 'PARTIAL', handoffPublicationStatus: 'NOT_STARTED' } } as any
      const registrationProject = profile.projectKey === 'SG2' ? profile.projectKey : profile.projectName
      const registration = await client.promptExecution.create({ data: { taskId, conversationId, title: 'Synthetic original task', project: registrationProject, workspace: profile.workspaces[0], executionEnvironment: 'local', scope: 'implementation', promptContent: artifact.task.originalTaskRequest, status: 'running', changedFiles: [], gateSnapshot: { hostConversationId: artifact.metadata.hostConversationId, targetEnvironment: 'development', TARGET_ENVIRONMENT_GATE: 'PASS', PMOS_CONTROL_PLANE_GATE: 'PASS' } } })
      artifact.contextLinks = { promptExecutionIds: [registration.id] }
      await client.conversationArtifact.create({ data: { conversationId, taskId, project: profile.projectName, timestamp: new Date(artifact.metadata.timestamp), domains: [], tags: [], userPrompt: artifact.task.originalTaskRequest, llmResponse: artifact.analysis.executionSummary, summary: 'Not finalized', flightRecordJson: artifact as Prisma.InputJsonValue } })
      const base = `2026-11-02-11:58_${taskId.toLowerCase()}`, stem = path.join(stateRoot, '.pmos/conversations', base)
      for (const eventType of [ExecutionTrailEventType.TASK_RECEIVED, ExecutionTrailEventType.PROMPT_CAPTURED, ExecutionTrailEventType.PLAN_DECLARED, ExecutionTrailEventType.PMOS_SAVE_STARTED, ExecutionTrailEventType.RUNTIME_CONTEXT_REFRESH_STARTED, ExecutionTrailEventType.COMMAND_EXECUTED, ExecutionTrailEventType.PMOS_SAVE_SUCCEEDED]) appendExecutionTrailEvent({ baseName: base, taskId, eventType, summary: 'Synthetic completed step before finalization interruption', status: ExecutionTrailEventStatus.SUCCEEDED }, stateRoot)
      recoveryJson(stem + '.json', artifact)
      fs.writeFileSync(stem + '.md', taskId + '\n' + artifact.metadata.timestamp)
      recoveryJson(stem + '.integrity.json', createObjectIntegrityMetadata(artifact, { generatedBy: 'fixture', sourceRuntime: 'PMOS', sourceProjection: 'fixture' }))
      recoveryJson(stem + '.lock.json', createArtifactLock(artifact))
      recoveryJson(path.join(stateRoot, '.pmos/pending-artifact.json'), artifact)
      const evidence = { ...makeEvidence(), closeoutState: CloseoutState.RECOVERY_REQUIRED, recoveryRequired: true, archiveCompletenessStatus: 'PASS', executionTrailStatus: 'PRESENT', factPreservationStatus: 'BASELINE_PRESENT' } as any
      const closeoutRef = `apps/pmos/.pmos/recovery/closeouts/${base}.closeout.json`
      recoveryJson(path.join(stateRoot, '.pmos/recovery/closeouts', base + '.closeout.json'), evidence)
      recoveryJson(path.join(stateRoot, '.pmos/recovery/active-closeout.json'), { taskId, conversationId, closeoutEvidencePath: closeoutRef })
      const candidateProfile = profile.memorosEnabled ? resolvePmosProjectProfile({ projectName: 'ARCHITECTURE' }) : profile
      const candidateSource = profile.memorosEnabled ? { ...artifact, metadata: { ...artifact.metadata, project: candidateProfile.projectName } } : artifact
      const candidate = buildPhrOnlyPublicationCandidate({ artifact: candidateSource, closeout: evidence, closeoutRef, projectProfile: candidateProfile })
      const conversationArtifactPath = `apps/pmos/.pmos/conversations/${base}.json`
      let result: ReturnType<typeof writePhrPublicationAttempt> | null
      if (deliveredMemoros) {
        assert.ok(profile.memorosEnabled)
        const ack = {
          threadId: 'fixture-thread',
          sourceRecordId: 'fixture-source',
          title: 'Recovery fixture',
          projectId: 'fixture-project',
          contractVersion: 'v1',
          sourceTable: 'conversation_artifacts',
          sourceRecordExternalId: conversationId,
          alreadyImported: false,
          knowledgeProcessingId: 'fixture-processing',
          knowledgeProcessingStatus: 'knowledge_ready',
          consumerReadinessStatus: 'ready',
        } as const
        const publicationArtifact = {
          id: `${conversationId}:PUBLICATION:MEMOROS:v1`,
          taskId,
          conversationId,
          artifactKind: ArtifactKind.PUBLICATION,
          artifactNature: ArtifactNature.DERIVED,
          version: 'v1',
          status: ArtifactStatus.DELIVERED,
          createdAt: artifact.metadata.timestamp,
          sourceRefs: [{ sourceArtifactKind: ArtifactKind.CLOSEOUT, sourceArtifactRef: closeoutRef }],
          payload: {
            targetSystem: 'MEMOROS',
            endpoint: 'https://memoros.example.invalid',
            projectId: ack.projectId,
            attemptedAt: artifact.metadata.timestamp,
            publishedAt: artifact.metadata.timestamp,
            sourceConversationArtifactId: 'fixture-conversation-artifact',
            sourceConversationId: conversationId,
            sourceHandoffArtifactId: null,
            ack,
            consumerReadiness: null,
            error: null,
          },
        } satisfies NonNullable<Parameters<typeof publishRequiredSpendGuruPhrBeforePendingClear>[0]['publicationArtifact']>
        await client.artifact.create({ data: { ...publicationArtifact, createdAt: new Date(publicationArtifact.createdAt) } })
        const published = publishRequiredSpendGuruPhrBeforePendingClear({
          pendingArtifactPath: path.join(stateRoot, '.pmos/pending-artifact.json'),
          artifact,
          closeout: { ...candidate.closeout, factPreservationNotes: [], manualRecoveryInstructions: [] },
          closeoutRef,
          conversationArtifactPath,
          sidecarPath: path.join(dir, 'publication-receipt.json'),
          repositoryPath,
          projectProfile: profile,
          publicationArtifact,
          publicationAck: ack,
        })
        const handoff = published.handoffForPublication
        await client.artifact.create({
          data: {
            ...handoff,
            createdAt: new Date(Date.parse(artifact.metadata.timestamp) + 1000),
            payload: handoff.payload as unknown as Prisma.InputJsonValue,
            copyReadyText: handoff.payload.copyReadyText,
          },
        })
        result = published.publication.result
      } else {
        result = writePhrPublicationAttempt({ publication: buildPhrPublicationInput({ artifact, closeout: candidate.closeout, handoff: candidate.handoff, closeoutRef, conversationArtifactPath }), repositoryPath })
      }
      assert.ok(result)
      assert.equal(result.status, 'PUBLISHED', result.error ?? '')
      const args = { stateRoot, repositoryPath, commitSha: result.commitSha!, bundlePath: result.bundlePath!, projectKey: profile.projectKey, taskId }
      const options = () => createPublishedRecoveryOperations({ client, stateRoot, profile, taskId, databaseIdentity: async () => { assert.equal(new URL(url).hostname, '127.0.0.1') } })
      const bundle = path.join(repositoryPath, result.bundlePath!)
      return { args, options, bundle, hashes: recoveryHashes(bundle), artifact, registration, base, stateRoot, repositoryPath, taskId, conversationId }
    }
    for (const phase of ['ACK_VERIFIED', 'POSTGRES_FINALIZED', 'PENDING_CLEARED', 'REGISTRATION_COMPLETED']) await t.test(`interruption at ${phase}; resume and repeated no-op`, async () => {
      const f = await fixture(), ops = f.options()
      ops.checkpoint = async at => { if (at === phase) throw new Error('simulated interruption') }
      await assert.rejects(resumePublishedCloseout({ ...f.args, operations: ops }), /simulated interruption/)
      assert.equal((await client.promptExecution.findUnique({ where: { id: f.registration.id } }))?.status, phase === 'REGISTRATION_COMPLETED' ? 'completed' : 'running')
      assert.equal((await resumePublishedCloseout({ ...f.args, operations: f.options() })).status, 'RECOVERED')
      const record = await client.conversationArtifact.findUnique({ where: { conversationId: f.conversationId } }), handoffs = await client.artifact.findMany({ where: { taskId: f.taskId } })
      assert.equal((await resumePublishedCloseout({ ...f.args, operations: f.options() })).status, 'ALREADY_COMPLETE')
      assert.deepEqual(await client.conversationArtifact.findUnique({ where: { conversationId: f.conversationId } }), record)
      assert.deepEqual(await client.artifact.findMany({ where: { taskId: f.taskId } }), handoffs)
      assert.equal(await client.conversationArtifact.count({ where: { taskId: f.taskId } }), 1)
      assert.equal(handoffs.length, 1)
      assert.ok((handoffs[0].payload as any).currentState.includes('FINAL_VERDICT = PASS'))
      assert.ok((handoffs[0].payload as any).currentState.includes('PENDING_ARTIFACT_SLOT_FINAL = CLEAR'))
      assert.equal(fs.existsSync(path.join(f.stateRoot, '.pmos/pending-artifact.json')), false)
      const snapshot = await readRuntimeAuthoritySnapshot(client)
      const runtimeIntegrity = buildRuntimeAuthorityIntegrity(snapshot, renderRuntimeAuthorityMarkdown(snapshot))
      assert.equal(JSON.parse(fs.readFileSync(path.join(f.stateRoot, '.context/runtime-context.integrity.json'), 'utf8')).runtimeStateHash, runtimeIntegrity.runtimeStateHash)
      assert.deepEqual(recoveryHashes(f.bundle), f.hashes)
      assert.equal(recoveryCommand('git', ['rev-parse', 'HEAD'], f.repositoryPath), f.args.commitSha)
    })
    await t.test('SRM shares recovery; SG2 cannot bypass required MEMOROS', async () => {
      const srm = await fixture('SRM')
      assert.equal((await resumePublishedCloseout({ ...srm.args, operations: srm.options() })).status, 'RECOVERED')
      const sg2 = await fixture('SG2')
      await assert.rejects(resumePublishedCloseout({ ...sg2.args, operations: sg2.options() }), /MEMOROS/)
    })
    for (const kind of ['foreign-pending', 'wrong-task', 'wrong-conversation', 'foreign-registration-project', 'unconfirmed-commit', 'corrupt-bundle', 'digest-mismatch', 'missing-publication']) await t.test(`reject ${kind}`, async () => {
      const f = await fixture(), args = { ...f.args }
      if (kind === 'foreign-pending') recoveryJson(path.join(f.stateRoot, '.pmos/pending-artifact.json'), { ...f.artifact, metadata: { ...f.artifact.metadata, taskId: 'FOREIGN-TASK' } })
      if (kind === 'wrong-task') args.taskId = 'FOREIGN-TASK'
      if (kind === 'wrong-conversation') await client.promptExecution.update({ where: { id: f.registration.id }, data: { conversationId: 'foreign-conversation' } })
      if (kind === 'foreign-registration-project') await client.promptExecution.update({ where: { id: f.registration.id }, data: { project: 'SRM' } })
      if (kind === 'missing-publication') args.bundlePath = 'history/2026/11/02/absent'
      if (kind === 'unconfirmed-commit' || kind === 'corrupt-bundle' || kind === 'digest-mismatch') {
        fs.writeFileSync(path.join(f.bundle, 'conversation-artifact.json'), '{}\n')
        for (const a of [['add', '.'], kind === 'digest-mismatch' ? ['commit', '--amend', '--no-edit'] : ['commit', '-m', 'Synthetic invalid bundle']]) recoveryCommand('git', a, f.repositoryPath)
        args.commitSha = recoveryCommand('git', ['rev-parse', 'HEAD'], f.repositoryPath)
        if (kind === 'corrupt-bundle' || kind === 'digest-mismatch') recoveryCommand('git', ['push', ...(kind === 'digest-mismatch' ? ['--force'] : []), 'origin', 'HEAD:main'], f.repositoryPath)
      }
      const pending = fs.readFileSync(path.join(f.stateRoot, '.pmos/pending-artifact.json'), 'utf8')
      await assert.rejects(resumePublishedCloseout({ ...args, operations: f.options() }))
      assert.equal(fs.readFileSync(path.join(f.stateRoot, '.pmos/pending-artifact.json'), 'utf8'), pending)
      assert.equal(await client.artifact.count({ where: { taskId: f.taskId, artifactKind: 'HANDOFF' } }), 0)
    })
    await t.test('concurrent recovery cannot displace the same workspace lock', async () => {
      const f = await fixture()
      let entered!: () => void, proceed!: () => void
      const started = new Promise<void>(r => { entered = r }), gate = new Promise<void>(r => { proceed = r }), ops = f.options()
      ops.checkpoint = async phase => { if (phase === 'ACK_VERIFIED') { entered(); await gate } }
      const first = resumePublishedCloseout({ ...f.args, operations: ops })
      await started
      await assert.rejects(resumePublishedCloseout({ ...f.args, operations: f.options() }), /lock held/)
      proceed()
      assert.equal((await first).status, 'RECOVERED')
      assert.equal(await client.artifact.count({ where: { taskId: f.taskId, artifactKind: 'HANDOFF' } }), 1)
      assert.deepEqual(recoveryHashes(f.bundle), f.hashes)
    })
    await t.test('lock age never permits stealing a live PMOS writer', () => {
      const file = path.join(root, 'age-lock'), release = acquirePmosLock(file, 'fixture-conversation')
      const value = JSON.parse(fs.readFileSync(file, 'utf8')); value.startedAt = '2000-01-01T00:00:00Z'
      fs.writeFileSync(file, JSON.stringify(value))
      assert.throws(() => acquirePmosLock(file, 'other-conversation'), /lock held/)
      release()
    })
    await t.test('SG2 closeout without the roadmap column preserves the existing HANDOFF date and is repeatable', async () => {
      const f = await fixture('SG2', true)
      // Reproduce the observed SG2 schema difference on disposable loopback PostgreSQL.
      await client.$executeRaw`ALTER TABLE "prompt_executions" DROP COLUMN "roadmap_node_id"`
      const readRegistration = () => client.promptExecution.findUniqueOrThrow({
        where: { id: f.registration.id },
        select: { status: true, completedAt: true },
      })
      const readHandoffDate = async () => (await client.artifact.findUniqueOrThrow({
        where: { id: `${f.conversationId}:HANDOFF:v1` },
        select: { createdAt: true },
      })).createdAt
      const originalHandoffDate = await readHandoffDate()
      assert.notEqual(originalHandoffDate.toISOString(), f.artifact.metadata.timestamp)
      assert.equal((await readRegistration()).status, 'running')
      assert.equal((await resumePublishedCloseout({ ...f.args, operations: f.options() })).status, 'RECOVERED')
      const registration = await readRegistration()
      assert.equal(registration.status, 'completed')
      assert.ok(registration.completedAt)
      assert.equal(fs.existsSync(path.join(f.stateRoot, '.pmos/pending-artifact.json')), false)
      assert.equal((await resumePublishedCloseout({ ...f.args, operations: f.options() })).status, 'ALREADY_COMPLETE')
      assert.deepEqual(await readRegistration(), registration)
      assert.deepEqual(await readHandoffDate(), originalHandoffDate)
      assert.equal(await client.artifact.count({ where: { taskId: f.taskId, artifactKind: 'HANDOFF' } }), 1)
      assert.deepEqual(recoveryHashes(f.bundle), f.hashes)
      assert.equal(recoveryCommand('git', ['rev-parse', 'HEAD'], f.repositoryPath), f.args.commitSha)
    })
  } finally {
    await client.$disconnect()
    recoveryCommand(path.join(bin, 'pg_ctl'), ['-D', data, '-m', 'immediate', '-w', 'stop'], root)
    fs.rmSync(root, { recursive: true, force: true })
  }
})
