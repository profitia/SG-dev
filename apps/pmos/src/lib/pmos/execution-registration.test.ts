import assert from 'node:assert/strict'
import test from 'node:test'

import {
  assertDatabaseIdentity,
  assertNewRegistrationInput,
  assertRegistrationMatches,
  assertPmosCloseoutIdentity,
  assertControlPlaneContinuity,
  assertTaskConversationBinding,
  deriveTaskConversationId,
  expectedDatabaseName,
  readExecutionSdkReservation,
  registrationGateSnapshot,
  validateExecutionRegistrationInput,
} from './execution-registration'

const input = {
  schemaVersion: '1.0',
  taskId: 'SG2-GOVERNANCE-001',
  conversationId: 'conversation-governance-001',
  title: 'Governance task',
  project: 'SpendGuru 2.0',
  workspace: 'SG-dev',
  executionEnvironment: 'codex',
  targetEnvironment: 'development',
  scope: 'governance',
  originalTaskRequest: 'Implement governance.',
  declaredTargetPaths: ['Canon/a.md', './apps/pmos/a.ts', 'Canon/a.md'],
  gates: {
    ROUTING_GATE: 'PASS',
    CODE_STATE_GATE: 'PASS',
    TASK_INPUT_GATE: 'PASS',
    PMOS_RUNTIME_GATE: 'WARNING',
    TARGET_ENVIRONMENT_GATE: 'PASS',
    PMOS_CONTROL_PLANE_GATE: 'PASS',
  },
} as const

test('validates and normalizes an honest pre-execution registration', () => {
  const parsed = validateExecutionRegistrationInput(input)
  assert.deepEqual(parsed.declaredTargetPaths, ['Canon/a.md', 'apps/pmos/a.ts'])
})

test('rejects completion evidence, blocked gates, and escaping paths', () => {
  assert.throws(() => validateExecutionRegistrationInput({ ...input, gates: { ...input.gates, ROUTING_GATE: 'BLOCKED' } }), /BLOCKED/)
  assert.throws(() => validateExecutionRegistrationInput({ ...input, declaredTargetPaths: ['../other-repo/file'] }), /repository-relative/)
})

test('new SDK reservation is persisted and legacy registration keeps the same task identity', () => {
  const parsed = validateExecutionRegistrationInput({
    ...input, schemaVersion: '2.0', hostConversationId: 'actual-host-001', conversationId: undefined, initiativeId: 'EXISTING-INITIATIVE',
  })
  const gates = registrationGateSnapshot(parsed)
  const stored = readExecutionSdkReservation({...parsed, gateSnapshot: gates})
  const legacy = readExecutionSdkReservation({...parsed, gateSnapshot: registrationGateSnapshot(parsed, false)})
  assert.equal(stored?.initiativeId, 'EXISTING-INITIATIVE')
  assert.equal(stored?.reservationId, legacy?.reservationId)
  assert.notEqual(stored?.profileId, legacy?.profileId)
  assert.equal(readExecutionSdkReservation({...parsed, scope: 'documentation',
    gateSnapshot: registrationGateSnapshot({...parsed, scope: 'documentation'})}), null)
  assert.throws(() => readExecutionSdkReservation({...parsed, gateSnapshot: {...gates, sdkTaskReservationId: 'forged'}}),
    /no longer matches/)
})

test('new registration refuses scopes that cannot enter canonical closeout', () => {
  const current = { ...input, schemaVersion: '2.0', hostConversationId: 'actual-host-001', conversationId: undefined }
  for (const scope of ['governance', 'architecture', 'implementation', 'audit', 'product', 'documentation']) {
    assert.doesNotThrow(() => assertNewRegistrationInput(validateExecutionRegistrationInput({ ...current, scope })))
  }
  for (const scope of ['platform', 'integration', 'arch', 'unknown']) {
    const parsed = validateExecutionRegistrationInput({ ...current, scope })
    assert.throws(() => assertNewRegistrationInput(parsed), /canonical scope/)
    // Exact historical replay still reads its original input; never rewrite it.
    assert.equal(parsed.scope, scope)
  }
})

test('SRM PMOS registration and PHR closeout require a verified Development target', () => {
  const srm = {
    ...input, project: 'SRM', workspace: 'SG-dev Codespaces SRM', executionEnvironment: 'development',
    targetEnvironment: 'development',
    gates: { ...input.gates, TARGET_ENVIRONMENT_GATE: 'PASS', PMOS_CONTROL_PLANE_GATE: 'PASS' },
  }
  const parsed = validateExecutionRegistrationInput(srm)
  assert.doesNotThrow(() => assertControlPlaneContinuity(parsed.project, registrationGateSnapshot(parsed)))
  assert.throws(() => validateExecutionRegistrationInput({ ...srm, targetEnvironment: 'staging' }), /targetEnvironment=development/)
  assert.throws(() => validateExecutionRegistrationInput({ ...srm, targetEnvironment: 'production' }), /targetEnvironment=development/)
  assert.throws(() => validateExecutionRegistrationInput({ ...srm, targetEnvironment: undefined }), /targetEnvironment=development/)
  assert.throws(() => validateExecutionRegistrationInput({ ...srm, gates: { ...srm.gates, TARGET_ENVIRONMENT_GATE: 'NOT_APPLICABLE' } }), /passing TARGET_ENVIRONMENT_GATE/)
  assert.throws(() => assertControlPlaneContinuity('SRM', { ...registrationGateSnapshot(parsed), targetEnvironment: 'staging' }), /TARGET_ENVIRONMENT=development/)
  assert.doesNotThrow(() => assertPmosCloseoutIdentity('SRM', 'SRM', registrationGateSnapshot(parsed), 'development'))
  assert.throws(() => assertPmosCloseoutIdentity('SRM', 'SG2', registrationGateSnapshot(parsed), 'development'), /project mismatch/)
  assert.throws(() => assertPmosCloseoutIdentity('SRM', 'SRM', registrationGateSnapshot(parsed), 'staging'), /artifact requires TARGET_ENVIRONMENT=development/)
  assert.throws(() => assertPmosCloseoutIdentity('SRM', 'SRM', registrationGateSnapshot(parsed)), /artifact requires TARGET_ENVIRONMENT=development/)
})

test('direct PMOS registration refuses SG2 Staging, Production and missing target identity', () => {
  for (const targetEnvironment of ['staging', 'production']) {
    assert.throws(() => validateExecutionRegistrationInput({ ...input, targetEnvironment }), /targetEnvironment=development/)
  }
  assert.throws(() => validateExecutionRegistrationInput({ ...input, targetEnvironment: undefined }), /targetEnvironment=development/)
  assert.throws(() => validateExecutionRegistrationInput({ ...input, gates: { ...input.gates, TARGET_ENVIRONMENT_GATE: 'NOT_APPLICABLE' } }), /requires passing/)
  assert.throws(() => validateExecutionRegistrationInput({ ...input, gates: { ...input.gates, PMOS_CONTROL_PLANE_GATE: 'NOT_APPLICABLE' } }), /requires passing/)
  const parsed = validateExecutionRegistrationInput(input)
  assert.doesNotThrow(() => assertControlPlaneContinuity(parsed.project, registrationGateSnapshot(parsed)))
  assert.throws(() => assertPmosCloseoutIdentity('SG2', 'SG2', registrationGateSnapshot(parsed), 'staging'), /artifact requires TARGET_ENVIRONMENT=development/)
  assert.throws(() => assertPmosCloseoutIdentity('SG2', 'SG2', registrationGateSnapshot(parsed)), /artifact requires TARGET_ENVIRONMENT=development/)
})

test('historical registrations remain recoverable but new snapshots cannot omit their target', () => {
  const parsed = validateExecutionRegistrationInput(input)
  assert.doesNotThrow(() => assertControlPlaneContinuity('SG2', parsed.gates))
  assert.doesNotThrow(() => assertPmosCloseoutIdentity('SG2', 'SG2', parsed.gates, 'development'))
  assert.doesNotThrow(() => assertPmosCloseoutIdentity('SRM', 'SRM', parsed.gates))
  assert.throws(() => assertPmosCloseoutIdentity('SRM', 'SRM', parsed.gates, 'staging'), /artifact requires TARGET_ENVIRONMENT=development/)
  assert.doesNotThrow(() => assertControlPlaneContinuity('SG2', { ...parsed.gates, __targetEnvironment: 'development' }))
  assert.throws(() => assertControlPlaneContinuity('SG2', { ...parsed.gates, __targetEnvironment: 'staging' }), /TARGET_ENVIRONMENT=development/)
  assert.throws(() => assertControlPlaneContinuity('SG2', {
    ...parsed.gates, targetEnvironment: 'development', __targetEnvironment: 'staging',
  }), /conflicting target-environment fields/)
})

test('enforces project-specific database name and Neon endpoint identity', () => {
  assert.equal(expectedDatabaseName('SRM'), 'srm_pmos')
  assert.equal(expectedDatabaseName('SpendGuru 2.0'), 'neondb')
  assert.equal(expectedDatabaseName('CIC'), 'neondb')
  assert.doesNotThrow(() => assertDatabaseIdentity(
    'srm_pmos',
    'SRM',
    'postgresql://user:secret@ep-dark-frost-b1fmda7e.c-5.eu-central-1.aws.neon.tech/srm_pmos',
  ))
  assert.throws(() => assertDatabaseIdentity(
    'neondb',
    'CIC',
    'postgresql://user:secret@ep-plain-king-al45f92h.c-3.eu-central-1.aws.neon.tech/neondb',
  ), /endpoint identity mismatch/)
  assert.throws(() => assertDatabaseIdentity('undefined', 'SRM', 'postgresql://user:secret@example.com/undefined'), /identity mismatch/)
  assert.throws(() => expectedDatabaseName('unknown'), /Unknown PMOS project/)
})

test('Architecture rejects owner credentials, foreign host suffixes and unencrypted connections', () => {
  const correct = 'postgresql://architecture_pmos_runtime:fixture@ep-solitary-unit-b9b3imd3.c-7.eu-central-1.aws.neon.tech/architecture_pmos?sslmode=require'
  assert.doesNotThrow(() => assertDatabaseIdentity('architecture_pmos', 'ARCHITECTURE', correct))
  assert.throws(() => assertDatabaseIdentity('architecture_pmos', 'ARCHITECTURE', correct.replace('architecture_pmos_runtime:', 'neondb_owner:')), /runtime role/)
  assert.throws(() => assertDatabaseIdentity('architecture_pmos', 'ARCHITECTURE', correct.replace('.c-7.eu-central-1.aws.neon.tech', '.foreign.example')), /identity mismatch/)
  assert.throws(() => assertDatabaseIdentity('architecture_pmos', 'ARCHITECTURE', correct.replace('sslmode=require', 'sslmode=disable')), /runtime role/)
  assert.throws(() => assertDatabaseIdentity('architecture_sg_lab', 'ARCHITECTURE', correct), /database identity mismatch/)
})

test('idempotence accepts the same registration and rejects identity drift', () => {
  const parsed = validateExecutionRegistrationInput(input)
  const existing = {
    id: 'prompt-1',
    taskId: parsed.taskId,
    conversationId: parsed.conversationId,
    title: parsed.title,
    project: parsed.project,
    workspace: parsed.workspace,
    executionEnvironment: parsed.executionEnvironment,
    scope: parsed.scope,
    promptContent: parsed.originalTaskRequest,
    declaredTargetPaths: parsed.declaredTargetPaths,
    gateSnapshot: registrationGateSnapshot(parsed),
    status: 'running',
  }
  assert.doesNotThrow(() => assertRegistrationMatches(existing, parsed))
  assert.doesNotThrow(() => assertRegistrationMatches({ ...existing, gateSnapshot: parsed.gates }, parsed))
  assert.doesNotThrow(() => assertRegistrationMatches({
    ...existing, gateSnapshot: { ...parsed.gates, __targetEnvironment: 'development' },
  }, parsed))
  assert.throws(() => assertRegistrationMatches({ ...existing, conversationId: 'other-conversation' }, parsed), /different input/)
})

test('one real chat can own distinct immutable PMOS tasks in every active project', () => {
  const hostConversationId = '01a0a8e3-4cb3-7a43-8680-22132e5ee2a2'
  const projects = [
    { project: 'SpendGuru 2.0', workspace: 'SG-dev' },
    { project: 'SRM', workspace: 'SG-dev Codespaces SRM' },
    { project: 'Conversational Intelligence Core', workspace: 'conversational-intelligence-core' },
  ]
  for (const profile of projects) {
    const first = validateExecutionRegistrationInput({
      ...input, ...profile, schemaVersion: '2.0', taskId: 'TASK-001', conversationId: undefined, hostConversationId,
    })
    const second = validateExecutionRegistrationInput({
      ...input, ...profile, schemaVersion: '2.0', taskId: 'TASK-002', conversationId: undefined, hostConversationId,
    })
    assert.notEqual(first.conversationId, second.conversationId)
    assert.equal(first.conversationId, deriveTaskConversationId(profile.project, 'TASK-001'))
    assert.equal(registrationGateSnapshot(first).hostConversationId, hostConversationId)
    assert.doesNotThrow(() => assertTaskConversationBinding(profile.project, first.taskId, first.conversationId, registrationGateSnapshot(first), hostConversationId))
    assert.throws(() => assertTaskConversationBinding(profile.project, first.taskId, first.conversationId, registrationGateSnapshot(first), 'another-chat'), /does not match/)
    assert.throws(() => assertTaskConversationBinding(profile.project, second.taskId, first.conversationId, registrationGateSnapshot(second), hostConversationId), /does not match/)
  }
})

test('task-scoped identity is deterministic, rejects host impersonation, and preserves historical recovery', () => {
  const first = validateExecutionRegistrationInput({
    ...input, schemaVersion: '2.0', conversationId: undefined, hostConversationId: 'real-thread-001',
  })
  const replay = validateExecutionRegistrationInput({
    ...input, schemaVersion: '2.0', conversationId: undefined, hostConversationId: 'real-thread-001',
  })
  assert.deepEqual(first, replay)
  assert.doesNotThrow(() => assertNewRegistrationInput(first))
  assert.throws(() => assertNewRegistrationInput(validateExecutionRegistrationInput(input)), /may only resume/)
  const existing = {
    id: 'prompt-v2', taskId: first.taskId, conversationId: first.conversationId,
    title: first.title, project: first.project, workspace: first.workspace,
    executionEnvironment: first.executionEnvironment, scope: first.scope,
    promptContent: first.originalTaskRequest, declaredTargetPaths: first.declaredTargetPaths,
    gateSnapshot: registrationGateSnapshot(first), status: 'running',
  }
  assert.doesNotThrow(() => assertRegistrationMatches(existing, replay))
  assert.throws(() => assertRegistrationMatches({ ...existing, gateSnapshot: { ...existing.gateSnapshot, hostConversationId: 'real-thread-002' } }, replay), /different input/)
  assert.equal(first.conversationId, validateExecutionRegistrationInput({
    ...input, schemaVersion: '2.0', conversationId: undefined, hostConversationId: 'real-thread-002',
  }).conversationId)
  assert.throws(() => validateExecutionRegistrationInput({
    ...input, schemaVersion: '2.0', hostConversationId: 'real-thread-001',
  }), /canonical task-scoped identity/)
  assert.throws(() => validateExecutionRegistrationInput({ ...input, hostConversationId: 'real-thread-001' }), /requires schemaVersion 2.0/)
  assert.doesNotThrow(() => assertTaskConversationBinding(input.project, input.taskId, input.conversationId, registrationGateSnapshot(validateExecutionRegistrationInput(input))))
  assert.throws(() => assertTaskConversationBinding(input.project, input.taskId, input.conversationId, registrationGateSnapshot(validateExecutionRegistrationInput(input)), 'false-host'), /cannot claim/)

  const unavailable = validateExecutionRegistrationInput({ ...input, schemaVersion: '2.0', conversationId: undefined, hostConversationId: null })
  assert.equal(unavailable.conversationId, first.conversationId)
  assert.equal(registrationGateSnapshot(unavailable).hostConversationIdStatus, 'UNAVAILABLE')
  assert.doesNotThrow(() => assertTaskConversationBinding(input.project, unavailable.taskId, unavailable.conversationId, registrationGateSnapshot(unavailable)))
  assert.throws(() => assertTaskConversationBinding(input.project, unavailable.taskId, unavailable.conversationId, registrationGateSnapshot(unavailable), 'invented-host'), /does not match/)
  assert.throws(() => assertTaskConversationBinding(input.project, first.taskId, first.conversationId, {
    ...registrationGateSnapshot(first), hostConversationIdStatus: 'UNAVAILABLE',
  }, 'real-thread-001'), /conflicting/)
  assert.throws(() => validateExecutionRegistrationInput({ ...input, schemaVersion: '2.0', conversationId: undefined, hostConversationId: undefined }), /explicit null/)
})
