import { resolveBaselinePaths, validateRegistry } from '../architecture-classify.mjs'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import './platform-source-hub-foundation.test.mjs'

import { validateGovernanceManifest } from './validate-governance-manifest.mjs'
import { compareProviderSnapshot, loadEnvironmentTopology, resolveEnvironmentProfile, validateEnvironmentTopology } from './environment-profile.mjs'
import {
  runGovernancePreflight, f3PrivateRouteModelCommitment, f3PrivateRouteModelRulesDigest,
  generateF3ModelNonce, f3PrivateRouteModelManifest, parseF3PrivateRouteModelManifest,
  f3PrivateRouteModelReceiptTemplateDigest, f3PrivateRouteModelReceiptPlan, f3PrivateRouteModelWriteIntent, evaluateF3PrivateRouteModel,
} from './governance-preflight.mjs'
import { createHash } from 'node:crypto'
import { resolveHistoricalProjectProfile, resolveProjectProfile } from './project-profile.mjs'
import { resolveProjectRouting, validateProjectBoundaryPolicy } from './routing-engine.mjs'

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')

// Positive unit cases own their Git state. A PR head can correctly be behind
// the live authority branch; that unrelated fact must not decide PMOS tests.
// Never alter refs in the actual repository or weaken the production gate.
function isolatedGovernanceRepository(t) {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'governance-code-state-')))
  t.after(() => fs.rmSync(root, {recursive: true, force: true}))
  const git = (...args) => execFileSync('git', args, {cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']}).trim()
  const registry = 'Canon/registries/current-architecture-baseline-v1.json'
  fs.mkdirSync(path.dirname(path.join(root, registry)), {recursive: true})
  fs.copyFileSync(path.join(repositoryRoot, registry), path.join(root, registry))
  git('init', '--quiet', '--initial-branch=main')
  git('config', 'user.name', 'Isolated governance fixture')
  git('config', 'user.email', 'governance-fixture@example.invalid')
  git('remote', 'add', 'origin', 'https://github.com/profitia/SG-dev.git')
  git('add', '--', registry)
  git('-c', 'commit.gpgsign=false', 'commit', '--quiet', '-m', 'Synthetic registered routing fixture')
  const head = git('rev-parse', 'HEAD')
  git('update-ref', 'refs/remotes/origin/main', head)
  return {root, git, head}
}

// SYNTHETIC_ONLY: applicability tests own their finite Git baseline. A new
// accepted-main commit during CI must not change these unrelated scenarios.
function registeredPreflightFixture(t) {
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'governance-preflight-fixture-'))
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
  fs.cpSync(path.join(repositoryRoot,'Canon'),path.join(root,'Canon'),{recursive:true})
  const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim()
  git('init','--initial-branch=main');git('config','user.name','Synthetic fixture');git('config','user.email','synthetic@example.invalid')
  git('remote','add','origin','https://github.com/profitia/SG-dev');git('add','Canon')
  git('-c','core.hooksPath=/dev/null','commit','-m','Synthetic registered governance fixture')
  git('update-ref','refs/remotes/origin/main','HEAD')
  return {root,git}
}

const newsfeedTargets = [
  'apps/newsfeed-runtime/src/server.ts',
  'packages/newsfeed-contracts/src/index.ts',
  '.github/workflows/newsfeed-ci.yml',
]

test('Newsfeed G1 preserves accepted owners and epoch metadata while adding three exact Architecture routes', () => {
  const registryPath = 'Canon/registries/current-architecture-baseline-v1.json'
  const before = JSON.parse(execFileSync('git', ['show', `b4023cb02e10fc7045f8b2bc173224ae3da3cb5a:${registryPath}`], { cwd: repositoryRoot, encoding: 'utf8' }))
  const current = JSON.parse(fs.readFileSync(path.join(repositoryRoot, registryPath), 'utf8'))
  const active = new Map(current.surfaces.map(row => [row.id, row]))
  for (const row of before.surfaces) assert.deepEqual(active.get(row.id), row)
  const { surfaces: oldSurfaces, ...oldMetadata } = before
  const { surfaces: currentSurfaces, ...currentMetadata } = current
  assert.deepEqual(currentMetadata, oldMetadata)
  const admitted = current.surfaces.filter(row => row.id.startsWith('NEWSFEED-BASE-'))
  assert.deepEqual(admitted.map(row => row.id), ['NEWSFEED-BASE-001', 'NEWSFEED-BASE-002', 'NEWSFEED-BASE-003'])
  for (const row of admitted) {
    assert.equal(row.currentOwner, 'Architecture Platform')
    assert.deepEqual(row.allowedProjectKeys, ['ARCHITECTURE'])
    assert.equal(row.classificationReferenceSha, 'b4023cb02e10fc7045f8b2bc173224ae3da3cb5a')
    assert.match(row.onboardingAuthorization, /G1 GRANTED: explicit owner/)
  }
  const resolved = resolveProjectRouting({ profile: resolveProjectProfile('ARCHITECTURE', repositoryRoot), targets: newsfeedTargets, repositoryRoot })
  assert.equal(resolved.ok, true, resolved.error)
  assert.deepEqual(resolved.results.map(row => row.matchedSurfaceId), admitted.map(row => row.id))
  assert.ok(resolved.results.every(row => row.highestSpecificityMatchCount === 1 && row.baselineClassification === 'ALIGNED'))
})

test('Newsfeed routing denies consumer writes, siblings, traversal and equal-specificity conflicts', () => {
  const resolve = (project, targets, root = repositoryRoot) => resolveProjectRouting({ profile: resolveProjectProfile(project, repositoryRoot), targets, repositoryRoot: root })
  for (const project of ['SG2', 'SRM']) {
    const denied = resolve(project, newsfeedTargets)
    assert.equal(denied.ok, false)
    assert.ok(denied.results.every(row => row.projectBoundaryStatus === 'DENIED'))
  }
  for (const target of ['apps/newsfeed-runtime-copy/index.ts', 'packages/newsfeed-ui/index.ts', 'packages/newsfeed-contracts-copy/index.ts', '.github/workflows/newsfeed-deploy.yml', 'apps/newsfeed-runtime/../../srm/server.ts']) assert.equal(resolve('ARCHITECTURE', [target]).ok, false, target)
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'newsfeed-conflict-'))
  try {
    const relative = 'Canon/registries/current-architecture-baseline-v1.json'
    const registry = JSON.parse(fs.readFileSync(path.join(repositoryRoot, relative), 'utf8'))
    registry.surfaces.push({ ...registry.surfaces.find(row => row.id === 'NEWSFEED-BASE-001'), id: 'NEWSFEED-CONFLICT-FIXTURE', currentOwner: 'Conflicting fixture owner' })
    fs.mkdirSync(path.dirname(path.join(scratch, relative)), { recursive: true })
    fs.writeFileSync(path.join(scratch, relative), JSON.stringify(registry))
    const conflict = resolve('ARCHITECTURE', [newsfeedTargets[0]], scratch)
    assert.equal(conflict.ok, false)
    assert.equal(conflict.results[0].resolutionStatus, 'CONFLICT')
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true })
  }
})

test('Newsfeed admission preserves the SRM intelligence, ADP and SG Runtime consumer owners', () => {
  for (const [project, owner, target] of [
    ['SRM', 'SRM Runtime', 'apps/srm/src/modules/intelligence/consumer.ts'],
    ['SRM', 'SRM Runtime', 'packages/srm-adp-ui/src/index.ts'],
    ['SG2', 'SG Runtime', 'apps/sg-runtime/app/assistant.ts'],
  ]) {
    const result = resolveProjectRouting({ profile: resolveProjectProfile(project, repositoryRoot), targets: [target], repositoryRoot })
    assert.equal(result.ok, true, result.error)
    assert.equal(result.results[0].currentOwner, owner)
    assert.equal(resolveProjectRouting({ profile: resolveProjectProfile('ARCHITECTURE', repositoryRoot), targets: [target], repositoryRoot }).ok, false)
  }
})

test('Newsfeed active canon follows its dependencies and retains explicit governance-only G1 provenance', () => {
  const result = validateGovernanceManifest(repositoryRoot)
  assert.equal(result.valid, true, result.errors.join('\n'))
  const doc = result.activeDocuments.find(row => row.id === 'newsfeed-business-and-architecture-canon')
  assert.equal(doc.owner, 'Architecture Platform')
  assert.deepEqual(doc.appliesTo, ['SG2', 'SRM', 'ARCHITECTURE'])
  for (const id of doc.dependsOn) assert.ok(result.activeDocuments.find(row => row.id === id).loadOrder < doc.loadOrder)
  const canon = fs.readFileSync(path.join(repositoryRoot, doc.path), 'utf8')
  assert.match(canon, /\*\*Status:\*\* ACTIVE/)
  assert.match(canon, /OWNER APPROVED \/ G1 GRANTED/)
  assert.match(canon, /5f2377b07ba6449062f6b5bb1b350fc0bad66664/)
  const onboarding = JSON.parse(fs.readFileSync(path.join(repositoryRoot, 'Canon/registries/architecture-onboarding-v1.json'), 'utf8'))
  const module = onboarding.plannedModules.find(row => row.capability === 'Newsfeed')
  assert.equal(module.owner, 'Architecture Platform')
  assert.equal(module.approval.decision, 'G1 GRANTED')
  assert.equal(module.approval.governanceOnly, true)
  for (const key of ['implementationAuthorized', 'resourceCreationAuthorized', 'deploymentAuthorized']) assert.equal(module.approval[key], false)
  assert.match(fs.readFileSync(path.join(repositoryRoot, module.evidenceDocument), 'utf8'), /ARCH-NEWSFEED-G1-ACTIVATION-20261103/)
})

test('repository governance manifest is valid and has one active execution canon', () => {
  const result = validateGovernanceManifest(repositoryRoot)
  assert.equal(result.valid, true, result.errors.join('\n'))
  assert.equal(result.activeDocuments.filter((document) => document.id === 'agent-execution-canon').length, 1)
  assert.equal(result.manifest.documents.find((document) => document.id === 'vsc-execution-canon').status, 'SUPERSEDED')
  assert.equal(result.manifest.documents.find((document) => document.id === 'sg2-agent-execution-canon-v2').status, 'SUPERSEDED')
})

test('project profiles route SG2 and allow only bounded CIC governance bootstrap before its registry exists', () => {
  const sg2 = resolveProjectProfile('sg-dev', repositoryRoot)
  const cic = resolveProjectProfile('CIC', repositoryRoot)
  assert.equal(sg2.projectKey, 'SG2')
  assert.equal(sg2.continuity.controlPlaneEnvironment, 'development')
  assert.equal(cic.continuity?.controlPlaneEnvironment ?? null, null)
  assert.equal(cic.repository.slug, 'profitia/conversational-intelligence-core')
  assert.throws(() => resolveProjectProfile('unregistered', repositoryRoot), /Unknown project/)

  const sg2Routing = resolveProjectRouting({ profile: sg2, targets: ['apps/pmos/package.json'], repositoryRoot })
  assert.equal(sg2Routing.ok, true)
  const tempCicRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'cic-governance-bootstrap-'))
  const bootstrapRouting = resolveProjectRouting({
    profile: cic,
    targets: ['AGENTS.md', 'governance/registries/cic-architecture-baseline-v1.json'],
    repositoryRoot: tempCicRoot,
  })
  assert.equal(bootstrapRouting.ok, true)
  assert.equal(bootstrapRouting.bootstrapMode, true)

  const productRouting = resolveProjectRouting({ profile: cic, targets: ['packages/cic-core/src/index.ts'], repositoryRoot: tempCicRoot })
  assert.equal(productRouting.ok, false)
  assert.match(productRouting.error, /restricted to declared governance paths/)

  const registryPath = path.join(tempCicRoot, cic.repository.routingRegistry)
  fs.mkdirSync(path.dirname(registryPath), { recursive: true })
  fs.writeFileSync(registryPath, JSON.stringify({
    schemaVersion: '1.0',
    classificationReferenceSha: '2f59a86144b9f578b6cdc78746bee22192b1cb9f',
    pathResolutionStrategy: 'MOST_SPECIFIC_MATCH_WINS',
    surfaces: [{
      id: 'CIC-BASE-001',
      pathPatterns: ['packages/cic-core/**'],
      currentOwner: 'CIC Core',
      currentResponsibility: 'Canonical shared conversation contracts.',
      baselineClassification: 'ALIGNED',
    }],
  }))
  const onboardedRouting = resolveProjectRouting({ profile: cic, targets: ['packages/cic-core/src/index.ts'], repositoryRoot: tempCicRoot })
  assert.equal(onboardedRouting.ok, true)
  assert.equal(onboardedRouting.bootstrapMode, undefined)
})

test('SG2 environment topology resolves exact project and provider identities', () => {
  const sg2 = resolveProjectProfile('SG2', repositoryRoot)
  for (const targetEnvironment of ['development', 'staging']) {
    const resolved = resolveEnvironmentProfile({ profile: sg2, targetEnvironment, governanceRoot: repositoryRoot })
    assert.equal(resolved.targetEnvironment, targetEnvironment)
    assert.equal(resolved.environment.github.repository, 'profitia/SG-dev')
    assert.equal(resolved.environment.github.exclusiveProjectKey, 'SG2')
    assert.match(resolved.environment.render.environmentId, /^evm-/)
    assert.match(resolved.environment.neon.branchId, /^br-/)
  }
  assert.throws(
    () => resolveEnvironmentProfile({ profile: sg2, targetEnvironment: 'production', governanceRoot: repositoryRoot }),
    /not ACTIVE.*RESERVED/,
  )
  assert.throws(
    () => resolveEnvironmentProfile({ profile: sg2, targetEnvironment: 'client-demo', governanceRoot: repositoryRoot }),
    /Unknown TARGET_ENVIRONMENT/,
  )
})

test('SG2 environment topology prevents cross-environment service and database identities', () => {
  const sg2 = resolveProjectProfile('SG2', repositoryRoot)
  const { registry } = loadEnvironmentTopology(sg2, repositoryRoot)
  const result = validateEnvironmentTopology(registry)
  assert.equal(result.valid, true, result.errors.join('\n'))

  const staging = registry.environments.staging
  const development = registry.environments.development
  assert.equal(registry.policy.continuityControlPlaneEnvironment, 'development')
  assert.equal(registry.continuityControlPlane.logicalEnvironment, 'development')
  assert.equal(registry.continuityControlPlane.stagingOrProductionRuntimeAllowed, false)
  assert.deepEqual(registry.continuityControlPlane.servesGovernedTasksTargeting, ['development'])
  assert.match(registry.continuityControlPlane.render.serviceId, /^srv-/)
  assert.equal(registry.continuityControlPlane.stagingOrProductionContinuityAllowed, false)
  assert.equal(registry.continuityControlPlane.neon.projectId, 'lucky-dream-96138453')
  assert.equal(staging.deploymentPolicy, 'MANUAL_EXACT_SHA')
  assert.equal(staging.render.services.dashboard.autoDeploy, false)
  assert.equal(staging.render.services.runtime.autoDeploy, false)
  assert.equal(staging.render.services.runtime.baselineSha, '88c9e0a2074bfafd1199a9caeb50497412a200bd')
  const sentryPromotion = staging.deploymentHistory.find(entry => entry.releaseWorkflowRunId === 41349554926)
  assert.equal(sentryPromotion.previousBaselineDeployId, 'dep-dbi4fv7lot8c73auj9og')
  assert.equal(sentryPromotion.previousBaselineSha, '48dfcd8af93fa9f5e9708653a868b89c138b6b91')
  assert.equal(sentryPromotion.observedSha, staging.render.services.runtime.baselineSha)
  assert.equal(sentryPromotion.requiredEnvironmentApproval, 'APPROVED_BY_PROFITIA')
  assert.equal(staging.deploymentHistory.at(-1).observedDeployId, staging.render.services.runtime.baselineDeployId)
  assert.equal(staging.render.services.mainRuntime.serviceId, 'srv-d98a73btqb8s73fabp90')
  assert.equal(staging.render.services.mainRuntime.autoDeploy, false)
  assert.equal(staging.liveReconciliation.sourceRevisionComposition, 'MIXED_BY_SERVICE')
  assert.equal(staging.liveReconciliation.runtimeMutationPerformed, false)
  assert.equal(staging.frozenBaseline.sourceSha, '518f1ad9d6143748d9d5f42a084cae6135b66799')
  assert.equal(staging.frozenBaseline.databaseBranchId, staging.neon.branchId)
  assert.equal(development.status, 'ACTIVE')
  assert.equal(development.github.environmentName, 'sg2-development')
  assert.equal(staging.github.environmentName, 'sg2-staging')
  assert.equal(registry.environments.production.github.environmentName, 'sg2-production')
  assert.equal(new Set(Object.values(registry.environments).map((environment) => environment.github.environmentId)).size, 3)
  assert.equal(development.isolationProof.developmentDurableJobCount, 1)
  assert.equal(development.isolationProof.stagingDurableJobCount, 0)
  assert.equal(development.isolationProof.stagingActionTraceCount, 0)
  for (const service of Object.values(development.render.services)) {
    assert.match(service.currentDeployId, /^dep-/)
  }
  assert.doesNotMatch(JSON.stringify(registry), /postgres(?:ql)?:\/\//i)
})

// These are synthetic topology fixtures, never provider verification or write targets.
// Keep rejection tests independent of whether real Staging has been legally onboarded.
function reservedSrmTopology(registry) {
  const fixture = structuredClone(registry)
  for (const name of ['staging', 'production']) {
    fixture.environments[name].status = 'RESERVED'
    fixture.environments[name].verificationStatus = 'NOT_ONBOARDED'
    fixture.environments[name].github.environmentId = null
  }
  return fixture
}

function verifiedSrmStagingTopology(registry) {
  const fixture = reservedSrmTopology(registry)
  const staging = fixture.environments.staging
  staging.status = 'ACTIVE'
  staging.verificationStatus = 'VERIFIED'
  staging.github.environmentId = 999999999
  staging.github.repository = fixture.policy.sourceAuthority
  staging.github.repositoryId = fixture.policy.sourceRepositoryId
  staging.render.projectId = fixture.policy.renderProjectId
  staging.render.services = { runtime: {
    serviceId: 'srv-synthetic-staging-test',
    autoDeploy: 'off',
    baselineDeployId: 'dep-synthetic-staging-test',
    baselineSha: 'a'.repeat(40),
  } }
  staging.neon.projectId = fixture.policy.productNeonProjectId
  staging.neon.databaseName = fixture.policy.productDatabaseName
  staging.neon.databaseId = 999999999
  staging.neon.purpose = 'SRM_APPLICATION_DATA'
  return fixture
}

test('SRM resolves verified topology and rejects reserved or prematurely activated fixtures', (t) => {
  const srm = resolveProjectProfile('SRM', repositoryRoot)
  assert.equal(srm.repository.routingRegistry, 'Canon/registries/current-architecture-baseline-v1.json')
  assert.equal(srm.repository.environmentTopologyRegistry, 'Canon/registries/srm-environment-topology-v1.json')
  assert.equal(srm.continuity.controlPlaneEnvironment, 'development')
  const { registry } = loadEnvironmentTopology(srm, repositoryRoot)
  assert.equal(validateEnvironmentTopology(registry).valid, true)
  const development = resolveEnvironmentProfile({ profile: srm, targetEnvironment: 'development', governanceRoot: repositoryRoot })
  assert.equal(development.environment.neon.databaseName, 'srm_app')
  assert.notEqual(development.environment.neon.projectId, srm.database.projectId)
  const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'srm-topology-fixture-'))
  t.after(() => fs.rmSync(temporaryRoot, { recursive: true, force: true }))
  const topologyPath = path.join(temporaryRoot, srm.repository.environmentTopologyRegistry)
  fs.mkdirSync(path.dirname(topologyPath), { recursive: true })
  const reserved = reservedSrmTopology(registry)
  fs.writeFileSync(topologyPath, JSON.stringify(reserved))
  for (const name of ['staging', 'production']) {
    assert.throws(() => resolveEnvironmentProfile({ profile: srm, targetEnvironment: name, governanceRoot: temporaryRoot }), /not ACTIVE.*RESERVED/)
    const premature = structuredClone(reserved)
    premature.environments[name].status = 'ACTIVE'
    premature.environments[name].verificationStatus = 'VERIFIED'
    fs.writeFileSync(topologyPath, JSON.stringify(premature))
    assert.throws(() => resolveEnvironmentProfile({ profile: srm, targetEnvironment: name, governanceRoot: temporaryRoot }), /lacks required provider identities/)
    fs.writeFileSync(topologyPath, JSON.stringify(reserved))
  }
  const active = verifiedSrmStagingTopology(registry)
  fs.writeFileSync(topologyPath, JSON.stringify(active))
  assert.equal(validateEnvironmentTopology(active).valid, true)
  assert.equal(resolveEnvironmentProfile({ profile: srm, targetEnvironment: 'staging', governanceRoot: temporaryRoot }).environment.verificationStatus, 'VERIFIED')
  const routed = resolveProjectRouting({ profile: srm, targets: ['apps/srm/package.json', 'Canon/registries/srm-environment-topology-v1.json', 'scripts/governance/environment-profile.mjs'], repositoryRoot })
  assert.equal(routed.ok, true)
  assert.deepEqual(routed.results.map((entry) => entry.baselineClassification), ['ALIGNED', 'ALIGNED', 'ALIGNED'])
})

test('SRM active environment fails closed on wrong repository, Neon project, or product database', () => {
  const srm = resolveProjectProfile('SRM', repositoryRoot)
  const original = loadEnvironmentTopology(srm, repositoryRoot).registry
  const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'srm-environment-identity-'))
  const topologyPath = path.join(temporaryRoot, srm.repository.environmentTopologyRegistry)
  fs.mkdirSync(path.dirname(topologyPath), { recursive: true })
  const resolve = (mutate) => {
    const copy = structuredClone(original)
    mutate(copy.environments.development)
    fs.writeFileSync(topologyPath, JSON.stringify(copy))
    return () => resolveEnvironmentProfile({ profile: srm, targetEnvironment: 'development', governanceRoot: temporaryRoot })
  }
  assert.throws(resolve((environment) => { environment.github.repository = 'profitia/other' }), /wrong GitHub repository/)
  assert.throws(resolve((environment) => { environment.github.repositoryId = 999 }), /verified SRM GitHub identity/)
  assert.throws(resolve((environment) => { environment.neon.projectId = srm.database.projectId }), /PMOS database identity/)
  assert.throws(resolve((environment) => { environment.neon.databaseName = srm.database.databaseName }), /PMOS database identity/)
  assert.throws(resolve((environment) => { environment.render.projectId = 'prj-other' }), /wrong SRM Render project identity/)
  assert.throws(resolve((environment) => { environment.neon.projectId = 'wrong-neon-project' }), /wrong SRM product Neon project identity/)
  assert.throws(resolve((environment) => { environment.neon.databaseName = 'wrong_database' }), /wrong SRM product database identity/)
  assert.throws(resolve((environment) => { environment.neon.databaseId = null }), /application database identity/)
})

test('SRM preflight preserves RESERVED rejection and requires live evidence for verified Staging', async (t) => {
  const input = {
    mode: 'development', project: 'SRM', target_environment: 'development', task_id: 'srm-environment-test',
    conversation_id: 'srm-environment-test-conversation', title: 'SRM governance test',
    workspace: 'SG-dev Codespaces SRM', execution_environment: 'codespaces', scope: 'governance',
    targets: ['Canon/registries/profitia-projects-v1.json'], legacyExceptions: [], repository_root: repositoryRoot,
    ci: false, offline: true, allowDirty: true, requireBegin: false, skipRuntime: true, checkEstate: false,
  }
  const development = runGovernancePreflight(input)
  assert.equal(development.gates.TARGET_ENVIRONMENT_GATE.status, 'PASS')
  assert.equal(development.gates.PMOS_CONTROL_PLANE_GATE.status, 'PASS')
  const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'srm-preflight-fixture-'))
  t.after(() => fs.rmSync(temporaryRoot, { recursive: true, force: true }))
  // The module's governance root is intentionally fixed. Copy the real executable
  // and Canon into an isolated fixture rather than adding an override to production.
  fs.cpSync(path.join(repositoryRoot, 'Canon'), path.join(temporaryRoot, 'Canon'), { recursive: true })
  fs.cpSync(path.join(repositoryRoot, 'scripts/governance'), path.join(temporaryRoot, 'scripts/governance'), { recursive: true })
  fs.copyFileSync(path.join(repositoryRoot, 'scripts/architecture-classify.mjs'), path.join(temporaryRoot, 'scripts/architecture-classify.mjs'))
  fs.copyFileSync(path.join(repositoryRoot, 'AGENTS.md'), path.join(temporaryRoot, 'AGENTS.md'))
  const srm = resolveProjectProfile('SRM', repositoryRoot)
  const original = loadEnvironmentTopology(srm, repositoryRoot).registry
  const topologyPath = path.join(temporaryRoot, srm.repository.environmentTopologyRegistry)
  fs.writeFileSync(topologyPath, JSON.stringify(reservedSrmTopology(original)))
  const { runGovernancePreflight: fixturePreflight } = await import(path.join(temporaryRoot, 'scripts/governance/governance-preflight.mjs'))
  for (const target_environment of ['staging', 'production']) {
    const result = fixturePreflight({ ...input, target_environment })
    assert.equal(result.gates.TARGET_ENVIRONMENT_GATE.status, 'BLOCKED')
    assert.equal(result.gates.PMOS_BEGIN_GATE.status, 'NOT_APPLICABLE')
    assert.equal(result.gates.PMOS_RUNTIME_GATE.status, 'NOT_APPLICABLE')
    assert.equal(result.verdict, 'BLOCKED')
  }
  const active = verifiedSrmStagingTopology(original)
  fs.writeFileSync(topologyPath, JSON.stringify(active))
  const missingProof = fixturePreflight({ ...input, target_environment: 'staging' })
  assert.equal(missingProof.gates.TARGET_ENVIRONMENT_GATE.status, 'PASS')
  assert.equal(missingProof.gates.LIVE_PROVIDER_DRIFT_GATE.status, 'BLOCKED')
  assert.equal(missingProof.gates.PMOS_BEGIN_GATE.status, 'NOT_APPLICABLE')
  assert.equal(missingProof.gates.PMOS_RUNTIME_GATE.status, 'NOT_APPLICABLE')
  assert.equal(missingProof.verdict, 'BLOCKED')
  const staging = active.environments.staging
  const snapshotPath = path.join(temporaryRoot, 'synthetic-provider-snapshot.json')
  const snapshot = {
    capturedAt: new Date().toISOString(),
    source: { render: 'render-api', neon: 'neon-api' },
    renderServices: [{
      id: staging.render.services.runtime.serviceId,
      environmentId: staging.render.environmentId,
      repo: 'https://github.com/profitia/SG-dev',
      autoDeploy: 'off', liveStatus: 'live',
      liveDeployId: staging.render.services.runtime.baselineDeployId,
      liveSha: staging.render.services.runtime.baselineSha,
    }],
    neonBranches: [{ id: staging.neon.branchId, projectId: staging.neon.projectId, name: staging.neon.branchName }],
  }
  fs.writeFileSync(snapshotPath, JSON.stringify(snapshot))
  const verified = fixturePreflight({ ...input, target_environment: 'staging', provider_snapshot: snapshotPath })
  assert.equal(verified.gates.TARGET_ENVIRONMENT_GATE.status, 'PASS')
  assert.equal(verified.gates.LIVE_PROVIDER_DRIFT_GATE.status, 'PASS')
  assert.equal(verified.gates.PMOS_BEGIN_GATE.status, 'NOT_APPLICABLE')
  snapshot.renderServices[0].liveSha = 'b'.repeat(40)
  fs.writeFileSync(snapshotPath, JSON.stringify(snapshot))
  const drift = fixturePreflight({ ...input, target_environment: 'staging', provider_snapshot: snapshotPath })
  assert.equal(drift.gates.LIVE_PROVIDER_DRIFT_GATE.status, 'BLOCKED')
  assert.equal(drift.verdict, 'BLOCKED')
  const wrongExecution = runGovernancePreflight({ ...input, execution_environment: 'staging' })
  assert.equal(wrongExecution.gates.PMOS_CONTROL_PLANE_GATE.status, 'BLOCKED')
})

test('fresh provider snapshots detect Staging SHA drift, auto-deploy drift and unregistered services', () => {
  const sg2 = resolveProjectProfile('SG2', repositoryRoot)
  const { registry } = loadEnvironmentTopology(sg2, repositoryRoot)
  const staging = registry.environments.staging
  const capturedAt = new Date().toISOString()
  const snapshot = {
    capturedAt,
    source: { render: 'render-api', neon: 'neon-api' },
    renderServices: Object.values(staging.render.services).map((service) => ({
      id: service.serviceId,
      environmentId: staging.render.environmentId,
      repo: 'https://github.com/profitia/SG-dev',
      autoDeploy: service.autoDeploy,
      liveStatus: 'live',
      liveDeployId: service.baselineDeployId,
      liveSha: service.baselineSha,
    })),
    neonBranches: [{ id: staging.neon.branchId, projectId: staging.neon.projectId, name: staging.neon.branchName }],
  }
  assert.equal(compareProviderSnapshot(registry, 'staging', snapshot).valid, true)
  const drifted = structuredClone(snapshot)
  drifted.renderServices[0].liveSha = '48dfcd8af93fa9f5e9708653a868b89c138b6b91'
  drifted.renderServices[1].autoDeploy = true
  drifted.renderServices.push({ ...drifted.renderServices[0], id: 'srv-unregistered' })
  const result = compareProviderSnapshot(registry, 'staging', drifted)
  assert.equal(result.valid, false)
  assert.match(result.errors.join('\n'), /Staging baseline drift/)
  assert.match(result.errors.join('\n'), /autoDeploy drift/)
  assert.match(result.errors.join('\n'), /Unregistered SG2 Render service/)
  assert.equal(compareProviderSnapshot(registry, 'staging', { ...snapshot, capturedAt: '2020-01-01T00:00:00Z' }).valid, false)
})

test('SRM provider snapshot detects an unregistered Development service without borrowing SG2 identity', () => {
  const srm = resolveProjectProfile('SRM', repositoryRoot)
  const { registry } = loadEnvironmentTopology(srm, repositoryRoot)
  const development = registry.environments.development
  const snapshot = {
    capturedAt: new Date().toISOString(),
    source: { render: 'render-api', neon: 'neon-api' },
    renderServices: [{
      id: 'srv-unregistered-srm',
      environmentId: development.render.environmentId,
      repo: 'https://github.com/profitia/SG-dev.git',
      autoDeploy: 'no',
      liveStatus: 'live',
    }],
    neonBranches: [{ id: development.neon.branchId, projectId: development.neon.projectId, name: development.neon.branchName }],
  }
  const result = compareProviderSnapshot(registry, 'development', snapshot)
  assert.equal(result.valid, false)
  assert.match(result.errors.join('\n'), /Unregistered SRM Render service/)
})

test('SG2 PMOS applies only to Development and creates no Staging or Production continuity', t => {
  const {root:fixtureRoot}=registeredPreflightFixture(t)
  const input = {
    mode: 'development',
    project: 'SG2',
    target_environment: 'staging',
    task_id: 'governance-test-pmos-control-plane',
    conversation_id: 'governance-test-pmos-control-plane-conversation',
    title: 'Governance test PMOS control plane',
    workspace: 'SG-dev',
    execution_environment: 'development',
    scope: 'governance-test',
    targets: ['Canon/adapters/sg2-project-adapter-v1.md'],
    legacyExceptions: [],
    repository_root: fixtureRoot,
    json: false,
    ci: false,
    offline: true,
    allowDirty: true,
    requireBegin: false,
    skipRuntime: true,
    checkEstate: false,
  }

  const staging = runGovernancePreflight(input)
  assert.equal(staging.gates.PMOS_CONTROL_PLANE_GATE.status, 'NOT_APPLICABLE')
  assert.equal(staging.gates.PMOS_RUNTIME_GATE.status, 'NOT_APPLICABLE')
  assert.equal(staging.gates.PMOS_BEGIN_GATE.status, 'NOT_APPLICABLE')
  assert.equal(staging.gates.LIVE_PROVIDER_DRIFT_GATE.status, 'BLOCKED')
  assert.equal(staging.verdict, 'BLOCKED')
  const unreadableSnapshot = runGovernancePreflight({ ...input, provider_snapshot: path.join(os.tmpdir(), 'missing-sg2-provider-snapshot.json') })
  assert.equal(unreadableSnapshot.gates.TARGET_ENVIRONMENT_GATE.status, 'PASS')
  assert.equal(unreadableSnapshot.gates.LIVE_PROVIDER_DRIFT_GATE.status, 'BLOCKED')

  const reservedProduction = runGovernancePreflight({ ...input, target_environment: 'production' })
  assert.equal(reservedProduction.gates.TARGET_ENVIRONMENT_GATE.status, 'BLOCKED')
  assert.equal(reservedProduction.gates.PMOS_BEGIN_GATE.status, 'NOT_APPLICABLE')
  assert.equal(reservedProduction.verdict, 'BLOCKED')

  const development = runGovernancePreflight({ ...input, target_environment: 'development' })
  assert.equal(development.gates.PMOS_CONTROL_PLANE_GATE.status, 'PASS')
  assert.equal(development.verdict, 'PASS')

  const sameHostNewTask = runGovernancePreflight({
    ...input, target_environment: 'development', conversation_id: undefined,
    host_conversation_id: 'real-chat-001', task_id: 'governance-test-second-task',
  })
  assert.equal(sameHostNewTask.gates.TASK_INPUT_GATE.status, 'PASS')
  assert.equal(sameHostNewTask.gates.PMOS_BEGIN_GATE.status, 'PASS')
  assert.equal(sameHostNewTask.verdict, 'PASS')
  const noHostId = runGovernancePreflight({ ...input, target_environment: 'development', conversation_id: undefined, hostConversationUnavailable: true })
  assert.equal(noHostId.gates.TASK_INPUT_GATE.status, 'PASS')
  assert.equal(noHostId.verdict, 'PASS')
  assert.equal(runGovernancePreflight({ ...input, target_environment: 'development', conversation_id: undefined }).gates.TASK_INPUT_GATE.status, 'BLOCKED')
  assert.equal(runGovernancePreflight({ ...input, target_environment: 'development', host_conversation_id: 'real-chat-001' }).gates.TASK_INPUT_GATE.status, 'BLOCKED')

  const unlawful = runGovernancePreflight({ ...input, target_environment: 'development', execution_environment: 'staging' })
  assert.equal(unlawful.gates.PMOS_CONTROL_PLANE_GATE.status, 'BLOCKED')
  assert.equal(unlawful.verdict, 'BLOCKED')

  const ci = runGovernancePreflight({ ...input, ci: true, execution_environment: 'ci' })
  assert.equal(ci.gates.PMOS_CONTROL_PLANE_GATE.status, 'NOT_APPLICABLE')
  assert.equal(ci.verdict, 'PASS')
})

test('PCOS is not an active PMOS project identity and cross-runtime coupling stays blocked', () => {
  const retiredLabel = 'SpendGuru 2.0 - PCOS Runtime'
  assert.throws(() => resolveProjectProfile(retiredLabel, repositoryRoot), /Unknown project/)
  assert.equal(resolveHistoricalProjectProfile(retiredLabel, repositoryRoot)?.projectKey, 'SG2')

  const projectRegistry = JSON.parse(fs.readFileSync(path.join(repositoryRoot, 'Canon/registries/profitia-projects-v1.json'), 'utf8'))
  const sg2 = projectRegistry.projects.find((project) => project.projectKey === 'SG2')
  const srm = projectRegistry.projects.find((project) => project.projectKey === 'SRM')
  assert.equal(sg2.aliases.includes(retiredLabel), false)
  assert.equal(sg2.legacyAliases.includes(retiredLabel), true)
  assert.equal(sg2.database.purpose, 'PMOS_CONTINUITY')
  assert.equal(srm.database.purpose, 'PMOS_CONTINUITY')
  assert.equal(srm.database.databaseName, 'srm_pmos')

  const sourceFiles = (root) => {
    const pending = [root]
    const result = []
    while (pending.length > 0) {
      const current = pending.pop()
      for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
        const resolved = path.join(current, entry.name)
        if (entry.isDirectory()) pending.push(resolved)
        else if (/\.(?:[cm]?[jt]sx?)$/.test(entry.name)) result.push(resolved)
      }
    }
    return result
  }
  const importsFrom = (root) => sourceFiles(root)
    .flatMap((file) => fs.readFileSync(file, 'utf8').split('\n').filter((line) => /(?:from\s+|import\s*\(|require\s*\()/.test(line)))
    .join('\n')

  assert.doesNotMatch(importsFrom(path.join(repositoryRoot, 'apps/pcos-explorer/src')), /pmos/i)
  assert.doesNotMatch(importsFrom(path.join(repositoryRoot, 'apps/pmos/src')), /pcos/i)

  const pcosBlueprint = fs.readFileSync(path.join(repositoryRoot, 'apps/pcos-explorer/render.preview.yaml'), 'utf8')
  assert.match(pcosBlueprint, /buildFilter:/)
  assert.match(pcosBlueprint, /apps\/pcos-explorer\/\*\*/)
  assert.doesNotMatch(pcosBlueprint, /(?:DATABASE_URL|DIRECT_URL)/)

  const pcosPackage = JSON.parse(fs.readFileSync(path.join(repositoryRoot, 'apps/pcos-explorer/package.json'), 'utf8'))
  assert.equal('db:sync' in pcosPackage.scripts, false)
  assert.equal('db:check-sync' in pcosPackage.scripts, false)
  assert.equal(fs.existsSync(path.join(repositoryRoot, 'apps/pcos-explorer/scripts/sync-schema.mjs')), false)

  const rootBlueprint = fs.readFileSync(path.join(repositoryRoot, 'render.yaml'), 'utf8')
  const pmosService = rootBlueprint.slice(rootBlueprint.indexOf('name: pmos-spendguru2-development'))
  assert.match(pmosService, /buildFilter:/)
  assert.match(pmosService, /apps\/pmos\/\*\*/)
  assert.doesNotMatch(pmosService, /apps\/pcos-explorer/)
})

test('manifest validation rejects an active dependency on a superseded document', () => {
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-governance-manifest-'))
  const manifestDirectory = path.join(tempRoot, 'Canon', 'registries')
  fs.mkdirSync(manifestDirectory, { recursive: true })
  fs.writeFileSync(path.join(tempRoot, 'AGENTS.md'), 'loader')
  fs.mkdirSync(path.join(tempRoot, 'scripts', 'governance'), { recursive: true })
  fs.writeFileSync(path.join(tempRoot, 'scripts', 'governance', 'governance-preflight.mjs'), 'export {}')
  fs.writeFileSync(path.join(tempRoot, 'active.md'), 'active')
  fs.writeFileSync(path.join(tempRoot, 'old.md'), 'old')
  fs.writeFileSync(path.join(manifestDirectory, 'governance-manifest-v2.json'), JSON.stringify({
    schemaVersion: '2.0',
    validation: { failClosed: true },
    entrypoint: 'AGENTS.md',
    preflight: 'scripts/governance/governance-preflight.mjs',
    documents: [
      { id: 'old', version: '1', owner: 'test', path: 'old.md', status: 'SUPERSEDED', loadOrder: null, dependsOn: [], supersededBy: 'active' },
      { id: 'active', version: '2', owner: 'test', path: 'active.md', status: 'ACTIVE', loadOrder: 1, dependsOn: ['old'] },
    ],
  }))

  const result = validateGovernanceManifest(tempRoot)
  assert.equal(result.valid, false)
  assert.match(result.errors.join('\n'), /depends on superseded/)
})

test('project routing permits product owners and declared shared tooling', () => {
  for (const [key, targets] of [
    ['SG2', ['apps/sg-runtime/lib/api/middleware.ts', 'apps/dashboard-preview/app/page.tsx']],
    ['SRM', ['apps/srm/src/server/db.ts', 'packages/srm-xray/src/contracts.ts', '.github/workflows/srm-ci.yml']],
  ]) {
    const profile = resolveProjectProfile(key, repositoryRoot)
    const result = resolveProjectRouting({ profile, targets, repositoryRoot })
    assert.equal(result.ok, true, result.error)
    assert.equal(result.results.every((entry) => entry.projectBoundaryStatus === 'ALLOWED'), true)
    const shared = resolveProjectRouting({ profile, targets: ['Canon/registries/profitia-projects-v1.json', 'apps/pmos/scripts/pmos-save.ts', 'scripts/governance/routing-engine.mjs'], repositoryRoot })
    assert.equal(shared.ok, true, shared.error)
  }
})

test('project routing rejects cross-product writes without changing physical ownership', () => {
  for (const [key, deniedPath, owner] of [
    ['SG2', 'apps/srm/src/server/db.ts', 'SRM Runtime'],
    ['SG2', 'packages/srm-xray/src/contracts.ts', 'SRM X-Ray Module'],
    ['SRM', 'apps/sg-runtime/lib/api/middleware.ts', 'SG Runtime'],
    ['SRM', 'apps/dashboard-preview/prisma-market-data/schema.prisma', 'Dashboard Preview'],
  ]) {
    const result = resolveProjectRouting({ profile: resolveProjectProfile(key, repositoryRoot), targets: ['Canon/registries/profitia-projects-v1.json', deniedPath], repositoryRoot })
    assert.equal(result.ok, false)
    assert.equal(result.results[0].projectBoundaryStatus, 'ALLOWED')
    assert.equal(result.results[1].resolutionStatus, 'RESOLVED')
    assert.equal(result.results[1].projectBoundaryStatus, 'DENIED')
    assert.equal(result.results[1].currentOwner, owner)
    assert.match(result.error, /cannot mutate/)
  }
})

test('Maps surfaces have one explicit owner and do not grant access to private product or E1 sources', () => {
  const targets = ['apps/maps-runtime/package.json', 'packages/maps-contracts/index.mjs', 'packages/maps-embed/index.mjs', '.github/workflows/maps-ci.yml']
  for (const key of ['SRM', 'SG2']) {
    const result = resolveProjectRouting({ profile: resolveProjectProfile(key, repositoryRoot), targets, repositoryRoot })
    assert.equal(result.ok, true, result.error)
    assert.equal(result.results.every((entry) => entry.currentOwner === 'Maps Capability' && entry.baselineClassification === 'ALIGNED'), true)
  }
  const denied = resolveProjectRouting({ profile: resolveProjectProfile('ARCHITECTURE', repositoryRoot), targets, repositoryRoot })
  assert.equal(denied.ok, false)
  const srm = resolveProjectProfile('SRM', repositoryRoot)
  assert.equal(resolveProjectRouting({ profile: srm, targets: ['packages/platform-contracts/src/operation-context.mjs'], repositoryRoot }).ok, false)
})

test('project boundary policy fails closed on missing, malformed or wildcard allowlists', (t) => {
  const profile = resolveProjectProfile('SG2', repositoryRoot)
  const original = JSON.parse(fs.readFileSync(path.join(repositoryRoot, profile.repository.routingRegistry), 'utf8'))
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'project-boundary-policy-'))
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  const registryPath = path.join(root, profile.repository.routingRegistry)
  fs.mkdirSync(path.dirname(registryPath), { recursive: true })
  const cases = [
    (r) => { delete r.projectBoundaryPolicy },
    (r) => { r.projectBoundaryPolicy = 'ALLOW_ALL' },
    (r) => { delete r.surfaces[0].allowedProjectKeys },
    (r) => { r.surfaces[0].allowedProjectKeys = [] },
    (r) => { r.surfaces[0].allowedProjectKeys = ['*'] },
    (r) => { r.surfaces[0].allowedProjectKeys = ['SG2', 'SG2'] },
    (r) => { r.surfaces[0].allowedProjectKeys = ['sg2'] },
  ]
  for (const mutate of cases) {
    const fixture = structuredClone(original)
    mutate(fixture)
    fs.writeFileSync(registryPath, JSON.stringify(fixture))
    const result = resolveProjectRouting({ profile, targets: ['Canon/registries/profitia-projects-v1.json'], repositoryRoot: root })
    assert.equal(result.ok, false)
    assert.match(result.error, /projectBoundaryPolicy|allowedProjectKeys/)
  }
  assert.equal(validateProjectBoundaryPolicy({ surfaces: [] }).enforced, false)
})

test('registered Architecture respects Development and owned surface boundaries', t => {
  const {root:fixtureRoot}=registeredPreflightFixture(t)
  const fixture = resolveProjectProfile('ARCHITECTURE', repositoryRoot)
  assert.equal(fixture.database.databaseName, 'architecture_pmos')
  assert.equal(fixture.database.runtimeRole, 'architecture_pmos_runtime')
  assert.equal(resolveEnvironmentProfile({ profile: fixture, targetEnvironment: 'development', governanceRoot: repositoryRoot }).environment.render.projectId, 'prj-db717krrjlhs739jgo0g')
  for (const targetEnvironment of ['staging', 'production']) assert.throws(() => resolveEnvironmentProfile({ profile: fixture, targetEnvironment, governanceRoot: repositoryRoot }), /not ACTIVE/)
  const shared = resolveProjectRouting({ profile: fixture, targets: ['Canon/registries/profitia-projects-v1.json', 'apps/pmos/scripts/pmos-save.ts'], repositoryRoot })
  assert.equal(shared.ok, true)
  for (const target of ['apps/sg-runtime/app/page.tsx', 'apps/srm/src/server/db.ts']) {
    assert.equal(resolveProjectRouting({ profile: fixture, targets: [target], repositoryRoot }).ok, false)
  }
  for (const target of ['apps/architecture-lab/package.json', 'packages/platform-contracts/package.json']) {
    assert.equal(resolveProjectRouting({ profile: fixture, targets: [target], repositoryRoot }).ok, true)
    for (const key of ['SG2', 'SRM']) {
      assert.equal(resolveProjectRouting({ profile: resolveProjectProfile(key, repositoryRoot), targets: [target], repositoryRoot }).ok, false)
    }
  }
  const preflight = runGovernancePreflight({
    mode: 'development', project: 'ARCHITECTURE', target_environment: 'development', task_id: 'synthetic-architecture-test',
    hostConversationUnavailable: true, title: 'Synthetic registered profile boundary test', workspace: 'fixture', execution_environment: 'ci', scope: 'governance',
    targets: ['Canon/registries/profitia-projects-v1.json'], legacyExceptions: [], repository_root: fixtureRoot,
    ci: true, offline: true, allowDirty: true, requireBegin: false, skipRuntime: true, checkEstate: false,
  })
  assert.equal(preflight.gates.PROJECT_PROFILE_GATE.status, 'PASS')
  // CI validates registered source routing only; it is not a live PMOS proof.
  assert.equal(preflight.verdict, 'PASS')
  assert.equal(preflight.gates.PMOS_RUNTIME_GATE.status, 'NOT_APPLICABLE')
})

test('full preflight blocks cross-product targets and preserves legacy exception gates', () => {
  const input = {
    mode: 'development', project: 'SG2', target_environment: 'development', task_id: 'synthetic-boundary-test',
    hostConversationUnavailable: true, title: 'Synthetic project boundary rejection', workspace: 'SG-dev', execution_environment: 'ci', scope: 'governance',
    targets: ['apps/srm/src/server/db.ts'], legacyExceptions: [], repository_root: repositoryRoot,
    ci: true, offline: true, allowDirty: true, requireBegin: false, skipRuntime: true, checkEstate: false,
  }
  assert.equal(runGovernancePreflight(input).gates.ROUTING_GATE.status, 'BLOCKED')
  const legacyPath = 'apps/dashboard-preview/prisma-market-data/schema.prisma'
  const legacy = runGovernancePreflight({ ...input, targets: [legacyPath] })
  assert.equal(legacy.gates.ROUTING_GATE.status, 'BLOCKED')
  assert.match(legacy.gates.ROUTING_GATE.details.join(' '), /Legacy target requires explicit exception/)
  const exception = runGovernancePreflight({ ...input, targets: [legacyPath], legacyExceptions: [legacyPath] })
  assert.equal(exception.gates.ROUTING_GATE.status, 'PASS')
})

test('Architecture rejects substitution of laboratory database, role and continuity project', (t) => {
  const profile = resolveProjectProfile('ARCHITECTURE', repositoryRoot)
  const original = loadEnvironmentTopology(profile, repositoryRoot).registry
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'architecture-topology-negative-'))
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  fs.mkdirSync(path.join(root, 'Canon/registries'), { recursive: true })
  fs.copyFileSync(path.join(repositoryRoot, 'Canon/registries/architecture-onboarding-v1.json'), path.join(root, 'Canon/registries/architecture-onboarding-v1.json'))
  for (const mutate of [
    (environment) => { environment.neon.projectId = profile.database.projectId },
    (environment) => { environment.neon.databases[0].databaseName = 'neondb' },
    (environment) => { environment.neon.databases[1].runtimeRole = 'neondb_owner' },
    (environment) => { environment.render.projectId = 'prj-foreign' },
  ]) {
    const fixture = structuredClone(original)
    mutate(fixture.environments.development)
    fs.writeFileSync(path.join(root, profile.repository.environmentTopologyRegistry), JSON.stringify(fixture))
    assert.throws(() => resolveEnvironmentProfile({ profile, targetEnvironment: 'development', governanceRoot: root }), /identity mismatch/)
  }
})

const insightsReference = 'b965924a63fafb1a24b84ceb389dfd5e78648f57'
const insightsRegistryPath = 'Canon/registries/current-architecture-baseline-v1.json'
const insightsTargets = ['apps/insights-runtime/src/index.ts', 'packages/insights-contracts/src/index.ts', '.github/workflows/insights-ci.yml']
const insightsIds = ['INSIGHTS-BASE-001', 'INSIGHTS-BASE-002', 'INSIGHTS-BASE-003']
const readInsightsRegistry = () => JSON.parse(fs.readFileSync(path.join(repositoryRoot, insightsRegistryPath), 'utf8'))

test('Insights G1 routes all approved producer surfaces only to SG2', () => {
  const sg2 = resolveProjectProfile('SG2', repositoryRoot)
  const result = resolveProjectRouting({ profile: sg2, targets: insightsTargets, repositoryRoot })
  assert.equal(result.ok, true, result.error)
  assert.deepEqual(result.results.map((entry) => entry.matchedSurfaceId), insightsIds)
  assert.ok(result.results.every((entry) => entry.currentOwner === 'Insights Domain'
    && entry.baselineClassification === 'ALIGNED' && entry.projectBoundaryStatus === 'ALLOWED'))
  for (const project of ['ARCHITECTURE', 'SRM']) {
    const denied = resolveProjectRouting({ profile: resolveProjectProfile(project, repositoryRoot), targets: insightsTargets, repositoryRoot })
    assert.equal(denied.ok, false)
    assert.ok(denied.results.every((entry) => entry.projectBoundaryStatus === 'DENIED'))
  }
  const registry = readInsightsRegistry()
  const entries = insightsIds.map((id) => registry.surfaces.find((entry) => entry.id === id))
  assert.deepEqual(entries.map((entry) => entry.pathPatterns), [['apps/insights-runtime/**'], ['packages/insights-contracts/**'], ['.github/workflows/insights-ci.yml']])
  for (const entry of entries) {
    assert.deepEqual(entry.allowedProjectKeys, ['SG2'])
    assert.equal(entry.classificationReferenceSha, insightsReference)
  }
})

test('Insights G1 rejects neighbouring scopes, traversal and equal-specificity conflicts', (t) => {
  const profile = resolveProjectProfile('SG2', repositoryRoot)
  for (const target of ['apps/insights-runtime-copy/index.ts', 'packages/insights-contract/index.ts', '.github/workflows/insights-deploy.yml', 'apps/insights-runtime/../../srm/src/server.ts']) {
    const result = resolveProjectRouting({ profile, targets: [target], repositoryRoot })
    assert.equal(result.ok, false, target)
  }
  const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'insights-conflict-'))
  t.after(() => fs.rmSync(temporaryRoot, { recursive: true, force: true }))
  const registry = readInsightsRegistry()
  registry.surfaces.push({ ...structuredClone(registry.surfaces.find((entry) => entry.id === insightsIds[0])), id: 'INSIGHTS-CONFLICT-FIXTURE', currentOwner: 'Conflicting test owner' })
  const destination = path.join(temporaryRoot, insightsRegistryPath)
  fs.mkdirSync(path.dirname(destination), { recursive: true })
  fs.writeFileSync(destination, JSON.stringify(registry))
  assert.equal(resolveProjectRouting({ profile, targets: [insightsTargets[0]], repositoryRoot: temporaryRoot }).ok, false)
})

test('Insights G1 preserves pre-onboarding owner rows, frozen metadata and all source routing', () => {
  // Immutable real main checkpoint, not a reconstructed baseline. Full Git
  // history is required by governance CI and the existing onboarding tests.
  const git = (args) => execFileSync('git', args, { cwd: repositoryRoot, encoding: 'utf8' })
  const original = JSON.parse(git(['show', `${insightsReference}:${insightsRegistryPath}`]))
  const current = readInsightsRegistry()
  assert.equal(validateRegistry(current).valid, true)
  assert.equal(validateProjectBoundaryPolicy(current, { required: true }).valid, true)
  for (const old of original.surfaces) assert.deepEqual(current.surfaces.find((entry) => entry.id === old.id), old)
  for (const key of Object.keys(original).filter((key) => key !== 'surfaces')) assert.deepEqual(current[key], original[key])
  assert.ok(resolveBaselinePaths({ registry: original, inputPaths: insightsTargets, repoRoot: repositoryRoot }).every((entry) => entry.resolutionStatus === 'NO_MATCH'))
  const tracked = git(['ls-tree', '-r', '--name-only', insightsReference]).trim().split('\n')
  assert.equal(tracked.length, 3652)
  const expected = resolveBaselinePaths({ registry: original, inputPaths: tracked, repoRoot: repositoryRoot })
  const classifierPath = 'scripts/architecture-classify.mjs'
  const classifierIndex = tracked.indexOf(classifierPath)
  assert.notEqual(classifierIndex, -1)
  assert.equal(expected[classifierIndex].resolutionStatus, 'NO_MATCH')
  assert.deepEqual(current.surfaces.find((entry) => entry.id === 'ARCH-BASE-005').allowedProjectKeys, ['ARCHITECTURE'])
  expected[classifierIndex] = {
    ...expected[classifierIndex],
    resolutionStatus: 'RESOLVED',
    matchedSurfaceId: 'ARCH-BASE-005',
    matchedPattern: classifierPath,
    baselineClassification: 'ALIGNED',
    currentOwner: 'Governance Source Layer',
    currentResponsibility: 'Read-only classification of registered architecture routing paths and ownership.',
    matchCount: 1,
    highestSpecificityMatchCount: 1,
  }
  assert.deepEqual(resolveBaselinePaths({ registry: current, inputPaths: tracked, repoRoot: repositoryRoot }), expected)
})



test('canonical code-state gate blocks a stale candidate even in offline CI', t => {
  const {root, git, head} = isolatedGovernanceRepository(t)
  const input = {
    mode: 'development', project: 'ARCHITECTURE', target_environment: 'development',
    task_id: 'synthetic-code-state-negative', hostConversationUnavailable: true,
    title: 'Synthetic stale-source negative control', workspace: 'fixture',
    execution_environment: 'ci', scope: 'governance',
    targets: ['Canon/registries/profitia-projects-v1.json'], legacyExceptions: [],
    repository_root: root, ci: true, offline: true, allowDirty: false,
    requireBegin: false, skipRuntime: true, checkEstate: false,
  }
  assert.equal(runGovernancePreflight(input).verdict, 'PASS')
  git('-c', 'commit.gpgsign=false', 'commit', '--quiet', '--allow-empty', '-m', 'Advanced synthetic main')
  git('update-ref', 'refs/remotes/origin/main', git('rev-parse', 'HEAD'))
  git('checkout', '--quiet', '--detach', head)
  const stale = runGovernancePreflight(input)
  assert.equal(stale.gates.CODE_STATE_GATE.status, 'BLOCKED')
  assert.equal(stale.verdict, 'BLOCKED')
  git('checkout', '--quiet', '--detach', 'origin/main')
  fs.writeFileSync(path.join(root, 'unreviewed.txt'), 'dirty fixture')
  assert.equal(runGovernancePreflight(input).gates.CODE_STATE_GATE.status, 'BLOCKED')
})

test('synthetic preflight still rejects an actually stale code baseline and a different repository', t => {
  const {root,git}=registeredPreflightFixture(t)
  const input={mode:'development',project:'ARCHITECTURE',target_environment:'development',task_id:'synthetic-code-state',
    hostConversationUnavailable:true,title:'Synthetic code state',workspace:'fixture',execution_environment:'ci',scope:'governance',
    targets:['Canon/registries/profitia-projects-v1.json'],legacyExceptions:[],repository_root:root,
    ci:true,offline:true,allowDirty:true,requireBegin:false,skipRuntime:true,checkEstate:false}
  assert.equal(runGovernancePreflight(input).verdict,'PASS')
  const previous=git('rev-parse','HEAD')
  fs.writeFileSync(path.join(root,'SYNTHETIC_ONLY.txt'),'A later fixture source commit')
  git('add','SYNTHETIC_ONLY.txt');git('-c','core.hooksPath=/dev/null','commit','-m','Synthetic later main')
  git('update-ref','refs/remotes/origin/main','HEAD');git('checkout','--detach',previous)
  const stale=runGovernancePreflight(input)
  assert.equal(stale.gates.CODE_STATE_GATE.status,'BLOCKED');assert.equal(stale.verdict,'BLOCKED')
  git('remote','set-url','origin','https://github.com/example/synthetic-unrelated')
  const other=runGovernancePreflight(input)
  assert.equal(other.gates.REPOSITORY_GATE.status,'BLOCKED');assert.equal(other.verdict,'BLOCKED')
})


// SYNTHETIC ONLY. No target repository, actual actor, Card, credential, policy
// commitment or live API appears here. Model results never authorize a write.
function syntheticF3Model({ requiredApprovals = 2, reuseNewReviewer = false, approveCount = 2, oldReviewer = false } = {}) {
  const digest = bytes => createHash('sha256').update(bytes).digest('hex')
  const blob = bytes => createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex')
  const ref = label => digest(`synthetic:${label}`)
  const source = Buffer.from('synthetic frozen content\n')
  const rules = {effective:true,allowInitialCreation:true,requirePullRequest:true,requiredApprovals,
    dismissStaleReviews:true,requireLatestPushApproval:true,noForcePush:true,noDeletion:true,
    linearHistory:false,allowMergeCommit:true,bypassActors:[],targetRef:'refs/heads/main',deleteBranchOnMerge:false,requireBranchesUpToDate:true,requiredChecks:[['synthetic-check','109']]}
  const publicationRules={...rules,allowInitialCreation:false}
  const tuple = {schemaVersion:'2.0',nonce:Buffer.from(Array.from({length:32},(_,i)=>i)).toString('hex'),profile:'ARCHITECTURE',taskId:'SYNTHETIC-F3-TASK',
    initiativeId:'SYNTHETIC-INITIATIVE',stage:'F3',environment:'development',repositoryOwner:'example-fixture',
    repositoryName:'synthetic-private',repositoryId:'101',organizationId:'102',installationId:'103',
    visibility:'private',branch:'main',target:'Canon/proposals/bsdc/ARCHITECTURE/SYNTHETIC-INITIATIVE.md',
    sourceSha256:digest(source),sourceByteLength:source.length,receiptTemplateSha256:f3PrivateRouteModelReceiptTemplateDigest(),
    rootCommit:'1'.repeat(40),frozenHeadCommit:'2'.repeat(40),frozenBranch:'synthetic/frozen',receiptBranch:'synthetic/receipt',
    initialNativeRulesSha256:f3PrivateRouteModelRulesDigest(rules),publicationNativeRulesSha256:f3PrivateRouteModelRulesDigest(publicationRules),
    writerActor:['user','104'],reviewerActors:[['user','105'],['user','108'],['user','110']],
    oldReaderActor:oldReviewer?['user','108']:['installation','103'],newReaderActor:reuseNewReviewer?['user','105']:['user','106'],legacyActor:['user','107'],
    writerCredentialRef:ref('writer'),reviewerCredentialRefs:[ref('reviewer1'),ref('reviewer2'),ref('reviewer3')],
    oldReaderCredentialRef:ref('old'),newReaderCredentialRef:ref(reuseNewReviewer?'reviewer1':'new'),
    approvalRef:ref('owner-approved'),validFrom:'2001-01-01T00:00:00.000Z',validUntil:'2001-01-02T00:00:00.000Z'}
  const commitment=f3PrivateRouteModelCommitment(tuple)
  const now='2001-01-01T12:00:00.000Z'
  const at=h=>`2001-01-01T${String(h).padStart(2,'0')}:00:00.000Z`
  const entry = bytes => ({path:tuple.target,mode:'100644',type:'blob',bytes,blob:blob(bytes)})
  const root={oid:tuple.rootCommit,parents:[],entries:[]}
  const frozenHead={oid:tuple.frozenHeadCommit,parents:[root.oid],entries:[entry(source)]}
  const frozen={oid:'3'.repeat(40),parents:[root.oid,frozenHead.oid],entries:[entry(source)]}
  const scope=(credentialRef,actor,role,context,observedAt=now,label=credentialRef)=>({ref:credentialRef,actor,organizationId:tuple.organizationId,installationId:tuple.installationId,
    repositoryScope:[tuple.repositoryId],completeEffectiveScope:true,organizationControlledScope:true,sharedOwnerCredential:false,
    executionContext:context,actualExecutionContextVerified:true,executionContextProofRef:ref(`context-${label}`),
    observedAt,proofRef:ref(`credential-proof-${label}`),reviewEligible:role==='reviewer',branchWriteAvailable:role==='writer',
    permissions:{metadata:'read',contents:role==='writer'?'write':'read',pullRequests:role==='reader'?'none':'write',other:[]}})
  const proof=(actor,credentialRef,action,oid,label,h)=>{
    const role=credentialRef===tuple.writerCredentialRef?'writer':tuple.reviewerCredentialRefs.includes(credentialRef)?'reviewer':'reader'
    const scopeAtEvent=scope(credentialRef,actor,role,credentialRef===tuple.oldReaderCredentialRef?'OLD':'NEW',at(h),`event-${label}`)
    return {actor,credentialRef,action,oid,proofRef:ref(label),observedAt:at(h),repositoryId:tuple.repositoryId,commitment,
      authenticatedActorAndScopeAtEvent:true,credentialScopeProofRef:scopeAtEvent.proofRef,scopeAtEvent}
  }
  const reviewerProofs=(action,oid,label,h)=>tuple.reviewerActors.slice(0,approveCount).map((a,i)=>proof(a,tuple.reviewerCredentialRefs[i],action,oid,`${label}-${i}`,h))
  const read=(context,commit,h)=>{const old=context==='OLD';return {
    ...proof(old?tuple.oldReaderActor:tuple.newReaderActor,old?tuple.oldReaderCredentialRef:tuple.newReaderCredentialRef,
      `READ_${context}`,commit.oid,`read-${context}-${commit.oid}`,h),
    context,target:tuple.target,blob:commit.entries[0].blob,sha256:digest(commit.entries[0].bytes),byteLength:commit.entries[0].bytes.length}}
  const denied=(commit,h)=>({repositoryId:tuple.repositoryId,commitment,oid:commit.oid,actor:tuple.legacyActor,target:tuple.target,
    action:'LEGACY_DENIED',actualAuthenticatedLegacyContext:true,httpStatus:404,accessGranted:false,proofRef:ref(`legacy-${commit.oid}`),observedAt:at(h)})
  const pr=(branch,base,head,merge,merged)=>{const number=branch===tuple.frozenBranch?1:2; const reviewAt=number===1?4:9; return {
    number,repositoryId:tuple.repositoryId,baseRepositoryId:tuple.repositoryId,headRepositoryId:tuple.repositoryId,
    baseRef:'main',headRef:branch,baseOid:base.oid,headOid:head.oid,headBaseUpToDate:true,author:tuple.writerActor,authorCredentialRef:tuple.writerCredentialRef,
    allChecksObserved:true,allReviewsObserved:true,effectiveReviewDecision:'APPROVED',nativeMergeBlockers:[],
    effectiveMergeability:'MERGEABLE',effectiveDecisionObservedAt:merged?at(number===1?5:10):now,
    checks:[{name:'synthetic-check',appId:'109',repositoryId:tuple.repositoryId,prNumber:number,headOid:head.oid,conclusion:'SUCCESS',proofRef:ref(`check-${number}`),observedAt:at(reviewAt)}],
    reviews:reviewerProofs('APPROVE_PR',head.oid,`review-${number}`,reviewAt).map(p=>({...p,decision:'APPROVED',prNumber:number,
      baseRepositoryId:tuple.repositoryId,headRepositoryId:tuple.repositoryId,latestReviewablePushApproved:true,dismissed:false})),
    state:merged?'MERGED':'OPEN',mergeOid:merged?merge.oid:null,mergedBy:merged?tuple.writerActor:null,
    mergedByCredentialRef:merged?tuple.writerCredentialRef:null,mergedAt:merged?at(number===1?5:10):null}}
  const frozenPr=pr(tuple.frozenBranch,root,frozenHead,frozen,true)
  const frozenReads=[read('OLD',frozen,6),read('NEW',frozen,6)]
  const frozenLegacyDenied=denied(frozen,6)
  const receiptPlan=f3PrivateRouteModelReceiptPlan({tuple,commitment,source,frozen,frozenPr,frozenReads,legacyDenied:frozenLegacyDenied})
  const receiptHead={oid:'4'.repeat(40),parents:[frozen.oid],entries:[entry(receiptPlan.bytes)]}
  const receipt={oid:'5'.repeat(40),parents:[frozen.oid,receiptHead.oid],entries:[entry(receiptPlan.bytes)]}
  const receiptApprovals=reviewerProofs('APPROVE_RECEIPT',receiptHead.oid,'receipt-approved',7)
    .map(p=>({...p,receiptCommitment:receiptPlan.commitment,receiptSha256:receiptPlan.sha256}))
  const credentials=[]
  credentials.push(scope(tuple.writerCredentialRef,tuple.writerActor,'writer','NEW'))
  for(const [i,a] of tuple.reviewerActors.entries()) credentials.push(scope(tuple.reviewerCredentialRefs[i],a,'reviewer','NEW'))
  credentials.push(scope(tuple.oldReaderCredentialRef,tuple.oldReaderActor,'reader','OLD'))
  if(!reuseNewReviewer) credentials.push(scope(tuple.newReaderCredentialRef,tuple.newReaderActor,'reader','NEW'))
  const actions=['CREATE_ROOT','CREATE_FROZEN_BRANCH','MERGE_FROZEN','CREATE_RECEIPT_BRANCH','MERGE_RECEIPT','VERIFY_CLOSED']
  function refsAt(i) {
    const heads=[]
    if(i>=1) heads.push({name:'refs/heads/main',oid:i<3?root.oid:i<5?frozen.oid:receipt.oid})
    if(i>=2) heads.push({name:`refs/heads/${tuple.frozenBranch}`,oid:frozenHead.oid})
    if(i>=4) heads.push({name:`refs/heads/${tuple.receiptBranch}`,oid:receiptHead.oid})
    return heads
  }
  const history=[]
  const executedOids=[root.oid,frozenHead.oid,frozen.oid,receiptHead.oid,receipt.oid]
  const targetOids=[root.oid,frozenHead.oid,frozenHead.oid,receiptHead.oid,receiptHead.oid]
  const executedAt=[2,3,5,8,10]
  const intentAt=i=>f3PrivateRouteModelWriteIntent({commitment,action:actions[i],refs:refsAt(i),
    rulesSha256:i===0?tuple.initialNativeRulesSha256:tuple.publicationNativeRulesSha256,
    previousProofRef:i===0?null:history[i-1].proofRef,targetOid:targetOids[i],prNumber:i===2?1:i===4?2:null,
    receiptCommitment:i>=3?receiptPlan.commitment:null})
  for(let i=0;i<5;i++) history.push({...proof(tuple.writerActor,tuple.writerCredentialRef,actions[i],executedOids[i],`event-${i}`,executedAt[i]),
    beforeRefs:refsAt(i),previousProofRef:i===0?null:history[i-1].proofRef,atomicConsumed:true,atomicReceiptRef:ref(`atomic-receipt-${i}`),intentDigest:intentAt(i)})
  function input(action) {
    const i=actions.indexOf(action)
    const claim=i<5?{intentDigest:intentAt(i),mode:action.startsWith('MERGE_')?'MERGE_IF_EXACT_BASE_AND_HEAD':'CREATE_IF_ABSENT',
      atomicScopeVerified:true,unconsumed:true,proofRef:ref(`atomic-claim-${i}`),observedAt:now}:null
    return {tuple,commitment,now,action,observation:{repository:{id:tuple.repositoryId,owner:tuple.repositoryOwner,name:tuple.repositoryName,
      ownerId:tuple.organizationId,installationId:tuple.installationId,visibility:'private',defaultBranch:'main'},
      authenticatedWriter:tuple.writerActor,authenticatedWriterCredentialRef:tuple.writerCredentialRef,writerCanPush:true,completeProviderRead:true,stableProviderRead:true,providerObservedAt:now,nativeRulesObservedAt:now,
      credentials,nativeRules:i===0?rules:publicationRules,initialRules:rules,publicationRules,refs:refsAt(i),root,
      rootProofs:reviewerProofs('CREATE_ROOT',root.oid,'root-approved',1).map(p=>({...p,rulesSha256:tuple.initialNativeRulesSha256})),
      completeOperationHistory:true,operationHistory:history.slice(0,i),atomicIntent:claim,frozenHead,frozen,receiptHead,receipt,receiptApprovals,
      frozenPr:pr(tuple.frozenBranch,root,frozenHead,frozen,i>=3),receiptPr:pr(tuple.receiptBranch,frozen,receiptHead,receipt,i>=5),
      frozenReads,frozenLegacyDenied,receiptReads:[read('OLD',receipt,11),read('NEW',receipt,11)],receiptLegacyDenied:denied(receipt,11)}}
  }
  return {input,actions,tuple,source,commitment,receiptPlan}
}

test('synthetic F3 model: canonical manifest, CSPRNG nonce and all exact ordered stages; close is readback-only', () => {
  const model=syntheticF3Model()
  const reordered=Object.fromEntries(Object.entries(model.tuple).reverse())
  assert.equal(f3PrivateRouteModelCommitment(reordered),model.commitment)
  const manifest=f3PrivateRouteModelManifest(model.tuple)
  assert.deepEqual(parseF3PrivateRouteModelManifest(manifest),model.tuple)
  for(const bytes of [Buffer.concat([manifest,Buffer.from(' ')]),Buffer.concat([Buffer.from([0xef,0xbb,0xbf]),manifest]),
    Buffer.concat([manifest,Buffer.from([0xff])]),Buffer.from(JSON.stringify([...JSON.parse(manifest),'extra'])),
    Buffer.from(JSON.stringify(model.tuple)),Buffer.from('{"schemaVersion":"2.0","schemaVersion":"2.0"}')]) {
    assert.equal(parseF3PrivateRouteModelManifest(bytes),null)
  }
  for(const nonce of ['0'.repeat(64),'f'.repeat(64), '01'.repeat(32)]) assert.equal(f3PrivateRouteModelCommitment({...model.tuple,nonce}),null)
  const first=generateF3ModelNonce(),second=generateF3ModelNonce()
  assert.match(first,/^[0-9a-f]{64}$/);assert.notEqual(first,second)
  assert.notEqual(f3PrivateRouteModelCommitment({...model.tuple,nonce:first}),model.commitment)
  for(const action of model.actions) {
    const result=evaluateF3PrivateRouteModel(model.input(action))
    assert.deepEqual(result,action==='VERIFY_CLOSED'?{verdict:'MODEL_READBACK_ONLY',action,writeAuthorized:false}:{verdict:'MODEL_QUALIFIED',action},action)
    assert.notEqual(result.verdict,'PASS')
  }
})

test('synthetic F3 model: actual thresholds, eligible independent actors and native check identities are binding', () => {
  const model=syntheticF3Model({requiredApprovals:3,approveCount:2})
  assert.equal(evaluateF3PrivateRouteModel(model.input('CREATE_ROOT')).verdict,'MODEL_BLOCKED')
  assert.equal(evaluateF3PrivateRouteModel(syntheticF3Model({requiredApprovals:3,approveCount:3}).input('MERGE_FROZEN')).verdict,'MODEL_QUALIFIED')
  const cases=[
    ['CREATE_ROOT',v=>v.observation.rootProofs.pop()],
    ['CREATE_ROOT',v=>v.observation.rootProofs[1]=v.observation.rootProofs[0]],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.reviews.pop()],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.reviews[1]={...v.observation.frozenPr.reviews[0],proofRef:'9'.repeat(64)}],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.reviews[0].actor=v.tuple.writerActor],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.reviews[0].actor=['user','999']],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.reviews[0].credentialRef=v.tuple.writerCredentialRef],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.reviews[0].authenticatedActorAndScopeAtEvent=false],
    ['MERGE_FROZEN',v=>delete v.observation.frozenPr.reviews[0].credentialScopeProofRef],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.reviews[0].scopeAtEvent.permissions.contents='write'],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.reviews[0].scopeAtEvent.proofRef='9'.repeat(64)],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.reviews[0].scopeAtEvent.observedAt='2001-01-01T01:00:00.000Z'],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.reviews[0].oid='9'.repeat(40)],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.reviews[0].prNumber=2],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.reviews[0].baseRepositoryId='999'],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.reviews[0].headRepositoryId='999'],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.reviews[0].dismissed=true],
    ['MERGE_FROZEN',v=>{const r=v.observation.frozenPr.reviews[0];r.observedAt='2001-01-01T02:00:00.000Z';r.scopeAtEvent.observedAt=r.observedAt}],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.checks[0].observedAt='2001-01-01T02:00:00.000Z'],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.reviews[0].latestReviewablePushApproved=false],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.allChecksObserved=false],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.allReviewsObserved=false],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.effectiveReviewDecision='CHANGES_REQUESTED'],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.nativeMergeBlockers.push('UNRESOLVED_CHANGE_REQUEST')],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.effectiveMergeability='BLOCKED'],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.effectiveDecisionObservedAt='2001-01-01T04:00:00.000Z'],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.checks.pop()],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.checks[0].appId='999'],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.checks[0].headOid='9'.repeat(40)],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.checks[0].conclusion='FAILURE'],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.baseRepositoryId='999'],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.headRepositoryId='999'],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.baseOid='9'.repeat(40)],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.headBaseUpToDate=false],
    ['MERGE_FROZEN',v=>v.observation.credentials.find(c=>c.ref===v.tuple.reviewerCredentialRefs[0]).reviewEligible=false],
    ['CREATE_RECEIPT_BRANCH',v=>v.observation.receiptApprovals.pop()],
  ]
  for(const [i,[action,mutate]] of cases.entries()) {const v=syntheticF3Model().input(action);mutate(v);assert.equal(evaluateF3PrivateRouteModel(v).verdict,'MODEL_BLOCKED',`case ${i}`)}
})

test('synthetic F3 model: tuple, provider truth, native protection and all credential scopes fail closed', () => {
  const cases=[
    v=>v.tuple.nonce='e'.repeat(64),v=>v.tuple.repositoryId='999',v=>v.tuple.installationId='999',
    v=>v.tuple.target='../outside',v=>v.tuple.stage='E1',v=>v.tuple.profile='SG2',v=>v.tuple.extra=true,
    v=>v.tuple.sourceByteLength++,v=>v.tuple.sourceSha256='0'.repeat(64),v=>v.tuple.receiptTemplateSha256='0'.repeat(64),
    v=>v.tuple.reviewerActors[0]=v.tuple.writerActor,v=>v.tuple.oldReaderActor=v.tuple.legacyActor,
    v=>v.tuple.newReaderActor=v.tuple.legacyActor,v=>v.tuple.visibility='public',v=>v.tuple.branch='other',
    v=>v.tuple.oldReaderActor=v.tuple.writerActor,v=>v.tuple.oldReaderActor=v.tuple.newReaderActor,
    v=>v.tuple.reviewerCredentialRefs[0]=v.tuple.writerCredentialRef,v=>v.tuple.oldReaderCredentialRef=v.tuple.writerCredentialRef,
    v=>v.now='2001-01-02T00:00:00.000Z',v=>v.now='2000-12-31T23:59:59.999Z',v=>v.commitment=null,
    v=>v.observation.repository.id='999',v=>v.observation.repository.ownerId='999',
    v=>v.observation.repository.installationId='999',v=>v.observation.repository.visibility='public',
    v=>v.observation.authenticatedWriter=['user','999'],v=>v.observation.writerCanPush=false,
    v=>v.observation.authenticatedWriterCredentialRef=v.tuple.oldReaderCredentialRef,
    v=>v.observation.completeProviderRead=false,v=>v.observation.stableProviderRead=false,
    v=>v.observation.providerObservedAt='2001-01-01T01:00:00.000Z',v=>v.observation.nativeRulesObservedAt='2001-01-01T01:00:00.000Z',
    v=>v.observation.credentials[0].observedAt='2001-01-01T01:00:00.000Z',
    v=>v.observation.nativeRules.bypassActors=['fixture'],v=>v.observation.nativeRules.linearHistory=true,
    v=>delete v.observation.nativeRules.noForcePush,v=>v.observation.nativeRules.requiredApprovals=0,
    v=>v.observation.nativeRules.requireLatestPushApproval=false,v=>v.observation.nativeRules.noDeletion=false,
    v=>v.observation.nativeRules.allowInitialCreation=false,
    v=>v.observation.nativeRules.requireBranchesUpToDate=false,v=>v.observation.nativeRules.requiredChecks=[],
    v=>v.observation.nativeRules.targetRef='refs/heads/other',v=>v.observation.nativeRules.deleteBranchOnMerge=true,
    v=>v.observation.rootProofs[0].actor=v.tuple.writerActor,v=>v.observation.rootProofs[0].commitment='0'.repeat(64),
    v=>v.observation.root.entries.push({path:'synthetic-extra'}),v=>v.observation.root.parents.push('0'.repeat(40)),
    v=>v.observation.completeOperationHistory=false,
    v=>v.observation.credentials.pop(),v=>v.observation.credentials[0].permissions.contents='read',
    v=>v.observation.credentials[0].repositoryScope.push('999'),v=>v.observation.credentials[0].organizationId='999',
    v=>v.observation.credentials[0].installationId='999',v=>v.observation.credentials[0].actor=['user','999'],
    v=>v.observation.credentials[0].completeEffectiveScope=false,v=>v.observation.credentials[0].permissions.other.push('admin'),
    v=>v.observation.credentials.find(c=>c.ref===v.tuple.oldReaderCredentialRef).permissions.contents='write',
    v=>v.observation.credentials.find(c=>c.ref===v.tuple.oldReaderCredentialRef).executionContext='NEW',
    v=>v.observation.credentials.find(c=>c.ref===v.tuple.oldReaderCredentialRef).actualExecutionContextVerified=false,
    v=>v.observation.credentials.find(c=>c.ref===v.tuple.reviewerCredentialRefs[0]).permissions.contents='write',
    v=>v.observation.credentials.find(c=>c.ref===v.tuple.reviewerCredentialRefs[0]).branchWriteAvailable=true,
    v=>v.observation.credentials.find(c=>c.ref===v.tuple.newReaderCredentialRef).sharedOwnerCredential=true,
    v=>v.observation.credentials.find(c=>c.ref===v.tuple.newReaderCredentialRef).organizationControlledScope=false,
    v=>v.observation.credentials.find(c=>c.ref===v.tuple.newReaderCredentialRef).repositoryScope=['999'],
  ]
  for(const [i,mutate] of cases.entries()){const v=syntheticF3Model().input('CREATE_ROOT');mutate(v);assert.equal(evaluateF3PrivateRouteModel(v).verdict,'MODEL_BLOCKED',`case ${i}`)}
})

test('synthetic F3 model: exact state, chained atomic consumption, replay, and readbacks fail closed', () => {
  const cases=[
    ['CREATE_ROOT',v=>v.observation.refs.push({name:'refs/heads/main',oid:v.tuple.rootCommit})],
    ['CREATE_ROOT',v=>v.observation.refs.push({name:'refs/tags/extra',oid:v.tuple.rootCommit})],
    ['CREATE_ROOT',v=>v.observation.atomicIntent.unconsumed=false],
    ['CREATE_ROOT',v=>v.observation.atomicIntent.observedAt='2001-01-01T01:00:00.000Z'],
    ['CREATE_ROOT',v=>v.observation.atomicIntent.atomicScopeVerified=false],
    ['CREATE_ROOT',v=>v.observation.atomicIntent.mode='OTHER'],
    ['CREATE_FROZEN_BRANCH',v=>v.observation.operationHistory.push({...v.observation.operationHistory[0]})],
    ['CREATE_FROZEN_BRANCH',v=>v.observation.refs[0].oid='9'.repeat(40)],
    ['CREATE_FROZEN_BRANCH',v=>v.observation.frozenHead.entries.push({path:'extra'})],
    ['CREATE_FROZEN_BRANCH',v=>v.observation.frozenHead.entries[0].mode='120000'],
    ['CREATE_FROZEN_BRANCH',v=>v.observation.frozenHead.entries[0].bytes=Buffer.from('different')],
    ['CREATE_FROZEN_BRANCH',v=>v.observation.frozenHead.entries[0].blob='9'.repeat(40)],
    ['CREATE_FROZEN_BRANCH',v=>v.observation.frozenHead.parents=[]],
    ['CREATE_FROZEN_BRANCH',v=>v.observation.operationHistory[0].atomicConsumed=false],
    ['CREATE_FROZEN_BRANCH',v=>v.observation.atomicIntent.intentDigest=v.observation.operationHistory[0].intentDigest],
    ['CREATE_FROZEN_BRANCH',v=>v.observation.atomicIntent.proofRef=v.observation.operationHistory[0].atomicReceiptRef],
    ['MERGE_FROZEN',v=>v.observation.operationHistory[1].previousProofRef='9'.repeat(64)],
    ['MERGE_FROZEN',v=>v.observation.operationHistory[1].atomicReceiptRef=v.observation.operationHistory[0].atomicReceiptRef],
    ['MERGE_FROZEN',v=>v.observation.operationHistory[1].beforeRefs[0].oid='9'.repeat(40)],
    ['MERGE_FROZEN',v=>v.observation.atomicIntent.mode='MERGE_IF_EXACT_HEAD_ONLY'],
    ['MERGE_FROZEN',v=>v.observation.frozenPr.number++],
    ['CREATE_RECEIPT_BRANCH',v=>v.observation.frozenPr.mergedBy=v.tuple.reviewerActors[0]],
    ['CREATE_RECEIPT_BRANCH',v=>v.observation.frozenReads.pop()],
    ['CREATE_RECEIPT_BRANCH',v=>v.observation.frozenReads[0].actor=v.tuple.legacyActor],
    ['CREATE_RECEIPT_BRANCH',v=>v.observation.frozenReads[0].credentialRef=v.tuple.writerCredentialRef],
    ['CREATE_RECEIPT_BRANCH',v=>v.observation.frozenReads[1].credentialRef=v.tuple.oldReaderCredentialRef],
    ['CREATE_RECEIPT_BRANCH',v=>v.observation.frozenReads[1].authenticatedActorAndScopeAtEvent=false],
    ['CREATE_RECEIPT_BRANCH',v=>v.observation.frozenReads[0].scopeAtEvent.executionContext='NEW'],
    ['CREATE_RECEIPT_BRANCH',v=>v.observation.refs.splice(1,1)],
    ['MERGE_RECEIPT',v=>v.observation.refs.splice(1,1)],
    ['VERIFY_CLOSED',v=>v.observation.refs.splice(1,1)],
    ['VERIFY_CLOSED',v=>v.observation.refs.pop()],
    ['CREATE_RECEIPT_BRANCH',v=>v.observation.frozenReads[0].sha256='9'.repeat(64)],
    ['CREATE_RECEIPT_BRANCH',v=>v.observation.frozenReads[0].blob='9'.repeat(40)],
    ['CREATE_RECEIPT_BRANCH',v=>v.observation.frozenReads[0].observedAt='2001-01-01T00:00:00.000Z'],
    ['CREATE_RECEIPT_BRANCH',v=>v.observation.frozenLegacyDenied.accessGranted=true],
    ['CREATE_RECEIPT_BRANCH',v=>v.observation.frozenLegacyDenied.actualAuthenticatedLegacyContext=false],
    ['CREATE_RECEIPT_BRANCH',v=>v.observation.operationHistory[2].observedAt='2001-01-01T04:00:00.000Z'],
    ['CREATE_RECEIPT_BRANCH',v=>v.observation.frozen.oid=v.observation.frozenHead.oid],
    ['CREATE_RECEIPT_BRANCH',v=>v.observation.frozenLegacyDenied.actor=v.tuple.writerActor],
    ['CREATE_RECEIPT_BRANCH',v=>v.observation.refs.push({name:`refs/heads/${v.tuple.receiptBranch}`,oid:v.observation.receiptHead.oid})],
    ['MERGE_RECEIPT',v=>v.observation.receiptPr.reviews[0].latestReviewablePushApproved=false],
    ['MERGE_RECEIPT',v=>v.observation.refs[1].oid='9'.repeat(40)],
    ['VERIFY_CLOSED',v=>v.observation.receiptReads[0].actor=v.tuple.writerActor],
    ['VERIFY_CLOSED',v=>v.observation.receiptReads[0].proofRef=v.observation.receiptReads[1].proofRef],
    ['VERIFY_CLOSED',v=>v.observation.receipt.parents=[v.observation.frozen.oid]],
    ['VERIFY_CLOSED',v=>v.observation.receipt.oid=v.observation.receiptHead.oid],
    ['VERIFY_CLOSED',v=>v.observation.operationHistory.pop()],
    ['VERIFY_CLOSED',v=>v.action='CREATE_RECEIPT_BRANCH'],
    ['VERIFY_CLOSED',v=>v.observation.receiptLegacyDenied.httpStatus=200],
  ]
  for(const [i,[action,mutate]] of cases.entries()){const v=syntheticF3Model().input(action);mutate(v);assert.equal(evaluateF3PrivateRouteModel(v).verdict,'MODEL_BLOCKED',`case ${i}`)}
  // Reuse a formerly valid write request with DURABLY advanced evidence.
  // An unchanged fabricated snapshot cannot itself demonstrate atomicity.
  const model=syntheticF3Model()
  const fresh=model.input('CREATE_FROZEN_BRANCH')
  const consumed=model.input('MERGE_FROZEN')
  assert.equal(evaluateF3PrivateRouteModel(fresh).verdict,'MODEL_QUALIFIED')
  assert.equal(evaluateF3PrivateRouteModel({...fresh,observation:{...consumed.observation,atomicIntent:fresh.observation.atomicIntent}}).verdict,'MODEL_BLOCKED')
})

test('synthetic F3 model: only canonical status-only suffix, derived after frozen readback and independently reviewed', () => {
  const model=syntheticF3Model(), plan=model.receiptPlan
  assert.ok(plan.bytes.subarray(0,model.source.length).equals(model.source))
  const suffix=plan.bytes.subarray(model.source.length).toString('utf8')
  assert.match(suffix,/"formalF3": "CONDITIONAL_ON_PROTECTED_RECEIPT_READBACK"/)
  assert.match(suffix,/"E1": "NO_GO"/);assert.match(suffix,/"E2": "NO_GO"/)
  assert.doesNotMatch(suffix,/F3 PASS|receiptMergeOid/)
  const cases=[
    v=>v.observation.receiptHead.entries[0].bytes=Buffer.from('changed design'),
    v=>{const e=v.observation.receiptHead.entries[0];e.bytes=Buffer.concat([e.bytes,Buffer.from('changed roadmap\n')]);e.blob=createHash('sha1').update(`blob ${e.bytes.length}\0`).update(e.bytes).digest('hex')},
    v=>{const e=v.observation.receiptHead.entries[0];e.bytes=Buffer.from(e.bytes.toString().replace('CONDITIONAL_ON_PROTECTED_RECEIPT_READBACK','PASS'));e.blob=createHash('sha1').update(`blob ${e.bytes.length}\0`).update(e.bytes).digest('hex')},
    v=>v.observation.frozenReads[0].proofRef='9'.repeat(64),
    v=>v.observation.receiptApprovals[0].receiptCommitment='9'.repeat(64),
    v=>v.observation.receiptApprovals[0].receiptSha256='9'.repeat(64),
    v=>v.observation.receiptApprovals[0].observedAt='2001-01-01T04:00:00.000Z',
    v=>v.observation.receiptApprovals[0].actor=v.tuple.writerActor,
  ]
  for(const [i,mutate] of cases.entries()){const v=syntheticF3Model().input('CREATE_RECEIPT_BRANCH');mutate(v);assert.equal(evaluateF3PrivateRouteModel(v).verdict,'MODEL_BLOCKED',`case ${i}`)}
})

test('synthetic F3 model: explicit production selector cannot activate the model, leak caller data or touch a missing root', () => {
  const synthetic=syntheticF3Model().input('CREATE_ROOT')
  const result=runGovernancePreflight({f3_authorization_file:'/synthetic/missing/private-input.json',repository_root:'/synthetic/missing/repo',
    f3_commitment:synthetic.commitment,f3_observation:synthetic.observation,asis_evidence_file:'/synthetic/missing/other-route'})
  assert.deepEqual(result,{schemaVersion:'3.0',mode:'development',verdict:'BLOCKED',
    gates:{F3_PRIVATE_PUBLICATION_GATE:{status:'BLOCKED',details:['F3_COMMITMENT_NOT_BOUND']}},blockingGates:['F3_PRIVATE_PUBLICATION_GATE']})
  assert.equal(JSON.stringify(result).includes('synthetic'),false)
  assert.equal(JSON.stringify(result).includes(synthetic.commitment),false)
  assert.equal(runGovernancePreflight({f3:'yes'}).verdict,'BLOCKED')
  assert.equal(evaluateF3PrivateRouteModel(null).verdict,'MODEL_BLOCKED')
  assert.equal(evaluateF3PrivateRouteModel({...synthetic,observation:null}).verdict,'MODEL_BLOCKED')
})

test('synthetic F3 model: a bound reviewer may read in NEW, no gratuitous identity', () => {
  for(const options of [{reuseNewReviewer:true},{oldReviewer:true},{reuseNewReviewer:true,oldReviewer:true}]) {
    const input=syntheticF3Model(options).input('CREATE_RECEIPT_BRANCH')
    assert.deepEqual(evaluateF3PrivateRouteModel(input),{verdict:'MODEL_QUALIFIED',action:input.action})
  }
})
