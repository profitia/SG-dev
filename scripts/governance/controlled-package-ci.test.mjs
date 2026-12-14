import {PLATFORM_KNOWLEDGE_STAGE2_ACG_COMPOSITION_PROVENANCE} from './controlled-package-ci.mjs'
import {PLATFORM_KNOWLEDGE_STAGE2_SRM_TARGET_PROVENANCE} from './controlled-package-ci.mjs';
import {PLATFORM_KNOWLEDGE_STAGE2_PI_COMPOSITION_PROVENANCE} from './controlled-package-ci.mjs';
import {tmpdir as knowledgePolicyTmpdir} from 'node:os';
import {PLATFORM_KNOWLEDGE_STAGE2_REPAIR_PROVENANCE} from './controlled-package-ci.mjs'
import {publicProofContract,currentSdkProofContext,checkAdmittedPackages,hasOnlySourceAdmissionsChange} from './controlled-package-ci.mjs'
import {GV_01B_REVIEW,GV_01B_REVIEW_ID,MANIFEST_SUCCESSOR_1102_REVIEW,verifyGv01bProofTarget} from './controlled-package-ci.mjs'
import {PLATFORM_KNOWLEDGE_STAGE2_REVIEW,PLATFORM_KNOWLEDGE_STAGE2_PROVENANCE,assertKnowledgeStage2Entry,knowledgeStage2TrustedPredecessor,currentProofContract} from './controlled-package-ci.mjs'
import {createExecutionCheckout,assertExecutionCheckout,assertPristineSourceInput} from './controlled-package-ci.mjs'
import {execFileSync as isolationGitExec} from 'node:child_process'
import {trustedPackageProbeSpec,assertTrustedPackageRegistryMetadata,assertTrustedPackedArtifact} from './controlled-package-ci.mjs'
import {registrationLifecycleCanonicalRead} from './controlled-package-ci.mjs'
import {ECR_COMPLETE_FUNCTIONAL_REVIEW,ECR_COMPLETE_FUNCTIONAL_CONSUMER_REVIEW,ECR_COMPLETE_FUNCTIONAL_PROVENANCE,assertCompleteFunctionalReviewEntry,completeFunctionalTrustedPredecessor,assertCompleteFunctionalProvenance} from './controlled-package-ci.mjs'
import {PRIVATE_RECURRING_LIVE_SRM_REVIEW} from './controlled-package-ci.mjs'
import {ECR_CALENDAR_TEST_REVIEW,assertCalendarTestReviewEntry,calendarTestCompatibilityTrustedCurrent,readCalendarSourceFile} from './controlled-package-ci.mjs'
import {ECR_MARKET_CALENDAR_REVIEW,ECR_MARKET_CALENDAR_PROVENANCE,assertEcrMarketCalendarReviewEntry,marketCalendarTrustedPredecessor} from './controlled-package-ci.mjs'
import {NEWSFEED_SAVED_SEARCH_REVIEW,assertNewsfeedSavedSearchReviewEntry} from './controlled-package-ci.mjs'
import {ECR_SOURCE_CONTINUITY_REVIEW,assertEcrSourceContinuityReviewEntry} from './controlled-package-ci.mjs'
import {ECR_STAGE0405_REVIEW,assertEcrStage0405ReviewEntry} from './controlled-package-ci.mjs'
import {ECR_STAGE03_REVIEW,assertEcrStage03ReviewEntry} from './controlled-package-ci.mjs'
import {SOURCE_HUB_MARKET_SYMBOL_REVIEW,assertMarketSymbolReviewEntry} from './controlled-package-ci.mjs'
import {ACG_G1_REVIEW,assertAcgG1ReviewEntry} from './controlled-package-ci.mjs'
import {ACG_M1_EXECUTION_REVIEW,assertAcgM1ReviewEntry,adoptedOperationContract,CIC_ANALYTICAL_PIN} from './controlled-package-ci.mjs'
import {CIC_ANALYTICAL_M2_PIN,CIC_ANALYTICAL_ECR_PIN} from './controlled-package-ci.mjs'
import {OIL_REPORT_E1_REVIEW,assertOilReportReviewEntry} from './controlled-package-ci.mjs'
import {ECR_BACKEND_REVIEW,assertEcrBackendReviewEntry} from './controlled-package-ci.mjs'
import {createHash} from 'node:crypto'
import {ECR_G1_GOVERNANCE_REVIEW,assertEcrG1ReviewEntry} from './controlled-package-ci.mjs'
import test,{after} from 'node:test'
import {PRIVATE_RECURRING_LIVE_ACCEPTANCE_REVIEW,PI_LIVE_ACCEPTANCE_PROVENANCE_PATH,assertPiLiveAcceptanceRecord,assertPiLiveAcceptanceProjection} from './controlled-package-ci.mjs'
import assert from 'node:assert/strict'
import {PRIVATE_RECURRING_SHELL_REVIEW,PRIVATE_RECURRING_SHELL_CURRENT_REVIEW,PRIVATE_RECURRING_SHELL_CALENDAR_REVIEW} from './controlled-package-ci.mjs'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {fileURLToPath, pathToFileURL} from 'node:url'
import {createAcgLegacyRecurringFixture} from '../../packages/platform-contracts/test/assistant-reservation-source.mjs'
import {spawnSync, execFileSync} from 'node:child_process'
import {SOURCE_HUB_UNIVERSAL_FIRST_PARTY_REVIEW,assertUniversalFirstPartyReviewEntry,SOURCE_HUB_CURRENT_E1_REVIEW,assertCurrentE1ReviewEntry,SOURCE_HUB_STAGE2A_REVIEW, assertTrustedContext, assertEnvironment, selectCandidate, assertArchitectureFiles, resolveCandidateAdmission, verifyReconciledLegacyProofRefs, assertArchitectureCheckout, CONTROL_POLICY_FILES, assertCredentialMetadata, assertReceipt, assertPackagePolicy, assertManifestPolicy, assertLocalPackageSources, assertProof, controlPolicyDigest, operationContractProvenanceDigest, REPOSITORY, WORKFLOW, PRIVATE_PACKAGES, LOCAL_PACKAGES, CONTROLLED_CANDIDATE_PREFIXES, KRS_GOVERNANCE_REVIEW_FILES, ADP_GOVERNANCE_REVIEW, LIMITS_G1_GOVERNANCE_REVIEW, FRESH_REPORT_PRODUCER_REVIEW, PAYLOAD_CAPTURE_PRODUCER_REVIEW, READONLY_MISS_REPORT_PRODUCER_REVIEW, FRESH_FIXTURE_TEARDOWN_REVIEW, ROOT_ATOMIC_CLAIM_PRODUCER_REVIEW} from './controlled-package-ci.mjs'

const sha = 'a'.repeat(40), other = 'b'.repeat(40)
const context = () => ({repository: REPOSITORY, ref: 'refs/heads/main', workflowRef: `${REPOSITORY}/${WORKFLOW}@refs/heads/main`, event: 'workflow_dispatch', actor: 'profitia', triggeringActor: 'profitia', controlSha: sha})
const pr = () => ({state: 'open', user: {login: 'profitia'}, base: {ref: 'main', repo: {full_name: REPOSITORY}}, head: {sha: other, ref: 'sg2/integration', repo: {full_name: REPOSITORY}}})
const configuration = '@profitia:registry=https://npm.pkg.github.com\n//npm.pkg.github.com/:_authToken=${NPM_TOKEN}\n'
const lock = () => ({lockfileVersion: 3, packages: Object.fromEntries(PRIVATE_PACKAGES.map(name => [`node_modules/${name}`, {version: '1.0.0', integrity: 'sha512-approved'}]))})
const rejection = fn => assert.throws(fn)
const legacyRecurringFixture = await createAcgLegacyRecurringFixture(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), {baselineSha:'53691e907e4cc9b7fbf683c91bbebf41299e9ccc'})
test.after(() => legacyRecurringFixture.close())

test('ECR admits only its exact published CIC artifact for SG2 while preserving the independent M1 and M2 pins',()=>{
 const authority=lock()
 for(const pin of [CIC_ANALYTICAL_PIN,CIC_ANALYTICAL_M2_PIN,CIC_ANALYTICAL_ECR_PIN]){
  const candidate=lock();candidate.packages['']={name:'@sg/runtime',dependencies:{'@profitia/cic-core':pin.version}}
  candidate.packages['node_modules/@profitia/cic-core']={...pin}
  assertPackagePolicy(candidate,authority,configuration)
  const manifest={name:'@sg/runtime',dependencies:{'@profitia/cic-core':pin.version}}
  assertManifestPolicy(manifest,{dependencies:{'@profitia/cic-core':'1.1.1'}})
  for(const mutate of [c=>c.packages[''].name='another-host',c=>c.packages[''].dependencies['@profitia/cic-core']='^'+pin.version,
   c=>c.packages['node_modules/@profitia/cic-core'].integrity='sha512-forged',
   c=>c.packages['node_modules/@profitia/cic-core'].resolved+='?other=1',
   c=>c.packages['node_modules/@profitia/cic-core'].version='1.5.2',
   c=>c.packages['node_modules/@profitia/cic-core'].link=true]){
   const changed=structuredClone(candidate);mutate(changed);rejection(()=>assertPackagePolicy(changed,authority,configuration))
  }
 }
 assert.equal(CIC_ANALYTICAL_PIN.version,'1.3.0');assert.equal(CIC_ANALYTICAL_M2_PIN.version,'1.5.1')
 assert.deepEqual(CIC_ANALYTICAL_ECR_PIN,{version:'1.6.0',resolved:'https://npm.pkg.github.com/download/@profitia/cic-core/1.6.0/6201251ccac36d5d207f87dfdd40a1547c351753',integrity:'sha512-F2Kkx37hkbqaa8JKkChrrpLsK/9C92lJYwxw5Rl2s97MZZsLfaQCQQmwjwKvwoj34YdIT7tbZ1TOElhf63GckQ=='})
 assert.deepEqual(PRIVATE_PACKAGES,['@profitia/advisory-widget','@profitia/cic-core','@profitia/cic-procurement'])
})

test('only an existing source admissions registry edit can use the trusted main package policy', () => {
  const temp = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'admission-registry-delta-')))
  const git = (...args) => execFileSync('git', args, {cwd: temp, encoding: 'utf8', stdio: 'pipe'}).trim()
  const file = 'Canon/registries/controlled-source-admissions-v1.json'
  const commit = message => {
    git('add', '-A')
    git('commit', '-qm', message)
    return git('rev-parse', 'HEAD')
  }
  try {
    git('init', '-q')
    git('config', 'user.name', 'Local test')
    git('config', 'user.email', 'test@example.com')
    fs.mkdirSync(path.dirname(path.join(temp, file)), {recursive: true})
    fs.writeFileSync(path.join(temp, file), '{"records":[]}\n')
    const base = commit('Authority fixture')
    fs.writeFileSync(path.join(temp, file), '{"records":[{"id":"test"}]}\n')
    const registryOnly = commit('Registry-only fixture')
    assert.equal(hasOnlySourceAdmissionsChange(temp, base, registryOnly), true)
    assert.equal(hasOnlySourceAdmissionsChange(temp, base, base), false)
    assert.equal(hasOnlySourceAdmissionsChange(temp, registryOnly, base), false)
    assert.equal(hasOnlySourceAdmissionsChange(temp, 'main', registryOnly), false)

    fs.writeFileSync(path.join(temp, 'unrelated.mjs'), 'export const value = 1\n')
    assert.equal(hasOnlySourceAdmissionsChange(temp, base, commit('Mixed delta')), false)
    git('checkout', '--quiet', '--detach', registryOnly)
    fs.unlinkSync(path.join(temp, file))
    fs.symlinkSync('unrelated.mjs', path.join(temp, file))
    assert.equal(hasOnlySourceAdmissionsChange(temp, base, commit('Mode change')), false)
  } finally {
    fs.rmSync(temp, {recursive: true, force: true})
  }
})

test('only trusted main workflow accepts owner execution, including push', () => {
  assertTrustedContext(context())
  assertTrustedContext({...context(), event: 'push'})
  for (const delta of [{repository: 'attacker/SG-dev'}, {ref: 'refs/pull/384/merge'}, {ref: 'refs/tags/main'}, {ref: 'refs/heads/architecture/test'}, {event: 'pull_request_target'}, {event: 'pull_request'}, {actor: 'attacker'}, {triggeringActor: 'attacker'}, {controlSha: 'main'}, {workflowRef: `${REPOSITORY}/${WORKFLOW}@refs/heads/untrusted`}]) rejection(() => assertTrustedContext({...context(), ...delta}))
})
test('provider policy must bind exact registered identity and sole main branch, never matching tags or pull refs', () => {
  const expected = {environmentName: 'architecture-development', environmentId: 24168168252, repository: REPOSITORY, protectionStatus: 'MAIN_ONLY'}
  const env = {id: expected.environmentId, name: expected.environmentName, deployment_branch_policy: {protected_branches: false, custom_branch_policies: true}}
  assertEnvironment(env, [{name: 'main', type: 'branch'}], expected)
  for (const branches of [[], [{name: '*', type: 'branch'}], [{name: 'main', type: 'tag'}], [{name: 'main', type: 'branch'}, {name: 'refs/pull/*/merge', type: 'branch'}]]) rejection(() => assertEnvironment(env, branches, expected))
  rejection(() => assertEnvironment({...env, id: 1}, [{name: 'main', type: 'branch'}], expected))
  rejection(() => assertEnvironment({...env, deployment_branch_policy: null}, [{name: 'main', type: 'branch'}], expected))
})
test('internal reviewed PR is pinned; no owner-triggered fork, unapproved branch, stale SHA or arbitrary revision', () => {
  assert.equal(selectCandidate(context(), pr(), other), other)
  assert.equal(selectCandidate(context(), null, sha), sha)
  for (const change of [p => p.head.repo.full_name = 'profitia/fork', p => p.user.login = 'attacker', p => p.head.ref = 'feature/work', p => p.base.ref = 'staging', p => p.state = 'closed']) {
    const p = pr(); change(p); rejection(() => selectCandidate(context(), p, other))
  }
  rejection(() => selectCandidate(context(), pr(), sha))
  rejection(() => selectCandidate(context(), pr(), undefined))
  rejection(() => selectCandidate(context(), null, other))
})
test('explicit internal SRM and ARCHITECTURE candidates retain the same exact-source consumer proof boundary', () => {
  assert.deepEqual(CONTROLLED_CANDIDATE_PREFIXES, ['sg2/', 'srm/', 'architecture/'])
  assert(Object.isFrozen(CONTROLLED_CANDIDATE_PREFIXES))
  for (const ref of ['sg2/current', 'srm/supplier-locations', 'architecture/location-producer']) {
    const p = pr(); p.head.ref = ref
    const options = ref.startsWith('architecture/') ? {files: architectureFiles()} : {}
    if (ref.startsWith('architecture/')) {p.changed_files = 2; p.base.sha = sha}
    assert.equal(selectCandidate(context(), p, other, options), other)
    for (const edit of [p => p.user.login = 'another-owner', p => p.head.repo.full_name = 'profitia/fork', p => p.base.repo.full_name = 'other/SG-dev', p => p.base.ref = 'production', p => p.head.sha = sha]) {
      const altered = structuredClone(p); edit(altered)
      rejection(() => selectCandidate(context(), altered, other, options))
    }
    rejection(() => selectCandidate({...context(), ref:'refs/heads/srm/untrusted-control'}, p, other, options))
  }
  for (const ref of ['srm/', 'architecture/', 'sg2/', 'srm-evil/work', 'architecture-evil/work', 'SRM/work', 'feature/srm/work', 'refs/pull/590/merge', '', null]) {
    const p=pr(); p.head.ref=ref; rejection(() => selectCandidate(context(), p, other))
  }
})
test('credential metadata rejects broader scopes, another issuer account, missing/expired/unbounded lifetime', () => {
  const now = Date.parse('2026-10-17T00:00:00Z')
  const good = {scopes: 'read:packages', login: 'profitia', expiresAt: '2026-11-15T00:00:00Z'}
  assertCredentialMetadata(good, now)
  for (const delta of [{scopes: 'read:packages, repo'}, {scopes: 'write:packages'}, {scopes: ''}, {login: 'attacker'}, {expiresAt: null}, {expiresAt: '2026-10-16'}, {expiresAt: '2027-01-01'}]) rejection(() => assertCredentialMetadata({...good, ...delta}, now))
})
test('receipt is explicitly Development and has only the bounded public contract metadata', () => {
  const receipt = {projectKey: 'SG2', targetEnvironment: 'development', scope: 'ISOLATED_OPERATION_INTEGRATION_ONLY', liveRouteUsesContract: false, automaticProductDeployment: false, contract: {id: 'profitia.operation-context', version: '1.0.0', implementation: '1.0.0-candidate.3', sourceDigest: 'e'.repeat(64)}}
  assertReceipt(receipt)
  for (const delta of [{targetEnvironment: 'staging'}, {projectKey: 'SRM'}, {liveRouteUsesContract: true}, {contract: {...receipt.contract, arbitraryPayload: 'must not be copied into proof'}}]) rejection(() => assertReceipt({...receipt, ...delta}))
})
test('package names, pins and npm configuration are fixed before any install or token-bearing lifecycle', () => {
  assertPackagePolicy(lock(), lock(), configuration)
  rejection(() => assertPackagePolicy(lock(), lock(), configuration + 'registry=https://attacker.example\n'))
  for (const edit of [l => l.packages['node_modules/@profitia/cic-core'].version = '9.0.0', l => l.packages['node_modules/@profitia/cic-core'].integrity = 'sha512-forged', l => l.packages['node_modules/@profitia/other'] = {version: '1'}, l => delete l.packages['node_modules/@profitia/cic-core'], l => l.packages['node_modules/leftpad'] = {resolved: 'https://attacker.example/p.tgz'}, l => l.packages['node_modules/leftpad'] = {resolved: 'https://secret@registry.npmjs.org/p.tgz'}, l => l.packages['node_modules/local'] = {resolved: '/tmp/escape'}, l => l.packages['../escape'] = {}, l => l.lockfileVersion = 2]) {
    const candidate = lock(); edit(candidate); rejection(() => assertPackagePolicy(candidate, lock(), configuration))
  }
  const c = lock(); c.packages['node_modules/@profitia/platform-contracts'] = {resolved: '../../packages/platform-contracts', version: '1.1.3'}; assertPackagePolicy(c, lock(), configuration)
  c.packages['node_modules/@profitia/platform-contracts'].resolved = 'file:../../packages/platform-contracts'; assertPackagePolicy(c, lock(), configuration)
  c.packages['node_modules/@profitia/platform-contracts'].resolved = 'file:/tmp/escape'; rejection(() => assertPackagePolicy(c, lock(), configuration))
  const alias = lock(); alias.packages['node_modules/innocent-name'] = {name: '@profitia/cic-evals', version: '1.0.0'}; rejection(() => assertPackagePolicy(alias, lock(), configuration))
  const declared = lock(); declared.packages[''] = {dependencies: {alias: 'npm:@profitia/cic-evals@1.0.0'}}; rejection(() => assertPackagePolicy(declared, lock(), configuration))
})
test('manifest changes cannot hide private aliases, new pins or additional workspaces behind an accepted lock', () => {
  const authority = {dependencies: {'@profitia/cic-core': '1.1.1'}}
  assertManifestPolicy(authority, authority)
  assertManifestPolicy({dependencies: {...authority.dependencies, '@profitia/platform-contracts': 'file:../../packages/platform-contracts'}}, authority)
  for (const candidate of [{dependencies: {'@profitia/cic-core': '9.0.0'}}, {dependencies: {alias: 'npm:@profitia/cic-evals@1.0.0'}}, {dependencies: {'@profitia/cic-evals': '1.0.0'}}, {...authority, workspaces: ['../*']}, {...authority, overrides: {'@profitia/cic-core': '9'}}]) rejection(() => assertManifestPolicy(candidate, authority))
})
test('only the ten reviewed local names bind to their own exact paths, never a registry, alias or nested install', () => {
  assert.deepEqual(Object.keys(LOCAL_PACKAGES).sort(), ['@profitia/insights-contracts','@profitia/insights-runtime','@profitia/maps-contracts', '@profitia/maps-embed', '@profitia/platform-contracts','@profitia/platform-current-e1-authority','@profitia/platform-source-hub-contracts', '@profitia/sg2-price-change-index-ui', '@profitia/srm-adp-ui', '@profitia/srm-xray'])
  const authority = {dependencies: {'@profitia/cic-core': '1.1.1'}}
  for (const [name, relative] of Object.entries(LOCAL_PACKAGES)) {
    for (const resolved of [relative, `file:${relative}`]) {
      const candidate = lock()
      candidate.packages[`node_modules/${name}`] = {version: '0.2.0', resolved}
      candidate.packages[''] = {dependencies: {[name]: `file:${relative}`}}
      assertPackagePolicy(candidate, lock(), configuration)
      assertManifestPolicy({dependencies: {[name]: `file:${relative}`}}, authority)
      for (const edit of [
        l => l.packages[`node_modules/${name}`].resolved = '../../packages/other',
        l => l.packages[`node_modules/${name}`].resolved = `${relative}/../srm-xray`,
        l => l.packages[`node_modules/${name}`].resolved = 'https://registry.npmjs.org/other/-/other-1.tgz',
        l => l.packages[`node_modules/${name}`].resolved = 'https://npm.pkg.github.com/other',
        l => l.packages[`node_modules/${name}`].link = true,
        l => l.packages[`node_modules/parent/node_modules/${name}`] = l.packages[`node_modules/${name}`],
        l => l.packages[''].dependencies[name] = '0.2.0',
        l => l.packages['node_modules/unscoped-alias'] = {resolved: `file:${relative}`},
      ]) {
        const changed = structuredClone(candidate); edit(changed)
        rejection(() => assertPackagePolicy(changed, lock(), configuration))
      }
    }
    for (const spec of ['0.2.0', `npm:${name}@0.2.0`, `file:${relative}/../srm-xray`, 'file:/tmp/escape', `link:${relative}`]) {
      rejection(() => assertManifestPolicy({dependencies: {[name]: spec}}, authority))
    }
    rejection(() => assertManifestPolicy({dependencies: {alias: `file:${relative}`}}, authority))
  }
})
function currentKnowledgeForPolicyTests(){
 const record=path.join(authorityRoot,PLATFORM_KNOWLEDGE_STAGE2_PROVENANCE.recordPath);
 if(!fs.existsSync(record))return null;
 const cache=new Map(),history=(sha,p)=>{const key=sha+':'+p;if(!cache.has(key))cache.set(key,execFileSync('git',['show',key],{cwd:authorityRoot,stdio:['ignore','pipe','pipe']}));return cache.get(key)};
 return knowledgeStage2TrustedPredecessor(p=>fs.readFileSync(path.join(authorityRoot,p)),history);
}
function currentRecurringPolicyRoot(){return currentKnowledgeForPolicyTests()?authorityRoot:legacyRecurringFixture.root}
function currentRecurringPolicyOptions(root=legacyRecurringFixture.root){return {reviewedPrivateRecurring:!!assertPrivateRecurringProvenance(root),reviewedLifecycle:!!registrationLifecycleCanonicalRead(root),reviewedCompleteFunctional:!!assertCompleteFunctionalProvenance(root)}}
// The old Maps peer exceptions retain their complete reviewed1.37 source.
// Current1.38 uses the distinct trusted-source admission path below.
let legacyMapsFixture
function legacyMapsRoot(){
 if(!legacyMapsFixture){
  const dir=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'legacy-maps-peer-source-'))),root=path.join(dir,'source')
  execFileSync('git',['clone','--quiet','--shared','--no-checkout',authorityRoot,root],{stdio:'pipe'})
  execFileSync('git',['checkout','--quiet','--detach','c1a7d29ac7d35e554eb03ade3656c1f85574b6a8'],{cwd:root,stdio:'pipe'})
  legacyMapsFixture={dir,root}
 }
 return legacyMapsFixture.root
}
after(()=>{if(legacyMapsFixture)fs.rmSync(legacyMapsFixture.dir,{recursive:true,force:true})})
function assertActualLocalSources(root,lock,options,manifest,current){
 if(!current)return assertLocalPackageSources(root,lock,root,options)
 const dir=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'current-sdk-local-source-'))),candidate=path.join(dir,'candidate')
 try{
  const files=['apps/sg-runtime/package.json','apps/sg-runtime/package-lock.json','apps/sg-runtime/.npmrc',
   ...Object.values(LOCAL_PACKAGES).map(rel=>path.relative(root,path.resolve(root,'apps/sg-runtime',rel,'package.json')))]
  for(const name of files){const from=path.join(root,name);if(!fs.existsSync(from))continue;const to=path.join(candidate,name);fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(from,to)}
  fs.writeFileSync(path.join(candidate,'apps/sg-runtime/package-lock.json'),JSON.stringify(lock))
  fs.writeFileSync(path.join(candidate,'apps/sg-runtime/package.json'),JSON.stringify(manifest))
  assert.equal(checkAdmittedPackages(candidate,root),path.join(candidate,'apps/sg-runtime'))
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
}
function reviewedMapsFixture() {
  const root=legacyMapsRoot(),manifest = JSON.parse(fs.readFileSync(path.join(root, 'packages/maps-embed/package.json'), 'utf8'))
  const candidate = lock()
  candidate.packages['node_modules/@profitia/maps-embed'] = {
    version: manifest.version, resolved: 'file:../../packages/maps-embed', peerDependencies: structuredClone(manifest.peerDependencies),
  }
  candidate.packages['node_modules/@profitia/maps-contracts'] = {version: '0.1.0', resolved: 'file:../../packages/maps-contracts'}
  candidate.packages[''] = {dependencies: {'@profitia/maps-embed': 'file:../../packages/maps-embed', '@profitia/maps-contracts': 'file:../../packages/maps-contracts'}}
  return {root,manifest, candidate}
}

test('existing MapsEmbed peers require exact reviewed owner, version, section and trusted manifest values', () => {
  const {root,manifest} = reviewedMapsFixture(),options=currentRecurringPolicyOptions(root)
  assert.equal(manifest.name, '@profitia/maps-embed'); assert.equal(manifest.version, '0.1.2')
  assertManifestPolicy(manifest, manifest,options)
  for (const mutate of [
    m => m.name = '@profitia/srm-xray', m => m.version = '0.1.3',
    m => m.peerDependencies['@profitia/maps-contracts'] = '*',
    m => m.peerDependencies['@profitia/platform-contracts'] += ' || 1.32.4',
    m => {m.dependencies = m.peerDependencies; delete m.peerDependencies},
    m => {m.devDependencies = m.peerDependencies; delete m.peerDependencies},
    m => {m.optionalDependencies = m.peerDependencies; delete m.peerDependencies},
    m => m.peerDependencies['@profitia/other'] = '1.0.0',
  ]) {const changed = structuredClone(manifest); mutate(changed); rejection(() => assertManifestPolicy(changed, manifest,options))}
  for (const mutate of [
    m => m.name = 'different-authority', m => m.version = '0.1.3',
    m => delete m.peerDependencies['@profitia/maps-contracts'],
    m => m.peerDependencies['@profitia/platform-contracts'] = '*',
  ]) {const changed = structuredClone(manifest); mutate(changed); rejection(() => assertManifestPolicy(manifest, changed,options))}
  const app = {name: '@profitia/sg-runtime', version: '0.1.2', peerDependencies: manifest.peerDependencies}
  rejection(() => assertManifestPolicy(app, app,options))
})

test('Maps lock peer exception is confined to the exact top-level installed entry and never admits app or nested peers', () => {
  const {root,candidate} = reviewedMapsFixture(),options=currentRecurringPolicyOptions(root)
  assertPackagePolicy(candidate, lock(), configuration,options)
  assertLocalPackageSources(root, candidate, root,options)
  for (const mutate of [
    l => l.packages['node_modules/@profitia/maps-embed'].version = '0.1.3',
    l => l.packages['node_modules/@profitia/maps-embed'].peerDependencies['@profitia/maps-contracts'] = '^0.1.0',
    l => l.packages['node_modules/@profitia/maps-embed'].peerDependencies['@profitia/platform-contracts'] = '*',
    l => {const e = l.packages['node_modules/@profitia/maps-embed']; e.dependencies = e.peerDependencies; delete e.peerDependencies},
    l => {const e = l.packages['node_modules/@profitia/maps-embed']; e.optionalDependencies = e.peerDependencies; delete e.peerDependencies},
    l => l.packages[''].peerDependencies = l.packages['node_modules/@profitia/maps-embed'].peerDependencies,
    l => l.packages['node_modules/unrelated'] = {version: '0.1.2', peerDependencies: l.packages['node_modules/@profitia/maps-embed'].peerDependencies},
    l => l.packages['node_modules/parent/node_modules/@profitia/maps-embed'] = l.packages['node_modules/@profitia/maps-embed'],
    l => l.packages['node_modules/@profitia/maps-embed'].resolved = 'file:../../packages/maps-contracts',
    l => l.packages['node_modules/@profitia/maps-embed'].link = true,
    l => l.packages['node_modules/@profitia/maps-embed'].peerDependencies.alias = 'npm:@profitia/maps-contracts@0.1.0',
    l => l.packages['node_modules/@profitia/cic-core'].version = '9.0.0',
  ]) {const changed = structuredClone(candidate); mutate(changed); rejection(() => assertPackagePolicy(changed, lock(), configuration,options))}
})

for (const name of Object.keys(LOCAL_PACKAGES)) test(`actual local source ${name} rejects mismatched names, absent authority, private dependencies and symlinks`, () => {
  const temporary = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'controlled-local-source-')))
  const candidateRoot = path.join(temporary, 'candidate'), authorityRoot = path.join(temporary, 'authority')
  const relative = LOCAL_PACKAGES[name]
  const local = path.resolve(candidateRoot, 'apps/sg-runtime', relative), authorityLocal = path.resolve(authorityRoot, 'apps/sg-runtime', relative)
  const manifest = {name, version: '0.2.0', peerDependencies: {react: '^18.3.1 || ^19.2.4'}}
  const candidate = lock(); candidate.packages[`node_modules/${name}`] = {version: manifest.version, resolved: `file:${relative}`, peerDependencies: structuredClone(manifest.peerDependencies)}
  try {
    fs.mkdirSync(path.join(candidateRoot, 'apps/sg-runtime'), {recursive: true})
    for (const dir of [local, authorityLocal]) {fs.mkdirSync(dir, {recursive: true}); fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify(manifest))}
    assertLocalPackageSources(candidateRoot, candidate, authorityRoot)
    for (const changed of [{...manifest, name: '@profitia/cic-evals'}, {...manifest, version: '9.0.0'}, {...manifest, dependencies: {'@profitia/cic-evals': '1.0.0'}}, {...manifest, workspaces: ['../*']}, {...manifest, overrides: {'@profitia/cic-core': '9'}}]) {
      fs.writeFileSync(path.join(local, 'package.json'), JSON.stringify(changed))
      rejection(() => assertLocalPackageSources(candidateRoot, candidate, authorityRoot))
    }
    fs.writeFileSync(path.join(local, 'package.json'), JSON.stringify(manifest))
    fs.renameSync(path.join(authorityLocal, 'package.json'), path.join(authorityLocal, 'saved.json'))
    rejection(() => assertLocalPackageSources(candidateRoot, candidate, authorityRoot))
    fs.renameSync(path.join(authorityLocal, 'saved.json'), path.join(authorityLocal, 'package.json'))
    fs.renameSync(local, `${local}-real`)
    fs.symlinkSync(`${local}-real`, local, 'dir')
    rejection(() => assertLocalPackageSources(candidateRoot, candidate, authorityRoot))
    fs.unlinkSync(local)
    fs.symlinkSync(authorityLocal, local, 'dir')
    rejection(() => assertLocalPackageSources(candidateRoot, candidate, authorityRoot))
    fs.unlinkSync(local)
    fs.renameSync(`${local}-real`, local)
    fs.renameSync(path.join(local, 'package.json'), path.join(local, 'saved.json'))
    fs.symlinkSync(path.join(local, 'saved.json'), path.join(local, 'package.json'))
    rejection(() => assertLocalPackageSources(candidateRoot, candidate, authorityRoot))
  } finally {fs.rmSync(temporary, {recursive: true, force: true})}
})
test('accepted legacy SG2 dependency policy fixture admits only the reviewed local module addition', () => {
  const root = legacyRecurringFixture.root
  const authority = JSON.parse(fs.readFileSync(path.join(root, 'apps/sg-runtime/package-lock.json'), 'utf8'))
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'apps/sg-runtime/package.json'), 'utf8'))
  const current=currentSdkProofContext(root),options=current?{trustedAuthorityMetadata:true}:currentRecurringPolicyOptions()
  assertPackagePolicy(authority, authority, configuration,options)
  assertManifestPolicy(manifest, manifest,options)
  assertActualLocalSources(root,authority,options,manifest,current)
  const candidate = structuredClone(authority)
  const dependencies = {...manifest.dependencies}
  for (const [name, relative] of Object.entries(LOCAL_PACKAGES)) {
    const file=path.resolve(root,'apps/sg-runtime',relative,'package.json');
    if(!fs.existsSync(file)){
      assert(['@profitia/insights-runtime','@profitia/insights-contracts'].includes(name));
      assert(OIL_REPORT_E1_REVIEW.entries[path.relative(root,file).split(path.sep).join('/')]);
      continue;
    }
    const source = JSON.parse(fs.readFileSync(path.resolve(root, 'apps/sg-runtime', relative, 'package.json'), 'utf8'))
    candidate.packages[`node_modules/${name}`] = {version: source.version, resolved: `file:${relative}`, peerDependencies: source.peerDependencies}
    candidate.packages[''].dependencies[name] = `file:${relative}`
    dependencies[name] = `file:${relative}`
  }
  assertPackagePolicy(candidate, authority, configuration,options)
  assertManifestPolicy({...manifest, dependencies}, manifest,options)
  assertActualLocalSources(root,candidate,options,{...manifest,dependencies},current)
  for (const name of PRIVATE_PACKAGES) assert.deepEqual(candidate.packages[`node_modules/${name}`], authority.packages[`node_modules/${name}`])
})
for (const [name, relative] of Object.entries(LOCAL_PACKAGES)) test(`actual local npm install-links for ${name} executes no lifecycle with a credential`, () => {
  const directory = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'controlled-local-lifecycle-')))
  const app = path.join(directory, 'apps/sg-runtime'), local = path.resolve(app, relative)
  try {
    fs.mkdirSync(app, {recursive: true}); fs.mkdirSync(local, {recursive: true})
    const script = `require('node:fs').writeFileSync(process.env.FIXTURE_MARKER,JSON.stringify({credentialPresent:Boolean(process.env.NPM_TOKEN||process.env.NODE_AUTH_TOKEN||process.env.GH_TOKEN||process.env.GITHUB_TOKEN)}))`
    fs.writeFileSync(path.join(local, 'package.json'), JSON.stringify({name, version: '0.2.0', scripts: {prepare: `node -e "${script}"`, postinstall: `node -e "${script}"`}}))
    fs.writeFileSync(path.join(app, 'package.json'), JSON.stringify({name: 'local-consumer-fixture', version: '1.0.0', dependencies: {[name]: `file:${relative}`}}))
    fs.writeFileSync(path.join(app, 'package-lock.json'), JSON.stringify({lockfileVersion: 3, packages: {'': {name: 'local-consumer-fixture', version: '1.0.0', dependencies: {[name]: `file:${relative}`}}, [`node_modules/${name}`]: {version: '0.2.0', resolved: `file:${relative}`, hasInstallScript: true}}}))
    fs.writeFileSync(path.join(directory, 'empty-npmrc'), '')
    const marker = path.join(directory, 'phase.json')
    const env = {...process.env, NPM_CONFIG_CACHE: path.join(directory, 'cache'), NPM_CONFIG_USERCONFIG: path.join(directory, 'empty-npmrc'), FIXTURE_MARKER: marker, NODE_AUTH_TOKEN: '', GH_TOKEN: '', GITHUB_TOKEN: '', NPM_TOKEN: 'synthetic-canary-no-real-authority'}
    const installed = spawnSync('npm', ['ci', '--install-links', '--ignore-scripts', '--offline', '--no-audit', '--no-fund'], {cwd: app, env, stdio: 'pipe'})
    assert.equal(installed.status, 0)
    assert.equal(fs.existsSync(marker), false, 'local prepare and postinstall must not execute while credential exists')
    assert.equal(fs.realpathSync(path.join(app, 'node_modules', name)), path.join(app, 'node_modules', name), 'install-links must copy, not link, the local source')
    const lifecycle = spawnSync('npm', ['rebuild', '--foreground-scripts', '--offline', '--no-audit', '--no-fund'], {cwd: app, env: {...env, NPM_TOKEN: ''}, stdio: 'pipe'})
    assert.equal(lifecycle.status, 0)
    assert.deepEqual(JSON.parse(fs.readFileSync(marker, 'utf8')), {credentialPresent: false})
  } finally {fs.rmSync(directory, {recursive: true, force: true})}
})
function fixture() {
  return {proof: {schemaVersion: '1.0', repository: REPOSITORY, projectKey: 'SG2', targetEnvironment: 'development', scope: 'ISOLATED_API_AND_PERSISTENCE', candidateSha: other, controlSha: sha, controlPolicyDigest: controlPolicyDigest(), runId: '12', workflow: WORKFLOW, contract: {id: 'profitia.operation-context', sourceDigest: 'e'.repeat(64)}, credentialRemovedBeforeCandidateExecution: true, privatePackageArtifactsPublished: false, productDeploymentPerformed: false, customerIdentityAdapterVerified: false, install: 'CLEAN_REGISTRY_IGNORE_SCRIPTS', tests: 'PASS', typecheck: 'PASS', build: 'PASS'}, run: {id: 12, workflow_id: 34, repository: {full_name: REPOSITORY}, head_branch: 'main', head_sha: sha, event: 'workflow_dispatch', actor: {login: 'profitia'}, conclusion: 'success'}}
}
test('completed controlled proof binds exact candidate and control source; refuses reuse and false execution claims', () => {
  const {proof, run} = fixture(); assertProof(proof, run, other, 34)
  for (const change of [p => p.candidateSha = sha, p => p.controlSha = other, p => p.runId = '99', p => p.productDeploymentPerformed = true, p => p.tests = 'SKIPPED', p => p.install = 'COPIED_DEPENDENCIES', p => p.privatePackageArtifactsPublished = true, p => p.credentialRemovedBeforeCandidateExecution = false]) {const p = structuredClone(proof); change(p); rejection(() => assertProof(p, run, other, 34))}
  for (const delta of [{conclusion: 'failure'}, {conclusion: null}, {head_branch: 'feature'}, {workflow_id: 99}, {actor: {login: 'attacker'}}, {repository: {full_name: 'attacker/SG-dev'}}]) rejection(() => assertProof(proof, {...run, ...delta}, other, 34))
  rejection(() => assertProof({...proof, controlPolicyDigest: 'f'.repeat(64)}, run, other, 34))
  rejection(() => assertProof(proof, run, other, 34, {expectedControlDigest: 'f'.repeat(64)}))
})
test('same-run main push proof requires actually completed privileged job; cannot deadlock or waive a PR proof', () => {
  const {proof, run} = fixture(); run.event = 'push'; run.conclusion = null
  const options = {currentRunId: '12', currentRef: 'refs/heads/main', completedJobs: [{name: 'SG2 controlled operation integration', conclusion: 'success'}]}
  assertProof(proof, run, other, 34, options)
  for (const delta of [{currentRunId: '13'}, {currentRef: 'refs/pull/384/merge'}, {completedJobs: []}, {completedJobs: [{name: 'SG2 controlled operation integration', conclusion: 'failure'}]}]) rejection(() => assertProof(proof, run, other, 34, {...options, ...delta}))
})
test('actual npm ignores lifecycle during credential phase; later lifecycle executes with no credential', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'controlled-npm-lifecycle-test-'))
  try {
    const script = `require('node:fs').writeFileSync('phase.json',JSON.stringify({credentialPresent:Boolean(process.env.NPM_TOKEN)}))`
    fs.writeFileSync(path.join(directory, 'package.json'), JSON.stringify({name: 'synthetic-controlled-ci-fixture', version: '1.0.0', scripts: {postinstall: `node -e "${script}"`}}))
    fs.writeFileSync(path.join(directory, 'package-lock.json'), JSON.stringify({name: 'synthetic-controlled-ci-fixture', version: '1.0.0', lockfileVersion: 3, packages: {'': {name: 'synthetic-controlled-ci-fixture', version: '1.0.0', hasInstallScript: true}}}))
    fs.writeFileSync(path.join(directory, 'empty-npmrc'), '')
    const env = {...process.env, NPM_CONFIG_CACHE: path.join(directory, 'cache'), NPM_CONFIG_USERCONFIG: path.join(directory, 'empty-npmrc'), NODE_AUTH_TOKEN: '', GH_TOKEN: '', GITHUB_TOKEN: '', NPM_TOKEN: 'synthetic-canary-no-real-authority'}
    const installed = spawnSync('npm', ['ci', '--ignore-scripts', '--offline', '--no-audit', '--no-fund'], {cwd: directory, env, stdio: 'pipe'})
    assert.equal(installed.status, 0)
    assert.equal(fs.existsSync(path.join(directory, 'phase.json')), false, 'credential-bearing install must execute no lifecycle')
    const lifecycle = spawnSync('npm', ['run', 'postinstall'], {cwd: directory, env: {...env, NPM_TOKEN: ''}, stdio: 'pipe'})
    assert.equal(lifecycle.status, 0)
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(directory, 'phase.json'))), {credentialPresent: false})
  } finally {fs.rmSync(directory, {recursive: true, force: true})}
})


function sourceLayoutFixture(implementation='1.0.0-candidate.15') {
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'contract-source-layout-'))
 const names=['src/operation-context.mjs','src/operation-context.d.mts','src/request-operations.mjs','src/request-operations.d.mts','migrations/access/017-additional-request-operations.sql','src/supplier-location.mjs','src/supplier-location.d.mts','migrations/access/019-supplier-location-operations.sql']
 for(const name of names){const file=path.join(root,'packages/platform-contracts',name);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,name==='src/operation-context.mjs'?`export const OPERATION_CONTRACT = Object.freeze({ id: 'profitia.operation-context', version: '1.0.0', implementation: '${implementation}' })\n`:name+' synthetic source\n')}
 return{root,names,contract:{id:'profitia.operation-context',version:'1.0.0',implementation,sourceDigest:'a'.repeat(64)},file:name=>path.join(root,'packages/platform-contracts',name),close:()=>fs.rmSync(root,{recursive:true,force:true})}
}
for(const version of[1,3,14,15,16])test('fixed source provenance preserves explicit candidate'+version+' layout without evaluating candidate code',async()=>{
 const {createHash}=await import('node:crypto'),f=sourceLayoutFixture('1.0.0-candidate.'+version)
 try{const selected=f.names.slice(0,version===16?8:version===15?5:2),h=createHash('sha256');for(const name of selected)h.update(fs.readFileSync(f.file(name)));const before=f.names.map(name=>fs.readFileSync(f.file(name),'utf8'));assert.equal(operationContractProvenanceDigest(f.root,f.contract),h.digest('hex'));assert.deepEqual(f.names.map(name=>fs.readFileSync(f.file(name),'utf8')),before)}finally{f.close()}
})
test('candidate15 cannot downgrade to the two-file hash or supply its own source file list',async()=>{
 const {createHash}=await import('node:crypto'),f=sourceLayoutFixture()
 try{const h=createHash('sha256');for(const name of f.names.slice(0,2))h.update(fs.readFileSync(f.file(name)));const actual=operationContractProvenanceDigest(f.root,f.contract);assert.notEqual(actual,h.digest('hex'));assert.throws(()=>operationContractProvenanceDigest(f.root,{...f.contract,sourceFiles:['src/operation-context.mjs','src/operation-context.d.mts']}),/CONTRACT_PROVENANCE_MISMATCH/);assert.throws(()=>operationContractProvenanceDigest(f.root,{...f.contract,implementation:'1.0.0-candidate.14'}),/CONTRACT_IMPLEMENTATION_MISMATCH/)}finally{f.close()}
})
for(const name of['src/request-operations.mjs','src/request-operations.d.mts','migrations/access/017-additional-request-operations.sql'])test('candidate15 binds changes and refuses missing '+name,()=>{
 const f=sourceLayoutFixture()
 try{const before=operationContractProvenanceDigest(f.root,f.contract);fs.appendFileSync(f.file(name),'changed dependency');assert.notEqual(operationContractProvenanceDigest(f.root,f.contract),before);fs.unlinkSync(f.file(name));assert.throws(()=>operationContractProvenanceDigest(f.root,f.contract),/CONTRACT_SOURCE_FILE_REJECTED/)}finally{f.close()}
})
for(const implementation of['1.0.0-candidate.17','1.0.0-candidate.015','1.0.0-candidate.0','toString',null])test('unsupported source identity cannot select an implicit layout '+implementation,()=>{
 const f=sourceLayoutFixture();try{assert.throws(()=>operationContractProvenanceDigest(f.root,{...f.contract,implementation}),/CONTRACT_SOURCE_LAYOUT_UNSUPPORTED|CONTRACT_PROVENANCE_MISMATCH/)}finally{f.close()}
})
test('regular files and bounded size are required; symlink files and parent directories never widen reads',()=>{
 const f=sourceLayoutFixture(),outside=fs.mkdtempSync(path.join(os.tmpdir(),'untrusted-contract-source-'))
 try{const file=f.file('src/request-operations.mjs');fs.unlinkSync(file);fs.writeFileSync(path.join(outside,'private-file'),'synthetic outside marker');fs.symlinkSync(path.join(outside,'private-file'),file);assert.throws(()=>operationContractProvenanceDigest(f.root,f.contract),/CONTRACT_SOURCE_FILE_REJECTED/);fs.unlinkSync(file);fs.writeFileSync(file,'a'.repeat(1024*1024+1));assert.throws(()=>operationContractProvenanceDigest(f.root,f.contract),/CONTRACT_SOURCE_FILE_REJECTED/);fs.writeFileSync(file,'small');const src=f.file('src');fs.renameSync(src,path.join(outside,'src'));fs.symlinkSync(path.join(outside,'src'),src,'dir');assert.throws(()=>operationContractProvenanceDigest(f.root,f.contract),/CONTRACT_SOURCE_FILE_REJECTED/)}finally{f.close();fs.rmSync(outside,{recursive:true,force:true})}
})
test('authenticated legacy source fixture retains its exact accepted SDK digest and all old trust rules',async()=>{
 const root=legacyRecurringFixture.root,receipt=JSON.parse(fs.readFileSync(path.join(root,'apps/sg-runtime/operation-integration.json'),'utf8'))
 const record=assertPrivateRecurringProvenance(root),receiptBytes=fs.readFileSync(path.join(root,'apps/sg-runtime/operation-integration.json'))
 const contract=currentProofContract(root,receipt)
 assert.equal(operationContractProvenanceDigest(root,contract,{reviewedPrivateRecurring:!!record}),contract.sourceDigest)
 const sdk=await import(pathToFileURL(path.join(root,'packages/platform-contracts/src/operation-context.mjs')));assert.equal(await sdk.operationSourceDigest(),contract.sourceDigest)
})

for(const patch of[{id:'untrusted.contract'},{version:'9.0.0'},{sourceDigest:'invalid'},{paths:['../../outside']},{implementation:'1.0.0-candidate.14'}])test('source identity refuses malformed metadata or a downgrade '+JSON.stringify(patch),()=>{
 const f=sourceLayoutFixture();try{assert.throws(()=>operationContractProvenanceDigest(f.root,{...f.contract,...patch}),/CONTRACT_PROVENANCE_MISMATCH|CONTRACT_IMPLEMENTATION_MISMATCH/)}finally{f.close()}
})

for(const name of['src/supplier-location.mjs','src/supplier-location.d.mts','migrations/access/019-supplier-location-operations.sql'])test('candidate16 binds new dependency bytes and rejects missing '+name,()=>{
 const f=sourceLayoutFixture('1.0.0-candidate.16')
 try{const before=operationContractProvenanceDigest(f.root,f.contract);fs.appendFileSync(f.file(name),'changed fixed dependency');assert.notEqual(operationContractProvenanceDigest(f.root,f.contract),before);fs.unlinkSync(f.file(name));assert.throws(()=>operationContractProvenanceDigest(f.root,f.contract),/CONTRACT_SOURCE_FILE_REJECTED/)}finally{f.close()}
})
test('candidate16 cannot select an older layout, altered file identity or candidate-provided source list',()=>{
 const f=sourceLayoutFixture('1.0.0-candidate.16')
 try{for(const patch of[{implementation:'1.0.0-candidate.15'},{sourceFiles:['src/operation-context.mjs']},{implementation:'1.0.0-candidate.17'}])assert.throws(()=>operationContractProvenanceDigest(f.root,{...f.contract,...patch}));fs.appendFileSync(f.file('src/supplier-location.mjs'),'\nthrow Error("must never execute candidate metadata")');assert.match(operationContractProvenanceDigest(f.root,f.contract),/^[a-f0-9]{64}$/)}finally{f.close()}
})

const authorityRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const architecturePr = (count = 2) => ({...pr(), changed_files: count, base: {...pr().base, sha}, head: {...pr().head, ref: 'architecture/profile'}})
const producerFile = (filename = 'packages/platform-contracts/src/user-profile.mjs') => ({filename, status: 'modified', sha: 'c'.repeat(40)})
const architectureFiles = () => [producerFile(), producerFile('Canon/evidence/2026-10-21-identity-profile-b1-handoff.md')]
const krsReviewFiles = () => KRS_GOVERNANCE_REVIEW_FILES.map(producerFile)
const freshReviewFiles = () => Object.entries(FRESH_REPORT_PRODUCER_REVIEW.blobs).map(([filename,sha])=>({filename,sha,status:'modified'}))
const freshReviewPr = () => ({...architecturePr(10),number:817,head:{...architecturePr().head,ref:FRESH_REPORT_PRODUCER_REVIEW.branch}})

test('FRESH review pins ten reviewed blobs of PR817 without opening optional packages or workflow patterns',()=>{
 assert(Object.isFrozen(FRESH_REPORT_PRODUCER_REVIEW));assert(Object.isFrozen(FRESH_REPORT_PRODUCER_REVIEW.blobs))
 assert.equal(FRESH_REPORT_PRODUCER_REVIEW.prNumber,817)
 assert.equal(FRESH_REPORT_PRODUCER_REVIEW.sourceSha,'9f23dc13902f942c31fe7d86ba5bf7bc2e9c6363')
 assert.equal(Object.keys(FRESH_REPORT_PRODUCER_REVIEW.blobs).length,10)
 const files=freshReviewFiles(),p=freshReviewPr()
 assert.equal(selectCandidate(context(),p,other,{files}),other)
 assert.equal(selectCandidate(context(),p,other,{files:[...files].reverse()}),other)
 assert.equal(selectCandidate(context(),p,other,{files:files.map(f=>({...f,status:'added'}))}),other)
 for(const delta of [{number:818},{number:undefined},{head:{...p.head,ref:'architecture/another-fresh'}},{head:{...p.head,sha}}])rejection(()=>selectCandidate(context(),{...p,...delta},other,{files}))
 rejection(()=>selectCandidate(context(),p,sha,{files}))
})
test('FRESH review refuses every changed or missing blob, duplicate, delete, rename and generic extension',()=>{
 const original=freshReviewFiles()
 for(let i=0;i<original.length;i++){
  const incomplete=original.filter((_,j)=>i!==j)
  rejection(()=>selectCandidate(context(),{...freshReviewPr(),changed_files:incomplete.length},other,{files:incomplete}))
  for(const patch of [{sha:'d'.repeat(40)},{status:'removed'},{status:'renamed',previous_filename:original[i].filename},{status:'copied'},{previous_filename:original[i].filename},{sha:'forged'}]){
   const files=original.map((f,j)=>i===j?{...f,...patch}:f)
   rejection(()=>selectCandidate(context(),freshReviewPr(),other,{files}))
  }
  const duplicate=original.map((f,j)=>i===j?original[(i+1)%original.length]:f)
  rejection(()=>selectCandidate(context(),freshReviewPr(),other,{files:duplicate}))
 }
 for(const name of ['packages/platform-contracts/current-fresh-report/src/extra.mjs','packages/platform-contracts/other/package.json',
  'packages/platform-contracts/src/operation-context.mjs','apps/sg-runtime/package.json','apps/srm/package.json',
  'apps/identity-runtime/package.json','apps/maps-runtime/package.json','.github/workflows/another.yml',
  'scripts/governance/controlled-package-ci.mjs','.npmrc','Canon/evidence/2026-10-30-extra.md']){
  const files=[...original,producerFile(name)]
  rejection(()=>selectCandidate(context(),{...freshReviewPr(),changed_files:files.length},other,{files}))
  const replaced=[...original];replaced[0]=producerFile(name)
  rejection(()=>selectCandidate(context(),freshReviewPr(),other,{files:replaced}))
 }
})
test('FRESH review preserves current actor, main, repository, owner and route fences',()=>{
 const files=freshReviewFiles()
 for(const edit of [p=>p.user.login='other',p=>p.head.repo.full_name='other/fork',p=>p.base.ref='staging',p=>p.state='closed']){
  const p=freshReviewPr();edit(p);rejection(()=>selectCandidate(context(),p,other,{files}))
 }
 for(const delta of [{actor:'other'},{triggeringActor:'other'},{event:'pull_request_target'},{ref:'refs/heads/architecture/untrusted'}])rejection(()=>selectCandidate({...context(),...delta},freshReviewPr(),other,{files}))
 const root=routingFixture(),file=path.join(root,'Canon/registries/current-architecture-baseline-v1.json'),original=fs.readFileSync(file,'utf8')
 try{for(const pattern of ['packages/platform-contracts/**','apps/architecture-lab/**','Canon/**',WORKFLOW])for(const patch of [{currentOwner:'Other owner'},{allowedProjectKeys:['SG2']},{baselineClassification:'LEGACY'}]){
  const registry=JSON.parse(original),surface=registry.surfaces.find(s=>s.pathPatterns.includes(pattern))
  assert(surface);Object.assign(surface,patch);fs.writeFileSync(file,JSON.stringify(registry))
  rejection(()=>selectCandidate(context(),freshReviewPr(),other,{files,repositoryRoot:root}))
 }}finally{fs.rmSync(root,{recursive:true,force:true})}
})
test('FRESH review requires complete API files and repeat metadata before the existing Git/tree fence',async()=>{
 const files=freshReviewFiles(),candidate=freshReviewPr()
 const result=await resolveCandidateAdmission(context(),'817',other,apiFixture(candidate,files).request)
 assert.equal(result.sha,other);assert.deepEqual(result.admission.files,files)
 for(const after of [{...candidate,head:{...candidate.head,sha}},{...candidate,base:{...candidate.base,sha:other}},{...candidate,head:{...candidate.head,ref:'architecture/replaced'}}])await assert.rejects(resolveCandidateAdmission(context(),'817',other,apiFixture(candidate,files,after).request))
 await assert.rejects(resolveCandidateAdmission(context(),'817',other,apiFixture(candidate,files.slice(1)).request))
})
const payloadCaptureFiles = () => Object.entries(PAYLOAD_CAPTURE_PRODUCER_REVIEW.blobs).map(([filename,sha])=>({filename,sha,status:'added'}))
const payloadCapturePr = () => ({...architecturePr(10),number:827,head:{...architecturePr().head,ref:PAYLOAD_CAPTURE_PRODUCER_REVIEW.branch,sha:PAYLOAD_CAPTURE_PRODUCER_REVIEW.sourceSha}})

test('payload capture review admits only exact PR827 HEAD and ten immutable added blobs',()=>{
 const pinned=PAYLOAD_CAPTURE_PRODUCER_REVIEW,files=payloadCaptureFiles(),p=payloadCapturePr()
 assert(Object.isFrozen(pinned));assert(Object.isFrozen(pinned.blobs));assert.equal(pinned.prNumber,827)
 assert.equal(pinned.branch,'architecture/payload-capture-source-publication-20261031')
 assert.equal(pinned.sourceSha,'9d44684b968ca3a067d414f7c450b6016ecc8d19')
 assert.equal(files.length,10)
 assert.equal(files.filter(f=>f.filename.startsWith('packages/platform-contracts/payload-capture/')).length,6)
 assert.equal(files.filter(f=>f.filename.startsWith('apps/architecture-lab/')).length,2)
 assert.equal(files.filter(f=>f.filename.startsWith('Canon/evidence/')).length,2)
 assert.equal(selectCandidate(context(),p,pinned.sourceSha,{files}),pinned.sourceSha)
 assert.equal(selectCandidate(context(),p,pinned.sourceSha,{files:[...files].reverse()}),pinned.sourceSha)
 for(const patch of [{number:817},{number:828},{number:undefined},{head:{...p.head,ref:'architecture/another-capture'}},
  {head:{...p.head,sha:other}},{head:{...p.head,sha}}]){
  const changed={...p,...patch}
  rejection(()=>selectCandidate(context(),changed,changed.head.sha,{files}))
 }
 for(const expected of [undefined,sha,other,'main'])rejection(()=>selectCandidate(context(),p,expected,{files}))
})
test('payload capture review refuses each changed, absent, duplicate, modified, removed or renamed file and every extension',()=>{
 const original=payloadCaptureFiles(),p=payloadCapturePr(),head=p.head.sha
 for(let i=0;i<original.length;i++){
  const fewer=original.filter((_,j)=>i!==j)
  rejection(()=>selectCandidate(context(),{...p,changed_files:fewer.length},head,{files:fewer}))
  for(const patch of [{sha:'d'.repeat(40)},{sha:'forged'},{status:'modified'},{status:'removed'},{status:'copied'},
   {status:'renamed',previous_filename:original[i].filename},{previous_filename:original[i].filename}]){
   const files=original.map((f,j)=>i===j?{...f,...patch}:f)
   rejection(()=>selectCandidate(context(),p,head,{files}))
  }
  const files=original.map((f,j)=>i===j?original[(i+1)%original.length]:f)
  rejection(()=>selectCandidate(context(),p,head,{files}))
 }
 for(const name of ['packages/platform-contracts/payload-capture/src/extra.mjs','packages/platform-contracts/other/package.json',
  'packages/platform-contracts/src/operation-context.mjs','apps/architecture-lab/test/extra.test.mjs','apps/srm/package.json',
  'apps/sg-runtime/package.json',WORKFLOW,'scripts/governance/controlled-package-ci.mjs','.npmrc','Canon/evidence/2026-10-31-extra.md']){
  const extra={...producerFile(name),status:'added'},files=[...original,extra]
  rejection(()=>selectCandidate(context(),{...p,changed_files:files.length},head,{files}))
  const replaced=[...original];replaced[0]=extra
  rejection(()=>selectCandidate(context(),p,head,{files:replaced}))
 }
})
test('payload capture review preserves trusted owner, main, repository, routing and source classification',()=>{
 const files=payloadCaptureFiles(),head=PAYLOAD_CAPTURE_PRODUCER_REVIEW.sourceSha
 for(const edit of [p=>p.user.login='other',p=>p.head.repo.full_name='other/fork',p=>p.base.repo.full_name='other/SG-dev',
  p=>p.base.ref='staging',p=>p.base.ref='production',p=>p.state='closed']){
  const p=payloadCapturePr();edit(p);rejection(()=>selectCandidate(context(),p,head,{files}))
 }
 for(const patch of [{actor:'other'},{triggeringActor:'other'},{event:'pull_request_target'},{ref:'refs/heads/architecture/untrusted'},
  {workflowRef:`${REPOSITORY}/${WORKFLOW}@refs/heads/sg2/untrusted`}])rejection(()=>selectCandidate({...context(),...patch},payloadCapturePr(),head,{files}))
 const root=routingFixture(),file=path.join(root,'Canon/registries/current-architecture-baseline-v1.json'),original=fs.readFileSync(file,'utf8')
 try{for(const pattern of ['packages/platform-contracts/**','apps/architecture-lab/**','Canon/**'])for(const patch of [
  {currentOwner:'Other owner'},{allowedProjectKeys:['SG2']},{baselineClassification:'LEGACY'}]){
   const registry=JSON.parse(original),surface=registry.surfaces.find(s=>s.pathPatterns.includes(pattern))
   assert(surface);Object.assign(surface,patch);fs.writeFileSync(file,JSON.stringify(registry))
   rejection(()=>selectCandidate(context(),payloadCapturePr(),head,{files,repositoryRoot:root}))
 }}finally{fs.rmSync(root,{recursive:true,force:true})}
})
test('payload capture review requires complete API pages, repeat metadata and exact-head stability',async()=>{
 const files=payloadCaptureFiles(),candidate=payloadCapturePr(),head=candidate.head.sha
 const api=apiFixture(candidate,files),result=await resolveCandidateAdmission(context(),'827',head,api.request)
 assert.equal(result.sha,head);assert.equal(result.admission.kind,'ARCHITECTURE');assert.deepEqual(result.admission.files,files)
 assert.deepEqual(api.calls,[`repos/${REPOSITORY}/pulls/827`,`repos/${REPOSITORY}/pulls/827/files?per_page=100&page=1`,`repos/${REPOSITORY}/pulls/827`])
 for(const after of [{...candidate,head:{...candidate.head,sha:other}},{...candidate,base:{...candidate.base,sha:other}},
  {...candidate,changed_files:9},{...candidate,head:{...candidate.head,ref:'architecture/replaced'}}]){
  await assert.rejects(resolveCandidateAdmission(context(),'827',head,apiFixture(candidate,files,after).request))
 }
 await assert.rejects(resolveCandidateAdmission(context(),'827',head,apiFixture(candidate,files.slice(1)).request))
 await assert.rejects(resolveCandidateAdmission(context(),'827',head,async endpoint=>{if(endpoint.includes('/files?'))throw Error('unavailable');return {data:structuredClone(candidate)}}))
})

const adpReviewFiles = () => Object.entries(ADP_GOVERNANCE_REVIEW.blobs).map(([filename,sha])=>({filename,sha,status:'modified'}))
const adpReviewPr = () => ({...architecturePr(5),number:ADP_GOVERNANCE_REVIEW.prNumber,head:{...architecturePr().head,ref:ADP_GOVERNANCE_REVIEW.branch}})

test('ADP admission binds only the five approved blobs of PR756 and its exact branch',()=>{
 assert(Object.isFrozen(ADP_GOVERNANCE_REVIEW));assert(Object.isFrozen(ADP_GOVERNANCE_REVIEW.blobs))
 assert.equal(ADP_GOVERNANCE_REVIEW.prNumber,756);assert.equal(ADP_GOVERNANCE_REVIEW.sourceSha,'202bcd0b4c7e00a03a2a7eee9aeb38338363f3d0')
 assert.equal(Object.keys(ADP_GOVERNANCE_REVIEW.blobs).length,5)
 assert(!Object.keys(ADP_GOVERNANCE_REVIEW.blobs).some(n=>n.startsWith('apps/')||n.startsWith('packages/')||n.startsWith('.github/')))
 const files=adpReviewFiles(),p=adpReviewPr()
 assert.equal(selectCandidate(context(),p,other,{files}),other)
 assert.equal(selectCandidate(context(),p,other,{files:[...files].reverse()}),other)
 assert.equal(selectCandidate(context(),p,other,{files:files.map(f=>({...f,status:'added'}))}),other)
 for(const delta of [{number:757},{number:undefined},{head:{...p.head,ref:'architecture/another-review'}},{head:{...p.head,sha}}])rejection(()=>selectCandidate(context(),{...p,...delta},other,{files}))
 rejection(()=>selectCandidate(context(),p,sha,{files}))
})

test('ADP review refuses changed blobs, missing/extra/duplicate files, deletion and rename',()=>{
 const original=adpReviewFiles()
 for(let i=0;i<original.length;i++){
  const incomplete=original.filter((_,j)=>i!==j);rejection(()=>selectCandidate(context(),{...adpReviewPr(),changed_files:incomplete.length},other,{files:incomplete}))
  for(const patch of [{sha:'d'.repeat(40)},{status:'removed'},{status:'renamed',previous_filename:original[i].filename},{status:'copied'},{previous_filename:original[i].filename},{sha:'forged'}]){
   const files=original.map((f,j)=>i===j?{...f,...patch}:f);rejection(()=>selectCandidate(context(),adpReviewPr(),other,{files}))
  }
  const files=original.map((f,j)=>i===j?original[(i+1)%original.length]:f);rejection(()=>selectCandidate(context(),adpReviewPr(),other,{files}))
 }
 for(const name of ['apps/sg-runtime/package.json','packages/srm-adp-ui/src/index.ts','packages/platform-contracts/src/operation-context.mjs',WORKFLOW,'scripts/governance/controlled-package-ci.mjs','.npmrc','Canon/evidence/2026-10-27-extra.md']){
  const files=[...original,producerFile(name)];rejection(()=>selectCandidate(context(),{...adpReviewPr(),changed_files:files.length},other,{files}))
  const replaced=[...original];replaced[0]=producerFile(name);rejection(()=>selectCandidate(context(),adpReviewPr(),other,{files:replaced}))
 }
})

test('ADP review preserves trusted actor/repository/main and current owner routing fences',()=>{
 const files=adpReviewFiles()
 for(const edit of [p=>p.user.login='other',p=>p.head.repo.full_name='other/fork',p=>p.base.ref='staging',p=>p.state='closed']){const p=adpReviewPr();edit(p);rejection(()=>selectCandidate(context(),p,other,{files}))}
 rejection(()=>selectCandidate({...context(),triggeringActor:'other'},adpReviewPr(),other,{files}))
 rejection(()=>selectCandidate({...context(),ref:'refs/heads/architecture/untrusted'},adpReviewPr(),other,{files}))
 const root=routingFixture(),file=path.join(root,'Canon/registries/current-architecture-baseline-v1.json'),original=fs.readFileSync(file,'utf8')
 try{for(const patch of [{currentOwner:'Other owner'},{allowedProjectKeys:['SG2']},{baselineClassification:'LEGACY'}]){const registry=JSON.parse(original),surface=registry.surfaces.find(s=>s.pathPatterns.includes('Canon/**'));Object.assign(surface,patch);fs.writeFileSync(file,JSON.stringify(registry));rejection(()=>selectCandidate(context(),adpReviewPr(),other,{files,repositoryRoot:root}))}}finally{fs.rmSync(root,{recursive:true,force:true})}
})

test('ADP review uses complete API pagination and metadata race fencing before fixed Git checks',async()=>{
 const files=adpReviewFiles(),candidate=adpReviewPr(),result=await resolveCandidateAdmission(context(),'756',other,apiFixture(candidate,files).request)
 assert.equal(result.sha,other);assert.deepEqual(result.admission.files,files)
 for(const after of [{...candidate,head:{...candidate.head,sha}},{...candidate,base:{...candidate.base,sha:other}},{...candidate,head:{...candidate.head,ref:'architecture/replaced'}}])await assert.rejects(resolveCandidateAdmission(context(),'756',other,apiFixture(candidate,files,after).request))
 await assert.rejects(resolveCandidateAdmission(context(),'756',other,apiFixture(candidate,files.slice(1)).request))
})

const limitsG1ReviewFiles = () => Object.entries(LIMITS_G1_GOVERNANCE_REVIEW.blobs).map(([filename,sha])=>({filename,sha,status:'modified'}))
const limitsG1ReviewPr = () => ({...architecturePr(8),number:LIMITS_G1_GOVERNANCE_REVIEW.prNumber,head:{...architecturePr().head,ref:LIMITS_G1_GOVERNANCE_REVIEW.branch}})

test('Limits G1 admission binds only the eight frozen blobs of PR814 and its exact branch',()=>{
 assert(Object.isFrozen(LIMITS_G1_GOVERNANCE_REVIEW));assert(Object.isFrozen(LIMITS_G1_GOVERNANCE_REVIEW.blobs))
 assert.equal(LIMITS_G1_GOVERNANCE_REVIEW.prNumber,814);assert.equal(LIMITS_G1_GOVERNANCE_REVIEW.sourceSha,'b6f1772ecc23b9efcbac6cb4e7265cfbea375c42')
 assert.equal(Object.keys(LIMITS_G1_GOVERNANCE_REVIEW.blobs).length,8)
 assert(!Object.keys(LIMITS_G1_GOVERNANCE_REVIEW.blobs).some(n=>n.startsWith('apps/')||n.startsWith('packages/')||n.startsWith('.github/')))
 const files=limitsG1ReviewFiles(),p=limitsG1ReviewPr()
 assert.equal(selectCandidate(context(),p,other,{files}),other)
 assert.equal(selectCandidate(context(),p,other,{files:[...files].reverse()}),other)
 assert.equal(selectCandidate(context(),p,other,{files:files.map(f=>({...f,status:'added'}))}),other)
 for(const delta of [{number:815},{number:undefined},{head:{...p.head,ref:'architecture/another-review'}},{head:{...p.head,sha}}])rejection(()=>selectCandidate(context(),{...p,...delta},other,{files}))
 rejection(()=>selectCandidate(context(),p,sha,{files}))
})

test('Limits G1 review refuses changed blobs, missing/extra/duplicate files, deletion and rename',()=>{
 const original=limitsG1ReviewFiles()
 for(let i=0;i<original.length;i++){
  const incomplete=original.filter((_,j)=>i!==j);rejection(()=>selectCandidate(context(),{...limitsG1ReviewPr(),changed_files:incomplete.length},other,{files:incomplete}))
  for(const patch of [{sha:'d'.repeat(40)},{status:'removed'},{status:'renamed',previous_filename:original[i].filename},{status:'copied'},{previous_filename:original[i].filename},{sha:'forged'}]){
   const files=original.map((f,j)=>i===j?{...f,...patch}:f);rejection(()=>selectCandidate(context(),limitsG1ReviewPr(),other,{files}))
  }
  const files=original.map((f,j)=>i===j?original[(i+1)%original.length]:f);rejection(()=>selectCandidate(context(),limitsG1ReviewPr(),other,{files}))
 }
 for(const name of ['apps/sg-runtime/package.json','apps/package-limits/src/server.ts','packages/platform-contracts/src/operation-context.mjs',WORKFLOW,'scripts/governance/controlled-package-ci.mjs','.npmrc','Canon/evidence/2026-10-27-extra.md']){
  const files=[...original,producerFile(name)];rejection(()=>selectCandidate(context(),{...limitsG1ReviewPr(),changed_files:files.length},other,{files}))
  const replaced=[...original];replaced[0]=producerFile(name);rejection(()=>selectCandidate(context(),limitsG1ReviewPr(),other,{files:replaced}))
 }
})

test('Limits G1 review preserves trusted actor/repository/main and current owner routing fences',()=>{
 const files=limitsG1ReviewFiles()
 for(const edit of [p=>p.user.login='other',p=>p.head.repo.full_name='other/fork',p=>p.base.ref='staging',p=>p.state='closed']){const p=limitsG1ReviewPr();edit(p);rejection(()=>selectCandidate(context(),p,other,{files}))}
 rejection(()=>selectCandidate({...context(),triggeringActor:'other'},limitsG1ReviewPr(),other,{files}))
 rejection(()=>selectCandidate({...context(),ref:'refs/heads/architecture/untrusted'},limitsG1ReviewPr(),other,{files}))
 const root=routingFixture(),file=path.join(root,'Canon/registries/current-architecture-baseline-v1.json'),original=fs.readFileSync(file,'utf8')
 try{for(const patch of [{currentOwner:'Other owner'},{allowedProjectKeys:['SG2']},{baselineClassification:'LEGACY'}]){const registry=JSON.parse(original),surface=registry.surfaces.find(s=>s.pathPatterns.includes('Canon/**'));Object.assign(surface,patch);fs.writeFileSync(file,JSON.stringify(registry));rejection(()=>selectCandidate(context(),limitsG1ReviewPr(),other,{files,repositoryRoot:root}))}}finally{fs.rmSync(root,{recursive:true,force:true})}
})

test('Limits G1 review uses complete API pagination and metadata race fencing before fixed Git checks',async()=>{
 const files=limitsG1ReviewFiles(),candidate=limitsG1ReviewPr(),result=await resolveCandidateAdmission(context(),'814',other,apiFixture(candidate,files).request)
 assert.equal(result.sha,other);assert.deepEqual(result.admission.files,files)
 for(const after of [{...candidate,head:{...candidate.head,sha}},{...candidate,base:{...candidate.base,sha:other}},{...candidate,head:{...candidate.head,ref:'architecture/replaced'}}])await assert.rejects(resolveCandidateAdmission(context(),'814',other,apiFixture(candidate,files,after).request))
 await assert.rejects(resolveCandidateAdmission(context(),'814',other,apiFixture(candidate,files.slice(1)).request))
})

test('KRS governance admission is one immutable complete fifteen-file review bundle without a dummy producer', () => {
  assert(Object.isFrozen(KRS_GOVERNANCE_REVIEW_FILES))
  assert.equal(KRS_GOVERNANCE_REVIEW_FILES.length, 15)
  assert.equal(new Set(KRS_GOVERNANCE_REVIEW_FILES).size, 15)
  assert(!KRS_GOVERNANCE_REVIEW_FILES.some(p => p.startsWith('apps/') || p.startsWith('packages/')))
  const files = krsReviewFiles(), p = architecturePr(files.length)
  assert.equal(selectCandidate(context(), p, other, {files}), other)
  assert.equal(selectCandidate(context(), p, other, {files: [...files].reverse()}), other)
  assert.equal(selectCandidate(context(), p, other, {files: files.map(f => ({...f, status: 'added'}))}), other)
  for (let i = 0; i < files.length; i++) {
    const incomplete = files.filter((_, at) => at !== i)
    rejection(() => selectCandidate(context(), architecturePr(incomplete.length), other, {files: incomplete}))
    for (const patch of [{status:'removed'}, {status:'renamed', previous_filename:'Canon/other.md'}, {status:'copied'}, {previous_filename:files[i].filename}, {sha:'forged'}]) {
      const changed = files.map((f, at) => at === i ? {...f,...patch} : f)
      rejection(() => selectCandidate(context(), p, other, {files: changed}))
    }
    const duplicates = files.map((f, at) => at === i ? files[(i + 1) % files.length] : f)
    rejection(() => selectCandidate(context(), p, other, {files: duplicates}))
  }
})

test('KRS class cannot mix a producer, another review, runtime, workflow, secret policy or extra governance path', () => {
  for (const name of ['packages/platform-contracts/src/operation-context.mjs', 'apps/krs-registry-runtime/index.mjs',
    'apps/srm/src/server/mgbi-financial.ts', 'apps/maps-runtime/package.json', '.github/workflows/krs-registry-ci.yml',
    WORKFLOW, 'scripts/governance/controlled-package-ci.mjs', 'Canon/registries/profitia-projects-v1.json',
    'Canon/registries/architecture-environment-topology-v1.json', 'Canon/evidence/2026-10-23-krs-extra.md',
    'Canon/evidence/2026-10-22-identity-runtime-lifecycle-b2-e.md', 'AGENTS.md', '.npmrc']) {
    const files = [...krsReviewFiles(),producerFile(name)]
    rejection(() => selectCandidate(context(), architecturePr(files.length), other, {files}))
    const replaced = krsReviewFiles(); replaced[0] = producerFile(name)
    rejection(() => selectCandidate(context(), architecturePr(replaced.length), other, {files:replaced}))
  }
})

test('KRS review preserves trusted actor, repository, main, head and current authority routing checks', () => {
  const files = krsReviewFiles()
  for (const edit of [p=>p.user.login='other', p=>p.head.repo.full_name='other/fork', p=>p.base.ref='staging', p=>p.head.sha=sha, p=>p.state='closed']) {
    const p = architecturePr(files.length);edit(p);rejection(()=>selectCandidate(context(),p,other,{files}))
  }
  rejection(()=>selectCandidate({...context(),triggeringActor:'other'},architecturePr(files.length),other,{files}))
  const root = routingFixture(), file = path.join(root,'Canon/registries/current-architecture-baseline-v1.json'), original = fs.readFileSync(file,'utf8')
  try {
    assertArchitectureFiles(architecturePr(files.length),files,root)
    for (const patch of [{currentOwner:'Other owner'}, {allowedProjectKeys:['SG2']}, {baselineClassification:'LEGACY'}]) {
      const registry = JSON.parse(original), surface = registry.surfaces.find(s=>s.pathPatterns.includes('Canon/**'))
      assert(surface);Object.assign(surface,patch);fs.writeFileSync(file,JSON.stringify(registry))
      rejection(()=>assertArchitectureFiles(architecturePr(files.length),files,root))
    }
  } finally {fs.rmSync(root,{recursive:true,force:true})}
})

test('KRS complete API list and metadata race fence precede the unchanged exact Git checkout checks', async () => {
  const files=krsReviewFiles(), candidate=architecturePr(files.length), api=apiFixture(candidate,files)
  const result=await resolveCandidateAdmission(context(),'603',other,api.request)
  assert.equal(result.sha,other);assert.deepEqual(result.admission.files,files)
  const after={...candidate,head:{...candidate.head,sha}}
  await assert.rejects(resolveCandidateAdmission(context(),'603',other,apiFixture(candidate,files,after).request))
  await assert.rejects(resolveCandidateAdmission(context(),'603',other,apiFixture(candidate,files.slice(1)).request))
})

test('KRS full review uses actual Git diff/blob/regular-file validation, rejecting hidden source and symlinks', () => {
  const root=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'krs-review-checkout-')))
  const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',env:{...process.env,GIT_AUTHOR_NAME:'Synthetic CI',GIT_AUTHOR_EMAIL:'ci@example.invalid',GIT_COMMITTER_NAME:'Synthetic CI',GIT_COMMITTER_EMAIL:'ci@example.invalid'}}).trim()
  try {
    fs.writeFileSync(path.join(root,'baseline.txt'),'synthetic baseline');git('init','-q');git('add','.');git('commit','-qm','baseline');const baseSha=git('rev-parse','HEAD')
    for(const p of KRS_GOVERNANCE_REVIEW_FILES){fs.mkdirSync(path.dirname(path.join(root,p)),{recursive:true});fs.writeFileSync(path.join(root,p),'synthetic bytes; never executed\n')}
    git('add','.');git('commit','-qm','complete KRS review');const candidateSha=git('rev-parse','HEAD')
    const files=KRS_GOVERNANCE_REVIEW_FILES.map(filename=>({filename,status:'added',sha:git('rev-parse',`${candidateSha}:${filename}`)})),admission={kind:'ARCHITECTURE',baseSha,files}
    assertArchitectureCheckout(root,candidateSha,admission)
    const target=path.join(root,files[0].filename);fs.appendFileSync(target,'tampered')
    rejection(()=>assertArchitectureCheckout(root,candidateSha,admission));git('checkout','--',files[0].filename)
    fs.unlinkSync(target);fs.symlinkSync('/synthetic-outside-never-read',target)
    rejection(()=>assertArchitectureCheckout(root,candidateSha,admission));git('checkout','--',files[0].filename)
    fs.mkdirSync(path.join(root,'apps/srm'),{recursive:true});fs.writeFileSync(path.join(root,'apps/srm/hidden.mjs'),'hidden mutation');git('add','.');git('commit','-qm','hidden consumer mutation')
    assert.throws(()=>assertArchitectureCheckout(root,git('rev-parse','HEAD'),admission),/ARCHITECTURE_DIFF_MISMATCH/)
  } finally {fs.rmSync(root,{recursive:true,force:true})}
})

test('Architecture admission requires complete source files, exact SHA and actual trusted ownership', () => {
  assert.equal(selectCandidate(context(), architecturePr(), other, {files: architectureFiles()}), other)
  for (const files of [undefined, [], architectureFiles().slice(0, 1), [...architectureFiles(), producerFile()]]) rejection(() => selectCandidate(context(), architecturePr(), other, {files}))
  for (const expected of [undefined, sha, 'main']) rejection(() => selectCandidate(context(), architecturePr(), expected, {files: architectureFiles()}))
  const {proof, run} = fixture()
  assertProof(proof, run, selectCandidate(context(), architecturePr(), other, {files: architectureFiles()}), 34)
  rejection(() => assertProof(proof, run, sha, 34))
  // SG2 retains its original separate semantics; it requires no Architecture file list.
  assert.equal(selectCandidate(context(), pr(), other), other)
})

test('Architecture prefix never relaxes internal repository, owner, main or execution trust', () => {
  for (const edit of [p => p.head.repo.full_name = 'attacker/fork', p => p.base.repo.full_name = 'attacker/SG-dev', p => p.user.login = 'attacker', p => p.base.ref = 'staging', p => p.state = 'closed', p => p.head.ref = 'feature/work', p => p.head.sha = sha]) {
    const candidate = architecturePr(); edit(candidate)
    rejection(() => selectCandidate(context(), candidate, other, {files: architectureFiles()}))
  }
  for (const delta of [{ref: 'refs/heads/architecture/profile'}, {event: 'pull_request_target'}, {actor: 'attacker'}, {workflowRef: `${REPOSITORY}/${WORKFLOW}@refs/heads/untrusted`}]) rejection(() => selectCandidate({...context(), ...delta}, architecturePr(), other, {files: architectureFiles()}))
})

for (const name of ['apps/sg-runtime/package.json', 'apps/srm/page.tsx', 'apps/identity-runtime/index.mjs', 'packages/srm-xray/package.json',
  'scripts/governance/controlled-package-ci.mjs', WORKFLOW, '.github/workflows/identity-runtime-ci.yml', 'AGENTS.md',
  'Canon/registries/current-architecture-baseline-v1.json', 'Canon/registries/architecture-environment-topology-v1.json',
  'packages/platform-contracts/.npmrc', 'packages/platform-contracts/.env', 'packages/platform-contracts/scripts/install.mjs',
  'packages/platform-contracts/src/../../srm-xray/escape.mjs', 'packages/platform-contracts/src//escape.mjs', 'packages/platform-contracts/src/%2e%2e/escape.mjs',
  'packages/platform-contracts/src/escape.mjs\n', 'packages/platform-contracts-unrelated/src/escape.mjs', 'Canon/evidence/undated.md']) {
  test('Architecture rejects protected or non-producer path ' + JSON.stringify(name), () => rejection(() => selectCandidate(context(), architecturePr(), other, {files: [producerFile(), producerFile(name)]})))
}

test('Architecture rejects renames, forged/incomplete metadata, duplicate paths and evidence-only PRs', () => {
  for (const delta of [{status: 'renamed', previous_filename: 'apps/sg-runtime/escape.mjs'}, {previous_filename: 'apps/srm/escape.mjs'}, {status: 'copied'}, {sha: 'unverified'}]) rejection(() => selectCandidate(context(), architecturePr(), other, {files: [producerFile(), {...producerFile('packages/platform-contracts/src/other.mjs'), ...delta}]}))
  rejection(() => selectCandidate(context(), architecturePr(), other, {files: [producerFile(), producerFile()]}))
  rejection(() => selectCandidate(context(), architecturePr(1), other, {files: [architectureFiles()[1]]}))
  for (const count of [undefined, 0, 301, '2']) rejection(() => selectCandidate(context(), {...architecturePr(), changed_files: count}, other, {files: architectureFiles()}))
})

function routingFixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'architecture-routing-authority-'))
  fs.mkdirSync(path.join(root, 'Canon/registries'), {recursive: true})
  for (const name of ['profitia-projects-v1.json', 'current-architecture-baseline-v1.json']) fs.copyFileSync(path.join(authorityRoot, 'Canon/registries', name), path.join(root, 'Canon/registries', name))
  return root
}

test('trusted ownership/project boundary drift fails closed; candidate declarations cannot substitute routing', () => {
  const root = routingFixture(), file = path.join(root, 'Canon/registries/current-architecture-baseline-v1.json'), original = fs.readFileSync(file, 'utf8')
  try {
    assertArchitectureFiles(architecturePr(), architectureFiles(), root)
    for (const patch of [{currentOwner: 'SG2 Runtime'}, {allowedProjectKeys: ['SG2']}, {baselineClassification: 'TRANSITIONAL'}]) {
      const registry = JSON.parse(original), surface = registry.surfaces.find(s => s.pathPatterns.includes('packages/platform-contracts/**'))
      Object.assign(surface, patch); fs.writeFileSync(file, JSON.stringify(registry))
      rejection(() => assertArchitectureFiles(architecturePr(), architectureFiles(), root))
    }
  } finally {fs.rmSync(root, {recursive: true, force: true})}
})

function apiFixture(candidate, files, after = candidate) {
  const calls = []
  return {calls, request: async endpoint => {
    calls.push(endpoint)
    const m = /\/files\?per_page=100&page=([1-4])$/.exec(endpoint)
    return {data: m ? files.slice((Number(m[1]) - 1) * 100, Number(m[1]) * 100) : structuredClone(calls.length === 1 ? candidate : after)}
  }}
}

test('trusted GitHub admission paginates actual files and fences exact PR metadata', async () => {
  const files = Array.from({length: 107}, (_, i) => producerFile(`packages/platform-contracts/src/contract-${i}.mjs`)), candidate = architecturePr(files.length), api = apiFixture(candidate, files)
  const result = await resolveCandidateAdmission(context(), '591', other, api.request)
  assert.equal(result.sha, other); assert.equal(result.admission.kind, 'ARCHITECTURE'); assert.equal(result.admission.files.length, 107)
  assert.deepEqual(api.calls, [`repos/${REPOSITORY}/pulls/591`, `repos/${REPOSITORY}/pulls/591/files?per_page=100&page=1`, `repos/${REPOSITORY}/pulls/591/files?per_page=100&page=2`, `repos/${REPOSITORY}/pulls/591`])
  for (const after of [{...candidate, head: {...candidate.head, sha}}, {...candidate, base: {...candidate.base, sha: other}}, {...candidate, changed_files: 106}, {...candidate, state: 'closed'}]) {
    const changed = apiFixture(candidate, files, after)
    await assert.rejects(resolveCandidateAdmission(context(), '591', other, changed.request))
  }
  const truncated = apiFixture(candidate, files.slice(0, 100)); await assert.rejects(resolveCandidateAdmission(context(), '591', other, truncated.request))
  const missing = apiFixture(candidate, []); await assert.rejects(resolveCandidateAdmission(context(), '591', other, missing.request))
  const duplicate = apiFixture(candidate, [...files.slice(0, 106), files[0]]); await assert.rejects(resolveCandidateAdmission(context(), '591', other, duplicate.request))
  const broad = apiFixture(architecturePr(301), files); await assert.rejects(resolveCandidateAdmission(context(), '591', other, broad.request)); assert.equal(broad.calls.length, 1)
})

test('unavailable file API is a failure; SG2 and exact-main keep their original no-list path', async () => {
  const unavailable = async endpoint => {if (endpoint.includes('/files?')) throw new Error('unavailable'); return {data: architecturePr()}}
  await assert.rejects(resolveCandidateAdmission(context(), '591', other, unavailable))
  for (const ref of ['sg2/integration', 'srm/supplier-locations']) {
    const candidate = pr(); candidate.head.ref = ref
    const consumer = apiFixture(candidate, [])
    assert.deepEqual(await resolveCandidateAdmission(context(), '591', other, consumer.request), {sha: other})
    assert.equal(consumer.calls.length, 1, 'consumer candidates retain the accepted no-producer-list path')
  }
  assert.deepEqual(await resolveCandidateAdmission(context(), '', sha, () => {throw new Error('must not request')}), {sha})
})

function checkoutFixture(edit = () => {}) {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'architecture-checkout-')))
  const git = (...args) => execFileSync('git', args, {cwd: root, encoding: 'utf8', env: {...process.env, GIT_AUTHOR_NAME: 'Synthetic CI', GIT_AUTHOR_EMAIL: 'ci@example.invalid', GIT_COMMITTER_NAME: 'Synthetic CI', GIT_COMMITTER_EMAIL: 'ci@example.invalid'}}).trim()
  const filename = 'packages/platform-contracts/src/profile.mjs'
  fs.mkdirSync(path.dirname(path.join(root, filename)), {recursive: true}); fs.writeFileSync(path.join(root, filename), 'original synthetic source\n')
  git('init', '-q'); git('add', '.'); git('commit', '-qm', 'synthetic baseline'); const baseSha = git('rev-parse', 'HEAD')
  fs.writeFileSync(path.join(root, filename), 'changed synthetic source\n'); edit(root, filename)
  git('add', '.'); git('commit', '-qm', 'synthetic candidate'); const candidateSha = git('rev-parse', 'HEAD'), blob = git('rev-parse', `${candidateSha}:${filename}`)
  return {root, filename, candidateSha, admission: {kind: 'ARCHITECTURE', baseSha, files: [{filename, sha: blob, status: 'modified'}]}, close: () => fs.rmSync(root, {recursive: true, force: true})}
}

test('pinned real Git checkout binds complete diff, actual blob and regular-file contents before credentials', () => {
  const f = checkoutFixture()
  try {
    assertArchitectureCheckout(f.root, f.candidateSha, f.admission)
    const {proof, run} = fixture(); proof.candidateSha = f.candidateSha; assertProof(proof, run, f.candidateSha, 34)
    rejection(() => assertArchitectureCheckout(f.root, f.candidateSha, {...f.admission, files: [{...f.admission.files[0], sha: 'd'.repeat(40)}]}))
    fs.appendFileSync(path.join(f.root, f.filename), 'uncommitted replacement')
    rejection(() => assertArchitectureCheckout(f.root, f.candidateSha, f.admission))
  } finally {f.close()}
})

test('pinned Git diff rejects a hidden consumer mutation omitted from the API list', () => {
  const f = checkoutFixture(root => {fs.mkdirSync(path.join(root, 'apps/sg-runtime'), {recursive: true}); fs.writeFileSync(path.join(root, 'apps/sg-runtime/protected.mjs'), 'synthetic')})
  try {assert.throws(() => assertArchitectureCheckout(f.root, f.candidateSha, f.admission), /ARCHITECTURE_DIFF_MISMATCH/)} finally {f.close()}
})

test('Architecture Git checkout rejects symlink source even when API blob SHA matches', () => {
  const f = checkoutFixture((root, filename) => {fs.unlinkSync(path.join(root, filename)); fs.symlinkSync('/synthetic-outside-not-read', path.join(root, filename))})
  try {assert.throws(() => assertArchitectureCheckout(f.root, f.candidateSha, f.admission), /ARCHITECTURE_CHECKOUT_REJECTED/)} finally {f.close()}
})

test('all new trusted routing inputs invalidate the policy fingerprint; no candidate source is executed to hash them', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'architecture-policy-fingerprint-'))
  try {
    for (const name of CONTROL_POLICY_FILES) {fs.mkdirSync(path.dirname(path.join(root, name)), {recursive: true}); fs.copyFileSync(path.join(authorityRoot, name), path.join(root, name))}
    const before = controlPolicyDigest(root)
    for (const name of CONTROL_POLICY_FILES) {const file = path.join(root, name), original = fs.readFileSync(file); fs.appendFileSync(file, '\n'); assert.notEqual(controlPolicyDigest(root), before, name); fs.writeFileSync(file, original)}
  } finally {fs.rmSync(root, {recursive: true, force: true})}
})

test('workflow keeps main-only pinned controller, credential-free execution/proof and job-scoped read-only package credentials', () => {
  const source = fs.readFileSync(path.join(authorityRoot, WORKFLOW), 'utf8'), privileged = source.slice(source.indexOf('  controlled-sg2:'), source.indexOf('  environment-policy-probe:'))
  assert.match(privileged, /if: github\.ref == 'refs\/heads\/main'/)
  assert.match(privileged, /environment: architecture-development/)
  assert.equal((privileged.match(/secrets\.SG2_PACKAGES_READ_TOKEN/g) ?? []).length, 0)
  assert.match(privileged,/packages: read/)
  assert.equal((privileged.match(/NPM_TOKEN: \$\{\{ github\.token \}\}/g)??[]).length,2)
  assert.match(privileged,/controlled-package-ci\.mjs credential-preflight/)
  assert.match(privileged,/controlled-package-ci\.mjs assert-credential-free/)
  const execute = privileged.slice(privileged.indexOf('      - name: Run lifecycle'), privileged.indexOf('      - name: Record sanitized'))
  for (const key of ['NPM_TOKEN', 'NODE_AUTH_TOKEN', 'GH_TOKEN', 'GITHUB_TOKEN']) assert(execute.includes(`${key}: ''`))
  assert(!execute.includes('secrets.')); assert.match(privileged, /run: node control\/scripts\/governance\/controlled-package-ci.mjs proof/)
  assert(!privileged.includes('continue-on-error')); assert(!privileged.includes('pull_request_target'))
})

test('missing proof is rejected and proof command refuses a credential before reading candidate state', () => {
  const {run} = fixture()
  rejection(() => assertProof(undefined, run, other, 34))
  rejection(() => assertProof({}, run, other, 34))
  const result = spawnSync(process.execPath, [path.join(authorityRoot, 'scripts/governance/controlled-package-ci.mjs'), 'proof'], {encoding: 'utf8', env: {...process.env, NPM_TOKEN: 'synthetic-canary-no-authority', NODE_AUTH_TOKEN: '', GH_TOKEN: ''}})
  assert.notEqual(result.status, 0)
  assert.match(result.stderr, /CREDENTIAL_PRESENT_IN_EXECUTION_PHASE/)
})

function readonlyMissCandidate() {
  const review=READONLY_MISS_REPORT_PRODUCER_REVIEW,p=pr()
  p.number=review.prNumber;p.head.ref=review.branch;p.head.sha=review.sourceSha;p.base.sha=sha
  const files=Object.entries(review.blobs).map(([filename,blob])=>({filename,status:'added',sha:blob}))
  p.changed_files=files.length
  return {p,files}
}
test('read-only MISS review is frozen and admits only the exact nine additive producer blobs',()=>{
  const review=READONLY_MISS_REPORT_PRODUCER_REVIEW,{p,files}=readonlyMissCandidate()
  assert(Object.isFrozen(review));assert(Object.isFrozen(review.blobs));assert.equal(files.length,9)
  assert.equal(review.prNumber,831);assert.equal(review.sourceSha,'b2b52c6a61ab3c3882f60ab5033670046715a5bc')
  assert.equal(review.branch,'architecture/current-fresh-miss-20261031')
  assert(files.every(f=>f.status==='added' && (f.filename.startsWith('packages/platform-contracts/readonly-miss-report/')
    || f.filename==='apps/architecture-lab/test/readonly-miss-report.test.mjs')))
  assert(!files.some(f=>f.filename.includes('/current-fresh-report/')))
  assertArchitectureFiles(p,files)
  assert.equal(selectCandidate(context(),p,review.sourceSha,{files}),review.sourceSha)
})
test('read-only MISS review refuses another PR, source SHA or internal branch even with matching caller metadata',()=>{
  for(const mutate of [p=>p.number++,p=>p.head.ref='architecture/another-candidate',p=>p.head.sha=other]){
    const {p,files}=readonlyMissCandidate();mutate(p)
    rejection(()=>selectCandidate(context(),p,p.head.sha,{files}))
  }
})
test('read-only MISS review preserves trusted main, owner, repository and target fences',()=>{
  for(const mutate of [p=>p.user.login='attacker',p=>p.head.repo.full_name='profitia/fork',p=>p.base.repo.full_name='other/SG-dev',p=>p.base.ref='staging',p=>p.state='closed']){
    const {p,files}=readonlyMissCandidate();mutate(p)
    rejection(()=>selectCandidate(context(),p,p.head.sha,{files}))
  }
  for(const change of [{ref:'refs/pull/831/merge'},{event:'pull_request_target'},{triggeringActor:'attacker'},{workflowRef:REPOSITORY+'/'+WORKFLOW+'@refs/heads/untrusted'}]){
    const {p,files}=readonlyMissCandidate()
    rejection(()=>selectCandidate({...context(),...change},p,p.head.sha,{files}))
  }
})
test('read-only MISS review rejects omitted, extra, duplicate, modified, renamed and substituted blobs',()=>{
  for(const mutate of [files=>files.pop(),files=>files.push({filename:'packages/platform-contracts/src/extra.mjs',status:'added',sha}),
    files=>files[0]={...files[1]},files=>files[0].status='modified',files=>files[0].previous_filename='other.mjs',files=>files[0].sha=other]){
    const {p,files}=readonlyMissCandidate();mutate(files);p.changed_files=files.length
    rejection(()=>selectCandidate(context(),p,p.head.sha,{files}))
  }
})
test('read-only MISS admission cannot include old FRESH, SDK, product, workflow or registry mutations',()=>{
  for(const filename of ['packages/platform-contracts/current-fresh-report/package.json','packages/platform-contracts/src/operation-context.mjs',
    'apps/srm/operation-integration.json','apps/sg-runtime/package.json',WORKFLOW,'Canon/registries/profitia-projects-v1.json']){
    const {p,files}=readonlyMissCandidate();files[0]={filename,status:'modified',sha}
    rejection(()=>selectCandidate(context(),p,p.head.sha,{files}))
  }
})
test('read-only MISS API resolution binds the complete exact file list and rechecks candidate metadata',async()=>{
  const {p,files}=readonlyMissCandidate(),calls=[]
  const request=async endpoint=>{calls.push(endpoint);return {data:structuredClone(endpoint.includes('/files?')?files:p)}}
  const resolved=await resolveCandidateAdmission(context(),'831',p.head.sha,request)
  assert.equal(resolved.sha,p.head.sha);assert.deepEqual(resolved.admission.files,files);assert.equal(calls.length,3)
  let reads=0
  const changing=async endpoint=>{
    if(endpoint.includes('/files?'))return {data:structuredClone(files)}
    const value=structuredClone(p);if(++reads===2)value.base.sha=other
    return {data:value}
  }
  await assert.rejects(resolveCandidateAdmission(context(),'831',p.head.sha,changing),/CANDIDATE_CHANGED_DURING_RESOLUTION/)
})

function freshTeardownCandidate() {
 const review=FRESH_FIXTURE_TEARDOWN_REVIEW,p=pr()
 p.number=review.prNumber;p.head.ref=review.branch;p.head.sha=review.sourceSha;p.base.sha=sha
 const files=Object.entries(review.blobs).map(([filename,blob])=>({filename,status:'modified',sha:blob}))
 p.changed_files=files.length;return {p,files}
}
test('FRESH fixture teardown admits only the exact three modified test/support blobs',()=>{
 const review=FRESH_FIXTURE_TEARDOWN_REVIEW,{p,files}=freshTeardownCandidate()
 assert(Object.isFrozen(review));assert(Object.isFrozen(review.blobs));assert.equal(files.length,3)
 assert.equal(review.prNumber,843);assert.equal(review.sourceSha,'a709995993176d79ab8bdf7874f6c14e1ee0028d')
 assert.deepEqual(files.map(f=>f.filename).sort(),[
  'apps/architecture-lab/src/operation-postgres-fixture.mjs',
  'packages/platform-contracts/current-fresh-report/test/current-fresh-report-postgres.test.mjs',
  'packages/platform-contracts/readonly-miss-report/test/readonly-miss-report-postgres.test.mjs'])
 assertArchitectureFiles(p,files);assert.equal(selectCandidate(context(),p,p.head.sha,{files}),p.head.sha)
})
test('FRESH fixture teardown refuses another PR, branch or source SHA',()=>{
 for(const mutate of[p=>p.number++,p=>p.head.ref='architecture/another-fixture',p=>p.head.sha=other]){
  const {p,files}=freshTeardownCandidate();mutate(p);rejection(()=>selectCandidate(context(),p,p.head.sha,{files}))
 }
})
test('FRESH fixture teardown retains main workflow, owner, repository and target fences',()=>{
 for(const mutate of[p=>p.user.login='attacker',p=>p.head.repo.full_name='profitia/fork',p=>p.base.repo.full_name='other/SG-dev',p=>p.base.ref='staging',p=>p.state='closed']){
  const {p,files}=freshTeardownCandidate();mutate(p);rejection(()=>selectCandidate(context(),p,p.head.sha,{files}))
 }
 for(const change of[{ref:'refs/pull/843/merge'},{event:'pull_request_target'},{triggeringActor:'attacker'}]){
  const {p,files}=freshTeardownCandidate();rejection(()=>selectCandidate({...context(),...change},p,p.head.sha,{files}))
 }
})
test('FRESH fixture teardown rejects omissions, additions, duplicates, renamed or substituted blobs and statuses',()=>{
 for(const mutate of[files=>files.pop(),files=>files.push({filename:'packages/platform-contracts/src/extra.mjs',status:'modified',sha}),
  files=>files[0]={...files[1]},files=>files[0].status='added',files=>files[0].status='removed',
  files=>files[0].previous_filename='other.mjs',files=>files[0].sha=other]){
  const {p,files}=freshTeardownCandidate();mutate(files);p.changed_files=files.length
  rejection(()=>selectCandidate(context(),p,p.head.sha,{files}))
 }
})
test('FRESH fixture teardown cannot admit a runtime, schema, app, workflow, package policy or registry substitution',()=>{
 for(const filename of['packages/platform-contracts/current-fresh-report/src/current-fresh-report.mjs',
  'packages/platform-contracts/src/operation-context.mjs','packages/platform-contracts/migrations/access/007-delegated-jobs.sql',
  'apps/srm/operation-integration.json','apps/sg-runtime/package.json',WORKFLOW,
  'scripts/governance/controlled-package-ci.mjs','Canon/registries/profitia-projects-v1.json']){
  const {p,files}=freshTeardownCandidate();files[0]={filename,status:'modified',sha}
  rejection(()=>selectCandidate(context(),p,p.head.sha,{files}))
 }
})
test('FRESH fixture API admission rechecks complete file metadata before checkout',async()=>{
 const {p,files}=freshTeardownCandidate(),calls=[]
 const request=async endpoint=>{calls.push(endpoint);return{data:structuredClone(endpoint.includes('/files?')?files:p)}}
 const result=await resolveCandidateAdmission(context(),'843',p.head.sha,request)
 assert.equal(result.sha,p.head.sha);assert.deepEqual(result.admission.files,files);assert.equal(calls.length,3)
})

function rootAtomicClaimCandidate() {
  const review=ROOT_ATOMIC_CLAIM_PRODUCER_REVIEW,p=pr()
  p.number=review.prNumber;p.head.ref=review.branch;p.head.sha=review.sourceSha;p.base.sha=sha
  const files=Object.entries(review.blobs).map(([filename,blob])=>({filename,status:'added',sha:blob}))
  p.changed_files=files.length
  return {p,files}
}
test('atomic Root claim review is frozen and admits only the exact eleven additive producer blobs',()=>{
  const review=ROOT_ATOMIC_CLAIM_PRODUCER_REVIEW,{p,files}=rootAtomicClaimCandidate()
  assert(Object.isFrozen(review));assert(Object.isFrozen(review.blobs));assert.equal(files.length,11)
  assert.equal(review.prNumber,854);assert.equal(review.sourceSha,'3a494b5432555935168c060be5950589d550d276')
  assert.equal(review.branch,'architecture/root-atomic-claim-producer-20261101')
  assert(files.every(f=>f.status==='added' && (f.filename.startsWith('packages/platform-contracts/root-atomic-claim/')
    || f.filename==='apps/architecture-lab/test/root-atomic-claim.test.mjs')))
  assert(!files.some(f=>f.filename.includes('/current-fresh-report/')))
  assertArchitectureFiles(p,files)
  assert.equal(selectCandidate(context(),p,review.sourceSha,{files}),review.sourceSha)
})
test('atomic Root claim review refuses another PR, source SHA or internal branch even with matching caller metadata',()=>{
  for(const mutate of [p=>p.number++,p=>p.head.ref='architecture/another-candidate',p=>p.head.sha=other]){
    const {p,files}=rootAtomicClaimCandidate();mutate(p)
    rejection(()=>selectCandidate(context(),p,p.head.sha,{files}))
  }
})
test('atomic Root claim review preserves trusted main, owner, repository and target fences',()=>{
  for(const mutate of [p=>p.user.login='attacker',p=>p.head.repo.full_name='profitia/fork',p=>p.base.repo.full_name='other/SG-dev',p=>p.base.ref='staging',p=>p.state='closed']){
    const {p,files}=rootAtomicClaimCandidate();mutate(p)
    rejection(()=>selectCandidate(context(),p,p.head.sha,{files}))
  }
  for(const change of [{ref:'refs/pull/854/merge'},{event:'pull_request_target'},{triggeringActor:'attacker'},{workflowRef:REPOSITORY+'/'+WORKFLOW+'@refs/heads/untrusted'}]){
    const {p,files}=rootAtomicClaimCandidate()
    rejection(()=>selectCandidate({...context(),...change},p,p.head.sha,{files}))
  }
})
test('atomic Root claim review rejects omitted, extra, duplicate, modified, renamed and substituted blobs',()=>{
  for(const mutate of [files=>files.pop(),files=>files.push({filename:'packages/platform-contracts/src/extra.mjs',status:'added',sha}),
    files=>files[0]={...files[1]},files=>files[0].status='modified',files=>files[0].previous_filename='other.mjs',files=>files[0].sha=other]){
    const {p,files}=rootAtomicClaimCandidate();mutate(files);p.changed_files=files.length
    rejection(()=>selectCandidate(context(),p,p.head.sha,{files}))
  }
})
test('atomic Root claim admission cannot include old FRESH, SDK, product, workflow or registry mutations',()=>{
  for(const filename of ['packages/platform-contracts/current-fresh-report/package.json','packages/platform-contracts/src/operation-context.mjs',
    'apps/srm/operation-integration.json','apps/sg-runtime/package.json',WORKFLOW,'Canon/registries/profitia-projects-v1.json']){
    const {p,files}=rootAtomicClaimCandidate();files[0]={filename,status:'modified',sha}
    rejection(()=>selectCandidate(context(),p,p.head.sha,{files}))
  }
})
test('atomic Root claim API resolution binds the complete exact file list and rechecks candidate metadata',async()=>{
  const {p,files}=rootAtomicClaimCandidate(),calls=[]
  const request=async endpoint=>{calls.push(endpoint);return {data:structuredClone(endpoint.includes('/files?')?files:p)}}
  const resolved=await resolveCandidateAdmission(context(),'854',p.head.sha,request)
  assert.equal(resolved.sha,p.head.sha);assert.deepEqual(resolved.admission.files,files);assert.equal(calls.length,3)
  let reads=0
  const changing=async endpoint=>{
    if(endpoint.includes('/files?'))return {data:structuredClone(files)}
    const value=structuredClone(p);if(++reads===2)value.base.sha=other
    return {data:value}
  }
  await assert.rejects(resolveCandidateAdmission(context(),'854',p.head.sha,changing),/CANDIDATE_CHANGED_DURING_RESOLUTION/)
})

test('atomic Root claim review rejects substitution at every pinned producer blob',()=>{
 for(let i=0;i<11;i++)for(const field of ['sha','status','filename']){
  const {p,files}=rootAtomicClaimCandidate();files[i][field]=field==='sha'?'f'.repeat(40):field==='status'?'modified':files[i].filename+'.extra';
  rejection(()=>selectCandidate(context(),p,p.head.sha,{files}));
 }
})

import {NEWSFEED_G1_GOVERNANCE_REVIEW} from './controlled-package-ci.mjs'

const newsfeedG1ReviewFiles = () => Object.entries(NEWSFEED_G1_GOVERNANCE_REVIEW.blobs).map(([filename,sha])=>({filename,sha,status:'modified'}))
const newsfeedG1ReviewPr = () => ({...architecturePr(10),number:NEWSFEED_G1_GOVERNANCE_REVIEW.prNumber,head:{...architecturePr().head,ref:NEWSFEED_G1_GOVERNANCE_REVIEW.branch}})

test('Newsfeed G1 admission binds only the ten frozen blobs of PR872 and its exact branch',()=>{
 assert(Object.isFrozen(NEWSFEED_G1_GOVERNANCE_REVIEW));assert(Object.isFrozen(NEWSFEED_G1_GOVERNANCE_REVIEW.blobs))
 assert.equal(NEWSFEED_G1_GOVERNANCE_REVIEW.prNumber,872);assert.equal(NEWSFEED_G1_GOVERNANCE_REVIEW.sourceSha,'d7c425651faa354a21bf20c4679e12345365b6be')
 assert.equal(Object.keys(NEWSFEED_G1_GOVERNANCE_REVIEW.blobs).length,10)
 assert(!Object.keys(NEWSFEED_G1_GOVERNANCE_REVIEW.blobs).some(n=>n.startsWith('apps/')||n.startsWith('packages/')||n.startsWith('.github/')))
 const files=newsfeedG1ReviewFiles(),p=newsfeedG1ReviewPr()
 assert.equal(selectCandidate(context(),p,other,{files}),other)
 assert.equal(selectCandidate(context(),p,other,{files:[...files].reverse()}),other)
 assert.equal(selectCandidate(context(),p,other,{files:files.map(f=>({...f,status:'added'}))}),other)
 for(const delta of [{number:873},{number:undefined},{head:{...p.head,ref:'architecture/another-review'}},{head:{...p.head,sha}}])rejection(()=>selectCandidate(context(),{...p,...delta},other,{files}))
 rejection(()=>selectCandidate(context(),p,sha,{files}))
})

test('Newsfeed G1 review refuses changed blobs, missing/extra/duplicate files, deletion and rename',()=>{
 const original=newsfeedG1ReviewFiles()
 for(let i=0;i<original.length;i++){
  const incomplete=original.filter((_,j)=>i!==j);rejection(()=>selectCandidate(context(),{...newsfeedG1ReviewPr(),changed_files:incomplete.length},other,{files:incomplete}))
  for(const patch of [{sha:'d'.repeat(40)},{status:'removed'},{status:'renamed',previous_filename:original[i].filename},{status:'copied'},{previous_filename:original[i].filename},{sha:'forged'}]){
   const files=original.map((f,j)=>i===j?{...f,...patch}:f);rejection(()=>selectCandidate(context(),newsfeedG1ReviewPr(),other,{files}))
  }
  const files=original.map((f,j)=>i===j?original[(i+1)%original.length]:f);rejection(()=>selectCandidate(context(),newsfeedG1ReviewPr(),other,{files}))
 }
 for(const name of ['apps/sg-runtime/package.json','apps/newsfeed-runtime/src/server.ts','packages/platform-contracts/src/operation-context.mjs',WORKFLOW,'scripts/governance/controlled-package-ci.mjs','.npmrc','Canon/evidence/2026-10-27-extra.md']){
  const files=[...original,producerFile(name)];rejection(()=>selectCandidate(context(),{...newsfeedG1ReviewPr(),changed_files:files.length},other,{files}))
  const replaced=[...original];replaced[0]=producerFile(name);rejection(()=>selectCandidate(context(),newsfeedG1ReviewPr(),other,{files:replaced}))
 }
})

test('Newsfeed G1 review preserves trusted actor/repository/main and current owner routing fences',()=>{
 const files=newsfeedG1ReviewFiles()
 for(const edit of [p=>p.user.login='other',p=>p.head.repo.full_name='other/fork',p=>p.base.ref='staging',p=>p.state='closed']){const p=newsfeedG1ReviewPr();edit(p);rejection(()=>selectCandidate(context(),p,other,{files}))}
 rejection(()=>selectCandidate({...context(),triggeringActor:'other'},newsfeedG1ReviewPr(),other,{files}))
 rejection(()=>selectCandidate({...context(),ref:'refs/heads/architecture/untrusted'},newsfeedG1ReviewPr(),other,{files}))
 const root=routingFixture(),file=path.join(root,'Canon/registries/current-architecture-baseline-v1.json'),original=fs.readFileSync(file,'utf8')
 try{for(const patch of [{currentOwner:'Other owner'},{allowedProjectKeys:['SG2']},{baselineClassification:'LEGACY'}]){const registry=JSON.parse(original),surface=registry.surfaces.find(s=>s.pathPatterns.includes('Canon/**'));Object.assign(surface,patch);fs.writeFileSync(file,JSON.stringify(registry));rejection(()=>selectCandidate(context(),newsfeedG1ReviewPr(),other,{files,repositoryRoot:root}))}}finally{fs.rmSync(root,{recursive:true,force:true})}
})

test('Newsfeed G1 review uses complete API pagination and metadata race fencing before fixed Git checks',async()=>{
 const files=newsfeedG1ReviewFiles(),candidate=newsfeedG1ReviewPr(),result=await resolveCandidateAdmission(context(),'872',other,apiFixture(candidate,files).request)
 assert.equal(result.sha,other);assert.deepEqual(result.admission.files,files)
 for(const after of [{...candidate,head:{...candidate.head,sha}},{...candidate,base:{...candidate.base,sha:other}},{...candidate,head:{...candidate.head,ref:'architecture/replaced'}}])await assert.rejects(resolveCandidateAdmission(context(),'872',other,apiFixture(candidate,files,after).request))
 await assert.rejects(resolveCandidateAdmission(context(),'872',other,apiFixture(candidate,files.slice(1)).request))
})

import {SOURCE_HUB_G1_GOVERNANCE_REVIEW} from './controlled-package-ci.mjs'

const sourceHubG1ReviewFiles = () => Object.entries(SOURCE_HUB_G1_GOVERNANCE_REVIEW.blobs).map(([filename,sha])=>({filename,sha,status:SOURCE_HUB_G1_GOVERNANCE_REVIEW.statuses[filename]}))
const sourceHubG1ReviewPr = () => ({...architecturePr(14),number:SOURCE_HUB_G1_GOVERNANCE_REVIEW.prNumber,head:{...architecturePr().head,ref:SOURCE_HUB_G1_GOVERNANCE_REVIEW.branch}})

test('Source Hub G1 admission binds only the fourteen frozen blobs of PR878 and its exact branch',()=>{
 assert(Object.isFrozen(SOURCE_HUB_G1_GOVERNANCE_REVIEW));assert(Object.isFrozen(SOURCE_HUB_G1_GOVERNANCE_REVIEW.blobs))
 assert.equal(SOURCE_HUB_G1_GOVERNANCE_REVIEW.prNumber,878);assert.equal(SOURCE_HUB_G1_GOVERNANCE_REVIEW.sourceSha,'aef76dd768aa52b0fe0f17349cb1c972d6c67eae')
 assert.equal(Object.keys(SOURCE_HUB_G1_GOVERNANCE_REVIEW.blobs).length,14)
 assert(!Object.keys(SOURCE_HUB_G1_GOVERNANCE_REVIEW.blobs).some(n=>n.startsWith('apps/')||n.startsWith('packages/')||n.startsWith('.github/')))
 const files=sourceHubG1ReviewFiles(),p=sourceHubG1ReviewPr()
 assert.equal(selectCandidate(context(),p,other,{files}),other)
 assert.equal(selectCandidate(context(),p,other,{files:[...files].reverse()}),other)
 for(const delta of [{number:879},{number:undefined},{head:{...p.head,ref:'architecture/another-review'}},{head:{...p.head,sha}}])rejection(()=>selectCandidate(context(),{...p,...delta},other,{files}))
 rejection(()=>selectCandidate(context(),p,sha,{files}))
})

test('Source Hub G1 review refuses changed blobs, missing/extra/duplicate files, deletion and rename',()=>{
 const original=sourceHubG1ReviewFiles()
 for(let i=0;i<original.length;i++){
  const incomplete=original.filter((_,j)=>i!==j);rejection(()=>selectCandidate(context(),{...sourceHubG1ReviewPr(),changed_files:incomplete.length},other,{files:incomplete}))
  for(const patch of [{sha:'d'.repeat(40)},{status:original[i].status==='added'?'modified':'added'},{status:'removed'},{status:'renamed',previous_filename:original[i].filename},{status:'copied'},{previous_filename:original[i].filename},{sha:'forged'}]){
   const files=original.map((f,j)=>i===j?{...f,...patch}:f);rejection(()=>selectCandidate(context(),sourceHubG1ReviewPr(),other,{files}))
  }
  const files=original.map((f,j)=>i===j?original[(i+1)%original.length]:f);rejection(()=>selectCandidate(context(),sourceHubG1ReviewPr(),other,{files}))
 }
 for(const name of ['apps/sg-runtime/package.json','apps/newsfeed-runtime/src/server.ts','packages/platform-contracts/src/operation-context.mjs',WORKFLOW,'scripts/governance/controlled-package-ci.mjs','.npmrc','Canon/evidence/2026-10-27-extra.md']){
  const files=[...original,producerFile(name)];rejection(()=>selectCandidate(context(),{...sourceHubG1ReviewPr(),changed_files:files.length},other,{files}))
  const replaced=[...original];replaced[0]=producerFile(name);rejection(()=>selectCandidate(context(),sourceHubG1ReviewPr(),other,{files:replaced}))
 }
})

test('Source Hub G1 review preserves trusted actor/repository/main and current owner routing fences',()=>{
 const files=sourceHubG1ReviewFiles()
 for(const edit of [p=>p.user.login='other',p=>p.head.repo.full_name='other/fork',p=>p.base.ref='staging',p=>p.state='closed']){const p=sourceHubG1ReviewPr();edit(p);rejection(()=>selectCandidate(context(),p,other,{files}))}
 rejection(()=>selectCandidate({...context(),triggeringActor:'other'},sourceHubG1ReviewPr(),other,{files}))
 rejection(()=>selectCandidate({...context(),ref:'refs/heads/architecture/untrusted'},sourceHubG1ReviewPr(),other,{files}))
 const root=routingFixture(),file=path.join(root,'Canon/registries/current-architecture-baseline-v1.json'),original=fs.readFileSync(file,'utf8')
 try{for(const patch of [{currentOwner:'Other owner'},{allowedProjectKeys:['SG2']},{baselineClassification:'LEGACY'}]){const registry=JSON.parse(original),surface=registry.surfaces.find(s=>s.pathPatterns.includes('Canon/**'));Object.assign(surface,patch);fs.writeFileSync(file,JSON.stringify(registry));rejection(()=>selectCandidate(context(),sourceHubG1ReviewPr(),other,{files,repositoryRoot:root}))}}finally{fs.rmSync(root,{recursive:true,force:true})}
})

test('Source Hub G1 review uses complete API pagination and metadata race fencing before fixed Git checks',async()=>{
 const files=sourceHubG1ReviewFiles(),candidate=sourceHubG1ReviewPr(),result=await resolveCandidateAdmission(context(),'878',other,apiFixture(candidate,files).request)
 assert.equal(result.sha,other);assert.deepEqual(result.admission.files,files)
 for(const after of [{...candidate,head:{...candidate.head,sha}},{...candidate,base:{...candidate.base,sha:other}},{...candidate,head:{...candidate.head,ref:'architecture/replaced'}}])await assert.rejects(resolveCandidateAdmission(context(),'878',other,apiFixture(candidate,files,after).request))
 await assert.rejects(resolveCandidateAdmission(context(),'878',other,apiFixture(candidate,files.slice(1)).request))
})

const sourceHubStage2aFiles=()=>Object.entries(SOURCE_HUB_STAGE2A_REVIEW.blobs).map(([filename,sha])=>({filename,sha,status:SOURCE_HUB_STAGE2A_REVIEW.statuses[filename]}))
const sourceHubStage2aPr=()=>({...pr(),number:885,changed_files:sourceHubStage2aFiles().length,base:{...pr().base,sha:SOURCE_HUB_STAGE2A_REVIEW.reviewedBaseSha},head:{...pr().head,sha:SOURCE_HUB_STAGE2A_REVIEW.reviewedCandidateSha,ref:SOURCE_HUB_STAGE2A_REVIEW.branch}})
test('Stage2A closed review admits the exact mixed-owner source and retains PR identity fences',()=>{
 const p=sourceHubStage2aPr(),files=sourceHubStage2aFiles()
 assert.equal(selectCandidate(context(),p,p.head.sha,{files}),p.head.sha)
 for(const mutate of [p=>p.number=886,p=>p.head.ref='architecture/other',p=>p.user.login='other',p=>p.head.repo.full_name='other/SG-dev']){
  const q=structuredClone(p);mutate(q);rejection(()=>selectCandidate(context(),q,q.head.sha,{files}))
 }
})
test('Stage2A closed review rejects changed, missing, additional, duplicate, renamed or differently classified blobs',()=>{
 const p=sourceHubStage2aPr()
 for(const mutate of [f=>f[0].sha='0'.repeat(40),f=>f.pop(),f=>f.push({...f[0],filename:'apps/sg-runtime/app/unreviewed.ts'}),f=>f.push({...f[0]}),f=>f[0].previous_filename='old',f=>f[0].status='removed']){
  const files=sourceHubStage2aFiles();mutate(files);const q={...p,changed_files:files.length}
  rejection(()=>selectCandidate(context(),q,q.head.sha,{files}))
 }
})
test('Maps peer transition needs exact source, a pinned admission and matching lock metadata',()=>{
 const temporary=fs.mkdtempSync(path.join(os.tmpdir(),'stage2a-peer-transition-')),candidateRoot=path.join(temporary,'candidate'),authorityRoot=path.join(temporary,'authority')
 try{
  const relative=LOCAL_PACKAGES['@profitia/maps-embed'],candidateApp=path.join(candidateRoot,'apps/sg-runtime'),authorityApp=path.join(authorityRoot,'apps/sg-runtime')
  fs.mkdirSync(candidateApp,{recursive:true});fs.mkdirSync(authorityApp,{recursive:true})
  const from=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../packages/maps-embed/package.json'),original=execFileSync('git',['show',SOURCE_HUB_MARKET_SYMBOL_REVIEW.reviewedCandidateSha+':packages/maps-embed/package.json'],{cwd:path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),encoding:'utf8'})
  // Exercise the same frozen candidate before and after its separate main acceptance.
  const installedRange=JSON.parse(original).peerDependencies['@profitia/platform-contracts']
  const priorRange=installedRange.replace(/ \|\| 1\.34\.0$/,'')
  const reviewedRange=priorRange.endsWith(' || 1.33.0')?priorRange:priorRange+' || 1.33.0'
  const bytes=Buffer.from(original.replace(JSON.stringify(installedRange),JSON.stringify(reviewedRange))),manifest=JSON.parse(bytes)
  const target=path.resolve(candidateApp,relative,'package.json'),trusted=path.resolve(authorityApp,relative,'package.json')
  fs.mkdirSync(path.dirname(target),{recursive:true});fs.mkdirSync(path.dirname(trusted),{recursive:true});fs.writeFileSync(target,bytes)
  const previous=structuredClone(manifest);previous.peerDependencies['@profitia/platform-contracts']=previous.peerDependencies['@profitia/platform-contracts'].replace(/ \|\| 1\.33\.0$/,'')
  fs.writeFileSync(trusted,JSON.stringify(previous))
  const candidate={packages:{'node_modules/@profitia/maps-embed':{version:manifest.version,resolved:'file:'+relative,peerDependencies:manifest.peerDependencies}}}
  rejection(()=>assertLocalPackageSources(candidateRoot,candidate,authorityRoot))
  assertLocalPackageSources(candidateRoot,candidate,authorityRoot,{reviewedStage2a:true})
  assertLocalPackageSources(candidateRoot,candidate,candidateRoot)
  const inconsistent=structuredClone(candidate);inconsistent.packages['node_modules/@profitia/maps-embed'].peerDependencies=previous.peerDependencies
  rejection(()=>assertLocalPackageSources(candidateRoot,inconsistent,authorityRoot,{reviewedStage2a:true}))
  fs.writeFileSync(target,JSON.stringify({...manifest,unreviewed:true}));rejection(()=>assertLocalPackageSources(candidateRoot,candidate,authorityRoot,{reviewedStage2a:true}))
 }finally{fs.rmSync(temporary,{recursive:true,force:true})}
})

test('test-only reconciliation preserves all115 other reviewed blobs and every status, mode and owner route',()=>{
 const corrected={"apps/architecture-lab/test/sdk-compatibility.test.mjs": "1616eb2591d3e6ccd0c68e595f81fe8a16733e84", "apps/sg-runtime/operation-integration.json": "0e494a92f1c0bb151ade7866c2fbc7b0afd2753d", "apps/sg-runtime/tests/adp-appshell-consumer.test.tsx": "2bebee2a9a87d669a597463d0ae4afcccb171382", "apps/sg-runtime/tests/category-operation.test.ts": "249ad2982f8f61dabef235393699f4c52837ecd8", "apps/sg-runtime/tests/diagnostic-telemetry-adoption.test.mjs": "21953cf04a3c1fa0936b4c960757abadc821bbaf", "apps/sg-runtime/tests/identity-runtime.test.ts": "04a365354295640963fb93e559c070ce1a2fdc51", "apps/sg-runtime/tests/integrated-buyer-journey-package.test.mjs": "88f2fbd8d3aa4a7f9dd77bc5433559911019b231", "apps/sg-runtime/tests/native-sql-roundtrips.test.mjs": "24916132ff4bef7c656a602443b8ccd189cebc4d", "apps/sg-runtime/tests/operation-context.test.mjs": "4aacdbd1b70d777a9d6b8d94c10306337d1fb266", "apps/sg-runtime/tests/pci-smart-integrity.mjs": "684a069d0b32c0fee69fc20ec887ab80edb88919", "apps/sg-runtime/tests/pci-smart-integrity.test.mjs": "a646a1df74b845f27da1b792daae6aad09129b55", "apps/sg-runtime/tests/porr-demo-middleware.test.ts": "271825c3cdbd1699b5335a84ca5646a69d2c3cff", "apps/sg-runtime/tests/self-service-account.test.ts": "9143c04a7f6f426f14e758c3174fbe4de075874c", "apps/sg-runtime/tests/xray-fresh-performance-adoption.test.mjs": "1f28a8bb6c7af42b0618fa5c71a83781a98eab16", "apps/sg-runtime/tests/xray-gateway.test.ts": "8339797a56609cde7e4944e95542df440b2ac0be", "packages/platform-contracts/readonly-miss-report/test/readonly-miss-report.test.mjs": "c477d38bcb9f1d067bfa10e4699fd0ec140c96b3"}
 const stableHash=value=>createHash('sha256').update(JSON.stringify(Object.keys(value).sort().map(key=>[key,value[key]]))).digest('hex')
 assert.equal(Object.keys(SOURCE_HUB_STAGE2A_REVIEW.blobs).length,131)
 for(const [file,prior]of Object.entries(corrected))assert.notEqual(SOURCE_HUB_STAGE2A_REVIEW.blobs[file],prior,file)
 assert.equal(stableHash({...SOURCE_HUB_STAGE2A_REVIEW.blobs,...corrected}),"a23420b718a11a26a9bec8ed4e84700971cf36b48da8aac2a68a2a96378e7292")
 assert.equal(stableHash(SOURCE_HUB_STAGE2A_REVIEW.statuses),"29cb126ce19de461cc827c6ff32a6178ec8be26cb2195f92b370ae55803d7336")
 assert.equal(stableHash(SOURCE_HUB_STAGE2A_REVIEW.modes),"217ec78117be5de638851910a7554f455dd0d22411c69c11814bb5c6c404d7f0")
 assert.equal(stableHash(SOURCE_HUB_STAGE2A_REVIEW.routes),"98a7cc0f331554c2c07b1e51ad3aff91bad8727bb45b6f5d812214241456bd5b")
})

const currentE1Files=()=>Object.entries(SOURCE_HUB_CURRENT_E1_REVIEW.blobs).map(([filename,sha])=>({filename,sha,status:SOURCE_HUB_CURRENT_E1_REVIEW.statuses[filename]}));
const currentE1Pr=()=>({...pr(),number:897,changed_files:31,base:{...pr().base,sha:SOURCE_HUB_CURRENT_E1_REVIEW.reviewedBaseSha},head:{...pr().head,sha:SOURCE_HUB_CURRENT_E1_REVIEW.reviewedCandidateSha,ref:SOURCE_HUB_CURRENT_E1_REVIEW.branch}});
test('current E1 review admits only the exact 31 owner-routed file versions of PR897',()=>{
 const p=currentE1Pr(),files=currentE1Files();assert.equal(files.length,31);assertArchitectureFiles(p,files);assert.equal(selectCandidate(context(),p,p.head.sha,{files}),p.head.sha);
 for(const edit of[fs=>fs.pop(),fs=>fs.push({...fs[0],filename:'apps/identity-runtime/src/unreviewed.ts'}),fs=>fs[0].sha=sha,fs=>fs[0].status='removed',fs=>fs[0].previous_filename='renamed',fs=>fs[0].filename='packages/platform-contracts/current-e1-authority/unreviewed.mjs',fs=>fs[1]={...fs[0]}]){const changed=structuredClone(files);edit(changed);rejection(()=>assertArchitectureFiles({...p,changed_files:changed.length},changed));}
});
test('current E1 review retains exact PR, branch, owner, repository and candidate SHA fences',()=>{
 for(const edit of[p=>p.number=898,p=>p.head.ref='architecture/unreviewed-e1',p=>p.head.repo.full_name='profitia/fork',p=>p.user.login='other-owner',p=>p.base.ref='staging',p=>p.head.sha=sha]){const p=currentE1Pr();edit(p);rejection(()=>selectCandidate(context(),p,SOURCE_HUB_CURRENT_E1_REVIEW.reviewedCandidateSha,{files:currentE1Files()}));}
 const refreshed=currentE1Pr();refreshed.head.sha=other;assert.equal(selectCandidate(context(),refreshed,other,{files:currentE1Files()}),other,'Main refresh may retain only identical reviewed file bytes');
});
test('current E1 review denies executable and symlink modes and altered tree entries',()=>{
 for(const file of currentE1Files()){const entry='100644 blob '+file.sha+'\t'+file.filename+'\0';assertCurrentE1ReviewEntry(file,entry);for(const bad of[entry.replace('100644','100755'),entry.replace('100644','120000'),entry.replace(file.sha,sha),entry.replace(file.filename,file.filename+'.extra'),''])rejection(()=>assertCurrentE1ReviewEntry(file,bad));}
});

const universalFiles=()=>Object.entries(SOURCE_HUB_UNIVERSAL_FIRST_PARTY_REVIEW.blobs).map(([filename,sha])=>({filename,sha,status:SOURCE_HUB_UNIVERSAL_FIRST_PARTY_REVIEW.statuses[filename]}));
const universalPr=()=>({...pr(),number:904,changed_files:39,base:{...pr().base,sha:SOURCE_HUB_UNIVERSAL_FIRST_PARTY_REVIEW.reviewedBaseSha},head:{...pr().head,sha:SOURCE_HUB_UNIVERSAL_FIRST_PARTY_REVIEW.reviewedCandidateSha,ref:SOURCE_HUB_UNIVERSAL_FIRST_PARTY_REVIEW.branch}});
test('universal first-party review admits only the exact 39 owner-routed file versions of PR904',()=>{
 const p=universalPr(),files=universalFiles();assert.equal(files.length,39);assertArchitectureFiles(p,files);assert.equal(selectCandidate(context(),p,p.head.sha,{files}),p.head.sha);
 for(const edit of[fs=>fs.pop(),fs=>fs.push({...fs[0],filename:'apps/identity-runtime/src/unreviewed.ts'}),fs=>fs[0].sha=sha,fs=>fs[0].status='removed',fs=>fs[0].previous_filename='renamed',fs=>fs[0].filename='packages/platform-contracts/current-e1-authority/unreviewed.mjs',fs=>fs[1]={...fs[0]}]){const changed=structuredClone(files);edit(changed);rejection(()=>assertArchitectureFiles({...p,changed_files:changed.length},changed));}
});
test('universal first-party review retains exact PR, branch, owner, repository and candidate SHA fences',()=>{
 for(const edit of[p=>p.number=905,p=>p.head.ref='architecture/unreviewed-universal',p=>p.head.repo.full_name='profitia/fork',p=>p.user.login='other-owner',p=>p.base.ref='staging',p=>p.head.sha=sha]){const p=universalPr();edit(p);rejection(()=>selectCandidate(context(),p,SOURCE_HUB_UNIVERSAL_FIRST_PARTY_REVIEW.reviewedCandidateSha,{files:universalFiles()}));}
 const refreshed=universalPr();refreshed.head.sha=other;assert.equal(selectCandidate(context(),refreshed,other,{files:universalFiles()}),other,'Main refresh may retain only identical reviewed file bytes');
});
test('universal first-party review denies executable and symlink modes and altered tree entries',()=>{
 for(const file of universalFiles()){const entry='100644 blob '+file.sha+'\t'+file.filename+'\0';assertUniversalFirstPartyReviewEntry(file,entry);for(const bad of[entry.replace('100644','100755'),entry.replace('100644','120000'),entry.replace(file.sha,sha),entry.replace(file.filename,file.filename+'.extra'),''])rejection(()=>assertUniversalFirstPartyReviewEntry(file,bad));}
});

const ecrG1Files=()=>Object.entries(ECR_G1_GOVERNANCE_REVIEW.blobs).map(([filename,sha])=>({filename,sha,status:ECR_G1_GOVERNANCE_REVIEW.statuses[filename]}))
const ecrG1Pr=()=>({...architecturePr(12),number:906,head:{...architecturePr().head,ref:ECR_G1_GOVERNANCE_REVIEW.branch}})

test('ECR G1 admission is one frozen twelve-file review and preserves the exact PR/branch/current-head fence',()=>{
 const r=ECR_G1_GOVERNANCE_REVIEW,files=ecrG1Files(),p=ecrG1Pr()
 for(const part of [r,r.blobs,r.statuses,r.modes])assert(Object.isFrozen(part))
 assert.equal(r.prNumber,906);assert.equal(r.reviewedCandidateSha,'253bdbd0f445914e2f964d42cd2206de093cb460')
 assert.equal(files.length,12);assert(files.every(f=>!f.filename.startsWith('apps/')&&!f.filename.startsWith('packages/')))
 assert.equal(selectCandidate(context(),p,other,{files}),other)
 assert.equal(selectCandidate(context(),p,other,{files:[...files].reverse()}),other)
 for(const change of [{number:907},{number:undefined},{head:{...p.head,ref:'architecture/ecr-other'}},{head:{...p.head,sha}}])rejection(()=>selectCandidate(context(),{...p,...change},other,{files}))
 rejection(()=>selectCandidate(context(),p,sha,{files}))
})

test('ECR closed admission rejects every changed/missing/duplicate/status/rename/copy/deletion entry and any extra scope',()=>{
 const original=ecrG1Files()
 for(let i=0;i<original.length;i++){
  const missing=original.filter((_,j)=>j!==i);rejection(()=>selectCandidate(context(),{...ecrG1Pr(),changed_files:missing.length},other,{files:missing}))
  for(const patch of [{sha:'d'.repeat(40)},{sha:'invalid'},{status:original[i].status==='added'?'modified':'added'},{status:'removed'},{status:'renamed',previous_filename:original[i].filename},{status:'copied'},{previous_filename:original[i].filename}]){
   const files=original.map((f,j)=>i===j?{...f,...patch}:f);rejection(()=>selectCandidate(context(),ecrG1Pr(),other,{files}))
  }
  const duplicate=original.map((f,j)=>j===i?original[(i+1)%original.length]:f);rejection(()=>selectCandidate(context(),ecrG1Pr(),other,{files:duplicate}))
 }
 for(const filename of ['apps/economic-calendar-runtime/src/main.mjs','packages/economic-calendar-contracts/index.mjs','.github/workflows/economic-calendar-ci.yml',WORKFLOW,'scripts/governance/controlled-package-ci.mjs','.npmrc','Canon/evidence/2026-11-06-extra.md']){
  const files=[...original,producerFile(filename)];rejection(()=>selectCandidate(context(),{...ecrG1Pr(),changed_files:files.length},other,{files}))
 }
})

test('ECR exact review admits only regular nonexecutable pinned files',()=>{
 const r=ECR_G1_GOVERNANCE_REVIEW
 for(const file of ecrG1Files()){
  assert.equal(r.modes[file.filename],'100644')
  assertEcrG1ReviewEntry(file,'100644 blob '+file.sha+'\t'+file.filename+'\0')
  for(const mode of ['100755','120000','160000'])rejection(()=>assertEcrG1ReviewEntry(file,mode+' blob '+file.sha+'\t'+file.filename+'\0'))
  rejection(()=>assertEcrG1ReviewEntry({...file,sha:other},'100644 blob '+file.sha+'\t'+file.filename+'\0'))
 }
})

test('ECR review retains actual-owner routing and trusted account/repository/main/environment rules',()=>{
 const files=ecrG1Files()
 for(const edit of [p=>p.user.login='other',p=>p.head.repo.full_name='other/fork',p=>p.base.ref='production',p=>p.state='closed']){const p=ecrG1Pr();edit(p);rejection(()=>selectCandidate(context(),p,other,{files}))}
 rejection(()=>selectCandidate({...context(),triggeringActor:'other'},ecrG1Pr(),other,{files}))
 rejection(()=>selectCandidate({...context(),ref:'refs/heads/sg2/untrusted-control'},ecrG1Pr(),other,{files}))
 const root=routingFixture(),file=path.join(root,'Canon/registries/current-architecture-baseline-v1.json'),original=fs.readFileSync(file,'utf8')
 try{for(const patch of [{currentOwner:'Other owner'},{allowedProjectKeys:['SG2']},{baselineClassification:'LEGACY'}]){const registry=JSON.parse(original),surface=registry.surfaces.find(s=>s.pathPatterns.includes('Canon/**'));Object.assign(surface,patch);fs.writeFileSync(file,JSON.stringify(registry));rejection(()=>selectCandidate(context(),ecrG1Pr(),other,{files,repositoryRoot:root}))}}finally{fs.rmSync(root,{recursive:true,force:true})}
})

test('ECR complete API metadata resolution rejects file truncation and concurrent head/base movement',async()=>{
 const p=ecrG1Pr(),files=ecrG1Files(),answer=await resolveCandidateAdmission(context(),'906',other,apiFixture(p,files).request)
 assert.equal(answer.sha,other);assert.deepEqual(answer.admission.files,files)
 await assert.rejects(resolveCandidateAdmission(context(),'906',other,apiFixture(p,files.slice(1)).request))
 for(const after of [{...p,head:{...p.head,sha}},{...p,base:{...p.base,sha:other}},{...p,head:{...p.head,ref:'architecture/changed'}}])await assert.rejects(resolveCandidateAdmission(context(),'906',other,apiFixture(p,files,after).request))
})

const ecrBackendFiles=()=>Object.entries(ECR_BACKEND_REVIEW.blobs).map(([filename,sha])=>({filename,sha,status:ECR_BACKEND_REVIEW.statuses[filename]}))
const ecrBackendPr=()=>({...architecturePr(44),number:908,head:{...architecturePr().head,ref:ECR_BACKEND_REVIEW.branch}})

test('ECR backend admission is one frozen forty-four-file review and preserves the exact PR/branch/current-head fence',()=>{
 const r=ECR_BACKEND_REVIEW,files=ecrBackendFiles(),p=ecrBackendPr()
 for(const part of [r,r.blobs,r.statuses,r.modes])assert(Object.isFrozen(part))
 assert.equal(r.prNumber,908);assert.equal(r.reviewedCandidateSha,'253e20369fcd26f1985fc14188fd3e7f927a8faa')
 assert.equal(files.length,44);assert(files.some(f=>f.filename==='apps/economic-calendar-runtime/src/main.mjs'));assert(files.some(f=>f.filename==='scripts/governance/platform-source-hub-foundation.test.mjs'))
 assert.equal(selectCandidate(context(),p,other,{files}),other)
 assert.equal(selectCandidate(context(),p,other,{files:[...files].reverse()}),other)
 for(const change of [{number:909},{number:undefined},{head:{...p.head,ref:'architecture/ecr-other'}},{head:{...p.head,sha}}])rejection(()=>selectCandidate(context(),{...p,...change},other,{files}))
 rejection(()=>selectCandidate(context(),p,sha,{files}))
})

test('ECR closed admission rejects every changed/missing/duplicate/status/rename/copy/deletion entry and any extra scope',()=>{
 const original=ecrBackendFiles()
 for(let i=0;i<original.length;i++){
  const missing=original.filter((_,j)=>j!==i);rejection(()=>selectCandidate(context(),{...ecrBackendPr(),changed_files:missing.length},other,{files:missing}))
  for(const patch of [{sha:'d'.repeat(40)},{sha:'invalid'},{status:original[i].status==='added'?'modified':'added'},{status:'removed'},{status:'renamed',previous_filename:original[i].filename},{status:'copied'},{previous_filename:original[i].filename}]){
   const files=original.map((f,j)=>i===j?{...f,...patch}:f);rejection(()=>selectCandidate(context(),ecrBackendPr(),other,{files}))
  }
  const duplicate=original.map((f,j)=>j===i?original[(i+1)%original.length]:f);rejection(()=>selectCandidate(context(),ecrBackendPr(),other,{files:duplicate}))
 }
 for(const filename of ['apps/economic-calendar-runtime/src/main.mjs','packages/economic-calendar-contracts/index.mjs','.github/workflows/economic-calendar-ci.yml',WORKFLOW,'scripts/governance/controlled-package-ci.mjs','.npmrc','Canon/evidence/2026-11-06-extra.md']){
  const files=[...original,producerFile(filename)];rejection(()=>selectCandidate(context(),{...ecrBackendPr(),changed_files:files.length},other,{files}))
 }
})

test('ECR exact review admits only regular nonexecutable pinned files',()=>{
 const r=ECR_BACKEND_REVIEW
 for(const file of ecrBackendFiles()){
  assert.equal(r.modes[file.filename],'100644')
  assertEcrBackendReviewEntry(file,'100644 blob '+file.sha+'\t'+file.filename+'\0')
  for(const mode of ['100755','120000','160000'])rejection(()=>assertEcrBackendReviewEntry(file,mode+' blob '+file.sha+'\t'+file.filename+'\0'))
  rejection(()=>assertEcrBackendReviewEntry({...file,sha:other},'100644 blob '+file.sha+'\t'+file.filename+'\0'))
 }
})

test('ECR review retains actual-owner routing and trusted account/repository/main/environment rules',()=>{
 const files=ecrBackendFiles()
 for(const edit of [p=>p.user.login='other',p=>p.head.repo.full_name='other/fork',p=>p.base.ref='production',p=>p.state='closed']){const p=ecrBackendPr();edit(p);rejection(()=>selectCandidate(context(),p,other,{files}))}
 rejection(()=>selectCandidate({...context(),triggeringActor:'other'},ecrBackendPr(),other,{files}))
 rejection(()=>selectCandidate({...context(),ref:'refs/heads/sg2/untrusted-control'},ecrBackendPr(),other,{files}))
 const root=routingFixture(),file=path.join(root,'Canon/registries/current-architecture-baseline-v1.json'),original=fs.readFileSync(file,'utf8')
 try{for(const patch of [{currentOwner:'Other owner'},{allowedProjectKeys:['SG2']},{baselineClassification:'LEGACY'}]){const registry=JSON.parse(original),surface=registry.surfaces.find(s=>s.id===ECR_BACKEND_REVIEW.routes['apps/economic-calendar-runtime/src/main.mjs'].surfaceId);Object.assign(surface,patch);fs.writeFileSync(file,JSON.stringify(registry));rejection(()=>selectCandidate(context(),ecrBackendPr(),other,{files,repositoryRoot:root}))}}finally{fs.rmSync(root,{recursive:true,force:true})}
})

test('ECR complete API metadata resolution rejects file truncation and concurrent head/base movement',async()=>{
 const p=ecrBackendPr(),files=ecrBackendFiles(),answer=await resolveCandidateAdmission(context(),'908',other,apiFixture(p,files).request)
 assert.equal(answer.sha,other);assert.deepEqual(answer.admission.files,files)
 await assert.rejects(resolveCandidateAdmission(context(),'908',other,apiFixture(p,files.slice(1)).request))
 for(const after of [{...p,head:{...p.head,sha}},{...p,base:{...p.base,sha:other}},{...p,head:{...p.head,ref:'architecture/changed'}}])await assert.rejects(resolveCandidateAdmission(context(),'908',other,apiFixture(p,files,after).request))
})

const marketSymbolFiles=()=>Object.entries(SOURCE_HUB_MARKET_SYMBOL_REVIEW.blobs).map(([filename,sha])=>({filename,sha,status:SOURCE_HUB_MARKET_SYMBOL_REVIEW.statuses[filename]}))
const marketSymbolPr=()=>({...pr(),number:915,changed_files:marketSymbolFiles().length,base:{...pr().base,sha:SOURCE_HUB_MARKET_SYMBOL_REVIEW.reviewedBaseSha},head:{...pr().head,sha:SOURCE_HUB_MARKET_SYMBOL_REVIEW.reviewedCandidateSha,ref:SOURCE_HUB_MARKET_SYMBOL_REVIEW.branch}})
test('PR915 permits only the exact reviewed producer and correctly owned consumer file closure',()=>{
 const p=marketSymbolPr(),files=marketSymbolFiles();assert.equal(files.length,77)
 assert.equal(selectCandidate(context(),p,p.head.sha,{files}),p.head.sha)
 assert(Object.values(SOURCE_HUB_MARKET_SYMBOL_REVIEW.routes).some(r=>r.projectKey==='SG2'))
 assert(Object.values(SOURCE_HUB_MARKET_SYMBOL_REVIEW.routes).some(r=>r.projectKey==='SRM'))
 for(const edit of [f=>f.pop(),f=>f.push({...f[0]}),f=>f[0].sha=other,f=>f[0].status='removed',f=>f[0].previous_filename='old']){
  const f=marketSymbolFiles();edit(f);rejection(()=>selectCandidate(context(),{...p,changed_files:f.length},p.head.sha,{files:f}))
 }
 for(const filename of ['apps/sg-runtime/app/unreviewed.ts','apps/srm/src/server/unreviewed.ts','Canon/registries/governance-manifest-v2.json','.github/workflows/platform-contracts-ci.yml','scripts/governance/controlled-package-ci.mjs','.npmrc']){
  const f=[...files,producerFile(filename)];rejection(()=>selectCandidate(context(),{...p,changed_files:f.length},p.head.sha,{files:f}))
 }
 // The fixed PR/branch cannot fall back to the generic producer class.
 const subset=files.filter(f=>f.filename==='packages/platform-contracts/src/external-call.mjs')
 rejection(()=>selectCandidate(context(),{...p,changed_files:subset.length},p.head.sha,{files:subset}))
})
test('PR915 exact admission preserves trusted owner, branch, SHA, route and regular-file boundaries',()=>{
 const p=marketSymbolPr(),files=marketSymbolFiles()
 for(const edit of [q=>q.number=916,q=>q.head.ref='architecture/other',q=>q.head.ref='sg2/unreviewed',q=>q.user.login='other',q=>q.head.repo.full_name='other/fork',q=>q.base.ref='production',q=>q.state='closed']){const q=structuredClone(p);edit(q);rejection(()=>selectCandidate(context(),q,q.head.sha,{files}))}
 rejection(()=>selectCandidate(context(),p,other,{files}));rejection(()=>selectCandidate({...context(),triggeringActor:'other'},p,p.head.sha,{files}))
 for(const f of files){assertMarketSymbolReviewEntry(f,'100644 blob '+f.sha+'\t'+f.filename+'\0');for(const mode of ['100755','120000','160000'])rejection(()=>assertMarketSymbolReviewEntry(f,mode+' blob '+f.sha+'\t'+f.filename+'\0'))}
 const root=routingFixture(),file=path.join(root,'Canon/registries/current-architecture-baseline-v1.json'),original=fs.readFileSync(file,'utf8')
 try{for(const projectKey of ['ARCHITECTURE','SG2','SRM']){const e=Object.values(SOURCE_HUB_MARKET_SYMBOL_REVIEW.routes).find(r=>r.projectKey===projectKey);const v=JSON.parse(original);v.surfaces.find(s=>s.id===e.surfaceId).currentOwner='Other';fs.writeFileSync(file,JSON.stringify(v));rejection(()=>selectCandidate(context(),p,p.head.sha,{files,repositoryRoot:root}))}}finally{fs.rmSync(root,{recursive:true,force:true})}
})
test('PR915 resolution rejects truncated API lists and head/base movement',async()=>{
 const p=marketSymbolPr(),files=marketSymbolFiles(),sha=p.head.sha;const result=await resolveCandidateAdmission(context(),'915',sha,apiFixture(p,files).request);assert.equal(result.sha,sha)
 await assert.rejects(resolveCandidateAdmission(context(),'915',sha,apiFixture(p,files.slice(1)).request))
 for(const after of [{...p,head:{...p.head,sha:other}},{...p,base:{...p.base,sha:other}}])await assert.rejects(resolveCandidateAdmission(context(),'915',sha,apiFixture(p,files,after).request))
})
test('SDK1.34 Maps peer transition needs pinned bytes, matching lock and the closed review',()=>{
 const temporary=fs.mkdtempSync(path.join(os.tmpdir(),'market-symbol-peer-transition-')),candidateRoot=path.join(temporary,'candidate'),authorityRoot=path.join(temporary,'authority')
 try{
  const relative=LOCAL_PACKAGES['@profitia/maps-embed'],candidateApp=path.join(candidateRoot,'apps/sg-runtime'),authorityApp=path.join(authorityRoot,'apps/sg-runtime');fs.mkdirSync(candidateApp,{recursive:true});fs.mkdirSync(authorityApp,{recursive:true})
  const original=execFileSync('git',['show',SOURCE_HUB_MARKET_SYMBOL_REVIEW.reviewedCandidateSha+':packages/maps-embed/package.json'],{cwd:path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),encoding:'utf8'}),installed=JSON.parse(original).peerDependencies['@profitia/platform-contracts'];const next=installed.endsWith(' || 1.34.0')?installed:installed+' || 1.34.0';const bytes=Buffer.from(original.replace(JSON.stringify(installed),JSON.stringify(next))),manifest=JSON.parse(bytes)
  assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),SOURCE_HUB_MARKET_SYMBOL_REVIEW.blobs['packages/maps-embed/package.json'])
  const target=path.resolve(candidateApp,relative,'package.json'),trusted=path.resolve(authorityApp,relative,'package.json');fs.mkdirSync(path.dirname(target),{recursive:true});fs.mkdirSync(path.dirname(trusted),{recursive:true});fs.writeFileSync(target,bytes)
  const prior=structuredClone(manifest);prior.peerDependencies['@profitia/platform-contracts']=next.replace(/ \|\| 1\.34\.0$/,'');fs.writeFileSync(trusted,JSON.stringify(prior))
  const lock={packages:{'node_modules/@profitia/maps-embed':{version:manifest.version,resolved:'file:'+relative,peerDependencies:manifest.peerDependencies}}};rejection(()=>assertLocalPackageSources(candidateRoot,lock,authorityRoot));assertLocalPackageSources(candidateRoot,lock,authorityRoot,{reviewedMarketSymbol:true});assertLocalPackageSources(candidateRoot,lock,candidateRoot);assertLocalPackageSources(candidateRoot,lock,candidateRoot,{reviewedMarketSymbol:true})
  const bad=structuredClone(lock);bad.packages['node_modules/@profitia/maps-embed'].peerDependencies=prior.peerDependencies;rejection(()=>assertLocalPackageSources(candidateRoot,bad,authorityRoot,{reviewedMarketSymbol:true}))
  fs.writeFileSync(target,JSON.stringify({...manifest,unreviewed:true}));rejection(()=>assertLocalPackageSources(candidateRoot,lock,authorityRoot,{reviewedMarketSymbol:true}))
 }finally{fs.rmSync(temporary,{recursive:true,force:true})}
})


import {INSIGHTS_G1_REVIEW,assertInsightsG1ReviewEntry} from './controlled-package-ci.mjs'
function insightsG1Fixture(){
 const p=pr();p.number=INSIGHTS_G1_REVIEW.prNumber;p.head.ref=INSIGHTS_G1_REVIEW.branch;
 const files=Object.entries(INSIGHTS_G1_REVIEW.blobs).map(([filename,sha])=>({filename,sha,status:INSIGHTS_G1_REVIEW.statuses[filename]}));p.changed_files=files.length;p.base.sha=sha;return {p,files};
}
test('existing exact Insights G1 governance branch receives the reviewed Architecture path only',()=>{
 const {p,files}=insightsG1Fixture();assert(Object.isFrozen(INSIGHTS_G1_REVIEW.blobs));assert.equal(selectCandidate(context(),p,other,{files}),other);assertArchitectureFiles(p,files);
 assert.equal(INSIGHTS_G1_REVIEW.prNumber,848);assert.equal(files.length,4);assert.equal(INSIGHTS_G1_REVIEW.branch,'governance/procurement-insights-g1-20261101');
});
test('Insights G1 rejects altered or incomplete file closure before credential use',()=>{
 const {p,files}=insightsG1Fixture();
 for(const mutate of [f=>f.pop(),f=>f.push({filename:'apps/insights-runtime/index.mjs',sha:sha,status:'added'}),f=>f[0].sha=sha,f=>f[0].status='removed',f=>f[0].previous_filename='Canon/old.md',f=>f[1]={...f[0]},f=>f[0].filename='scripts/governance/controlled-package-ci.mjs']){const changed=structuredClone(files);mutate(changed);rejection(()=>selectCandidate(context(),p,other,{files:changed}));}
});
test('Insights G1 cannot borrow another PR, prefix, actor, fork or candidate SHA',()=>{
 const {p,files}=insightsG1Fixture();
 for(const mutate of [x=>x.number=849,x=>x.head.ref='governance/other',x=>x.head.ref='sg2/fallback',x=>x.head.ref='architecture/fallback',x=>x.user.login='other',x=>x.head.repo.full_name='profitia/fork',x=>x.base.ref='staging']){const changed=structuredClone(p);mutate(changed);rejection(()=>selectCandidate(context(),changed,other,{files}));}
 rejection(()=>selectCandidate(context(),p,sha,{files}));rejection(()=>selectCandidate({...context(),ref:'refs/heads/governance/not-main'},p,other,{files}));
});
test('Insights G1 fixes every actual blob to regular100644 entries; executables and symlinks fail',()=>{
 const {files}=insightsG1Fixture();for(const f of files){assertInsightsG1ReviewEntry(f,`100644 blob ${f.sha}\t${f.filename}\0`);for(const mode of ['100755','120000'])rejection(()=>assertInsightsG1ReviewEntry(f,`${mode} blob ${f.sha}\t${f.filename}\0`));rejection(()=>assertInsightsG1ReviewEntry({...f,sha},`100644 blob ${sha}\t${f.filename}\0`));}
});

function oilReportFixture(){
 const p=pr(),r=OIL_REPORT_E1_REVIEW;p.number=r.prNumber;p.head.ref=r.branch;p.base.sha=sha;
 const files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status}));p.changed_files=files.length;return{p,files};
}
test('Oil report review accepts only the113 exact owner-routed files on existing PR923',()=>{
 const {p,files}=oilReportFixture();assert.equal(files.length,113);assert.equal(p.number,923);assert.equal(OIL_REPORT_E1_REVIEW.sourceSha,'493746c6f3d70b41ea39a7ec2a76e5609a94b9bb');assert(Object.isFrozen(OIL_REPORT_E1_REVIEW.entries));
 assert.equal(selectCandidate(context(),p,other,{files}),other);assertArchitectureFiles(p,files);
 assert.deepEqual([...new Set(Object.values(OIL_REPORT_E1_REVIEW.entries).map(e=>e.projectKey))].sort(),['ARCHITECTURE','SG2','SRM']);
});
test('Oil review rejects missing, extra, altered, renamed, duplicate or borrowed files and another PR identity',()=>{
 const {p,files}=oilReportFixture();
 for(const mutate of [f=>f.pop(),f=>f.push({filename:'apps/sg-runtime/unapproved.ts',sha,status:'added'}),f=>f[0].sha=sha,f=>f[0].status='removed',f=>f[0].previous_filename='old.md',f=>f[1]={...f[0]}]){const f=structuredClone(files);mutate(f);rejection(()=>selectCandidate(context(),p,other,{files:f}));}
 for(const mutate of [p=>p.number=928,p=>p.head.ref='feat/another',p=>p.user.login='another',p=>p.head.repo.full_name='profitia/fork',p=>p.base.ref='production']){const changed=structuredClone(p);mutate(changed);rejection(()=>selectCandidate(context(),changed,other,{files}));}
 rejection(()=>selectCandidate(context(),p,sha,{files}));
});
test('current Oil source cannot reuse the actual prior94,111,112 or prior113-file admission',()=>{
 for(const[commit,count]of [['400f3970fad60d1e24e20bf90e12e5e02bca4365',94],['71a9bec5970ac8c0db401044533e3cb37279db68',111],['58307056e55f218fe4501c4c1aa8715511bba523',112],['1a5d36da9e1ff0be118225613035f2b0070307a9',113],['140d567f47ce2eb7bd6ef42f9041def127733fe0',113]]){
  const text=execFileSync('git',['show',commit+':scripts/governance/controlled-package-ci.mjs'],{cwd:new URL('../../',import.meta.url),encoding:'utf8'});
  const start=text.indexOf('export const OIL_REPORT_E1_REVIEW='),end=text.indexOf('function isPinnedOilReportReview',start);
  const previous=[...text.slice(start,end).matchAll(/"([^"\n]+)":Object\.freeze\((\{[^\n]+\})\)/g)].map(m=>({filename:m[1],...JSON.parse(m[2])}));
  assert.equal(previous.length,count);
  const{p}=oilReportFixture();rejection(()=>selectCandidate(context(),p,other,{files:previous,repositoryRoot:new URL('../../',import.meta.url)}));
 }
});
test('Oil review fixes each original file mode; a symlink or different blob is never admitted',()=>{
 const{files}=oilReportFixture();for(const f of files){const e=OIL_REPORT_E1_REVIEW.entries[f.filename];assertOilReportReviewEntry(f,`${e.mode} blob ${f.sha}\t${f.filename}\0`);rejection(()=>assertOilReportReviewEntry(f,`120000 blob ${f.sha}\t${f.filename}\0`));rejection(()=>assertOilReportReviewEntry({...f,sha},`${e.mode} blob ${sha}\t${f.filename}\0`));}
});
test('new report package names do not admit arbitrary Source peers or changed private registry artifacts',()=>{
 const c=lock(),a=lock();
 c.packages['node_modules/@profitia/platform-current-e1-authority']={version:'1.2.1',resolved:'../../packages/platform-contracts/current-e1-authority',peerDependencies:{'@profitia/platform-contracts':'1.33.0 || 1.34.0'}};
 assertPackagePolicy(c,a,configuration);
 c.packages['node_modules/@profitia/platform-current-e1-authority'].peerDependencies['@profitia/platform-contracts']='*';rejection(()=>assertPackagePolicy(c,a,configuration));
 delete c.packages['node_modules/@profitia/platform-current-e1-authority'];c.packages['node_modules/@profitia/cic-core'].integrity='sha512-unapproved';rejection(()=>assertPackagePolicy(c,a,configuration));
});

test('missing main package authority needs the exact reviewed manifest, never only an opt-in boolean',()=>{
 const t=fs.mkdtempSync(path.join(os.tmpdir(),'oil-package-policy-'));
 try{
  const root=path.join(t,'candidate'),a=path.join(t,'authority'),app=path.join(root,'apps/sg-runtime'),pkg=path.join(root,'apps/insights-runtime');
  fs.mkdirSync(app,{recursive:true});fs.mkdirSync(pkg,{recursive:true});fs.mkdirSync(a,{recursive:true});
  fs.writeFileSync(path.join(pkg,'package.json'),JSON.stringify({name:'@profitia/insights-runtime',version:'1.0.0',scripts:{postinstall:'unapproved'}}));
  const l={packages:{'node_modules/@profitia/insights-runtime':{version:'1.0.0',resolved:'../insights-runtime'}}};
  rejection(()=>assertLocalPackageSources(root,l,a));rejection(()=>assertLocalPackageSources(root,l,a,{reviewedOilReport:true}));
 }finally{fs.rmSync(t,{recursive:true,force:true})}
});

test('accepted SourceHub1.7 keeps the same exact peer range; future versions and wider ranges are rejected',()=>{
 for(const version of ['1.4.0','1.5.0','1.6.0','1.7.0']){
  const m={name:'@profitia/platform-source-hub-contracts',version,peerDependencies:{'@profitia/platform-current-e1-authority':'1.1.0 || 1.2.0 || 1.2.1'}};
  assertManifestPolicy(m,m);
  rejection(()=>assertManifestPolicy({...m,peerDependencies:{'@profitia/platform-current-e1-authority':'*'}},m));
 }
 const future={name:'@profitia/platform-source-hub-contracts',version:'1.8.0',peerDependencies:{'@profitia/platform-current-e1-authority':'1.1.0 || 1.2.0 || 1.2.1'}};
 rejection(()=>assertManifestPolicy(future,future));
});


test('ACG G1 review accepts only the two exact governance blobs on its own PR and branch',()=>{
 const files=Object.entries(ACG_G1_REVIEW.entries).map(([filename,e])=>({filename,status:e.status,sha:e.sha}));
 const candidate={...pr(),number:ACG_G1_REVIEW.prNumber,changed_files:2,base:{...pr().base,sha},head:{...pr().head,ref:ACG_G1_REVIEW.branch}};
 assert.equal(selectCandidate(context(),candidate,other,{files}),other);
 for(const delta of [{number:932},{head:{...candidate.head,ref:'architecture/unreviewed'}},{head:{...candidate.head,ref:'sg2/forged'}}])rejection(()=>selectCandidate(context(),{...candidate,...delta},other,{files}));
 for(const edit of [f=>f[0].sha='f'.repeat(40),f=>f[0].status='added',f=>f[0].filename='Canon/proposals/other.md',f=>f[0].previous_filename='old',f=>f.push({...f[0]}),f=>f.pop()]){
  const changed=structuredClone(files);edit(changed);rejection(()=>selectCandidate(context(),candidate,other,{files:changed}));
 }
 for(const f of files){assertAcgG1ReviewEntry(f,'100644 blob '+f.sha+'\t'+f.filename+'\0');for(const mode of ['100755','120000','160000'])rejection(()=>assertAcgG1ReviewEntry(f,mode+' blob '+f.sha+'\t'+f.filename+'\0'));}
});

test('M1 admits only the reviewed 63 source blobs through their actual three owner profiles',()=>{
 const review=ACG_M1_EXECUTION_REVIEW,files=Object.entries(review.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status})),p={...architecturePr(files.length),number:937,head:{...pr().head,ref:review.branch}}
 assert.equal(Object.keys(review.entries).length,63);assert.equal(review.sourceSha,'1f25d37589d0c8e0e0020f014ab9788b4a04417b')
 assert.deepEqual([...new Set(Object.values(review.entries).map(e=>e.projectKey))].sort(),['ARCHITECTURE','SG2','SRM'])
 assert.equal(selectCandidate(context(),p,other,{files}),other)
 assert.equal(selectCandidate(context(),{...p,base:{...p.base,sha:'f'.repeat(40)}},other,{files:[...files].reverse()}),other,'main refresh requires unchanged reviewed versions')
 for(const patch of [{number:938},{head:{...p.head,ref:'architecture/other'}},{head:{...p.head,ref:'sg2/other'}},{head:{...p.head,sha}},{base:{...p.base,ref:'staging'}}])rejection(()=>selectCandidate(context(),{...p,...patch},other,{files}))
 for(const original of files){
  for(const patch of [{sha:'0'.repeat(40)},{status:original.status==='added'?'modified':'added'},{previous_filename:original.filename},{filename:'constructor'}]){
   const changed=files.map(f=>f===original?{...f,...patch}:f);rejection(()=>selectCandidate(context(),p,other,{files:changed}))
  }
  for(const mode of ['120000','100755','040000'])rejection(()=>assertAcgM1ReviewEntry(original,mode+' blob '+original.sha+'\t'+original.filename+'\0'))
  assertAcgM1ReviewEntry(original,review.entries[original.filename].mode+' blob '+original.sha+'\t'+original.filename+'\0')
 }
 for(const changed of [files.slice(1),[...files,files[0]],[...files,{filename:'apps/sg-runtime/unreviewed.ts',sha:other,status:'added'}]])rejection(()=>selectCandidate(context(),{...p,changed_files:changed.length},other,{files:changed}))
})

test('M1 fixed Root layout binds both real usage dependencies and cannot fall back to eight files',()=>{
 const f=sourceLayoutFixture('1.0.0-candidate.16'),extras=['src/assistant-usage.mjs','src/assistant-usage.d.mts']
 try{
  fs.appendFileSync(f.file('src/operation-context.mjs'),"export const ASSISTANT_ROOT_CONTRACT=Object.freeze({...OPERATION_CONTRACT,implementation:'1.0.0-candidate.20'})\nimport './assistant-usage.mjs'\n")
  for(const name of extras)fs.writeFileSync(f.file(name),'throw new Error("source hashing must never evaluate candidate code")')
  const h=createHash('sha256');for(const name of [...f.names,...extras])h.update(fs.readFileSync(f.file(name)))
  const before=operationContractProvenanceDigest(f.root,f.contract);assert.equal(before,h.digest('hex'))
  const legacy=createHash('sha256');for(const name of f.names)legacy.update(fs.readFileSync(f.file(name)));assert.notEqual(before,legacy.digest('hex'))
  for(const name of extras){const bytes=fs.readFileSync(f.file(name));fs.appendFileSync(f.file(name),'changed');assert.notEqual(operationContractProvenanceDigest(f.root,f.contract),before);fs.unlinkSync(f.file(name));assert.throws(()=>operationContractProvenanceDigest(f.root,f.contract));fs.writeFileSync(f.file(name),bytes)}
  fs.writeFileSync(f.file('src/operation-context.mjs'),fs.readFileSync(f.file('src/operation-context.mjs'),'utf8').replace(/^export const ASSISTANT_ROOT_CONTRACT=.*\n/m,''))
  assert.throws(()=>operationContractProvenanceDigest(f.root,f.contract),'imported usage cannot select the old layout by removing the marker')
 }finally{f.close()}
})

test('explicit current Root acceptance preserves the complete historical receipt and closes false activation claims',()=>{
 const r={contract:{id:'profitia.operation-context',version:'1.0.0',implementation:'1.0.0-candidate.16',sourceDigest:'a'.repeat(64)}}
 assert.equal(adoptedOperationContract(r),r.contract)
 const a={schemaVersion:'1.0',taskId:'SG2-ACG-M1-20261109',targetEnvironment:'development',scope:'OPTIONAL_ASSISTANT_SOURCE_NO_RUNTIME_ACTIVATION',rootContract:{...r.contract,sourceDigest:'b'.repeat(64)},rootProducer:{projectKey:'ARCHITECTURE',taskId:'ARCH-ACG-M1-EXECUTION-20261109',pullRequest:937,sourceSha:'6a7863459977f5651bf30100935118e1613021fd'},sdkDigests:{operationSourceDigest:'b'.repeat(64)},assistantOptedIn:false,sql030Installed:false,historyInstalled:false,grantsChanged:false,providerCallsPerformed:false,deploymentPerformed:false}
 const current={...r,assistantM1SourceCompatibility:a};assert.equal(adoptedOperationContract(current),a.rootContract);assert.equal(current.contract.sourceDigest,'a'.repeat(64))
 for(const mutate of [x=>x.assistantOptedIn=true,x=>x.grantsChanged=true,x=>x.targetEnvironment='production',x=>x.rootProducer.sourceSha='0'.repeat(40),x=>x.rootContract.implementation='1.0.0-candidate.19',x=>x.sdkDigests.operationSourceDigest='f'.repeat(64)]){const changed=structuredClone(a);mutate(changed);rejection(()=>adoptedOperationContract({...r,assistantM1SourceCompatibility:changed}))}
})

test('CIC M1 allows exactly the already-published analytical artifact without expanding private names or credential scope',()=>{
 const authority=lock(),candidate=lock();candidate.packages['']={name:'@sg/runtime',dependencies:{'@profitia/cic-core':'1.3.0'}}
 candidate.packages['node_modules/@profitia/cic-core']={...CIC_ANALYTICAL_PIN}
 assertPackagePolicy(candidate,authority,configuration)
 const manifest={name:'@sg/runtime',dependencies:{'@profitia/cic-core':'1.3.0'}},prior={name:'@sg/runtime',dependencies:{'@profitia/cic-core':'1.1.1'}}
 assertManifestPolicy(manifest,prior)
 for(const [key,value]of [['version','1.3.1'],['integrity','sha512-forged'],['resolved',CIC_ANALYTICAL_PIN.resolved+'?other=1'],['link',true]]){const altered=structuredClone(candidate);altered.packages['node_modules/@profitia/cic-core'][key]=value;rejection(()=>assertPackagePolicy(altered,authority,configuration))}
 for(const value of ['^1.3.0','latest','1.3.1'])rejection(()=>assertManifestPolicy({...manifest,dependencies:{'@profitia/cic-core':value}},prior))
 rejection(()=>assertManifestPolicy({...manifest,name:'unrelated'},prior))
 assert.deepEqual(PRIVATE_PACKAGES,['@profitia/advisory-widget','@profitia/cic-core','@profitia/cic-procurement'])
 rejection(()=>assertCredentialMetadata({login:'profitia',scopes:'read:packages,repo',expiresAt:new Date(Date.now()+86400000).toISOString()}))
})

test('Oil current Root is separate from immutable M1 and refuses an altered producer, history, digest or activation',()=>{
 const r={"contract":{"id":"profitia.operation-context","version":"1.0.0","implementation":"1.0.0-candidate.16","sourceDigest":"dc609cc3a4a92ce013a7ffdac34337b341f355725319a19a5917e0e1851b6052"},"oilAutonomousReportCompatibility":{"schemaVersion":"1.0","taskId":"SG2-OIL-FINAL-INTEGRATION-20261109","targetEnvironment":"development","scope":"EXPLICIT_SOURCE_ADOPTION_CANDIDATE_NOT_LIVE_ADMISSION","producer":{"projectKey":"ARCHITECTURE","taskId":"ARCH-OIL-E1-REPORT-ADOPTION-20261109","repository":"profitia/SG-dev","pullRequest":923,"sourceSha":"e189433899349ddda6664c37988255c13845b3e2"},"sourceSha":"e189433899349ddda6664c37988255c13845b3e2","previousReceiptSourceSha":"7ed96210f4cc3ccfcd0e0dac6ad126144bdcdecb","previousReceiptSha256":"c79fa9f732bedb8692c54553e04bd14c5b756b4e8cd24cd66c1d2c44a73636f9","sdkDigests":{"operationSourceDigest":"dc609cc3a4a92ce013a7ffdac34337b341f355725319a19a5917e0e1851b6052","accessSchemaDigest":"356463492c3304ca11fa533f6e99f1d41628a3ab830488142c6030fb9a920ff2","accessStoreSourceDigest":"71e42f5e194f8b251c86a70c22bfbd7cb940cf66b8279159b08781f042ec9f47","moduleAuditSchemaDigest":"af296074b8b4dab2f952e1d2e0553e17d6567f480152870d151dc36c9302e6ac","serviceReadSchemaDigest":"f7757dc5805b3759959505fa852715e70d207e94bf5d85827db3d52b0a5d0d49","clerkConfigurationSourceDigest":"b3bdad865a16cbf677db1dd7450f594870abca30f8a252bd4d361d2387417246","privateOperationHostSourceDigest":"63d2e2721f2a7bc2223e90f39192e4933f657a89f91be03c84db7db9958f7a08","delegatedJobSchemaDigest":"6a12132efab396e6e647e15d1a9711d0a1bacaaab4482639178acd0258d518cb","delegatedJobSourceDigest":"2a2bc66260bc33b1bcafe80c9a1e1f594c0206b9efe362082760b1f24d8e7f4a","supplierDelegationSchemaDigest":"cd12f9b88397da88241499548b8a5977d0aca830ad83c53a1bcf146265503555","diagnosticPhaseSourceDigest":"52816918087b9bd437c8c7619be643146f5af9527ea692263b4f2aa0471c7556","apiPathTransportSchemaDigest":"bd35367f22eccb34dc6c8f62b3a82bfc8947471142fc5daab45a32d67c07707c","externalCallSchemaDigest":"69db4ec3787937b24922f7acfc267e5aae400ddc44e0799eff09fa7e6d87e206","externalCallSourceDigest":"8a6de7bf58170e97a01dc656f0ef822701a5ff4dae343bfa9e5d3e7a38e825a8","marketSymbolTransportSchemaDigest":"fee0f8738f7ccb8481ce2894b6e5a84792256d5230ef0ef1585fc34ac851d504","nativeExternalTransportSchemaDigest":"6faff5f258b71cf2525d705c8fcf38c8aef9331c4e8f0bdd6f1af74e6cf76bde","publicWebTransportSchemaDigest":"f334e0efe99aac742ecad53e9cfa4d0199dbd2333a56792c58c387621b5b174d","externalRequestSchemaDigest":"8244a3a02d4ef5821822a6684023148c41bc9caac355c9f1200215e1a339df79","requestLedgerSourceDigest":"d24a1c98efe2f04a2d9cd6335f75bd6a37eda4bfe0eca0ebae712a638e9e43d5","requestQuotaSchemaDigest":"88c5014db027c40568fcc737acbcf27766bb5db1c434c32ce6c236af859d90ef","requestReservationSchemaDigest":"0af5eed241ad1db08bfed89c95c47ef21a7dbeed0ee54bcccce52164ddcc4127","delegatedPrivatePhasesSchemaDigest":"13f4bb374cbfb31604823083261bbc8f5142e88be7443b704c792a232defb6e3","requestContinuationSchemaDigest":"d12b2e404cd6a9174f954c233982633076501f7ea493facd0cabf34c709604c1","requestContinuationSourceDigest":"d49673ecec3a85dad478b4e8d3e38aa30241cf04b61b6a7dfbb99e7af33c3c53","requestInspectionSchemaDigest":"00db4ebae666f6cd94475b789fecfbb775c0ebb2d66f87e595d674b827cdf13d","requestInspectionSourceDigest":"772f1f5a58e8e544d275c4b8bb0ab09774317a6673c1f6bd8563f96fc6a19811","requestWorkSchemaDigest":"19fb1d9045bccdb3299317b4c5b7df41e361e971c83ab683a55b56d6fbc8e5fe","requestWorkSourceDigest":"1b9a56aa85548fa0025366bf725ccad5c4ef278f43753dee9714ea97197bee86","additionalRequestSchemaDigest":"a0bd21a268e41f8a41befad777f7717fb3014fb851ff42cdb290004f93a98f94","requestOperationsSourceDigest":"65e1d46269df57ccd7f3f1637e9ac6a73171ecbdad02b35677d23469d73e7237","supplierLocationAdmissionSchemaDigest":"90ac1d28103f689edc8d11979210ce83cd6218e9f3549f37150fd307d165e9cc","supplierLocationSchemaDigest":"34ec633dbf38dfffd6b3954ae79b0ef6f771d75ad8f0443882be71ca78b084e5","modelExecutionSchemaDigest":"1d4b6af7900b44f3d6a311bdcef85280d1b5c968ca67128e0e641e9adb8d253c","currentHumanReadSourceDigest":"2796a54f7d19b89a44fcc4765da68fabd2f5c83d3cefac4fc1aee28db1d7ab04"},"runtimeGrantsActivated":false,"sourceTemplatesInstalled":false,"privateArchiveInstalled":false,"deploymentPerformed":false,"paidCallsPerformed":false}};
 assert.equal(adoptedOperationContract(r),r.contract);
 for(const edit of [x=>x.oilAutonomousReportCompatibility.runtimeGrantsActivated=true,x=>x.oilAutonomousReportCompatibility.producer.sourceSha='0'.repeat(40),x=>x.oilAutonomousReportCompatibility.previousReceiptSha256='0'.repeat(64),x=>x.oilAutonomousReportCompatibility.sdkDigests.operationSourceDigest='0'.repeat(64),x=>x.contract.sourceDigest='0'.repeat(64),x=>x.oilAutonomousReportCompatibility.targetEnvironment='production']){const changed=structuredClone(r);edit(changed);rejection(()=>adoptedOperationContract(changed));}
});

test('Stage03 exact review binds42 actual-owner blobs and rejects source, mode, namespace and identity drift',()=>{
 const review=ECR_STAGE03_REVIEW,files=Object.entries(review.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status})),p={...pr(),number:review.prNumber,changed_files:files.length,base:{...pr().base,sha:review.baseSha},head:{...pr().head,sha:review.sourceSha,ref:review.branch}}
 assert.equal(files.length,42);assert.equal(review.sourceSha,'995c2b5f385b515d647e6d770d77873503815311');assert.equal(createHash('sha256').update(JSON.stringify(review.entries)).digest('hex'),'cb0bfee1e807211a0f091ded9f7c47205ded1954c7a8e22071718d9d201fe019')
 assertArchitectureFiles(p,files)
 assert.equal(selectCandidate(context(),p,review.sourceSha,{files}),review.sourceSha)
 for(const f of files){assertEcrStage03ReviewEntry(f,'100644 blob '+f.sha+'\t'+f.filename+'\0');for(const mode of ['100755','120000','160000'])rejection(()=>assertEcrStage03ReviewEntry(f,mode+' blob '+f.sha+'\t'+f.filename+'\0'))}
 for(const edit of [a=>a.pop(),a=>a.push(a[0]),a=>a[0]={...a[0],sha:'f'.repeat(40)},a=>a[0]={...a[0],status:'removed'},a=>a[0]={...a[0],previous_filename:a[0].filename},a=>a[0]={...a[0],filename:'apps/economic-calendar-runtime/src/unreviewed.mjs'}]){const bad=structuredClone(files);edit(bad);rejection(()=>selectCandidate(context(),{...p,changed_files:bad.length},review.sourceSha,{files:bad}))}
 for(const edit of [q=>q.number++,q=>q.head.ref='architecture/another-ecr',q=>q.head.ref='sg2/ecr-stage03',q=>q.head.repo.full_name='profitia/fork',q=>q.user.login='attacker',q=>q.base.ref='staging']){const bad=structuredClone(p);edit(bad);rejection(()=>selectCandidate(context(),bad,review.sourceSha,{files}))}
 assert(files.every(f=>!f.filename.startsWith('Canon/')&&!f.filename.startsWith('.github/')&&!f.filename.startsWith('apps/sg-runtime/')&&!f.filename.startsWith('apps/srm/')))
})

test('Stage0405 exact review binds44 actual-owner blobs and rejects source, mode, namespace and identity drift',()=>{
 const review=ECR_STAGE0405_REVIEW,files=Object.entries(review.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status})),p={...pr(),number:review.prNumber,changed_files:files.length,base:{...pr().base,sha:review.baseSha},head:{...pr().head,sha:review.sourceSha,ref:review.branch}}
 assert.equal(files.length,44);assert.equal(review.sourceSha,'5425e1c0605c391397f87c98d1bfee57b520da0f');assert.equal(createHash('sha256').update(JSON.stringify(review.entries)).digest('hex'),'35ef610262501d50c73ef64e6d43bc8a972b62347ab24bdf8b87b29941699fda')
 assertArchitectureFiles(p,files)
 assert.equal(selectCandidate(context(),p,review.sourceSha,{files}),review.sourceSha)
 for(const f of files){assertEcrStage0405ReviewEntry(f,'100644 blob '+f.sha+'\t'+f.filename+'\0');for(const mode of ['100755','120000','160000'])rejection(()=>assertEcrStage0405ReviewEntry(f,mode+' blob '+f.sha+'\t'+f.filename+'\0'))}
 for(const edit of [a=>a.pop(),a=>a.push(a[0]),a=>a[0]={...a[0],sha:'f'.repeat(40)},a=>a[0]={...a[0],status:'removed'},a=>a[0]={...a[0],previous_filename:a[0].filename},a=>a[0]={...a[0],filename:'apps/economic-calendar-runtime/src/unreviewed.mjs'}]){const bad=structuredClone(files);edit(bad);rejection(()=>selectCandidate(context(),{...p,changed_files:bad.length},review.sourceSha,{files:bad}))}
 for(const edit of [q=>q.number++,q=>q.head.ref='architecture/another-ecr',q=>q.head.ref='sg2/ecr-stage04-05',q=>q.head.repo.full_name='profitia/fork',q=>q.user.login='attacker',q=>q.base.ref='staging']){const bad=structuredClone(p);edit(bad);rejection(()=>selectCandidate(context(),bad,review.sourceSha,{files}))}
 assert(files.every(f=>!f.filename.startsWith('Canon/')&&!f.filename.startsWith('.github/')&&!f.filename.startsWith('apps/sg-runtime/')&&!f.filename.startsWith('apps/srm/')))
})

test('ECR backward compatibility binds the actual unchanged SG2 lock and only the exact 1.6-to-1.7 SDK manifests',()=>{
 const t=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'ecr-reviewed-legacy-'))),candidate=path.join(t,'candidate'),authority=path.join(t,'authority'),base=ECR_STAGE0405_REVIEW.baseSha
 const historical=p=>execFileSync('git',['show',base+':'+p],{cwd:authorityRoot}),relative='packages/platform-source-hub-contracts/package.json',consumer='apps/sg-runtime/package-lock.json',lockBytes=historical(consumer),currentLock=JSON.parse(lockBytes),before=historical(relative),after=Buffer.from(before.toString().replace('"version": "1.6.0"','"version": "1.7.0"'))
 const write=(root,file,bytes)=>{fs.mkdirSync(path.dirname(path.join(root,file)),{recursive:true});fs.writeFileSync(path.join(root,file),bytes)}
 try{
  for(const root of [candidate,authority]){write(root,consumer,lockBytes);for(const relative of Object.values(LOCAL_PACKAGES)){const p=path.relative(authorityRoot,path.resolve(authorityRoot,'apps/sg-runtime',relative)).split(path.sep).join('/')+'/package.json';write(root,p,historical(p))}}
  write(candidate,relative,after)
  assertLocalPackageSources(candidate,currentLock,authority)
  write(authority,relative,after);assertLocalPackageSources(candidate,currentLock,authority);write(authority,relative,before)
  for(const bytes of [Buffer.concat([after,Buffer.from('\n')]),Buffer.from(after.toString().replace('1.7.0','1.8.0')),Buffer.from(after.toString().replace('1.1.0 || 1.2.0 || 1.2.1','*'))]){write(candidate,relative,bytes);rejection(()=>assertLocalPackageSources(candidate,currentLock,authority))}
  write(candidate,relative,after)
  const altered=structuredClone(currentLock);altered.packages['node_modules/@profitia/platform-source-hub-contracts'].version='1.5.0';rejection(()=>assertLocalPackageSources(candidate,altered,authority))
  write(candidate,consumer,JSON.stringify(altered));rejection(()=>assertLocalPackageSources(candidate,altered,authority));write(candidate,consumer,lockBytes)
  write(authority,relative,Buffer.concat([before,Buffer.from('\n')]));rejection(()=>assertLocalPackageSources(candidate,currentLock,authority));write(authority,relative,before)
  fs.renameSync(path.join(candidate,consumer),path.join(candidate,consumer+'.saved'));fs.symlinkSync(path.join(candidate,consumer+'.saved'),path.join(candidate,consumer));rejection(()=>assertLocalPackageSources(candidate,currentLock,authority))
 }finally{fs.rmSync(t,{recursive:true,force:true})}
})

test('ECR source continuity admits only14 exact routed files and rejects blob, mode, identity and closure drift',()=>{
 const review=ECR_SOURCE_CONTINUITY_REVIEW,files=Object.entries(review.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status})),p={...pr(),number:review.prNumber,changed_files:files.length,base:{...pr().base,sha:review.baseSha},head:{...pr().head,sha:review.sourceSha,ref:review.branch}}
 assert.equal(files.length,14);assert.equal(review.sourceSha,'c537ffb8a8cbef06f45f984d9e3875dee2288505');assert.equal(createHash('sha256').update(JSON.stringify(review.entries)).digest('hex'),'e80e9d028447773f299961688dda7df8c0267ad02b037def894cd353a7fbb231')
 assertArchitectureFiles(p,files);assert.equal(selectCandidate(context(),p,review.sourceSha,{files}),review.sourceSha)
 for(const f of files){assertEcrSourceContinuityReviewEntry(f,'100644 blob '+f.sha+'\t'+f.filename+'\0');for(const mode of ['100755','120000','160000'])rejection(()=>assertEcrSourceContinuityReviewEntry(f,mode+' blob '+f.sha+'\t'+f.filename+'\0'))}
 for(const edit of [a=>a.pop(),a=>a.push(a[0]),a=>a[0]={...a[0],sha:'f'.repeat(40)},a=>a[0]={...a[0],status:'removed'},a=>a[0]={...a[0],previous_filename:a[0].filename},a=>a[0]={...a[0],filename:'apps/economic-calendar-runtime/src/unreviewed.mjs'}]){const bad=structuredClone(files);edit(bad);rejection(()=>selectCandidate(context(),{...p,changed_files:bad.length},review.sourceSha,{files:bad}))}
 for(const edit of [q=>q.number++,q=>q.head.ref='architecture/another-ecr',q=>q.head.ref='sg2/ecr-source-continuity',q=>q.head.repo.full_name='profitia/fork',q=>q.user.login='attacker',q=>q.base.ref='staging']){const bad=structuredClone(p);edit(bad);rejection(()=>selectCandidate(context(),bad,review.sourceSha,{files}))}
 const oldFiles=files.map(f=>f.filename==='scripts/governance/platform-source-hub-foundation.test.mjs'?{...f,sha:'7a1710d795c441cc80a468ce8a4f33191e899f5b'}:f);rejection(()=>selectCandidate(context(),p,review.sourceSha,{files:oldFiles}))
 assert(files.every(f=>!f.filename.startsWith('Canon/')&&!f.filename.startsWith('.github/')&&!f.filename.startsWith('apps/sg-runtime/')&&!f.filename.startsWith('apps/srm/')))
})

test('Newsfeed saved-search review binds only PR969 and its18 exact regular blobs; historical reviews remain unchanged',()=>{
 const review=NEWSFEED_SAVED_SEARCH_REVIEW,files=Object.entries(review.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status})),p={...pr(),number:review.prNumber,changed_files:files.length,base:{...pr().base,sha:review.baseSha},head:{...pr().head,sha:review.sourceSha,ref:review.branch}}
 assert.equal(files.length,18);assert.equal(review.sourceSha,'8fa964a159a468968293337c9d0c79c326cb84e5')
 assertArchitectureFiles(p,files);assert.equal(selectCandidate(context(),p,review.sourceSha,{files}),review.sourceSha)
 for(const f of files){assertNewsfeedSavedSearchReviewEntry(f,'100644 blob '+f.sha+'\t'+f.filename+'\0');for(const mode of ['100755','120000','160000'])rejection(()=>assertNewsfeedSavedSearchReviewEntry(f,mode+' blob '+f.sha+'\t'+f.filename+'\0'))}
 for(const edit of [a=>a.pop(),a=>a.push(a[0]),a=>a[0]={...a[0],sha:'f'.repeat(40)},a=>a[0]={...a[0],status:'removed'},a=>a[0]={...a[0],previous_filename:a[0].filename},a=>a[0]={...a[0],filename:'apps/newsfeed-runtime/src/unreviewed.mjs'}]){const bad=structuredClone(files);edit(bad);rejection(()=>selectCandidate(context(),{...p,changed_files:bad.length},review.sourceSha,{files:bad}))}
 for(const edit of [q=>q.number++,q=>q.head.ref='architecture/another-newsfeed',q=>q.head.ref='sg2/pi-end-to-end-20261110',q=>q.head.repo.full_name='profitia/fork',q=>q.user.login='attacker',q=>q.base.ref='staging',q=>q.head.sha=sha]){const bad=structuredClone(p);edit(bad);rejection(()=>selectCandidate(context(),bad,review.sourceSha,{files}))}
 // Reserved identity cannot fall back to a narrower generic SDK-only candidate.
 const generic=architectureFiles();rejection(()=>selectCandidate(context(),{...p,changed_files:generic.length},review.sourceSha,{files:generic}))
 assert(files.every(f=>!f.filename.startsWith('Canon/')&&!f.filename.startsWith('.github/')&&!f.filename.startsWith('apps/sg-runtime/')&&!f.filename.startsWith('apps/srm/')))
})

// Real Git bytes prove this is only the accepted Newsfeed prefix plus the
// already reviewed ECR test suffix, preserving both owners' work.
test('shared test continuation preserves the accepted main and exact ECR suffix',()=>{
 const file='scripts/governance/platform-source-hub-foundation.test.mjs',read=(sha)=>execFileSync('git',['show',sha+':'+file],{cwd:authorityRoot})
 const previous=read('84544da6be8f5a8cf62b63cdd07dfa4ff6926fdd'),approved=read('a54d313b88a5d477613a17a38ac53e2d32e4dd32'),main=read('ce520b5a3d4ca5f2a48156f8d879ff31f3c874c2'),combined=read('c537ffb8a8cbef06f45f984d9e3875dee2288505')
 assert(approved.subarray(0,previous.length).equals(previous));assert.deepEqual(combined,Buffer.concat([main,approved.subarray(previous.length)]))
 const blob=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')
 assert.equal(blob(combined),ECR_SOURCE_CONTINUITY_REVIEW.entries[file].sha);assert.notEqual(blob(combined),'7a1710d795c441cc80a468ce8a4f33191e899f5b')
})

import {REGISTRATION_SDK_INITIAL_REVIEW as REGISTRATION_SDK_REVIEW,assertRegistrationSdkReviewEntry} from './controlled-package-ci.mjs'

test('Stage I review binds all41 exact owner-routed regular source files and preserves historical CI reviews',()=>{
 const review=REGISTRATION_SDK_REVIEW,files=Object.entries(review.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status})),p={...pr(),number:review.prNumber,changed_files:files.length,base:{...pr().base,sha:review.baseSha},head:{...pr().head,sha:review.sourceSha,ref:review.branch}}
 assert.equal(files.length,41)
 assert.equal(review.sourceSha,'57f175c61ecc205a57a18401bace8037dffd4ff7')
 assert.equal(review.treeSha,'392ade60a03e3874a69d974bd4ae1f72d6cf6c65')
 assert.equal(createHash('sha256').update(JSON.stringify(review.entries)).digest('hex'),'128d0fee007e9fd22050d9c0d192077ae387146bd7b421b5adff3e2ab62e77e6')
 assert.deepEqual(Object.fromEntries(['ARCHITECTURE','SG2','SRM'].map(project=>[project,Object.values(review.entries).filter(e=>e.projectKey===project).length])),{ARCHITECTURE:25,SG2:7,SRM:9})
 assertArchitectureFiles(p,files);assert.equal(selectCandidate(context(),p,review.sourceSha,{files}),review.sourceSha)
 for(const file of files){
  assertRegistrationSdkReviewEntry(file,'100644 blob '+file.sha+'\t'+file.filename+'\0')
  for(const mode of ['100755','120000','160000'])rejection(()=>assertRegistrationSdkReviewEntry(file,mode+' blob '+file.sha+'\t'+file.filename+'\0'))
 }
 for(const edit of [a=>a.pop(),a=>a.push(a[0]),a=>a[0]={...a[0],sha:'f'.repeat(40)},a=>a[0]={...a[0],status:'removed'},a=>a[0]={...a[0],previous_filename:a[0].filename},a=>a[0]={...a[0],filename:'apps/identity-runtime/src/unreviewed.ts'}]){
  const bad=structuredClone(files);edit(bad);rejection(()=>selectCandidate(context(),{...p,changed_files:bad.length},review.sourceSha,{files:bad}))
 }
 for(const edit of [q=>q.number++,q=>q.head.ref='architecture/another-registration',q=>q.head.ref='sg2/registration-bootstrap-stage-i-20261111',q=>q.head.repo.full_name='profitia/fork',q=>q.user.login='attacker',q=>q.base.ref='staging',q=>q.head.sha=sha]){
  const bad=structuredClone(p);edit(bad);rejection(()=>selectCandidate(context(),bad,review.sourceSha,{files}))
 }
 const generic=architectureFiles()
 rejection(()=>selectCandidate(context(),{...p,changed_files:generic.length},review.sourceSha,{files:generic}))
 assert(files.every(f=>!f.filename.startsWith('Canon/')&&!f.filename.startsWith('.github/')&&!f.filename.startsWith('scripts/')))
 // Every original review assertion above still runs. This additional binding
 // admits no generic app path, role, provider policy, installation or release.
})

import {REGISTRATION_SDK_PREVIOUS_REVIEW as reconciledRegistrationReview,REGISTRATION_SDK_PROVENANCE,assertRegistrationSdkRecord,readRegistrationSdkFile} from './controlled-package-ci.mjs'
test('SDK reconciliation preserves the initial41 entries and binds its exact48-file metadata-only successor',()=>{
 const r=reconciledRegistrationReview,files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status})),p={...pr(),number:r.prNumber,changed_files:files.length,base:{...pr().base,sha:r.baseSha},head:{...pr().head,sha:r.sourceSha,ref:r.branch}}
 assert.equal(files.length,48);assert.equal(createHash('sha256').update(JSON.stringify(r.entries)).digest('hex'),'96694ec1cfd285d7972add61a706cade825fbb447e94f265fd3192b4e275790a')
 assertArchitectureFiles(p,files);assert.equal(selectCandidate(context(),p,r.sourceSha,{files}),r.sourceSha)
 assert.equal(Object.entries(REGISTRATION_SDK_REVIEW.entries).filter(([p,e])=>JSON.stringify(e)===JSON.stringify(r.entries[p])).length,37)
 for(const edit of [a=>a.pop(),a=>a.push(a[0]),a=>a[0]={...a[0],sha:'f'.repeat(40)},a=>a[0]={...a[0],status:'removed'},a=>a[0]={...a[0],previous_filename:a[0].filename},a=>a[0]={...a[0],filename:'apps/srm/src/server/unreviewed.ts'}]){
  const bad=structuredClone(files);edit(bad);rejection(()=>selectCandidate(context(),{...p,changed_files:bad.length},r.sourceSha,{files:bad}))
 }
 for(const f of files){assertRegistrationSdkReviewEntry(f,'100644 blob '+f.sha+'\t'+f.filename+'\0');rejection(()=>assertRegistrationSdkReviewEntry(f,'100755 blob '+f.sha+'\t'+f.filename+'\0'))}
})
test('trusted SDK provenance accepts exact data bytes, both immutable predecessors and no runtime opt-in',()=>{
 const text=fs.readFileSync(path.join(authorityRoot,'Canon/evidence/2026-11-11-registration-sdk-ci-reconciliation-review.md'),'utf8'),start=text.indexOf('<!-- registration-sdk-fixture -->'),tail=text.slice(start),match=/\x60\x60\x60json\n([\s\S]*?)\x60\x60\x60/.exec(tail)
 assert(match);const bytes=Buffer.from(match[1]),record=JSON.parse(bytes),hash=b=>createHash('sha256').update(b).digest('hex')
 const files={SG2:'apps/sg-runtime/operation-integration.json',SRM:'apps/srm/operation-integration.json'},historicalReceipts={},receipts={}
 for(const [project,p]of Object.entries(files)){
  historicalReceipts[project]=execFileSync('git',['show',REGISTRATION_SDK_PROVENANCE.previousSourceSha+':'+p],{cwd:authorityRoot})
  receipts[project]={...JSON.parse(historicalReceipts[project]),sdkSourceContinuations:[{schemaVersion:'1.0',acceptanceId:'organisation-bootstrap-v1',taskId:REGISTRATION_SDK_PROVENANCE.bindings[project].taskId,targetEnvironment:'development',previousReceiptSha256:hash(historicalReceipts[project])}]}
 }
 const maps=Object.assign({},record.sourceDigests,record.compatibilityTestSourceDigests,record.preservedSourceDigests,...Object.values(record.consumerSourceDigests)),options={digestForPath:p=>maps[p],receipts,historicalReceipts}
 assert.equal(assertRegistrationSdkRecord(bytes,options).acceptanceId,'organisation-bootstrap-v1')
 assert.equal(adoptedOperationContract(receipts.SG2).sourceDigest,REGISTRATION_SDK_PROVENANCE.operationSourceDigest)
 rejection(()=>assertRegistrationSdkRecord(Buffer.concat([bytes,Buffer.from('\n')]),options))
 rejection(()=>assertRegistrationSdkRecord(bytes,{...options,digestForPath:p=>p==='packages/platform-contracts/src/operation-context.mjs'?'0'.repeat(64):maps[p]}))
 for(const mutate of [r=>delete r.SRM.sdkSourceContinuations,r=>r.SG2.sdkSourceContinuations[0].taskId='wrong-owner',r=>r.SRM.sdkSourceContinuations[0].previousReceiptSha256='0'.repeat(64),r=>r.SG2.sdkSourceContinuations.push({...r.SG2.sdkSourceContinuations[0]}),r=>r.SG2.automaticProductDeployment=true]){
  const changed=structuredClone(receipts);mutate(changed);rejection(()=>assertRegistrationSdkRecord(bytes,{...options,receipts:changed}))
 }
 rejection(()=>assertRegistrationSdkRecord(bytes,{...options,historicalReceipts:{...historicalReceipts,SG2:Buffer.from('{}')}}))
})
test('trusted SDK source reads reject traversal, symlinks, non-files and oversized sources',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'registration-ci-files-'))
 try{
  fs.writeFileSync(path.join(root,'regular.json'),'{}')
  assert.equal(readRegistrationSdkFile(root,'regular.json').toString(),'{}')
  fs.symlinkSync(path.join(root,'regular.json'),path.join(root,'link.json'))
  fs.mkdirSync(path.join(root,'nested'));fs.symlinkSync(path.join(root,'nested'),path.join(root,'linked-directory'))
  fs.writeFileSync(path.join(root,'large.json'),Buffer.alloc(1024*1024+1))
  for(const name of ['../outside.json','/etc/passwd','nested/../regular.json','link.json','linked-directory/file.json','nested','large.json','bad'+String.fromCharCode(92)+'path'])rejection(()=>readRegistrationSdkFile(root,name))
 }finally{fs.rmSync(root,{recursive:true,force:true})}
})

import {REGISTRATION_SDK_COMPLETE_REVIEW as completeRegistrationReview} from './controlled-package-ci.mjs'
test('owner-approved Stage I successor admits exactly59 routed files while preserving41 and48 reviews',()=>{
 const r=completeRegistrationReview,files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status})),p={...pr(),number:r.prNumber,changed_files:files.length,base:{...pr().base,sha:r.baseSha},head:{...pr().head,sha:r.sourceSha,ref:r.branch}}
 assert.equal(files.length,59)
 assert.equal(r.sourceSha,'23954edbc65b8b404e7491f3bda56b8877b72864')
 assert.equal(r.treeSha,'3907ddec3ec7bda18329a3e8db3d93c5515ceba4')
 assert.equal(createHash('sha256').update(JSON.stringify(r.entries)).digest('hex'),'6894754702e205691a42c4b32b678169d36d341cf00845d6e2eed54c19e1ec65')
 assert.deepEqual(Object.fromEntries(['ARCHITECTURE','SG2','SRM'].map(project=>[project,Object.values(r.entries).filter(e=>e.projectKey===project).length])),{ARCHITECTURE:28,SG2:17,SRM:14})
 assert.equal(Object.entries(reconciledRegistrationReview.entries).filter(([p,e])=>JSON.stringify(e)===JSON.stringify(r.entries[p])).length,35)
 assert.equal(Object.keys(r.entries).filter(p=>!Object.hasOwn(reconciledRegistrationReview.entries,p)).length,11)
 assertArchitectureFiles(p,files);assert.equal(selectCandidate(context(),p,r.sourceSha,{files}),r.sourceSha)
 for(const file of files){
  assertRegistrationSdkReviewEntry(file,'100644 blob '+file.sha+'\t'+file.filename+'\0')
  for(const mode of ['100755','120000','160000'])rejection(()=>assertRegistrationSdkReviewEntry(file,mode+' blob '+file.sha+'\t'+file.filename+'\0'))
 }
 for(const edit of [a=>a.pop(),a=>a.push(a[0]),a=>a[0]={...a[0],sha:'f'.repeat(40)},a=>a[0]={...a[0],status:'removed'},a=>a[0]={...a[0],previous_filename:a[0].filename},a=>a.push({filename:'apps/srm/app/login/unreviewed.tsx',sha:'f'.repeat(40),status:'added'}),a=>{const i=a.findIndex(f=>f.filename==='apps/srm/app/login/porr-account.tsx');a[i]={...a[i],sha:'f'.repeat(40)}}]){
  const bad=structuredClone(files);edit(bad);rejection(()=>selectCandidate(context(),{...p,changed_files:bad.length},r.sourceSha,{files:bad}))
 }
 for(const edit of [q=>q.number++,q=>q.head.ref='architecture/another-registration',q=>q.head.repo.full_name='profitia/fork',q=>q.user.login='attacker',q=>q.base.ref='staging',q=>q.head.sha=sha]){
  const bad=structuredClone(p);edit(bad);rejection(()=>selectCandidate(context(),bad,r.sourceSha,{files}))
 }
 assert(files.every(f=>!f.filename.startsWith('Canon/')&&!f.filename.startsWith('.github/')&&!f.filename.startsWith('scripts/')))
})
test('complete59 SDK provenance pins its new predecessor without rewriting older receipt history',()=>{
 const text=fs.readFileSync(path.join(authorityRoot,'Canon/evidence/2026-11-11-registration-sdk-ci-complete-review.md'),'utf8'),start=text.indexOf('<!-- registration-sdk-fixture -->'),match=/\x60\x60\x60json\n([\s\S]*?)\x60\x60\x60/.exec(text.slice(start))
 assert(start>=0&&match)
 const bytes=Buffer.from(match[1]),record=JSON.parse(bytes),hash=b=>createHash('sha256').update(b).digest('hex')
 const digest=hash(bytes),previous='b2fccbb8b9132a63c2c39507a1ebc838cf6228e1'
 assert.equal(digest,'020b9db676804688ce1758865084d2af02c42af169ede00c265432422e4d993e')
 assert.equal(REGISTRATION_SDK_PROVENANCE.recordPredecessors[digest],previous)
 assert.equal(record.previousSourceSha,previous)
 assert.equal(REGISTRATION_SDK_PROVENANCE.previousSourceSha,'f8f6340ab1ac862a584352f86988dde199172b37')
 assert.deepEqual(REGISTRATION_SDK_PROVENANCE.recordDigests.slice(0,3),['66c07a72cd3817f17eca8243697a633106cc79caa2e2e8a19b1d7a74e0e4d3f1','a0ebdd9af086aba27d025aa821b2c22d43551e997dfa0642c0c59aac11cc4ac5','020b9db676804688ce1758865084d2af02c42af169ede00c265432422e4d993e'])
 assert.equal(Object.keys(record.sourceDigests).length,155)
 assert.equal(Object.keys(record.compatibilityTestSourceDigests).length,7)
 assert.equal(Object.keys(record.preservedSourceDigests).length,15)
 assert.equal(Object.keys(record.consumerSourceDigests.SG2).length,16)
 assert.equal(Object.keys(record.consumerSourceDigests.SRM).length,13)
 const files={SG2:'apps/sg-runtime/operation-integration.json',SRM:'apps/srm/operation-integration.json'},historicalReceipts={},receipts={}
 for(const [project,p]of Object.entries(files)){
  historicalReceipts[project]=execFileSync('git',['show',previous+':'+p],{cwd:authorityRoot})
  const old=execFileSync('git',['show',REGISTRATION_SDK_PROVENANCE.previousSourceSha+':'+p],{cwd:authorityRoot})
  assert.deepEqual(historicalReceipts[project],old)
  receipts[project]={...JSON.parse(historicalReceipts[project]),sdkSourceContinuations:[{schemaVersion:'1.0',acceptanceId:'organisation-bootstrap-v1',taskId:REGISTRATION_SDK_PROVENANCE.bindings[project].taskId,targetEnvironment:'development',previousReceiptSha256:hash(historicalReceipts[project])}]}
 }
 const maps=Object.assign({},record.sourceDigests,record.compatibilityTestSourceDigests,record.preservedSourceDigests,...Object.values(record.consumerSourceDigests)),options={digestForPath:p=>maps[p],receipts,historicalReceipts}
 assert.equal(assertRegistrationSdkRecord(bytes,options).previousSourceSha,previous)
 assert.equal(adoptedOperationContract(receipts.SG2).sourceDigest,REGISTRATION_SDK_PROVENANCE.operationSourceDigest)
 for(const map of [record.sourceDigests,record.compatibilityTestSourceDigests,record.preservedSourceDigests,record.consumerSourceDigests.SG2,record.consumerSourceDigests.SRM])
  for(const name of Object.keys(map))rejection(()=>assertRegistrationSdkRecord(bytes,{...options,digestForPath:p=>p===name?'0'.repeat(64):maps[p]}))
 for(const edit of [r=>r.previousSourceSha=REGISTRATION_SDK_PROVENANCE.previousSourceSha,r=>r.defaultRootImplementation='1.0.0-candidate.21',r=>r.runtimeOptedIn=true,r=>r.sqlInstalled=true,r=>r.permissionsChanged=true,r=>r.providerCallsPerformed=true,r=>r.deploymentPerformed=true]){
  const bad=structuredClone(record);edit(bad);rejection(()=>assertRegistrationSdkRecord(Buffer.from(JSON.stringify(bad)+'\n'),options))
 }
 rejection(()=>assertRegistrationSdkRecord(Buffer.concat([bytes,Buffer.from('\n')]),options))
 for(const edit of [r=>r.SG2.sdkSourceContinuations[0].previousReceiptSha256='0'.repeat(64),r=>r.SRM.sdkSourceContinuations[0].taskId='wrong-owner',r=>r.SRM.projectKey='SG2',r=>r.SG2.automaticProductDeployment=true]){
  const bad=structuredClone(receipts);edit(bad);rejection(()=>assertRegistrationSdkRecord(bytes,{...options,receipts:bad}))
 }
 rejection(()=>assertRegistrationSdkRecord(bytes,{...options,historicalReceipts:{...historicalReceipts,SRM:Buffer.from('{}')}}))
})

import {PRIVATE_RECURRING_REVIEW,PRIVATE_RECURRING_PROVENANCE,assertPrivateRecurringReviewEntry,assertPrivateRecurringRecord,privateRecurringProofContract,assertPrivateRecurringProvenance} from './controlled-package-ci.mjs'
const recurringFixtureBytes=Buffer.from('ewogICJzY2hlbWFWZXJzaW9uIjogIjEuMC4wIiwKICAic2NvcGUiOiAiUFJJVkFURV9SRUNVUlJJTkdfU09VUkNFX0FDQ0VQVEFOQ0UiLAogICJwcmV2aW91c1NvdXJjZVNoYSI6ICIxNDFjYzU1OTA2M2M0M2NlZmE5OTFhY2I5MjYwYjMyYWM1YjkyNjE1IiwKICAiYXV0aG9yaXR5TWFpblNoYSI6ICI3MzYzOTZlNjgxOGMzNGJmNTg4ODk2Zjk0MzVhYmMzODk4ODllZDkyIiwKICAidGFza0lkcyI6IHsKICAgICJBUkNISVRFQ1RVUkUiOiAiQVJDSC1QSS1SRUNVUlJJTkctRTEtMjAyNjExMTEiLAogICAgIlNHMiI6ICJTRzItUEktUkVDVVJSSU5HLUUyRS0yMDI2MTExMSIsCiAgICAiU1JNIjogIlNSTS1QSS1SRUNVUlJJTkctU0RLLTIwMjYxMTExIgogIH0sCiAgInBsYXRmb3JtVmVyc2lvbiI6ICIxLjM2LjAiLAogICJsZWdhY3lJbXBsZW1lbnRhdGlvbiI6ICIxLjAuMC1jYW5kaWRhdGUuMTYiLAogICJvcHRpb25hbEltcGxlbWVudGF0aW9uIjogIjEuMC4wLWNhbmRpZGF0ZS4yMiIsCiAgImNpY1ZlcnNpb24iOiAiMS42LjAiLAogICJzb3VyY2VEaWdlc3RzIjogewogICAgImFwcHMvYXJjaGl0ZWN0dXJlLWxhYi9lY3Itc3RhZ2UwMy1zZGstY29tcGF0aWJpbGl0eS5tanMiOiAiZTgxNTUyMjcyNDU0OTgyOWVlZjgzMjI4ZmMzNWY5NjAzNzFjMDJlM2Y5NWI5YzE4ZTNhMzEzZmRjMDk0NjBlYSIsCiAgICAiYXBwcy9hcmNoaXRlY3R1cmUtbGFiL3Rlc3QvcGF5bG9hZC1jYXB0dXJlLXB1YmxpY2F0aW9uLnRlc3QubWpzIjogIjlmMDBhOTYxMzRiYmYzMzk3Mzg3OTNmNzk1OTdiOTYyZjdjMzYwMWZjMmY1ZTBiM2UwYjM0ZDZhOGFmOWRjMDEiLAogICAgImFwcHMvYXJjaGl0ZWN0dXJlLWxhYi90ZXN0L3ByaXZhdGUtcmVjdXJyaW5nLXNvdXJjZS50ZXN0Lm1qcyI6ICJhNmFkNjYxMDI0OTc0ODEzZmU3OTA2MjdlZTk1MGI2YTQxOGUyNmM3MDhlODkwMDJlZjRmNWU4MmQ1ODRlNmJmIiwKICAgICJhcHBzL2FyY2hpdGVjdHVyZS1sYWIvdGVzdC9zZGstY29tcGF0aWJpbGl0eS50ZXN0Lm1qcyI6ICJiZWEyODFhYzU3NjIzMTMxMjQxYmVkNmRhNjZkYTQ0ZjJmYzVhZWNjMzBiNzk0M2I3NmNkNDI2YjNiYzEyOGRmIiwKICAgICJhcHBzL2Rhc2hib2FyZC1wcmV2aWV3L3BhY2thZ2UtbG9jay5qc29uIjogImYxZmI3ZjRmZWE2NGYxYjJkYTc1YzExZGJlYzkyN2Q4N2YzNzZiNzZiZjRkOTUxOTBhNzJkZDNlOTM2MDBhZDUiLAogICAgImFwcHMvZWNvbm9taWMtY2FsZW5kYXItcnVudGltZS9wYWNrYWdlLWxvY2suanNvbiI6ICJjYzM2NDk5YmJhY2JmZjgzZGRmZGIyOTlkMmM1YWRkMjQxZjhmNmZlYjExZWZiYzdiYWQ5MzJhM2I0ZGUzOTNkIiwKICAgICJhcHBzL2lkZW50aXR5LXJ1bnRpbWUvcGFja2FnZS1sb2NrLmpzb24iOiAiNmY1MDM3OGNlNzFkYTk2ZjVkMDdkMzFkZDE1NmU1MTJiMGRmNDVhMmI2YzlhOGM4YzQ1Zjk4OTBmMTQ2YjVlNyIsCiAgICAiYXBwcy9pZGVudGl0eS1ydW50aW1lL3NyYy9odHRwLWhhbmRsZXIudHMiOiAiZTRlYjhkN2M2NDkzNDAxMTRjM2RlNzFmYTE5MzYyZmZlZjhjY2Q0NGY0ZDdhMzU1ZDc0ZWI0OWQxMGRmMzIzZSIsCiAgICAiYXBwcy9pZGVudGl0eS1ydW50aW1lL3NyYy9tYWlsZ3VuLWRlbGl2ZXJ5LnRzIjogIjU4YTMwNTI2NTE5YzRjMWQ2YzJlYmRhNjk2MGQyMTY0NDhkOTE5NDYxM2RmODc0NzY0ZWUwMmY4Nzc3YTFiOTAiLAogICAgImFwcHMvaWRlbnRpdHktcnVudGltZS9zcmMvbWFpbi50cyI6ICI3Mzc5NjZmY2RjNjQxNmJlYzczMmE1MzU1ZjUwMjRjNjMwZGIwNjY5M2QyNTQ1NWExMGJlNTc1ZmNlYjYwN2Y1IiwKICAgICJhcHBzL2lkZW50aXR5LXJ1bnRpbWUvc3JjL25vZGUtc2VydmVyLnRzIjogIjgyNmY2NzQ2ZDRiNTk5MWU1NjNhYzUxZTVlZDNkM2E1YTY3ZDlhNzNlN2NkOTI0NzEzODhlZTM0NGFmMzQ0NzYiLAogICAgImFwcHMvaWRlbnRpdHktcnVudGltZS9zcmMvcmVwb3J0LWVtYWlsLnRzIjogIjM4OWUyYzRhZjQwNDU5ZDRlMzBmMWI0YjRlN2IxODFhZmU2YWVhMjI2NGRlZDAyYWQ0NjAwZWM0ODAxNzNiMDIiLAogICAgImFwcHMvaWRlbnRpdHktcnVudGltZS90ZXN0L3JlcG9ydC1lbWFpbC50ZXN0Lm1qcyI6ICJhMjY5OWMzMzk0NGU5MzhlYWVhNTdjZjhiYmVhZjU3NzRiM2JhOGNiMTRiMmU2ZmQxZWIxM2U1ODU3OTViMTI5IiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvcGFja2FnZS1sb2NrLmpzb24iOiAiMTZiYmMzYTU3MzMwMzY2OTE1NjI4ZWQwNThkNGMyMGMwMDAxZmMxZmM5MjRkYTkyZmI5OWY0ZjYxNWU0N2Y2OSIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3BhY2thZ2UuanNvbiI6ICI0NmM3ZTkxZGU5NDExYTNlZDRiYTg3NDljYTJmYjY0M2I0MDVkOGY2ZWE3NzdlYjFmNTllNjJjZDA4N2QxY2NkIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc2NyaXB0cy9taWdyYXRlLXJlY3VycmluZy5tanMiOiAiMDE0NTZjOTgyMzNhYWY4ZWZkYWIyMjkwMDdlYjdmYjE4NmVhZGYyMWI1MTVhMTM4MGYzODY5MTVjZjk5ZTQ2YiIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NxbC8wMDQtcmVjdXJyaW5nLXN1YnNjcmlwdGlvbnMuc3FsIjogImI2ZGIyYWMzYzE4ZmUwYTE1YzY2ZDcxNzdiNzBmNjhkNjZhMGQzZDJiODQ3ZGUyMzdlMDFlNDc4NTM4NmM3NzgiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS9zcWwvMDA1LXJlcG9ydC1kZWxpdmVyeS5zcWwiOiAiMzYxM2MzOWRmOGQ0OTRhMzNlMTM1YjFkOTI1MTMxYWE1Y2FlNDA0OGU0NmU3YzE3OTdiYTUyODI1NGExNmRjMSIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NyYy9ob3N0Lm1qcyI6ICI0NDFhMjZjM2RiOTVmMDgyNDY5OTJlZmQxNmIwMDc4ZmNiNzA5MGM0NmM4ZTY1MDE0NTFhNjgyOGIxY2UxYzYzIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc3JjL3JlY3VycmluZy5tanMiOiAiOWYyMTQ0MTlhYTM2NzQ1MzE4ODM2NDY4MDFhYjg1Zjk0MDVjY2I0NjMwNDVhNDFkOTVmODU5ODAyMzU5YmUwYyIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NyYy9ydW5uZXIubWpzIjogImM5ZjhiN2YyYTk1MThmOWJiZmZjMWVhNjE0OWQxZWM5OTgxZGI3OTc0NDg4YjhiNDQ3MmIwOTE4ZDM2OWJhYmQiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS9zcmMvcnVudGltZS5tanMiOiAiMzM5MzkyZmQ2ZGRjNjgwZWMzNzhlMjgxNGZlMDU0OWJhZTAyZmFmZTc5OGIxNGM5NjRjNDZiMjFlM2QzZDQ3OCIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NyYy9zdG9yZS5tanMiOiAiOTQ5OTRkZjZhMDIzN2VjNjA0NDQ4N2ZlZjQxMmE3NTVjZjBiZjM3ZTBhOTAyMGU5OTZjODNhNTQ4MGU4MWJkMyIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NyYy9zdWJzY3JpcHRpb24tYXBpLm1qcyI6ICI2OWY5ODYxOTkyOTRkMzVkZGQ5OTQyN2QzMjAyNWFhMmIwN2RhOWZiZmI3OTgxMjk0ZDIwMTcyNWU5YzM4ODY0IiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc3JjL3N1YnNjcmlwdGlvbi1zdG9yZS5tanMiOiAiZGVjYzQ0NTM0OTAzMjIzNzMwNTk4YTYxZjJiYTNjZDVhZGI5ZDMwOTVjZDEyMWFmZDJlYzVmNGUzM2Q1ZWE2MSIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NyYy9zdWJzY3JpcHRpb25zLm1qcyI6ICJjODQzZTg2N2NlMmViMDYzZDk3OTlhYWU3OWViNDg2MmYyMTdmM2NjYzI0NGZjYmJlMjViMzU4ZTY5YWFmZmEzIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvdGVzdHMvcmVjdXJyaW5nLXN1YnNjcmlwdGlvbnMudGVzdC5tanMiOiAiYTY0OTY4NTNmOGRhZmNhOGRkODQ0NjE4OWYxMjU3NjA1YmFhNTY2N2I1ODY1NDA0OThhODNhYzJlMGM0ZWM4YSIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3Rlc3RzL3JlcG9ydC1kZWxpdmVyeS50ZXN0Lm1qcyI6ICJkMzE5MmRjM2I3MGY3YTcwZDdjM2I3MzEyN2Y1OTU5ZTgxZGMwODA1ZTcwMzgwMDEwMjU3ODkxYWQ2N2JlYjU2IiwKICAgICJhcHBzL21hcHMtcnVudGltZS9wYWNrYWdlLWxvY2suanNvbiI6ICI2NTc4ZmU4N2IxMzM2MzNkMTg5MzBiMzEzZWUyYTlhYzk3MWRjZWZmMTA4ODA5ZmQyYmQwOGZmNGUwZmM2Y2QyIiwKICAgICJhcHBzL21hcHMtcnVudGltZS90ZXN0L2VtYmVkLnRlc3QubWpzIjogIjNjZWIzNGRmOTc2NTk1ZjY4Y2NlMTU2ZGM2ZjA4Y2JhMTk5YWFiZGU3ZjQwYjdiOWU3NjQ2YzZkMjFkNDAzZmUiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9kb2NzL3ByaXZhdGUtcmVjdXJyaW5nLWRldmVsb3BtZW50LnBsLm1kIjogIjkyOTBhMTI1NmYyYTIxOWQ1MDkwNGU4NTk1YTdlY2YxZWI5YWRkOWZkNGZjOWY3N2IyMDVhMzQ0YmVkNjY3ODUiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9taWdyYXRpb25zLzAwNC1yZWN1cnJpbmctbW9uaXRvcmluZy5zcWwiOiAiZjFiOWFhZmEzN2Q2MmI5ZTgyNWI3ZjE4ZmI2ODEwZjdlNjFkYjM3ZmI3NWY0MzUzMTZmNjk3NWY2MGY4NDY3MSIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3BhY2thZ2UtbG9jay5qc29uIjogIjI3ZjYyYjRjN2JjMjMyZWFhYmVlOGIxMGQ3Zjk4MWUzMWMwOTc3MjA5NWM5MzUwNzQ0NjViOTg5ZTc4ZWYwYjgiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9wYWNrYWdlLmpzb24iOiAiMzM0ZjkzMTllOTZjZGJmYTRiOTljNDllZDM1NDljNjEyYzgxYTVmOTBhZTM4MTZhZmQzODA1NDY4NzE4NmFjMSIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3NjcmlwdHMvbWlncmF0ZS5tanMiOiAiMTBlOWZjMWZhMTBhNmU4MWY0NzA2Zjk4OTc4MGIzOWRjMDU2YWE1ZDgwYmYyNjY0OTQ5ODFlMDgxY2JlYWI0NSIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3NyYy9jb25maWcubWpzIjogIjE5YmMyODkxYmNjZTM3YTFkM2I1NjY5MjNhZTY3NjZmZGNhZjRkZjk4YWU0NTJjMzcwNGRkNTI3ZWQ5ZDU5ZWMiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9zcmMvbWFpbi5tanMiOiAiMTA1ODAxZWVmN2U1YmVlYjc1NDVhNDVmN2JlZmFlMGU5MTdiMTM5N2IzMjA0NGIxMWJlODk3ZDUzOGJiYzE0ZiIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3NyYy9yZWN1cnJpbmcubWpzIjogIjgzNDIyOWM2Mjg1NDdmMDZhZThjNjcxZGY0ZTNiZThlZDc0MTYxZWMwM2QyMmNmZjljZDdjYjEwOTM2MjhlNTEiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9zcmMvcmVwb3NpdG9yeS5tanMiOiAiNWQ2NTA3N2QxMzI4ZDI4MDFiZjA5MDFkZTk5ZGMxYTllOGRlMTc0MzdiOTRmNjRjNjNjMjFiNmU4ZDY3ZjA5MiIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3NyYy9zZXJ2ZXIubWpzIjogIjMwYmUwYmIwNDU5NTQ2MTRiMGYyYzkxN2I5ODk2ZGUxYmRmN2ZjNWVkOWRjN2Q1OGRhMGY0OGFlYjFkZjI3ZTciLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9zcmMvc291cmNlLWh1Yi1jbGllbnQubWpzIjogIjU1OWM1Y2YxZjI3M2E4M2I0YTI5N2FmM2U1OTU3NmQ0Mjg0Y2Y4YzE5MmMzNTRiMTZhYTQwZDMyZWNlNWM1ZDAiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9zcmMvd29ya2VyLm1qcyI6ICIwYmI3Yjk1NmY2YWY5MzY3N2NkM2JkMDE4NjFmMTFkNWI1ZjQ3YzJlMTMxNzExNzZlM2VhZTdkMTRmNjEzNGM2IiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvdGVzdC9hc3Npc3RhbnQtY29udGV4dC50ZXN0Lm1qcyI6ICJlOGExZWRiYjhjMjRlZDE2MmQ3M2VmYjczNzYzMDIyYmNiOTI0MTMyNTFkNTg4YTA1ZDg2YTJjNjQxOWY2Y2EwIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvdGVzdC9yZWN1cnJpbmctbW9uaXRvcmluZy50ZXN0Lm1qcyI6ICJlOTk5MDQ1NzMyNjY2NThlODQ1MGVlZmU2Mjk1Y2ViYWY0ZDZmZjI5Njk2MGYzYzkxNGZhN2YxOWRjMGUyOWE5IiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvdGVzdC9ydW50aW1lLnRlc3QubWpzIjogIjllNDBjMDMxZTA0ODRhOGI4ZWJlNjczZDQyNzQ2NzQyM2QxZDg5ZTk4YTU0OGE4YTQ4ZWZkYmZhMjY3YzY3ZTEiLAogICAgImFwcHMvcGFja2FnZS1saW1pdHMvcGFja2FnZS1sb2NrLmpzb24iOiAiN2Y5ODgwOGY3Zjg5NzMwYzQxYzVkMDQ3NjM4YzYwNWExNzVjY2RhOGJmYmQyNzcyNjA5NTQ5ZGY3OWU1ZmQ2ZCIsCiAgICAiYXBwcy9wYWNrYWdlLWxpbWl0cy9zY3JpcHRzL2NpLXByb29mLm1qcyI6ICI4YTM4MjgxMzc3OGNmNjNjMGQyYmExMGY1MjUwMzE1N2YzNGI5NWIwZjVmMDYwM2NjMzk2ZGVhZDBjZTc1NzM4IiwKICAgICJhcHBzL3BsYXRmb3JtLXNvdXJjZS1odWIvcGFja2FnZS1sb2NrLmpzb24iOiAiZDg5MWIxYjY2Njg2OGFlODZkNzJjNmI1ZjYxOWE5MzU4NDRmNzcwMGRmMDA5MTcyMzU2NzdiNmRmOWU0ZmI0MSIsCiAgICAiYXBwcy9wbGF0Zm9ybS1zb3VyY2UtaHViL3NjcmlwdHMvY2ktcm91dGluZy5tanMiOiAiOWE2YmY5YWM5ZjI0MTQzMTJlYjI4OWM5YzVlNzZkNGNkZThhNDI3MWNlMGNhNGMzZDg0MWZlMjFjNjJlNDYxZCIsCiAgICAiYXBwcy9wbGF0Zm9ybS1zb3VyY2UtaHViL3Rlc3QvY2ktcm91dGluZy50ZXN0Lm1qcyI6ICJkMzBmYzFiYzMyMGU5NDk4NzJkZDhiN2E2ZDU5MmYwZjc2ODhmMjhjZDRjZTI4NGMzOWFlYzQ2OWQwOWU3M2U5IiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvYXNzaXN0YW50LWVjci1wcmVjaXNpb24taW50ZWdyYXRpb24uanNvbiI6ICJhMDE3YzJiOTcxZTNjNzI2MDY4NDcyNjQxNTA3MTVjOTgzZmE5NDgzNTM3ZDI2YmU5MDE0NGE2NGUwMzc3ZWU3IiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvY29tcG9uZW50cy9hcHBzaGVsbC9hcHBzaGVsbC1kYXNoYm9hcmQudHN4IjogIjJmZmI0YTA4MDIxMzZhM2E1ZmU5NTdlMTZkMGYyNDU4NjE5ODBlZWVkZGRkM2MwNGIyNTcxNTM0MTk2MmQ4NzYiLAogICAgImFwcHMvc2ctcnVudGltZS9jb21wb25lbnRzL2FwcHNoZWxsL2Fzc2lzdGFudC1jb252ZXJzYXRpb24tdHJhbnNwb3J0LnRzIjogIjljN2FkNDgyNmE3NGViYzIyNmYxOGI5MjJmMjQ4NGUyNTYxNjkyZjNmMjdlY2FlOGY5NzM2Y2NlOWNlM2UwNTUiLAogICAgImFwcHMvc2ctcnVudGltZS9jb21wb25lbnRzL2FwcHNoZWxsL2Fzc2lzdGFudC1zY3JlZW4tY29udGV4dC50cyI6ICJkNjA4M2I2NmJmY2YwZjU5MzE0MzJmYWI2YzEwYTUyZjg0YWI1MGEwMTMxNGI1ZjQxMDIzMDk4NmYzNTRkYmVhIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvY29tcG9uZW50cy9wcm9jdXJlbWVudC1pbnNpZ2h0cy9yZXBvcnRzLnRzeCI6ICIzN2RmOThiZDcwM2RkMzBiYzgyYzBjZDFiMmNlYWNjNDdlZGNiMzZjMWUwNjljZGUyZDNmOTg3MjBhNWY3OTYzIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvY29tcG9uZW50cy9wcm9jdXJlbWVudC1pbnNpZ2h0cy93b3Jrc3BhY2UudHN4IjogIjI2NDQyOWE0MjY3YzU5MTgzMWIzNGQxZmEyMjg2ZmM1ZWVhZmM5YTcwNjU2ZDM4MjA3NmE1NTE1ZjU1MjMzNmEiLAogICAgImFwcHMvc2ctcnVudGltZS9saWIvYXNzaXN0YW50L2NvbnRleHQtc2VsZWN0aW9uLnRzIjogImVkZWJhOTlkNGExNTM3MDU5ZGQ3YWFjOGZkMjJhYzkyY2E2NjBiYjk0OGM2ZjJlMmNmNWQzNTU1M2YxMDYwMTEiLAogICAgImFwcHMvc2ctcnVudGltZS9saWIvYXNzaXN0YW50L2NvbnZlcnNhdGlvbi50cyI6ICJhNzA2MzBiMGQ5YmJjNjMxZTkxMjhkNTFhNTdlOTRlNWEzODRmYzRkMjQ5OTE1ZDE0MjE1ZTIzNzY1YmU2NzM5IiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvbGliL2Fzc2lzdGFudC9zb3VyY2VzLnRzIjogIjUwN2IyOGE1Mjc0MzQxMmQxMGNiMTI5NjJiODY3ODc5Y2Y2MjlmY2JkMjg0NjQ4MzI2ZWQ1ZWE2MTcxMjQzMTAiLAogICAgImFwcHMvc2ctcnVudGltZS9wYWNrYWdlLWxvY2suanNvbiI6ICIzYThkMTQ0NDdlMjFmYTlhYjg3OWRjZDAwOTRiNWQ4YzQ0MDExOTZkMmRiNjMyYmMzOTU0MGVkNjZlODQ0MGRlIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvcGFja2FnZS5qc29uIjogIjA3ODhkZWEwOTZiOGE1ZjE0MTFkMWYxNTJjNzc0OTBhY2VkMzgzNGYxNzcwZGE4YzlkMjYxNjdiYzA3M2FkMGEiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9hc3Npc3RhbnQtZWNyLWludGVncml0eS5tanMiOiAiNzkxMzAzYjcxMTFjZGYzNGRhYmFmZjU4YzdjNzViMWY2NjAyMzA0NjgxNWViM2FmNjA1ODU4MzkyZDIxNzhlZiIsCiAgICAiYXBwcy9zZy1ydW50aW1lL3Rlc3RzL2Fzc2lzdGFudC1lY3ItaW50ZWdyaXR5LnRlc3QubWpzIjogIjVkYjA5MmM3M2Y5MTkyNjA0ZDdmZmFiY2RmN2Q3Yjk3ZjVmZDgwZGMyM2MwMjAxNmFkYTMxOGZmZTg5NTg4ZTUiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9hc3Npc3RhbnQtZWNyLXByZWNpc2lvbi1pbnRlZ3JpdHkubWpzIjogImI2MjBiZDAzZGZhNWQwNjUxMzk5NzFkM2QxOTgzNTY0Y2NkMmI3ZjE3MTlhYWE4ZDZiMzY3ZmU5ZGQ4MmFjMmUiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9vcGVyYXRpb24tY29udGV4dC50ZXN0Lm1qcyI6ICJmYTBjODVhZmZlNjI3YWRjZTM3YmQ0OWVjNjY2ZjJiMmFmM2NkOWRmYjhkNmFkNDk5MWUyYzNkNDZkODFkYjYwIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvdGVzdHMvcGNpLXNtYXJ0LWludGVncml0eS50ZXN0Lm1qcyI6ICIwNWM2MjFjOTQwNDNlMmY0MmQxYWUzNWJjYTQ0ZjM1NDUxY2FiZThiY2M5MWQxNjg0OGRmZmVhYjNhNjc1ZGFjIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvdGVzdHMvcHJvY3VyZW1lbnQtaW5zaWdodHMtY29udGV4dC50ZXN0LnRzIjogIjE1OGI5Yzg2ZTM0MDRlZTBhNGJkMjcyZjA5ZjZjZmJjY2UwNzg1NmI0OWU3OWZjNzNjZmQ3OTU0NmYxODZjNDAiLAogICAgImFwcHMvc3JtL2FwcC9sb2dpbi9wb3JyLWFjY291bnQudHN4IjogIjU1NDNjMWI5YTFmOGFmM2MxM2ZiOWZmYmNiMDg0ZDM3ZWFjYTM1YjJiOThmYTY5NGY3NWE5MDcxZTE2MmU5ZjYiLAogICAgImFwcHMvc3JtL2RlcGxveW1lbnQvcm9vdC1hdG9taWMtY2xhaW0tdGFyZ2V0cy5qc29uIjogIjY1MWY3ODk2MDcyYjgyMGZlYmU4YWM0Yzk5MzQxMjQ4YmQxZjVlOTZhOWQ1ODZmNTFhZmQ4YTJmOWQ5MDRkYTMiLAogICAgImFwcHMvc3JtL3BhY2thZ2UtbG9jay5qc29uIjogImJjYzM3NjFjZTA0NjA3MWVlNzlhOTZhYTU4NWY0ODYwNjRlNjUyYjllNmE3ODU2ZDExYTQ3NzZhOTdjMjVjMWUiLAogICAgImFwcHMvc3JtL3NjcmlwdHMvZGlhZ25vc3RpYy10ZWxlbWV0cnktYWRvcHRpb24udGVzdC5tanMiOiAiM2U2Mjg5ZTZhOTQ5MTcyYjk3NmZjNzIxYTJhNTIwYjVhYWFhOWNmNDdhYjcyYjBjNTgxZjQ1NTYxZmFkOTk3NyIsCiAgICAiYXBwcy9zcm0vc2NyaXB0cy9uYXRpdmUtZXhlY3V0aW9uLWFkb3B0aW9uLnRlc3QubWpzIjogIjA2YjNhY2FiYmMzN2E0N2RiY2M0ZGZhMTBiODJiZmQ0ZDI0NGI1MmMzMTU3ZDY4NjU0N2ZlZDQ2YTViMWE1ZmUiLAogICAgImFwcHMvc3JtL3NjcmlwdHMvb3BlcmF0aW9uLWNvbnRleHQudGVzdC5tanMiOiAiM2VmZmZmNjk0M2NkMjVlN2JiODE0YTA4YzJmMmEyZDUxM2JhNGI2YmIxNmFjYTBmNDM0MTM5OGM1ZTc0MzdjNiIsCiAgICAiYXBwcy9zcm0vc2NyaXB0cy9wcml2YXRlLWhvc3QuaW50ZWdyYXRpb24udGVzdC5tanMiOiAiOWFhMzdhNjU1NjRhYTkyODI5YWEyNjU3NWYyYjQzNjVmOWU2MmE1YjBiOWU1ZjY2YzRjYjJiZDIyYWE3NTk2MCIsCiAgICAiYXBwcy9zcm0vc2NyaXB0cy9yZXF1ZXN0LXF1b3RhLWFkb3B0aW9uLnRlc3QubWpzIjogIjQ3YzE0NDlhYzQxOWQ0NzQ3YWM5YjMxNWFhODE3YjZhM2I1NmFmOTcwMzdlOTAzYjNmNWFlMWQ2MzA5NzJjMWQiLAogICAgImFwcHMvc3JtL3NjcmlwdHMvc3VwcGxpZXItbG9jYXRpb24tYWRtaXNzaW9uLmludGVncmF0aW9uLnRlc3QubWpzIjogImIzZDNhNjQ4YzA4ZGQxMTE3MzQ5N2NjZTRmYWJlNDMxMDc3NTQzNWZmMzI5OWU3NWNlNTAxMGRjYmQyM2JhZGMiLAogICAgImFwcHMvc3JtL3NjcmlwdHMveHJheS1wZXJmb3JtYW5jZS1hZG9wdGlvbi50ZXN0Lm1qcyI6ICI0ZTU0YjQ1OWQ5MTMzZTY4ODRjZWM0ZDQ0ZmQ1M2IwYjQyMzc1NTIxZGE3YjhiZmVmODYxYmY2NDVlZGQ5N2MzIiwKICAgICJhcHBzL3NybS9zcmMvc2VydmVyL3Jvb3QtYXRvbWljLWNsYWltLWFkb3B0aW9uLnRlc3QudHMiOiAiNzk0N2Y0NjczZWZlNzBjMGE1Yzc1ZmE5NjIxMDdiOTVkYmZiZTY1YmQ5ZDRlOGQ5OGNjYjJkM2I2MTU2MjczMSIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtY29udHJhY3RzL3BhY2thZ2UuanNvbiI6ICI4ZjY4NjM1ZTlhZDQyYzJhNWQ3YjRkNGIwZjMxM2RlZjM0ZDgwMmE0ZmRmZTRiN2U1ZTBiYmJmNjY1ZjMyYWFjIiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1jb250cmFjdHMvc3JjL2luZGV4LmQubXRzIjogImM1M2FjZGYzMTI5Y2RkNTliYmJkMmFiZDg0OTAyNTkyZmRjZjM2NTgyM2ZlYWJlMzNhM2NiM2VkYzMyNDZmZWIiLAogICAgInBhY2thZ2VzL2Fzc2lzdGFudC1jb250ZXh0LWNvbnRyYWN0cy9zcmMvaW5kZXgubWpzIjogIjE2ZTkzZDNhYWI5Y2M5YTdmNDFhM2QzNmU4MjBlNmRkNDVkOWNmYjFjNTYxMTIxZjg2YWFiODJhYWEyNGYwNWEiLAogICAgInBhY2thZ2VzL2Fzc2lzdGFudC1jb250ZXh0LWNvbnRyYWN0cy90ZXN0L2NvbnRyYWN0cy50ZXN0Lm1qcyI6ICI3Nzc1NDQwYzkzZDU4NGNmZDZmYzU1MTY4MjgxMzAyZmRiZGNkZDg4ZDQxZDJhNjFhYzhlZjg2MDIwOGRiNjhjIiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1jb250cmFjdHMvdGVzdC9wcm9jdXJlbWVudC1pbnNpZ2h0cy50ZXN0Lm1qcyI6ICJkY2VhMjk2YmU2OGRlMWU0NWM0NmRjZDZjMDAwZjM1NGM2YjFhZTEyMTVhMjQ5YmIzZmQ4MDFkZGNlYTdjZGEwIiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1nYXRld2F5L3BhY2thZ2UuanNvbiI6ICJiNmU5ZjNlNmNmZmRlZmUzYmU5ODY3YTY1OTIwMjA3MGUyMjQ0YTBiYmRiMTY2NzkzZjU4ODJkYWZlMDJjZWExIiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1nYXRld2F5L3NyYy9lY29ub21pYy1jYWxlbmRhci5tanMiOiAiZWUxMWQxZGJiYWNmMGYzZDdkZmNkNmI3MDE4YzVmNWRiNDAxY2FlN2IxZjYyZDIyMmVlNmIxMGFjOTU1OGEzZCIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtZ2F0ZXdheS9zcmMvaW5kZXguZC5tdHMiOiAiODFlYzQyODczMmM0MWRiMmY1MWVkOTBmMzY1ZTE1ODI0YTAwZDU2ZjE5N2YxMGZmMWQxZDUxNGQ4ZmVlMWU5YiIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtZ2F0ZXdheS9zcmMvaW5kZXgubWpzIjogImM5MDQ5N2Q0YTZhZWQzZjM0ODNkNjcxMzY3NjFlYjIwYzIyZTE3YjQ5MjA0ODZiM2YzZmFiY2M0ZGIxZTk1MGMiLAogICAgInBhY2thZ2VzL2Fzc2lzdGFudC1jb250ZXh0LWdhdGV3YXkvc3JjL211bHRpLXNvdXJjZS5tanMiOiAiZWRkZWEwZDNlNTkzNmViYTBhZWM1ODQwOTRmZjk2MDUyOGY2ZGU0MTcwYWM0NDJiYjI4OTRmZDA1NTIxM2QzZSIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtZ2F0ZXdheS90ZXN0L2Vjb25vbWljLWNhbGVuZGFyLnRlc3QubWpzIjogIjRkYzJhN2ExY2FmN2FkMWU1OGRjOTc2ODY5MmYzYzc0ZjI0MjU3ZGVmY2M2MjYyNDdiMmIxMDNlZGJjM2Y2ZWIiLAogICAgInBhY2thZ2VzL2Fzc2lzdGFudC1jb250ZXh0LWdhdGV3YXkvdGVzdC9nYXRld2F5LnRlc3QubWpzIjogIjliMjZkMGExNTRiYzVhZjZkMTRiNjYwOTk2ZjFhMjMzNGNmOTlhYmJjMDJjNDk2YzQyMTU4YzY5Y2E4M2FjN2EiLAogICAgInBhY2thZ2VzL2Fzc2lzdGFudC1jb250ZXh0LWdhdGV3YXkvdGVzdC9tdWx0aS1zb3VyY2UudGVzdC5tanMiOiAiNGNlODk1OGM5YWM1NjQzYzU4YTM0ZmE4OTVjZWIzOWVmNDgwMGJmYTRhZGNkOWQ3ZGE5YzcxZjdiYjRhYzZjNiIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtZ2F0ZXdheS90ZXN0L3Byb2N1cmVtZW50LWluc2lnaHRzLnRlc3QubWpzIjogImQ0MzhmNjFkMWNjZTRmZjNhMGYxYTE3ZjliYTQzNjA3NjVjMzc2MGFkMDljZTU5ODUyMjIzMzYyZTI1MzY2NDMiLAogICAgInBhY2thZ2VzL2luc2lnaHRzLWNvbnRyYWN0cy9pbmRleC5kLm10cyI6ICJjNzRlNDlkZWJlYjQxMzZjY2RkMDZjZTIwZGVlNGI3ZjNjNTcyMmMzZTBkY2JkZjY3NDUwMWFkY2U5ZWQxZjFlIiwKICAgICJwYWNrYWdlcy9pbnNpZ2h0cy1jb250cmFjdHMvaW5kZXgubWpzIjogImE5M2IwOTBiNzczOGU3NzQ4OTBhMDVmYmJkNDczODA3YzJmMjQ3NTdkYWYwOTBkMWRjZmMxMGY3YTZiZGE4NTEiLAogICAgInBhY2thZ2VzL2luc2lnaHRzLWNvbnRyYWN0cy9wYWNrYWdlLmpzb24iOiAiNzM1Y2QxYjEwZDk2MGE4MDExZmEyOWQzZTBhN2Q2YTAxNzE2ZDM5NjQxYzgzOWQ3N2MwY2MyN2UyMTQ3M2QxYiIsCiAgICAicGFja2FnZXMvaW5zaWdodHMtY29udHJhY3RzL3N1YnNjcmlwdGlvbnMuZC5tdHMiOiAiMTNhYzBjNGVjNmE0N2UxOWM0OWFhNjRkMDk3MzY4YTUyZGQ5MDhjMDNiNjlmYzg5YWNlNGIzZGJhYWQxZmI2ZSIsCiAgICAicGFja2FnZXMvaW5zaWdodHMtY29udHJhY3RzL3N1YnNjcmlwdGlvbnMubWpzIjogIjZjNmNlMGU4MTIwYzEwYjUxZDUxYjEzOGIxYzliOGM5NzEwOGJjOTVmOTRkOTkzN2M3ODkzODczMDQ1NDEwMTQiLAogICAgInBhY2thZ2VzL21hcHMtZW1iZWQvcGFja2FnZS5qc29uIjogIjIxMzBlMmQ2NTU0MTUyZDAxZDlmZjhhODY2OWNlODQ0YmRhOTI1YmI3ZDRlNTViNmVlZWY3YTNmNjMzYjhlZDUiLAogICAgInBhY2thZ2VzL25ld3NmZWVkLWNvbnRyYWN0cy9SRUFETUUubWQiOiAiNTI2MTJjOTU2MjI2ZDZkMGY0NjdhMTQzYzVjZGY1MTc3NmY4MWVjNDk5NTA0MTU2NGFiZDkzZGFlZTIxMmY1OCIsCiAgICAicGFja2FnZXMvbmV3c2ZlZWQtY29udHJhY3RzL2luZGV4LmQudHMiOiAiZTQwNjBmZWI0ZDI1MGY4ZTE4MDJjMTE0YTRjYTc3NGFmMGVkNWM5ODUyNjdmZjM0MmZkODU1YTBlNzkxODQ3ZSIsCiAgICAicGFja2FnZXMvbmV3c2ZlZWQtY29udHJhY3RzL2luZGV4Lm1qcyI6ICJiYTk5N2Q3YWNlOTNkODA0ZDNhNjY0NTc5ZTFiYTM0Y2JjNjlmNmIxMjlhNTg1Yjc2NDk1NDhhZWNhYzg2MGM5IiwKICAgICJwYWNrYWdlcy9uZXdzZmVlZC1jb250cmFjdHMvcGFja2FnZS5qc29uIjogIjNiMDM4NTE2YzY1YmI3MmQwOTA5YmZjYzI4Yzg5ZjI1NDFhMjFmM2VhOWIwYTNiZTFjOWU2YWVkNzY4NjU3NmYiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9SRUFETUUubWQiOiAiMzZlMDEzYjZmNjY5MjU2NjAwNGUxNTIwMjBkM2Q0M2IzOGE0NTY3NjgwYjVkZDBiNTM2NzdlZGM1MTliYzFlNyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L2ZpcnN0LXBhcnR5LmQubXRzIjogIjdlNWFhOWM2YzExMzM4NzUzMmJiNzhmYWM4MGQ1YWE0MmNmOTVlNTU5OWJkYTY0MTk3ZDJmNzFhMjhiZTMxZGYiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9maXJzdC1wYXJ0eS5tanMiOiAiM2JmZTY5NTJkZmYyZDJjNDA3NDg5OTYwZDNjYzJjOWI2YmY2M2Q2ZWIwMjg1OTQ2MmFiZjFlZmY4NmUwMmVhZSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L2luZGV4LmQubXRzIjogIjNjMGNmMTMzNzE0MjFkMjc4ZjU0NzJmOTQxNTE5NjA4ZWM3M2E5YWE0N2JkYjkzZTM1MGMxMGFkYzMzOTg4YWYiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9pbmRleC5tanMiOiAiZjg0MmU4Zjg5NGI4ZTQ0NjVkNTA5YWE2YWMyYmU3ZTczZWZmYzMzOWU4NmEzYmI1MjBiOGRkMTlmZDQ3OTYyZCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L2luc2lnaHRzLXNlcnZpY2UubWpzIjogIjVmNjQxZjA5NDIxMTczM2NhMThmZTgyYWYwYTQ3MDBkYzBiOWFjYmIwMGEwMzYwNjdkMDBlNGY2ODM0ZDVkYTMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9pbnN0YWxsLXJlY3VycmluZy5tanMiOiAiODM3NGFkMzQwYWU5ZTMxNGI1NDA1ZjFkYmQ2ZmU2NjljMmFkMGJhZDJhODg4M2E4NGE5MjdmY2U4YmIxMGY1MCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L21pZ3JhdGlvbnMvMDAxLWF1dGhvcml0eS5zcWwiOiAiMjM0NmUyZjFiMDk5ZTQwZWI2MzM2NTE1MzBjMTViZmIyY2ExMDljMjBmYmY2YjVhOWI5ODI0MzQ0N2FmYzAwZCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L21pZ3JhdGlvbnMvMDAyLXJlY2VpdmVyLnNxbCI6ICIyOGRiOWEwMTJmNzQwOGUyOGIzYTc0MmFiZGM3ODcwZjgwOTc0YWVmOTc3Y2Y0MDYxNWJkMDcyMTZiZWFmYzEwIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvbWlncmF0aW9ucy8wMDMtZmlyc3QtcGFydHktYXV0aG9yaXR5LnNxbCI6ICI2NDZiZGFiNGZiMTEyYzU1M2JjMzc2MTA3ODcyYzFiZTI2MTAwNjhkODA3NTQ4MDlhY2EyMjI1MTNlMjBmODJmIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvbWlncmF0aW9ucy8wMDQtZmlyc3QtcGFydHktcmVjZWl2ZXIuc3FsIjogIjFjYzhkZmY5NDliZjYzMmI3Mjg4YTcwNWNlZTEzYmJmNjVhOGFhNWU2ZWJhNWEzZWRmYTNkN2U2OTRjNDA5MzgiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9taWdyYXRpb25zLzAwNS1jYWxlbmRhci1hdXRob3JpdHkuc3FsIjogImE2NjE1ZjhjYWI2N2JiZmYxOWY0OTA2MDRlZTAyZDY3YjQ0ZWQ3MTQzYmRhYThiNTE0MDk0OTFlYTAyNmEwMTAiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9taWdyYXRpb25zLzAwNi1jYWxlbmRhci1yZWNlaXZlci5zcWwiOiAiZDk2ZjM4NmQ1YWEyNmQ3MWNkMzU4ZTljNTZhZDM4ZmRjNjg2MDM2YTZlMjc4Y2ZhNTNiYTA0YjViMjA1NzQ0NSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L21pZ3JhdGlvbnMvMDA3LWluc2lnaHRzLWF1dGhvcml0eS5zcWwiOiAiMzBkODUzNGZjMWIzMTViZWYxZDdmODY1N2Y2OWE2NDc2ZmIyM2JmZTQ0NWM5NmQwNjg0YmMwNGQ1MjgzODBjMyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L21pZ3JhdGlvbnMvMDA4LWluc2lnaHRzLXJlY2VpdmVyLnNxbCI6ICJlMjRiZjRhMmJlOGNkYmEwZTI3ZmM4ZDJhMDNkNmMwMTk0ZGFmYmZiYTMyZjYwNWVhMjhmZjZmMzA1NDZjNWMzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvbWlncmF0aW9ucy8wMDktaW5zaWdodHMtc2VydmljZS5zcWwiOiAiNzA0YjEzMGU5MDgwNzhkZjcwOTAyZTRmYzM1NzJiNzQ0ZDE2NDZiOTM4YTFjMWU4ODQ4YjE0NGFkZmQzMDhjOCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L21pZ3JhdGlvbnMvMDEwLWVjci1zZXJ2aWNlLWNvbnRpbnVpdHkuc3FsIjogIjhlYzllMTQyMDE5ZjQzZmNlMjdjOTYyNDgzYmI5MTNmZjc2OTE0MDQzNTIzZTgwYTVjZmZjZDZkYThhMzQzYTMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9taWdyYXRpb25zLzAxMS1lY3Itc291cmNlLWNvbnRpbnVpdHkuc3FsIjogIjNmMThmYTUzYjdlYmNkNmM2Njc0YTYwMTRkYWJjZGE1Yjg3ZjM5NWNkZGRlZWNhMWYwZWRkMmRmOTI2MDA3ZDEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9taWdyYXRpb25zLzAxMi1yZWN1cnJpbmctYXV0aG9yaXR5LnNxbCI6ICI5Njg1NjQ5NmIyNzNhZjhmYjE5N2NlYzExN2ExNzkzNTdkMDM0OTdhNDEwOWUyYTE2Nzg3ZTEyYTlkOGM4NWZhIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvbWlncmF0aW9ucy8wMTMtcmVjdXJyaW5nLXJlY2VpdmVyLnNxbCI6ICJmODE5MjJkODNkY2IyZjI3YzRiZWEwY2RkOGMyMTUwYzZmNTg1ZmU2NGIxNmVjZDk2ZmE5ZjUzMWRiNzZmNmQ4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvbWlncmF0aW9ucy8wMTQtcmVjdXJyaW5nLWRlbGl2ZXJ5LnNxbCI6ICJhNjg1MzFkNDFmMmUxY2JkM2FjNDQzZWZiYmY3NjQxYmVlYzJhMjYzYWZmZmY2Yzg0ZjI0NjNkZDNkMzI0ODJlIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvcGFja2FnZS1sb2NrLmpzb24iOiAiZmVjNGNjMTdkYWJlYTI4NmZmMmE4MDM4MTZjNTEzODBjOGQzZWQ2NjhhMjc3YjZlMWJiMGQ0MGNmYmJlMmM1MSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L3BhY2thZ2UuanNvbiI6ICIyNTQyZjY4YWI4YzU5OTc4NDMwN2Q5ZDQyZmUzYzI1ZGZlZjFjYWUxYTk5M2VmNmJlYzIzMTBkMWM3Y2RlZDlhIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvcmVjdXJyaW5nLmQubXRzIjogIjgyYmM0NTZmYThjOTYyOTIzZWY3MDQxNGUxNjU3M2U5NzRkYWE4ZjgxYmQ1NGExZTUxNjA1YjYzYzNjZjAwZWUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9yZWN1cnJpbmcubWpzIjogIjI5YWExOWFkNzNlMTliMDAxYTI4ZmZlMzY0NjQ2ZWFmM2I3NzkzNGZmMDQxYTA3NDU5ZGFmNjQ1MzYzMTAxOTMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWZyZXNoLXJlcG9ydC9wYWNrYWdlLWxvY2suanNvbiI6ICJhNGFhMzA4MGE0NzRkNWM3MTkwMDM1ZTYxY2RmZTA2MjZjZTkwZTljYzdkMGEzYTA1ZGI4MDdiOTQ0ZTVlMjIxIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1mcmVzaC1yZXBvcnQvcGFja2FnZS5qc29uIjogIjYwZWZlN2Q2MTU0ZmExOWE2OThkYjQwMzc4MDU4NWUxMThkZDdjN2FiMDcwMDQ4MjU5MmQ5MDQ1Zjk4N2QzY2EiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWZyZXNoLXJlcG9ydC9zcmMvY3VycmVudC1mcmVzaC1yZXBvcnQuZC5tdHMiOiAiMmRhNzAxZjc5Y2I1YWFmNDQ0NzIzOTI1NWE5NjE2OWI1Mzk0ZjZkZGQ2MjcxM2MxOWIyMTNhMjQwZmUzOWEzOCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZnJlc2gtcmVwb3J0L3NyYy9jdXJyZW50LWZyZXNoLXJlcG9ydC5tanMiOiAiMjljOGEwZmI1ZDA0ODIxN2FmZDI1YTM2NzhjMzVmZjAzZDBkNWE2NjNiYTc2YjMzOGExZTgxMTc4NzUxNzZjYiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZnJlc2gtcmVwb3J0L3Rlc3QvY3VycmVudC1mcmVzaC1yZXBvcnQtcG9zdGdyZXMudGVzdC5tanMiOiAiZmNkNWNjNDhmNzE5N2E3NjljZWEyYzQ4OTc2MDhmY2NiZjVkNmU3Mjk4YjQ0YTdmYzg5MjhhMGFkMjNlN2E5YiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZnJlc2gtcmVwb3J0L3Rlc3QvY3VycmVudC1mcmVzaC1yZXBvcnQudGVzdC5tanMiOiAiZDU3YTk0ODkwZjg0Zjk0NGJiOGZhZWM5NGIzM2IwNjIyZDdkN2ZlOWZmYTQ0MTA5ZGNiNTJjNjJmMTlhMzZiMCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZnJlc2gtcmVwb3J0L3Rlc3QvdHlwZXMvY3VycmVudC1mcmVzaC1yZXBvcnQubXRzIjogIjA5YzhlOTM2ODg1MTI1NDM4MDMyMmQzMzViMjAzY2FiODlmYjhkMjc1MjY4ZmFkOTM1NGM1YjllMzJlOWQ1NzUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMDEtaW50ZXJuYWwtYWNjZXNzLnNxbCI6ICIzNTY0NjM0OTJjMzMwNGNhMTFmYTUzM2Y2ZTk5ZjFkNDE2MjhhM2FiODMwNDg4MTQyYzYwMzBmYjlhOTIwZmYyIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9hY2Nlc3MvMDAyLW1vZHVsZS1zY29wZS5zcWwiOiAiYzRlYTE4ODNhZjMxMDkzNGIxZTgzZGZjZjkzNmJhMTVkZmMzMmEzZjRiZTIwNmM3NTJlZmUyZDY5YTU1YjllZCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAwMy1tb2R1bGUtYXVkaXQuc3FsIjogImFmMjk2MDc0YjhiNGRhYjJmOTUyZTFkMmUwNTUzZTE3ZDY1NjdmNDgwMTUyODcwZDE1MWRjMzZjOTMwMmU2YWMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMDQtaW5pdGlhbC1kaXJlY3Rvcnkuc3FsIjogIjcwMDRjYzk2ODE4M2ZkZjE0MDZiMTQzMDY2MTM0MTM4NDI2ZWVjZmVhYWU4MjNhMzc2NTMyMWU3MmE5YTQ4MTEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMDUtc2VydmljZS1yZWFkLnNxbCI6ICJmNzc1N2RjNTgwNWIzNzU5OTU5NTA1ZmE4NTI3MTVlNzBkMjA3ZTk0YmY1ZDg1ODI3ZGIzZDUyYjBhNWQwZDQ5IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9hY2Nlc3MvMDA2LXJlcXVlc3QtcmVzZXJ2YXRpb24uc3FsIjogIjBhZjVlZWQyNDFhZDFkYjA4YmZlZDg5Yzk1YzQ3ZWYyMWE3ZGJlZWQwZWU1NGJjY2NjZTUyMTY0ZGRjYzQxMjciLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMDctZGVsZWdhdGVkLWpvYnMuc3FsIjogIjZhMTIxMzJlZmFiMzk2ZTZlNjQ3ZTE1ZDFhOTcxMWQwYTFiYWNhYWFiNDQ4MjYzOTE3OGFjZDAyNThkNTE4Y2IiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMDgtcGxhdGZvcm0taW5nZXN0aW9uLnNxbCI6ICIxNGQ0NmVjMjgwZTYyNGQ3OTkzMDgzM2IwMjJhNDY4NjY4NjQ1NTdjZWNiZjJlM2I1NWIxYTExNDNmYjlkNjZiIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9hY2Nlc3MvMDA5LWV4dGVybmFsLWNhbGwtYWRtaXNzaW9uLnNxbCI6ICI2OWRiNGVjMzc4NzkzN2IyNDkyMmY3YWNmYzI2N2U1YWFlNDAwZGRjNDRlMDc5OWVmZjA5ZmE3ZTZkODdlMjA2IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9hY2Nlc3MvMDEwLWV4dGVybmFsLXJlcXVlc3QtYWRtaXNzaW9uLnNxbCI6ICI4MjQ0YTNhMDJkNGVmNTgyMTgyMmE2Njg0MDIzMTQ4YzQxYmM5Y2FhYzM1NWM5ZjEyMDAyMTVlMWEzMzlkZjc5IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9hY2Nlc3MvMDExLXJlcXVlc3QtY29udGludWF0aW9uLnNxbCI6ICJkMTJiMmU0MDRjZDZhOTE3NGY5NTRjMjMzOTgyNjMzMDc2NTAxZjdlYTQ5M2ZhY2QwY2FiZjM0YzcwOTYwNGMxIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9hY2Nlc3MvMDEyLW5hdGl2ZS1leHRlcm5hbC10cmFuc3BvcnQuc3FsIjogIjZmYWZmNWYyNThiNzFjZjI1MjVkNzA1YzhmY2YzOGM4YWVmOTMzMWM0ZThmMGJkZDZmMWFmNzRlNmNmNzZiZGUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMTMtc3VwcGxpZXItZGVsZWdhdGlvbi5zcWwiOiAiY2QxMmY5Yjg4Mzk3ZGE4ODI0MTQ5OTU0OGI4YTU5NzdkMGFjYTgzMGFkODNjNTNhMWJjZjE0NjI2NTUwMzU1NSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAxNC1kZWxlZ2F0ZWQtcHJpdmF0ZS1waGFzZXMuc3FsIjogIjEzZjRiYjM3NGNiZmIzMTYwNDgyMzA4MzI2MWJiYzhmNTE0MmU4OGJlNzQ0M2I3MDRjNzkyYTIzMmRlZmI2ZTMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMTUtZGVsZWdhdGVkLXByaXZhdGUtaW5zcGVjdGlvbi5zcWwiOiAiMDBkYjRlYmFlNjY2ZjZjZDk0NDc1Yjc4OWZlY2ZiYjc3NWMwZWJiMmQ2NmY4N2U1OTVkNjc0YjgyN2NkZjEzZCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAxNi1kZWxlZ2F0ZWQtbmF0aXZlLXdvcmsuc3FsIjogIjE5ZmIxZDkwNDViY2NkYjMyOTkzMTdiNGM1YjdkZjQxZTM2MWU5NzFjODNhYjY4M2E1NWI1NmQ2ZmJjOGU1ZmUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMTctYWRkaXRpb25hbC1yZXF1ZXN0LW9wZXJhdGlvbnMuc3FsIjogImEwYmQyMWEyNjhlNDFmOGE0MWJlZmFkNzc3Zjc3MTdmYjMwMTRmYjg1MWZmNDJjZGIyOTAwMDRmOTNhOThmOTQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMTgtcHVibGljLXdlYi10cmFuc3BvcnQuc3FsIjogImYzMzRlMGVmZTk5YWFjNzQyZWNhZDUzZTljZmE0ZDAxOTlkYmQyMzMzYTU2NzkyYzU4YzM4NzYyMWI1YjE3NGQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMTktc3VwcGxpZXItbG9jYXRpb24tb3BlcmF0aW9ucy5zcWwiOiAiMzRlYzYzM2RiZjM4ZGZmZmQ2YjM5NTRhZTc5YjBlZjZmNzcxZDc1YWQ4ZjA0NDM4ODJiZTcxY2E3OGIwODRlNSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAyMC1zdXBwbGllci1sb2NhdGlvbi1hZG1pc3Npb24uc3FsIjogIjkwYWMxZDI4MTAzZjY4OWVkYzhkMTE5NzkyMTBjZTgzY2Q2MjE4ZTlmMzU0OWYzNzE1MGZkMzA3ZDE2NWU5Y2MiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMjEtbmF0aXZlLXNvYXAtdHJhbnNwb3J0LnNxbCI6ICJmODBhZTVhMDZjZmM2MjFlOTI4NDdmMGMxOTdiNWI4YWRmY2ExYjI2MWZiZWExNjg0ODg3NDJlODVhZGMyYmMyIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9hY2Nlc3MvMDIyLW9yZ2FuaXNhdGlvbi1sb2NhdGlvbi1ncmFudHMuc3FsIjogIjg4MjExYTFjOGU2MDFmZTgxY2IwNGFkNzMzMjFmODYxMzVmNDU4NWU0NWQzZjE3NmYzNDUwN2UxMzY2MzJlMTEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMjMtY3VycmVudC13b3JrLWF1ZGl0LWluZGV4LnNxbCI6ICI5M2NiNGVkZWUzMDNjM2MxMDRlYjNjZjRmZDFiZTU5OGRlZWJlMjYyNTZmM2E2NmFjZjY4NTFiMWJjYzY1NjFlIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9hY2Nlc3MvMDI0LXVubWV0ZXJlZC1wdWJsaWMtc291cmNlcy5zcWwiOiAiOWZlNTZjNTRjMjJmZTU0YWE0ODY5OTY2Y2YwMGU3MzQ3ZThjMGQwNDBiMWQzZDgxMTBmYzc5NTJhNzhkNWUxMyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAyNS1mb3JtLXJlcG9ydC1hZG1pc3Npb24uc3FsIjogIjI5NmNhN2VhMzlmNmJhZWFhOWVhNWRlNDg0NmE5NDZlNTgwNGEwYmM1ZmY1M2QwY2E1MmNjYWEwOGViOWU5OGUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMjYtcm9sZS1zb3VyY2UtcXVvdGFzLnNxbCI6ICJiM2U4ZWMwMmNjYWZmMjdiOTlkMWJiOTYxYTdhZTNkOGRmNzY2M2U1ZDZjZDIwZGE2YmIwOTY0N2M3ZGZhNmM0IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9hY2Nlc3MvMDI3LXVubWV0ZXJlZC1zdXBwbGllci1yZXF1ZXN0cy5zcWwiOiAiODhjNTAxNGRiMDI3YzQwNTY4ZmNjNzM3YWNiY2YyNzc2NmJiNWRiMWM0MzRjMzJjZTZjMjM2YWY4NTlkOTBlZiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAyOC1hcGktcGF0aC10cmFuc3BvcnQuc3FsIjogImJkMzUzNjdmMjJlY2NiMzRkYzZjOGY2MmIzYTgyYmZjODk0NzQ3MTE0MmZjNWRhYWI0NWEzMmQ2N2MwNzcwN2MiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMjktbWFya2V0LXN5bWJvbC10cmFuc3BvcnQuc3FsIjogImZlZTBmODczOGY3Y2NiODQ4MWNlMjg5NGI2ZTVhODQ3OTIyNTZkNTIzMGVmMGVmMTU4NWZjMzRhYzg1MWQ1MDQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMzAtYXNzaXN0YW50LW9wZXJhdGlvbnMuc3FsIjogIjRjZjYxMjY1Y2JmZjUyNDRkZDQ4NDg0ZTMyMWY5NjljYjEwNDQwZDA5N2ZjYzcyZDczNWEzNGVhODYxZjc0YjIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMzAtbW9kZWwtZXhlY3V0aW9uLnNxbCI6ICIxOTZhNmUwNTYxNDFjZGIxYTY1NjI2YWZhZThlNjA5MWM5NGQ2NDI3ZDU0ZmYzNjM2M2QxOTkwNWM2ZDBiODkxIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9hY2Nlc3MvMDMxLW1vZGVsLWV4ZWN1dGlvbi1sb25nLXJlcG9ydC5zcWwiOiAiYTAzNGFkMWViMjFmZDNiNTQwNjFiMmE1MDQ0NmM2OTg5NTRjNmU4MjQ2NWQxOGI3MWIzODdlY2I4NTg3MzgyZiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAzMi1yZXBvcnQtbW9kZWwtdGVtcGxhdGVzLnNxbCI6ICJjNmY1ZGFjYjgxZWNmZjJiOGQyNzBhMTgwZWZjYjU5YzY1ZTFmZGY4Y2M1MTBhY2YwNTk1NDQzOTFhZWI2ZGFiIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9kZW5pYWwtYXVkaXQvZXhwaXJlLnNxbCI6ICI4ODU1ZThmYWJhYTk1NzU4Nzk5YTU0ZjM2NjY1NGJlMWU0NzVkOWUxZjkyNzBiNDc3YmNlYmUzM2Q1ZWJkZDJiIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9kZW5pYWwtYXVkaXQvcHJpdmF0ZS5zcWwiOiAiYTk2NDExNWY2YmY1MWU0MDM4YWQ3YzYzZGI3YjFhNzQxNTkwZTg2NjcyYTY2YmRiYTJmOWRmYjdjYzllZTNlMSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvZGVuaWFsLWF1ZGl0L3JvbGVzLnNxbCI6ICIwOWFjZThmMzYyMWQzMWM0ZDQxMWEzNzViMWIzMWYyZjZhNDhhOWY1M2Y4NmRhM2I1YmI0ZTA1YjI5MmY2OTJiIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9kZW5pYWwtYXVkaXQvc291cmNlLnNxbCI6ICI0NzEyYTJjZDcwNjIxOWEyM2VjY2QzZmJmNTgwNGY2ZjhiZmY5YzNjOWYxY2Q5NTg4ZjE0MDdjYjZiMjA5OWM4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9wcm9maWxlLzAwMS11c2VyLXByb2ZpbGUuc3FsIjogImE0M2UxNDZjZWUxYWQ1ZTViOTU3NTE3ODFmNjkxNjk1YjY2ZTA2MWI4ZWIwNzY0MjIwZWJmMjVjNDRmNTJhZjMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL3Byb2ZpbGUvMDAyLWJpbmRpbmctcmVuZXdhbC5zcWwiOiAiZWE4YTIzYTRkOWRiOTI1ODdiMWJlMWFiZGU2N2JmYTU0Y2YwNjFiNzljZTYzZWFlMDllOTZkYjNkYTIwZWU3NiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvcHJvZmlsZS8wMDMtZW1haWwtZGVsaXZlcnkuc3FsIjogImY4ZThjYTNlY2ViYWE5YmM3M2Y4NzMxMGU0M2E5Mzc2NWQ1MTZhNDU0ZTA1MjcwNjA2MjYxZGVkNzhmOTVlNDUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL3Byb2ZpbGUvMDA0LWNvbW11bmljYXRpb24tbGFuZ3VhZ2Uuc3FsIjogIjFmZGZmODJlOGQ5NjM4MzM4NjYyZjg5OGMwNmI0MWM1NGJlZDZhMjNmYzJmZDhkYzcxMGJmMzY2ODdmZWNkMmIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL3Byb2ZpbGUvMDA1LXJlZ2lzdHJhdGlvbi5zcWwiOiAiNzhhZjZiZmViZjQ4M2RiMmQ0OWRmNWExMWNhZjdmZWNmYzYwOGFjNTc2ODcyNWYyMGFkYWNkYzEwNzljZWRkMSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvcHJvZmlsZS8wMDYtdm9jYXRpdmUuc3FsIjogIjZkZDE4YTViMDQ0YmQxZTc0NDhmNGVkMjk4MjcwZmEyYTM3ZWRhZDhmOTQzNzQxNjBkMzMzNzE4MzIyZjg5YWIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL3Byb2ZpbGUvMDA3LW9yZ2FuaXNhdGlvbi1vbmJvYXJkaW5nLnNxbCI6ICIyNjg2MDExMWY5NjE1NTNlZjJjN2QyMzBjMTg4N2NjNjBmMWJmMzIyYmNlZWIzNjI0ZDg4MGRkZDMzNGQwNDRhIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcGFja2FnZS1sb2NrLmpzb24iOiAiNzljNzU1NzFkNDc5YzI1MTkxNzk0MjdmNDMzZDcyYjMyOGE4NGM3MjQ5MTAzYjYxYTQxOWJlNDIyMjdjNWE5MCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3BhY2thZ2UuanNvbiI6ICJiNGE3ZTY5OWViNDk2OGE5MjEzM2M1ODkxNTQ5Y2U2NTBjMzRmMTljODkwNWNhYmMxNDkwMWRhY2I3YTJhMmFiIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcGF5bG9hZC1jYXB0dXJlL3BhY2thZ2UuanNvbiI6ICJmYmRiZTk0YjFlN2VmM2ViNjI4YmVkOGZiZTZkZmM5YzcyOTc2NjliMjExZmU1NWIxNzhmNzQ4YjljYmQzZjEyIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcGF5bG9hZC1jYXB0dXJlL3NyYy9wYXlsb2FkLWNhcHR1cmUuZC5tdHMiOiAiYWM4YzgzOTliMzNlZTE0M2E0MTkxNTMwZmQ3YTIzNmYwNGI2MDU1YzQzN2I2YTM4YmY2OWE4ODhmODZkMjYzNCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3BheWxvYWQtY2FwdHVyZS9zcmMvcGF5bG9hZC1jYXB0dXJlLm1qcyI6ICI3ZWFiZWEyMTMxNThlNjE5M2M0ODFkY2JlMjcyMWI5ODgzN2NmZDcyOWFlMWFmM2JhYzdkMjM5NmM5NTBmMDhmIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcGF5bG9hZC1jYXB0dXJlL3Rlc3QvYmVuY2htYXJrLm1qcyI6ICI0MjNhNGZiNGYxODFlYTM0MDNjMjA1YzE0YWNjMDZkMzRhMmQ4YTYyN2QzY2M3OTE4M2I5NWNjM2Q2YTdkMjBhIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcGF5bG9hZC1jYXB0dXJlL3Rlc3QvcGF5bG9hZC1jYXB0dXJlLnRlc3QubWpzIjogIjczZTBmZDJiNzIyNDUwNzJmNWEzNGMyNzdmNDVkY2ZhNzM4NTUxODgwY2Q0MzM5MDhiY2M0YTMzYzEyNzc4NTkiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9wYXlsb2FkLWNhcHR1cmUvdGVzdC9wdWJsaWMtcGFja2FnZS50ZXN0Lm1qcyI6ICIyMDEzYTRkZmQ0ZDQ1ZTFiNjExZTc4ZjQyNTc2ZGFiY2I4YWM2MzI1Zjk5ZWEyNTA5ZTk5ZDkwNzg5MWEzYTZlIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcmVhZG9ubHktbWlzcy1yZXBvcnQvUkVBRE1FLm1kIjogIjE1MTJhMzFlYzNkMmFmOTI4YjFjNzdlYTVhMjZlMWIwOTBmNDE3NWU2MTQzMDJlYjk0ZDU5ZmIyMTVjNWRkYmMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9yZWFkb25seS1taXNzLXJlcG9ydC9wYWNrYWdlLWxvY2suanNvbiI6ICJiY2JkYzFmYmZhYmNmMjA5NDQ0NWFmY2YxZTEwN2NlOGViZTExZTM5ZGUxYjAxZTA2NDViODhhNjIzMTBkYzU0IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcmVhZG9ubHktbWlzcy1yZXBvcnQvcGFja2FnZS5qc29uIjogImM3OTUyY2MwN2EwZGY5Nzk0Yjk2MDBmYTI5ZDRkYzkxNDE0NDI3YmYxNmIxODBmMWE2NDQ2YWQzY2U3Zjk3ZDMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9yZWFkb25seS1taXNzLXJlcG9ydC9zcmMvcmVhZG9ubHktbWlzcy1yZXBvcnQuZC5tdHMiOiAiODQ5MzllMTMyN2Y3MjYwNTIzZjM5YTdmODIzODVmNjI4NTAxM2Y4MDEzYzBmZDhiMzM2NzVjZTY3NjQxODQ5MyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3JlYWRvbmx5LW1pc3MtcmVwb3J0L3NyYy9yZWFkb25seS1taXNzLXJlcG9ydC5tanMiOiAiZWQwMzM3YWNiNjBiMzM0ZmFlZjYwMjczZDk5MTNjZjljNzFjNzMxZmJjN2VhNmIyYmY3NWY4NWYyZTBkOWIzZCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3JlYWRvbmx5LW1pc3MtcmVwb3J0L3Rlc3QvcmVhZG9ubHktbWlzcy1yZXBvcnQtcG9zdGdyZXMudGVzdC5tanMiOiAiZjUzNWM5YzZjMzdhNDdkYmRhZDVlODAzZDllZWY2MzRkZWEwYmZmNmFiMDcyNTU5YmVhNzg4OGExYjhjYjk2ZSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3JlYWRvbmx5LW1pc3MtcmVwb3J0L3Rlc3QvcmVhZG9ubHktbWlzcy1yZXBvcnQudGVzdC5tanMiOiAiYjE0ODZmMTc3OGUzNzgyZjcyZDM1MjgxNWJhMmM0MjcxZGFmODM5ZmM2OTlkMTEwNjhkYzBmNGQ5ZDE5MzQxNCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3JlYWRvbmx5LW1pc3MtcmVwb3J0L3Rlc3QvdHlwZXMvcmVhZG9ubHktbWlzcy1yZXBvcnQubXRzIjogIjQ2NmJiZTI3MDM5NDk1N2E2YThkODRlZDEzZDRkZmUxY2U2YTgzMzc3OWIwZDBiNzc4MTI0OWM2M2U4Yzc0NGUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9yb290LWF0b21pYy1jbGFpbS9SRUFETUUubWQiOiAiZTA4ZDVjNjRlNzhjMDJkNjllNDZlMDU5ZmEwYzIxNDdlMTk5OGU1M2YwNWU5NjA3YjhjZGY3MGNhNjA3MDIyNCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Jvb3QtYXRvbWljLWNsYWltL21pZ3JhdGlvbnMvMDAxLXJvb3QtYXRvbWljLWNsYWltLnNxbCI6ICIxYzE3ODRiM2M5Mjc1M2NjYzI4ZjdjMzRhZjg5ZTI2ZjE3ODRhNjMyODU5ZDVkYmU0NWE5ZjVmM2QwOGY2YzBkIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcm9vdC1hdG9taWMtY2xhaW0vcGFja2FnZS1sb2NrLmpzb24iOiAiZTUzN2ZlYThkZWJjZGRmNjhiMGI0NzhhYTNhMmU5ZjI0OGU0YTZjMDhjN2NmNjhkNWEwN2IwOGRmMDYyNGQ3OCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Jvb3QtYXRvbWljLWNsYWltL3BhY2thZ2UuanNvbiI6ICI1NWZkNjcwY2RjMThmNGEzNzY0YmZhODY5NThhZjZkZDcyNzNkNGNkYTkwZTBmNjY0MmE4Njc4YjllNzI5ZjgyIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcm9vdC1hdG9taWMtY2xhaW0vc3JjL3Jvb3QtYXRvbWljLWNsYWltLmQubXRzIjogIjk1NWIyZDYwNzZhOGU1YTM0YWM2YWRkNjY5MjBmYjZkNGVjMjdkZmNjZDFlNTMwODkzMmFlOWJmZWYxYzJkNzUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9yb290LWF0b21pYy1jbGFpbS9zcmMvcm9vdC1hdG9taWMtY2xhaW0ubWpzIjogImZhYjE3ODA4NzdmNjZiYTU4MmJlNzRiZDM5NDQ2NDk2Mjg2MjRiZmNjNjI3NTRiMDI1NjI3NTIzNmQ5NjAzOTgiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9yb290LWF0b21pYy1jbGFpbS90ZXN0L3Jvb3QtYXRvbWljLWNsYWltLXBvc3RncmVzLnRlc3QubWpzIjogIjJhNWIxZmViODFmOTkwNjFlNTA2OTg1N2I1ZDkyZGRlYjk5Yjc3ZDAwYTNhNTc2Y2IzYzhjY2I1MDAwMzRiNDgiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9yb290LWF0b21pYy1jbGFpbS90ZXN0L3Jvb3QtYXRvbWljLWNsYWltLXR5cGVzLm10cyI6ICI0MmQzM2RmNzc1YmEwZjBiN2NlY2Q2M2I3MjRiYmE4YmU3ZDg1NjBhZTNjYjQ5YzY4Njk3NjlkZGFjN2Y0OGZlIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcm9vdC1hdG9taWMtY2xhaW0vdGVzdC9yb290LWF0b21pYy1jbGFpbS10eXBlcy50ZXN0Lm1qcyI6ICIyMDlhYTk3YzU4MzNkMzkzNzE0NzBiY2Y4NWNhMjE3ZjliZGViNDUxYjMxYmQ3OTRlMmUyNDI3NDVmZmMxYmMwIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcm9vdC1hdG9taWMtY2xhaW0vdGVzdC9yb290LWF0b21pYy1jbGFpbS50ZXN0Lm1qcyI6ICJmNjliZWJmOWJmOWMxNWZhZTdhNzNkODZhMGRmMmYzYmE0YTk3MmIwMzI1MjAwYWViNGEwYjkyZTQ3ZWNjMTkxIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2FjY2Vzcy1zdG9yZS5kLm10cyI6ICI5MGNiN2NmYjBhYTY0MTMzODJhNzkzNmNkOTAwMWQ1MzNiNDRkZTcwZTYyMmM3ZTUwZmJhYWJlZTNlYTU0Y2QxIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2FjY2Vzcy1zdG9yZS5tanMiOiAiZjFlNmMzODJlNGQ5MWQ4YWM3ZjM2NmU3NTVhZDkxODg1N2M3MTAyNjViNmJhM2IyMmRkZmQ4Nzc5ZTViMDkzNCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9hc3Npc3RhbnQtb3BlcmF0aW9uLWhvc3QuZC5tdHMiOiAiMzJiNWU3NmYzNTAyNGNhY2VhNWEyZjM4MTRiOGM5ZDAxMDcwNTRmNzEzOTllZDdiMjQyMDQxOTUzNzM1MzFmZCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9hc3Npc3RhbnQtb3BlcmF0aW9uLWhvc3QubWpzIjogIjc3NjYyNGFhZTYyMGE1YjY1NWMxZThlNjI4ZjM5ZTQ4ODkzNzIyN2FkMjViZDg2M2I3YTg3ZDU0ZjE2MTc3YmMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvYXNzaXN0YW50LXVzYWdlLmQubXRzIjogIjlhZWRkNDVmY2NjYTFhYTUxMzY0ZmYzNGQxNDdlNGJlNGY0Zjc1NjI5NDVjZTMxNzg3ZDE5YTEzYzBiNjUwNGUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvYXNzaXN0YW50LXVzYWdlLm1qcyI6ICI4OWFlYjAzNWE5NmY1ZTQyNWM2OTE0YzFmMTc0Y2QxNjYyYzljOTRiMmYxNjFkYjI5ZjYwYjA5M2UxZjIxODliIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2NsZXJrLWNvbmZpZ3VyYXRpb24uZC5tdHMiOiAiZjgxYWY1MTE1ZGY3MDU0YmIxMzFlYzk1YTYzZWI3Y2I2MzE2NzQ0MDUyZmVhODA5ODQ5MmU3NjJjYWE0NmYwOCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9jbGVyay1jb25maWd1cmF0aW9uLm1qcyI6ICIxYzliNjg4OTYwZDZmYTlhMTg3NTE5NWNhYzZkMmQ5YTljMDdhMDNjNDFmMzdjNTY2MjNhNDE3OWIzNTE3MWUyIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2N1cnJlbnQtaHVtYW4tcmVhZC5kLm10cyI6ICIwYjM4NThlMjE3NTExNTIyYWU4YmUyZGY1YjhmZjlmNDMzY2UzNjBjNDM1MDU2YWU0ZWY3MDU1NjMxZjlmMTdkIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2N1cnJlbnQtaHVtYW4tcmVhZC5tanMiOiAiODFhODk3N2UxMTlkMWM4NDQ4MTJjNjU5OGFjNzkwMjQ1MzA4MzBlM2VhZWQ1ZTU3Y2JmYTJhNDVmNDM3OTMyNSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9kYXRhYmFzZS1sZWFzZS5tanMiOiAiMGQ2ZDYzNjZlYTEyYjQ4ZDNmMDZjYmFmZmI1ZjJjZTZiM2RhY2RiNDYxN2FiNDFlMzQ2YWUyODM0NDc3NDE4MyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9kZWxlZ2F0ZWQtam9iLmQubXRzIjogImFkMTkzODE2MjNkMmE4YmQzMWJhYWM5YTJiZmE2NjcwMjZlNzliZmZkMmFiM2M2YmY5N2I1ODUzODlkMDEyYzIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvZGVsZWdhdGVkLWpvYi5tanMiOiAiYzQwMjA2YjAzZTI0ZWUxZDJiNzE5ZmRhNGJkMzdmNTczZjZlNTY4ZGQ1MWY5N2ZiNmM5YjJhM2NkYmRlNTc3MiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9kZXZlbG9wbWVudC1jb250ZXh0LmQubXRzIjogIjViOWY4YmRlNDI4ZmE4ZGQ2NWI3Y2M1MTVmMmIyZTA0ODVkNmFjZWQ0NzA5ZjI1N2UyMTVhZTcyNGU5OTc1YTQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvZGV2ZWxvcG1lbnQtY29udGV4dC5tanMiOiAiN2I4MmU1ZDNmZTNmYzBlMzgyNmM2YjE2NWM5YmNkZDdiMWZmZDU1MDVhMTM4MGUzZGM2YTg2YTViYzQ4MTAxMyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9kaWFnbm9zdGljLXBoYXNlLmQubXRzIjogIjUxNDk3Y2ZhNTQ4ZjdhNDg3NmM0ODg0YjdiMTM5ZTkwN2VlNGE4NTI2Y2UzN2E0MDBjOWJmZjZkNDgzNzZlYTciLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvZGlhZ25vc3RpYy1waGFzZS5tanMiOiAiMDMxN2ZhN2VmMGQ5NWM3NTc0YzFiMDE0MzA5NDAxMmY3NTg3NmRlZTBiM2ZjZDQ2MDJlZTFhMWExN2YyYmMwNyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9lbWJlZGRlZC1jaGFubmVsLWNvcmUubWpzIjogIjMzNzUzMGVhNmRmMTM4N2I5MzgzMDY1YWM2NWI4ZjU1ZjkwYWZhYTU5OGY4NWVjOWFkMTYyODQ4MDMzNTkxMWEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvZW1iZWRkZWQtY29tbWFuZC1jaGFubmVsLmQubXRzIjogImQxMzc5NjRiYzBjYTg2YWIzOTA4MzEzYjA4MzdhNWYzZWMzYjRkNDYxYTY3NGUxMDI5YzM3YjA0MGE3MzMzODkiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvZW1iZWRkZWQtY29tbWFuZC1jaGFubmVsLm1qcyI6ICJlYTY3ZDdkMGVkOWJkY2Q1NzM5ZTZkNDI0OTNlMDQ1NzY4OGFmMmM5ZDg3ZGIxNTNmNmZlZmNiZTViYjhkYzc4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2VtYmVkZGVkLXJlYWQtY2hhbm5lbC5kLm10cyI6ICI3OWNkMzJlODNjZmExOWUxM2ZjM2ViZmQ4NzRjZjBiNDVjZGU1MzIxM2Q0YzU0MzhjN2E2M2NiYjk5YTVjY2FhIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2VtYmVkZGVkLXJlYWQtY2hhbm5lbC5tanMiOiAiZDEzNDA0MWMxOTdhN2ZiM2M3NjUzODEwYzE4YjI3YzY1ZTAwMTczM2YxNTZjZDQ4OWVjYzFlZjdiMmZkNWE4OSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9leHRlcm5hbC1jYWxsLmQubXRzIjogIjA0M2M0M2NlODAyNzMwNWUzNmE5Yjk2ODRiYjhiMzkwZmZjZWI4MTNhMDhjZjA3Yjk3NjE0ZDIzNjE1NDViYmUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvZXh0ZXJuYWwtY2FsbC5tanMiOiAiNzY4MWRjOTUyMWY5M2M4NzY5YTk0M2Y2NmIxOTI1NTBjNjBlNDY2NTg5MDNiNDRkOTdhY2EwMDc2NDVjNDNhOCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9pZGVudGl0eS1wcm9maWxlLXNxbC5tanMiOiAiMjBiMGQzZWJlYjJmYmUzYjM3YjVjMmRlYWI3NWUyMjZkMjUwMjc1YmUxMjQ5ZGUyMDQwNThlOGE3OTMwZDI1OSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9pZGVudGl0eS1wcm92aWRlci5kLm10cyI6ICIxYTkxZWNjY2UyMWJhYTA2M2NiYjUwOGYxZGYzNGQxOTI4N2Q0OWUwNWUzMTgyY2RhMGZiMWY2NDNlYzE1NzM0IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2lkZW50aXR5LXByb3ZpZGVyLm1qcyI6ICIxZmM0MjhhMTQxOTY1MDlhNjQ5M2Q5NjQwNGU1ZjRjM2ZmOWZjMGZkZmRjZWNmZWJjZjhmMTgzOTRlNmE2OGMzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2lkZW50aXR5LXByb3Zpc2lvbmluZy5kLm10cyI6ICI3N2FkMzMxM2ViYjMzN2EzN2UxZGRiNGFmMTVlZDZlY2JhZDhmYjE5OGY1Y2JjYmJhNTdiYTRmYjI2MTk2Mjg5IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2lkZW50aXR5LXByb3Zpc2lvbmluZy5tanMiOiAiZTYwODI3MTlkYzI3NDA1MTAwMzI2Y2YyODVmMWQyMTZiYTA4ZTJlNTllZjgwYjhmZTQyZWZmNWI5NWI3YzQ1YiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9pZGVudGl0eS1yZW5ld2FsLmQubXRzIjogIjlkNGZiNTdiMTc0ZjY0ZWUyMWZiYTEzZmY5ZThmNWEwN2YyYTQ2ZDQ0NzI1YzA4MjBlYjU2YWY2YzE0NGU0ZGQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvaWRlbnRpdHktcmVuZXdhbC5tanMiOiAiMDFlODY5MjUwZjViYWIzYzliMTBmYmM2ZjI1YWVmM2Y3YzA2YWE4ZTg1NzJiMzU1OWE2ODE3Mzk2MDczMThjYSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9tb2RlbC1leGVjdXRpb24uZC5tdHMiOiAiMzQ3ODY0ODAyYjJhZTM2MWVkNTBiMDhlYTU1Y2ZiMmFkMjY4OGE2NzJlYjBiYzRmY2UyOWFkNjlhMDI2MTRmMSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9tb2RlbC1leGVjdXRpb24ubWpzIjogImJhYjcyOTdmNDgzNWEzYzg3ZDU4MWQyYjljOGY1NGNjMTVjM2Q5YjVlNjI5ZDBlNDNmN2RlM2E5N2QxZDg0ZTAiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvbW9kdWxlLXNjb3BlLmQubXRzIjogIjEyM2Q0YjA4ODY0YWNiYjJkYzI1MDlmM2ZiYWQyMWZkNTBmMWI1ZDBlNDJjYTAwZjZmMjFiMjI3NWQyODBkYjYiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvbW9kdWxlLXNjb3BlLm1qcyI6ICIwZGQ1ZDAwZGMxNTcxYjM3MTJmYmU0MmQwNGZiYWRhN2E2NTViZjI5YWYyZTg5ZmYzODEyZmY1NzVhYzNkNjI5IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL25hdGl2ZS1leHRlcm5hbC10cmFuc3BvcnQuZC5tdHMiOiAiMTY1YTdlYTA3MDNlYzMxYjFhZjg5ZWQ4Yjk4MGEyMTVkZGVlMmZiMTgxZGJiZTE0OThhNWJlYTc3Y2JkNDRkYSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9uYXRpdmUtZXh0ZXJuYWwtdHJhbnNwb3J0Lm1qcyI6ICIwOWM2NTk1NTAwZjViMTBmYmYxNmI1N2I0NjBjMjA2NGZlNTczYmY2ZjFlMWI3NTRiM2IzOWE5ZTUzZTQwYzliIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL29wZXJhdGlvbi1jb250ZXh0LmQubXRzIjogIjJhMTI3MDIwY2QzYzBjMmMzYzE3MGZhOGViMTQ1MGEyN2JjMzc3NGMwMzgxNTcyNWU1NDU0ZmU4ZTgzODk0NWEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvb3BlcmF0aW9uLWNvbnRleHQubWpzIjogImVmMTIyZDllZDU4NDhmZjc2NTViYTk3ZmE2NWMzNDEwM2U2OTIzMGMwMTIxMDI1MGRkOTZhYzFkNDNkZjRiNzAiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvb3JnYW5pc2F0aW9uLXByb2ZpbGUuZC5tdHMiOiAiZWYwZDJmYmRmYTRjNTY5MzBiY2EwOGZkYzRjYjA3MmVkNzNmYTQxYWNiNzQ4YzYyZGNkNTk0OWRlMTE3NTIzZCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9vcmdhbmlzYXRpb24tcHJvZmlsZS5tanMiOiAiZTZlMGZiOGNiOTYxMjliMDlkYmExODE5MTRiZjM1MzhiNmJjZGMyNjBlZjBmOGRhNjMxOTJlMDRiNDAxMGQ2MSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9wZWVyLW9wZXJhdGlvbi5kLm10cyI6ICJhM2Y2ZDY0NjNiYzUwODQ3NTY3NDY2N2YzYWJiNWIxMzZhMWNiNGQyYjBiYmFmYTFjNGViNTk3NGM5MzVmNmI1IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3BlZXItb3BlcmF0aW9uLm1qcyI6ICIzMTYyODJmMGI5Yjc2YzkyNzQyN2M2MmNkYmQyZGJkYTJjOTE3NDU3ZGZkOTFlMjgwZTY1MmI4OWJkZTM2YTEwIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3BsYXRmb3JtLWluZ2VzdGlvbi5kLm10cyI6ICI0MzM1MDcwY2EwMTIxNmI1Y2U2NTEyNjRmNzIzMjhiMjQ0ODNkNjZhODUwZmVmZmJmN2RmZTE0ZjViNDE2MWQwIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3BsYXRmb3JtLWluZ2VzdGlvbi5tanMiOiAiNDE1OWJjZDJiZGM2ZGU3ZTMyZTU3MzQ2MWFjMDdkNzM1NzJkMGFiOWM0ZDliZjZhYWZjMWIzZmU0MTAzNmExZiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9wcml2YXRlLW9wZXJhdGlvbi1ob3N0LmQubXRzIjogIjI0OGEzYjYwZjUyNWFmYjEwMmM3YWFhZjIzMGM2ZDEwZmRlNjc5M2RjYmI3MWM5NGUxZjliOWRiOWVlNTc4OTciLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvcHJpdmF0ZS1vcGVyYXRpb24taG9zdC5tanMiOiAiOGRlMGRiMGQ1Y2MyZTBlNWZkMGZkYWYwNTgzYzRiYjFkODlmYmFlYjMxNzBiZTMzYWE3MzI3MjA1OTFlMjAzNCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9wdWJsaWMtcmVxdWVzdC5kLm10cyI6ICJjOTJhNmZhYTI3NjRlYjdkNDA2NzE5NzFhYmM1MzFjZjcyYjkyZjFjMTJkNzRmMzBiZTNmNGY1NGM2MzI3MjJiIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3B1YmxpYy1yZXF1ZXN0Lm1qcyI6ICI3ZDIzY2JlOWVlNTc0MmY5MzA1ZmY0Yzk3Yzc2MjU0ZWExY2JhNTVkZDY0NTk0ODY0YTU1MzZiMmJlYTFkZTZiIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3B1YmxpYy13ZWItdHJhbnNwb3J0LmQubXRzIjogIjlkMzg2ODk1ZTgwMGJmNWZjNDIxMzVkOWUwZGQxNTJlNTU5NmM4NjkzODk1NGU0N2M2OTQ1MDkxMjJlZThmMzUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvcHVibGljLXdlYi10cmFuc3BvcnQubWpzIjogImJhMzJkZDRjYzk3YjdlNmRlOTI5MGMxMDQ3MjQyY2Y3OTM0ODRlMDNlNTgxN2I1YjMwMTc1OWE1NWJmMmU5YzciLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvcmVjdXJyaW5nLWpvYi5kLm10cyI6ICJhNjMzM2NkZTIxNzU5NmM0Yjk1N2NmYTYyMDUyYzEwOTkxMWY4ZjMwYjdjMzgzYTg5MjE4MGFhOWQ4ZjY2OGE0IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3JlY3VycmluZy1qb2IubWpzIjogIjM1NTc3NTY3ZWIyZWFkOGZmYzc1MWMwMzc5NWQ1MzVkMzAyZGQ2MjMxODJlYzIyMDI0NDIyOTFlZmZiYTI5MWIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvcmVwb3J0LWFkbWlzc2lvbi5kLm10cyI6ICIzOTdmOGM4NjFlODUyMTU1ODdjNGJjODhlNjk2OTA4ZWMwZDRmNTBjYTY5MTdjZDJlNzRmNmRmOTE2MzEwMGM1IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3JlcG9ydC1hZG1pc3Npb24ubWpzIjogIjYwNzUyNjM1NjYxYTYwZmIxZmMxOGY0NDY1NmNmZjNhMzA1MmI2NDg4ZDRjZTliZTk0ZTI3Nzk2NmU2ZDEwYTciLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvcmVxdWVzdC1jb250aW51YXRpb24uZC5tdHMiOiAiYTJkNTg3YTM0NzY2YTNkM2ZkMjc4MzgyNjFlYzlkMGEyNTgyNTJmYmQ4MWU0YzZkMTE2YmM0ZGJiMmFmYTQ1ZiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9yZXF1ZXN0LWNvbnRpbnVhdGlvbi5tanMiOiAiYTZmZjI3NGQ0Zjc4MGY5NjE3ODliZTliZjRlODdiMDdkYjBlZTkzMzVlMGFjZmY4NmJmZjEzZjBjMTViNGVkOCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9yZXF1ZXN0LWluc3BlY3Rpb24uZC5tdHMiOiAiZGNmNzMzNWMzNGU5NDM3ZmQ2M2M0OTJiMGFmMDQ1OGJiMzQ2MTA0ZDVhZjA3ZjMyNDIxZTgxODFiNmVmOTBmOSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9yZXF1ZXN0LWluc3BlY3Rpb24ubWpzIjogIjhhMzAwNmM4MGJlMmJhOGRmMDM1NzU5Mjk4MWFiNmZkNmE5MTcyMDY3ZmYzYzE2ZDMwMGEwYjc2YWFmYzhjNTkiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvcmVxdWVzdC1sZWRnZXIuZC5tdHMiOiAiNmJjNjc4NmRkZWUwZTViNDEwOTU5MDYxYTdiZjQ0NjRmN2E0ZWNhNWU4Yzg4NzczMTY5M2IzOWYxNTQ3ODY5NyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9yZXF1ZXN0LWxlZGdlci5tanMiOiAiMDcxMThlNmUyMWFlNzA3NGM3ZjAxYWNhODAwZDU2ZTlhYTA0NjRhNTFjN2M3NTYyZDY0MGNiMTY4NjRjMGY0MSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9yZXF1ZXN0LW9wZXJhdGlvbnMuZC5tdHMiOiAiZGY5NmI0ZGEwZjdmOTJmNmQyZTZkNzEwNDUxMzI1YjIxYjYwMzdhYjcwMWRmYzlmYTRlNjk4ZjYzNTU5YWRiZCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9yZXF1ZXN0LW9wZXJhdGlvbnMubWpzIjogIjVmMTU3YjkyZTYzMGYxZjA3MjBlM2M5MjBkYWQ1NTY5NjM2ODA1OGZhMWU0ZDY1NzQxNzhiY2I5MjcxOTJjOWYiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvcmVxdWVzdC13b3JrLmQubXRzIjogIjE0MTM3NDFiNjdlMjBlMTFlYzhlMjY3NTVlMDU0ODU3YWIyZDBlZmVhOTJhOWE2NWY4Mzk1MTZhY2JmMWExYjgiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvcmVxdWVzdC13b3JrLm1qcyI6ICI0NWU4NDliM2JiNGJkMWM1MGNkMGUxMjk2NTg4ZjJkZTY1NjJjOWFiMGNiY2Q5OWYzYWI5ODk1NDBmNWZkNzNiIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3NnMi1kZW5pYWwtYXVkaXQtcmVhZGVyLm1qcyI6ICI5MjYyNWFmN2RiOGFkYTI1ZTgyMjZmNGYzMWRiNTg0NWJjYTJhOTMxNTFiMDIzMjMyNWY3NmQ2OGZhZTg4MTcwIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3N1cHBsaWVyLWxvY2F0aW9uLmQubXRzIjogIjYyN2E4MDljN2NjYjAxMDRjYTM3Y2I2ZjkzYjk1OWNiMDlhNDU4YWQyOTUwM2Y2NTE4ZDViYWYyOTk4MDg0YjQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvc3VwcGxpZXItbG9jYXRpb24ubWpzIjogIjQxZmNkNTRkMDNiYmY0MmU3ZDQ0OGYzNGFiNjNiNmMwNTRlMDJiMTgyNjZiZTVkMGMwZTRjYWZjMDcxMTQ2MWIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvdXNlci1wcm9maWxlLmQubXRzIjogImVjZTdhYWEwNGQ5MTAwZmQ0Mzc5MDM4OTk1NDU0ZTNhMmI0NmRhOWQyMWI3ZGVmOThhYzJiYjU4MTdiNmI5NGEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvdXNlci1wcm9maWxlLm1qcyI6ICI5OTMzODg3Y2JmYWJhYTVjNzA5ZTAwZDAxMzI3NGViMGFkMzQ0ZTU2MTkyNDU2ZDVlOWM2MjJjNDYxMjAyMzQ3IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3ZvY2F0aXZlLWRpY3Rpb25hcnkubWpzIjogImU3NjdhYWFhY2IwMjBiOTU5YmIxNjIyMWMxYzcwZTdlNzhiYmIzNGMxZWJmNzkzZTk2YTRiNGNkMWUwMWFkNDciLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2FjY2Vzcy1zdG9yZS50ZXN0Lm1qcyI6ICI4N2RmYWFlYzY2YmIyNzJiMjE0ZmMzYjE4OWZhODc0YTNiZmVjN2I0Zjk1OTJhZGI2ZTM2MTk3YjM2MzgxYjRlIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9hcGktcGF0aC10cmFuc3BvcnQudGVzdC5tanMiOiAiZmNkNGI2MjM4ZGYzM2Y2ZDQxNzMwNjQ2ZjVlZTlmMTY3OGM3YjA4YTQxNmU4NjM4YWRlYzYzNTY1ODRmNTk4YiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvYXNzaXN0YW50LW5hdGl2ZS1wb3N0Z3Jlcy50ZXN0Lm1qcyI6ICJkMTU2YzBlYTRmYzAwN2RjNzJlZmE0YTkxNWQyY2FhMThhNzgzMjgwNjNhYTBlMmIwODA4MzE0Y2E1YzMyZWZmIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9hc3Npc3RhbnQtb3BlcmF0aW9uLWhvc3QudGVzdC5tanMiOiAiMGY1YzFkOWJhYzczOTM3OWI0MWY3ODM3YmJjZGM2MWM1MDk2MmQ3ZjVmYTYzNjAzNTllMmY2YjZlOTMyMWZmOCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvYXNzaXN0YW50LXVzYWdlLnRlc3QubWpzIjogIjliYzk1YjFiZDZmZGQyYWNiOGRlNGE2NjBmNWY5NWExNDk1MjBjYzlhYjgxYmYxZDBhYjRmZWIyYzc0N2EyZDYiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2NhbGVuZGFyLWN1cnJlbnQtZTEudGVzdC5tanMiOiAiMTc1ZTRkZDNiZDVhZmNmNjk3ODJkNzkzZDg5YmE5OTZhMjViNjkyOGMyMGZjYWU2YWMxODM2NjYzZTIyOTYwOSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvY2xlcmstY29uZmlndXJhdGlvbi50ZXN0Lm1qcyI6ICI2ZWRkZjYxYTdkYTMwOTUwMzI5MjJhYjE5OThjNTVmYTlmNWJjMDcxYjk4MTk5YTIyYTEzMDU0NDYxOWZkMmM4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9jb21tdW5pY2F0aW9uLWxhbmd1YWdlLmludGVncmF0aW9uLnRlc3QubWpzIjogIjJjNjJmMTExYjU2NmYyN2I5NzVjMTRjYTAzMzBjODBmOGY5NTI3NGVhZTZhYzQ2OWYwMzJkNzE4ZTk2MzM5ODYiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2N1cnJlbnQtZTEtYXV0aG9yaXR5LnRlc3QubWpzIjogIjM3OTExNGQyMGZmMzdiMjk4MjgwNTc1MGU5NzEyZDY3OWY3ODYwYWMxYTg4ZTUxMzQwZjJlY2FlZWE2ZjY1YmQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2N1cnJlbnQtaHVtYW4tcmVhZC50ZXN0Lm1qcyI6ICI4ZGQ5ZDQxYTQzY2ZkYzUyZDNiMzNiMTFiMGVjY2RkNWNmYjFkMDAyYzk3YzAyYzUwM2ZjZjFmYzg0MzA0NmU0IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9jdXJyZW50LXdvcmstYXVkaXQtaW5kZXgudGVzdC5tanMiOiAiNjU4YmQ1MTVkYWQ5ZWVjNWNmNGEzYjRkYTczMGIzYjViNTAxNmMxOGVjMTcyMmE3OWQwZTliMDhiYzlmYzY5NCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvZGF0YWJhc2UtbGVhc2UudGVzdC5tanMiOiAiMzBmZDg0NDFmNzA0MGJjM2Q1MTNhY2U0ZDVkZjM2Y2ExMGQ1OWQyM2RmYTQwMmZkMGNlZmZjZGI1NGNiYWZhOCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvZGVsZWdhdGVkLWFjY291bnQtcmVjaGVjay50ZXN0Lm1qcyI6ICI5MDU5NzBlZDE2OWFjZmFhZjAyODFjMDg1ZmQzYTRlNTJmNzkxMjE3YjVkNzhmOTQ0ZGE4NTdmZmFlZjJmMjJkIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9kZWxlZ2F0ZWQtam9iLnRlc3QubWpzIjogImYzMTk2MWNiOGUwMThiMjdmYWYxYjU4NjUxNzBhNDRmMTdiODM3YjYzOTY4Nzg0MjAwNjhmMmYyOGViNzc2NWMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2RlbGVnYXRlZC1wcml2YXRlLXBoYXNlcy50ZXN0Lm1qcyI6ICJhNDQ4MmQwZWI0NjNkYjBjNDMzM2I1MDNiNDBhZTMzMmFkYTJjOTBiMjk3NGIxMzNkOTk1NTgwMGYyY2I5OGYzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9kZXZlbG9wbWVudC1jb250ZXh0LnRlc3QubWpzIjogImY0ZWM2YTBkMGJiNDE4M2I0NTY4YTMzMWI3ZDg3NjBhMWM3MjRkZjQwZDMzNWYzZTE4ZGVlM2U3NmM5MmZiMmYiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2RpYWdub3N0aWMtcGhhc2UudGVzdC5tanMiOiAiZDRkNDQ2ZGE1Y2I5OGEyMDhhMDVmZmFhZmYyZGY0YjRjODA1YjdhYTIwMmQ0MGRiZWIzY2JkZTRjYWMxOWMxZSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvZWNyLXNlcnZpY2UtY29udGludWl0eS50ZXN0Lm1qcyI6ICIxNzQwOGIzYTM4MjU0Y2RjZjdkZjZhNGE2NzEwNjhmZGJkOTIzMDFhZjE1NDUwNTFjMTcwNWQwYmM2OTU0NjM5IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9lbWJlZGRlZC1jb21tYW5kLWNoYW5uZWwudGVzdC5tanMiOiAiMmRmNWMxNGZlZDhkZWNlODBmYmUwOGJkYjY3MTYxNWNkZWE0YTY3OTk1OTdmZTJiYzg1NDA0NjJmNzMwYzdhOSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvZW1iZWRkZWQtcmVhZC1jaGFubmVsLnRlc3QubWpzIjogIjllNmZjZGE4YzQ4NDQ2OTc0ODg4NjY5MTBkMmViMDYzNmM4MTdhYzNiYTM5MzNlMWUxOWY0MDhjZWMwNjkwNTAiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2V4dGVybmFsLWNhbGwudGVzdC5tanMiOiAiMzEwN2Y1OWJkZjE1MTk4NDQ4ODk0ZjBmMjBmNGI4NmZkZDUzNDAyOGI5MWQxY2U5NGEyMzY5NmIzNDY2NTRhMSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvZmlyc3QtcGFydHktc291cmNlLWFjY2Vzcy50ZXN0Lm1qcyI6ICIyNzI5MDI2YTgwYjU1NDc4ZDIyNjI3YjM1MWQzMjU5ZTJhOGQyYzJjOTFkYWFlYTYyZGU2ODQzZDljOWRmOGFjIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9maXh0dXJlcy9jYWxlbmRhci1jdXJyZW50LWUxLXBvc3RncmVzLm1qcyI6ICIwZTJlNGQ0MzBmODJiNTNkYzJhMjlmZDVjYWI5YTc5N2RlODlmYjJmMzNlNjI2OTA2MGVkOTU5YmQ5NDg1ZDY0IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9maXh0dXJlcy9jdXJyZW50LWUxLWF1dGhvcml0eS1wb3N0Z3Jlcy5tanMiOiAiOTA2NmUxMzM0ZTk0Y2JmNzhjNWQxM2RmOTE1OWM3ZmIxMjJlNGUyNWUxMGUyMzM4YWJmZjgwYmM0OGI4Yjg0YSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvZml4dHVyZXMvZmlyc3QtcGFydHktc291cmNlLXBvc3RncmVzLm1qcyI6ICI2OTQyZTIwNzhjNTkyODBiOTk3ZjI3MTgzMDIzNGUwNmViZjU2YzMzMDc3ZjJkNzY0NTM1ODQzNzc0ZWViN2Q2IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9maXh0dXJlcy9pZGVudGl0eS1wcm9maWxlLXBvc3RncmVzLm1qcyI6ICIzNmE2NmZkNWE0NjQxZTJkOWRhMWRmODM4OTJjNDI0YzAxODdiNzYxN2QwNGI5NDNiZjE3YjlhYTQ3M2NhYTE1IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9maXh0dXJlcy9zdXBwbGllci1sb2NhdGlvbi1wb3N0Z3Jlcy5tanMiOiAiN2Y3ZWYyMTljNDVkNDJkMTkxZjkwYmNhMTIzZWRkM2JkMzU1ZDM4MmM4NTY1OWZhY2IwZTI2OGZlOWU4MzM2ZiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvaWRlbnRpdHktZW1haWwuaW50ZWdyYXRpb24udGVzdC5tanMiOiAiZWY1NjVlYmIzY2RiMTJjYTA1MjIyODkwZTA0MmFjYjU2YjBiN2IyMzljN2RiNjFjNmU1NTA0Yjk0NjRmMjE2OCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvaWRlbnRpdHktcGVlci1yZWFkLnRlc3QubWpzIjogImViNjQ0MTQ3Yzg0YjQ4ZDQ3NjAzNWE5ZWRiYTdhOGIzZjMzODlmZmJjMzVkZmJjNDU3ZjgzYjc3NjUyM2NiMmEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2lkZW50aXR5LXByb2ZpbGUuaW50ZWdyYXRpb24udGVzdC5tanMiOiAiNzUzYjUyMzkzOGVkYzIyN2JmNmI1Mjk4NjQ5NGM4YzM1Njg2N2JhZDliMThmNTNjNzEyNzlhNGEwMTFhNWQ0ZiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvaWRlbnRpdHktcHJvdmlkZXIudGVzdC5tanMiOiAiMmNkZWU1NmNhYzJmNzFiYmE1MGU3NjE3NjQ1MmE1YmJkNGVkZjkyOTA3MDQwMDlmZmI2MTA4ZDc4ZmEyZGRlOCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvaWRlbnRpdHktcHJvdmlzaW9uaW5nLnRlc3QubWpzIjogIjM5Yjc0YjVkZTdhNGMzYjE3MDU4NzFjYWUxNzEyY2MyZjZhMDQ4YTMyMGYzY2M2MTAwNWQwNTlhY2M2NjljZTIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2lkZW50aXR5LXJlbmV3YWwudGVzdC5tanMiOiAiOWMzYzYxYmRiYmY1YmY5MGI1ZTQ0ZDY5M2QzYzM1YjE5MWI3ODFkZDJjNjgwNGM5MGM3NjZjZDc3NGM2OGVkOCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvbWFya2V0LXN5bWJvbC10cmFuc3BvcnQudGVzdC5tanMiOiAiNzlkYTZkMWRlZWJhYzA5ZGQ0NjNkYTgyNWIzMGQ2ZWI1YmIwZDQ3YTkzMjM3ZTIwNmE4YTEwZTljZWVkZGE1NyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvbW9kdWxlLXNjb3BlLnRlc3QubWpzIjogIjYwNDFiZDk5MjY5NDBjZTZkM2U1NGU2NWNiYTAxYzIzNDEwMzVhYzY0Y2NkZDI2MTNmMDAzOTVmODc1ZmU0OTQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L25hdGl2ZS1leHRlcm5hbC10cmFuc3BvcnQudGVzdC5tanMiOiAiYTg4YzUzYjY3ZGUwYjI4MjgyNmIzYTUzNzRkNGM2M2VhMzQ3YTVjYjAwNTg3MzcxN2NhNWVlZDVjMGFhMWViNyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvbmF0aXZlLWV4dGVybmFsLXR5cGVzLnRlc3QubWpzIjogIjE0Y2UzZjE2NGRlMDc0Nzg0ZDIyNDZhZDlhMDQ1YTA4NDA0OTMwNDk0NWYxZmYwNTE3ZjdhNWNlMTM5MzQ4MmMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L29wZXJhdGlvbi1jb250ZXh0LnRlc3QubWpzIjogImYwMDE2OTUwNDE2N2MxYjIwOGNkMGI1MWYyZjJkNzkyN2ZjZmZlZDMzYTcwNDgwY2QzOTgwZDIxYzQ0ZjNlODAiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L29yZ2FuaXNhdGlvbi1sb2NhdGlvbi1ncmFudHMudGVzdC5tanMiOiAiMDQxZmFkODZiZWNjZWNhY2VhYTU4NDE2NDY4ZmViZjMzYjk1Yjc5YWQzZGVkNWRiY2U3ZmVmMmJkOTBkYzhkZiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3Qvb3JnYW5pc2F0aW9uLW9uYm9hcmRpbmctcG9zdGdyZXMudGVzdC5tanMiOiAiMzE0NjFjY2VmNmZkYzNmNGRiNTMyNDFhMDJlMGUxYWQ5Y2I4ZWQ2MTFhYzI3MTcxYjYwMGNkZDRmZjc2MmJkNyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3Qvb3JnYW5pc2F0aW9uLXByb2ZpbGUudGVzdC5tanMiOiAiY2ZhNmM5M2Q5MjdmZmQ3ODU1M2I5OTdmYjkxYWNmOTgxYmYxMzBjN2Y0OGNhYjRjNWY5ZDljNjY0YTJkYjU2MSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvcGVlci1vcGVyYXRpb24udGVzdC5tanMiOiAiMjUwZWNiNDUxMTBkZGI2MTMzMzcwYmI4ODczMWYwOTdjZWQ3YjJjNjFmNmRhZjI5YTIzZGUxYmY2OTZlNjRlYiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvcGxhdGZvcm0taW5nZXN0aW9uLnRlc3QubWpzIjogImM2OWYyZDEzZDNiOGFhNDdmNWQ3YTA2MTUxMjAyODFkOTRjYWZmMjdkNWQyM2U2NTUwZWFiMTQ1NmU4NjBjN2YiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3ByaXZhdGUtb3BlcmF0aW9uLWhvc3QudGVzdC5tanMiOiAiZjhiMDFmNzg3NDMwZTgxNzEwM2IyZjcxODk3OTMwMDQxZTMwZjM1OTc2MDcwNWUxZGY2N2U0YmI2ZjZjM2NiOCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvcHVibGljLXJlcXVlc3QudGVzdC5tanMiOiAiMWQ5YTQ0YTdkMzc5YTMxMDk5NDUxOWYwOWVjYzM4NjllNTUxNGU3NTNiMzhiNTUxZjJhMzdmMmZhM2ExMWVlYiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvcHVibGljLXdlYi1zb3VyY2UuaW50ZWdyYXRpb24udGVzdC5tanMiOiAiMTdhMGFhMGY2ZTYyNGZiMTI4MGUwYjY1ZWY2Mzg0ODExNjhjNTFiNzliOGY3NzM4ODhjMjdkMTY2NDNhZjY5NyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvcHVibGljLXdlYi10cmFuc3BvcnQudGVzdC5tanMiOiAiNDhhNWMyNDVkODI3NjdmNjgyYjI1NjZiODk2MzRlYmJhZDAyZTVjM2YyMzgzYjljZmQ5OTkwNDkzMjJjNzBjOSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvcmVjdXJyaW5nLWN1cnJlbnQtZTEudGVzdC5tanMiOiAiOWM2MTA4YzA4NTVmYzU2ZmJjODgwMWYxMWU0NTQwMjQxYzQ3MmMzYWNmMTM0Nzc2MGQxODBhY2M0MmRlODlmZSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvcmVjdXJyaW5nLWpvYi50ZXN0Lm1qcyI6ICI1MWEzOGNkNGM3YTg3ZWM3ZGUyYzYxY2NhOWQ3M2E1MWYyYmZjZmNjMTRlOTYyZjk0NzFlYjcxOTE5YTAxY2Y4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9yZXBvcnQtYWRtaXNzaW9uLnRlc3QubWpzIjogIjBlNWM0ZTQ4MDVhZmFlMGM1NjcxOWViZDQ1MTUzZjBjMGRjZGZlNTIxZjY1YzgzYjQ0M2Y1ZDIxNTA0ODBjNWEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3JlcXVlc3QtY29udGludWF0aW9uLnRlc3QubWpzIjogImNmMDkzMjJkY2ExNjI5MDMzMDI4ZGQxNjNmNzgwMWY3NDFmZWMzN2VhYmI0MTg4NGVkMmMyMTYxN2VhZWFhYzUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3JlcXVlc3QtaW5zcGVjdGlvbi50ZXN0Lm1qcyI6ICJmOTZjYmYxMzc5ZDdjMWNjZmQzOGFjZGEyMzEzNmYxYTFkYWQ1YjdiMzVmMDhiMzNhMjlhYjBkNTgyZjk3YTA0IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9yZXF1ZXN0LW9wZXJhdGlvbnMudGVzdC5tanMiOiAiNmM1MzRiZWExMThhZTQ4NDYwN2QzMDAyZjcyOWYxY2Y5NDA5ZjE5OTlmNjQ3YzkwYTViMzg0MDkwNTgyNDFkZiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvcmVxdWVzdC1yZXNlcnZhdGlvbi50ZXN0Lm1qcyI6ICI4NTc5NWQxM2M5MzkzNDE5OTA2MmUwNzZiMGRlMjg4MzVlMjk0Y2EwODU4NzEzMTg2OGFlZTM3YzNlMzBjNGVkIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9yZXF1ZXN0LXdvcmsudGVzdC5tanMiOiAiYTIzYzVlYzA5MjI5MzA3MGUyNzhjZDg5MmFiMmEzNzIxYTA0ZWE3ZTkxZjE5OWYwMTJlMjNkY2Y4NWZlMWYxZCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3Qvc2VydmljZS1yZWFkLnRlc3QubWpzIjogIjk3NWM4ZGY0NWIzYTQ4NjMxZmYyZDdhNWU0MThlZmZhNjJlNjhiOTI4MzBiOGZhNDc3NTRmYmFiYjdkNjVlMjgiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3NnMi1kZW5pYWwtYXVkaXQtcmVhZGVyLXBvc3RncmVzLnRlc3QubWpzIjogIjI1NjUwMzdmZmI5YWM4YzA4YzJjYmU1MzM1YWZjY2IwMDQ4MDIxZmU5MDY4MzFiODdmNGI1YjU3NTQ5MjJmMGYiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3NnMi1kZW5pYWwtYXVkaXQtcmVhZGVyLnRlc3QubWpzIjogIjFhYjk3Yzg2NDAwM2Q3NTBjYWQwMGQ1ZjFlY2UwNzc3YjE5N2RlN2Q5MTNlMjg5OTVjZTAwNDRiZWY4MWUxNTciLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3N1cHBsaWVyLWRlbGVnYXRpb24udGVzdC5tanMiOiAiYjVkOWZmNzdlNGFiZGY1YWYzMzZkOGE2ZWQ0Mzc2YzcxNDliOTVhOGI0MjAwMjNlZjBkYzQyZTk2YjkxYzQwNCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3Qvc3VwcGxpZXItZXhwb3J0LnRlc3QubWpzIjogImVhODNiODBhZmEwN2NmMGY5M2Y5YjYxN2ZjYjViNDc1NGZlMWZiYjQzZGFkMzM2M2VlNDQyNjRjMjcxOWE0OTIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3N1cHBsaWVyLWxvY2F0aW9uLWFkbWlzc2lvbi5pbnRlZ3JhdGlvbi50ZXN0Lm1qcyI6ICI0ZTAwYjAzMTM5MjA0MjVmYWY2MzRkN2Q3ZTcxOTBmMGUzYWM2MzJmZDU1NjdkZmQ2ZTM4YTg3ODEwZDJhNDZlIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9zdXBwbGllci1sb2NhdGlvbi50ZXN0Lm1qcyI6ICI4MGI3MDVlN2RjYjY1NzdmYTZhYzE2NjE3NTA3Y2E3MmI3N2RhYmY5MzMzOWMwYWEyYTg3NTJlN2M0MTQwMjEzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC90eXBlcy9hcGktcGF0aC5tdHMiOiAiOTA2ODEyY2UwOTJhZTgwY2ExNDBjNDQxNjVjZTEyYjJmODBmZTQzNTU1OGQ1NDhmYTFjMzg4OWRjNTgzNTc5NyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvdHlwZXMvZGVsZWdhdGVkLXByaXZhdGUtcGhhc2VzLm10cyI6ICI4NzY0ZTFlMGQ0YTBiMjFmZTAxNjIzNzQ2ZjJlMjBlNzBhZjllYWQwMDdjZDMyNDdkZTBiOTVlNjdmZGUyOGEzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC90eXBlcy9pZGVudGl0eS1wcm9maWxlLm10cyI6ICIxZWMyNDJiYjU1ZDIzZjI0NmI2ZjJiMzFlMTBiOTkwYmY3YmM3OGQzODM0MDY2MDI2MzhmN2E2MWViNzFhMTE1IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC90eXBlcy9uYXRpdmUtZXh0ZXJuYWwubXRzIjogIjJjYjA3YTMyOTViNmYwZjMzNWFmODFlZTY4YTk4NGI1YTdjZmRkZmJiYWNiODc2ZWYzZGYxNDNmNTA4NmMxZDQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3R5cGVzL3JlcXVlc3QtaW5zcGVjdGlvbi5tdHMiOiAiZWU1MTQwNTFjYjY4MTE5YTFjZGJiZjVlZTE4MDM0YWUxZTYxNDNhMGE1ODEwZTc5ZWQ2M2Y4NjFjZGI1ODE3ZSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvdHlwZXMvcmVxdWVzdC1vcGVyYXRpb25zLm10cyI6ICJlNGE1NzhmYTMzNmVjNTMwNTVlYWIwMjgyZDM5MWEwOWQzM2RkODI1M2JjZmNlMmJlODI4NDU1ZDY3M2E5YjBkIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC90eXBlcy9yZXF1ZXN0LXdvcmsubXRzIjogImQ3NzA3YjA2ZDQ2MzJjODY2MjAyZTVlMWM5MjBmMGY3ZGU4NmVlMWRhZGZkNGY1NTAwZjkyZWZjZjkxOGUzMDUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3R5cGVzL3N1cHBsaWVyLWRlbGVnYXRpb24ubXRzIjogImVmN2ZjZjE1NDFiMDdiNDc2NWNkZWU3NWZlMTA2OGFiOTBiZjZkMGNmZjgzNWVjN2ZiOGZmZjhjMTJmYWVhMGUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3R5cGVzL3N1cHBsaWVyLWxvY2F0aW9uLm10cyI6ICJkYTZmM2FiMjI3NjdmNjA2ODM3NjE3NDQzYmRmMDM3ZjE0MjY5M2UzNWYzMTAzZTRmZTg1MDAxNDcwYzMwYzJmIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC90eXBlcy90c2NvbmZpZy5qc29uIjogIjYxNzQ4ZTRjZTBkYWIyMWYzZTI1OGY5YTk2MTkwZjFmMmM4OWYzNWMxODdhNDllMzkyYTVlYmYzYWUxYTY3NWQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3VubWV0ZXJlZC1yZXF1ZXN0cy5pbnRlZ3JhdGlvbi50ZXN0Lm1qcyI6ICIwNmE1OGE1Yjk2YjM0YzBiZjJhYzVmYWEyNjdmMTQ3M2MyNTM2OTJlMzc2OGRlODJlNjliYWQ4ZDMwYTliODI2IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC91bm1ldGVyZWQtcmVxdWVzdHMudGVzdC5tanMiOiAiZGU0YTA1YmQ5Mzg0YjE4ZWRmZDc3Y2ZhZGNmZTg4NjYwOWVkNjA3M2U1ZWJhNzYyZjM2NGY0MmIxNGFiNmIyYiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvdW5tZXRlcmVkLXNvdXJjZS50ZXN0Lm1qcyI6ICJiMWZkZWUxMzU2Mjc5ZDg1Mjg1Njc5MjlmNmEzNzk4ZGZjNTFkZDJjNDVkYzk4ZTFhYjc5N2U1NjgzOTcxZTcxIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC91c2VyLXByb2ZpbGUudGVzdC5tanMiOiAiOTU0M2I5MDA5YmU1OTRhNGViZGI0ZmY5YmI3NmM1OTJjODBjZjBhMWY0YzA2MGRlMDAzMDE5M2Q3ZjgxYTRhOCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3Qvdm9jYXRpdmUtZGljdGlvbmFyeS50ZXN0Lm1qcyI6ICI4YmYwMWI0ZjVjMTM4YzkyMzI3MTAxYjhjNzk0M2U1ZWU4MmU3MWNjOWNlOTkxN2I3YTdmZjBmZDYzYWNjNDZmIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1zb3VyY2UtaHViLWNvbnRyYWN0cy9SRUFETUUubWQiOiAiMTkyZjljNWJkMTFhYWI3MDFiYzRiYWEwM2I1Njk2OGM0ZDI3MGZkMjYzZTJkZmUwZjNjMjVkYmMxZWJhMTYzNCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tc291cmNlLWh1Yi1jb250cmFjdHMvY2FsZW5kYXItc3RvcmFnZS1hY2NlcHRhbmNlLXYxLmpzb24iOiAiYmQ1N2M5YmM3Njc0OWVmMTE2ZTViOWJjNzAzZTNhOTIzMTVhNzk3NjdlNzU0YWJmZmU0NjI5YjEyY2FmYmRhYiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tc291cmNlLWh1Yi1jb250cmFjdHMvY2xpZW50LmQubXRzIjogImJmZWViM2YwM2JjN2Q1ZjZkNzNjNWQ5ZGQwNzhlYzI3YThlZTQ2MmIxZjI1YjNhZWNhN2NhMjBkMWRkZjkyMzUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLXNvdXJjZS1odWItY29udHJhY3RzL2NsaWVudC5tanMiOiAiN2U0YTJhOWFjMjI0NTE1OGRjOGQ5YmRhYzY2ZDhjN2U1MzY3ZjNkYzFmZWVjMTcxOGExZGMyMmMyNTg2YjVhZSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tc291cmNlLWh1Yi1jb250cmFjdHMvY29tbW9kaXRpZXMtdjEuZC5tdHMiOiAiNGVlNTBhYTI5NmYxOWNmMjgzOTNlNmZkMDQwNDFiM2YzMTU4M2M1ZDdhNDBiNmE2NTMwMzNiYTYwYzg3ZDk2YSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tc291cmNlLWh1Yi1jb250cmFjdHMvY29tbW9kaXRpZXMtdjEubWpzIjogImUxYjQ2ZjUxMGI2Mzk1MWZjYTcwMDlmOTIyYzE1MGJmN2MwOGM3MzYzNjIxNzJiZTRiMzYwMzhhYTJkNzU2ZWMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLXNvdXJjZS1odWItY29udHJhY3RzL2luZGV4LmQudHMiOiAiNDdlNjE1YjcwNDA1NWU1MGE0ZjFlYjA2ZDViZDVmNWJhMWRiOTliNWNkOTczY2NjZmYyOWQwZTAzNzY0YTIyNCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tc291cmNlLWh1Yi1jb250cmFjdHMvaW5kZXgubWpzIjogIjhiM2NmZDU4M2YwZDNmNGZhNjIwMWFmYTMyMTk3NDgwMTgzZGE5YjRlZGIwMTg2ZjJmN2Y2Yjg2YWEyNjljMjEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLXNvdXJjZS1odWItY29udHJhY3RzL3BhY2thZ2UuanNvbiI6ICJhZWRjMTE5ODkwOGRkNmQ0OTY4NjkwNTcyZWQ2ZmM5NzNlYmUzN2ExOWY0MWJmMTQyZDhlMjExMWUwNWZmMDRjIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1zb3VyY2UtaHViLWNvbnRyYWN0cy9zZW1hbnRpYy1jb250aW51b3VzLWFjY2VwdGFuY2UtdjEuanNvbiI6ICJmNjMzNjRjOTk3ZGFjZGI3NzlkYTg2MTY4NWE5M2ZhYTI3ZDdiOGJjYTg0YTc1YzZkMjc3YzljMTg4Y2NlYTc2IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1zb3VyY2UtaHViLWNvbnRyYWN0cy9zb3VyY2UtYWNjZXNzLWNvbnRpbnVpdHktYWNjZXB0YW5jZS12MS5qc29uIjogImM5OTMyM2M2NjkwZDQ4ODk5MmM0NDVlZmY0ZTFjMjZmZTQ4ZDgxZWRlMjY3YjZmNWYyYWQ0ZGYyMDg3Njg1NDAiLAogICAgInNjcmlwdHMvZ292ZXJuYW5jZS9wbGF0Zm9ybS1zb3VyY2UtaHViLWZvdW5kYXRpb24udGVzdC5tanMiOiAiMTg5ZTNlZTE0YTJlOWMzZmU1MmQ1M2ZkMzQwNGU4ZmNhMWUxY2E4MmYxMjBhYjZhYzI0OTA5YjljZWYwOWFjYiIKICB9LAogICJzZGtEaWdlc3RzIjogewogICAgInJlcG9ydEFkbWlzc2lvblNjaGVtYURpZ2VzdCI6ICIyOTZjYTdlYTM5ZjZiYWVhYTllYTVkZTQ4NDZhOTQ2ZTU4MDRhMGJjNWZmNTNkMGNhNTJjY2FhMDhlYjllOThlIiwKICAgICJyZXBvcnRBZG1pc3Npb25Tb3VyY2VEaWdlc3QiOiAiZjI0ZTNmNzFlZjc2ZmRiMWU4OTM1ZDBkZGM5MzVlYTk2YzE0NmQ5M2I3ZWNiYzlkNmE0YTRlMmQ3ODc5Zjc5NCIsCiAgICAib3BlcmF0aW9uU291cmNlRGlnZXN0IjogIjE3MjJmMTYwNGRmNDJhZWMwODRkZjBmZjc2MTAyNDBhMjVlNjg3Y2FmZmQ1ODU0N2RiZWQzMjBhMjAwNjc2ZWQiLAogICAgImlkZW50aXR5U291cmNlRGlnZXN0IjogIjY2MmY2Yzk1MTM4YTBmOGNkOGY4MzVjNTY5MDg0ZDY2OWZiZTg1ZTM0YTc2MjY3NjU4NDI5N2VjZDVmMDM2MDYiLAogICAgImFjY2Vzc1NjaGVtYURpZ2VzdCI6ICIzNTY0NjM0OTJjMzMwNGNhMTFmYTUzM2Y2ZTk5ZjFkNDE2MjhhM2FiODMwNDg4MTQyYzYwMzBmYjlhOTIwZmYyIiwKICAgICJhY2Nlc3NTdG9yZVNvdXJjZURpZ2VzdCI6ICI3MWU0MmY1ZTE5NGY4YjI1MWM4NmE3MGMyMmJmYmQ3Y2I5NDBjZjY2YjgyNzkxNTliMDg3ODFmMDQyZWM5ZjQ3IiwKICAgICJtb2R1bGVBdWRpdFNjaGVtYURpZ2VzdCI6ICJhZjI5NjA3NGI4YjRkYWIyZjk1MmUxZDJlMDU1M2UxN2Q2NTY3ZjQ4MDE1Mjg3MGQxNTFkYzM2YzkzMDJlNmFjIiwKICAgICJzZXJ2aWNlUmVhZFNjaGVtYURpZ2VzdCI6ICJmNzc1N2RjNTgwNWIzNzU5OTU5NTA1ZmE4NTI3MTVlNzBkMjA3ZTk0YmY1ZDg1ODI3ZGIzZDUyYjBhNWQwZDQ5IiwKICAgICJwcml2YXRlT3BlcmF0aW9uSG9zdFNvdXJjZURpZ2VzdCI6ICI2M2QyZTI3MjFmMmE3YmMyMjIzZTkwZjM5MTkyZTQ5MzNmNjU3YTg5ZjkxYmUwM2M4NGRiN2RiOTk1OGY3YTA4IiwKICAgICJtb2R1bGVTY2hlbWFEaWdlc3QiOiAiYzRlYTE4ODNhZjMxMDkzNGIxZTgzZGZjZjkzNmJhMTVkZmMzMmEzZjRiZTIwNmM3NTJlZmUyZDY5YTU1YjllZCIsCiAgICAibW9kdWxlU2NvcGVTb3VyY2VEaWdlc3QiOiAiMWEzN2E5YzVjY2IxOTUxNWJhZjM0M2ExMjJiM2M5YTllMjQ2YzE4OTk1YjQyMTg1NGM0YTBlZjdiNDIxMWJmOCIsCiAgICAiY2xlcmtDb25maWd1cmF0aW9uU291cmNlRGlnZXN0IjogImIzYmRhZDg2NWExNmNiZjY3N2RiMWRkNzQ1MGY1OTQ4NzBhYmNhMzBmOGEyNTJiZDRkMzYxZDIzODc0MTcyNDYiLAogICAgImV4dGVybmFsUmVxdWVzdFNjaGVtYURpZ2VzdCI6ICI4MjQ0YTNhMDJkNGVmNTgyMTgyMmE2Njg0MDIzMTQ4YzQxYmM5Y2FhYzM1NWM5ZjEyMDAyMTVlMWEzMzlkZjc5IiwKICAgICJyZXF1ZXN0TGVkZ2VyU291cmNlRGlnZXN0IjogImQyNGExYzk4ZWZlMmYwNGEyZDljZDYzMzVmNzViZDZhMzdlZGE0YmZlMGVjYTBlYmFlNzEyYTYzOGU5ZTQzZDUiLAogICAgInJlcXVlc3RRdW90YVNjaGVtYURpZ2VzdCI6ICI4OGM1MDE0ZGIwMjdjNDA1NjhmY2M3MzdhY2JjZjI3NzY2YmI1ZGIxYzQzNGMzMmNlNmMyMzZhZjg1OWQ5MGVmIiwKICAgICJyZXF1ZXN0UmVzZXJ2YXRpb25TY2hlbWFEaWdlc3QiOiAiMGFmNWVlZDI0MWFkMWRiMDhiZmVkODljOTVjNDdlZjIxYTdkYmVlZDBlZTU0YmNjY2NlNTIxNjRkZGNjNDEyNyIsCiAgICAiZGVsZWdhdGVkSm9iU2NoZW1hRGlnZXN0IjogIjZhMTIxMzJlZmFiMzk2ZTZlNjQ3ZTE1ZDFhOTcxMWQwYTFiYWNhYWFiNDQ4MjYzOTE3OGFjZDAyNThkNTE4Y2IiLAogICAgImRlbGVnYXRlZEpvYlNvdXJjZURpZ2VzdCI6ICIyYTJiYzY2MjYwYmMzM2IxYmNhZmU4MGM5YTFlMWY1OTRjMDIwNmI5ZWZlMzYyMDgyNzYwYjFmMjRkOGU3ZjRhIiwKICAgICJzdXBwbGllckRlbGVnYXRpb25TY2hlbWFEaWdlc3QiOiAiY2QxMmY5Yjg4Mzk3ZGE4ODI0MTQ5OTU0OGI4YTU5NzdkMGFjYTgzMGFkODNjNTNhMWJjZjE0NjI2NTUwMzU1NSIsCiAgICAicGxhdGZvcm1Jbmdlc3Rpb25TY2hlbWFEaWdlc3QiOiAiMTRkNDZlYzI4MGU2MjRkNzk5MzA4MzNiMDIyYTQ2ODY2ODY0NTU3Y2VjYmYyZTNiNTViMWExMTQzZmI5ZDY2YiIsCiAgICAicGxhdGZvcm1Jbmdlc3Rpb25Tb3VyY2VEaWdlc3QiOiAiZjJiM2UyNzJiMDBiN2ZlMmRjNTFjMzQ1ODI2ODU1ZTJmZDE0MjZiYzQ5YTg0ZmYxMWZkMjgzMTc4NTRkZDliYyIsCiAgICAidW5tZXRlcmVkU291cmNlU2NoZW1hRGlnZXN0IjogIjlmZTU2YzU0YzIyZmU1NGFhNDg2OTk2NmNmMDBlNzM0N2U4YzBkMDQwYjFkM2Q4MTEwZmM3OTUyYTc4ZDVlMTMiLAogICAgImFwaVBhdGhUcmFuc3BvcnRTY2hlbWFEaWdlc3QiOiAiYmQzNTM2N2YyMmVjY2IzNGRjNmM4ZjYyYjNhODJiZmM4OTQ3NDcxMTQyZmM1ZGFhYjQ1YTMyZDY3YzA3NzA3YyIsCiAgICAiZXh0ZXJuYWxDYWxsU2NoZW1hRGlnZXN0IjogIjY5ZGI0ZWMzNzg3OTM3YjI0OTIyZjdhY2ZjMjY3ZTVhYWU0MDBkZGM0NGUwNzk5ZWZmMDlmYTdlNmQ4N2UyMDYiLAogICAgImV4dGVybmFsQ2FsbFNvdXJjZURpZ2VzdCI6ICI4YTZkZTdiZjU4MTcwZTk3YTAxZGM2NTZmMGVmODIyNzAxYTVmZjRkYWUzNDNiZmE5ZTVkM2U3YTM4ZTgyNWE4IiwKICAgICJtYXJrZXRTeW1ib2xUcmFuc3BvcnRTY2hlbWFEaWdlc3QiOiAiZmVlMGY4NzM4ZjdjY2I4NDgxY2UyODk0YjZlNWE4NDc5MjI1NmQ1MjMwZWYwZWYxNTg1ZmMzNGFjODUxZDUwNCIsCiAgICAibmF0aXZlRXh0ZXJuYWxUcmFuc3BvcnRTY2hlbWFEaWdlc3QiOiAiNmZhZmY1ZjI1OGI3MWNmMjUyNWQ3MDVjOGZjZjM4YzhhZWY5MzMxYzRlOGYwYmRkNmYxYWY3NGU2Y2Y3NmJkZSIsCiAgICAicHVibGljV2ViVHJhbnNwb3J0U2NoZW1hRGlnZXN0IjogImYzMzRlMGVmZTk5YWFjNzQyZWNhZDUzZTljZmE0ZDAxOTlkYmQyMzMzYTU2NzkyYzU4YzM4NzYyMWI1YjE3NGQiLAogICAgImRlbGVnYXRlZFByaXZhdGVQaGFzZXNTY2hlbWFEaWdlc3QiOiAiMTNmNGJiMzc0Y2JmYjMxNjA0ODIzMDgzMjYxYmJjOGY1MTQyZTg4YmU3NDQzYjcwNGM3OTJhMjMyZGVmYjZlMyIsCiAgICAicmVxdWVzdENvbnRpbnVhdGlvblNjaGVtYURpZ2VzdCI6ICJkMTJiMmU0MDRjZDZhOTE3NGY5NTRjMjMzOTgyNjMzMDc2NTAxZjdlYTQ5M2ZhY2QwY2FiZjM0YzcwOTYwNGMxIiwKICAgICJyZXF1ZXN0Q29udGludWF0aW9uU291cmNlRGlnZXN0IjogImQ0OTY3M2VjZWMzYTg1ZGFkNDc4YjRlOGQzZTM4YWEzMDI0MWNmMDRiNjFiNmE3ZGZiYjk5ZTdhZjMzYzNjNTMiLAogICAgInJlcXVlc3RJbnNwZWN0aW9uU2NoZW1hRGlnZXN0IjogIjAwZGI0ZWJhZTY2NmY2Y2Q5NDQ3NWI3ODlmZWNmYmI3NzVjMGViYjJkNjZmODdlNTk1ZDY3NGI4MjdjZGYxM2QiLAogICAgInJlcXVlc3RJbnNwZWN0aW9uU291cmNlRGlnZXN0IjogIjc3MmYxZjVhNThlOGU1NDRkMjc1YzRiOGJiMGFiMDk3NzQzMTdhNjY3M2MxZjZiZDg1NjNmOTZmYzZhMTk4MTEiLAogICAgInJlcXVlc3RXb3JrU2NoZW1hRGlnZXN0IjogIjE5ZmIxZDkwNDViY2NkYjMyOTkzMTdiNGM1YjdkZjQxZTM2MWU5NzFjODNhYjY4M2E1NWI1NmQ2ZmJjOGU1ZmUiLAogICAgInJlcXVlc3RXb3JrU291cmNlRGlnZXN0IjogIjFiOWE1NmFhODU1NDhmYTAwMjUzNjZiZjcyNWNjYWQ1YzRlZjI3OGY0Mzc1M2RlZTk3MTRlYTk3MTk3YmVlODYiLAogICAgImFkZGl0aW9uYWxSZXF1ZXN0U2NoZW1hRGlnZXN0IjogImEwYmQyMWEyNjhlNDFmOGE0MWJlZmFkNzc3Zjc3MTdmYjMwMTRmYjg1MWZmNDJjZGIyOTAwMDRmOTNhOThmOTQiLAogICAgInJlcXVlc3RPcGVyYXRpb25zU291cmNlRGlnZXN0IjogIjY1ZTFkNDYyNjlkZjU3Y2NkN2YzZjE2MzdlOWFjNmE3MzE3MWVjYmRhZDAyYjM1Njc3ZDIzNDY5ZDczZTcyMzciLAogICAgInB1YmxpY0lkZW50aXR5UmVxdWVzdFNvdXJjZURpZ2VzdCI6ICJhNGYyYzQxZGY0ODc3MDQ1MjJlNWFjMmU3M2U4MGU2NjI5NTcxM2RkNmE4NGJkNGY5ODRlZGQ1YzA3Y2RkMzk0IiwKICAgICJzdXBwbGllckxvY2F0aW9uQWRtaXNzaW9uU2NoZW1hRGlnZXN0IjogIjkwYWMxZDI4MTAzZjY4OWVkYzhkMTE5NzkyMTBjZTgzY2Q2MjE4ZTlmMzU0OWYzNzE1MGZkMzA3ZDE2NWU5Y2MiLAogICAgInN1cHBsaWVyTG9jYXRpb25TY2hlbWFEaWdlc3QiOiAiMzRlYzYzM2RiZjM4ZGZmZmQ2YjM5NTRhZTc5YjBlZjZmNzcxZDc1YWQ4ZjA0NDM4ODJiZTcxY2E3OGIwODRlNSIsCiAgICAicHJvZmlsZVNjaGVtYURpZ2VzdCI6ICJhNDNlMTQ2Y2VlMWFkNWU1Yjk1NzUxNzgxZjY5MTY5NWI2NmUwNjFiOGViMDc2NDIyMGViZjI1YzQ0ZjUyYWYzIiwKICAgICJyZW5ld2FsU2NoZW1hRGlnZXN0IjogImVhOGEyM2E0ZDlkYjkyNTg3YjFiZTFhYmRlNjdiZmE1NGNmMDYxYjc5Y2U2M2VhZTA5ZTk2ZGIzZGEyMGVlNzYiLAogICAgImRpYWdub3N0aWNQaGFzZVNvdXJjZURpZ2VzdCI6ICI1MjgxNjkxODA4N2I5YmQ0MzdjOGM3NjE5YmU2NDMxNDZmNWFmOTUyN2VhNjkyMjYzYjRmMmFhMDQ3MWM3NTU2IiwKICAgICJjdXJyZW50SHVtYW5SZWFkU291cmNlRGlnZXN0IjogIjdiNzJhZTQ1MmUyNDg5ODFiZDIzMGNhOTU1OTA5YWNkMzgwYWIwN2RiMGQ0MTE4NDAwZGFiYmY5NWEwM2NiZWQiLAogICAgInBlZXJPcGVyYXRpb25Tb3VyY2VEaWdlc3QiOiAiYWRmMzQ4Y2Y0NDI0ZjM2ZDBjMmI5NmFjY2E1NmE0MDg3ZTJiYjAyYTQxMDc3MDg3ODhlNTU5YzFmY2Y1ZDZhNyIsCiAgICAibW9kZWxFeGVjdXRpb25TY2hlbWFEaWdlc3QiOiAiMWQ0YjZhZjc5MDBiNDRmM2Q2YTMxMWJkY2VmODUyODBkMWI1Yzk2OGNhNjcxMjhlMGU2NDFlOWFkYjhkMjUzYyIKICB9LAogICJvcHRpb25hbFBhY2thZ2VEaWdlc3RzIjogewogICAgImN1cnJlbnRGcmVzaFJlcG9ydFNvdXJjZURpZ2VzdCI6ICJkMWRjMGY0N2UzNDMxNjdlODRhNmUyN2M5OWQwNzUwNTEwNzI0NDkwOTcyZmJmYmQ5M2U0Mzk0ZTlkNzAyMzQ4IiwKICAgICJyZWFkb25seU1pc3NSZXBvcnRTb3VyY2VEaWdlc3QiOiAiYTcyZGUyOThhMDc4ZjVhNDFkNDY2MGZjOThjN2RlYmUwMGJiMDQyNTJjNmYwMzZmYWU2N2RiOWE2Yjk0MDg2OCIsCiAgICAicm9vdEF0b21pY0NsYWltU291cmNlRGlnZXN0IjogImIzZDZmMjExMGY0MWNhOTNjYWM2YTk0OWIxMTNhODU4MmI2NDA3Njg4ZDgxZGYxOTM1Y2Q4OTkwNDI0YjM5M2EiCiAgfSwKICAicHJlc2VydmVkUmVjZWlwdHMiOiB7CiAgICAiYXBwcy9zZy1ydW50aW1lL29wZXJhdGlvbi1pbnRlZ3JhdGlvbi5qc29uIjogImE2YmY1MDk5M2M5OGE3MWFlY2NkMzQ5ZGQ5MDRiYWFmYjUzYjNjZDY1MzMyNGQ5N2JhYjNmYzVlMzRhYzUwOWYiLAogICAgImFwcHMvc3JtL29wZXJhdGlvbi1pbnRlZ3JhdGlvbi5qc29uIjogIjEzMDNhYzgyYzA1NzBjYTQ5MjlmNjRlMTYyMGUyZWM3YTZiZmQzODA5NjA3ZjU3ZWIzM2RhNjIxYzhlY2QwNmQiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9vcGVyYXRpb24taW50ZWdyYXRpb24uanNvbiI6ICJhOGI0M2Y0ZjYyMTM4MDY4NDMxNjBkNDM3M2JiNjJiZmQ5MzU3YmEwM2NmYmMxNjg2NWZiMmJjZTI2NmY4OGYxIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvYXNzaXN0YW50LWNvbnRleHQtaW50ZWdyYXRpb24uanNvbiI6ICJkOTMyZjIyNzk3Nzc4OTY0MzA4NmI2YTllYjE3OTU5OGE2ZjQ4MDcxOTY0YjJkMjZiYTgyZDI1ZmNlYjdiMmVjIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvYXNzaXN0YW50LWNvbnRleHQtaW50ZWdyYXRpb24uanNvbiI6ICI0MDU3Mzc5ZTAyYzdiNjk4ZjNmMjQzNDhjNDBiODQyNzVkOTJjM2E4OTJiNTVlOTZiMWM2ZDIzMTc1Mjk4ZGZjIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvc2F2ZWQtc2VhcmNoZXMtaW50ZWdyYXRpb24uanNvbiI6ICJmY2ZlYTNhZTczNmNmZDM0NDZkYWM3YzcwYzM0ZjZmNTlhNzIzYTQ4YmRhZTExMjM0NzA2ZDc2ZjAxNjUyYTZjIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvcHJvY3VyZW1lbnQtaW5zaWdodHMtaW50ZWdyYXRpb24uanNvbiI6ICI2ZGNhMDZkOGIwNzMxZTU4NTkyNTEwMGIwNTc4ZDQxYTYxNzExZjMzNTk0MDM1MGQxZWEzMmMyOTZhM2Q3MTc3IiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvYXNzaXN0YW50LWVjci1pbnRlZ3JhdGlvbi5qc29uIjogIjU4MTRlMmU1Y2JkZjFhMzJkMjJjZmYzYWE1NWRlODA2ZWMzNGM5ZGViZGVjYzIxZmYwNmM0ZjlmODg3YTgyYmMiLAogICAgImFwcHMvc2ctcnVudGltZS9hc3Npc3RhbnQtbWFya2Rvd24taW50ZWdyYXRpb24uanNvbiI6ICIyN2ZmMDZhZmY4YmM0NDU5MmYwMDczNzMyNzQ4ODM0Yjc3NTkxODJmYTQzMDdkOTAxYzdkNjMzMDQzODFhMzhiIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvcmVnaXN0cmF0aW9uLXN0YWdlLWktaW50ZWdyYXRpb24uanNvbiI6ICI0YTdhNTcyZTY3ZTEyZWQ3M2M1MjM1MDJjZWY0Y2I0MzIwMDllNzM1NzM3ZGY4NTE0MTlkODA4OTg2NTNmNDE0IiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvYXNzaXN0YW50LXNlbmQtYXJyb3ctaW50ZWdyYXRpb24uanNvbiI6ICI2MmM2YWY2ODE3YTAyMmMzMTc4OGQ4MDFjYzBlYWMyOTNhMjRiM2YyNWQ5ZTUyOWQzMmIxYmZmNDkwOGZhMjMwIgogIH0sCiAgImNoYW5nZWRQYXRocyI6IFsKICAgICJhcHBzL2FyY2hpdGVjdHVyZS1sYWIvZWNyLXN0YWdlMDMtc2RrLWNvbXBhdGliaWxpdHkubWpzIiwKICAgICJhcHBzL2FyY2hpdGVjdHVyZS1sYWIvdGVzdC9wYXlsb2FkLWNhcHR1cmUtcHVibGljYXRpb24udGVzdC5tanMiLAogICAgImFwcHMvYXJjaGl0ZWN0dXJlLWxhYi90ZXN0L3ByaXZhdGUtcmVjdXJyaW5nLXNvdXJjZS50ZXN0Lm1qcyIsCiAgICAiYXBwcy9hcmNoaXRlY3R1cmUtbGFiL3Rlc3Qvc2RrLWNvbXBhdGliaWxpdHkudGVzdC5tanMiLAogICAgImFwcHMvZGFzaGJvYXJkLXByZXZpZXcvcGFja2FnZS1sb2NrLmpzb24iLAogICAgImFwcHMvZWNvbm9taWMtY2FsZW5kYXItcnVudGltZS9wYWNrYWdlLWxvY2suanNvbiIsCiAgICAiYXBwcy9pZGVudGl0eS1ydW50aW1lL3BhY2thZ2UtbG9jay5qc29uIiwKICAgICJhcHBzL2lkZW50aXR5LXJ1bnRpbWUvc3JjL2h0dHAtaGFuZGxlci50cyIsCiAgICAiYXBwcy9pZGVudGl0eS1ydW50aW1lL3NyYy9tYWlsZ3VuLWRlbGl2ZXJ5LnRzIiwKICAgICJhcHBzL2lkZW50aXR5LXJ1bnRpbWUvc3JjL21haW4udHMiLAogICAgImFwcHMvaWRlbnRpdHktcnVudGltZS9zcmMvbm9kZS1zZXJ2ZXIudHMiLAogICAgImFwcHMvaWRlbnRpdHktcnVudGltZS9zcmMvcmVwb3J0LWVtYWlsLnRzIiwKICAgICJhcHBzL2lkZW50aXR5LXJ1bnRpbWUvdGVzdC9yZXBvcnQtZW1haWwudGVzdC5tanMiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS9wYWNrYWdlLWxvY2suanNvbiIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3BhY2thZ2UuanNvbiIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NjcmlwdHMvbWlncmF0ZS1yZWN1cnJpbmcubWpzIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc3FsLzAwNC1yZWN1cnJpbmctc3Vic2NyaXB0aW9ucy5zcWwiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS9zcWwvMDA1LXJlcG9ydC1kZWxpdmVyeS5zcWwiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS9zcmMvaG9zdC5tanMiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS9zcmMvcmVjdXJyaW5nLm1qcyIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NyYy9ydW5uZXIubWpzIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc3JjL3J1bnRpbWUubWpzIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc3JjL3N0b3JlLm1qcyIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NyYy9zdWJzY3JpcHRpb24tYXBpLm1qcyIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NyYy9zdWJzY3JpcHRpb24tc3RvcmUubWpzIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc3JjL3N1YnNjcmlwdGlvbnMubWpzIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvdGVzdHMvcmVjdXJyaW5nLXN1YnNjcmlwdGlvbnMudGVzdC5tanMiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS90ZXN0cy9yZXBvcnQtZGVsaXZlcnkudGVzdC5tanMiLAogICAgImFwcHMvbWFwcy1ydW50aW1lL3BhY2thZ2UtbG9jay5qc29uIiwKICAgICJhcHBzL21hcHMtcnVudGltZS90ZXN0L2VtYmVkLnRlc3QubWpzIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvZG9jcy9wcml2YXRlLXJlY3VycmluZy1kZXZlbG9wbWVudC5wbC5tZCIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL21pZ3JhdGlvbnMvMDA0LXJlY3VycmluZy1tb25pdG9yaW5nLnNxbCIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3BhY2thZ2UtbG9jay5qc29uIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvcGFja2FnZS5qc29uIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvc2NyaXB0cy9taWdyYXRlLm1qcyIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3NyYy9jb25maWcubWpzIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvc3JjL21haW4ubWpzIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvc3JjL3JlY3VycmluZy5tanMiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9zcmMvcmVwb3NpdG9yeS5tanMiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9zcmMvc2VydmVyLm1qcyIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3NyYy9zb3VyY2UtaHViLWNsaWVudC5tanMiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9zcmMvd29ya2VyLm1qcyIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3Rlc3QvYXNzaXN0YW50LWNvbnRleHQudGVzdC5tanMiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS90ZXN0L3JlY3VycmluZy1tb25pdG9yaW5nLnRlc3QubWpzIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvdGVzdC9ydW50aW1lLnRlc3QubWpzIiwKICAgICJhcHBzL3BhY2thZ2UtbGltaXRzL3BhY2thZ2UtbG9jay5qc29uIiwKICAgICJhcHBzL3BhY2thZ2UtbGltaXRzL3NjcmlwdHMvY2ktcHJvb2YubWpzIiwKICAgICJhcHBzL3BsYXRmb3JtLXNvdXJjZS1odWIvcGFja2FnZS1sb2NrLmpzb24iLAogICAgImFwcHMvcGxhdGZvcm0tc291cmNlLWh1Yi9zY3JpcHRzL2NpLXJvdXRpbmcubWpzIiwKICAgICJhcHBzL3BsYXRmb3JtLXNvdXJjZS1odWIvdGVzdC9jaS1yb3V0aW5nLnRlc3QubWpzIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvY29tcG9uZW50cy9hcHBzaGVsbC9hcHBzaGVsbC1kYXNoYm9hcmQudHN4IiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvY29tcG9uZW50cy9hcHBzaGVsbC9hc3Npc3RhbnQtY29udmVyc2F0aW9uLXRyYW5zcG9ydC50cyIsCiAgICAiYXBwcy9zZy1ydW50aW1lL2NvbXBvbmVudHMvYXBwc2hlbGwvYXNzaXN0YW50LXNjcmVlbi1jb250ZXh0LnRzIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvY29tcG9uZW50cy9wcm9jdXJlbWVudC1pbnNpZ2h0cy9yZXBvcnRzLnRzeCIsCiAgICAiYXBwcy9zZy1ydW50aW1lL2NvbXBvbmVudHMvcHJvY3VyZW1lbnQtaW5zaWdodHMvd29ya3NwYWNlLnRzeCIsCiAgICAiYXBwcy9zZy1ydW50aW1lL2xpYi9hc3Npc3RhbnQvY29udGV4dC1zZWxlY3Rpb24udHMiLAogICAgImFwcHMvc2ctcnVudGltZS9saWIvYXNzaXN0YW50L2NvbnZlcnNhdGlvbi50cyIsCiAgICAiYXBwcy9zZy1ydW50aW1lL2xpYi9hc3Npc3RhbnQvc291cmNlcy50cyIsCiAgICAiYXBwcy9zZy1ydW50aW1lL3BhY2thZ2UtbG9jay5qc29uIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvcGFja2FnZS5qc29uIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvdGVzdHMvYXNzaXN0YW50LWVjci1pbnRlZ3JpdHkubWpzIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvdGVzdHMvYXNzaXN0YW50LWVjci1wcmVjaXNpb24taW50ZWdyaXR5Lm1qcyIsCiAgICAiYXBwcy9zZy1ydW50aW1lL3Rlc3RzL29wZXJhdGlvbi1jb250ZXh0LnRlc3QubWpzIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvdGVzdHMvcHJvY3VyZW1lbnQtaW5zaWdodHMtY29udGV4dC50ZXN0LnRzIiwKICAgICJhcHBzL3NybS9hcHAvbG9naW4vcG9yci1hY2NvdW50LnRzeCIsCiAgICAiYXBwcy9zcm0vZGVwbG95bWVudC9yb290LWF0b21pYy1jbGFpbS10YXJnZXRzLmpzb24iLAogICAgImFwcHMvc3JtL3BhY2thZ2UtbG9jay5qc29uIiwKICAgICJhcHBzL3NybS9zY3JpcHRzL2RpYWdub3N0aWMtdGVsZW1ldHJ5LWFkb3B0aW9uLnRlc3QubWpzIiwKICAgICJhcHBzL3NybS9zY3JpcHRzL25hdGl2ZS1leGVjdXRpb24tYWRvcHRpb24udGVzdC5tanMiLAogICAgImFwcHMvc3JtL3NjcmlwdHMvb3BlcmF0aW9uLWNvbnRleHQudGVzdC5tanMiLAogICAgImFwcHMvc3JtL3NjcmlwdHMvcHJpdmF0ZS1ob3N0LmludGVncmF0aW9uLnRlc3QubWpzIiwKICAgICJhcHBzL3NybS9zY3JpcHRzL3JlcXVlc3QtcXVvdGEtYWRvcHRpb24udGVzdC5tanMiLAogICAgImFwcHMvc3JtL3NjcmlwdHMvc3VwcGxpZXItbG9jYXRpb24tYWRtaXNzaW9uLmludGVncmF0aW9uLnRlc3QubWpzIiwKICAgICJhcHBzL3NybS9zY3JpcHRzL3hyYXktcGVyZm9ybWFuY2UtYWRvcHRpb24udGVzdC5tanMiLAogICAgImFwcHMvc3JtL3NyYy9zZXJ2ZXIvcm9vdC1hdG9taWMtY2xhaW0tYWRvcHRpb24udGVzdC50cyIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtY29udHJhY3RzL3BhY2thZ2UuanNvbiIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtY29udHJhY3RzL3NyYy9pbmRleC5kLm10cyIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtY29udHJhY3RzL3NyYy9pbmRleC5tanMiLAogICAgInBhY2thZ2VzL2Fzc2lzdGFudC1jb250ZXh0LWNvbnRyYWN0cy90ZXN0L3Byb2N1cmVtZW50LWluc2lnaHRzLnRlc3QubWpzIiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1nYXRld2F5L3BhY2thZ2UuanNvbiIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtZ2F0ZXdheS9zcmMvaW5kZXguZC5tdHMiLAogICAgInBhY2thZ2VzL2Fzc2lzdGFudC1jb250ZXh0LWdhdGV3YXkvc3JjL2luZGV4Lm1qcyIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtZ2F0ZXdheS9zcmMvbXVsdGktc291cmNlLm1qcyIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtZ2F0ZXdheS90ZXN0L3Byb2N1cmVtZW50LWluc2lnaHRzLnRlc3QubWpzIiwKICAgICJwYWNrYWdlcy9tYXBzLWVtYmVkL3BhY2thZ2UuanNvbiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L2luZGV4LmQubXRzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvaW5kZXgubWpzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvaW5zdGFsbC1yZWN1cnJpbmcubWpzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvbWlncmF0aW9ucy8wMTItcmVjdXJyaW5nLWF1dGhvcml0eS5zcWwiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9taWdyYXRpb25zLzAxMy1yZWN1cnJpbmctcmVjZWl2ZXIuc3FsIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvbWlncmF0aW9ucy8wMTQtcmVjdXJyaW5nLWRlbGl2ZXJ5LnNxbCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L3BhY2thZ2UtbG9jay5qc29uIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvcGFja2FnZS5qc29uIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvcmVjdXJyaW5nLmQubXRzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvcmVjdXJyaW5nLm1qcyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZnJlc2gtcmVwb3J0L3BhY2thZ2UuanNvbiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZnJlc2gtcmVwb3J0L3Rlc3QvY3VycmVudC1mcmVzaC1yZXBvcnQudGVzdC5tanMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9wYWNrYWdlLWxvY2suanNvbiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3BhY2thZ2UuanNvbiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3BheWxvYWQtY2FwdHVyZS9wYWNrYWdlLmpzb24iLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9wYXlsb2FkLWNhcHR1cmUvdGVzdC9wdWJsaWMtcGFja2FnZS50ZXN0Lm1qcyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3JlYWRvbmx5LW1pc3MtcmVwb3J0L3BhY2thZ2UuanNvbiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3JlYWRvbmx5LW1pc3MtcmVwb3J0L3Rlc3QvcmVhZG9ubHktbWlzcy1yZXBvcnQudGVzdC5tanMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9yb290LWF0b21pYy1jbGFpbS9wYWNrYWdlLmpzb24iLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9yb290LWF0b21pYy1jbGFpbS90ZXN0L3Jvb3QtYXRvbWljLWNsYWltLnRlc3QubWpzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL29wZXJhdGlvbi1jb250ZXh0LmQubXRzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL29wZXJhdGlvbi1jb250ZXh0Lm1qcyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9yZWN1cnJpbmctam9iLmQubXRzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3JlY3VycmluZy1qb2IubWpzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9wcml2YXRlLW9wZXJhdGlvbi1ob3N0LnRlc3QubWpzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9yZWN1cnJpbmctY3VycmVudC1lMS50ZXN0Lm1qcyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvcmVjdXJyaW5nLWpvYi50ZXN0Lm1qcyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tc291cmNlLWh1Yi1jb250cmFjdHMvcGFja2FnZS5qc29uIiwKICAgICJzY3JpcHRzL2dvdmVybmFuY2UvcGxhdGZvcm0tc291cmNlLWh1Yi1mb3VuZGF0aW9uLnRlc3QubWpzIgogIF0sCiAgImFkZGVkUGF0aHMiOiBbCiAgICAiYXBwcy9hcmNoaXRlY3R1cmUtbGFiL3ByaXZhdGUtcmVjdXJyaW5nLXNvdXJjZS1hZG9wdGlvbi5qc29uIiwKICAgICJhcHBzL2FyY2hpdGVjdHVyZS1sYWIvcHJpdmF0ZS1yZWN1cnJpbmctc291cmNlLmpzb24iLAogICAgImFwcHMvYXJjaGl0ZWN0dXJlLWxhYi9wcml2YXRlLXJlY3VycmluZy1zb3VyY2UubWpzIiwKICAgICJhcHBzL2FyY2hpdGVjdHVyZS1sYWIvdGVzdC9wcml2YXRlLXJlY3VycmluZy1zb3VyY2UudGVzdC5tanMiLAogICAgImFwcHMvaWRlbnRpdHktcnVudGltZS9zcmMvcmVwb3J0LWVtYWlsLnRzIiwKICAgICJhcHBzL2lkZW50aXR5LXJ1bnRpbWUvdGVzdC9yZXBvcnQtZW1haWwudGVzdC5tanMiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS9zY3JpcHRzL21pZ3JhdGUtcmVjdXJyaW5nLm1qcyIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NxbC8wMDQtcmVjdXJyaW5nLXN1YnNjcmlwdGlvbnMuc3FsIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc3FsLzAwNS1yZXBvcnQtZGVsaXZlcnkuc3FsIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc3JjL3JlY3VycmluZy5tanMiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS90ZXN0cy9yZWN1cnJpbmctc3Vic2NyaXB0aW9ucy50ZXN0Lm1qcyIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3Rlc3RzL3JlcG9ydC1kZWxpdmVyeS50ZXN0Lm1qcyIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL2RvY3MvcHJpdmF0ZS1yZWN1cnJpbmctZGV2ZWxvcG1lbnQucGwubWQiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9taWdyYXRpb25zLzAwNC1yZWN1cnJpbmctbW9uaXRvcmluZy5zcWwiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9zcmMvcmVjdXJyaW5nLm1qcyIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3NyYy93b3JrZXIubWpzIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvdGVzdC9yZWN1cnJpbmctbW9uaXRvcmluZy50ZXN0Lm1qcyIsCiAgICAiYXBwcy9zZy1ydW50aW1lL2Fzc2lzdGFudC1lY3ItcHJlY2lzaW9uLWludGVncmF0aW9uLmpzb24iLAogICAgImFwcHMvc2ctcnVudGltZS9wcml2YXRlLXJlY3VycmluZy1zb3VyY2UtYWRvcHRpb24uanNvbiIsCiAgICAiYXBwcy9zZy1ydW50aW1lL3Rlc3RzL2Fzc2lzdGFudC1lY3ItcHJlY2lzaW9uLWludGVncml0eS5tanMiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9wcm9jdXJlbWVudC1pbnNpZ2h0cy1jb250ZXh0LnRlc3QudHMiLAogICAgImFwcHMvc3JtL3ByaXZhdGUtcmVjdXJyaW5nLXNvdXJjZS1hZG9wdGlvbi5qc29uIiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1jb250cmFjdHMvdGVzdC9wcm9jdXJlbWVudC1pbnNpZ2h0cy50ZXN0Lm1qcyIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtZ2F0ZXdheS90ZXN0L3Byb2N1cmVtZW50LWluc2lnaHRzLnRlc3QubWpzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvaW5zdGFsbC1yZWN1cnJpbmcubWpzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvbWlncmF0aW9ucy8wMTItcmVjdXJyaW5nLWF1dGhvcml0eS5zcWwiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9taWdyYXRpb25zLzAxMy1yZWN1cnJpbmctcmVjZWl2ZXIuc3FsIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvbWlncmF0aW9ucy8wMTQtcmVjdXJyaW5nLWRlbGl2ZXJ5LnNxbCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L3JlY3VycmluZy5kLm10cyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L3JlY3VycmluZy5tanMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvcmVjdXJyaW5nLWpvYi5kLm10cyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9yZWN1cnJpbmctam9iLm1qcyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvcmVjdXJyaW5nLWN1cnJlbnQtZTEudGVzdC5tanMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3JlY3VycmluZy1qb2IudGVzdC5tanMiCiAgXSwKICAicmVjdXJyaW5nQWRkZWRQYXRocyI6IFsKICAgICJhcHBzL2FyY2hpdGVjdHVyZS1sYWIvcHJpdmF0ZS1yZWN1cnJpbmctc291cmNlLWFkb3B0aW9uLmpzb24iLAogICAgImFwcHMvYXJjaGl0ZWN0dXJlLWxhYi9wcml2YXRlLXJlY3VycmluZy1zb3VyY2UuanNvbiIsCiAgICAiYXBwcy9hcmNoaXRlY3R1cmUtbGFiL3ByaXZhdGUtcmVjdXJyaW5nLXNvdXJjZS5tanMiLAogICAgImFwcHMvYXJjaGl0ZWN0dXJlLWxhYi90ZXN0L3ByaXZhdGUtcmVjdXJyaW5nLXNvdXJjZS50ZXN0Lm1qcyIsCiAgICAiYXBwcy9pZGVudGl0eS1ydW50aW1lL3NyYy9yZXBvcnQtZW1haWwudHMiLAogICAgImFwcHMvaWRlbnRpdHktcnVudGltZS90ZXN0L3JlcG9ydC1lbWFpbC50ZXN0Lm1qcyIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NjcmlwdHMvbWlncmF0ZS1yZWN1cnJpbmcubWpzIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc3FsLzAwNC1yZWN1cnJpbmctc3Vic2NyaXB0aW9ucy5zcWwiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS9zcWwvMDA1LXJlcG9ydC1kZWxpdmVyeS5zcWwiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS9zcmMvcmVjdXJyaW5nLm1qcyIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3Rlc3RzL3JlY3VycmluZy1zdWJzY3JpcHRpb25zLnRlc3QubWpzIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvdGVzdHMvcmVwb3J0LWRlbGl2ZXJ5LnRlc3QubWpzIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvZG9jcy9wcml2YXRlLXJlY3VycmluZy1kZXZlbG9wbWVudC5wbC5tZCIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL21pZ3JhdGlvbnMvMDA0LXJlY3VycmluZy1tb25pdG9yaW5nLnNxbCIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3NyYy9yZWN1cnJpbmcubWpzIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvc3JjL3dvcmtlci5tanMiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS90ZXN0L3JlY3VycmluZy1tb25pdG9yaW5nLnRlc3QubWpzIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvcHJpdmF0ZS1yZWN1cnJpbmctc291cmNlLWFkb3B0aW9uLmpzb24iLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9wcm9jdXJlbWVudC1pbnNpZ2h0cy1jb250ZXh0LnRlc3QudHMiLAogICAgImFwcHMvc3JtL3ByaXZhdGUtcmVjdXJyaW5nLXNvdXJjZS1hZG9wdGlvbi5qc29uIiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1jb250cmFjdHMvdGVzdC9wcm9jdXJlbWVudC1pbnNpZ2h0cy50ZXN0Lm1qcyIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtZ2F0ZXdheS90ZXN0L3Byb2N1cmVtZW50LWluc2lnaHRzLnRlc3QubWpzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvaW5zdGFsbC1yZWN1cnJpbmcubWpzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvbWlncmF0aW9ucy8wMTItcmVjdXJyaW5nLWF1dGhvcml0eS5zcWwiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9taWdyYXRpb25zLzAxMy1yZWN1cnJpbmctcmVjZWl2ZXIuc3FsIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvbWlncmF0aW9ucy8wMTQtcmVjdXJyaW5nLWRlbGl2ZXJ5LnNxbCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L3JlY3VycmluZy5kLm10cyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L3JlY3VycmluZy5tanMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvcmVjdXJyaW5nLWpvYi5kLm10cyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9yZWN1cnJpbmctam9iLm1qcyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvcmVjdXJyaW5nLWN1cnJlbnQtZTEudGVzdC5tanMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3JlY3VycmluZy1qb2IudGVzdC5tanMiCiAgXSwKICAicHJlZGVjZXNzb3JQcm9qZWN0aW9uUGF0aHMiOiBbCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtZ2F0ZXdheS9zcmMvZWNvbm9taWMtY2FsZW5kYXIubWpzIiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1nYXRld2F5L3Rlc3QvZWNvbm9taWMtY2FsZW5kYXIudGVzdC5tanMiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9hc3Npc3RhbnQtZWNyLWludGVncml0eS5tanMiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9hc3Npc3RhbnQtZWNyLWludGVncml0eS50ZXN0Lm1qcyIsCiAgICAiYXBwcy9zZy1ydW50aW1lL3Rlc3RzL2Fzc2lzdGFudC1lY3ItcHJlY2lzaW9uLWludGVncml0eS5tanMiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9wY2ktc21hcnQtaW50ZWdyaXR5LnRlc3QubWpzIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvYXNzaXN0YW50LWVjci1wcmVjaXNpb24taW50ZWdyYXRpb24uanNvbiIKICBdLAogICJydW50aW1lQWN0aXZhdGVkIjogZmFsc2UsCiAgIm5ld0dyYW50c0luc3RhbGxlZCI6IGZhbHNlLAogICJwcm92aWRlckNhbGxzUGVyZm9ybWVkIjogZmFsc2UsCiAgImRlcGxveW1lbnRQZXJmb3JtZWQiOiBmYWxzZQp9Cg==','base64')
function recurringReviewFixture(){
 const r=PRIVATE_RECURRING_REVIEW,files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status}))
 return {files,p:{...pr(),number:r.prNumber,changed_files:files.length,base:{...pr().base,sha:r.baseSha},head:{...pr().head,sha:r.sourceSha,ref:r.branch}}}
}
test('private recurring review admits only the exact closed candidate under all three unchanged owner routes',()=>{
 const {p,files}=recurringReviewFixture(),r=PRIVATE_RECURRING_REVIEW
 assert.deepEqual([...new Set(Object.values(r.entries).map(e=>e.projectKey))].sort(),['ARCHITECTURE','SG2','SRM'])
 assertArchitectureFiles(p,files);assert.equal(selectCandidate(context(),p,r.sourceSha,{files}),r.sourceSha)
 // Rebase to current policy main is allowed only while every reviewed blob stays exact.
 assert.equal(selectCandidate(context(),{...p,head:{...p.head,sha:other}},other,{files}),other)
 for(const f of files){assertPrivateRecurringReviewEntry(f,'100644 blob '+f.sha+'\t'+f.filename+'\0')
  for(const mode of ['100755','120000','040000'])rejection(()=>assertPrivateRecurringReviewEntry(f,mode+' blob '+f.sha+'\t'+f.filename+'\0'))
 }
})
test('private recurring review refuses missing extra duplicate renamed changed borrowed or differently owned candidate files',()=>{
 const {p,files}=recurringReviewFixture(),r=PRIVATE_RECURRING_REVIEW
 for(const edit of [f=>f.pop(),f=>f.push(f[0]),f=>f[0].sha='f'.repeat(40),f=>f[0].status='removed',
  f=>f[0].previous_filename='another-path',f=>f[0].filename='apps/sg-runtime/unapproved.ts']){
  const changed=structuredClone(files);edit(changed);rejection(()=>selectCandidate(context(),{...p,changed_files:changed.length},r.sourceSha,{files:changed}))
 }
 for(const edit of [p=>p.number++,p=>p.head.ref='architecture/borrowed',p=>p.user.login='untrusted',
  p=>p.head.repo.full_name='attacker/fork',p=>p.base.ref='production']){
  const changed=structuredClone(p);edit(changed);rejection(()=>selectCandidate(context(),changed,r.sourceSha,{files}))
 }
 rejection(()=>selectCandidate(context(),p,other,{files}))
})
function recurringMetadataFixture(){
 const record=JSON.parse(recurringFixtureBytes),adoptions={},currentReceipts={},historicalReceipts={}
 for(const [project]of Object.entries(PRIVATE_RECURRING_PROVENANCE.adoptions))
  adoptions[project]={schemaVersion:'1.0.0',projectKey:project,taskId:record.taskIds[project],targetEnvironment:'development',
   scope:'SOURCE_ONLY_NO_RUNTIME_ACTIVATION',sourceRecord:PRIVATE_RECURRING_PROVENANCE.recordPath,sourceRecordSha256:PRIVATE_RECURRING_PROVENANCE.recordSha256}
 for(const p of Object.keys(record.preservedReceipts)){
  historicalReceipts[p]=execFileSync('git',['show',record.previousSourceSha+':'+p],{cwd:authorityRoot})
  currentReceipts[p]=Buffer.from(historicalReceipts[p])
 }
 return {record,options:{digestForPath:p=>record.sourceDigests[p],adoptions,currentReceipts,historicalReceipts}}
}
test('trusted recurring metadata closes every source byte and immutable receipt without importing candidate JavaScript',()=>{
 const {record,options}=recurringMetadataFixture()
 assert.equal(assertPrivateRecurringRecord(recurringFixtureBytes,options).scope,'PRIVATE_RECURRING_SOURCE_ACCEPTANCE')
 for(const file of ['packages/platform-contracts/src/recurring-job.mjs','apps/newsfeed-runtime/src/worker.mjs',
  'apps/insights-runtime/src/recurring.mjs','apps/srm/scripts/operation-context.test.mjs']){
  assert(Object.hasOwn(record.sourceDigests,file));rejection(()=>assertPrivateRecurringRecord(recurringFixtureBytes,{...options,digestForPath:p=>p===file?'0'.repeat(64):record.sourceDigests[p]}))
 }
 rejection(()=>assertPrivateRecurringRecord(Buffer.concat([recurringFixtureBytes,Buffer.from('\n')]),options))
 for(const mutate of [a=>a.scope='RUNTIME_ACTIVE',a=>a.runtimeActivated=true,a=>delete a.sourceDigests[Object.keys(a.sourceDigests)[0]],a=>a.optionalImplementation='1.0.0-candidate.16']){
  const a=structuredClone(record);mutate(a);rejection(()=>assertPrivateRecurringRecord(Buffer.from(JSON.stringify(a)),options))
 }
 for(const project of ['ARCHITECTURE','SG2','SRM']){
  for(const change of [{taskId:'borrowed-task'},{targetEnvironment:'production'},{scope:'RUNTIME_ACTIVE'},{sourceRecordSha256:'0'.repeat(64)}]){
   const adoptions=structuredClone(options.adoptions);Object.assign(adoptions[project],change);rejection(()=>assertPrivateRecurringRecord(recurringFixtureBytes,{...options,adoptions}))
  }
 }
 const file=Object.keys(record.preservedReceipts)[0]
 for(const key of ['currentReceipts','historicalReceipts'])rejection(()=>assertPrivateRecurringRecord(recurringFixtureBytes,{...options,[key]:{...options[key],[file]:Buffer.from('{}')}}))
})
test('new recurring proof binds the exact unmodified historical receipt to current Root source, without changing legacy implementation',()=>{
 const {options}=recurringMetadataFixture(),bytes=options.currentReceipts['apps/sg-runtime/operation-integration.json'],receipt=JSON.parse(bytes)
 const contract=privateRecurringProofContract(receipt,recurringFixtureBytes,bytes)
 assert.deepEqual(contract,{...adoptedOperationContract(receipt),sourceDigest:PRIVATE_RECURRING_PROVENANCE.operationSourceDigest})
 assert.equal(contract.implementation,'1.0.0-candidate.16')
 assert.deepEqual(privateRecurringProofContract(receipt,null,bytes),adoptedOperationContract(receipt))
 rejection(()=>privateRecurringProofContract(receipt,recurringFixtureBytes,Buffer.concat([bytes,Buffer.from('\n')])))
 rejection(()=>privateRecurringProofContract(receipt,Buffer.from('{}'),bytes))
})
test('recurring Root provenance is gated, static and hashes new dependencies without executing them',()=>{
 const f=sourceLayoutFixture('1.0.0-candidate.16'),extras=['src/recurring-job.mjs','src/recurring-job.d.mts']
 try{
  fs.appendFileSync(f.file('src/operation-context.mjs'),"import './recurring-job.mjs'\n")
  for(const p of extras)fs.writeFileSync(f.file(p),'throw Error("candidate source must not execute")')
  rejection(()=>operationContractProvenanceDigest(f.root,f.contract))
  const h=createHash('sha256');for(const p of [...f.names,...extras])h.update(fs.readFileSync(f.file(p)))
  const actual=operationContractProvenanceDigest(f.root,f.contract,{reviewedPrivateRecurring:true});assert.equal(actual,h.digest('hex'))
  for(const p of extras){const b=fs.readFileSync(f.file(p));fs.appendFileSync(f.file(p),'drift');assert.notEqual(operationContractProvenanceDigest(f.root,f.contract,{reviewedPrivateRecurring:true}),actual);fs.unlinkSync(f.file(p));rejection(()=>operationContractProvenanceDigest(f.root,f.contract,{reviewedPrivateRecurring:true}));fs.writeFileSync(f.file(p),b)}
 }finally{f.close()}
})
test('recurring local peer lanes need authenticated admission and never admit wildcard, alias, other version or changed registry artifacts',()=>{
 const lanes=[
  ['@profitia/platform-current-e1-authority','1.3.0','@profitia/platform-contracts','1.36.0'],
  ['@profitia/platform-source-hub-contracts','1.7.1','@profitia/platform-current-e1-authority','1.1.0 || 1.2.0 || 1.2.1 || 1.3.0']]
 for(const [name,version,peer,spec]of lanes){
  const a=lock(),c=lock(),manifest={name,version,peerDependencies:{[peer]:spec}}
  c.packages['node_modules/'+name]={version,resolved:LOCAL_PACKAGES[name],peerDependencies:{[peer]:spec}}
  rejection(()=>assertPackagePolicy(c,a,configuration));assertPackagePolicy(c,a,configuration,{reviewedPrivateRecurring:true})
  rejection(()=>assertManifestPolicy(manifest,{name,version,peerDependencies:{[peer]:'previous'}}))
  const prior=name==='@profitia/platform-current-e1-authority'?{name,version:'1.2.1',peerDependencies:{[peer]:'1.33.0 || 1.34.0'}}:{name,version:'1.7.0',peerDependencies:{[peer]:'1.1.0 || 1.2.0 || 1.2.1'}}
  assertManifestPolicy(manifest,prior,{reviewedPrivateRecurring:true})
  for(const change of [{name:'borrowed'},{version:'9.0.0'},{peerDependencies:{[peer]:'*'}}])rejection(()=>assertManifestPolicy(manifest,{...prior,...change},{reviewedPrivateRecurring:true}))
  for(const bad of ['*','^'+spec,'npm:borrowed@1.0.0']){
   const changed=structuredClone(c);changed.packages['node_modules/'+name].peerDependencies[peer]=bad;rejection(()=>assertPackagePolicy(changed,a,configuration,{reviewedPrivateRecurring:true}))
  }
  const privateDrift=structuredClone(c);privateDrift.packages['node_modules/@profitia/cic-core'].integrity='sha512-unapproved';rejection(()=>assertPackagePolicy(privateDrift,a,configuration,{reviewedPrivateRecurring:true}))
 }
})


import {PRIVATE_RECURRING_FINAL_REVIEW,PRIVATE_RECURRING_FINAL_PROVENANCE} from './controlled-package-ci.mjs'
const finalRecurringBytes=Buffer.from('ewogICJzY2hlbWFWZXJzaW9uIjogIjEuMC4wIiwKICAic2NvcGUiOiAiUFJJVkFURV9SRUNVUlJJTkdfU09VUkNFX0FDQ0VQVEFOQ0UiLAogICJwcmV2aW91c1NvdXJjZVNoYSI6ICIxNDFjYzU1OTA2M2M0M2NlZmE5OTFhY2I5MjYwYjMyYWM1YjkyNjE1IiwKICAiYXV0aG9yaXR5TWFpblNoYSI6ICI3MzYzOTZlNjgxOGMzNGJmNTg4ODk2Zjk0MzVhYmMzODk4ODllZDkyIiwKICAidGFza0lkcyI6IHsKICAgICJBUkNISVRFQ1RVUkUiOiAiQVJDSC1QSS1SRUNVUlJJTkctRTEtMjAyNjExMTEiLAogICAgIlNHMiI6ICJTRzItUEktUkVDVVJSSU5HLUUyRS0yMDI2MTExMSIsCiAgICAiU1JNIjogIlNSTS1QSS1SRUNVUlJJTkctU0RLLTIwMjYxMTExIgogIH0sCiAgInBsYXRmb3JtVmVyc2lvbiI6ICIxLjM2LjAiLAogICJsZWdhY3lJbXBsZW1lbnRhdGlvbiI6ICIxLjAuMC1jYW5kaWRhdGUuMTYiLAogICJvcHRpb25hbEltcGxlbWVudGF0aW9uIjogIjEuMC4wLWNhbmRpZGF0ZS4yMiIsCiAgImNpY1ZlcnNpb24iOiAiMS42LjAiLAogICJzb3VyY2VEaWdlc3RzIjogewogICAgImFwcHMvYXJjaGl0ZWN0dXJlLWxhYi9lY3Itc3RhZ2UwMy1zZGstY29tcGF0aWJpbGl0eS5tanMiOiAiZTgxNTUyMjcyNDU0OTgyOWVlZjgzMjI4ZmMzNWY5NjAzNzFjMDJlM2Y5NWI5YzE4ZTNhMzEzZmRjMDk0NjBlYSIsCiAgICAiYXBwcy9hcmNoaXRlY3R1cmUtbGFiL3Rlc3QvcGF5bG9hZC1jYXB0dXJlLXB1YmxpY2F0aW9uLnRlc3QubWpzIjogIjlmMDBhOTYxMzRiYmYzMzk3Mzg3OTNmNzk1OTdiOTYyZjdjMzYwMWZjMmY1ZTBiM2UwYjM0ZDZhOGFmOWRjMDEiLAogICAgImFwcHMvYXJjaGl0ZWN0dXJlLWxhYi90ZXN0L3ByaXZhdGUtcmVjdXJyaW5nLXNvdXJjZS50ZXN0Lm1qcyI6ICJhNmFkNjYxMDI0OTc0ODEzZmU3OTA2MjdlZTk1MGI2YTQxOGUyNmM3MDhlODkwMDJlZjRmNWU4MmQ1ODRlNmJmIiwKICAgICJhcHBzL2FyY2hpdGVjdHVyZS1sYWIvdGVzdC9zZGstY29tcGF0aWJpbGl0eS50ZXN0Lm1qcyI6ICJiZWEyODFhYzU3NjIzMTMxMjQxYmVkNmRhNjZkYTQ0ZjJmYzVhZWNjMzBiNzk0M2I3NmNkNDI2YjNiYzEyOGRmIiwKICAgICJhcHBzL2Rhc2hib2FyZC1wcmV2aWV3L3BhY2thZ2UtbG9jay5qc29uIjogImYxZmI3ZjRmZWE2NGYxYjJkYTc1YzExZGJlYzkyN2Q4N2YzNzZiNzZiZjRkOTUxOTBhNzJkZDNlOTM2MDBhZDUiLAogICAgImFwcHMvZWNvbm9taWMtY2FsZW5kYXItcnVudGltZS9wYWNrYWdlLWxvY2suanNvbiI6ICJjYzM2NDk5YmJhY2JmZjgzZGRmZGIyOTlkMmM1YWRkMjQxZjhmNmZlYjExZWZiYzdiYWQ5MzJhM2I0ZGUzOTNkIiwKICAgICJhcHBzL2lkZW50aXR5LXJ1bnRpbWUvcGFja2FnZS1sb2NrLmpzb24iOiAiNmY1MDM3OGNlNzFkYTk2ZjVkMDdkMzFkZDE1NmU1MTJiMGRmNDVhMmI2YzlhOGM4YzQ1Zjk4OTBmMTQ2YjVlNyIsCiAgICAiYXBwcy9pZGVudGl0eS1ydW50aW1lL3NyYy9odHRwLWhhbmRsZXIudHMiOiAiZTRlYjhkN2M2NDkzNDAxMTRjM2RlNzFmYTE5MzYyZmZlZjhjY2Q0NGY0ZDdhMzU1ZDc0ZWI0OWQxMGRmMzIzZSIsCiAgICAiYXBwcy9pZGVudGl0eS1ydW50aW1lL3NyYy9tYWlsZ3VuLWRlbGl2ZXJ5LnRzIjogIjU4YTMwNTI2NTE5YzRjMWQ2YzJlYmRhNjk2MGQyMTY0NDhkOTE5NDYxM2RmODc0NzY0ZWUwMmY4Nzc3YTFiOTAiLAogICAgImFwcHMvaWRlbnRpdHktcnVudGltZS9zcmMvbWFpbi50cyI6ICI3Mzc5NjZmY2RjNjQxNmJlYzczMmE1MzU1ZjUwMjRjNjMwZGIwNjY5M2QyNTQ1NWExMGJlNTc1ZmNlYjYwN2Y1IiwKICAgICJhcHBzL2lkZW50aXR5LXJ1bnRpbWUvc3JjL25vZGUtc2VydmVyLnRzIjogIjgyNmY2NzQ2ZDRiNTk5MWU1NjNhYzUxZTVlZDNkM2E1YTY3ZDlhNzNlN2NkOTI0NzEzODhlZTM0NGFmMzQ0NzYiLAogICAgImFwcHMvaWRlbnRpdHktcnVudGltZS9zcmMvcmVwb3J0LWVtYWlsLnRzIjogIjM4OWUyYzRhZjQwNDU5ZDRlMzBmMWI0YjRlN2IxODFhZmU2YWVhMjI2NGRlZDAyYWQ0NjAwZWM0ODAxNzNiMDIiLAogICAgImFwcHMvaWRlbnRpdHktcnVudGltZS90ZXN0L3JlcG9ydC1lbWFpbC50ZXN0Lm1qcyI6ICJhMjY5OWMzMzk0NGU5MzhlYWVhNTdjZjhiYmVhZjU3NzRiM2JhOGNiMTRiMmU2ZmQxZWIxM2U1ODU3OTViMTI5IiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvcGFja2FnZS1sb2NrLmpzb24iOiAiMTZiYmMzYTU3MzMwMzY2OTE1NjI4ZWQwNThkNGMyMGMwMDAxZmMxZmM5MjRkYTkyZmI5OWY0ZjYxNWU0N2Y2OSIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3BhY2thZ2UuanNvbiI6ICI0NmM3ZTkxZGU5NDExYTNlZDRiYTg3NDljYTJmYjY0M2I0MDVkOGY2ZWE3NzdlYjFmNTllNjJjZDA4N2QxY2NkIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc2NyaXB0cy9taWdyYXRlLXJlY3VycmluZy5tanMiOiAiMDE0NTZjOTgyMzNhYWY4ZWZkYWIyMjkwMDdlYjdmYjE4NmVhZGYyMWI1MTVhMTM4MGYzODY5MTVjZjk5ZTQ2YiIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NxbC8wMDQtcmVjdXJyaW5nLXN1YnNjcmlwdGlvbnMuc3FsIjogImI2ZGIyYWMzYzE4ZmUwYTE1YzY2ZDcxNzdiNzBmNjhkNjZhMGQzZDJiODQ3ZGUyMzdlMDFlNDc4NTM4NmM3NzgiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS9zcWwvMDA1LXJlcG9ydC1kZWxpdmVyeS5zcWwiOiAiMzYxM2MzOWRmOGQ0OTRhMzNlMTM1YjFkOTI1MTMxYWE1Y2FlNDA0OGU0NmU3YzE3OTdiYTUyODI1NGExNmRjMSIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NyYy9ob3N0Lm1qcyI6ICI0NDFhMjZjM2RiOTVmMDgyNDY5OTJlZmQxNmIwMDc4ZmNiNzA5MGM0NmM4ZTY1MDE0NTFhNjgyOGIxY2UxYzYzIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc3JjL3JlY3VycmluZy5tanMiOiAiOWYyMTQ0MTlhYTM2NzQ1MzE4ODM2NDY4MDFhYjg1Zjk0MDVjY2I0NjMwNDVhNDFkOTVmODU5ODAyMzU5YmUwYyIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NyYy9ydW5uZXIubWpzIjogImM5ZjhiN2YyYTk1MThmOWJiZmZjMWVhNjE0OWQxZWM5OTgxZGI3OTc0NDg4YjhiNDQ3MmIwOTE4ZDM2OWJhYmQiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS9zcmMvcnVudGltZS5tanMiOiAiMzM5MzkyZmQ2ZGRjNjgwZWMzNzhlMjgxNGZlMDU0OWJhZTAyZmFmZTc5OGIxNGM5NjRjNDZiMjFlM2QzZDQ3OCIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NyYy9zdG9yZS5tanMiOiAiOTQ5OTRkZjZhMDIzN2VjNjA0NDQ4N2ZlZjQxMmE3NTVjZjBiZjM3ZTBhOTAyMGU5OTZjODNhNTQ4MGU4MWJkMyIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NyYy9zdWJzY3JpcHRpb24tYXBpLm1qcyI6ICI2OWY5ODYxOTkyOTRkMzVkZGQ5OTQyN2QzMjAyNWFhMmIwN2RhOWZiZmI3OTgxMjk0ZDIwMTcyNWU5YzM4ODY0IiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc3JjL3N1YnNjcmlwdGlvbi1zdG9yZS5tanMiOiAiZGVjYzQ0NTM0OTAzMjIzNzMwNTk4YTYxZjJiYTNjZDVhZGI5ZDMwOTVjZDEyMWFmZDJlYzVmNGUzM2Q1ZWE2MSIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NyYy9zdWJzY3JpcHRpb25zLm1qcyI6ICJjODQzZTg2N2NlMmViMDYzZDk3OTlhYWU3OWViNDg2MmYyMTdmM2NjYzI0NGZjYmJlMjViMzU4ZTY5YWFmZmEzIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvdGVzdHMvcmVjdXJyaW5nLXN1YnNjcmlwdGlvbnMudGVzdC5tanMiOiAiYTY0OTY4NTNmOGRhZmNhOGRkODQ0NjE4OWYxMjU3NjA1YmFhNTY2N2I1ODY1NDA0OThhODNhYzJlMGM0ZWM4YSIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3Rlc3RzL3JlcG9ydC1kZWxpdmVyeS50ZXN0Lm1qcyI6ICJkMzE5MmRjM2I3MGY3YTcwZDdjM2I3MzEyN2Y1OTU5ZTgxZGMwODA1ZTcwMzgwMDEwMjU3ODkxYWQ2N2JlYjU2IiwKICAgICJhcHBzL21hcHMtcnVudGltZS9wYWNrYWdlLWxvY2suanNvbiI6ICI2NTc4ZmU4N2IxMzM2MzNkMTg5MzBiMzEzZWUyYTlhYzk3MWRjZWZmMTA4ODA5ZmQyYmQwOGZmNGUwZmM2Y2QyIiwKICAgICJhcHBzL21hcHMtcnVudGltZS90ZXN0L2VtYmVkLnRlc3QubWpzIjogIjNjZWIzNGRmOTc2NTk1ZjY4Y2NlMTU2ZGM2ZjA4Y2JhMTk5YWFiZGU3ZjQwYjdiOWU3NjQ2YzZkMjFkNDAzZmUiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9kb2NzL3ByaXZhdGUtcmVjdXJyaW5nLWRldmVsb3BtZW50LnBsLm1kIjogIjkyOTBhMTI1NmYyYTIxOWQ1MDkwNGU4NTk1YTdlY2YxZWI5YWRkOWZkNGZjOWY3N2IyMDVhMzQ0YmVkNjY3ODUiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9taWdyYXRpb25zLzAwNC1yZWN1cnJpbmctbW9uaXRvcmluZy5zcWwiOiAiZjFiOWFhZmEzN2Q2MmI5ZTgyNWI3ZjE4ZmI2ODEwZjdlNjFkYjM3ZmI3NWY0MzUzMTZmNjk3NWY2MGY4NDY3MSIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3BhY2thZ2UtbG9jay5qc29uIjogIjI3ZjYyYjRjN2JjMjMyZWFhYmVlOGIxMGQ3Zjk4MWUzMWMwOTc3MjA5NWM5MzUwNzQ0NjViOTg5ZTc4ZWYwYjgiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9wYWNrYWdlLmpzb24iOiAiMzM0ZjkzMTllOTZjZGJmYTRiOTljNDllZDM1NDljNjEyYzgxYTVmOTBhZTM4MTZhZmQzODA1NDY4NzE4NmFjMSIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3NjcmlwdHMvbWlncmF0ZS5tanMiOiAiMTBlOWZjMWZhMTBhNmU4MWY0NzA2Zjk4OTc4MGIzOWRjMDU2YWE1ZDgwYmYyNjY0OTQ5ODFlMDgxY2JlYWI0NSIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3NyYy9jb25maWcubWpzIjogIjE5YmMyODkxYmNjZTM3YTFkM2I1NjY5MjNhZTY3NjZmZGNhZjRkZjk4YWU0NTJjMzcwNGRkNTI3ZWQ5ZDU5ZWMiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9zcmMvbWFpbi5tanMiOiAiMTA1ODAxZWVmN2U1YmVlYjc1NDVhNDVmN2JlZmFlMGU5MTdiMTM5N2IzMjA0NGIxMWJlODk3ZDUzOGJiYzE0ZiIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3NyYy9yZWN1cnJpbmcubWpzIjogIjgzNDIyOWM2Mjg1NDdmMDZhZThjNjcxZGY0ZTNiZThlZDc0MTYxZWMwM2QyMmNmZjljZDdjYjEwOTM2MjhlNTEiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9zcmMvcmVwb3NpdG9yeS5tanMiOiAiNWQ2NTA3N2QxMzI4ZDI4MDFiZjA5MDFkZTk5ZGMxYTllOGRlMTc0MzdiOTRmNjRjNjNjMjFiNmU4ZDY3ZjA5MiIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3NyYy9zZXJ2ZXIubWpzIjogIjMwYmUwYmIwNDU5NTQ2MTRiMGYyYzkxN2I5ODk2ZGUxYmRmN2ZjNWVkOWRjN2Q1OGRhMGY0OGFlYjFkZjI3ZTciLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9zcmMvc291cmNlLWh1Yi1jbGllbnQubWpzIjogIjU1OWM1Y2YxZjI3M2E4M2I0YTI5N2FmM2U1OTU3NmQ0Mjg0Y2Y4YzE5MmMzNTRiMTZhYTQwZDMyZWNlNWM1ZDAiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9zcmMvd29ya2VyLm1qcyI6ICIwYmI3Yjk1NmY2YWY5MzY3N2NkM2JkMDE4NjFmMTFkNWI1ZjQ3YzJlMTMxNzExNzZlM2VhZTdkMTRmNjEzNGM2IiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvdGVzdC9hc3Npc3RhbnQtY29udGV4dC50ZXN0Lm1qcyI6ICJlOGExZWRiYjhjMjRlZDE2MmQ3M2VmYjczNzYzMDIyYmNiOTI0MTMyNTFkNTg4YTA1ZDg2YTJjNjQxOWY2Y2EwIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvdGVzdC9yZWN1cnJpbmctbW9uaXRvcmluZy50ZXN0Lm1qcyI6ICJlOTk5MDQ1NzMyNjY2NThlODQ1MGVlZmU2Mjk1Y2ViYWY0ZDZmZjI5Njk2MGYzYzkxNGZhN2YxOWRjMGUyOWE5IiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvdGVzdC9ydW50aW1lLnRlc3QubWpzIjogIjllNDBjMDMxZTA0ODRhOGI4ZWJlNjczZDQyNzQ2NzQyM2QxZDg5ZTk4YTU0OGE4YTQ4ZWZkYmZhMjY3YzY3ZTEiLAogICAgImFwcHMvcGFja2FnZS1saW1pdHMvcGFja2FnZS1sb2NrLmpzb24iOiAiN2Y5ODgwOGY3Zjg5NzMwYzQxYzVkMDQ3NjM4YzYwNWExNzVjY2RhOGJmYmQyNzcyNjA5NTQ5ZGY3OWU1ZmQ2ZCIsCiAgICAiYXBwcy9wYWNrYWdlLWxpbWl0cy9zY3JpcHRzL2NpLXByb29mLm1qcyI6ICI4YTM4MjgxMzc3OGNmNjNjMGQyYmExMGY1MjUwMzE1N2YzNGI5NWIwZjVmMDYwM2NjMzk2ZGVhZDBjZTc1NzM4IiwKICAgICJhcHBzL3BsYXRmb3JtLXNvdXJjZS1odWIvcGFja2FnZS1sb2NrLmpzb24iOiAiZDg5MWIxYjY2Njg2OGFlODZkNzJjNmI1ZjYxOWE5MzU4NDRmNzcwMGRmMDA5MTcyMzU2NzdiNmRmOWU0ZmI0MSIsCiAgICAiYXBwcy9wbGF0Zm9ybS1zb3VyY2UtaHViL3NjcmlwdHMvY2ktcm91dGluZy5tanMiOiAiOWE2YmY5YWM5ZjI0MTQzMTJlYjI4OWM5YzVlNzZkNGNkZThhNDI3MWNlMGNhNGMzZDg0MWZlMjFjNjJlNDYxZCIsCiAgICAiYXBwcy9wbGF0Zm9ybS1zb3VyY2UtaHViL3Rlc3QvY2ktcm91dGluZy50ZXN0Lm1qcyI6ICJkMzBmYzFiYzMyMGU5NDk4NzJkZDhiN2E2ZDU5MmYwZjc2ODhmMjhjZDRjZTI4NGMzOWFlYzQ2OWQwOWU3M2U5IiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvYXNzaXN0YW50LWVjci1wcmVjaXNpb24taW50ZWdyYXRpb24uanNvbiI6ICJhMDE3YzJiOTcxZTNjNzI2MDY4NDcyNjQxNTA3MTVjOTgzZmE5NDgzNTM3ZDI2YmU5MDE0NGE2NGUwMzc3ZWU3IiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvY29tcG9uZW50cy9hcHBzaGVsbC9hcHBzaGVsbC1kYXNoYm9hcmQudHN4IjogIjJmZmI0YTA4MDIxMzZhM2E1ZmU5NTdlMTZkMGYyNDU4NjE5ODBlZWVkZGRkM2MwNGIyNTcxNTM0MTk2MmQ4NzYiLAogICAgImFwcHMvc2ctcnVudGltZS9jb21wb25lbnRzL2FwcHNoZWxsL2Fzc2lzdGFudC1jb252ZXJzYXRpb24tdHJhbnNwb3J0LnRzIjogIjljN2FkNDgyNmE3NGViYzIyNmYxOGI5MjJmMjQ4NGUyNTYxNjkyZjNmMjdlY2FlOGY5NzM2Y2NlOWNlM2UwNTUiLAogICAgImFwcHMvc2ctcnVudGltZS9jb21wb25lbnRzL2FwcHNoZWxsL2Fzc2lzdGFudC1zY3JlZW4tY29udGV4dC50cyI6ICJkNjA4M2I2NmJmY2YwZjU5MzE0MzJmYWI2YzEwYTUyZjg0YWI1MGEwMTMxNGI1ZjQxMDIzMDk4NmYzNTRkYmVhIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvY29tcG9uZW50cy9wcm9jdXJlbWVudC1pbnNpZ2h0cy9yZXBvcnRzLnRzeCI6ICIzN2RmOThiZDcwM2RkMzBiYzgyYzBjZDFiMmNlYWNjNDdlZGNiMzZjMWUwNjljZGUyZDNmOTg3MjBhNWY3OTYzIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvY29tcG9uZW50cy9wcm9jdXJlbWVudC1pbnNpZ2h0cy93b3Jrc3BhY2UudHN4IjogIjI2NDQyOWE0MjY3YzU5MTgzMWIzNGQxZmEyMjg2ZmM1ZWVhZmM5YTcwNjU2ZDM4MjA3NmE1NTE1ZjU1MjMzNmEiLAogICAgImFwcHMvc2ctcnVudGltZS9saWIvYXNzaXN0YW50L2NvbnRleHQtc2VsZWN0aW9uLnRzIjogImVkZWJhOTlkNGExNTM3MDU5ZGQ3YWFjOGZkMjJhYzkyY2E2NjBiYjk0OGM2ZjJlMmNmNWQzNTU1M2YxMDYwMTEiLAogICAgImFwcHMvc2ctcnVudGltZS9saWIvYXNzaXN0YW50L2NvbnZlcnNhdGlvbi50cyI6ICJhNzA2MzBiMGQ5YmJjNjMxZTkxMjhkNTFhNTdlOTRlNWEzODRmYzRkMjQ5OTE1ZDE0MjE1ZTIzNzY1YmU2NzM5IiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvbGliL2Fzc2lzdGFudC9zb3VyY2VzLnRzIjogIjUwN2IyOGE1Mjc0MzQxMmQxMGNiMTI5NjJiODY3ODc5Y2Y2MjlmY2JkMjg0NjQ4MzI2ZWQ1ZWE2MTcxMjQzMTAiLAogICAgImFwcHMvc2ctcnVudGltZS9wYWNrYWdlLWxvY2suanNvbiI6ICIzYThkMTQ0NDdlMjFmYTlhYjg3OWRjZDAwOTRiNWQ4YzQ0MDExOTZkMmRiNjMyYmMzOTU0MGVkNjZlODQ0MGRlIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvcGFja2FnZS5qc29uIjogIjA3ODhkZWEwOTZiOGE1ZjE0MTFkMWYxNTJjNzc0OTBhY2VkMzgzNGYxNzcwZGE4YzlkMjYxNjdiYzA3M2FkMGEiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9hc3Npc3RhbnQtZWNyLWludGVncml0eS5tanMiOiAiNzkxMzAzYjcxMTFjZGYzNGRhYmFmZjU4YzdjNzViMWY2NjAyMzA0NjgxNWViM2FmNjA1ODU4MzkyZDIxNzhlZiIsCiAgICAiYXBwcy9zZy1ydW50aW1lL3Rlc3RzL2Fzc2lzdGFudC1lY3ItaW50ZWdyaXR5LnRlc3QubWpzIjogIjVkYjA5MmM3M2Y5MTkyNjA0ZDdmZmFiY2RmN2Q3Yjk3ZjVmZDgwZGMyM2MwMjAxNmFkYTMxOGZmZTg5NTg4ZTUiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9hc3Npc3RhbnQtZWNyLXByZWNpc2lvbi1pbnRlZ3JpdHkubWpzIjogImI2MjBiZDAzZGZhNWQwNjUxMzk5NzFkM2QxOTgzNTY0Y2NkMmI3ZjE3MTlhYWE4ZDZiMzY3ZmU5ZGQ4MmFjMmUiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9kaWFnbm9zdGljLXRlbGVtZXRyeS1hZG9wdGlvbi50ZXN0Lm1qcyI6ICI5NzRlM2Y4OTA0OWRhMTc2M2EzMDA4ZDQ5NzdiZTNlMTA2MjBhZDdlNDI5ZGNlNDcwM2I0MmFkOWQ3OTkxNDAwIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvdGVzdHMvbmF0aXZlLXNxbC1yb3VuZHRyaXBzLnRlc3QubWpzIjogIjFiYmMzYjE0OTc0ZDA1NmNiNzkzM2M1YmM3NTkzZTk5MjNjMGFkM2E5MGI1YmFkNzQwOTlmYmNlNDUxNTYzY2UiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9vcGVyYXRpb24tY29udGV4dC50ZXN0Lm1qcyI6ICJmYTBjODVhZmZlNjI3YWRjZTM3YmQ0OWVjNjY2ZjJiMmFmM2NkOWRmYjhkNmFkNDk5MWUyYzNkNDZkODFkYjYwIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvdGVzdHMvcGNpLXNtYXJ0LWludGVncml0eS50ZXN0Lm1qcyI6ICIxNThiMzA2YTc4ZWFmZDU2NmNiZTRhM2M0OTg3YmZkNTExNmIxZWRjNGI5N2I4MzQ4ZGU5NDFkNDM5NGNmMjRlIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvdGVzdHMvcHJpdmF0ZS1ob3N0LmludGVncmF0aW9uLnRlc3QubWpzIjogIjY4ZDlkZjU3YzVlMmVjNDBmMWI0NjE0NWNhOTFhODQxODU0MjQ1NGRiNzI3MTRlYmYxZWZhYWFhZjg0N2Q5ODkiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9wcm9jdXJlbWVudC1pbnNpZ2h0cy1jb250ZXh0LnRlc3QudHMiOiAiMTU4YjljODZlMzQwNGVlMGE0YmQyNzJmMDlmNmNmYmNjZTA3ODU2YjQ5ZTc5ZmM3M2NmZDc5NTQ2ZjE4NmM0MCIsCiAgICAiYXBwcy9zcm0vYXBwL2xvZ2luL3BvcnItYWNjb3VudC50c3giOiAiNTU0M2MxYjlhMWY4YWYzYzEzZmI5ZmZiY2IwODRkMzdlYWNhMzViMmI5OGZhNjk0Zjc1YTkwNzFlMTYyZTlmNiIsCiAgICAiYXBwcy9zcm0vZGVwbG95bWVudC9yb290LWF0b21pYy1jbGFpbS10YXJnZXRzLmpzb24iOiAiNjUxZjc4OTYwNzJiODIwZmViZThhYzRjOTkzNDEyNDhiZDFmNWU5NmE5ZDU4NmY1MWFmZDhhMmY5ZDkwNGRhMyIsCiAgICAiYXBwcy9zcm0vcGFja2FnZS1sb2NrLmpzb24iOiAiYmNjMzc2MWNlMDQ2MDcxZWU3OWE5NmFhNTg1ZjQ4NjA2NGU2NTJiOWU2YTc4NTZkMTFhNDc3NmE5N2MyNWMxZSIsCiAgICAiYXBwcy9zcm0vc2NyaXB0cy9kaWFnbm9zdGljLXRlbGVtZXRyeS1hZG9wdGlvbi50ZXN0Lm1qcyI6ICIzZTYyODllNmE5NDkxNzJiOTc2ZmM3MjFhMmE1MjBiNWFhYWE5Y2Y0N2FiNzJiMGM1ODFmNDU1NjFmYWQ5OTc3IiwKICAgICJhcHBzL3NybS9zY3JpcHRzL25hdGl2ZS1leGVjdXRpb24tYWRvcHRpb24udGVzdC5tanMiOiAiMDZiM2FjYWJiYzM3YTQ3ZGJjYzRkZmExMGI4MmJmZDRkMjQ0YjUyYzMxNTdkNjg2NTQ3ZmVkNDZhNWIxYTVmZSIsCiAgICAiYXBwcy9zcm0vc2NyaXB0cy9vcGVyYXRpb24tY29udGV4dC50ZXN0Lm1qcyI6ICIzZWZmZmY2OTQzY2QyNWU3YmI4MTRhMDhjMmYyYTJkNTEzYmE0YjZiYjE2YWNhMGY0MzQxMzk4YzVlNzQzN2M2IiwKICAgICJhcHBzL3NybS9zY3JpcHRzL3ByaXZhdGUtaG9zdC5pbnRlZ3JhdGlvbi50ZXN0Lm1qcyI6ICI5YWEzN2E2NTU2NGFhOTI4MjlhYTI2NTc1ZjJiNDM2NWY5ZTYyYTViMGI5ZTVmNjZjNGNiMmJkMjJhYTc1OTYwIiwKICAgICJhcHBzL3NybS9zY3JpcHRzL3JlcXVlc3QtcXVvdGEtYWRvcHRpb24udGVzdC5tanMiOiAiNDdjMTQ0OWFjNDE5ZDQ3NDdhYzliMzE1YWE4MTdiNmEzYjU2YWY5NzAzN2U5MDNiM2Y1YWUxZDYzMDk3MmMxZCIsCiAgICAiYXBwcy9zcm0vc2NyaXB0cy9zdXBwbGllci1sb2NhdGlvbi1hZG1pc3Npb24uaW50ZWdyYXRpb24udGVzdC5tanMiOiAiYjNkM2E2NDhjMDhkZDExMTczNDk3Y2NlNGZhYmU0MzEwNzc1NDM1ZmYzMjk5ZTc1Y2U1MDEwZGNiZDIzYmFkYyIsCiAgICAiYXBwcy9zcm0vc2NyaXB0cy94cmF5LXBlcmZvcm1hbmNlLWFkb3B0aW9uLnRlc3QubWpzIjogIjRlNTRiNDU5ZDkxMzNlNjg4NGNlYzRkNDRmZDUzYjBiNDIzNzU1MjFkYTdiOGJmZWY4NjFiZjY0NWVkZDk3YzMiLAogICAgImFwcHMvc3JtL3NyYy9zZXJ2ZXIvcm9vdC1hdG9taWMtY2xhaW0tYWRvcHRpb24udGVzdC50cyI6ICI3OTQ3ZjQ2NzNlZmU3MGMwYTVjNzVmYTk2MjEwN2I5NWRiZmJlNjViZDlkNGU4ZDk4Y2NiMmQzYjYxNTYyNzMxIiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1jb250cmFjdHMvcGFja2FnZS5qc29uIjogIjhmNjg2MzVlOWFkNDJjMmE1ZDdiNGQ0YjBmMzEzZGVmMzRkODAyYTRmZGZlNGI3ZTVlMGJiYmY2NjVmMzJhYWMiLAogICAgInBhY2thZ2VzL2Fzc2lzdGFudC1jb250ZXh0LWNvbnRyYWN0cy9zcmMvaW5kZXguZC5tdHMiOiAiYzUzYWNkZjMxMjljZGQ1OWJiYmQyYWJkODQ5MDI1OTJmZGNmMzY1ODIzZmVhYmUzM2EzY2IzZWRjMzI0NmZlYiIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtY29udHJhY3RzL3NyYy9pbmRleC5tanMiOiAiMTZlOTNkM2FhYjljYzlhN2Y0MWEzZDM2ZTgyMGU2ZGQ0NWQ5Y2ZiMWM1NjExMjFmODZhYWI4MmFhYTI0ZjA1YSIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtY29udHJhY3RzL3Rlc3QvY29udHJhY3RzLnRlc3QubWpzIjogIjc3NzU0NDBjOTNkNTg0Y2ZkNmZjNTUxNjgyODEzMDJmZGJkY2RkODhkNDFkMmE2MWFjOGVmODYwMjA4ZGI2OGMiLAogICAgInBhY2thZ2VzL2Fzc2lzdGFudC1jb250ZXh0LWNvbnRyYWN0cy90ZXN0L3Byb2N1cmVtZW50LWluc2lnaHRzLnRlc3QubWpzIjogImRjZWEyOTZiZTY4ZGUxZTQ1YzQ2ZGNkNmMwMDBmMzU0YzZiMWFlMTIxNWEyNDliYjNmZDgwMWRkY2VhN2NkYTAiLAogICAgInBhY2thZ2VzL2Fzc2lzdGFudC1jb250ZXh0LWdhdGV3YXkvcGFja2FnZS5qc29uIjogImI2ZTlmM2U2Y2ZmZGVmZTNiZTk4NjdhNjU5MjAyMDcwZTIyNDRhMGJiZGIxNjY3OTNmNTg4MmRhZmUwMmNlYTEiLAogICAgInBhY2thZ2VzL2Fzc2lzdGFudC1jb250ZXh0LWdhdGV3YXkvc3JjL2Vjb25vbWljLWNhbGVuZGFyLm1qcyI6ICJlZTExZDFkYmJhY2YwZjNkN2RmY2Q2YjcwMThjNWY1ZGI0MDFjYWU3YjFmNjJkMjIyZWU2YjEwYWM5NTU4YTNkIiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1nYXRld2F5L3NyYy9pbmRleC5kLm10cyI6ICI4MWVjNDI4NzMyYzQxZGIyZjUxZWQ5MGYzNjVlMTU4MjRhMDBkNTZmMTk3ZjEwZmYxZDFkNTE0ZDhmZWUxZTliIiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1nYXRld2F5L3NyYy9pbmRleC5tanMiOiAiYzkwNDk3ZDRhNmFlZDNmMzQ4M2Q2NzEzNjc2MWViMjBjMjJlMTdiNDkyMDQ4NmIzZjNmYWJjYzRkYjFlOTUwYyIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtZ2F0ZXdheS9zcmMvbXVsdGktc291cmNlLm1qcyI6ICJlZGRlYTBkM2U1OTM2ZWJhMGFlYzU4NDA5NGZmOTYwNTI4ZjZkZTQxNzBhYzQ0MmJiMjg5NGZkMDU1MjEzZDNlIiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1nYXRld2F5L3Rlc3QvZWNvbm9taWMtY2FsZW5kYXIudGVzdC5tanMiOiAiNGRjMmE3YTFjYWY3YWQxZTU4ZGM5NzY4NjkyZjNjNzRmMjQyNTdkZWZjYzYyNjI0N2IyYjEwM2VkYmMzZjZlYiIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtZ2F0ZXdheS90ZXN0L2dhdGV3YXkudGVzdC5tanMiOiAiOWIyNmQwYTE1NGJjNWFmNmQxNGI2NjA5OTZmMWEyMzM0Y2Y5OWFiYmMwMmM0OTZjNDIxNThjNjljYTgzYWM3YSIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtZ2F0ZXdheS90ZXN0L211bHRpLXNvdXJjZS50ZXN0Lm1qcyI6ICI0Y2U4OTU4YzlhYzU2NDNjNThhMzRmYTg5NWNlYjM5ZWY0ODAwYmZhNGFkY2Q5ZDdkYTljNzFmN2JiNGFjNmM2IiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1nYXRld2F5L3Rlc3QvcHJvY3VyZW1lbnQtaW5zaWdodHMudGVzdC5tanMiOiAiZDQzOGY2MWQxY2NlNGZmM2EwZjFhMTdmOWJhNDM2MDc2NWMzNzYwYWQwOWNlNTk4NTIyMjMzNjJlMjUzNjY0MyIsCiAgICAicGFja2FnZXMvaW5zaWdodHMtY29udHJhY3RzL2luZGV4LmQubXRzIjogImM3NGU0OWRlYmViNDEzNmNjZGQwNmNlMjBkZWU0YjdmM2M1NzIyYzNlMGRjYmRmNjc0NTAxYWRjZTllZDFmMWUiLAogICAgInBhY2thZ2VzL2luc2lnaHRzLWNvbnRyYWN0cy9pbmRleC5tanMiOiAiYTkzYjA5MGI3NzM4ZTc3NDg5MGEwNWZiYmQ0NzM4MDdjMmYyNDc1N2RhZjA5MGQxZGNmYzEwZjdhNmJkYTg1MSIsCiAgICAicGFja2FnZXMvaW5zaWdodHMtY29udHJhY3RzL3BhY2thZ2UuanNvbiI6ICI3MzVjZDFiMTBkOTYwYTgwMTFmYTI5ZDNlMGE3ZDZhMDE3MTZkMzk2NDFjODM5ZDc3YzBjYzI3ZTIxNDczZDFiIiwKICAgICJwYWNrYWdlcy9pbnNpZ2h0cy1jb250cmFjdHMvc3Vic2NyaXB0aW9ucy5kLm10cyI6ICIxM2FjMGM0ZWM2YTQ3ZTE5YzQ5YWE2NGQwOTczNjhhNTJkZDkwOGMwM2I2OWZjODlhY2U0YjNkYmFhZDFmYjZlIiwKICAgICJwYWNrYWdlcy9pbnNpZ2h0cy1jb250cmFjdHMvc3Vic2NyaXB0aW9ucy5tanMiOiAiNmM2Y2UwZTgxMjBjMTBiNTFkNTFiMTM4YjFjOWI4Yzk3MTA4YmM5NWY5NGQ5OTM3Yzc4OTM4NzMwNDU0MTAxNCIsCiAgICAicGFja2FnZXMvbWFwcy1lbWJlZC9wYWNrYWdlLmpzb24iOiAiMjEzMGUyZDY1NTQxNTJkMDFkOWZmOGE4NjY5Y2U4NDRiZGE5MjViYjdkNGU1NWI2ZWVlZjdhM2Y2MzNiOGVkNSIsCiAgICAicGFja2FnZXMvbmV3c2ZlZWQtY29udHJhY3RzL1JFQURNRS5tZCI6ICI1MjYxMmM5NTYyMjZkNmQwZjQ2N2ExNDNjNWNkZjUxNzc2ZjgxZWM0OTk1MDQxNTY0YWJkOTNkYWVlMjEyZjU4IiwKICAgICJwYWNrYWdlcy9uZXdzZmVlZC1jb250cmFjdHMvaW5kZXguZC50cyI6ICJlNDA2MGZlYjRkMjUwZjhlMTgwMmMxMTRhNGNhNzc0YWYwZWQ1Yzk4NTI2N2ZmMzQyZmQ4NTVhMGU3OTE4NDdlIiwKICAgICJwYWNrYWdlcy9uZXdzZmVlZC1jb250cmFjdHMvaW5kZXgubWpzIjogImJhOTk3ZDdhY2U5M2Q4MDRkM2E2NjQ1NzllMWJhMzRjYmM2OWY2YjEyOWE1ODViNzY0OTU0OGFlY2FjODYwYzkiLAogICAgInBhY2thZ2VzL25ld3NmZWVkLWNvbnRyYWN0cy9wYWNrYWdlLmpzb24iOiAiM2IwMzg1MTZjNjViYjcyZDA5MDliZmNjMjhjODlmMjU0MWEyMWYzZWE5YjBhM2JlMWM5ZTZhZWQ3Njg2NTc2ZiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL1JFQURNRS5tZCI6ICIzNmUwMTNiNmY2NjkyNTY2MDA0ZTE1MjAyMGQzZDQzYjM4YTQ1Njc2ODBiNWRkMGI1MzY3N2VkYzUxOWJjMWU3IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvZmlyc3QtcGFydHkuZC5tdHMiOiAiN2U1YWE5YzZjMTEzMzg3NTMyYmI3OGZhYzgwZDVhYTQyY2Y5NWU1NTk5YmRhNjQxOTdkMmY3MWEyOGJlMzFkZiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L2ZpcnN0LXBhcnR5Lm1qcyI6ICIzYmZlNjk1MmRmZjJkMmM0MDc0ODk5NjBkM2NjMmM5YjZiZjYzZDZlYjAyODU5NDYyYWJmMWVmZjg2ZTAyZWFlIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvaW5kZXguZC5tdHMiOiAiM2MwY2YxMzM3MTQyMWQyNzhmNTQ3MmY5NDE1MTk2MDhlYzczYTlhYTQ3YmRiOTNlMzUwYzEwYWRjMzM5ODhhZiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L2luZGV4Lm1qcyI6ICJmODQyZThmODk0YjhlNDQ2NWQ1MDlhYTZhYzJiZTdlNzNlZmZjMzM5ZTg2YTNiYjUyMGI4ZGQxOWZkNDc5NjJkIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvaW5zaWdodHMtc2VydmljZS5tanMiOiAiNWY2NDFmMDk0MjExNzMzY2ExOGZlODJhZjBhNDcwMGRjMGI5YWNiYjAwYTAzNjA2N2QwMGU0ZjY4MzRkNWRhMyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L2luc3RhbGwtcmVjdXJyaW5nLm1qcyI6ICI4Mzc0YWQzNDBhZTllMzE0YjU0MDVmMWRiZDZmZTY2OWMyYWQwYmFkMmE4ODgzYTg0YTkyN2ZjZThiYjEwZjUwIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvbWlncmF0aW9ucy8wMDEtYXV0aG9yaXR5LnNxbCI6ICIyMzQ2ZTJmMWIwOTllNDBlYjYzMzY1MTUzMGMxNWJmYjJjYTEwOWMyMGZiZjZiNWE5Yjk4MjQzNDQ3YWZjMDBkIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvbWlncmF0aW9ucy8wMDItcmVjZWl2ZXIuc3FsIjogIjI4ZGI5YTAxMmY3NDA4ZTI4YjNhNzQyYWJkYzc4NzBmODA5NzRhZWY5NzdjZjQwNjE1YmQwNzIxNmJlYWZjMTAiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9taWdyYXRpb25zLzAwMy1maXJzdC1wYXJ0eS1hdXRob3JpdHkuc3FsIjogIjY0NmJkYWI0ZmIxMTJjNTUzYmMzNzYxMDc4NzJjMWJlMjYxMDA2OGQ4MDc1NDgwOWFjYTIyMjUxM2UyMGY4MmYiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9taWdyYXRpb25zLzAwNC1maXJzdC1wYXJ0eS1yZWNlaXZlci5zcWwiOiAiMWNjOGRmZjk0OWJmNjMyYjcyODhhNzA1Y2VlMTNiYmY2NWE4YWE1ZTZlYmE1YTNlZGZhM2Q3ZTY5NGM0MDkzOCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L21pZ3JhdGlvbnMvMDA1LWNhbGVuZGFyLWF1dGhvcml0eS5zcWwiOiAiYTY2MTVmOGNhYjY3YmJmZjE5ZjQ5MDYwNGVlMDJkNjdiNDRlZDcxNDNiZGFhOGI1MTQwOTQ5MWVhMDI2YTAxMCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L21pZ3JhdGlvbnMvMDA2LWNhbGVuZGFyLXJlY2VpdmVyLnNxbCI6ICJkOTZmMzg2ZDVhYTI2ZDcxY2QzNThlOWM1NmFkMzhmZGM2ODYwMzZhNmUyNzhjZmE1M2JhMDRiNWIyMDU3NDQ1IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvbWlncmF0aW9ucy8wMDctaW5zaWdodHMtYXV0aG9yaXR5LnNxbCI6ICIzMGQ4NTM0ZmMxYjMxNWJlZjFkN2Y4NjU3ZjY5YTY0NzZmYjIzYmZlNDQ1Yzk2ZDA2ODRiYzA0ZDUyODM4MGMzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvbWlncmF0aW9ucy8wMDgtaW5zaWdodHMtcmVjZWl2ZXIuc3FsIjogImUyNGJmNGEyYmU4Y2RiYTBlMjdmYzhkMmEwM2Q2YzAxOTRkYWZiZmJhMzJmNjA1ZWEyOGZmNmYzMDU0NmM1YzMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9taWdyYXRpb25zLzAwOS1pbnNpZ2h0cy1zZXJ2aWNlLnNxbCI6ICI3MDRiMTMwZTkwODA3OGRmNzA5MDJlNGZjMzU3MmI3NDRkMTY0NmI5MzhhMWMxZTg4NDhiMTQ0YWRmZDMwOGM4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvbWlncmF0aW9ucy8wMTAtZWNyLXNlcnZpY2UtY29udGludWl0eS5zcWwiOiAiOGVjOWUxNDIwMTlmNDNmY2UyN2M5NjI0ODNiYjkxM2ZmNzY5MTQwNDM1MjNlODBhNWNmZmNkNmRhOGEzNDNhMyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L21pZ3JhdGlvbnMvMDExLWVjci1zb3VyY2UtY29udGludWl0eS5zcWwiOiAiM2YxOGZhNTNiN2ViY2Q2YzY2NzRhNjAxNGRhYmNkYTViODdmMzk1Y2RkZGVlY2ExZjBlZGQyZGY5MjYwMDdkMSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L21pZ3JhdGlvbnMvMDEyLXJlY3VycmluZy1hdXRob3JpdHkuc3FsIjogIjk2ODU2NDk2YjI3M2FmOGZiMTk3Y2VjMTE3YTE3OTM1N2QwMzQ5N2E0MTA5ZTJhMTY3ODdlMTJhOWQ4Yzg1ZmEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9taWdyYXRpb25zLzAxMy1yZWN1cnJpbmctcmVjZWl2ZXIuc3FsIjogImY4MTkyMmQ4M2RjYjJmMjdjNGJlYTBjZGQ4YzIxNTBjNmY1ODVmZTY0YjE2ZWNkOTZmYTlmNTMxZGI3NmY2ZDgiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9taWdyYXRpb25zLzAxNC1yZWN1cnJpbmctZGVsaXZlcnkuc3FsIjogImE2ODUzMWQ0MWYyZTFjYmQzYWM0NDNlZmJiZjc2NDFiZWVjMmEyNjNhZmZmZjZjODRmMjQ2M2RkM2QzMjQ4MmUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9wYWNrYWdlLWxvY2suanNvbiI6ICJmZWM0Y2MxN2RhYmVhMjg2ZmYyYTgwMzgxNmM1MTM4MGM4ZDNlZDY2OGEyNzdiNmUxYmIwZDQwY2ZiYmUyYzUxIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvcGFja2FnZS5qc29uIjogIjI1NDJmNjhhYjhjNTk5Nzg0MzA3ZDlkNDJmZTNjMjVkZmVmMWNhZTFhOTkzZWY2YmVjMjMxMGQxYzdjZGVkOWEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9yZWN1cnJpbmcuZC5tdHMiOiAiODJiYzQ1NmZhOGM5NjI5MjNlZjcwNDE0ZTE2NTczZTk3NGRhYThmODFiZDU0YTFlNTE2MDViNjNjM2NmMDBlZSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L3JlY3VycmluZy5tanMiOiAiMjlhYTE5YWQ3M2UxOWIwMDFhMjhmZmUzNjQ2NDZlYWYzYjc3OTM0ZmYwNDFhMDc0NTlkYWY2NDUzNjMxMDE5MyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZnJlc2gtcmVwb3J0L3BhY2thZ2UtbG9jay5qc29uIjogImE0YWEzMDgwYTQ3NGQ1YzcxOTAwMzVlNjFjZGZlMDYyNmNlOTBlOWNjN2QwYTNhMDVkYjgwN2I5NDRlNWUyMjEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWZyZXNoLXJlcG9ydC9wYWNrYWdlLmpzb24iOiAiNjBlZmU3ZDYxNTRmYTE5YTY5OGRiNDAzNzgwNTg1ZTExOGRkN2M3YWIwNzAwNDgyNTkyZDkwNDVmOTg3ZDNjYSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZnJlc2gtcmVwb3J0L3NyYy9jdXJyZW50LWZyZXNoLXJlcG9ydC5kLm10cyI6ICIyZGE3MDFmNzljYjVhYWY0NDQ3MjM5MjU1YTk2MTY5YjUzOTRmNmRkZDYyNzEzYzE5YjIxM2EyNDBmZTM5YTM4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1mcmVzaC1yZXBvcnQvc3JjL2N1cnJlbnQtZnJlc2gtcmVwb3J0Lm1qcyI6ICIyOWM4YTBmYjVkMDQ4MjE3YWZkMjVhMzY3OGMzNWZmMDNkMGQ1YTY2M2JhNzZiMzM4YTFlODExNzg3NTE3NmNiIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1mcmVzaC1yZXBvcnQvdGVzdC9jdXJyZW50LWZyZXNoLXJlcG9ydC1wb3N0Z3Jlcy50ZXN0Lm1qcyI6ICJmY2Q1Y2M0OGY3MTk3YTc2OWNlYTJjNDg5NzYwOGZjY2JmNWQ2ZTcyOThiNDRhN2ZjODkyOGEwYWQyM2U3YTliIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1mcmVzaC1yZXBvcnQvdGVzdC9jdXJyZW50LWZyZXNoLXJlcG9ydC50ZXN0Lm1qcyI6ICJkNTdhOTQ4OTBmODRmOTQ0YmI4ZmFlYzk0YjMzYjA2MjJkN2Q3ZmU5ZmZhNDQxMDlkY2I1MmM2MmYxOWEzNmIwIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1mcmVzaC1yZXBvcnQvdGVzdC90eXBlcy9jdXJyZW50LWZyZXNoLXJlcG9ydC5tdHMiOiAiMDljOGU5MzY4ODUxMjU0MzgwMzIyZDMzNWIyMDNjYWI4OWZiOGQyNzUyNjhmYWQ5MzU0YzViOWUzMmU5ZDU3NSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAwMS1pbnRlcm5hbC1hY2Nlc3Muc3FsIjogIjM1NjQ2MzQ5MmMzMzA0Y2ExMWZhNTMzZjZlOTlmMWQ0MTYyOGEzYWI4MzA0ODgxNDJjNjAzMGZiOWE5MjBmZjIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMDItbW9kdWxlLXNjb3BlLnNxbCI6ICJjNGVhMTg4M2FmMzEwOTM0YjFlODNkZmNmOTM2YmExNWRmYzMyYTNmNGJlMjA2Yzc1MmVmZTJkNjlhNTViOWVkIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9hY2Nlc3MvMDAzLW1vZHVsZS1hdWRpdC5zcWwiOiAiYWYyOTYwNzRiOGI0ZGFiMmY5NTJlMWQyZTA1NTNlMTdkNjU2N2Y0ODAxNTI4NzBkMTUxZGMzNmM5MzAyZTZhYyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAwNC1pbml0aWFsLWRpcmVjdG9yeS5zcWwiOiAiNzAwNGNjOTY4MTgzZmRmMTQwNmIxNDMwNjYxMzQxMzg0MjZlZWNmZWFhZTgyM2EzNzY1MzIxZTcyYTlhNDgxMSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAwNS1zZXJ2aWNlLXJlYWQuc3FsIjogImY3NzU3ZGM1ODA1YjM3NTk5NTk1MDVmYTg1MjcxNWU3MGQyMDdlOTRiZjVkODU4MjdkYjNkNTJiMGE1ZDBkNDkiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMDYtcmVxdWVzdC1yZXNlcnZhdGlvbi5zcWwiOiAiMGFmNWVlZDI0MWFkMWRiMDhiZmVkODljOTVjNDdlZjIxYTdkYmVlZDBlZTU0YmNjY2NlNTIxNjRkZGNjNDEyNyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAwNy1kZWxlZ2F0ZWQtam9icy5zcWwiOiAiNmExMjEzMmVmYWIzOTZlNmU2NDdlMTVkMWE5NzExZDBhMWJhY2FhYWI0NDgyNjM5MTc4YWNkMDI1OGQ1MThjYiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAwOC1wbGF0Zm9ybS1pbmdlc3Rpb24uc3FsIjogIjE0ZDQ2ZWMyODBlNjI0ZDc5OTMwODMzYjAyMmE0Njg2Njg2NDU1N2NlY2JmMmUzYjU1YjFhMTE0M2ZiOWQ2NmIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMDktZXh0ZXJuYWwtY2FsbC1hZG1pc3Npb24uc3FsIjogIjY5ZGI0ZWMzNzg3OTM3YjI0OTIyZjdhY2ZjMjY3ZTVhYWU0MDBkZGM0NGUwNzk5ZWZmMDlmYTdlNmQ4N2UyMDYiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMTAtZXh0ZXJuYWwtcmVxdWVzdC1hZG1pc3Npb24uc3FsIjogIjgyNDRhM2EwMmQ0ZWY1ODIxODIyYTY2ODQwMjMxNDhjNDFiYzljYWFjMzU1YzlmMTIwMDIxNWUxYTMzOWRmNzkiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMTEtcmVxdWVzdC1jb250aW51YXRpb24uc3FsIjogImQxMmIyZTQwNGNkNmE5MTc0Zjk1NGMyMzM5ODI2MzMwNzY1MDFmN2VhNDkzZmFjZDBjYWJmMzRjNzA5NjA0YzEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMTItbmF0aXZlLWV4dGVybmFsLXRyYW5zcG9ydC5zcWwiOiAiNmZhZmY1ZjI1OGI3MWNmMjUyNWQ3MDVjOGZjZjM4YzhhZWY5MzMxYzRlOGYwYmRkNmYxYWY3NGU2Y2Y3NmJkZSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAxMy1zdXBwbGllci1kZWxlZ2F0aW9uLnNxbCI6ICJjZDEyZjliODgzOTdkYTg4MjQxNDk5NTQ4YjhhNTk3N2QwYWNhODMwYWQ4M2M1M2ExYmNmMTQ2MjY1NTAzNTU1IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9hY2Nlc3MvMDE0LWRlbGVnYXRlZC1wcml2YXRlLXBoYXNlcy5zcWwiOiAiMTNmNGJiMzc0Y2JmYjMxNjA0ODIzMDgzMjYxYmJjOGY1MTQyZTg4YmU3NDQzYjcwNGM3OTJhMjMyZGVmYjZlMyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAxNS1kZWxlZ2F0ZWQtcHJpdmF0ZS1pbnNwZWN0aW9uLnNxbCI6ICIwMGRiNGViYWU2NjZmNmNkOTQ0NzViNzg5ZmVjZmJiNzc1YzBlYmIyZDY2Zjg3ZTU5NWQ2NzRiODI3Y2RmMTNkIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9hY2Nlc3MvMDE2LWRlbGVnYXRlZC1uYXRpdmUtd29yay5zcWwiOiAiMTlmYjFkOTA0NWJjY2RiMzI5OTMxN2I0YzViN2RmNDFlMzYxZTk3MWM4M2FiNjgzYTU1YjU2ZDZmYmM4ZTVmZSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAxNy1hZGRpdGlvbmFsLXJlcXVlc3Qtb3BlcmF0aW9ucy5zcWwiOiAiYTBiZDIxYTI2OGU0MWY4YTQxYmVmYWQ3NzdmNzcxN2ZiMzAxNGZiODUxZmY0MmNkYjI5MDAwNGY5M2E5OGY5NCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAxOC1wdWJsaWMtd2ViLXRyYW5zcG9ydC5zcWwiOiAiZjMzNGUwZWZlOTlhYWM3NDJlY2FkNTNlOWNmYTRkMDE5OWRiZDIzMzNhNTY3OTJjNThjMzg3NjIxYjViMTc0ZCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAxOS1zdXBwbGllci1sb2NhdGlvbi1vcGVyYXRpb25zLnNxbCI6ICIzNGVjNjMzZGJmMzhkZmZmZDZiMzk1NGFlNzliMGVmNmY3NzFkNzVhZDhmMDQ0Mzg4MmJlNzFjYTc4YjA4NGU1IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9hY2Nlc3MvMDIwLXN1cHBsaWVyLWxvY2F0aW9uLWFkbWlzc2lvbi5zcWwiOiAiOTBhYzFkMjgxMDNmNjg5ZWRjOGQxMTk3OTIxMGNlODNjZDYyMThlOWYzNTQ5ZjM3MTUwZmQzMDdkMTY1ZTljYyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAyMS1uYXRpdmUtc29hcC10cmFuc3BvcnQuc3FsIjogImY4MGFlNWEwNmNmYzYyMWU5Mjg0N2YwYzE5N2I1YjhhZGZjYTFiMjYxZmJlYTE2ODQ4ODc0MmU4NWFkYzJiYzIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMjItb3JnYW5pc2F0aW9uLWxvY2F0aW9uLWdyYW50cy5zcWwiOiAiODgyMTFhMWM4ZTYwMWZlODFjYjA0YWQ3MzMyMWY4NjEzNWY0NTg1ZTQ1ZDNmMTc2ZjM0NTA3ZTEzNjYzMmUxMSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAyMy1jdXJyZW50LXdvcmstYXVkaXQtaW5kZXguc3FsIjogIjkzY2I0ZWRlZTMwM2MzYzEwNGViM2NmNGZkMWJlNTk4ZGVlYmUyNjI1NmYzYTY2YWNmNjg1MWIxYmNjNjU2MWUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMjQtdW5tZXRlcmVkLXB1YmxpYy1zb3VyY2VzLnNxbCI6ICI5ZmU1NmM1NGMyMmZlNTRhYTQ4Njk5NjZjZjAwZTczNDdlOGMwZDA0MGIxZDNkODExMGZjNzk1MmE3OGQ1ZTEzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9hY2Nlc3MvMDI1LWZvcm0tcmVwb3J0LWFkbWlzc2lvbi5zcWwiOiAiMjk2Y2E3ZWEzOWY2YmFlYWE5ZWE1ZGU0ODQ2YTk0NmU1ODA0YTBiYzVmZjUzZDBjYTUyY2NhYTA4ZWI5ZTk4ZSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAyNi1yb2xlLXNvdXJjZS1xdW90YXMuc3FsIjogImIzZThlYzAyY2NhZmYyN2I5OWQxYmI5NjFhN2FlM2Q4ZGY3NjYzZTVkNmNkMjBkYTZiYjA5NjQ3YzdkZmE2YzQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMjctdW5tZXRlcmVkLXN1cHBsaWVyLXJlcXVlc3RzLnNxbCI6ICI4OGM1MDE0ZGIwMjdjNDA1NjhmY2M3MzdhY2JjZjI3NzY2YmI1ZGIxYzQzNGMzMmNlNmMyMzZhZjg1OWQ5MGVmIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9hY2Nlc3MvMDI4LWFwaS1wYXRoLXRyYW5zcG9ydC5zcWwiOiAiYmQzNTM2N2YyMmVjY2IzNGRjNmM4ZjYyYjNhODJiZmM4OTQ3NDcxMTQyZmM1ZGFhYjQ1YTMyZDY3YzA3NzA3YyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAyOS1tYXJrZXQtc3ltYm9sLXRyYW5zcG9ydC5zcWwiOiAiZmVlMGY4NzM4ZjdjY2I4NDgxY2UyODk0YjZlNWE4NDc5MjI1NmQ1MjMwZWYwZWYxNTg1ZmMzNGFjODUxZDUwNCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAzMC1hc3Npc3RhbnQtb3BlcmF0aW9ucy5zcWwiOiAiNGNmNjEyNjVjYmZmNTI0NGRkNDg0ODRlMzIxZjk2OWNiMTA0NDBkMDk3ZmNjNzJkNzM1YTM0ZWE4NjFmNzRiMiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAzMC1tb2RlbC1leGVjdXRpb24uc3FsIjogIjE5NmE2ZTA1NjE0MWNkYjFhNjU2MjZhZmFlOGU2MDkxYzk0ZDY0MjdkNTRmZjM2MzYzZDE5OTA1YzZkMGI4OTEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMzEtbW9kZWwtZXhlY3V0aW9uLWxvbmctcmVwb3J0LnNxbCI6ICJhMDM0YWQxZWIyMWZkM2I1NDA2MWIyYTUwNDQ2YzY5ODk1NGM2ZTgyNDY1ZDE4YjcxYjM4N2VjYjg1ODczODJmIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9hY2Nlc3MvMDMyLXJlcG9ydC1tb2RlbC10ZW1wbGF0ZXMuc3FsIjogImM2ZjVkYWNiODFlY2ZmMmI4ZDI3MGExODBlZmNiNTljNjVlMWZkZjhjYzUxMGFjZjA1OTU0NDM5MWFlYjZkYWIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2RlbmlhbC1hdWRpdC9leHBpcmUuc3FsIjogIjg4NTVlOGZhYmFhOTU3NTg3OTlhNTRmMzY2NjU0YmUxZTQ3NWQ5ZTFmOTI3MGI0NzdiY2ViZTMzZDVlYmRkMmIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2RlbmlhbC1hdWRpdC9wcml2YXRlLnNxbCI6ICJhOTY0MTE1ZjZiZjUxZTQwMzhhZDdjNjNkYjdiMWE3NDE1OTBlODY2NzJhNjZiZGJhMmY5ZGZiN2NjOWVlM2UxIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9kZW5pYWwtYXVkaXQvcm9sZXMuc3FsIjogIjA5YWNlOGYzNjIxZDMxYzRkNDExYTM3NWIxYjMxZjJmNmE0OGE5ZjUzZjg2ZGEzYjViYjRlMDViMjkyZjY5MmIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2RlbmlhbC1hdWRpdC9zb3VyY2Uuc3FsIjogIjQ3MTJhMmNkNzA2MjE5YTIzZWNjZDNmYmY1ODA0ZjZmOGJmZjljM2M5ZjFjZDk1ODhmMTQwN2NiNmIyMDk5YzgiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL3Byb2ZpbGUvMDAxLXVzZXItcHJvZmlsZS5zcWwiOiAiYTQzZTE0NmNlZTFhZDVlNWI5NTc1MTc4MWY2OTE2OTViNjZlMDYxYjhlYjA3NjQyMjBlYmYyNWM0NGY1MmFmMyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvcHJvZmlsZS8wMDItYmluZGluZy1yZW5ld2FsLnNxbCI6ICJlYThhMjNhNGQ5ZGI5MjU4N2IxYmUxYWJkZTY3YmZhNTRjZjA2MWI3OWNlNjNlYWUwOWU5NmRiM2RhMjBlZTc2IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9wcm9maWxlLzAwMy1lbWFpbC1kZWxpdmVyeS5zcWwiOiAiZjhlOGNhM2VjZWJhYTliYzczZjg3MzEwZTQzYTkzNzY1ZDUxNmE0NTRlMDUyNzA2MDYyNjFkZWQ3OGY5NWU0NSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvcHJvZmlsZS8wMDQtY29tbXVuaWNhdGlvbi1sYW5ndWFnZS5zcWwiOiAiMWZkZmY4MmU4ZDk2MzgzMzg2NjJmODk4YzA2YjQxYzU0YmVkNmEyM2ZjMmZkOGRjNzEwYmYzNjY4N2ZlY2QyYiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvcHJvZmlsZS8wMDUtcmVnaXN0cmF0aW9uLnNxbCI6ICI3OGFmNmJmZWJmNDgzZGIyZDQ5ZGY1YTExY2FmN2ZlY2ZjNjA4YWM1NzY4NzI1ZjIwYWRhY2RjMTA3OWNlZGQxIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9wcm9maWxlLzAwNi12b2NhdGl2ZS5zcWwiOiAiNmRkMThhNWIwNDRiZDFlNzQ0OGY0ZWQyOTgyNzBmYTJhMzdlZGFkOGY5NDM3NDE2MGQzMzM3MTgzMjJmODlhYiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvcHJvZmlsZS8wMDctb3JnYW5pc2F0aW9uLW9uYm9hcmRpbmcuc3FsIjogIjI2ODYwMTExZjk2MTU1M2VmMmM3ZDIzMGMxODg3Y2M2MGYxYmYzMjJiY2VlYjM2MjRkODgwZGRkMzM0ZDA0NGEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9wYWNrYWdlLWxvY2suanNvbiI6ICI3OWM3NTU3MWQ0NzljMjUxOTE3OTQyN2Y0MzNkNzJiMzI4YTg0YzcyNDkxMDNiNjFhNDE5YmU0MjIyN2M1YTkwIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcGFja2FnZS5qc29uIjogImI0YTdlNjk5ZWI0OTY4YTkyMTMzYzU4OTE1NDljZTY1MGMzNGYxOWM4OTA1Y2FiYzE0OTAxZGFjYjdhMmEyYWIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9wYXlsb2FkLWNhcHR1cmUvcGFja2FnZS5qc29uIjogImZiZGJlOTRiMWU3ZWYzZWI2MjhiZWQ4ZmJlNmRmYzljNzI5NzY2OWIyMTFmZTU1YjE3OGY3NDhiOWNiZDNmMTIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9wYXlsb2FkLWNhcHR1cmUvc3JjL3BheWxvYWQtY2FwdHVyZS5kLm10cyI6ICJhYzhjODM5OWIzM2VlMTQzYTQxOTE1MzBmZDdhMjM2ZjA0YjYwNTVjNDM3YjZhMzhiZjY5YTg4OGY4NmQyNjM0IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcGF5bG9hZC1jYXB0dXJlL3NyYy9wYXlsb2FkLWNhcHR1cmUubWpzIjogIjdlYWJlYTIxMzE1OGU2MTkzYzQ4MWRjYmUyNzIxYjk4ODM3Y2ZkNzI5YWUxYWYzYmFjN2QyMzk2Yzk1MGYwOGYiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9wYXlsb2FkLWNhcHR1cmUvdGVzdC9iZW5jaG1hcmsubWpzIjogIjQyM2E0ZmI0ZjE4MWVhMzQwM2MyMDVjMTRhY2MwNmQzNGEyZDhhNjI3ZDNjYzc5MTgzYjk1Y2MzZDZhN2QyMGEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9wYXlsb2FkLWNhcHR1cmUvdGVzdC9wYXlsb2FkLWNhcHR1cmUudGVzdC5tanMiOiAiNzNlMGZkMmI3MjI0NTA3MmY1YTM0YzI3N2Y0NWRjZmE3Mzg1NTE4ODBjZDQzMzkwOGJjYzRhMzNjMTI3Nzg1OSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3BheWxvYWQtY2FwdHVyZS90ZXN0L3B1YmxpYy1wYWNrYWdlLnRlc3QubWpzIjogIjIwMTNhNGRmZDRkNDVlMWI2MTFlNzhmNDI1NzZkYWJjYjhhYzYzMjVmOTllYTI1MDllOTlkOTA3ODkxYTNhNmUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9yZWFkb25seS1taXNzLXJlcG9ydC9SRUFETUUubWQiOiAiMTUxMmEzMWVjM2QyYWY5MjhiMWM3N2VhNWEyNmUxYjA5MGY0MTc1ZTYxNDMwMmViOTRkNTlmYjIxNWM1ZGRiYyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3JlYWRvbmx5LW1pc3MtcmVwb3J0L3BhY2thZ2UtbG9jay5qc29uIjogImJjYmRjMWZiZmFiY2YyMDk0NDQ1YWZjZjFlMTA3Y2U4ZWJlMTFlMzlkZTFiMDFlMDY0NWI4OGE2MjMxMGRjNTQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9yZWFkb25seS1taXNzLXJlcG9ydC9wYWNrYWdlLmpzb24iOiAiYzc5NTJjYzA3YTBkZjk3OTRiOTYwMGZhMjlkNGRjOTE0MTQ0MjdiZjE2YjE4MGYxYTY0NDZhZDNjZTdmOTdkMyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3JlYWRvbmx5LW1pc3MtcmVwb3J0L3NyYy9yZWFkb25seS1taXNzLXJlcG9ydC5kLm10cyI6ICI4NDkzOWUxMzI3ZjcyNjA1MjNmMzlhN2Y4MjM4NWY2Mjg1MDEzZjgwMTNjMGZkOGIzMzY3NWNlNjc2NDE4NDkzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcmVhZG9ubHktbWlzcy1yZXBvcnQvc3JjL3JlYWRvbmx5LW1pc3MtcmVwb3J0Lm1qcyI6ICJlZDAzMzdhY2I2MGIzMzRmYWVmNjAyNzNkOTkxM2NmOWM3MWM3MzFmYmM3ZWE2YjJiZjc1Zjg1ZjJlMGQ5YjNkIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcmVhZG9ubHktbWlzcy1yZXBvcnQvdGVzdC9yZWFkb25seS1taXNzLXJlcG9ydC1wb3N0Z3Jlcy50ZXN0Lm1qcyI6ICJmNTM1YzljNmMzN2E0N2RiZGFkNWU4MDNkOWVlZjYzNGRlYTBiZmY2YWIwNzI1NTliZWE3ODg4YTFiOGNiOTZlIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcmVhZG9ubHktbWlzcy1yZXBvcnQvdGVzdC9yZWFkb25seS1taXNzLXJlcG9ydC50ZXN0Lm1qcyI6ICJiMTQ4NmYxNzc4ZTM3ODJmNzJkMzUyODE1YmEyYzQyNzFkYWY4MzlmYzY5OWQxMTA2OGRjMGY0ZDlkMTkzNDE0IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcmVhZG9ubHktbWlzcy1yZXBvcnQvdGVzdC90eXBlcy9yZWFkb25seS1taXNzLXJlcG9ydC5tdHMiOiAiNDY2YmJlMjcwMzk0OTU3YTZhOGQ4NGVkMTNkNGRmZTFjZTZhODMzNzc5YjBkMGI3NzgxMjQ5YzYzZThjNzQ0ZSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Jvb3QtYXRvbWljLWNsYWltL1JFQURNRS5tZCI6ICJlMDhkNWM2NGU3OGMwMmQ2OWU0NmUwNTlmYTBjMjE0N2UxOTk4ZTUzZjA1ZTk2MDdiOGNkZjcwY2E2MDcwMjI0IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcm9vdC1hdG9taWMtY2xhaW0vbWlncmF0aW9ucy8wMDEtcm9vdC1hdG9taWMtY2xhaW0uc3FsIjogIjFjMTc4NGIzYzkyNzUzY2NjMjhmN2MzNGFmODllMjZmMTc4NGE2MzI4NTlkNWRiZTQ1YTlmNWYzZDA4ZjZjMGQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9yb290LWF0b21pYy1jbGFpbS9wYWNrYWdlLWxvY2suanNvbiI6ICJlNTM3ZmVhOGRlYmNkZGY2OGIwYjQ3OGFhM2EyZTlmMjQ4ZTRhNmMwOGM3Y2Y2OGQ1YTA3YjA4ZGYwNjI0ZDc4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcm9vdC1hdG9taWMtY2xhaW0vcGFja2FnZS5qc29uIjogIjU1ZmQ2NzBjZGMxOGY0YTM3NjRiZmE4Njk1OGFmNmRkNzI3M2Q0Y2RhOTBlMGY2NjQyYTg2NzhiOWU3MjlmODIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9yb290LWF0b21pYy1jbGFpbS9zcmMvcm9vdC1hdG9taWMtY2xhaW0uZC5tdHMiOiAiOTU1YjJkNjA3NmE4ZTVhMzRhYzZhZGQ2NjkyMGZiNmQ0ZWMyN2RmY2NkMWU1MzA4OTMyYWU5YmZlZjFjMmQ3NSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Jvb3QtYXRvbWljLWNsYWltL3NyYy9yb290LWF0b21pYy1jbGFpbS5tanMiOiAiZmFiMTc4MDg3N2Y2NmJhNTgyYmU3NGJkMzk0NDY0OTYyODYyNGJmY2M2Mjc1NGIwMjU2Mjc1MjM2ZDk2MDM5OCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Jvb3QtYXRvbWljLWNsYWltL3Rlc3Qvcm9vdC1hdG9taWMtY2xhaW0tcG9zdGdyZXMudGVzdC5tanMiOiAiMmE1YjFmZWI4MWY5OTA2MWU1MDY5ODU3YjVkOTJkZGViOTliNzdkMDBhM2E1NzZjYjNjOGNjYjUwMDAzNGI0OCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Jvb3QtYXRvbWljLWNsYWltL3Rlc3Qvcm9vdC1hdG9taWMtY2xhaW0tdHlwZXMubXRzIjogIjQyZDMzZGY3NzViYTBmMGI3Y2VjZDYzYjcyNGJiYThiZTdkODU2MGFlM2NiNDljNjg2OTc2OWRkYWM3ZjQ4ZmUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9yb290LWF0b21pYy1jbGFpbS90ZXN0L3Jvb3QtYXRvbWljLWNsYWltLXR5cGVzLnRlc3QubWpzIjogIjIwOWFhOTdjNTgzM2QzOTM3MTQ3MGJjZjg1Y2EyMTdmOWJkZWI0NTFiMzFiZDc5NGUyZTI0Mjc0NWZmYzFiYzAiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9yb290LWF0b21pYy1jbGFpbS90ZXN0L3Jvb3QtYXRvbWljLWNsYWltLnRlc3QubWpzIjogImY2OWJlYmY5YmY5YzE1ZmFlN2E3M2Q4NmEwZGYyZjNiYTRhOTcyYjAzMjUyMDBhZWI0YTBiOTJlNDdlY2MxOTEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvYWNjZXNzLXN0b3JlLmQubXRzIjogIjkwY2I3Y2ZiMGFhNjQxMzM4MmE3OTM2Y2Q5MDAxZDUzM2I0NGRlNzBlNjIyYzdlNTBmYmFhYmVlM2VhNTRjZDEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvYWNjZXNzLXN0b3JlLm1qcyI6ICJmMWU2YzM4MmU0ZDkxZDhhYzdmMzY2ZTc1NWFkOTE4ODU3YzcxMDI2NWI2YmEzYjIyZGRmZDg3NzllNWIwOTM0IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2Fzc2lzdGFudC1vcGVyYXRpb24taG9zdC5kLm10cyI6ICIzMmI1ZTc2ZjM1MDI0Y2FjZWE1YTJmMzgxNGI4YzlkMDEwNzA1NGY3MTM5OWVkN2IyNDIwNDE5NTM3MzUzMWZkIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2Fzc2lzdGFudC1vcGVyYXRpb24taG9zdC5tanMiOiAiNzc2NjI0YWFlNjIwYTViNjU1YzFlOGU2MjhmMzllNDg4OTM3MjI3YWQyNWJkODYzYjdhODdkNTRmMTYxNzdiYyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9hc3Npc3RhbnQtdXNhZ2UuZC5tdHMiOiAiOWFlZGQ0NWZjY2NhMWFhNTEzNjRmZjM0ZDE0N2U0YmU0ZjRmNzU2Mjk0NWNlMzE3ODdkMTlhMTNjMGI2NTA0ZSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9hc3Npc3RhbnQtdXNhZ2UubWpzIjogIjg5YWViMDM1YTk2ZjVlNDI1YzY5MTRjMWYxNzRjZDE2NjJjOWM5NGIyZjE2MWRiMjlmNjBiMDkzZTFmMjE4OWIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvY2xlcmstY29uZmlndXJhdGlvbi5kLm10cyI6ICJmODFhZjUxMTVkZjcwNTRiYjEzMWVjOTVhNjNlYjdjYjYzMTY3NDQwNTJmZWE4MDk4NDkyZTc2MmNhYTQ2ZjA4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2NsZXJrLWNvbmZpZ3VyYXRpb24ubWpzIjogIjFjOWI2ODg5NjBkNmZhOWExODc1MTk1Y2FjNmQyZDlhOWMwN2EwM2M0MWYzN2M1NjYyM2E0MTc5YjM1MTcxZTIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvY3VycmVudC1odW1hbi1yZWFkLmQubXRzIjogIjBiMzg1OGUyMTc1MTE1MjJhZThiZTJkZjViOGZmOWY0MzNjZTM2MGM0MzUwNTZhZTRlZjcwNTU2MzFmOWYxN2QiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvY3VycmVudC1odW1hbi1yZWFkLm1qcyI6ICI4MWE4OTc3ZTExOWQxYzg0NDgxMmM2NTk4YWM3OTAyNDUzMDgzMGUzZWFlZDVlNTdjYmZhMmE0NWY0Mzc5MzI1IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2RhdGFiYXNlLWxlYXNlLm1qcyI6ICIwZDZkNjM2NmVhMTJiNDhkM2YwNmNiYWZmYjVmMmNlNmIzZGFjZGI0NjE3YWI0MWUzNDZhZTI4MzQ0Nzc0MTgzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2RlbGVnYXRlZC1qb2IuZC5tdHMiOiAiYWQxOTM4MTYyM2QyYThiZDMxYmFhYzlhMmJmYTY2NzAyNmU3OWJmZmQyYWIzYzZiZjk3YjU4NTM4OWQwMTJjMiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9kZWxlZ2F0ZWQtam9iLm1qcyI6ICJjNDAyMDZiMDNlMjRlZTFkMmI3MTlmZGE0YmQzN2Y1NzNmNmU1NjhkZDUxZjk3ZmI2YzliMmEzY2RiZGU1NzcyIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2RldmVsb3BtZW50LWNvbnRleHQuZC5tdHMiOiAiNWI5ZjhiZGU0MjhmYThkZDY1YjdjYzUxNWYyYjJlMDQ4NWQ2YWNlZDQ3MDlmMjU3ZTIxNWFlNzI0ZTk5NzVhNCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9kZXZlbG9wbWVudC1jb250ZXh0Lm1qcyI6ICI3YjgyZTVkM2ZlM2ZjMGUzODI2YzZiMTY1YzliY2RkN2IxZmZkNTUwNWExMzgwZTNkYzZhODZhNWJjNDgxMDEzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2RpYWdub3N0aWMtcGhhc2UuZC5tdHMiOiAiNTE0OTdjZmE1NDhmN2E0ODc2YzQ4ODRiN2IxMzllOTA3ZWU0YTg1MjZjZTM3YTQwMGM5YmZmNmQ0ODM3NmVhNyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9kaWFnbm9zdGljLXBoYXNlLm1qcyI6ICIwMzE3ZmE3ZWYwZDk1Yzc1NzRjMWIwMTQzMDk0MDEyZjc1ODc2ZGVlMGIzZmNkNDYwMmVlMWExYTE3ZjJiYzA3IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2VtYmVkZGVkLWNoYW5uZWwtY29yZS5tanMiOiAiMzM3NTMwZWE2ZGYxMzg3YjkzODMwNjVhYzY1YjhmNTVmOTBhZmFhNTk4Zjg1ZWM5YWQxNjI4NDgwMzM1OTExYSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9lbWJlZGRlZC1jb21tYW5kLWNoYW5uZWwuZC5tdHMiOiAiZDEzNzk2NGJjMGNhODZhYjM5MDgzMTNiMDgzN2E1ZjNlYzNiNGQ0NjFhNjc0ZTEwMjljMzdiMDQwYTczMzM4OSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9lbWJlZGRlZC1jb21tYW5kLWNoYW5uZWwubWpzIjogImVhNjdkN2QwZWQ5YmRjZDU3MzllNmQ0MjQ5M2UwNDU3Njg4YWYyYzlkODdkYjE1M2Y2ZmVmY2JlNWJiOGRjNzgiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvZW1iZWRkZWQtcmVhZC1jaGFubmVsLmQubXRzIjogIjc5Y2QzMmU4M2NmYTE5ZTEzZmMzZWJmZDg3NGNmMGI0NWNkZTUzMjEzZDRjNTQzOGM3YTYzY2JiOTlhNWNjYWEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvZW1iZWRkZWQtcmVhZC1jaGFubmVsLm1qcyI6ICJkMTM0MDQxYzE5N2E3ZmIzYzc2NTM4MTBjMThiMjdjNjVlMDAxNzMzZjE1NmNkNDg5ZWNjMWVmN2IyZmQ1YTg5IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2V4dGVybmFsLWNhbGwuZC5tdHMiOiAiMDQzYzQzY2U4MDI3MzA1ZTM2YTliOTY4NGJiOGIzOTBmZmNlYjgxM2EwOGNmMDdiOTc2MTRkMjM2MTU0NWJiZSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9leHRlcm5hbC1jYWxsLm1qcyI6ICI3NjgxZGM5NTIxZjkzYzg3NjlhOTQzZjY2YjE5MjU1MGM2MGU0NjY1ODkwM2I0NGQ5N2FjYTAwNzY0NWM0M2E4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2lkZW50aXR5LXByb2ZpbGUtc3FsLm1qcyI6ICIyMGIwZDNlYmViMmZiZTNiMzdiNWMyZGVhYjc1ZTIyNmQyNTAyNzViZTEyNDlkZTIwNDA1OGU4YTc5MzBkMjU5IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2lkZW50aXR5LXByb3ZpZGVyLmQubXRzIjogIjFhOTFlY2NjZTIxYmFhMDYzY2JiNTA4ZjFkZjM0ZDE5Mjg3ZDQ5ZTA1ZTMxODJjZGEwZmIxZjY0M2VjMTU3MzQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvaWRlbnRpdHktcHJvdmlkZXIubWpzIjogIjFmYzQyOGExNDE5NjUwOWE2NDkzZDk2NDA0ZTVmNGMzZmY5ZmMwZmRmZGNlY2ZlYmNmOGYxODM5NGU2YTY4YzMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvaWRlbnRpdHktcHJvdmlzaW9uaW5nLmQubXRzIjogIjc3YWQzMzEzZWJiMzM3YTM3ZTFkZGI0YWYxNWVkNmVjYmFkOGZiMTk4ZjVjYmNiYmE1N2JhNGZiMjYxOTYyODkiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvaWRlbnRpdHktcHJvdmlzaW9uaW5nLm1qcyI6ICJlNjA4MjcxOWRjMjc0MDUxMDAzMjZjZjI4NWYxZDIxNmJhMDhlMmU1OWVmODBiOGZlNDJlZmY1Yjk1YjdjNDViIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2lkZW50aXR5LXJlbmV3YWwuZC5tdHMiOiAiOWQ0ZmI1N2IxNzRmNjRlZTIxZmJhMTNmZjllOGY1YTA3ZjJhNDZkNDQ3MjVjMDgyMGViNTZhZjZjMTQ0ZTRkZCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9pZGVudGl0eS1yZW5ld2FsLm1qcyI6ICIwMWU4NjkyNTBmNWJhYjNjOWIxMGZiYzZmMjVhZWYzZjdjMDZhYThlODU3MmIzNTU5YTY4MTczOTYwNzMxOGNhIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL21vZGVsLWV4ZWN1dGlvbi5kLm10cyI6ICIzNDc4NjQ4MDJiMmFlMzYxZWQ1MGIwOGVhNTVjZmIyYWQyNjg4YTY3MmViMGJjNGZjZTI5YWQ2OWEwMjYxNGYxIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL21vZGVsLWV4ZWN1dGlvbi5tanMiOiAiYmFiNzI5N2Y0ODM1YTNjODdkNTgxZDJiOWM4ZjU0Y2MxNWMzZDliNWU2MjlkMGU0M2Y3ZGUzYTk3ZDFkODRlMCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9tb2R1bGUtc2NvcGUuZC5tdHMiOiAiMTIzZDRiMDg4NjRhY2JiMmRjMjUwOWYzZmJhZDIxZmQ1MGYxYjVkMGU0MmNhMDBmNmYyMWIyMjc1ZDI4MGRiNiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9tb2R1bGUtc2NvcGUubWpzIjogIjBkZDVkMDBkYzE1NzFiMzcxMmZiZTQyZDA0ZmJhZGE3YTY1NWJmMjlhZjJlODlmZjM4MTJmZjU3NWFjM2Q2MjkiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvbmF0aXZlLWV4dGVybmFsLXRyYW5zcG9ydC5kLm10cyI6ICIxNjVhN2VhMDcwM2VjMzFiMWFmODllZDhiOTgwYTIxNWRkZWUyZmIxODFkYmJlMTQ5OGE1YmVhNzdjYmQ0NGRhIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL25hdGl2ZS1leHRlcm5hbC10cmFuc3BvcnQubWpzIjogIjA5YzY1OTU1MDBmNWIxMGZiZjE2YjU3YjQ2MGMyMDY0ZmU1NzNiZjZmMWUxYjc1NGIzYjM5YTllNTNlNDBjOWIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvb3BlcmF0aW9uLWNvbnRleHQuZC5tdHMiOiAiMmExMjcwMjBjZDNjMGMyYzNjMTcwZmE4ZWIxNDUwYTI3YmMzNzc0YzAzODE1NzI1ZTU0NTRmZThlODM4OTQ1YSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9vcGVyYXRpb24tY29udGV4dC5tanMiOiAiZWYxMjJkOWVkNTg0OGZmNzY1NWJhOTdmYTY1YzM0MTAzZTY5MjMwYzAxMjEwMjUwZGQ5NmFjMWQ0M2RmNGI3MCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9vcmdhbmlzYXRpb24tcHJvZmlsZS5kLm10cyI6ICJlZjBkMmZiZGZhNGM1NjkzMGJjYTA4ZmRjNGNiMDcyZWQ3M2ZhNDFhY2I3NDhjNjJkY2Q1OTQ5ZGUxMTc1MjNkIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL29yZ2FuaXNhdGlvbi1wcm9maWxlLm1qcyI6ICJlNmUwZmI4Y2I5NjEyOWIwOWRiYTE4MTkxNGJmMzUzOGI2YmNkYzI2MGVmMGY4ZGE2MzE5MmUwNGI0MDEwZDYxIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3BlZXItb3BlcmF0aW9uLmQubXRzIjogImEzZjZkNjQ2M2JjNTA4NDc1Njc0NjY3ZjNhYmI1YjEzNmExY2I0ZDJiMGJiYWZhMWM0ZWI1OTc0YzkzNWY2YjUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvcGVlci1vcGVyYXRpb24ubWpzIjogIjMxNjI4MmYwYjliNzZjOTI3NDI3YzYyY2RiZDJkYmRhMmM5MTc0NTdkZmQ5MWUyODBlNjUyYjg5YmRlMzZhMTAiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvcGxhdGZvcm0taW5nZXN0aW9uLmQubXRzIjogIjQzMzUwNzBjYTAxMjE2YjVjZTY1MTI2NGY3MjMyOGIyNDQ4M2Q2NmE4NTBmZWZmYmY3ZGZlMTRmNWI0MTYxZDAiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvcGxhdGZvcm0taW5nZXN0aW9uLm1qcyI6ICI0MTU5YmNkMmJkYzZkZTdlMzJlNTczNDYxYWMwN2Q3MzU3MmQwYWI5YzRkOWJmNmFhZmMxYjNmZTQxMDM2YTFmIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3ByaXZhdGUtb3BlcmF0aW9uLWhvc3QuZC5tdHMiOiAiMjQ4YTNiNjBmNTI1YWZiMTAyYzdhYWFmMjMwYzZkMTBmZGU2NzkzZGNiYjcxYzk0ZTFmOWI5ZGI5ZWU1Nzg5NyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9wcml2YXRlLW9wZXJhdGlvbi1ob3N0Lm1qcyI6ICI4ZGUwZGIwZDVjYzJlMGU1ZmQwZmRhZjA1ODNjNGJiMWQ4OWZiYWViMzE3MGJlMzNhYTczMjcyMDU5MWUyMDM0IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3B1YmxpYy1yZXF1ZXN0LmQubXRzIjogImM5MmE2ZmFhMjc2NGViN2Q0MDY3MTk3MWFiYzUzMWNmNzJiOTJmMWMxMmQ3NGYzMGJlM2Y0ZjU0YzYzMjcyMmIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvcHVibGljLXJlcXVlc3QubWpzIjogIjdkMjNjYmU5ZWU1NzQyZjkzMDVmZjRjOTdjNzYyNTRlYTFjYmE1NWRkNjQ1OTQ4NjRhNTUzNmIyYmVhMWRlNmIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvcHVibGljLXdlYi10cmFuc3BvcnQuZC5tdHMiOiAiOWQzODY4OTVlODAwYmY1ZmM0MjEzNWQ5ZTBkZDE1MmU1NTk2Yzg2OTM4OTU0ZTQ3YzY5NDUwOTEyMmVlOGYzNSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9wdWJsaWMtd2ViLXRyYW5zcG9ydC5tanMiOiAiYmEzMmRkNGNjOTdiN2U2ZGU5MjkwYzEwNDcyNDJjZjc5MzQ4NGUwM2U1ODE3YjViMzAxNzU5YTU1YmYyZTljNyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9yZWN1cnJpbmctam9iLmQubXRzIjogImE2MzMzY2RlMjE3NTk2YzRiOTU3Y2ZhNjIwNTJjMTA5OTExZjhmMzBiN2MzODNhODkyMTgwYWE5ZDhmNjY4YTQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvcmVjdXJyaW5nLWpvYi5tanMiOiAiMzU1Nzc1NjdlYjJlYWQ4ZmZjNzUxYzAzNzk1ZDUzNWQzMDJkZDYyMzE4MmVjMjIwMjQ0MjI5MWVmZmJhMjkxYiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9yZXBvcnQtYWRtaXNzaW9uLmQubXRzIjogIjM5N2Y4Yzg2MWU4NTIxNTU4N2M0YmM4OGU2OTY5MDhlYzBkNGY1MGNhNjkxN2NkMmU3NGY2ZGY5MTYzMTAwYzUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvcmVwb3J0LWFkbWlzc2lvbi5tanMiOiAiNjA3NTI2MzU2NjFhNjBmYjFmYzE4ZjQ0NjU2Y2ZmM2EzMDUyYjY0ODhkNGNlOWJlOTRlMjc3OTY2ZTZkMTBhNyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9yZXF1ZXN0LWNvbnRpbnVhdGlvbi5kLm10cyI6ICJhMmQ1ODdhMzQ3NjZhM2QzZmQyNzgzODI2MWVjOWQwYTI1ODI1MmZiZDgxZTRjNmQxMTZiYzRkYmIyYWZhNDVmIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3JlcXVlc3QtY29udGludWF0aW9uLm1qcyI6ICJhNmZmMjc0ZDRmNzgwZjk2MTc4OWJlOWJmNGU4N2IwN2RiMGVlOTMzNWUwYWNmZjg2YmZmMTNmMGMxNWI0ZWQ4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3JlcXVlc3QtaW5zcGVjdGlvbi5kLm10cyI6ICJkY2Y3MzM1YzM0ZTk0MzdmZDYzYzQ5MmIwYWYwNDU4YmIzNDYxMDRkNWFmMDdmMzI0MjFlODE4MWI2ZWY5MGY5IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3JlcXVlc3QtaW5zcGVjdGlvbi5tanMiOiAiOGEzMDA2YzgwYmUyYmE4ZGYwMzU3NTkyOTgxYWI2ZmQ2YTkxNzIwNjdmZjNjMTZkMzAwYTBiNzZhYWZjOGM1OSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9yZXF1ZXN0LWxlZGdlci5kLm10cyI6ICI2YmM2Nzg2ZGRlZTBlNWI0MTA5NTkwNjFhN2JmNDQ2NGY3YTRlY2E1ZThjODg3NzMxNjkzYjM5ZjE1NDc4Njk3IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3JlcXVlc3QtbGVkZ2VyLm1qcyI6ICIwNzExOGU2ZTIxYWU3MDc0YzdmMDFhY2E4MDBkNTZlOWFhMDQ2NGE1MWM3Yzc1NjJkNjQwY2IxNjg2NGMwZjQxIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3JlcXVlc3Qtb3BlcmF0aW9ucy5kLm10cyI6ICJkZjk2YjRkYTBmN2Y5MmY2ZDJlNmQ3MTA0NTEzMjViMjFiNjAzN2FiNzAxZGZjOWZhNGU2OThmNjM1NTlhZGJkIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3JlcXVlc3Qtb3BlcmF0aW9ucy5tanMiOiAiNWYxNTdiOTJlNjMwZjFmMDcyMGUzYzkyMGRhZDU1Njk2MzY4MDU4ZmExZTRkNjU3NDE3OGJjYjkyNzE5MmM5ZiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9yZXF1ZXN0LXdvcmsuZC5tdHMiOiAiMTQxMzc0MWI2N2UyMGUxMWVjOGUyNjc1NWUwNTQ4NTdhYjJkMGVmZWE5MmE5YTY1ZjgzOTUxNmFjYmYxYTFiOCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9yZXF1ZXN0LXdvcmsubWpzIjogIjQ1ZTg0OWIzYmI0YmQxYzUwY2QwZTEyOTY1ODhmMmRlNjU2MmM5YWIwY2JjZDk5ZjNhYjk4OTU0MGY1ZmQ3M2IiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvc2cyLWRlbmlhbC1hdWRpdC1yZWFkZXIubWpzIjogIjkyNjI1YWY3ZGI4YWRhMjVlODIyNmY0ZjMxZGI1ODQ1YmNhMmE5MzE1MWIwMjMyMzI1Zjc2ZDY4ZmFlODgxNzAiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvc3VwcGxpZXItbG9jYXRpb24uZC5tdHMiOiAiNjI3YTgwOWM3Y2NiMDEwNGNhMzdjYjZmOTNiOTU5Y2IwOWE0NThhZDI5NTAzZjY1MThkNWJhZjI5OTgwODRiNCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9zdXBwbGllci1sb2NhdGlvbi5tanMiOiAiNDFmY2Q1NGQwM2JiZjQyZTdkNDQ4ZjM0YWI2M2I2YzA1NGUwMmIxODI2NmJlNWQwYzBlNGNhZmMwNzExNDYxYiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy91c2VyLXByb2ZpbGUuZC5tdHMiOiAiZWNlN2FhYTA0ZDkxMDBmZDQzNzkwMzg5OTU0NTRlM2EyYjQ2ZGE5ZDIxYjdkZWY5OGFjMmJiNTgxN2I2Yjk0YSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy91c2VyLXByb2ZpbGUubWpzIjogIjk5MzM4ODdjYmZhYmFhNWM3MDllMDBkMDEzMjc0ZWIwYWQzNDRlNTYxOTI0NTZkNWU5YzYyMmM0NjEyMDIzNDciLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvdm9jYXRpdmUtZGljdGlvbmFyeS5tanMiOiAiZTc2N2FhYWFjYjAyMGI5NTliYjE2MjIxYzFjNzBlN2U3OGJiYjM0YzFlYmY3OTNlOTZhNGI0Y2QxZTAxYWQ0NyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvYWNjZXNzLXN0b3JlLnRlc3QubWpzIjogIjg3ZGZhYWVjNjZiYjI3MmIyMTRmYzNiMTg5ZmE4NzRhM2JmZWM3YjRmOTU5MmFkYjZlMzYxOTdiMzYzODFiNGUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2FwaS1wYXRoLXRyYW5zcG9ydC50ZXN0Lm1qcyI6ICJmY2Q0YjYyMzhkZjMzZjZkNDE3MzA2NDZmNWVlOWYxNjc4YzdiMDhhNDE2ZTg2MzhhZGVjNjM1NjU4NGY1OThiIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9hc3Npc3RhbnQtbmF0aXZlLXBvc3RncmVzLnRlc3QubWpzIjogImQxNTZjMGVhNGZjMDA3ZGM3MmVmYTRhOTE1ZDJjYWExOGE3ODMyODA2M2FhMGUyYjA4MDgzMTRjYTVjMzJlZmYiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2Fzc2lzdGFudC1vcGVyYXRpb24taG9zdC50ZXN0Lm1qcyI6ICIwZjVjMWQ5YmFjNzM5Mzc5YjQxZjc4MzdiYmNkYzYxYzUwOTYyZDdmNWZhNjM2MDM1OWUyZjZiNmU5MzIxZmY4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9hc3Npc3RhbnQtdXNhZ2UudGVzdC5tanMiOiAiOWJjOTViMWJkNmZkZDJhY2I4ZGU0YTY2MGY1Zjk1YTE0OTUyMGNjOWFiODFiZjFkMGFiNGZlYjJjNzQ3YTJkNiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvY2FsZW5kYXItY3VycmVudC1lMS50ZXN0Lm1qcyI6ICIxNzVlNGRkM2JkNWFmY2Y2OTc4MmQ3OTNkODliYTk5NmEyNWI2OTI4YzIwZmNhZTZhYzE4MzY2NjNlMjI5NjA5IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9jbGVyay1jb25maWd1cmF0aW9uLnRlc3QubWpzIjogIjZlZGRmNjFhN2RhMzA5NTAzMjkyMmFiMTk5OGM1NWZhOWY1YmMwNzFiOTgxOTlhMjJhMTMwNTQ0NjE5ZmQyYzgiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2NvbW11bmljYXRpb24tbGFuZ3VhZ2UuaW50ZWdyYXRpb24udGVzdC5tanMiOiAiMmM2MmYxMTFiNTY2ZjI3Yjk3NWMxNGNhMDMzMGM4MGY4Zjk1Mjc0ZWFlNmFjNDY5ZjAzMmQ3MThlOTYzMzk4NiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvY3VycmVudC1lMS1hdXRob3JpdHkudGVzdC5tanMiOiAiMzc5MTE0ZDIwZmYzN2IyOTgyODA1NzUwZTk3MTJkNjc5Zjc4NjBhYzFhODhlNTEzNDBmMmVjYWVlYTZmNjViZCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvY3VycmVudC1odW1hbi1yZWFkLnRlc3QubWpzIjogIjhkZDlkNDFhNDNjZmRjNTJkM2IzM2IxMWIwZWNjZGQ1Y2ZiMWQwMDJjOTdjMDJjNTAzZmNmMWZjODQzMDQ2ZTQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2N1cnJlbnQtd29yay1hdWRpdC1pbmRleC50ZXN0Lm1qcyI6ICI2NThiZDUxNWRhZDllZWM1Y2Y0YTNiNGRhNzMwYjNiNWI1MDE2YzE4ZWMxNzIyYTc5ZDBlOWIwOGJjOWZjNjk0IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9kYXRhYmFzZS1sZWFzZS50ZXN0Lm1qcyI6ICIzMGZkODQ0MWY3MDQwYmMzZDUxM2FjZTRkNWRmMzZjYTEwZDU5ZDIzZGZhNDAyZmQwY2VmZmNkYjU0Y2JhZmE4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9kZWxlZ2F0ZWQtYWNjb3VudC1yZWNoZWNrLnRlc3QubWpzIjogIjkwNTk3MGVkMTY5YWNmYWFmMDI4MWMwODVmZDNhNGU1MmY3OTEyMTdiNWQ3OGY5NDRkYTg1N2ZmYWVmMmYyMmQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2RlbGVnYXRlZC1qb2IudGVzdC5tanMiOiAiZjMxOTYxY2I4ZTAxOGIyN2ZhZjFiNTg2NTE3MGE0NGYxN2I4MzdiNjM5Njg3ODQyMDA2OGYyZjI4ZWI3NzY1YyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvZGVsZWdhdGVkLXByaXZhdGUtcGhhc2VzLnRlc3QubWpzIjogImE0NDgyZDBlYjQ2M2RiMGM0MzMzYjUwM2I0MGFlMzMyYWRhMmM5MGIyOTc0YjEzM2Q5OTU1ODAwZjJjYjk4ZjMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2RldmVsb3BtZW50LWNvbnRleHQudGVzdC5tanMiOiAiZjRlYzZhMGQwYmI0MTgzYjQ1NjhhMzMxYjdkODc2MGExYzcyNGRmNDBkMzM1ZjNlMThkZWUzZTc2YzkyZmIyZiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvZGlhZ25vc3RpYy1waGFzZS50ZXN0Lm1qcyI6ICJkNGQ0NDZkYTVjYjk4YTIwOGEwNWZmYWFmZjJkZjRiNGM4MDViN2FhMjAyZDQwZGJlYjNjYmRlNGNhYzE5YzFlIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9lY3Itc2VydmljZS1jb250aW51aXR5LnRlc3QubWpzIjogIjE3NDA4YjNhMzgyNTRjZGNmN2RmNmE0YTY3MTA2OGZkYmQ5MjMwMWFmMTU0NTA1MWMxNzA1ZDBiYzY5NTQ2MzkiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2VtYmVkZGVkLWNvbW1hbmQtY2hhbm5lbC50ZXN0Lm1qcyI6ICIyZGY1YzE0ZmVkOGRlY2U4MGZiZTA4YmRiNjcxNjE1Y2RlYTRhNjc5OTU5N2ZlMmJjODU0MDQ2MmY3MzBjN2E5IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9lbWJlZGRlZC1yZWFkLWNoYW5uZWwudGVzdC5tanMiOiAiOWU2ZmNkYThjNDg0NDY5NzQ4ODg2NjkxMGQyZWIwNjM2YzgxN2FjM2JhMzkzM2UxZTE5ZjQwOGNlYzA2OTA1MCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvZXh0ZXJuYWwtY2FsbC50ZXN0Lm1qcyI6ICIzMTA3ZjU5YmRmMTUxOTg0NDg4OTRmMGYyMGY0Yjg2ZmRkNTM0MDI4YjkxZDFjZTk0YTIzNjk2YjM0NjY1NGExIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9maXJzdC1wYXJ0eS1zb3VyY2UtYWNjZXNzLnRlc3QubWpzIjogIjI3MjkwMjZhODBiNTU0NzhkMjI2MjdiMzUxZDMyNTllMmE4ZDJjMmM5MWRhYWVhNjJkZTY4NDNkOWM5ZGY4YWMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2ZpeHR1cmVzL2NhbGVuZGFyLWN1cnJlbnQtZTEtcG9zdGdyZXMubWpzIjogIjBlMmU0ZDQzMGY4MmI1M2RjMmEyOWZkNWNhYjlhNzk3ZGU4OWZiMmYzM2U2MjY5MDYwZWQ5NTliZDk0ODVkNjQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2ZpeHR1cmVzL2N1cnJlbnQtZTEtYXV0aG9yaXR5LXBvc3RncmVzLm1qcyI6ICI5MDY2ZTEzMzRlOTRjYmY3OGM1ZDEzZGY5MTU5YzdmYjEyMmU0ZTI1ZTEwZTIzMzhhYmZmODBiYzQ4YjhiODRhIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9maXh0dXJlcy9maXJzdC1wYXJ0eS1zb3VyY2UtcG9zdGdyZXMubWpzIjogIjY5NDJlMjA3OGM1OTI4MGI5OTdmMjcxODMwMjM0ZTA2ZWJmNTZjMzMwNzdmMmQ3NjQ1MzU4NDM3NzRlZWI3ZDYiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2ZpeHR1cmVzL2lkZW50aXR5LXByb2ZpbGUtcG9zdGdyZXMubWpzIjogIjM2YTY2ZmQ1YTQ2NDFlMmQ5ZGExZGY4Mzg5MmM0MjRjMDE4N2I3NjE3ZDA0Yjk0M2JmMTdiOWFhNDczY2FhMTUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2ZpeHR1cmVzL3N1cHBsaWVyLWxvY2F0aW9uLXBvc3RncmVzLm1qcyI6ICI3ZjdlZjIxOWM0NWQ0MmQxOTFmOTBiY2ExMjNlZGQzYmQzNTVkMzgyYzg1NjU5ZmFjYjBlMjY4ZmU5ZTgzMzZmIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9pZGVudGl0eS1lbWFpbC5pbnRlZ3JhdGlvbi50ZXN0Lm1qcyI6ICJlZjU2NWViYjNjZGIxMmNhMDUyMjI4OTBlMDQyYWNiNTZiMGI3YjIzOWM3ZGI2MWM2ZTU1MDRiOTQ2NGYyMTY4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9pZGVudGl0eS1wZWVyLXJlYWQudGVzdC5tanMiOiAiZWI2NDQxNDdjODRiNDhkNDc2MDM1YTllZGJhN2E4YjNmMzM4OWZmYmMzNWRmYmM0NTdmODNiNzc2NTIzY2IyYSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvaWRlbnRpdHktcHJvZmlsZS5pbnRlZ3JhdGlvbi50ZXN0Lm1qcyI6ICI3NTNiNTIzOTM4ZWRjMjI3YmY2YjUyOTg2NDk0YzhjMzU2ODY3YmFkOWIxOGY1M2M3MTI3OWE0YTAxMWE1ZDRmIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9pZGVudGl0eS1wcm92aWRlci50ZXN0Lm1qcyI6ICIyY2RlZTU2Y2FjMmY3MWJiYTUwZTc2MTc2NDUyYTViYmQ0ZWRmOTI5MDcwNDAwOWZmYjYxMDhkNzhmYTJkZGU4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9pZGVudGl0eS1wcm92aXNpb25pbmcudGVzdC5tanMiOiAiMzliNzRiNWRlN2E0YzNiMTcwNTg3MWNhZTE3MTJjYzJmNmEwNDhhMzIwZjNjYzYxMDA1ZDA1OWFjYzY2OWNlMiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvaWRlbnRpdHktcmVuZXdhbC50ZXN0Lm1qcyI6ICI5YzNjNjFiZGJiZjViZjkwYjVlNDRkNjkzZDNjMzViMTkxYjc4MWRkMmM2ODA0YzkwYzc2NmNkNzc0YzY4ZWQ4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9tYXJrZXQtc3ltYm9sLXRyYW5zcG9ydC50ZXN0Lm1qcyI6ICI3OWRhNmQxZGVlYmFjMDlkZDQ2M2RhODI1YjMwZDZlYjViYjBkNDdhOTMyMzdlMjA2YThhMTBlOWNlZWRkYTU3IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9tb2R1bGUtc2NvcGUudGVzdC5tanMiOiAiNjA0MWJkOTkyNjk0MGNlNmQzZTU0ZTY1Y2JhMDFjMjM0MTAzNWFjNjRjY2RkMjYxM2YwMDM5NWY4NzVmZTQ5NCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvbmF0aXZlLWV4dGVybmFsLXRyYW5zcG9ydC50ZXN0Lm1qcyI6ICJhODhjNTNiNjdkZTBiMjgyODI2YjNhNTM3NGQ0YzYzZWEzNDdhNWNiMDA1ODczNzE3Y2E1ZWVkNWMwYWExZWI3IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9uYXRpdmUtZXh0ZXJuYWwtdHlwZXMudGVzdC5tanMiOiAiMTRjZTNmMTY0ZGUwNzQ3ODRkMjI0NmFkOWEwNDVhMDg0MDQ5MzA0OTQ1ZjFmZjA1MTdmN2E1Y2UxMzkzNDgyYyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3Qvb3BlcmF0aW9uLWNvbnRleHQudGVzdC5tanMiOiAiZjAwMTY5NTA0MTY3YzFiMjA4Y2QwYjUxZjJmMmQ3OTI3ZmNmZmVkMzNhNzA0ODBjZDM5ODBkMjFjNDRmM2U4MCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3Qvb3JnYW5pc2F0aW9uLWxvY2F0aW9uLWdyYW50cy50ZXN0Lm1qcyI6ICIwNDFmYWQ4NmJlY2NlY2FjZWFhNTg0MTY0NjhmZWJmMzNiOTViNzlhZDNkZWQ1ZGJjZTdmZWYyYmQ5MGRjOGRmIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9vcmdhbmlzYXRpb24tb25ib2FyZGluZy1wb3N0Z3Jlcy50ZXN0Lm1qcyI6ICIzMTQ2MWNjZWY2ZmRjM2Y0ZGI1MzI0MWEwMmUwZTFhZDljYjhlZDYxMWFjMjcxNzFiNjAwY2RkNGZmNzYyYmQ3IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9vcmdhbmlzYXRpb24tcHJvZmlsZS50ZXN0Lm1qcyI6ICJjZmE2YzkzZDkyN2ZmZDc4NTUzYjk5N2ZiOTFhY2Y5ODFiZjEzMGM3ZjQ4Y2FiNGM1ZjlkOWM2NjRhMmRiNTYxIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9wZWVyLW9wZXJhdGlvbi50ZXN0Lm1qcyI6ICIyNTBlY2I0NTExMGRkYjYxMzMzNzBiYjg4NzMxZjA5N2NlZDdiMmM2MWY2ZGFmMjlhMjNkZTFiZjY5NmU2NGViIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9wbGF0Zm9ybS1pbmdlc3Rpb24udGVzdC5tanMiOiAiYzY5ZjJkMTNkM2I4YWE0N2Y1ZDdhMDYxNTEyMDI4MWQ5NGNhZmYyN2Q1ZDIzZTY1NTBlYWIxNDU2ZTg2MGM3ZiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvcHJpdmF0ZS1vcGVyYXRpb24taG9zdC50ZXN0Lm1qcyI6ICJmOGIwMWY3ODc0MzBlODE3MTAzYjJmNzE4OTc5MzAwNDFlMzBmMzU5NzYwNzA1ZTFkZjY3ZTRiYjZmNmMzY2I4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9wdWJsaWMtcmVxdWVzdC50ZXN0Lm1qcyI6ICIxZDlhNDRhN2QzNzlhMzEwOTk0NTE5ZjA5ZWNjMzg2OWU1NTE0ZTc1M2IzOGI1NTFmMmEzN2YyZmEzYTExZWViIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9wdWJsaWMtd2ViLXNvdXJjZS5pbnRlZ3JhdGlvbi50ZXN0Lm1qcyI6ICIxN2EwYWEwZjZlNjI0ZmIxMjgwZTBiNjVlZjYzODQ4MTE2OGM1MWI3OWI4Zjc3Mzg4OGMyN2QxNjY0M2FmNjk3IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9wdWJsaWMtd2ViLXRyYW5zcG9ydC50ZXN0Lm1qcyI6ICI0OGE1YzI0NWQ4Mjc2N2Y2ODJiMjU2NmI4OTYzNGViYmFkMDJlNWMzZjIzODNiOWNmZDk5OTA0OTMyMmM3MGM5IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9yZWN1cnJpbmctY3VycmVudC1lMS50ZXN0Lm1qcyI6ICI5YzYxMDhjMDg1NWZjNTZmYmM4ODAxZjExZTQ1NDAyNDFjNDcyYzNhY2YxMzQ3NzYwZDE4MGFjYzQyZGU4OWZlIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9yZWN1cnJpbmctam9iLnRlc3QubWpzIjogIjUxYTM4Y2Q0YzdhODdlYzdkZTJjNjFjY2E5ZDczYTUxZjJiZmNmY2MxNGU5NjJmOTQ3MWViNzE5MTlhMDFjZjgiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3JlcG9ydC1hZG1pc3Npb24udGVzdC5tanMiOiAiMGU1YzRlNDgwNWFmYWUwYzU2NzE5ZWJkNDUxNTNmMGMwZGNkZmU1MjFmNjVjODNiNDQzZjVkMjE1MDQ4MGM1YSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvcmVxdWVzdC1jb250aW51YXRpb24udGVzdC5tanMiOiAiY2YwOTMyMmRjYTE2MjkwMzMwMjhkZDE2M2Y3ODAxZjc0MWZlYzM3ZWFiYjQxODg0ZWQyYzIxNjE3ZWFlYWFjNSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvcmVxdWVzdC1pbnNwZWN0aW9uLnRlc3QubWpzIjogImY5NmNiZjEzNzlkN2MxY2NmZDM4YWNkYTIzMTM2ZjFhMWRhZDViN2IzNWYwOGIzM2EyOWFiMGQ1ODJmOTdhMDQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3JlcXVlc3Qtb3BlcmF0aW9ucy50ZXN0Lm1qcyI6ICI2YzUzNGJlYTExOGFlNDg0NjA3ZDMwMDJmNzI5ZjFjZjk0MDlmMTk5OWY2NDdjOTBhNWIzODQwOTA1ODI0MWRmIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9yZXF1ZXN0LXJlc2VydmF0aW9uLnRlc3QubWpzIjogIjg1Nzk1ZDEzYzkzOTM0MTk5MDYyZTA3NmIwZGUyODgzNWUyOTRjYTA4NTg3MTMxODY4YWVlMzdjM2UzMGM0ZWQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3JlcXVlc3Qtd29yay50ZXN0Lm1qcyI6ICJhMjNjNWVjMDkyMjkzMDcwZTI3OGNkODkyYWIyYTM3MjFhMDRlYTdlOTFmMTk5ZjAxMmUyM2RjZjg1ZmUxZjFkIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9zZXJ2aWNlLXJlYWQudGVzdC5tanMiOiAiOTc1YzhkZjQ1YjNhNDg2MzFmZjJkN2E1ZTQxOGVmZmE2MmU2OGI5MjgzMGI4ZmE0Nzc1NGZiYWJiN2Q2NWUyOCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3Qvc2cyLWRlbmlhbC1hdWRpdC1yZWFkZXItcG9zdGdyZXMudGVzdC5tanMiOiAiMjU2NTAzN2ZmYjlhYzhjMDhjMmNiZTUzMzVhZmNjYjAwNDgwMjFmZTkwNjgzMWI4N2Y0YjViNTc1NDkyMmYwZiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3Qvc2cyLWRlbmlhbC1hdWRpdC1yZWFkZXIudGVzdC5tanMiOiAiMWFiOTdjODY0MDAzZDc1MGNhZDAwZDVmMWVjZTA3NzdiMTk3ZGU3ZDkxM2UyODk5NWNlMDA0NGJlZjgxZTE1NyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3Qvc3VwcGxpZXItZGVsZWdhdGlvbi50ZXN0Lm1qcyI6ICJiNWQ5ZmY3N2U0YWJkZjVhZjMzNmQ4YTZlZDQzNzZjNzE0OWI5NWE4YjQyMDAyM2VmMGRjNDJlOTZiOTFjNDA0IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9zdXBwbGllci1leHBvcnQudGVzdC5tanMiOiAiZWE4M2I4MGFmYTA3Y2YwZjkzZjliNjE3ZmNiNWI0NzU0ZmUxZmJiNDNkYWQzMzYzZWU0NDI2NGMyNzE5YTQ5MiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3Qvc3VwcGxpZXItbG9jYXRpb24tYWRtaXNzaW9uLmludGVncmF0aW9uLnRlc3QubWpzIjogIjRlMDBiMDMxMzkyMDQyNWZhZjYzNGQ3ZDdlNzE5MGYwZTNhYzYzMmZkNTU2N2RmZDZlMzhhODc4MTBkMmE0NmUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3N1cHBsaWVyLWxvY2F0aW9uLnRlc3QubWpzIjogIjgwYjcwNWU3ZGNiNjU3N2ZhNmFjMTY2MTc1MDdjYTcyYjc3ZGFiZjkzMzM5YzBhYTJhODc1MmU3YzQxNDAyMTMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3R5cGVzL2FwaS1wYXRoLm10cyI6ICI5MDY4MTJjZTA5MmFlODBjYTE0MGM0NDE2NWNlMTJiMmY4MGZlNDM1NTU4ZDU0OGZhMWMzODg5ZGM1ODM1Nzk3IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC90eXBlcy9kZWxlZ2F0ZWQtcHJpdmF0ZS1waGFzZXMubXRzIjogIjg3NjRlMWUwZDRhMGIyMWZlMDE2MjM3NDZmMmUyMGU3MGFmOWVhZDAwN2NkMzI0N2RlMGI5NWU2N2ZkZTI4YTMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3R5cGVzL2lkZW50aXR5LXByb2ZpbGUubXRzIjogIjFlYzI0MmJiNTVkMjNmMjQ2YjZmMmIzMWUxMGI5OTBiZjdiYzc4ZDM4MzQwNjYwMjYzOGY3YTYxZWI3MWExMTUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3R5cGVzL25hdGl2ZS1leHRlcm5hbC5tdHMiOiAiMmNiMDdhMzI5NWI2ZjBmMzM1YWY4MWVlNjhhOTg0YjVhN2NmZGRmYmJhY2I4NzZlZjNkZjE0M2Y1MDg2YzFkNCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvdHlwZXMvcmVxdWVzdC1pbnNwZWN0aW9uLm10cyI6ICJlZTUxNDA1MWNiNjgxMTlhMWNkYmJmNWVlMTgwMzRhZTFlNjE0M2EwYTU4MTBlNzllZDYzZjg2MWNkYjU4MTdlIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC90eXBlcy9yZXF1ZXN0LW9wZXJhdGlvbnMubXRzIjogImU0YTU3OGZhMzM2ZWM1MzA1NWVhYjAyODJkMzkxYTA5ZDMzZGQ4MjUzYmNmY2UyYmU4Mjg0NTVkNjczYTliMGQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3R5cGVzL3JlcXVlc3Qtd29yay5tdHMiOiAiZDc3MDdiMDZkNDYzMmM4NjYyMDJlNWUxYzkyMGYwZjdkZTg2ZWUxZGFkZmQ0ZjU1MDBmOTJlZmNmOTE4ZTMwNSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvdHlwZXMvc3VwcGxpZXItZGVsZWdhdGlvbi5tdHMiOiAiZWY3ZmNmMTU0MWIwN2I0NzY1Y2RlZTc1ZmUxMDY4YWI5MGJmNmQwY2ZmODM1ZWM3ZmI4ZmZmOGMxMmZhZWEwZSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvdHlwZXMvc3VwcGxpZXItbG9jYXRpb24ubXRzIjogImRhNmYzYWIyMjc2N2Y2MDY4Mzc2MTc0NDNiZGYwMzdmMTQyNjkzZTM1ZjMxMDNlNGZlODUwMDE0NzBjMzBjMmYiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3R5cGVzL3RzY29uZmlnLmpzb24iOiAiNjE3NDhlNGNlMGRhYjIxZjNlMjU4ZjlhOTYxOTBmMWYyYzg5ZjM1YzE4N2E0OWUzOTJhNWViZjNhZTFhNjc1ZCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvdW5tZXRlcmVkLXJlcXVlc3RzLmludGVncmF0aW9uLnRlc3QubWpzIjogIjA2YTU4YTViOTZiMzRjMGJmMmFjNWZhYTI2N2YxNDczYzI1MzY5MmUzNzY4ZGU4MmU2OWJhZDhkMzBhOWI4MjYiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3VubWV0ZXJlZC1yZXF1ZXN0cy50ZXN0Lm1qcyI6ICJkZTRhMDViZDkzODRiMThlZGZkNzdjZmFkY2ZlODg2NjA5ZWQ2MDczZTVlYmE3NjJmMzY0ZjQyYjE0YWI2YjJiIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC91bm1ldGVyZWQtc291cmNlLnRlc3QubWpzIjogImIxZmRlZTEzNTYyNzlkODUyODU2NzkyOWY2YTM3OThkZmM1MWRkMmM0NWRjOThlMWFiNzk3ZTU2ODM5NzFlNzEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3VzZXItcHJvZmlsZS50ZXN0Lm1qcyI6ICI5NTQzYjkwMDliZTU5NGE0ZWJkYjRmZjliYjc2YzU5MmM4MGNmMGExZjRjMDYwZGUwMDMwMTkzZDdmODFhNGE4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC92b2NhdGl2ZS1kaWN0aW9uYXJ5LnRlc3QubWpzIjogIjhiZjAxYjRmNWMxMzhjOTIzMjcxMDFiOGM3OTQzZTVlZTgyZTcxY2M5Y2U5OTE3YjdhN2ZmMGZkNjNhY2M0NmYiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLXNvdXJjZS1odWItY29udHJhY3RzL1JFQURNRS5tZCI6ICIxOTJmOWM1YmQxMWFhYjcwMWJjNGJhYTAzYjU2OTY4YzRkMjcwZmQyNjNlMmRmZTBmM2MyNWRiYzFlYmExNjM0IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1zb3VyY2UtaHViLWNvbnRyYWN0cy9jYWxlbmRhci1zdG9yYWdlLWFjY2VwdGFuY2UtdjEuanNvbiI6ICJiZDU3YzliYzc2NzQ5ZWYxMTZlNWI5YmM3MDNlM2E5MjMxNWE3OTc2N2U3NTRhYmZmZTQ2MjliMTJjYWZiZGFiIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1zb3VyY2UtaHViLWNvbnRyYWN0cy9jbGllbnQuZC5tdHMiOiAiYmZlZWIzZjAzYmM3ZDVmNmQ3M2M1ZDlkZDA3OGVjMjdhOGVlNDYyYjFmMjViM2FlY2E3Y2EyMGQxZGRmOTIzNSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tc291cmNlLWh1Yi1jb250cmFjdHMvY2xpZW50Lm1qcyI6ICI3ZTRhMmE5YWMyMjQ1MTU4ZGM4ZDliZGFjNjZkOGM3ZTUzNjdmM2RjMWZlZWMxNzE4YTFkYzIyYzI1ODZiNWFlIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1zb3VyY2UtaHViLWNvbnRyYWN0cy9jb21tb2RpdGllcy12MS5kLm10cyI6ICI0ZWU1MGFhMjk2ZjE5Y2YyODM5M2U2ZmQwNDA0MWIzZjMxNTgzYzVkN2E0MGI2YTY1MzAzM2JhNjBjODdkOTZhIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1zb3VyY2UtaHViLWNvbnRyYWN0cy9jb21tb2RpdGllcy12MS5tanMiOiAiZTFiNDZmNTEwYjYzOTUxZmNhNzAwOWY5MjJjMTUwYmY3YzA4YzczNjM2MjE3MmJlNGIzNjAzOGFhMmQ3NTZlYyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tc291cmNlLWh1Yi1jb250cmFjdHMvaW5kZXguZC50cyI6ICI0N2U2MTViNzA0MDU1ZTUwYTRmMWViMDZkNWJkNWY1YmExZGI5OWI1Y2Q5NzNjY2NmZjI5ZDBlMDM3NjRhMjI0IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1zb3VyY2UtaHViLWNvbnRyYWN0cy9pbmRleC5tanMiOiAiOGIzY2ZkNTgzZjBkM2Y0ZmE2MjAxYWZhMzIxOTc0ODAxODNkYTliNGVkYjAxODZmMmY3ZjZiODZhYTI2OWMyMSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tc291cmNlLWh1Yi1jb250cmFjdHMvcGFja2FnZS5qc29uIjogImFlZGMxMTk4OTA4ZGQ2ZDQ5Njg2OTA1NzJlZDZmYzk3M2ViZTM3YTE5ZjQxYmYxNDJkOGUyMTExZTA1ZmYwNGMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLXNvdXJjZS1odWItY29udHJhY3RzL3NlbWFudGljLWNvbnRpbnVvdXMtYWNjZXB0YW5jZS12MS5qc29uIjogImY2MzM2NGM5OTdkYWNkYjc3OWRhODYxNjg1YTkzZmFhMjdkN2I4YmNhODRhNzVjNmQyNzdjOWMxODhjY2VhNzYiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLXNvdXJjZS1odWItY29udHJhY3RzL3NvdXJjZS1hY2Nlc3MtY29udGludWl0eS1hY2NlcHRhbmNlLXYxLmpzb24iOiAiYzk5MzIzYzY2OTBkNDg4OTkyYzQ0NWVmZjRlMWMyNmZlNDhkODFlZGUyNjdiNmY1ZjJhZDRkZjIwODc2ODU0MCIsCiAgICAic2NyaXB0cy9nb3Zlcm5hbmNlL3BsYXRmb3JtLXNvdXJjZS1odWItZm91bmRhdGlvbi50ZXN0Lm1qcyI6ICIxODllM2VlMTRhMmU5YzNmZTUyZDUzZmQzNDA0ZThmY2ExZTFjYTgyZjEyMGFiNmFjMjQ5MDliOWNlZjA5YWNiIgogIH0sCiAgInNka0RpZ2VzdHMiOiB7CiAgICAicmVwb3J0QWRtaXNzaW9uU2NoZW1hRGlnZXN0IjogIjI5NmNhN2VhMzlmNmJhZWFhOWVhNWRlNDg0NmE5NDZlNTgwNGEwYmM1ZmY1M2QwY2E1MmNjYWEwOGViOWU5OGUiLAogICAgInJlcG9ydEFkbWlzc2lvblNvdXJjZURpZ2VzdCI6ICJmMjRlM2Y3MWVmNzZmZGIxZTg5MzVkMGRkYzkzNWVhOTZjMTQ2ZDkzYjdlY2JjOWQ2YTRhNGUyZDc4NzlmNzk0IiwKICAgICJvcGVyYXRpb25Tb3VyY2VEaWdlc3QiOiAiMTcyMmYxNjA0ZGY0MmFlYzA4NGRmMGZmNzYxMDI0MGEyNWU2ODdjYWZmZDU4NTQ3ZGJlZDMyMGEyMDA2NzZlZCIsCiAgICAiaWRlbnRpdHlTb3VyY2VEaWdlc3QiOiAiNjYyZjZjOTUxMzhhMGY4Y2Q4ZjgzNWM1NjkwODRkNjY5ZmJlODVlMzRhNzYyNjc2NTg0Mjk3ZWNkNWYwMzYwNiIsCiAgICAiYWNjZXNzU2NoZW1hRGlnZXN0IjogIjM1NjQ2MzQ5MmMzMzA0Y2ExMWZhNTMzZjZlOTlmMWQ0MTYyOGEzYWI4MzA0ODgxNDJjNjAzMGZiOWE5MjBmZjIiLAogICAgImFjY2Vzc1N0b3JlU291cmNlRGlnZXN0IjogIjcxZTQyZjVlMTk0ZjhiMjUxYzg2YTcwYzIyYmZiZDdjYjk0MGNmNjZiODI3OTE1OWIwODc4MWYwNDJlYzlmNDciLAogICAgIm1vZHVsZUF1ZGl0U2NoZW1hRGlnZXN0IjogImFmMjk2MDc0YjhiNGRhYjJmOTUyZTFkMmUwNTUzZTE3ZDY1NjdmNDgwMTUyODcwZDE1MWRjMzZjOTMwMmU2YWMiLAogICAgInNlcnZpY2VSZWFkU2NoZW1hRGlnZXN0IjogImY3NzU3ZGM1ODA1YjM3NTk5NTk1MDVmYTg1MjcxNWU3MGQyMDdlOTRiZjVkODU4MjdkYjNkNTJiMGE1ZDBkNDkiLAogICAgInByaXZhdGVPcGVyYXRpb25Ib3N0U291cmNlRGlnZXN0IjogIjYzZDJlMjcyMWYyYTdiYzIyMjNlOTBmMzkxOTJlNDkzM2Y2NTdhODlmOTFiZTAzYzg0ZGI3ZGI5OTU4ZjdhMDgiLAogICAgIm1vZHVsZVNjaGVtYURpZ2VzdCI6ICJjNGVhMTg4M2FmMzEwOTM0YjFlODNkZmNmOTM2YmExNWRmYzMyYTNmNGJlMjA2Yzc1MmVmZTJkNjlhNTViOWVkIiwKICAgICJtb2R1bGVTY29wZVNvdXJjZURpZ2VzdCI6ICIxYTM3YTljNWNjYjE5NTE1YmFmMzQzYTEyMmIzYzlhOWUyNDZjMTg5OTViNDIxODU0YzRhMGVmN2I0MjExYmY4IiwKICAgICJjbGVya0NvbmZpZ3VyYXRpb25Tb3VyY2VEaWdlc3QiOiAiYjNiZGFkODY1YTE2Y2JmNjc3ZGIxZGQ3NDUwZjU5NDg3MGFiY2EzMGY4YTI1MmJkNGQzNjFkMjM4NzQxNzI0NiIsCiAgICAiZXh0ZXJuYWxSZXF1ZXN0U2NoZW1hRGlnZXN0IjogIjgyNDRhM2EwMmQ0ZWY1ODIxODIyYTY2ODQwMjMxNDhjNDFiYzljYWFjMzU1YzlmMTIwMDIxNWUxYTMzOWRmNzkiLAogICAgInJlcXVlc3RMZWRnZXJTb3VyY2VEaWdlc3QiOiAiZDI0YTFjOThlZmUyZjA0YTJkOWNkNjMzNWY3NWJkNmEzN2VkYTRiZmUwZWNhMGViYWU3MTJhNjM4ZTllNDNkNSIsCiAgICAicmVxdWVzdFF1b3RhU2NoZW1hRGlnZXN0IjogIjg4YzUwMTRkYjAyN2M0MDU2OGZjYzczN2FjYmNmMjc3NjZiYjVkYjFjNDM0YzMyY2U2YzIzNmFmODU5ZDkwZWYiLAogICAgInJlcXVlc3RSZXNlcnZhdGlvblNjaGVtYURpZ2VzdCI6ICIwYWY1ZWVkMjQxYWQxZGIwOGJmZWQ4OWM5NWM0N2VmMjFhN2RiZWVkMGVlNTRiY2NjY2U1MjE2NGRkY2M0MTI3IiwKICAgICJkZWxlZ2F0ZWRKb2JTY2hlbWFEaWdlc3QiOiAiNmExMjEzMmVmYWIzOTZlNmU2NDdlMTVkMWE5NzExZDBhMWJhY2FhYWI0NDgyNjM5MTc4YWNkMDI1OGQ1MThjYiIsCiAgICAiZGVsZWdhdGVkSm9iU291cmNlRGlnZXN0IjogIjJhMmJjNjYyNjBiYzMzYjFiY2FmZTgwYzlhMWUxZjU5NGMwMjA2YjllZmUzNjIwODI3NjBiMWYyNGQ4ZTdmNGEiLAogICAgInN1cHBsaWVyRGVsZWdhdGlvblNjaGVtYURpZ2VzdCI6ICJjZDEyZjliODgzOTdkYTg4MjQxNDk5NTQ4YjhhNTk3N2QwYWNhODMwYWQ4M2M1M2ExYmNmMTQ2MjY1NTAzNTU1IiwKICAgICJwbGF0Zm9ybUluZ2VzdGlvblNjaGVtYURpZ2VzdCI6ICIxNGQ0NmVjMjgwZTYyNGQ3OTkzMDgzM2IwMjJhNDY4NjY4NjQ1NTdjZWNiZjJlM2I1NWIxYTExNDNmYjlkNjZiIiwKICAgICJwbGF0Zm9ybUluZ2VzdGlvblNvdXJjZURpZ2VzdCI6ICJmMmIzZTI3MmIwMGI3ZmUyZGM1MWMzNDU4MjY4NTVlMmZkMTQyNmJjNDlhODRmZjExZmQyODMxNzg1NGRkOWJjIiwKICAgICJ1bm1ldGVyZWRTb3VyY2VTY2hlbWFEaWdlc3QiOiAiOWZlNTZjNTRjMjJmZTU0YWE0ODY5OTY2Y2YwMGU3MzQ3ZThjMGQwNDBiMWQzZDgxMTBmYzc5NTJhNzhkNWUxMyIsCiAgICAiYXBpUGF0aFRyYW5zcG9ydFNjaGVtYURpZ2VzdCI6ICJiZDM1MzY3ZjIyZWNjYjM0ZGM2YzhmNjJiM2E4MmJmYzg5NDc0NzExNDJmYzVkYWFiNDVhMzJkNjdjMDc3MDdjIiwKICAgICJleHRlcm5hbENhbGxTY2hlbWFEaWdlc3QiOiAiNjlkYjRlYzM3ODc5MzdiMjQ5MjJmN2FjZmMyNjdlNWFhZTQwMGRkYzQ0ZTA3OTllZmYwOWZhN2U2ZDg3ZTIwNiIsCiAgICAiZXh0ZXJuYWxDYWxsU291cmNlRGlnZXN0IjogIjhhNmRlN2JmNTgxNzBlOTdhMDFkYzY1NmYwZWY4MjI3MDFhNWZmNGRhZTM0M2JmYTllNWQzZTdhMzhlODI1YTgiLAogICAgIm1hcmtldFN5bWJvbFRyYW5zcG9ydFNjaGVtYURpZ2VzdCI6ICJmZWUwZjg3MzhmN2NjYjg0ODFjZTI4OTRiNmU1YTg0NzkyMjU2ZDUyMzBlZjBlZjE1ODVmYzM0YWM4NTFkNTA0IiwKICAgICJuYXRpdmVFeHRlcm5hbFRyYW5zcG9ydFNjaGVtYURpZ2VzdCI6ICI2ZmFmZjVmMjU4YjcxY2YyNTI1ZDcwNWM4ZmNmMzhjOGFlZjkzMzFjNGU4ZjBiZGQ2ZjFhZjc0ZTZjZjc2YmRlIiwKICAgICJwdWJsaWNXZWJUcmFuc3BvcnRTY2hlbWFEaWdlc3QiOiAiZjMzNGUwZWZlOTlhYWM3NDJlY2FkNTNlOWNmYTRkMDE5OWRiZDIzMzNhNTY3OTJjNThjMzg3NjIxYjViMTc0ZCIsCiAgICAiZGVsZWdhdGVkUHJpdmF0ZVBoYXNlc1NjaGVtYURpZ2VzdCI6ICIxM2Y0YmIzNzRjYmZiMzE2MDQ4MjMwODMyNjFiYmM4ZjUxNDJlODhiZTc0NDNiNzA0Yzc5MmEyMzJkZWZiNmUzIiwKICAgICJyZXF1ZXN0Q29udGludWF0aW9uU2NoZW1hRGlnZXN0IjogImQxMmIyZTQwNGNkNmE5MTc0Zjk1NGMyMzM5ODI2MzMwNzY1MDFmN2VhNDkzZmFjZDBjYWJmMzRjNzA5NjA0YzEiLAogICAgInJlcXVlc3RDb250aW51YXRpb25Tb3VyY2VEaWdlc3QiOiAiZDQ5NjczZWNlYzNhODVkYWQ0NzhiNGU4ZDNlMzhhYTMwMjQxY2YwNGI2MWI2YTdkZmJiOTllN2FmMzNjM2M1MyIsCiAgICAicmVxdWVzdEluc3BlY3Rpb25TY2hlbWFEaWdlc3QiOiAiMDBkYjRlYmFlNjY2ZjZjZDk0NDc1Yjc4OWZlY2ZiYjc3NWMwZWJiMmQ2NmY4N2U1OTVkNjc0YjgyN2NkZjEzZCIsCiAgICAicmVxdWVzdEluc3BlY3Rpb25Tb3VyY2VEaWdlc3QiOiAiNzcyZjFmNWE1OGU4ZTU0NGQyNzVjNGI4YmIwYWIwOTc3NDMxN2E2NjczYzFmNmJkODU2M2Y5NmZjNmExOTgxMSIsCiAgICAicmVxdWVzdFdvcmtTY2hlbWFEaWdlc3QiOiAiMTlmYjFkOTA0NWJjY2RiMzI5OTMxN2I0YzViN2RmNDFlMzYxZTk3MWM4M2FiNjgzYTU1YjU2ZDZmYmM4ZTVmZSIsCiAgICAicmVxdWVzdFdvcmtTb3VyY2VEaWdlc3QiOiAiMWI5YTU2YWE4NTU0OGZhMDAyNTM2NmJmNzI1Y2NhZDVjNGVmMjc4ZjQzNzUzZGVlOTcxNGVhOTcxOTdiZWU4NiIsCiAgICAiYWRkaXRpb25hbFJlcXVlc3RTY2hlbWFEaWdlc3QiOiAiYTBiZDIxYTI2OGU0MWY4YTQxYmVmYWQ3NzdmNzcxN2ZiMzAxNGZiODUxZmY0MmNkYjI5MDAwNGY5M2E5OGY5NCIsCiAgICAicmVxdWVzdE9wZXJhdGlvbnNTb3VyY2VEaWdlc3QiOiAiNjVlMWQ0NjI2OWRmNTdjY2Q3ZjNmMTYzN2U5YWM2YTczMTcxZWNiZGFkMDJiMzU2NzdkMjM0NjlkNzNlNzIzNyIsCiAgICAicHVibGljSWRlbnRpdHlSZXF1ZXN0U291cmNlRGlnZXN0IjogImE0ZjJjNDFkZjQ4NzcwNDUyMmU1YWMyZTczZTgwZTY2Mjk1NzEzZGQ2YTg0YmQ0Zjk4NGVkZDVjMDdjZGQzOTQiLAogICAgInN1cHBsaWVyTG9jYXRpb25BZG1pc3Npb25TY2hlbWFEaWdlc3QiOiAiOTBhYzFkMjgxMDNmNjg5ZWRjOGQxMTk3OTIxMGNlODNjZDYyMThlOWYzNTQ5ZjM3MTUwZmQzMDdkMTY1ZTljYyIsCiAgICAic3VwcGxpZXJMb2NhdGlvblNjaGVtYURpZ2VzdCI6ICIzNGVjNjMzZGJmMzhkZmZmZDZiMzk1NGFlNzliMGVmNmY3NzFkNzVhZDhmMDQ0Mzg4MmJlNzFjYTc4YjA4NGU1IiwKICAgICJwcm9maWxlU2NoZW1hRGlnZXN0IjogImE0M2UxNDZjZWUxYWQ1ZTViOTU3NTE3ODFmNjkxNjk1YjY2ZTA2MWI4ZWIwNzY0MjIwZWJmMjVjNDRmNTJhZjMiLAogICAgInJlbmV3YWxTY2hlbWFEaWdlc3QiOiAiZWE4YTIzYTRkOWRiOTI1ODdiMWJlMWFiZGU2N2JmYTU0Y2YwNjFiNzljZTYzZWFlMDllOTZkYjNkYTIwZWU3NiIsCiAgICAiZGlhZ25vc3RpY1BoYXNlU291cmNlRGlnZXN0IjogIjUyODE2OTE4MDg3YjliZDQzN2M4Yzc2MTliZTY0MzE0NmY1YWY5NTI3ZWE2OTIyNjNiNGYyYWEwNDcxYzc1NTYiLAogICAgImN1cnJlbnRIdW1hblJlYWRTb3VyY2VEaWdlc3QiOiAiN2I3MmFlNDUyZTI0ODk4MWJkMjMwY2E5NTU5MDlhY2QzODBhYjA3ZGIwZDQxMTg0MDBkYWJiZjk1YTAzY2JlZCIsCiAgICAicGVlck9wZXJhdGlvblNvdXJjZURpZ2VzdCI6ICJhZGYzNDhjZjQ0MjRmMzZkMGMyYjk2YWNjYTU2YTQwODdlMmJiMDJhNDEwNzcwODc4OGU1NTljMWZjZjVkNmE3IiwKICAgICJtb2RlbEV4ZWN1dGlvblNjaGVtYURpZ2VzdCI6ICIxZDRiNmFmNzkwMGI0NGYzZDZhMzExYmRjZWY4NTI4MGQxYjVjOTY4Y2E2NzEyOGUwZTY0MWU5YWRiOGQyNTNjIgogIH0sCiAgIm9wdGlvbmFsUGFja2FnZURpZ2VzdHMiOiB7CiAgICAiY3VycmVudEZyZXNoUmVwb3J0U291cmNlRGlnZXN0IjogImQxZGMwZjQ3ZTM0MzE2N2U4NGE2ZTI3Yzk5ZDA3NTA1MTA3MjQ0OTA5NzJmYmZiZDkzZTQzOTRlOWQ3MDIzNDgiLAogICAgInJlYWRvbmx5TWlzc1JlcG9ydFNvdXJjZURpZ2VzdCI6ICJhNzJkZTI5OGEwNzhmNWE0MWQ0NjYwZmM5OGM3ZGViZTAwYmIwNDI1MmM2ZjAzNmZhZTY3ZGI5YTZiOTQwODY4IiwKICAgICJyb290QXRvbWljQ2xhaW1Tb3VyY2VEaWdlc3QiOiAiYjNkNmYyMTEwZjQxY2E5M2NhYzZhOTQ5YjExM2E4NTgyYjY0MDc2ODhkODFkZjE5MzVjZDg5OTA0MjRiMzkzYSIKICB9LAogICJwcmVzZXJ2ZWRSZWNlaXB0cyI6IHsKICAgICJhcHBzL3NnLXJ1bnRpbWUvb3BlcmF0aW9uLWludGVncmF0aW9uLmpzb24iOiAiYTZiZjUwOTkzYzk4YTcxYWVjY2QzNDlkZDkwNGJhYWZiNTNiM2NkNjUzMzI0ZDk3YmFiM2ZjNWUzNGFjNTA5ZiIsCiAgICAiYXBwcy9zcm0vb3BlcmF0aW9uLWludGVncmF0aW9uLmpzb24iOiAiMTMwM2FjODJjMDU3MGNhNDkyOWY2NGUxNjIwZTJlYzdhNmJmZDM4MDk2MDdmNTdlYjMzZGE2MjFjOGVjZDA2ZCIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL29wZXJhdGlvbi1pbnRlZ3JhdGlvbi5qc29uIjogImE4YjQzZjRmNjIxMzgwNjg0MzE2MGQ0MzczYmI2MmJmZDkzNTdiYTAzY2ZiYzE2ODY1ZmIyYmNlMjY2Zjg4ZjEiLAogICAgImFwcHMvc2ctcnVudGltZS9hc3Npc3RhbnQtY29udGV4dC1pbnRlZ3JhdGlvbi5qc29uIjogImQ5MzJmMjI3OTc3Nzg5NjQzMDg2YjZhOWViMTc5NTk4YTZmNDgwNzE5NjRiMmQyNmJhODJkMjVmY2ViN2IyZWMiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9hc3Npc3RhbnQtY29udGV4dC1pbnRlZ3JhdGlvbi5qc29uIjogIjQwNTczNzllMDJjN2I2OThmM2YyNDM0OGM0MGI4NDI3NWQ5MmMzYTg5MmI1NWU5NmIxYzZkMjMxNzUyOThkZmMiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9zYXZlZC1zZWFyY2hlcy1pbnRlZ3JhdGlvbi5qc29uIjogImZjZmVhM2FlNzM2Y2ZkMzQ0NmRhYzdjNzBjMzRmNmY1OWE3MjNhNDhiZGFlMTEyMzQ3MDZkNzZmMDE2NTJhNmMiLAogICAgImFwcHMvc2ctcnVudGltZS9wcm9jdXJlbWVudC1pbnNpZ2h0cy1pbnRlZ3JhdGlvbi5qc29uIjogIjZkY2EwNmQ4YjA3MzFlNTg1OTI1MTAwYjA1NzhkNDFhNjE3MTFmMzM1OTQwMzUwZDFlYTMyYzI5NmEzZDcxNzciLAogICAgImFwcHMvc2ctcnVudGltZS9hc3Npc3RhbnQtZWNyLWludGVncmF0aW9uLmpzb24iOiAiNTgxNGUyZTVjYmRmMWEzMmQyMmNmZjNhYTU1ZGU4MDZlYzM0YzlkZWJkZWNjMjFmZjA2YzRmOWY4ODdhODJiYyIsCiAgICAiYXBwcy9zZy1ydW50aW1lL2Fzc2lzdGFudC1tYXJrZG93bi1pbnRlZ3JhdGlvbi5qc29uIjogIjI3ZmYwNmFmZjhiYzQ0NTkyZjAwNzM3MzI3NDg4MzRiNzc1OTE4MmZhNDMwN2Q5MDFjN2Q2MzMwNDM4MWEzOGIiLAogICAgImFwcHMvc2ctcnVudGltZS9yZWdpc3RyYXRpb24tc3RhZ2UtaS1pbnRlZ3JhdGlvbi5qc29uIjogIjRhN2E1NzJlNjdlMTJlZDczYzUyMzUwMmNlZjRjYjQzMjAwOWU3MzU3MzdkZjg1MTQxOWQ4MDg5ODY1M2Y0MTQiLAogICAgImFwcHMvc2ctcnVudGltZS9hc3Npc3RhbnQtc2VuZC1hcnJvdy1pbnRlZ3JhdGlvbi5qc29uIjogIjYyYzZhZjY4MTdhMDIyYzMxNzg4ZDgwMWNjMGVhYzI5M2EyNGIzZjI1ZDllNTI5ZDMyYjFiZmY0OTA4ZmEyMzAiCiAgfSwKICAiY2hhbmdlZFBhdGhzIjogWwogICAgImFwcHMvYXJjaGl0ZWN0dXJlLWxhYi9lY3Itc3RhZ2UwMy1zZGstY29tcGF0aWJpbGl0eS5tanMiLAogICAgImFwcHMvYXJjaGl0ZWN0dXJlLWxhYi90ZXN0L3BheWxvYWQtY2FwdHVyZS1wdWJsaWNhdGlvbi50ZXN0Lm1qcyIsCiAgICAiYXBwcy9hcmNoaXRlY3R1cmUtbGFiL3Rlc3QvcHJpdmF0ZS1yZWN1cnJpbmctc291cmNlLnRlc3QubWpzIiwKICAgICJhcHBzL2FyY2hpdGVjdHVyZS1sYWIvdGVzdC9zZGstY29tcGF0aWJpbGl0eS50ZXN0Lm1qcyIsCiAgICAiYXBwcy9kYXNoYm9hcmQtcHJldmlldy9wYWNrYWdlLWxvY2suanNvbiIsCiAgICAiYXBwcy9lY29ub21pYy1jYWxlbmRhci1ydW50aW1lL3BhY2thZ2UtbG9jay5qc29uIiwKICAgICJhcHBzL2lkZW50aXR5LXJ1bnRpbWUvcGFja2FnZS1sb2NrLmpzb24iLAogICAgImFwcHMvaWRlbnRpdHktcnVudGltZS9zcmMvaHR0cC1oYW5kbGVyLnRzIiwKICAgICJhcHBzL2lkZW50aXR5LXJ1bnRpbWUvc3JjL21haWxndW4tZGVsaXZlcnkudHMiLAogICAgImFwcHMvaWRlbnRpdHktcnVudGltZS9zcmMvbWFpbi50cyIsCiAgICAiYXBwcy9pZGVudGl0eS1ydW50aW1lL3NyYy9ub2RlLXNlcnZlci50cyIsCiAgICAiYXBwcy9pZGVudGl0eS1ydW50aW1lL3NyYy9yZXBvcnQtZW1haWwudHMiLAogICAgImFwcHMvaWRlbnRpdHktcnVudGltZS90ZXN0L3JlcG9ydC1lbWFpbC50ZXN0Lm1qcyIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3BhY2thZ2UtbG9jay5qc29uIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvcGFja2FnZS5qc29uIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc2NyaXB0cy9taWdyYXRlLXJlY3VycmluZy5tanMiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS9zcWwvMDA0LXJlY3VycmluZy1zdWJzY3JpcHRpb25zLnNxbCIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NxbC8wMDUtcmVwb3J0LWRlbGl2ZXJ5LnNxbCIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NyYy9ob3N0Lm1qcyIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NyYy9yZWN1cnJpbmcubWpzIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc3JjL3J1bm5lci5tanMiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS9zcmMvcnVudGltZS5tanMiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS9zcmMvc3RvcmUubWpzIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc3JjL3N1YnNjcmlwdGlvbi1hcGkubWpzIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc3JjL3N1YnNjcmlwdGlvbi1zdG9yZS5tanMiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS9zcmMvc3Vic2NyaXB0aW9ucy5tanMiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS90ZXN0cy9yZWN1cnJpbmctc3Vic2NyaXB0aW9ucy50ZXN0Lm1qcyIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3Rlc3RzL3JlcG9ydC1kZWxpdmVyeS50ZXN0Lm1qcyIsCiAgICAiYXBwcy9tYXBzLXJ1bnRpbWUvcGFja2FnZS1sb2NrLmpzb24iLAogICAgImFwcHMvbWFwcy1ydW50aW1lL3Rlc3QvZW1iZWQudGVzdC5tanMiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9kb2NzL3ByaXZhdGUtcmVjdXJyaW5nLWRldmVsb3BtZW50LnBsLm1kIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvbWlncmF0aW9ucy8wMDQtcmVjdXJyaW5nLW1vbml0b3Jpbmcuc3FsIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvcGFja2FnZS1sb2NrLmpzb24iLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9wYWNrYWdlLmpzb24iLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9zY3JpcHRzL21pZ3JhdGUubWpzIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvc3JjL2NvbmZpZy5tanMiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9zcmMvbWFpbi5tanMiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9zcmMvcmVjdXJyaW5nLm1qcyIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3NyYy9yZXBvc2l0b3J5Lm1qcyIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3NyYy9zZXJ2ZXIubWpzIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvc3JjL3NvdXJjZS1odWItY2xpZW50Lm1qcyIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3NyYy93b3JrZXIubWpzIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvdGVzdC9hc3Npc3RhbnQtY29udGV4dC50ZXN0Lm1qcyIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3Rlc3QvcmVjdXJyaW5nLW1vbml0b3JpbmcudGVzdC5tanMiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS90ZXN0L3J1bnRpbWUudGVzdC5tanMiLAogICAgImFwcHMvcGFja2FnZS1saW1pdHMvcGFja2FnZS1sb2NrLmpzb24iLAogICAgImFwcHMvcGFja2FnZS1saW1pdHMvc2NyaXB0cy9jaS1wcm9vZi5tanMiLAogICAgImFwcHMvcGxhdGZvcm0tc291cmNlLWh1Yi9wYWNrYWdlLWxvY2suanNvbiIsCiAgICAiYXBwcy9wbGF0Zm9ybS1zb3VyY2UtaHViL3NjcmlwdHMvY2ktcm91dGluZy5tanMiLAogICAgImFwcHMvcGxhdGZvcm0tc291cmNlLWh1Yi90ZXN0L2NpLXJvdXRpbmcudGVzdC5tanMiLAogICAgImFwcHMvc2ctcnVudGltZS9jb21wb25lbnRzL2FwcHNoZWxsL2FwcHNoZWxsLWRhc2hib2FyZC50c3giLAogICAgImFwcHMvc2ctcnVudGltZS9jb21wb25lbnRzL2FwcHNoZWxsL2Fzc2lzdGFudC1jb252ZXJzYXRpb24tdHJhbnNwb3J0LnRzIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvY29tcG9uZW50cy9hcHBzaGVsbC9hc3Npc3RhbnQtc2NyZWVuLWNvbnRleHQudHMiLAogICAgImFwcHMvc2ctcnVudGltZS9jb21wb25lbnRzL3Byb2N1cmVtZW50LWluc2lnaHRzL3JlcG9ydHMudHN4IiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvY29tcG9uZW50cy9wcm9jdXJlbWVudC1pbnNpZ2h0cy93b3Jrc3BhY2UudHN4IiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvbGliL2Fzc2lzdGFudC9jb250ZXh0LXNlbGVjdGlvbi50cyIsCiAgICAiYXBwcy9zZy1ydW50aW1lL2xpYi9hc3Npc3RhbnQvY29udmVyc2F0aW9uLnRzIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvbGliL2Fzc2lzdGFudC9zb3VyY2VzLnRzIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvcGFja2FnZS1sb2NrLmpzb24iLAogICAgImFwcHMvc2ctcnVudGltZS9wYWNrYWdlLmpzb24iLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9hc3Npc3RhbnQtZWNyLWludGVncml0eS5tanMiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9hc3Npc3RhbnQtZWNyLXByZWNpc2lvbi1pbnRlZ3JpdHkubWpzIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvdGVzdHMvZGlhZ25vc3RpYy10ZWxlbWV0cnktYWRvcHRpb24udGVzdC5tanMiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9uYXRpdmUtc3FsLXJvdW5kdHJpcHMudGVzdC5tanMiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9vcGVyYXRpb24tY29udGV4dC50ZXN0Lm1qcyIsCiAgICAiYXBwcy9zZy1ydW50aW1lL3Rlc3RzL3BjaS1zbWFydC1pbnRlZ3JpdHkudGVzdC5tanMiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9wcml2YXRlLWhvc3QuaW50ZWdyYXRpb24udGVzdC5tanMiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9wcm9jdXJlbWVudC1pbnNpZ2h0cy1jb250ZXh0LnRlc3QudHMiLAogICAgImFwcHMvc3JtL2FwcC9sb2dpbi9wb3JyLWFjY291bnQudHN4IiwKICAgICJhcHBzL3NybS9kZXBsb3ltZW50L3Jvb3QtYXRvbWljLWNsYWltLXRhcmdldHMuanNvbiIsCiAgICAiYXBwcy9zcm0vcGFja2FnZS1sb2NrLmpzb24iLAogICAgImFwcHMvc3JtL3NjcmlwdHMvZGlhZ25vc3RpYy10ZWxlbWV0cnktYWRvcHRpb24udGVzdC5tanMiLAogICAgImFwcHMvc3JtL3NjcmlwdHMvbmF0aXZlLWV4ZWN1dGlvbi1hZG9wdGlvbi50ZXN0Lm1qcyIsCiAgICAiYXBwcy9zcm0vc2NyaXB0cy9vcGVyYXRpb24tY29udGV4dC50ZXN0Lm1qcyIsCiAgICAiYXBwcy9zcm0vc2NyaXB0cy9wcml2YXRlLWhvc3QuaW50ZWdyYXRpb24udGVzdC5tanMiLAogICAgImFwcHMvc3JtL3NjcmlwdHMvcmVxdWVzdC1xdW90YS1hZG9wdGlvbi50ZXN0Lm1qcyIsCiAgICAiYXBwcy9zcm0vc2NyaXB0cy9zdXBwbGllci1sb2NhdGlvbi1hZG1pc3Npb24uaW50ZWdyYXRpb24udGVzdC5tanMiLAogICAgImFwcHMvc3JtL3NjcmlwdHMveHJheS1wZXJmb3JtYW5jZS1hZG9wdGlvbi50ZXN0Lm1qcyIsCiAgICAiYXBwcy9zcm0vc3JjL3NlcnZlci9yb290LWF0b21pYy1jbGFpbS1hZG9wdGlvbi50ZXN0LnRzIiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1jb250cmFjdHMvcGFja2FnZS5qc29uIiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1jb250cmFjdHMvc3JjL2luZGV4LmQubXRzIiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1jb250cmFjdHMvc3JjL2luZGV4Lm1qcyIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtY29udHJhY3RzL3Rlc3QvcHJvY3VyZW1lbnQtaW5zaWdodHMudGVzdC5tanMiLAogICAgInBhY2thZ2VzL2Fzc2lzdGFudC1jb250ZXh0LWdhdGV3YXkvcGFja2FnZS5qc29uIiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1nYXRld2F5L3NyYy9pbmRleC5kLm10cyIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtZ2F0ZXdheS9zcmMvaW5kZXgubWpzIiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1nYXRld2F5L3NyYy9tdWx0aS1zb3VyY2UubWpzIiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1nYXRld2F5L3Rlc3QvcHJvY3VyZW1lbnQtaW5zaWdodHMudGVzdC5tanMiLAogICAgInBhY2thZ2VzL21hcHMtZW1iZWQvcGFja2FnZS5qc29uIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvaW5kZXguZC5tdHMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9pbmRleC5tanMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9pbnN0YWxsLXJlY3VycmluZy5tanMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9taWdyYXRpb25zLzAxMi1yZWN1cnJpbmctYXV0aG9yaXR5LnNxbCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L21pZ3JhdGlvbnMvMDEzLXJlY3VycmluZy1yZWNlaXZlci5zcWwiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9taWdyYXRpb25zLzAxNC1yZWN1cnJpbmctZGVsaXZlcnkuc3FsIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvcGFja2FnZS1sb2NrLmpzb24iLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9wYWNrYWdlLmpzb24iLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9yZWN1cnJpbmcuZC5tdHMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9yZWN1cnJpbmcubWpzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1mcmVzaC1yZXBvcnQvcGFja2FnZS5qc29uIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1mcmVzaC1yZXBvcnQvdGVzdC9jdXJyZW50LWZyZXNoLXJlcG9ydC50ZXN0Lm1qcyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3BhY2thZ2UtbG9jay5qc29uIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcGFja2FnZS5qc29uIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcGF5bG9hZC1jYXB0dXJlL3BhY2thZ2UuanNvbiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3BheWxvYWQtY2FwdHVyZS90ZXN0L3B1YmxpYy1wYWNrYWdlLnRlc3QubWpzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcmVhZG9ubHktbWlzcy1yZXBvcnQvcGFja2FnZS5qc29uIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcmVhZG9ubHktbWlzcy1yZXBvcnQvdGVzdC9yZWFkb25seS1taXNzLXJlcG9ydC50ZXN0Lm1qcyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Jvb3QtYXRvbWljLWNsYWltL3BhY2thZ2UuanNvbiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Jvb3QtYXRvbWljLWNsYWltL3Rlc3Qvcm9vdC1hdG9taWMtY2xhaW0udGVzdC5tanMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvb3BlcmF0aW9uLWNvbnRleHQuZC5tdHMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvb3BlcmF0aW9uLWNvbnRleHQubWpzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3JlY3VycmluZy1qb2IuZC5tdHMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvcmVjdXJyaW5nLWpvYi5tanMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3ByaXZhdGUtb3BlcmF0aW9uLWhvc3QudGVzdC5tanMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3JlY3VycmluZy1jdXJyZW50LWUxLnRlc3QubWpzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9yZWN1cnJpbmctam9iLnRlc3QubWpzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1zb3VyY2UtaHViLWNvbnRyYWN0cy9wYWNrYWdlLmpzb24iLAogICAgInNjcmlwdHMvZ292ZXJuYW5jZS9wbGF0Zm9ybS1zb3VyY2UtaHViLWZvdW5kYXRpb24udGVzdC5tanMiCiAgXSwKICAiYWRkZWRQYXRocyI6IFsKICAgICJhcHBzL2FyY2hpdGVjdHVyZS1sYWIvcHJpdmF0ZS1yZWN1cnJpbmctc291cmNlLWFkb3B0aW9uLmpzb24iLAogICAgImFwcHMvYXJjaGl0ZWN0dXJlLWxhYi9wcml2YXRlLXJlY3VycmluZy1zb3VyY2UuanNvbiIsCiAgICAiYXBwcy9hcmNoaXRlY3R1cmUtbGFiL3ByaXZhdGUtcmVjdXJyaW5nLXNvdXJjZS5tanMiLAogICAgImFwcHMvYXJjaGl0ZWN0dXJlLWxhYi90ZXN0L3ByaXZhdGUtcmVjdXJyaW5nLXNvdXJjZS50ZXN0Lm1qcyIsCiAgICAiYXBwcy9pZGVudGl0eS1ydW50aW1lL3NyYy9yZXBvcnQtZW1haWwudHMiLAogICAgImFwcHMvaWRlbnRpdHktcnVudGltZS90ZXN0L3JlcG9ydC1lbWFpbC50ZXN0Lm1qcyIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NjcmlwdHMvbWlncmF0ZS1yZWN1cnJpbmcubWpzIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc3FsLzAwNC1yZWN1cnJpbmctc3Vic2NyaXB0aW9ucy5zcWwiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS9zcWwvMDA1LXJlcG9ydC1kZWxpdmVyeS5zcWwiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS9zcmMvcmVjdXJyaW5nLm1qcyIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3Rlc3RzL3JlY3VycmluZy1zdWJzY3JpcHRpb25zLnRlc3QubWpzIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvdGVzdHMvcmVwb3J0LWRlbGl2ZXJ5LnRlc3QubWpzIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvZG9jcy9wcml2YXRlLXJlY3VycmluZy1kZXZlbG9wbWVudC5wbC5tZCIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL21pZ3JhdGlvbnMvMDA0LXJlY3VycmluZy1tb25pdG9yaW5nLnNxbCIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3NyYy9yZWN1cnJpbmcubWpzIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvc3JjL3dvcmtlci5tanMiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS90ZXN0L3JlY3VycmluZy1tb25pdG9yaW5nLnRlc3QubWpzIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvYXNzaXN0YW50LWVjci1wcmVjaXNpb24taW50ZWdyYXRpb24uanNvbiIsCiAgICAiYXBwcy9zZy1ydW50aW1lL3ByaXZhdGUtcmVjdXJyaW5nLXNvdXJjZS1hZG9wdGlvbi5qc29uIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvdGVzdHMvYXNzaXN0YW50LWVjci1wcmVjaXNpb24taW50ZWdyaXR5Lm1qcyIsCiAgICAiYXBwcy9zZy1ydW50aW1lL3Rlc3RzL3Byb2N1cmVtZW50LWluc2lnaHRzLWNvbnRleHQudGVzdC50cyIsCiAgICAiYXBwcy9zcm0vcHJpdmF0ZS1yZWN1cnJpbmctc291cmNlLWFkb3B0aW9uLmpzb24iLAogICAgInBhY2thZ2VzL2Fzc2lzdGFudC1jb250ZXh0LWNvbnRyYWN0cy90ZXN0L3Byb2N1cmVtZW50LWluc2lnaHRzLnRlc3QubWpzIiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1nYXRld2F5L3Rlc3QvcHJvY3VyZW1lbnQtaW5zaWdodHMudGVzdC5tanMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9pbnN0YWxsLXJlY3VycmluZy5tanMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9taWdyYXRpb25zLzAxMi1yZWN1cnJpbmctYXV0aG9yaXR5LnNxbCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L21pZ3JhdGlvbnMvMDEzLXJlY3VycmluZy1yZWNlaXZlci5zcWwiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9taWdyYXRpb25zLzAxNC1yZWN1cnJpbmctZGVsaXZlcnkuc3FsIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvcmVjdXJyaW5nLmQubXRzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvcmVjdXJyaW5nLm1qcyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9yZWN1cnJpbmctam9iLmQubXRzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3JlY3VycmluZy1qb2IubWpzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9yZWN1cnJpbmctY3VycmVudC1lMS50ZXN0Lm1qcyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvcmVjdXJyaW5nLWpvYi50ZXN0Lm1qcyIKICBdLAogICJyZWN1cnJpbmdBZGRlZFBhdGhzIjogWwogICAgImFwcHMvYXJjaGl0ZWN0dXJlLWxhYi9wcml2YXRlLXJlY3VycmluZy1zb3VyY2UtYWRvcHRpb24uanNvbiIsCiAgICAiYXBwcy9hcmNoaXRlY3R1cmUtbGFiL3ByaXZhdGUtcmVjdXJyaW5nLXNvdXJjZS5qc29uIiwKICAgICJhcHBzL2FyY2hpdGVjdHVyZS1sYWIvcHJpdmF0ZS1yZWN1cnJpbmctc291cmNlLm1qcyIsCiAgICAiYXBwcy9hcmNoaXRlY3R1cmUtbGFiL3Rlc3QvcHJpdmF0ZS1yZWN1cnJpbmctc291cmNlLnRlc3QubWpzIiwKICAgICJhcHBzL2lkZW50aXR5LXJ1bnRpbWUvc3JjL3JlcG9ydC1lbWFpbC50cyIsCiAgICAiYXBwcy9pZGVudGl0eS1ydW50aW1lL3Rlc3QvcmVwb3J0LWVtYWlsLnRlc3QubWpzIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc2NyaXB0cy9taWdyYXRlLXJlY3VycmluZy5tanMiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS9zcWwvMDA0LXJlY3VycmluZy1zdWJzY3JpcHRpb25zLnNxbCIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NxbC8wMDUtcmVwb3J0LWRlbGl2ZXJ5LnNxbCIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NyYy9yZWN1cnJpbmcubWpzIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvdGVzdHMvcmVjdXJyaW5nLXN1YnNjcmlwdGlvbnMudGVzdC5tanMiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS90ZXN0cy9yZXBvcnQtZGVsaXZlcnkudGVzdC5tanMiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9kb2NzL3ByaXZhdGUtcmVjdXJyaW5nLWRldmVsb3BtZW50LnBsLm1kIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvbWlncmF0aW9ucy8wMDQtcmVjdXJyaW5nLW1vbml0b3Jpbmcuc3FsIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvc3JjL3JlY3VycmluZy5tanMiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9zcmMvd29ya2VyLm1qcyIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3Rlc3QvcmVjdXJyaW5nLW1vbml0b3JpbmcudGVzdC5tanMiLAogICAgImFwcHMvc2ctcnVudGltZS9wcml2YXRlLXJlY3VycmluZy1zb3VyY2UtYWRvcHRpb24uanNvbiIsCiAgICAiYXBwcy9zZy1ydW50aW1lL3Rlc3RzL3Byb2N1cmVtZW50LWluc2lnaHRzLWNvbnRleHQudGVzdC50cyIsCiAgICAiYXBwcy9zcm0vcHJpdmF0ZS1yZWN1cnJpbmctc291cmNlLWFkb3B0aW9uLmpzb24iLAogICAgInBhY2thZ2VzL2Fzc2lzdGFudC1jb250ZXh0LWNvbnRyYWN0cy90ZXN0L3Byb2N1cmVtZW50LWluc2lnaHRzLnRlc3QubWpzIiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1nYXRld2F5L3Rlc3QvcHJvY3VyZW1lbnQtaW5zaWdodHMudGVzdC5tanMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9pbnN0YWxsLXJlY3VycmluZy5tanMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9taWdyYXRpb25zLzAxMi1yZWN1cnJpbmctYXV0aG9yaXR5LnNxbCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L21pZ3JhdGlvbnMvMDEzLXJlY3VycmluZy1yZWNlaXZlci5zcWwiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9taWdyYXRpb25zLzAxNC1yZWN1cnJpbmctZGVsaXZlcnkuc3FsIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvcmVjdXJyaW5nLmQubXRzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvcmVjdXJyaW5nLm1qcyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9yZWN1cnJpbmctam9iLmQubXRzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3JlY3VycmluZy1qb2IubWpzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9yZWN1cnJpbmctY3VycmVudC1lMS50ZXN0Lm1qcyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvcmVjdXJyaW5nLWpvYi50ZXN0Lm1qcyIKICBdLAogICJwcmVkZWNlc3NvclByb2plY3Rpb25QYXRocyI6IFsKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1nYXRld2F5L3NyYy9lY29ub21pYy1jYWxlbmRhci5tanMiLAogICAgInBhY2thZ2VzL2Fzc2lzdGFudC1jb250ZXh0LWdhdGV3YXkvdGVzdC9lY29ub21pYy1jYWxlbmRhci50ZXN0Lm1qcyIsCiAgICAiYXBwcy9zZy1ydW50aW1lL3Rlc3RzL2Fzc2lzdGFudC1lY3ItaW50ZWdyaXR5Lm1qcyIsCiAgICAiYXBwcy9zZy1ydW50aW1lL3Rlc3RzL2Fzc2lzdGFudC1lY3ItaW50ZWdyaXR5LnRlc3QubWpzIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvdGVzdHMvYXNzaXN0YW50LWVjci1wcmVjaXNpb24taW50ZWdyaXR5Lm1qcyIsCiAgICAiYXBwcy9zZy1ydW50aW1lL3Rlc3RzL3BjaS1zbWFydC1pbnRlZ3JpdHkudGVzdC5tanMiLAogICAgImFwcHMvc2ctcnVudGltZS9hc3Npc3RhbnQtZWNyLXByZWNpc2lvbi1pbnRlZ3JhdGlvbi5qc29uIgogIF0sCiAgInJ1bnRpbWVBY3RpdmF0ZWQiOiBmYWxzZSwKICAibmV3R3JhbnRzSW5zdGFsbGVkIjogZmFsc2UsCiAgInByb3ZpZGVyQ2FsbHNQZXJmb3JtZWQiOiBmYWxzZSwKICAiZGVwbG95bWVudFBlcmZvcm1lZCI6IGZhbHNlCn0K','base64')
function finalRecurringFixture(){
 const review=PRIVATE_RECURRING_FINAL_REVIEW,files=Object.entries(review.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status}))
 return {files,p:{...pr(),number:review.prNumber,changed_files:files.length,base:{...pr().base,sha:review.baseSha},head:{...pr().head,sha:review.sourceSha,ref:review.branch}}}
}
test('recurring final continuation preserves all previously accepted119 pins and original metadata verbatim',()=>{
 assert.equal(Object.keys(PRIVATE_RECURRING_REVIEW.entries).length,119)
 assert.equal(createHash('sha256').update(JSON.stringify(PRIVATE_RECURRING_REVIEW.entries)).digest('hex'),'0e92b98f27170fb1345301025e4101bdc37d07290a0f2ea83b9c07cc5b8e22bd')
 assert.equal(PRIVATE_RECURRING_PROVENANCE.recordSha256,'9e9dd40ee05fb5c8889868f6c3b5282d74c6b05d68914b8652d16bbd1f0021c8')
 assert.equal(createHash('sha256').update(recurringFixtureBytes).digest('hex'),PRIVATE_RECURRING_PROVENANCE.recordSha256)
 const next=PRIVATE_RECURRING_FINAL_REVIEW.entries
 assert.deepEqual(Object.keys(next).filter(p=>!Object.hasOwn(PRIVATE_RECURRING_REVIEW.entries,p)),[
 'apps/sg-runtime/tests/diagnostic-telemetry-adoption.test.mjs','apps/sg-runtime/tests/native-sql-roundtrips.test.mjs',
 'apps/sg-runtime/tests/pci-smart-integrity.test.mjs','apps/sg-runtime/tests/private-host.integration.test.mjs'])
 assert.equal(createHash('sha256').update(JSON.stringify(next)).digest('hex'),'4764a4c5a77d84f7751626ab77fcba4b204b134e9e71f4fb282ea46275f1eec9')
})
test('final recurring review admits only its exact123 regular owner-routed sources on the same approved PR',()=>{
 const {files,p}=finalRecurringFixture();assertArchitectureFiles(p,files);assert.equal(selectCandidate(context(),p,p.head.sha,{files}),p.head.sha)
 for(const f of files){assertPrivateRecurringReviewEntry(f,'100644 blob '+f.sha+'\t'+f.filename+'\0');rejection(()=>assertPrivateRecurringReviewEntry(f,'120000 blob '+f.sha+'\t'+f.filename+'\0'))}
 for(const edit of [f=>f.pop(),f=>f.push(f[0]),f=>f[0].sha='f'.repeat(40),f=>f[0].status='removed',f=>f[0].previous_filename='other',f=>f[0].filename='apps/sg-runtime/unreviewed.mjs']){
  const f=structuredClone(files);edit(f);rejection(()=>selectCandidate(context(),{...p,changed_files:f.length},p.head.sha,{files:f}))
 }
 for(const patch of [{number:1000},{head:{...p.head,ref:'architecture/borrowed'}},{user:{login:'untrusted'}}])rejection(()=>selectCandidate(context(),{...p,...patch},p.head.sha,{files}))
})
function finalRecurringMetadataFixture(){
 const {options}=recurringMetadataFixture(),record=JSON.parse(finalRecurringBytes),adoptions=structuredClone(options.adoptions)
 for(const a of Object.values(adoptions))a.sourceRecordSha256=PRIVATE_RECURRING_FINAL_PROVENANCE.recordSha256
 return {record,options:{...options,adoptions,digestForPath:p=>record.sourceDigests[p]}}
}
test('final source record authenticates all367 current bytes and the same eleven immutable historical receipts',()=>{
 const {record,options}=finalRecurringMetadataFixture();assert.equal(Object.keys(assertPrivateRecurringRecord(finalRecurringBytes,options).sourceDigests).length,367)
 for(const p of ['apps/sg-runtime/tests/diagnostic-telemetry-adoption.test.mjs','apps/sg-runtime/tests/native-sql-roundtrips.test.mjs','apps/sg-runtime/tests/private-host.integration.test.mjs','apps/sg-runtime/tests/pci-smart-integrity.test.mjs']){
  assert(Object.hasOwn(record.sourceDigests,p));rejection(()=>assertPrivateRecurringRecord(finalRecurringBytes,{...options,digestForPath:q=>q===p?'0'.repeat(64):record.sourceDigests[q]}))
 }
 rejection(()=>assertPrivateRecurringRecord(Buffer.concat([finalRecurringBytes,Buffer.from('\n')]),options))
 const oldAdoptions=recurringMetadataFixture().options.adoptions;rejection(()=>assertPrivateRecurringRecord(finalRecurringBytes,{...options,adoptions:oldAdoptions}))
 const p=Object.keys(options.historicalReceipts)[0];rejection(()=>assertPrivateRecurringRecord(finalRecurringBytes,{...options,historicalReceipts:{...options.historicalReceipts,[p]:Buffer.from('{}')}}))
})
test('final continuation binds the current proof to unchanged legacy Root and never represents runtime activation',()=>{
 const {options}=finalRecurringMetadataFixture(),b=options.currentReceipts['apps/sg-runtime/operation-integration.json'],r=JSON.parse(b)
 assert.deepEqual(privateRecurringProofContract(r,finalRecurringBytes,b),privateRecurringProofContract(r,recurringFixtureBytes,b))
 assert.equal(privateRecurringProofContract(r,finalRecurringBytes,b).implementation,'1.0.0-candidate.16')
 const record=JSON.parse(finalRecurringBytes);for(const flag of ['runtimeActivated','newGrantsInstalled','providerCallsPerformed','deploymentPerformed'])assert.equal(record[flag],false)
 rejection(()=>privateRecurringProofContract(r,finalRecurringBytes,Buffer.concat([b,Buffer.from('\n')])))
})


import {REGISTRATION_SDK_TEST_SOURCE_REVIEW as testSourceRegistrationReview} from './controlled-package-ci.mjs'
test('approved1012 pins exactly59 source entries, preserves55 and refuses mixed earlier successor versions',()=>{
 const r=testSourceRegistrationReview,files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status})),p={...pr(),number:r.prNumber,changed_files:files.length,base:{...pr().base,sha:r.baseSha},head:{...pr().head,sha:r.sourceSha,ref:r.branch}}
 assert.equal(files.length,59)
 assert.equal(createHash('sha256').update(JSON.stringify(r.entries)).digest('hex'),'4e32bcb2ec3deaee75ab495761e60b90a848ab27954b33fdae3f975c1154939c')
 const changed=Object.keys(r.entries).filter(p=>JSON.stringify(r.entries[p])!==JSON.stringify(completeRegistrationReview.entries[p]))
 assert.deepEqual(changed.sort(),['apps/sg-runtime/tests/private-host.integration.test.mjs','packages/platform-contracts/test/organisation-sdk-compatibility.json','packages/platform-contracts/test/organisation-sdk-compatibility.mjs','packages/platform-contracts/test/organisation-sdk-compatibility.test.mjs'])
 assert.equal(Object.keys(r.entries).length-changed.length,55)
 assertArchitectureFiles(p,files);assert.equal(selectCandidate(context(),p,r.sourceSha,{files}),r.sourceSha)
 for(const f of files){
  assertRegistrationSdkReviewEntry(f,'100644 blob '+f.sha+'\t'+f.filename+'\0')
  for(const mode of ['100755','120000','160000'])rejection(()=>assertRegistrationSdkReviewEntry(f,mode+' blob '+f.sha+'\t'+f.filename+'\0'))
 }
 for(const name of changed){
  const mixed=structuredClone(files),i=mixed.findIndex(f=>f.filename===name);mixed[i].sha=completeRegistrationReview.entries[name].sha
  rejection(()=>selectCandidate(context(),p,r.sourceSha,{files:mixed}))
 }
 for(const edit of [a=>a.pop(),a=>a.push(a[0]),a=>a[0].sha='f'.repeat(40),a=>a[0].status='removed',a=>a[0].previous_filename=a[0].filename,a=>a.push({filename:'apps/srm/app/login/unreviewed.tsx',sha:'f'.repeat(40),status:'added'})]){
  const bad=structuredClone(files);edit(bad);rejection(()=>selectCandidate(context(),{...p,changed_files:bad.length},r.sourceSha,{files:bad}))
 }
 for(const edit of [q=>q.number++,q=>q.head.ref='architecture/other',q=>q.head.repo.full_name='attacker/fork',q=>q.user.login='attacker',q=>q.base.ref='staging',q=>q.head.sha=sha]){
  const bad=structuredClone(p);edit(bad);rejection(()=>selectCandidate(context(),bad,r.sourceSha,{files}))
 }
})
test('approved1012 record binds its exact source graph and original receipts without relaxing old record pins',()=>{
 const doc=fs.readFileSync(path.join(authorityRoot,'Canon/evidence/2026-11-11-registration-sdk-test-source-successor-review.md'),'utf8'),start=doc.indexOf('<!-- registration-sdk-test-successor-fixture -->'),match=/\x60\x60\x60json\n([\s\S]*?)\x60\x60\x60/.exec(doc.slice(start))
 assert(start>=0&&match);const bytes=Buffer.from(match[1]),record=JSON.parse(bytes),hash=b=>createHash('sha256').update(b).digest('hex'),digest=hash(bytes)
 assert.equal(digest,'25fea141baf42c154f64a256d40808d548562c010e3f2fd3143657f24b15295c')
 assert.equal(REGISTRATION_SDK_PROVENANCE.recordDigests.length,4)
 assert.equal(REGISTRATION_SDK_PROVENANCE.recordPredecessors[digest],'b2fccbb8b9132a63c2c39507a1ebc838cf6228e1')
 assert.equal(REGISTRATION_SDK_PROVENANCE.recordPredecessors['020b9db676804688ce1758865084d2af02c42af169ede00c265432422e4d993e'],record.previousSourceSha)
 assert.equal(Object.keys(REGISTRATION_SDK_PROVENANCE.recordPredecessors).length,2)
 assert.equal(Object.keys(record.sourceDigests).length,155)
 const files={SG2:'apps/sg-runtime/operation-integration.json',SRM:'apps/srm/operation-integration.json'},historicalReceipts={},receipts={}
 for(const[project,p]of Object.entries(files)){
  historicalReceipts[project]=execFileSync('git',['show',record.previousSourceSha+':'+p],{cwd:authorityRoot})
  receipts[project]={...JSON.parse(historicalReceipts[project]),sdkSourceContinuations:[{schemaVersion:'1.0',acceptanceId:'organisation-bootstrap-v1',taskId:REGISTRATION_SDK_PROVENANCE.bindings[project].taskId,targetEnvironment:'development',previousReceiptSha256:hash(historicalReceipts[project])}]}
 }
 const maps=Object.assign({},record.sourceDigests,record.compatibilityTestSourceDigests,record.preservedSourceDigests,...Object.values(record.consumerSourceDigests)),options={digestForPath:p=>maps[p],receipts,historicalReceipts}
 assert.equal(assertRegistrationSdkRecord(bytes,options).previousSourceSha,record.previousSourceSha)
 for(const name of Object.keys(maps))rejection(()=>assertRegistrationSdkRecord(bytes,{...options,digestForPath:p=>p===name?'0'.repeat(64):maps[p]}))
 rejection(()=>assertRegistrationSdkRecord(Buffer.concat([bytes,Buffer.from('\n')]),options))
 rejection(()=>assertRegistrationSdkRecord(bytes,{...options,historicalReceipts:{...historicalReceipts,SG2:Buffer.from('{}')}}))
 for(const edit of [r=>r.SG2.sdkSourceContinuations[0].previousReceiptSha256='0'.repeat(64),r=>r.SRM.sdkSourceContinuations[0].taskId='wrong-owner',r=>r.SG2.automaticProductDeployment=true]){
  const bad=structuredClone(receipts);edit(bad);rejection(()=>assertRegistrationSdkRecord(bytes,{...options,receipts:bad}))
 }
})

const completeRecurringBytes=Buffer.from('ewogICJzY2hlbWFWZXJzaW9uIjogIjEuMC4wIiwKICAic2NvcGUiOiAiUFJJVkFURV9SRUNVUlJJTkdfU09VUkNFX0FDQ0VQVEFOQ0UiLAogICJwcmV2aW91c1NvdXJjZVNoYSI6ICIxNDFjYzU1OTA2M2M0M2NlZmE5OTFhY2I5MjYwYjMyYWM1YjkyNjE1IiwKICAiYXV0aG9yaXR5TWFpblNoYSI6ICI3MzYzOTZlNjgxOGMzNGJmNTg4ODk2Zjk0MzVhYmMzODk4ODllZDkyIiwKICAidGFza0lkcyI6IHsKICAgICJBUkNISVRFQ1RVUkUiOiAiQVJDSC1QSS1SRUNVUlJJTkctRTEtMjAyNjExMTEiLAogICAgIlNHMiI6ICJTRzItUEktUkVDVVJSSU5HLUUyRS0yMDI2MTExMSIsCiAgICAiU1JNIjogIlNSTS1QSS1SRUNVUlJJTkctU0RLLTIwMjYxMTExIgogIH0sCiAgInBsYXRmb3JtVmVyc2lvbiI6ICIxLjM2LjAiLAogICJsZWdhY3lJbXBsZW1lbnRhdGlvbiI6ICIxLjAuMC1jYW5kaWRhdGUuMTYiLAogICJvcHRpb25hbEltcGxlbWVudGF0aW9uIjogIjEuMC4wLWNhbmRpZGF0ZS4yMiIsCiAgImNpY1ZlcnNpb24iOiAiMS42LjAiLAogICJzb3VyY2VEaWdlc3RzIjogewogICAgImFwcHMvYXJjaGl0ZWN0dXJlLWxhYi9lY3Itc3RhZ2UwMy1zZGstY29tcGF0aWJpbGl0eS5tanMiOiAiZTgxNTUyMjcyNDU0OTgyOWVlZjgzMjI4ZmMzNWY5NjAzNzFjMDJlM2Y5NWI5YzE4ZTNhMzEzZmRjMDk0NjBlYSIsCiAgICAiYXBwcy9hcmNoaXRlY3R1cmUtbGFiL3Rlc3QvcGF5bG9hZC1jYXB0dXJlLXB1YmxpY2F0aW9uLnRlc3QubWpzIjogIjlmMDBhOTYxMzRiYmYzMzk3Mzg3OTNmNzk1OTdiOTYyZjdjMzYwMWZjMmY1ZTBiM2UwYjM0ZDZhOGFmOWRjMDEiLAogICAgImFwcHMvYXJjaGl0ZWN0dXJlLWxhYi90ZXN0L3ByaXZhdGUtcmVjdXJyaW5nLXNvdXJjZS50ZXN0Lm1qcyI6ICJhNmFkNjYxMDI0OTc0ODEzZmU3OTA2MjdlZTk1MGI2YTQxOGUyNmM3MDhlODkwMDJlZjRmNWU4MmQ1ODRlNmJmIiwKICAgICJhcHBzL2FyY2hpdGVjdHVyZS1sYWIvdGVzdC9zZGstY29tcGF0aWJpbGl0eS50ZXN0Lm1qcyI6ICJiZWEyODFhYzU3NjIzMTMxMjQxYmVkNmRhNjZkYTQ0ZjJmYzVhZWNjMzBiNzk0M2I3NmNkNDI2YjNiYzEyOGRmIiwKICAgICJhcHBzL2Rhc2hib2FyZC1wcmV2aWV3L3BhY2thZ2UtbG9jay5qc29uIjogImYxZmI3ZjRmZWE2NGYxYjJkYTc1YzExZGJlYzkyN2Q4N2YzNzZiNzZiZjRkOTUxOTBhNzJkZDNlOTM2MDBhZDUiLAogICAgImFwcHMvZWNvbm9taWMtY2FsZW5kYXItcnVudGltZS9wYWNrYWdlLWxvY2suanNvbiI6ICJjYzM2NDk5YmJhY2JmZjgzZGRmZGIyOTlkMmM1YWRkMjQxZjhmNmZlYjExZWZiYzdiYWQ5MzJhM2I0ZGUzOTNkIiwKICAgICJhcHBzL2lkZW50aXR5LXJ1bnRpbWUvcGFja2FnZS1sb2NrLmpzb24iOiAiNmY1MDM3OGNlNzFkYTk2ZjVkMDdkMzFkZDE1NmU1MTJiMGRmNDVhMmI2YzlhOGM4YzQ1Zjk4OTBmMTQ2YjVlNyIsCiAgICAiYXBwcy9pZGVudGl0eS1ydW50aW1lL3NyYy9odHRwLWhhbmRsZXIudHMiOiAiZTRlYjhkN2M2NDkzNDAxMTRjM2RlNzFmYTE5MzYyZmZlZjhjY2Q0NGY0ZDdhMzU1ZDc0ZWI0OWQxMGRmMzIzZSIsCiAgICAiYXBwcy9pZGVudGl0eS1ydW50aW1lL3NyYy9tYWlsZ3VuLWRlbGl2ZXJ5LnRzIjogIjU4YTMwNTI2NTE5YzRjMWQ2YzJlYmRhNjk2MGQyMTY0NDhkOTE5NDYxM2RmODc0NzY0ZWUwMmY4Nzc3YTFiOTAiLAogICAgImFwcHMvaWRlbnRpdHktcnVudGltZS9zcmMvbWFpbi50cyI6ICI3Mzc5NjZmY2RjNjQxNmJlYzczMmE1MzU1ZjUwMjRjNjMwZGIwNjY5M2QyNTQ1NWExMGJlNTc1ZmNlYjYwN2Y1IiwKICAgICJhcHBzL2lkZW50aXR5LXJ1bnRpbWUvc3JjL25vZGUtc2VydmVyLnRzIjogIjgyNmY2NzQ2ZDRiNTk5MWU1NjNhYzUxZTVlZDNkM2E1YTY3ZDlhNzNlN2NkOTI0NzEzODhlZTM0NGFmMzQ0NzYiLAogICAgImFwcHMvaWRlbnRpdHktcnVudGltZS9zcmMvcmVwb3J0LWVtYWlsLnRzIjogIjM4OWUyYzRhZjQwNDU5ZDRlMzBmMWI0YjRlN2IxODFhZmU2YWVhMjI2NGRlZDAyYWQ0NjAwZWM0ODAxNzNiMDIiLAogICAgImFwcHMvaWRlbnRpdHktcnVudGltZS90ZXN0L3JlcG9ydC1lbWFpbC50ZXN0Lm1qcyI6ICJhMjY5OWMzMzk0NGU5MzhlYWVhNTdjZjhiYmVhZjU3NzRiM2JhOGNiMTRiMmU2ZmQxZWIxM2U1ODU3OTViMTI5IiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvcGFja2FnZS1sb2NrLmpzb24iOiAiMTZiYmMzYTU3MzMwMzY2OTE1NjI4ZWQwNThkNGMyMGMwMDAxZmMxZmM5MjRkYTkyZmI5OWY0ZjYxNWU0N2Y2OSIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3BhY2thZ2UuanNvbiI6ICI0NmM3ZTkxZGU5NDExYTNlZDRiYTg3NDljYTJmYjY0M2I0MDVkOGY2ZWE3NzdlYjFmNTllNjJjZDA4N2QxY2NkIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc2NyaXB0cy9taWdyYXRlLXJlY3VycmluZy5tanMiOiAiMDE0NTZjOTgyMzNhYWY4ZWZkYWIyMjkwMDdlYjdmYjE4NmVhZGYyMWI1MTVhMTM4MGYzODY5MTVjZjk5ZTQ2YiIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NxbC8wMDQtcmVjdXJyaW5nLXN1YnNjcmlwdGlvbnMuc3FsIjogImI2ZGIyYWMzYzE4ZmUwYTE1YzY2ZDcxNzdiNzBmNjhkNjZhMGQzZDJiODQ3ZGUyMzdlMDFlNDc4NTM4NmM3NzgiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS9zcWwvMDA1LXJlcG9ydC1kZWxpdmVyeS5zcWwiOiAiMzYxM2MzOWRmOGQ0OTRhMzNlMTM1YjFkOTI1MTMxYWE1Y2FlNDA0OGU0NmU3YzE3OTdiYTUyODI1NGExNmRjMSIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NyYy9ob3N0Lm1qcyI6ICI0NDFhMjZjM2RiOTVmMDgyNDY5OTJlZmQxNmIwMDc4ZmNiNzA5MGM0NmM4ZTY1MDE0NTFhNjgyOGIxY2UxYzYzIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc3JjL3JlY3VycmluZy5tanMiOiAiOWYyMTQ0MTlhYTM2NzQ1MzE4ODM2NDY4MDFhYjg1Zjk0MDVjY2I0NjMwNDVhNDFkOTVmODU5ODAyMzU5YmUwYyIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NyYy9ydW5uZXIubWpzIjogImM5ZjhiN2YyYTk1MThmOWJiZmZjMWVhNjE0OWQxZWM5OTgxZGI3OTc0NDg4YjhiNDQ3MmIwOTE4ZDM2OWJhYmQiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS9zcmMvcnVudGltZS5tanMiOiAiMzM5MzkyZmQ2ZGRjNjgwZWMzNzhlMjgxNGZlMDU0OWJhZTAyZmFmZTc5OGIxNGM5NjRjNDZiMjFlM2QzZDQ3OCIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NyYy9zdG9yZS5tanMiOiAiOTQ5OTRkZjZhMDIzN2VjNjA0NDQ4N2ZlZjQxMmE3NTVjZjBiZjM3ZTBhOTAyMGU5OTZjODNhNTQ4MGU4MWJkMyIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NyYy9zdWJzY3JpcHRpb24tYXBpLm1qcyI6ICI2OWY5ODYxOTkyOTRkMzVkZGQ5OTQyN2QzMjAyNWFhMmIwN2RhOWZiZmI3OTgxMjk0ZDIwMTcyNWU5YzM4ODY0IiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc3JjL3N1YnNjcmlwdGlvbi1zdG9yZS5tanMiOiAiZGVjYzQ0NTM0OTAzMjIzNzMwNTk4YTYxZjJiYTNjZDVhZGI5ZDMwOTVjZDEyMWFmZDJlYzVmNGUzM2Q1ZWE2MSIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NyYy9zdWJzY3JpcHRpb25zLm1qcyI6ICJjODQzZTg2N2NlMmViMDYzZDk3OTlhYWU3OWViNDg2MmYyMTdmM2NjYzI0NGZjYmJlMjViMzU4ZTY5YWFmZmEzIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvdGVzdHMvcmVjdXJyaW5nLXN1YnNjcmlwdGlvbnMudGVzdC5tanMiOiAiYTY0OTY4NTNmOGRhZmNhOGRkODQ0NjE4OWYxMjU3NjA1YmFhNTY2N2I1ODY1NDA0OThhODNhYzJlMGM0ZWM4YSIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3Rlc3RzL3JlcG9ydC1kZWxpdmVyeS50ZXN0Lm1qcyI6ICJkMzE5MmRjM2I3MGY3YTcwZDdjM2I3MzEyN2Y1OTU5ZTgxZGMwODA1ZTcwMzgwMDEwMjU3ODkxYWQ2N2JlYjU2IiwKICAgICJhcHBzL21hcHMtcnVudGltZS9wYWNrYWdlLWxvY2suanNvbiI6ICI2NTc4ZmU4N2IxMzM2MzNkMTg5MzBiMzEzZWUyYTlhYzk3MWRjZWZmMTA4ODA5ZmQyYmQwOGZmNGUwZmM2Y2QyIiwKICAgICJhcHBzL21hcHMtcnVudGltZS90ZXN0L2VtYmVkLnRlc3QubWpzIjogIjNjZWIzNGRmOTc2NTk1ZjY4Y2NlMTU2ZGM2ZjA4Y2JhMTk5YWFiZGU3ZjQwYjdiOWU3NjQ2YzZkMjFkNDAzZmUiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9kb2NzL3ByaXZhdGUtcmVjdXJyaW5nLWRldmVsb3BtZW50LnBsLm1kIjogIjkyOTBhMTI1NmYyYTIxOWQ1MDkwNGU4NTk1YTdlY2YxZWI5YWRkOWZkNGZjOWY3N2IyMDVhMzQ0YmVkNjY3ODUiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9taWdyYXRpb25zLzAwNC1yZWN1cnJpbmctbW9uaXRvcmluZy5zcWwiOiAiZjFiOWFhZmEzN2Q2MmI5ZTgyNWI3ZjE4ZmI2ODEwZjdlNjFkYjM3ZmI3NWY0MzUzMTZmNjk3NWY2MGY4NDY3MSIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3BhY2thZ2UtbG9jay5qc29uIjogIjI3ZjYyYjRjN2JjMjMyZWFhYmVlOGIxMGQ3Zjk4MWUzMWMwOTc3MjA5NWM5MzUwNzQ0NjViOTg5ZTc4ZWYwYjgiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9wYWNrYWdlLmpzb24iOiAiMzM0ZjkzMTllOTZjZGJmYTRiOTljNDllZDM1NDljNjEyYzgxYTVmOTBhZTM4MTZhZmQzODA1NDY4NzE4NmFjMSIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3NjcmlwdHMvbWlncmF0ZS5tanMiOiAiMTBlOWZjMWZhMTBhNmU4MWY0NzA2Zjk4OTc4MGIzOWRjMDU2YWE1ZDgwYmYyNjY0OTQ5ODFlMDgxY2JlYWI0NSIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3NyYy9jb25maWcubWpzIjogIjE5YmMyODkxYmNjZTM3YTFkM2I1NjY5MjNhZTY3NjZmZGNhZjRkZjk4YWU0NTJjMzcwNGRkNTI3ZWQ5ZDU5ZWMiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9zcmMvbWFpbi5tanMiOiAiMTA1ODAxZWVmN2U1YmVlYjc1NDVhNDVmN2JlZmFlMGU5MTdiMTM5N2IzMjA0NGIxMWJlODk3ZDUzOGJiYzE0ZiIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3NyYy9yZWN1cnJpbmcubWpzIjogIjgzNDIyOWM2Mjg1NDdmMDZhZThjNjcxZGY0ZTNiZThlZDc0MTYxZWMwM2QyMmNmZjljZDdjYjEwOTM2MjhlNTEiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9zcmMvcmVwb3NpdG9yeS5tanMiOiAiNWQ2NTA3N2QxMzI4ZDI4MDFiZjA5MDFkZTk5ZGMxYTllOGRlMTc0MzdiOTRmNjRjNjNjMjFiNmU4ZDY3ZjA5MiIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3NyYy9zZXJ2ZXIubWpzIjogIjMwYmUwYmIwNDU5NTQ2MTRiMGYyYzkxN2I5ODk2ZGUxYmRmN2ZjNWVkOWRjN2Q1OGRhMGY0OGFlYjFkZjI3ZTciLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9zcmMvc291cmNlLWh1Yi1jbGllbnQubWpzIjogIjU1OWM1Y2YxZjI3M2E4M2I0YTI5N2FmM2U1OTU3NmQ0Mjg0Y2Y4YzE5MmMzNTRiMTZhYTQwZDMyZWNlNWM1ZDAiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9zcmMvd29ya2VyLm1qcyI6ICIwYmI3Yjk1NmY2YWY5MzY3N2NkM2JkMDE4NjFmMTFkNWI1ZjQ3YzJlMTMxNzExNzZlM2VhZTdkMTRmNjEzNGM2IiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvdGVzdC9hc3Npc3RhbnQtY29udGV4dC50ZXN0Lm1qcyI6ICJlOGExZWRiYjhjMjRlZDE2MmQ3M2VmYjczNzYzMDIyYmNiOTI0MTMyNTFkNTg4YTA1ZDg2YTJjNjQxOWY2Y2EwIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvdGVzdC9yZWN1cnJpbmctbW9uaXRvcmluZy50ZXN0Lm1qcyI6ICJlOTk5MDQ1NzMyNjY2NThlODQ1MGVlZmU2Mjk1Y2ViYWY0ZDZmZjI5Njk2MGYzYzkxNGZhN2YxOWRjMGUyOWE5IiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvdGVzdC9ydW50aW1lLnRlc3QubWpzIjogIjllNDBjMDMxZTA0ODRhOGI4ZWJlNjczZDQyNzQ2NzQyM2QxZDg5ZTk4YTU0OGE4YTQ4ZWZkYmZhMjY3YzY3ZTEiLAogICAgImFwcHMvcGFja2FnZS1saW1pdHMvcGFja2FnZS1sb2NrLmpzb24iOiAiN2Y5ODgwOGY3Zjg5NzMwYzQxYzVkMDQ3NjM4YzYwNWExNzVjY2RhOGJmYmQyNzcyNjA5NTQ5ZGY3OWU1ZmQ2ZCIsCiAgICAiYXBwcy9wYWNrYWdlLWxpbWl0cy9zY3JpcHRzL2NpLXByb29mLm1qcyI6ICI4YTM4MjgxMzc3OGNmNjNjMGQyYmExMGY1MjUwMzE1N2YzNGI5NWIwZjVmMDYwM2NjMzk2ZGVhZDBjZTc1NzM4IiwKICAgICJhcHBzL3BsYXRmb3JtLXNvdXJjZS1odWIvcGFja2FnZS1sb2NrLmpzb24iOiAiZDg5MWIxYjY2Njg2OGFlODZkNzJjNmI1ZjYxOWE5MzU4NDRmNzcwMGRmMDA5MTcyMzU2NzdiNmRmOWU0ZmI0MSIsCiAgICAiYXBwcy9wbGF0Zm9ybS1zb3VyY2UtaHViL3NjcmlwdHMvY2ktcm91dGluZy5tanMiOiAiOWE2YmY5YWM5ZjI0MTQzMTJlYjI4OWM5YzVlNzZkNGNkZThhNDI3MWNlMGNhNGMzZDg0MWZlMjFjNjJlNDYxZCIsCiAgICAiYXBwcy9wbGF0Zm9ybS1zb3VyY2UtaHViL3Rlc3QvY2ktcm91dGluZy50ZXN0Lm1qcyI6ICJkMzBmYzFiYzMyMGU5NDk4NzJkZDhiN2E2ZDU5MmYwZjc2ODhmMjhjZDRjZTI4NGMzOWFlYzQ2OWQwOWU3M2U5IiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvYXNzaXN0YW50LWVjci1wcmVjaXNpb24taW50ZWdyYXRpb24uanNvbiI6ICJhMDE3YzJiOTcxZTNjNzI2MDY4NDcyNjQxNTA3MTVjOTgzZmE5NDgzNTM3ZDI2YmU5MDE0NGE2NGUwMzc3ZWU3IiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvY29tcG9uZW50cy9hcHBzaGVsbC9hcHBzaGVsbC1kYXNoYm9hcmQudHN4IjogIjJmZmI0YTA4MDIxMzZhM2E1ZmU5NTdlMTZkMGYyNDU4NjE5ODBlZWVkZGRkM2MwNGIyNTcxNTM0MTk2MmQ4NzYiLAogICAgImFwcHMvc2ctcnVudGltZS9jb21wb25lbnRzL2FwcHNoZWxsL2Fzc2lzdGFudC1jb252ZXJzYXRpb24tdHJhbnNwb3J0LnRzIjogIjljN2FkNDgyNmE3NGViYzIyNmYxOGI5MjJmMjQ4NGUyNTYxNjkyZjNmMjdlY2FlOGY5NzM2Y2NlOWNlM2UwNTUiLAogICAgImFwcHMvc2ctcnVudGltZS9jb21wb25lbnRzL2FwcHNoZWxsL2Fzc2lzdGFudC1zY3JlZW4tY29udGV4dC50cyI6ICJkNjA4M2I2NmJmY2YwZjU5MzE0MzJmYWI2YzEwYTUyZjg0YWI1MGEwMTMxNGI1ZjQxMDIzMDk4NmYzNTRkYmVhIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvY29tcG9uZW50cy9wcm9jdXJlbWVudC1pbnNpZ2h0cy9yZXBvcnRzLnRzeCI6ICIzN2RmOThiZDcwM2RkMzBiYzgyYzBjZDFiMmNlYWNjNDdlZGNiMzZjMWUwNjljZGUyZDNmOTg3MjBhNWY3OTYzIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvY29tcG9uZW50cy9wcm9jdXJlbWVudC1pbnNpZ2h0cy93b3Jrc3BhY2UudHN4IjogIjI2NDQyOWE0MjY3YzU5MTgzMWIzNGQxZmEyMjg2ZmM1ZWVhZmM5YTcwNjU2ZDM4MjA3NmE1NTE1ZjU1MjMzNmEiLAogICAgImFwcHMvc2ctcnVudGltZS9saWIvYXNzaXN0YW50L2NvbnRleHQtc2VsZWN0aW9uLnRzIjogImVkZWJhOTlkNGExNTM3MDU5ZGQ3YWFjOGZkMjJhYzkyY2E2NjBiYjk0OGM2ZjJlMmNmNWQzNTU1M2YxMDYwMTEiLAogICAgImFwcHMvc2ctcnVudGltZS9saWIvYXNzaXN0YW50L2NvbnZlcnNhdGlvbi50cyI6ICJhNzA2MzBiMGQ5YmJjNjMxZTkxMjhkNTFhNTdlOTRlNWEzODRmYzRkMjQ5OTE1ZDE0MjE1ZTIzNzY1YmU2NzM5IiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvbGliL2Fzc2lzdGFudC9zb3VyY2VzLnRzIjogIjUwN2IyOGE1Mjc0MzQxMmQxMGNiMTI5NjJiODY3ODc5Y2Y2MjlmY2JkMjg0NjQ4MzI2ZWQ1ZWE2MTcxMjQzMTAiLAogICAgImFwcHMvc2ctcnVudGltZS9wYWNrYWdlLWxvY2suanNvbiI6ICIzYThkMTQ0NDdlMjFmYTlhYjg3OWRjZDAwOTRiNWQ4YzQ0MDExOTZkMmRiNjMyYmMzOTU0MGVkNjZlODQ0MGRlIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvcGFja2FnZS5qc29uIjogIjA3ODhkZWEwOTZiOGE1ZjE0MTFkMWYxNTJjNzc0OTBhY2VkMzgzNGYxNzcwZGE4YzlkMjYxNjdiYzA3M2FkMGEiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9hc3Npc3RhbnQtZWNyLWludGVncml0eS5tanMiOiAiNzkxMzAzYjcxMTFjZGYzNGRhYmFmZjU4YzdjNzViMWY2NjAyMzA0NjgxNWViM2FmNjA1ODU4MzkyZDIxNzhlZiIsCiAgICAiYXBwcy9zZy1ydW50aW1lL3Rlc3RzL2Fzc2lzdGFudC1lY3ItaW50ZWdyaXR5LnRlc3QubWpzIjogIjVkYjA5MmM3M2Y5MTkyNjA0ZDdmZmFiY2RmN2Q3Yjk3ZjVmZDgwZGMyM2MwMjAxNmFkYTMxOGZmZTg5NTg4ZTUiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9hc3Npc3RhbnQtZWNyLXByZWNpc2lvbi1pbnRlZ3JpdHkubWpzIjogImI2MjBiZDAzZGZhNWQwNjUxMzk5NzFkM2QxOTgzNTY0Y2NkMmI3ZjE3MTlhYWE4ZDZiMzY3ZmU5ZGQ4MmFjMmUiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9kaWFnbm9zdGljLXRlbGVtZXRyeS1hZG9wdGlvbi50ZXN0Lm1qcyI6ICI5NzRlM2Y4OTA0OWRhMTc2M2EzMDA4ZDQ5NzdiZTNlMTA2MjBhZDdlNDI5ZGNlNDcwM2I0MmFkOWQ3OTkxNDAwIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvdGVzdHMvbmF0aXZlLXNxbC1yb3VuZHRyaXBzLnRlc3QubWpzIjogIjFiYmMzYjE0OTc0ZDA1NmNiNzkzM2M1YmM3NTkzZTk5MjNjMGFkM2E5MGI1YmFkNzQwOTlmYmNlNDUxNTYzY2UiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9vcGVyYXRpb24tY29udGV4dC50ZXN0Lm1qcyI6ICJmYTBjODVhZmZlNjI3YWRjZTM3YmQ0OWVjNjY2ZjJiMmFmM2NkOWRmYjhkNmFkNDk5MWUyYzNkNDZkODFkYjYwIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvdGVzdHMvcGNpLXNtYXJ0LWludGVncml0eS50ZXN0Lm1qcyI6ICIxNThiMzA2YTc4ZWFmZDU2NmNiZTRhM2M0OTg3YmZkNTExNmIxZWRjNGI5N2I4MzQ4ZGU5NDFkNDM5NGNmMjRlIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvdGVzdHMvcHJpdmF0ZS1ob3N0LmludGVncmF0aW9uLnRlc3QubWpzIjogIjY4ZDlkZjU3YzVlMmVjNDBmMWI0NjE0NWNhOTFhODQxODU0MjQ1NGRiNzI3MTRlYmYxZWZhYWFhZjg0N2Q5ODkiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9wcm9jdXJlbWVudC1pbnNpZ2h0cy1jb250ZXh0LnRlc3QudHMiOiAiMTU4YjljODZlMzQwNGVlMGE0YmQyNzJmMDlmNmNmYmNjZTA3ODU2YjQ5ZTc5ZmM3M2NmZDc5NTQ2ZjE4NmM0MCIsCiAgICAiYXBwcy9zZy1ydW50aW1lL3Rlc3RzL3hyYXktZnJlc2gtcGVyZm9ybWFuY2UtYWRvcHRpb24udGVzdC5tanMiOiAiZmQwYjY3YTZjY2NhNGU1OTNkY2M0NGU3ZDczZTA3NzBiZGMxOGQxZjc2M2RlMWE2N2RiOTRlMGU1Nzc3NjZmYSIsCiAgICAiYXBwcy9zcm0vYXBwL2xvZ2luL3BvcnItYWNjb3VudC50c3giOiAiNTU0M2MxYjlhMWY4YWYzYzEzZmI5ZmZiY2IwODRkMzdlYWNhMzViMmI5OGZhNjk0Zjc1YTkwNzFlMTYyZTlmNiIsCiAgICAiYXBwcy9zcm0vZGVwbG95bWVudC9yb290LWF0b21pYy1jbGFpbS10YXJnZXRzLmpzb24iOiAiNjUxZjc4OTYwNzJiODIwZmViZThhYzRjOTkzNDEyNDhiZDFmNWU5NmE5ZDU4NmY1MWFmZDhhMmY5ZDkwNGRhMyIsCiAgICAiYXBwcy9zcm0vcGFja2FnZS1sb2NrLmpzb24iOiAiYmNjMzc2MWNlMDQ2MDcxZWU3OWE5NmFhNTg1ZjQ4NjA2NGU2NTJiOWU2YTc4NTZkMTFhNDc3NmE5N2MyNWMxZSIsCiAgICAiYXBwcy9zcm0vc2NyaXB0cy9kaWFnbm9zdGljLXRlbGVtZXRyeS1hZG9wdGlvbi50ZXN0Lm1qcyI6ICIzZTYyODllNmE5NDkxNzJiOTc2ZmM3MjFhMmE1MjBiNWFhYWE5Y2Y0N2FiNzJiMGM1ODFmNDU1NjFmYWQ5OTc3IiwKICAgICJhcHBzL3NybS9zY3JpcHRzL25hdGl2ZS1leGVjdXRpb24tYWRvcHRpb24udGVzdC5tanMiOiAiMDZiM2FjYWJiYzM3YTQ3ZGJjYzRkZmExMGI4MmJmZDRkMjQ0YjUyYzMxNTdkNjg2NTQ3ZmVkNDZhNWIxYTVmZSIsCiAgICAiYXBwcy9zcm0vc2NyaXB0cy9vcGVyYXRpb24tY29udGV4dC50ZXN0Lm1qcyI6ICIzZWZmZmY2OTQzY2QyNWU3YmI4MTRhMDhjMmYyYTJkNTEzYmE0YjZiYjE2YWNhMGY0MzQxMzk4YzVlNzQzN2M2IiwKICAgICJhcHBzL3NybS9zY3JpcHRzL3ByaXZhdGUtaG9zdC5pbnRlZ3JhdGlvbi50ZXN0Lm1qcyI6ICI5YWEzN2E2NTU2NGFhOTI4MjlhYTI2NTc1ZjJiNDM2NWY5ZTYyYTViMGI5ZTVmNjZjNGNiMmJkMjJhYTc1OTYwIiwKICAgICJhcHBzL3NybS9zY3JpcHRzL3JlcXVlc3QtcXVvdGEtYWRvcHRpb24udGVzdC5tanMiOiAiNDdjMTQ0OWFjNDE5ZDQ3NDdhYzliMzE1YWE4MTdiNmEzYjU2YWY5NzAzN2U5MDNiM2Y1YWUxZDYzMDk3MmMxZCIsCiAgICAiYXBwcy9zcm0vc2NyaXB0cy9zdXBwbGllci1sb2NhdGlvbi1hZG1pc3Npb24uaW50ZWdyYXRpb24udGVzdC5tanMiOiAiYjNkM2E2NDhjMDhkZDExMTczNDk3Y2NlNGZhYmU0MzEwNzc1NDM1ZmYzMjk5ZTc1Y2U1MDEwZGNiZDIzYmFkYyIsCiAgICAiYXBwcy9zcm0vc2NyaXB0cy94cmF5LXBlcmZvcm1hbmNlLWFkb3B0aW9uLnRlc3QubWpzIjogIjRlNTRiNDU5ZDkxMzNlNjg4NGNlYzRkNDRmZDUzYjBiNDIzNzU1MjFkYTdiOGJmZWY4NjFiZjY0NWVkZDk3YzMiLAogICAgImFwcHMvc3JtL3NyYy9zZXJ2ZXIvcm9vdC1hdG9taWMtY2xhaW0tYWRvcHRpb24udGVzdC50cyI6ICI3OTQ3ZjQ2NzNlZmU3MGMwYTVjNzVmYTk2MjEwN2I5NWRiZmJlNjViZDlkNGU4ZDk4Y2NiMmQzYjYxNTYyNzMxIiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1jb250cmFjdHMvcGFja2FnZS5qc29uIjogIjhmNjg2MzVlOWFkNDJjMmE1ZDdiNGQ0YjBmMzEzZGVmMzRkODAyYTRmZGZlNGI3ZTVlMGJiYmY2NjVmMzJhYWMiLAogICAgInBhY2thZ2VzL2Fzc2lzdGFudC1jb250ZXh0LWNvbnRyYWN0cy9zcmMvaW5kZXguZC5tdHMiOiAiYzUzYWNkZjMxMjljZGQ1OWJiYmQyYWJkODQ5MDI1OTJmZGNmMzY1ODIzZmVhYmUzM2EzY2IzZWRjMzI0NmZlYiIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtY29udHJhY3RzL3NyYy9pbmRleC5tanMiOiAiMTZlOTNkM2FhYjljYzlhN2Y0MWEzZDM2ZTgyMGU2ZGQ0NWQ5Y2ZiMWM1NjExMjFmODZhYWI4MmFhYTI0ZjA1YSIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtY29udHJhY3RzL3Rlc3QvY29udHJhY3RzLnRlc3QubWpzIjogIjc3NzU0NDBjOTNkNTg0Y2ZkNmZjNTUxNjgyODEzMDJmZGJkY2RkODhkNDFkMmE2MWFjOGVmODYwMjA4ZGI2OGMiLAogICAgInBhY2thZ2VzL2Fzc2lzdGFudC1jb250ZXh0LWNvbnRyYWN0cy90ZXN0L3Byb2N1cmVtZW50LWluc2lnaHRzLnRlc3QubWpzIjogImRjZWEyOTZiZTY4ZGUxZTQ1YzQ2ZGNkNmMwMDBmMzU0YzZiMWFlMTIxNWEyNDliYjNmZDgwMWRkY2VhN2NkYTAiLAogICAgInBhY2thZ2VzL2Fzc2lzdGFudC1jb250ZXh0LWdhdGV3YXkvcGFja2FnZS5qc29uIjogImI2ZTlmM2U2Y2ZmZGVmZTNiZTk4NjdhNjU5MjAyMDcwZTIyNDRhMGJiZGIxNjY3OTNmNTg4MmRhZmUwMmNlYTEiLAogICAgInBhY2thZ2VzL2Fzc2lzdGFudC1jb250ZXh0LWdhdGV3YXkvc3JjL2Vjb25vbWljLWNhbGVuZGFyLm1qcyI6ICJlZTExZDFkYmJhY2YwZjNkN2RmY2Q2YjcwMThjNWY1ZGI0MDFjYWU3YjFmNjJkMjIyZWU2YjEwYWM5NTU4YTNkIiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1nYXRld2F5L3NyYy9pbmRleC5kLm10cyI6ICI4MWVjNDI4NzMyYzQxZGIyZjUxZWQ5MGYzNjVlMTU4MjRhMDBkNTZmMTk3ZjEwZmYxZDFkNTE0ZDhmZWUxZTliIiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1nYXRld2F5L3NyYy9pbmRleC5tanMiOiAiYzkwNDk3ZDRhNmFlZDNmMzQ4M2Q2NzEzNjc2MWViMjBjMjJlMTdiNDkyMDQ4NmIzZjNmYWJjYzRkYjFlOTUwYyIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtZ2F0ZXdheS9zcmMvbXVsdGktc291cmNlLm1qcyI6ICJlZGRlYTBkM2U1OTM2ZWJhMGFlYzU4NDA5NGZmOTYwNTI4ZjZkZTQxNzBhYzQ0MmJiMjg5NGZkMDU1MjEzZDNlIiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1nYXRld2F5L3Rlc3QvZWNvbm9taWMtY2FsZW5kYXIudGVzdC5tanMiOiAiNGRjMmE3YTFjYWY3YWQxZTU4ZGM5NzY4NjkyZjNjNzRmMjQyNTdkZWZjYzYyNjI0N2IyYjEwM2VkYmMzZjZlYiIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtZ2F0ZXdheS90ZXN0L2dhdGV3YXkudGVzdC5tanMiOiAiOWIyNmQwYTE1NGJjNWFmNmQxNGI2NjA5OTZmMWEyMzM0Y2Y5OWFiYmMwMmM0OTZjNDIxNThjNjljYTgzYWM3YSIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtZ2F0ZXdheS90ZXN0L211bHRpLXNvdXJjZS50ZXN0Lm1qcyI6ICI0Y2U4OTU4YzlhYzU2NDNjNThhMzRmYTg5NWNlYjM5ZWY0ODAwYmZhNGFkY2Q5ZDdkYTljNzFmN2JiNGFjNmM2IiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1nYXRld2F5L3Rlc3QvcHJvY3VyZW1lbnQtaW5zaWdodHMudGVzdC5tanMiOiAiZDQzOGY2MWQxY2NlNGZmM2EwZjFhMTdmOWJhNDM2MDc2NWMzNzYwYWQwOWNlNTk4NTIyMjMzNjJlMjUzNjY0MyIsCiAgICAicGFja2FnZXMvaW5zaWdodHMtY29udHJhY3RzL2luZGV4LmQubXRzIjogImM3NGU0OWRlYmViNDEzNmNjZGQwNmNlMjBkZWU0YjdmM2M1NzIyYzNlMGRjYmRmNjc0NTAxYWRjZTllZDFmMWUiLAogICAgInBhY2thZ2VzL2luc2lnaHRzLWNvbnRyYWN0cy9pbmRleC5tanMiOiAiYTkzYjA5MGI3NzM4ZTc3NDg5MGEwNWZiYmQ0NzM4MDdjMmYyNDc1N2RhZjA5MGQxZGNmYzEwZjdhNmJkYTg1MSIsCiAgICAicGFja2FnZXMvaW5zaWdodHMtY29udHJhY3RzL3BhY2thZ2UuanNvbiI6ICI3MzVjZDFiMTBkOTYwYTgwMTFmYTI5ZDNlMGE3ZDZhMDE3MTZkMzk2NDFjODM5ZDc3YzBjYzI3ZTIxNDczZDFiIiwKICAgICJwYWNrYWdlcy9pbnNpZ2h0cy1jb250cmFjdHMvc3Vic2NyaXB0aW9ucy5kLm10cyI6ICIxM2FjMGM0ZWM2YTQ3ZTE5YzQ5YWE2NGQwOTczNjhhNTJkZDkwOGMwM2I2OWZjODlhY2U0YjNkYmFhZDFmYjZlIiwKICAgICJwYWNrYWdlcy9pbnNpZ2h0cy1jb250cmFjdHMvc3Vic2NyaXB0aW9ucy5tanMiOiAiNmM2Y2UwZTgxMjBjMTBiNTFkNTFiMTM4YjFjOWI4Yzk3MTA4YmM5NWY5NGQ5OTM3Yzc4OTM4NzMwNDU0MTAxNCIsCiAgICAicGFja2FnZXMvbWFwcy1lbWJlZC9wYWNrYWdlLmpzb24iOiAiMjEzMGUyZDY1NTQxNTJkMDFkOWZmOGE4NjY5Y2U4NDRiZGE5MjViYjdkNGU1NWI2ZWVlZjdhM2Y2MzNiOGVkNSIsCiAgICAicGFja2FnZXMvbmV3c2ZlZWQtY29udHJhY3RzL1JFQURNRS5tZCI6ICI1MjYxMmM5NTYyMjZkNmQwZjQ2N2ExNDNjNWNkZjUxNzc2ZjgxZWM0OTk1MDQxNTY0YWJkOTNkYWVlMjEyZjU4IiwKICAgICJwYWNrYWdlcy9uZXdzZmVlZC1jb250cmFjdHMvaW5kZXguZC50cyI6ICJlNDA2MGZlYjRkMjUwZjhlMTgwMmMxMTRhNGNhNzc0YWYwZWQ1Yzk4NTI2N2ZmMzQyZmQ4NTVhMGU3OTE4NDdlIiwKICAgICJwYWNrYWdlcy9uZXdzZmVlZC1jb250cmFjdHMvaW5kZXgubWpzIjogImJhOTk3ZDdhY2U5M2Q4MDRkM2E2NjQ1NzllMWJhMzRjYmM2OWY2YjEyOWE1ODViNzY0OTU0OGFlY2FjODYwYzkiLAogICAgInBhY2thZ2VzL25ld3NmZWVkLWNvbnRyYWN0cy9wYWNrYWdlLmpzb24iOiAiM2IwMzg1MTZjNjViYjcyZDA5MDliZmNjMjhjODlmMjU0MWEyMWYzZWE5YjBhM2JlMWM5ZTZhZWQ3Njg2NTc2ZiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL1JFQURNRS5tZCI6ICIzNmUwMTNiNmY2NjkyNTY2MDA0ZTE1MjAyMGQzZDQzYjM4YTQ1Njc2ODBiNWRkMGI1MzY3N2VkYzUxOWJjMWU3IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvZmlyc3QtcGFydHkuZC5tdHMiOiAiN2U1YWE5YzZjMTEzMzg3NTMyYmI3OGZhYzgwZDVhYTQyY2Y5NWU1NTk5YmRhNjQxOTdkMmY3MWEyOGJlMzFkZiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L2ZpcnN0LXBhcnR5Lm1qcyI6ICIzYmZlNjk1MmRmZjJkMmM0MDc0ODk5NjBkM2NjMmM5YjZiZjYzZDZlYjAyODU5NDYyYWJmMWVmZjg2ZTAyZWFlIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvaW5kZXguZC5tdHMiOiAiM2MwY2YxMzM3MTQyMWQyNzhmNTQ3MmY5NDE1MTk2MDhlYzczYTlhYTQ3YmRiOTNlMzUwYzEwYWRjMzM5ODhhZiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L2luZGV4Lm1qcyI6ICJmODQyZThmODk0YjhlNDQ2NWQ1MDlhYTZhYzJiZTdlNzNlZmZjMzM5ZTg2YTNiYjUyMGI4ZGQxOWZkNDc5NjJkIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvaW5zaWdodHMtc2VydmljZS5tanMiOiAiNWY2NDFmMDk0MjExNzMzY2ExOGZlODJhZjBhNDcwMGRjMGI5YWNiYjAwYTAzNjA2N2QwMGU0ZjY4MzRkNWRhMyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L2luc3RhbGwtcmVjdXJyaW5nLm1qcyI6ICI4Mzc0YWQzNDBhZTllMzE0YjU0MDVmMWRiZDZmZTY2OWMyYWQwYmFkMmE4ODgzYTg0YTkyN2ZjZThiYjEwZjUwIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvbWlncmF0aW9ucy8wMDEtYXV0aG9yaXR5LnNxbCI6ICIyMzQ2ZTJmMWIwOTllNDBlYjYzMzY1MTUzMGMxNWJmYjJjYTEwOWMyMGZiZjZiNWE5Yjk4MjQzNDQ3YWZjMDBkIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvbWlncmF0aW9ucy8wMDItcmVjZWl2ZXIuc3FsIjogIjI4ZGI5YTAxMmY3NDA4ZTI4YjNhNzQyYWJkYzc4NzBmODA5NzRhZWY5NzdjZjQwNjE1YmQwNzIxNmJlYWZjMTAiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9taWdyYXRpb25zLzAwMy1maXJzdC1wYXJ0eS1hdXRob3JpdHkuc3FsIjogIjY0NmJkYWI0ZmIxMTJjNTUzYmMzNzYxMDc4NzJjMWJlMjYxMDA2OGQ4MDc1NDgwOWFjYTIyMjUxM2UyMGY4MmYiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9taWdyYXRpb25zLzAwNC1maXJzdC1wYXJ0eS1yZWNlaXZlci5zcWwiOiAiMWNjOGRmZjk0OWJmNjMyYjcyODhhNzA1Y2VlMTNiYmY2NWE4YWE1ZTZlYmE1YTNlZGZhM2Q3ZTY5NGM0MDkzOCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L21pZ3JhdGlvbnMvMDA1LWNhbGVuZGFyLWF1dGhvcml0eS5zcWwiOiAiYTY2MTVmOGNhYjY3YmJmZjE5ZjQ5MDYwNGVlMDJkNjdiNDRlZDcxNDNiZGFhOGI1MTQwOTQ5MWVhMDI2YTAxMCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L21pZ3JhdGlvbnMvMDA2LWNhbGVuZGFyLXJlY2VpdmVyLnNxbCI6ICJkOTZmMzg2ZDVhYTI2ZDcxY2QzNThlOWM1NmFkMzhmZGM2ODYwMzZhNmUyNzhjZmE1M2JhMDRiNWIyMDU3NDQ1IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvbWlncmF0aW9ucy8wMDctaW5zaWdodHMtYXV0aG9yaXR5LnNxbCI6ICIzMGQ4NTM0ZmMxYjMxNWJlZjFkN2Y4NjU3ZjY5YTY0NzZmYjIzYmZlNDQ1Yzk2ZDA2ODRiYzA0ZDUyODM4MGMzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvbWlncmF0aW9ucy8wMDgtaW5zaWdodHMtcmVjZWl2ZXIuc3FsIjogImUyNGJmNGEyYmU4Y2RiYTBlMjdmYzhkMmEwM2Q2YzAxOTRkYWZiZmJhMzJmNjA1ZWEyOGZmNmYzMDU0NmM1YzMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9taWdyYXRpb25zLzAwOS1pbnNpZ2h0cy1zZXJ2aWNlLnNxbCI6ICI3MDRiMTMwZTkwODA3OGRmNzA5MDJlNGZjMzU3MmI3NDRkMTY0NmI5MzhhMWMxZTg4NDhiMTQ0YWRmZDMwOGM4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvbWlncmF0aW9ucy8wMTAtZWNyLXNlcnZpY2UtY29udGludWl0eS5zcWwiOiAiOGVjOWUxNDIwMTlmNDNmY2UyN2M5NjI0ODNiYjkxM2ZmNzY5MTQwNDM1MjNlODBhNWNmZmNkNmRhOGEzNDNhMyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L21pZ3JhdGlvbnMvMDExLWVjci1zb3VyY2UtY29udGludWl0eS5zcWwiOiAiM2YxOGZhNTNiN2ViY2Q2YzY2NzRhNjAxNGRhYmNkYTViODdmMzk1Y2RkZGVlY2ExZjBlZGQyZGY5MjYwMDdkMSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L21pZ3JhdGlvbnMvMDEyLXJlY3VycmluZy1hdXRob3JpdHkuc3FsIjogIjk2ODU2NDk2YjI3M2FmOGZiMTk3Y2VjMTE3YTE3OTM1N2QwMzQ5N2E0MTA5ZTJhMTY3ODdlMTJhOWQ4Yzg1ZmEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9taWdyYXRpb25zLzAxMy1yZWN1cnJpbmctcmVjZWl2ZXIuc3FsIjogImY4MTkyMmQ4M2RjYjJmMjdjNGJlYTBjZGQ4YzIxNTBjNmY1ODVmZTY0YjE2ZWNkOTZmYTlmNTMxZGI3NmY2ZDgiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9taWdyYXRpb25zLzAxNC1yZWN1cnJpbmctZGVsaXZlcnkuc3FsIjogImE2ODUzMWQ0MWYyZTFjYmQzYWM0NDNlZmJiZjc2NDFiZWVjMmEyNjNhZmZmZjZjODRmMjQ2M2RkM2QzMjQ4MmUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9wYWNrYWdlLWxvY2suanNvbiI6ICJmZWM0Y2MxN2RhYmVhMjg2ZmYyYTgwMzgxNmM1MTM4MGM4ZDNlZDY2OGEyNzdiNmUxYmIwZDQwY2ZiYmUyYzUxIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvcGFja2FnZS5qc29uIjogIjI1NDJmNjhhYjhjNTk5Nzg0MzA3ZDlkNDJmZTNjMjVkZmVmMWNhZTFhOTkzZWY2YmVjMjMxMGQxYzdjZGVkOWEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9yZWN1cnJpbmcuZC5tdHMiOiAiODJiYzQ1NmZhOGM5NjI5MjNlZjcwNDE0ZTE2NTczZTk3NGRhYThmODFiZDU0YTFlNTE2MDViNjNjM2NmMDBlZSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L3JlY3VycmluZy5tanMiOiAiMjlhYTE5YWQ3M2UxOWIwMDFhMjhmZmUzNjQ2NDZlYWYzYjc3OTM0ZmYwNDFhMDc0NTlkYWY2NDUzNjMxMDE5MyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZnJlc2gtcmVwb3J0L3BhY2thZ2UtbG9jay5qc29uIjogImE0YWEzMDgwYTQ3NGQ1YzcxOTAwMzVlNjFjZGZlMDYyNmNlOTBlOWNjN2QwYTNhMDVkYjgwN2I5NDRlNWUyMjEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWZyZXNoLXJlcG9ydC9wYWNrYWdlLmpzb24iOiAiNjBlZmU3ZDYxNTRmYTE5YTY5OGRiNDAzNzgwNTg1ZTExOGRkN2M3YWIwNzAwNDgyNTkyZDkwNDVmOTg3ZDNjYSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZnJlc2gtcmVwb3J0L3NyYy9jdXJyZW50LWZyZXNoLXJlcG9ydC5kLm10cyI6ICIyZGE3MDFmNzljYjVhYWY0NDQ3MjM5MjU1YTk2MTY5YjUzOTRmNmRkZDYyNzEzYzE5YjIxM2EyNDBmZTM5YTM4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1mcmVzaC1yZXBvcnQvc3JjL2N1cnJlbnQtZnJlc2gtcmVwb3J0Lm1qcyI6ICIyOWM4YTBmYjVkMDQ4MjE3YWZkMjVhMzY3OGMzNWZmMDNkMGQ1YTY2M2JhNzZiMzM4YTFlODExNzg3NTE3NmNiIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1mcmVzaC1yZXBvcnQvdGVzdC9jdXJyZW50LWZyZXNoLXJlcG9ydC1wb3N0Z3Jlcy50ZXN0Lm1qcyI6ICJmY2Q1Y2M0OGY3MTk3YTc2OWNlYTJjNDg5NzYwOGZjY2JmNWQ2ZTcyOThiNDRhN2ZjODkyOGEwYWQyM2U3YTliIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1mcmVzaC1yZXBvcnQvdGVzdC9jdXJyZW50LWZyZXNoLXJlcG9ydC50ZXN0Lm1qcyI6ICJkNTdhOTQ4OTBmODRmOTQ0YmI4ZmFlYzk0YjMzYjA2MjJkN2Q3ZmU5ZmZhNDQxMDlkY2I1MmM2MmYxOWEzNmIwIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1mcmVzaC1yZXBvcnQvdGVzdC90eXBlcy9jdXJyZW50LWZyZXNoLXJlcG9ydC5tdHMiOiAiMDljOGU5MzY4ODUxMjU0MzgwMzIyZDMzNWIyMDNjYWI4OWZiOGQyNzUyNjhmYWQ5MzU0YzViOWUzMmU5ZDU3NSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAwMS1pbnRlcm5hbC1hY2Nlc3Muc3FsIjogIjM1NjQ2MzQ5MmMzMzA0Y2ExMWZhNTMzZjZlOTlmMWQ0MTYyOGEzYWI4MzA0ODgxNDJjNjAzMGZiOWE5MjBmZjIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMDItbW9kdWxlLXNjb3BlLnNxbCI6ICJjNGVhMTg4M2FmMzEwOTM0YjFlODNkZmNmOTM2YmExNWRmYzMyYTNmNGJlMjA2Yzc1MmVmZTJkNjlhNTViOWVkIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9hY2Nlc3MvMDAzLW1vZHVsZS1hdWRpdC5zcWwiOiAiYWYyOTYwNzRiOGI0ZGFiMmY5NTJlMWQyZTA1NTNlMTdkNjU2N2Y0ODAxNTI4NzBkMTUxZGMzNmM5MzAyZTZhYyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAwNC1pbml0aWFsLWRpcmVjdG9yeS5zcWwiOiAiNzAwNGNjOTY4MTgzZmRmMTQwNmIxNDMwNjYxMzQxMzg0MjZlZWNmZWFhZTgyM2EzNzY1MzIxZTcyYTlhNDgxMSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAwNS1zZXJ2aWNlLXJlYWQuc3FsIjogImY3NzU3ZGM1ODA1YjM3NTk5NTk1MDVmYTg1MjcxNWU3MGQyMDdlOTRiZjVkODU4MjdkYjNkNTJiMGE1ZDBkNDkiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMDYtcmVxdWVzdC1yZXNlcnZhdGlvbi5zcWwiOiAiMGFmNWVlZDI0MWFkMWRiMDhiZmVkODljOTVjNDdlZjIxYTdkYmVlZDBlZTU0YmNjY2NlNTIxNjRkZGNjNDEyNyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAwNy1kZWxlZ2F0ZWQtam9icy5zcWwiOiAiNmExMjEzMmVmYWIzOTZlNmU2NDdlMTVkMWE5NzExZDBhMWJhY2FhYWI0NDgyNjM5MTc4YWNkMDI1OGQ1MThjYiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAwOC1wbGF0Zm9ybS1pbmdlc3Rpb24uc3FsIjogIjE0ZDQ2ZWMyODBlNjI0ZDc5OTMwODMzYjAyMmE0Njg2Njg2NDU1N2NlY2JmMmUzYjU1YjFhMTE0M2ZiOWQ2NmIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMDktZXh0ZXJuYWwtY2FsbC1hZG1pc3Npb24uc3FsIjogIjY5ZGI0ZWMzNzg3OTM3YjI0OTIyZjdhY2ZjMjY3ZTVhYWU0MDBkZGM0NGUwNzk5ZWZmMDlmYTdlNmQ4N2UyMDYiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMTAtZXh0ZXJuYWwtcmVxdWVzdC1hZG1pc3Npb24uc3FsIjogIjgyNDRhM2EwMmQ0ZWY1ODIxODIyYTY2ODQwMjMxNDhjNDFiYzljYWFjMzU1YzlmMTIwMDIxNWUxYTMzOWRmNzkiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMTEtcmVxdWVzdC1jb250aW51YXRpb24uc3FsIjogImQxMmIyZTQwNGNkNmE5MTc0Zjk1NGMyMzM5ODI2MzMwNzY1MDFmN2VhNDkzZmFjZDBjYWJmMzRjNzA5NjA0YzEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMTItbmF0aXZlLWV4dGVybmFsLXRyYW5zcG9ydC5zcWwiOiAiNmZhZmY1ZjI1OGI3MWNmMjUyNWQ3MDVjOGZjZjM4YzhhZWY5MzMxYzRlOGYwYmRkNmYxYWY3NGU2Y2Y3NmJkZSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAxMy1zdXBwbGllci1kZWxlZ2F0aW9uLnNxbCI6ICJjZDEyZjliODgzOTdkYTg4MjQxNDk5NTQ4YjhhNTk3N2QwYWNhODMwYWQ4M2M1M2ExYmNmMTQ2MjY1NTAzNTU1IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9hY2Nlc3MvMDE0LWRlbGVnYXRlZC1wcml2YXRlLXBoYXNlcy5zcWwiOiAiMTNmNGJiMzc0Y2JmYjMxNjA0ODIzMDgzMjYxYmJjOGY1MTQyZTg4YmU3NDQzYjcwNGM3OTJhMjMyZGVmYjZlMyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAxNS1kZWxlZ2F0ZWQtcHJpdmF0ZS1pbnNwZWN0aW9uLnNxbCI6ICIwMGRiNGViYWU2NjZmNmNkOTQ0NzViNzg5ZmVjZmJiNzc1YzBlYmIyZDY2Zjg3ZTU5NWQ2NzRiODI3Y2RmMTNkIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9hY2Nlc3MvMDE2LWRlbGVnYXRlZC1uYXRpdmUtd29yay5zcWwiOiAiMTlmYjFkOTA0NWJjY2RiMzI5OTMxN2I0YzViN2RmNDFlMzYxZTk3MWM4M2FiNjgzYTU1YjU2ZDZmYmM4ZTVmZSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAxNy1hZGRpdGlvbmFsLXJlcXVlc3Qtb3BlcmF0aW9ucy5zcWwiOiAiYTBiZDIxYTI2OGU0MWY4YTQxYmVmYWQ3NzdmNzcxN2ZiMzAxNGZiODUxZmY0MmNkYjI5MDAwNGY5M2E5OGY5NCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAxOC1wdWJsaWMtd2ViLXRyYW5zcG9ydC5zcWwiOiAiZjMzNGUwZWZlOTlhYWM3NDJlY2FkNTNlOWNmYTRkMDE5OWRiZDIzMzNhNTY3OTJjNThjMzg3NjIxYjViMTc0ZCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAxOS1zdXBwbGllci1sb2NhdGlvbi1vcGVyYXRpb25zLnNxbCI6ICIzNGVjNjMzZGJmMzhkZmZmZDZiMzk1NGFlNzliMGVmNmY3NzFkNzVhZDhmMDQ0Mzg4MmJlNzFjYTc4YjA4NGU1IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9hY2Nlc3MvMDIwLXN1cHBsaWVyLWxvY2F0aW9uLWFkbWlzc2lvbi5zcWwiOiAiOTBhYzFkMjgxMDNmNjg5ZWRjOGQxMTk3OTIxMGNlODNjZDYyMThlOWYzNTQ5ZjM3MTUwZmQzMDdkMTY1ZTljYyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAyMS1uYXRpdmUtc29hcC10cmFuc3BvcnQuc3FsIjogImY4MGFlNWEwNmNmYzYyMWU5Mjg0N2YwYzE5N2I1YjhhZGZjYTFiMjYxZmJlYTE2ODQ4ODc0MmU4NWFkYzJiYzIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMjItb3JnYW5pc2F0aW9uLWxvY2F0aW9uLWdyYW50cy5zcWwiOiAiODgyMTFhMWM4ZTYwMWZlODFjYjA0YWQ3MzMyMWY4NjEzNWY0NTg1ZTQ1ZDNmMTc2ZjM0NTA3ZTEzNjYzMmUxMSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAyMy1jdXJyZW50LXdvcmstYXVkaXQtaW5kZXguc3FsIjogIjkzY2I0ZWRlZTMwM2MzYzEwNGViM2NmNGZkMWJlNTk4ZGVlYmUyNjI1NmYzYTY2YWNmNjg1MWIxYmNjNjU2MWUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMjQtdW5tZXRlcmVkLXB1YmxpYy1zb3VyY2VzLnNxbCI6ICI5ZmU1NmM1NGMyMmZlNTRhYTQ4Njk5NjZjZjAwZTczNDdlOGMwZDA0MGIxZDNkODExMGZjNzk1MmE3OGQ1ZTEzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9hY2Nlc3MvMDI1LWZvcm0tcmVwb3J0LWFkbWlzc2lvbi5zcWwiOiAiMjk2Y2E3ZWEzOWY2YmFlYWE5ZWE1ZGU0ODQ2YTk0NmU1ODA0YTBiYzVmZjUzZDBjYTUyY2NhYTA4ZWI5ZTk4ZSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAyNi1yb2xlLXNvdXJjZS1xdW90YXMuc3FsIjogImIzZThlYzAyY2NhZmYyN2I5OWQxYmI5NjFhN2FlM2Q4ZGY3NjYzZTVkNmNkMjBkYTZiYjA5NjQ3YzdkZmE2YzQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMjctdW5tZXRlcmVkLXN1cHBsaWVyLXJlcXVlc3RzLnNxbCI6ICI4OGM1MDE0ZGIwMjdjNDA1NjhmY2M3MzdhY2JjZjI3NzY2YmI1ZGIxYzQzNGMzMmNlNmMyMzZhZjg1OWQ5MGVmIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9hY2Nlc3MvMDI4LWFwaS1wYXRoLXRyYW5zcG9ydC5zcWwiOiAiYmQzNTM2N2YyMmVjY2IzNGRjNmM4ZjYyYjNhODJiZmM4OTQ3NDcxMTQyZmM1ZGFhYjQ1YTMyZDY3YzA3NzA3YyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAyOS1tYXJrZXQtc3ltYm9sLXRyYW5zcG9ydC5zcWwiOiAiZmVlMGY4NzM4ZjdjY2I4NDgxY2UyODk0YjZlNWE4NDc5MjI1NmQ1MjMwZWYwZWYxNTg1ZmMzNGFjODUxZDUwNCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAzMC1hc3Npc3RhbnQtb3BlcmF0aW9ucy5zcWwiOiAiNGNmNjEyNjVjYmZmNTI0NGRkNDg0ODRlMzIxZjk2OWNiMTA0NDBkMDk3ZmNjNzJkNzM1YTM0ZWE4NjFmNzRiMiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvYWNjZXNzLzAzMC1tb2RlbC1leGVjdXRpb24uc3FsIjogIjE5NmE2ZTA1NjE0MWNkYjFhNjU2MjZhZmFlOGU2MDkxYzk0ZDY0MjdkNTRmZjM2MzYzZDE5OTA1YzZkMGI4OTEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2FjY2Vzcy8wMzEtbW9kZWwtZXhlY3V0aW9uLWxvbmctcmVwb3J0LnNxbCI6ICJhMDM0YWQxZWIyMWZkM2I1NDA2MWIyYTUwNDQ2YzY5ODk1NGM2ZTgyNDY1ZDE4YjcxYjM4N2VjYjg1ODczODJmIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9hY2Nlc3MvMDMyLXJlcG9ydC1tb2RlbC10ZW1wbGF0ZXMuc3FsIjogImM2ZjVkYWNiODFlY2ZmMmI4ZDI3MGExODBlZmNiNTljNjVlMWZkZjhjYzUxMGFjZjA1OTU0NDM5MWFlYjZkYWIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2RlbmlhbC1hdWRpdC9leHBpcmUuc3FsIjogIjg4NTVlOGZhYmFhOTU3NTg3OTlhNTRmMzY2NjU0YmUxZTQ3NWQ5ZTFmOTI3MGI0NzdiY2ViZTMzZDVlYmRkMmIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2RlbmlhbC1hdWRpdC9wcml2YXRlLnNxbCI6ICJhOTY0MTE1ZjZiZjUxZTQwMzhhZDdjNjNkYjdiMWE3NDE1OTBlODY2NzJhNjZiZGJhMmY5ZGZiN2NjOWVlM2UxIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9kZW5pYWwtYXVkaXQvcm9sZXMuc3FsIjogIjA5YWNlOGYzNjIxZDMxYzRkNDExYTM3NWIxYjMxZjJmNmE0OGE5ZjUzZjg2ZGEzYjViYjRlMDViMjkyZjY5MmIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL2RlbmlhbC1hdWRpdC9zb3VyY2Uuc3FsIjogIjQ3MTJhMmNkNzA2MjE5YTIzZWNjZDNmYmY1ODA0ZjZmOGJmZjljM2M5ZjFjZDk1ODhmMTQwN2NiNmIyMDk5YzgiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9taWdyYXRpb25zL3Byb2ZpbGUvMDAxLXVzZXItcHJvZmlsZS5zcWwiOiAiYTQzZTE0NmNlZTFhZDVlNWI5NTc1MTc4MWY2OTE2OTViNjZlMDYxYjhlYjA3NjQyMjBlYmYyNWM0NGY1MmFmMyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvcHJvZmlsZS8wMDItYmluZGluZy1yZW5ld2FsLnNxbCI6ICJlYThhMjNhNGQ5ZGI5MjU4N2IxYmUxYWJkZTY3YmZhNTRjZjA2MWI3OWNlNjNlYWUwOWU5NmRiM2RhMjBlZTc2IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9wcm9maWxlLzAwMy1lbWFpbC1kZWxpdmVyeS5zcWwiOiAiZjhlOGNhM2VjZWJhYTliYzczZjg3MzEwZTQzYTkzNzY1ZDUxNmE0NTRlMDUyNzA2MDYyNjFkZWQ3OGY5NWU0NSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvcHJvZmlsZS8wMDQtY29tbXVuaWNhdGlvbi1sYW5ndWFnZS5zcWwiOiAiMWZkZmY4MmU4ZDk2MzgzMzg2NjJmODk4YzA2YjQxYzU0YmVkNmEyM2ZjMmZkOGRjNzEwYmYzNjY4N2ZlY2QyYiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvcHJvZmlsZS8wMDUtcmVnaXN0cmF0aW9uLnNxbCI6ICI3OGFmNmJmZWJmNDgzZGIyZDQ5ZGY1YTExY2FmN2ZlY2ZjNjA4YWM1NzY4NzI1ZjIwYWRhY2RjMTA3OWNlZGQxIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvbWlncmF0aW9ucy9wcm9maWxlLzAwNi12b2NhdGl2ZS5zcWwiOiAiNmRkMThhNWIwNDRiZDFlNzQ0OGY0ZWQyOTgyNzBmYTJhMzdlZGFkOGY5NDM3NDE2MGQzMzM3MTgzMjJmODlhYiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL21pZ3JhdGlvbnMvcHJvZmlsZS8wMDctb3JnYW5pc2F0aW9uLW9uYm9hcmRpbmcuc3FsIjogIjI2ODYwMTExZjk2MTU1M2VmMmM3ZDIzMGMxODg3Y2M2MGYxYmYzMjJiY2VlYjM2MjRkODgwZGRkMzM0ZDA0NGEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9wYWNrYWdlLWxvY2suanNvbiI6ICI3OWM3NTU3MWQ0NzljMjUxOTE3OTQyN2Y0MzNkNzJiMzI4YTg0YzcyNDkxMDNiNjFhNDE5YmU0MjIyN2M1YTkwIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcGFja2FnZS5qc29uIjogImI0YTdlNjk5ZWI0OTY4YTkyMTMzYzU4OTE1NDljZTY1MGMzNGYxOWM4OTA1Y2FiYzE0OTAxZGFjYjdhMmEyYWIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9wYXlsb2FkLWNhcHR1cmUvcGFja2FnZS5qc29uIjogImZiZGJlOTRiMWU3ZWYzZWI2MjhiZWQ4ZmJlNmRmYzljNzI5NzY2OWIyMTFmZTU1YjE3OGY3NDhiOWNiZDNmMTIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9wYXlsb2FkLWNhcHR1cmUvc3JjL3BheWxvYWQtY2FwdHVyZS5kLm10cyI6ICJhYzhjODM5OWIzM2VlMTQzYTQxOTE1MzBmZDdhMjM2ZjA0YjYwNTVjNDM3YjZhMzhiZjY5YTg4OGY4NmQyNjM0IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcGF5bG9hZC1jYXB0dXJlL3NyYy9wYXlsb2FkLWNhcHR1cmUubWpzIjogIjdlYWJlYTIxMzE1OGU2MTkzYzQ4MWRjYmUyNzIxYjk4ODM3Y2ZkNzI5YWUxYWYzYmFjN2QyMzk2Yzk1MGYwOGYiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9wYXlsb2FkLWNhcHR1cmUvdGVzdC9iZW5jaG1hcmsubWpzIjogIjQyM2E0ZmI0ZjE4MWVhMzQwM2MyMDVjMTRhY2MwNmQzNGEyZDhhNjI3ZDNjYzc5MTgzYjk1Y2MzZDZhN2QyMGEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9wYXlsb2FkLWNhcHR1cmUvdGVzdC9wYXlsb2FkLWNhcHR1cmUudGVzdC5tanMiOiAiNzNlMGZkMmI3MjI0NTA3MmY1YTM0YzI3N2Y0NWRjZmE3Mzg1NTE4ODBjZDQzMzkwOGJjYzRhMzNjMTI3Nzg1OSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3BheWxvYWQtY2FwdHVyZS90ZXN0L3B1YmxpYy1wYWNrYWdlLnRlc3QubWpzIjogIjIwMTNhNGRmZDRkNDVlMWI2MTFlNzhmNDI1NzZkYWJjYjhhYzYzMjVmOTllYTI1MDllOTlkOTA3ODkxYTNhNmUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9yZWFkb25seS1taXNzLXJlcG9ydC9SRUFETUUubWQiOiAiMTUxMmEzMWVjM2QyYWY5MjhiMWM3N2VhNWEyNmUxYjA5MGY0MTc1ZTYxNDMwMmViOTRkNTlmYjIxNWM1ZGRiYyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3JlYWRvbmx5LW1pc3MtcmVwb3J0L3BhY2thZ2UtbG9jay5qc29uIjogImJjYmRjMWZiZmFiY2YyMDk0NDQ1YWZjZjFlMTA3Y2U4ZWJlMTFlMzlkZTFiMDFlMDY0NWI4OGE2MjMxMGRjNTQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9yZWFkb25seS1taXNzLXJlcG9ydC9wYWNrYWdlLmpzb24iOiAiYzc5NTJjYzA3YTBkZjk3OTRiOTYwMGZhMjlkNGRjOTE0MTQ0MjdiZjE2YjE4MGYxYTY0NDZhZDNjZTdmOTdkMyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3JlYWRvbmx5LW1pc3MtcmVwb3J0L3NyYy9yZWFkb25seS1taXNzLXJlcG9ydC5kLm10cyI6ICI4NDkzOWUxMzI3ZjcyNjA1MjNmMzlhN2Y4MjM4NWY2Mjg1MDEzZjgwMTNjMGZkOGIzMzY3NWNlNjc2NDE4NDkzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcmVhZG9ubHktbWlzcy1yZXBvcnQvc3JjL3JlYWRvbmx5LW1pc3MtcmVwb3J0Lm1qcyI6ICJlZDAzMzdhY2I2MGIzMzRmYWVmNjAyNzNkOTkxM2NmOWM3MWM3MzFmYmM3ZWE2YjJiZjc1Zjg1ZjJlMGQ5YjNkIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcmVhZG9ubHktbWlzcy1yZXBvcnQvdGVzdC9yZWFkb25seS1taXNzLXJlcG9ydC1wb3N0Z3Jlcy50ZXN0Lm1qcyI6ICJmNTM1YzljNmMzN2E0N2RiZGFkNWU4MDNkOWVlZjYzNGRlYTBiZmY2YWIwNzI1NTliZWE3ODg4YTFiOGNiOTZlIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcmVhZG9ubHktbWlzcy1yZXBvcnQvdGVzdC9yZWFkb25seS1taXNzLXJlcG9ydC50ZXN0Lm1qcyI6ICJiMTQ4NmYxNzc4ZTM3ODJmNzJkMzUyODE1YmEyYzQyNzFkYWY4MzlmYzY5OWQxMTA2OGRjMGY0ZDlkMTkzNDE0IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcmVhZG9ubHktbWlzcy1yZXBvcnQvdGVzdC90eXBlcy9yZWFkb25seS1taXNzLXJlcG9ydC5tdHMiOiAiNDY2YmJlMjcwMzk0OTU3YTZhOGQ4NGVkMTNkNGRmZTFjZTZhODMzNzc5YjBkMGI3NzgxMjQ5YzYzZThjNzQ0ZSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Jvb3QtYXRvbWljLWNsYWltL1JFQURNRS5tZCI6ICJlMDhkNWM2NGU3OGMwMmQ2OWU0NmUwNTlmYTBjMjE0N2UxOTk4ZTUzZjA1ZTk2MDdiOGNkZjcwY2E2MDcwMjI0IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcm9vdC1hdG9taWMtY2xhaW0vbWlncmF0aW9ucy8wMDEtcm9vdC1hdG9taWMtY2xhaW0uc3FsIjogIjFjMTc4NGIzYzkyNzUzY2NjMjhmN2MzNGFmODllMjZmMTc4NGE2MzI4NTlkNWRiZTQ1YTlmNWYzZDA4ZjZjMGQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9yb290LWF0b21pYy1jbGFpbS9wYWNrYWdlLWxvY2suanNvbiI6ICJlNTM3ZmVhOGRlYmNkZGY2OGIwYjQ3OGFhM2EyZTlmMjQ4ZTRhNmMwOGM3Y2Y2OGQ1YTA3YjA4ZGYwNjI0ZDc4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvcm9vdC1hdG9taWMtY2xhaW0vcGFja2FnZS5qc29uIjogIjU1ZmQ2NzBjZGMxOGY0YTM3NjRiZmE4Njk1OGFmNmRkNzI3M2Q0Y2RhOTBlMGY2NjQyYTg2NzhiOWU3MjlmODIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9yb290LWF0b21pYy1jbGFpbS9zcmMvcm9vdC1hdG9taWMtY2xhaW0uZC5tdHMiOiAiOTU1YjJkNjA3NmE4ZTVhMzRhYzZhZGQ2NjkyMGZiNmQ0ZWMyN2RmY2NkMWU1MzA4OTMyYWU5YmZlZjFjMmQ3NSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Jvb3QtYXRvbWljLWNsYWltL3NyYy9yb290LWF0b21pYy1jbGFpbS5tanMiOiAiZmFiMTc4MDg3N2Y2NmJhNTgyYmU3NGJkMzk0NDY0OTYyODYyNGJmY2M2Mjc1NGIwMjU2Mjc1MjM2ZDk2MDM5OCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Jvb3QtYXRvbWljLWNsYWltL3Rlc3Qvcm9vdC1hdG9taWMtY2xhaW0tcG9zdGdyZXMudGVzdC5tanMiOiAiMmE1YjFmZWI4MWY5OTA2MWU1MDY5ODU3YjVkOTJkZGViOTliNzdkMDBhM2E1NzZjYjNjOGNjYjUwMDAzNGI0OCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Jvb3QtYXRvbWljLWNsYWltL3Rlc3Qvcm9vdC1hdG9taWMtY2xhaW0tdHlwZXMubXRzIjogIjQyZDMzZGY3NzViYTBmMGI3Y2VjZDYzYjcyNGJiYThiZTdkODU2MGFlM2NiNDljNjg2OTc2OWRkYWM3ZjQ4ZmUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9yb290LWF0b21pYy1jbGFpbS90ZXN0L3Jvb3QtYXRvbWljLWNsYWltLXR5cGVzLnRlc3QubWpzIjogIjIwOWFhOTdjNTgzM2QzOTM3MTQ3MGJjZjg1Y2EyMTdmOWJkZWI0NTFiMzFiZDc5NGUyZTI0Mjc0NWZmYzFiYzAiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9yb290LWF0b21pYy1jbGFpbS90ZXN0L3Jvb3QtYXRvbWljLWNsYWltLnRlc3QubWpzIjogImY2OWJlYmY5YmY5YzE1ZmFlN2E3M2Q4NmEwZGYyZjNiYTRhOTcyYjAzMjUyMDBhZWI0YTBiOTJlNDdlY2MxOTEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvYWNjZXNzLXN0b3JlLmQubXRzIjogIjkwY2I3Y2ZiMGFhNjQxMzM4MmE3OTM2Y2Q5MDAxZDUzM2I0NGRlNzBlNjIyYzdlNTBmYmFhYmVlM2VhNTRjZDEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvYWNjZXNzLXN0b3JlLm1qcyI6ICJmMWU2YzM4MmU0ZDkxZDhhYzdmMzY2ZTc1NWFkOTE4ODU3YzcxMDI2NWI2YmEzYjIyZGRmZDg3NzllNWIwOTM0IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2Fzc2lzdGFudC1vcGVyYXRpb24taG9zdC5kLm10cyI6ICIzMmI1ZTc2ZjM1MDI0Y2FjZWE1YTJmMzgxNGI4YzlkMDEwNzA1NGY3MTM5OWVkN2IyNDIwNDE5NTM3MzUzMWZkIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2Fzc2lzdGFudC1vcGVyYXRpb24taG9zdC5tanMiOiAiNzc2NjI0YWFlNjIwYTViNjU1YzFlOGU2MjhmMzllNDg4OTM3MjI3YWQyNWJkODYzYjdhODdkNTRmMTYxNzdiYyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9hc3Npc3RhbnQtdXNhZ2UuZC5tdHMiOiAiOWFlZGQ0NWZjY2NhMWFhNTEzNjRmZjM0ZDE0N2U0YmU0ZjRmNzU2Mjk0NWNlMzE3ODdkMTlhMTNjMGI2NTA0ZSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9hc3Npc3RhbnQtdXNhZ2UubWpzIjogIjg5YWViMDM1YTk2ZjVlNDI1YzY5MTRjMWYxNzRjZDE2NjJjOWM5NGIyZjE2MWRiMjlmNjBiMDkzZTFmMjE4OWIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvY2xlcmstY29uZmlndXJhdGlvbi5kLm10cyI6ICJmODFhZjUxMTVkZjcwNTRiYjEzMWVjOTVhNjNlYjdjYjYzMTY3NDQwNTJmZWE4MDk4NDkyZTc2MmNhYTQ2ZjA4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2NsZXJrLWNvbmZpZ3VyYXRpb24ubWpzIjogIjFjOWI2ODg5NjBkNmZhOWExODc1MTk1Y2FjNmQyZDlhOWMwN2EwM2M0MWYzN2M1NjYyM2E0MTc5YjM1MTcxZTIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvY3VycmVudC1odW1hbi1yZWFkLmQubXRzIjogIjBiMzg1OGUyMTc1MTE1MjJhZThiZTJkZjViOGZmOWY0MzNjZTM2MGM0MzUwNTZhZTRlZjcwNTU2MzFmOWYxN2QiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvY3VycmVudC1odW1hbi1yZWFkLm1qcyI6ICI4MWE4OTc3ZTExOWQxYzg0NDgxMmM2NTk4YWM3OTAyNDUzMDgzMGUzZWFlZDVlNTdjYmZhMmE0NWY0Mzc5MzI1IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2RhdGFiYXNlLWxlYXNlLm1qcyI6ICIwZDZkNjM2NmVhMTJiNDhkM2YwNmNiYWZmYjVmMmNlNmIzZGFjZGI0NjE3YWI0MWUzNDZhZTI4MzQ0Nzc0MTgzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2RlbGVnYXRlZC1qb2IuZC5tdHMiOiAiYWQxOTM4MTYyM2QyYThiZDMxYmFhYzlhMmJmYTY2NzAyNmU3OWJmZmQyYWIzYzZiZjk3YjU4NTM4OWQwMTJjMiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9kZWxlZ2F0ZWQtam9iLm1qcyI6ICJjNDAyMDZiMDNlMjRlZTFkMmI3MTlmZGE0YmQzN2Y1NzNmNmU1NjhkZDUxZjk3ZmI2YzliMmEzY2RiZGU1NzcyIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2RldmVsb3BtZW50LWNvbnRleHQuZC5tdHMiOiAiNWI5ZjhiZGU0MjhmYThkZDY1YjdjYzUxNWYyYjJlMDQ4NWQ2YWNlZDQ3MDlmMjU3ZTIxNWFlNzI0ZTk5NzVhNCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9kZXZlbG9wbWVudC1jb250ZXh0Lm1qcyI6ICI3YjgyZTVkM2ZlM2ZjMGUzODI2YzZiMTY1YzliY2RkN2IxZmZkNTUwNWExMzgwZTNkYzZhODZhNWJjNDgxMDEzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2RpYWdub3N0aWMtcGhhc2UuZC5tdHMiOiAiNTE0OTdjZmE1NDhmN2E0ODc2YzQ4ODRiN2IxMzllOTA3ZWU0YTg1MjZjZTM3YTQwMGM5YmZmNmQ0ODM3NmVhNyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9kaWFnbm9zdGljLXBoYXNlLm1qcyI6ICIwMzE3ZmE3ZWYwZDk1Yzc1NzRjMWIwMTQzMDk0MDEyZjc1ODc2ZGVlMGIzZmNkNDYwMmVlMWExYTE3ZjJiYzA3IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2VtYmVkZGVkLWNoYW5uZWwtY29yZS5tanMiOiAiMzM3NTMwZWE2ZGYxMzg3YjkzODMwNjVhYzY1YjhmNTVmOTBhZmFhNTk4Zjg1ZWM5YWQxNjI4NDgwMzM1OTExYSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9lbWJlZGRlZC1jb21tYW5kLWNoYW5uZWwuZC5tdHMiOiAiZDEzNzk2NGJjMGNhODZhYjM5MDgzMTNiMDgzN2E1ZjNlYzNiNGQ0NjFhNjc0ZTEwMjljMzdiMDQwYTczMzM4OSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9lbWJlZGRlZC1jb21tYW5kLWNoYW5uZWwubWpzIjogImVhNjdkN2QwZWQ5YmRjZDU3MzllNmQ0MjQ5M2UwNDU3Njg4YWYyYzlkODdkYjE1M2Y2ZmVmY2JlNWJiOGRjNzgiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvZW1iZWRkZWQtcmVhZC1jaGFubmVsLmQubXRzIjogIjc5Y2QzMmU4M2NmYTE5ZTEzZmMzZWJmZDg3NGNmMGI0NWNkZTUzMjEzZDRjNTQzOGM3YTYzY2JiOTlhNWNjYWEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvZW1iZWRkZWQtcmVhZC1jaGFubmVsLm1qcyI6ICJkMTM0MDQxYzE5N2E3ZmIzYzc2NTM4MTBjMThiMjdjNjVlMDAxNzMzZjE1NmNkNDg5ZWNjMWVmN2IyZmQ1YTg5IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2V4dGVybmFsLWNhbGwuZC5tdHMiOiAiMDQzYzQzY2U4MDI3MzA1ZTM2YTliOTY4NGJiOGIzOTBmZmNlYjgxM2EwOGNmMDdiOTc2MTRkMjM2MTU0NWJiZSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9leHRlcm5hbC1jYWxsLm1qcyI6ICI3NjgxZGM5NTIxZjkzYzg3NjlhOTQzZjY2YjE5MjU1MGM2MGU0NjY1ODkwM2I0NGQ5N2FjYTAwNzY0NWM0M2E4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2lkZW50aXR5LXByb2ZpbGUtc3FsLm1qcyI6ICIyMGIwZDNlYmViMmZiZTNiMzdiNWMyZGVhYjc1ZTIyNmQyNTAyNzViZTEyNDlkZTIwNDA1OGU4YTc5MzBkMjU5IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2lkZW50aXR5LXByb3ZpZGVyLmQubXRzIjogIjFhOTFlY2NjZTIxYmFhMDYzY2JiNTA4ZjFkZjM0ZDE5Mjg3ZDQ5ZTA1ZTMxODJjZGEwZmIxZjY0M2VjMTU3MzQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvaWRlbnRpdHktcHJvdmlkZXIubWpzIjogIjFmYzQyOGExNDE5NjUwOWE2NDkzZDk2NDA0ZTVmNGMzZmY5ZmMwZmRmZGNlY2ZlYmNmOGYxODM5NGU2YTY4YzMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvaWRlbnRpdHktcHJvdmlzaW9uaW5nLmQubXRzIjogIjc3YWQzMzEzZWJiMzM3YTM3ZTFkZGI0YWYxNWVkNmVjYmFkOGZiMTk4ZjVjYmNiYmE1N2JhNGZiMjYxOTYyODkiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvaWRlbnRpdHktcHJvdmlzaW9uaW5nLm1qcyI6ICJlNjA4MjcxOWRjMjc0MDUxMDAzMjZjZjI4NWYxZDIxNmJhMDhlMmU1OWVmODBiOGZlNDJlZmY1Yjk1YjdjNDViIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL2lkZW50aXR5LXJlbmV3YWwuZC5tdHMiOiAiOWQ0ZmI1N2IxNzRmNjRlZTIxZmJhMTNmZjllOGY1YTA3ZjJhNDZkNDQ3MjVjMDgyMGViNTZhZjZjMTQ0ZTRkZCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9pZGVudGl0eS1yZW5ld2FsLm1qcyI6ICIwMWU4NjkyNTBmNWJhYjNjOWIxMGZiYzZmMjVhZWYzZjdjMDZhYThlODU3MmIzNTU5YTY4MTczOTYwNzMxOGNhIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL21vZGVsLWV4ZWN1dGlvbi5kLm10cyI6ICIzNDc4NjQ4MDJiMmFlMzYxZWQ1MGIwOGVhNTVjZmIyYWQyNjg4YTY3MmViMGJjNGZjZTI5YWQ2OWEwMjYxNGYxIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL21vZGVsLWV4ZWN1dGlvbi5tanMiOiAiYmFiNzI5N2Y0ODM1YTNjODdkNTgxZDJiOWM4ZjU0Y2MxNWMzZDliNWU2MjlkMGU0M2Y3ZGUzYTk3ZDFkODRlMCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9tb2R1bGUtc2NvcGUuZC5tdHMiOiAiMTIzZDRiMDg4NjRhY2JiMmRjMjUwOWYzZmJhZDIxZmQ1MGYxYjVkMGU0MmNhMDBmNmYyMWIyMjc1ZDI4MGRiNiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9tb2R1bGUtc2NvcGUubWpzIjogIjBkZDVkMDBkYzE1NzFiMzcxMmZiZTQyZDA0ZmJhZGE3YTY1NWJmMjlhZjJlODlmZjM4MTJmZjU3NWFjM2Q2MjkiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvbmF0aXZlLWV4dGVybmFsLXRyYW5zcG9ydC5kLm10cyI6ICIxNjVhN2VhMDcwM2VjMzFiMWFmODllZDhiOTgwYTIxNWRkZWUyZmIxODFkYmJlMTQ5OGE1YmVhNzdjYmQ0NGRhIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL25hdGl2ZS1leHRlcm5hbC10cmFuc3BvcnQubWpzIjogIjA5YzY1OTU1MDBmNWIxMGZiZjE2YjU3YjQ2MGMyMDY0ZmU1NzNiZjZmMWUxYjc1NGIzYjM5YTllNTNlNDBjOWIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvb3BlcmF0aW9uLWNvbnRleHQuZC5tdHMiOiAiMmExMjcwMjBjZDNjMGMyYzNjMTcwZmE4ZWIxNDUwYTI3YmMzNzc0YzAzODE1NzI1ZTU0NTRmZThlODM4OTQ1YSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9vcGVyYXRpb24tY29udGV4dC5tanMiOiAiZWYxMjJkOWVkNTg0OGZmNzY1NWJhOTdmYTY1YzM0MTAzZTY5MjMwYzAxMjEwMjUwZGQ5NmFjMWQ0M2RmNGI3MCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9vcmdhbmlzYXRpb24tcHJvZmlsZS5kLm10cyI6ICJlZjBkMmZiZGZhNGM1NjkzMGJjYTA4ZmRjNGNiMDcyZWQ3M2ZhNDFhY2I3NDhjNjJkY2Q1OTQ5ZGUxMTc1MjNkIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL29yZ2FuaXNhdGlvbi1wcm9maWxlLm1qcyI6ICJlNmUwZmI4Y2I5NjEyOWIwOWRiYTE4MTkxNGJmMzUzOGI2YmNkYzI2MGVmMGY4ZGE2MzE5MmUwNGI0MDEwZDYxIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3BlZXItb3BlcmF0aW9uLmQubXRzIjogImEzZjZkNjQ2M2JjNTA4NDc1Njc0NjY3ZjNhYmI1YjEzNmExY2I0ZDJiMGJiYWZhMWM0ZWI1OTc0YzkzNWY2YjUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvcGVlci1vcGVyYXRpb24ubWpzIjogIjMxNjI4MmYwYjliNzZjOTI3NDI3YzYyY2RiZDJkYmRhMmM5MTc0NTdkZmQ5MWUyODBlNjUyYjg5YmRlMzZhMTAiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvcGxhdGZvcm0taW5nZXN0aW9uLmQubXRzIjogIjQzMzUwNzBjYTAxMjE2YjVjZTY1MTI2NGY3MjMyOGIyNDQ4M2Q2NmE4NTBmZWZmYmY3ZGZlMTRmNWI0MTYxZDAiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvcGxhdGZvcm0taW5nZXN0aW9uLm1qcyI6ICI0MTU5YmNkMmJkYzZkZTdlMzJlNTczNDYxYWMwN2Q3MzU3MmQwYWI5YzRkOWJmNmFhZmMxYjNmZTQxMDM2YTFmIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3ByaXZhdGUtb3BlcmF0aW9uLWhvc3QuZC5tdHMiOiAiMjQ4YTNiNjBmNTI1YWZiMTAyYzdhYWFmMjMwYzZkMTBmZGU2NzkzZGNiYjcxYzk0ZTFmOWI5ZGI5ZWU1Nzg5NyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9wcml2YXRlLW9wZXJhdGlvbi1ob3N0Lm1qcyI6ICI4ZGUwZGIwZDVjYzJlMGU1ZmQwZmRhZjA1ODNjNGJiMWQ4OWZiYWViMzE3MGJlMzNhYTczMjcyMDU5MWUyMDM0IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3B1YmxpYy1yZXF1ZXN0LmQubXRzIjogImM5MmE2ZmFhMjc2NGViN2Q0MDY3MTk3MWFiYzUzMWNmNzJiOTJmMWMxMmQ3NGYzMGJlM2Y0ZjU0YzYzMjcyMmIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvcHVibGljLXJlcXVlc3QubWpzIjogIjdkMjNjYmU5ZWU1NzQyZjkzMDVmZjRjOTdjNzYyNTRlYTFjYmE1NWRkNjQ1OTQ4NjRhNTUzNmIyYmVhMWRlNmIiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvcHVibGljLXdlYi10cmFuc3BvcnQuZC5tdHMiOiAiOWQzODY4OTVlODAwYmY1ZmM0MjEzNWQ5ZTBkZDE1MmU1NTk2Yzg2OTM4OTU0ZTQ3YzY5NDUwOTEyMmVlOGYzNSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9wdWJsaWMtd2ViLXRyYW5zcG9ydC5tanMiOiAiYmEzMmRkNGNjOTdiN2U2ZGU5MjkwYzEwNDcyNDJjZjc5MzQ4NGUwM2U1ODE3YjViMzAxNzU5YTU1YmYyZTljNyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9yZWN1cnJpbmctam9iLmQubXRzIjogImE2MzMzY2RlMjE3NTk2YzRiOTU3Y2ZhNjIwNTJjMTA5OTExZjhmMzBiN2MzODNhODkyMTgwYWE5ZDhmNjY4YTQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvcmVjdXJyaW5nLWpvYi5tanMiOiAiMzU1Nzc1NjdlYjJlYWQ4ZmZjNzUxYzAzNzk1ZDUzNWQzMDJkZDYyMzE4MmVjMjIwMjQ0MjI5MWVmZmJhMjkxYiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9yZXBvcnQtYWRtaXNzaW9uLmQubXRzIjogIjM5N2Y4Yzg2MWU4NTIxNTU4N2M0YmM4OGU2OTY5MDhlYzBkNGY1MGNhNjkxN2NkMmU3NGY2ZGY5MTYzMTAwYzUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvcmVwb3J0LWFkbWlzc2lvbi5tanMiOiAiNjA3NTI2MzU2NjFhNjBmYjFmYzE4ZjQ0NjU2Y2ZmM2EzMDUyYjY0ODhkNGNlOWJlOTRlMjc3OTY2ZTZkMTBhNyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9yZXF1ZXN0LWNvbnRpbnVhdGlvbi5kLm10cyI6ICJhMmQ1ODdhMzQ3NjZhM2QzZmQyNzgzODI2MWVjOWQwYTI1ODI1MmZiZDgxZTRjNmQxMTZiYzRkYmIyYWZhNDVmIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3JlcXVlc3QtY29udGludWF0aW9uLm1qcyI6ICJhNmZmMjc0ZDRmNzgwZjk2MTc4OWJlOWJmNGU4N2IwN2RiMGVlOTMzNWUwYWNmZjg2YmZmMTNmMGMxNWI0ZWQ4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3JlcXVlc3QtaW5zcGVjdGlvbi5kLm10cyI6ICJkY2Y3MzM1YzM0ZTk0MzdmZDYzYzQ5MmIwYWYwNDU4YmIzNDYxMDRkNWFmMDdmMzI0MjFlODE4MWI2ZWY5MGY5IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3JlcXVlc3QtaW5zcGVjdGlvbi5tanMiOiAiOGEzMDA2YzgwYmUyYmE4ZGYwMzU3NTkyOTgxYWI2ZmQ2YTkxNzIwNjdmZjNjMTZkMzAwYTBiNzZhYWZjOGM1OSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9yZXF1ZXN0LWxlZGdlci5kLm10cyI6ICI2YmM2Nzg2ZGRlZTBlNWI0MTA5NTkwNjFhN2JmNDQ2NGY3YTRlY2E1ZThjODg3NzMxNjkzYjM5ZjE1NDc4Njk3IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3JlcXVlc3QtbGVkZ2VyLm1qcyI6ICIwNzExOGU2ZTIxYWU3MDc0YzdmMDFhY2E4MDBkNTZlOWFhMDQ2NGE1MWM3Yzc1NjJkNjQwY2IxNjg2NGMwZjQxIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3JlcXVlc3Qtb3BlcmF0aW9ucy5kLm10cyI6ICJkZjk2YjRkYTBmN2Y5MmY2ZDJlNmQ3MTA0NTEzMjViMjFiNjAzN2FiNzAxZGZjOWZhNGU2OThmNjM1NTlhZGJkIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3JlcXVlc3Qtb3BlcmF0aW9ucy5tanMiOiAiNWYxNTdiOTJlNjMwZjFmMDcyMGUzYzkyMGRhZDU1Njk2MzY4MDU4ZmExZTRkNjU3NDE3OGJjYjkyNzE5MmM5ZiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9yZXF1ZXN0LXdvcmsuZC5tdHMiOiAiMTQxMzc0MWI2N2UyMGUxMWVjOGUyNjc1NWUwNTQ4NTdhYjJkMGVmZWE5MmE5YTY1ZjgzOTUxNmFjYmYxYTFiOCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9yZXF1ZXN0LXdvcmsubWpzIjogIjQ1ZTg0OWIzYmI0YmQxYzUwY2QwZTEyOTY1ODhmMmRlNjU2MmM5YWIwY2JjZDk5ZjNhYjk4OTU0MGY1ZmQ3M2IiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvc2cyLWRlbmlhbC1hdWRpdC1yZWFkZXIubWpzIjogIjkyNjI1YWY3ZGI4YWRhMjVlODIyNmY0ZjMxZGI1ODQ1YmNhMmE5MzE1MWIwMjMyMzI1Zjc2ZDY4ZmFlODgxNzAiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvc3VwcGxpZXItbG9jYXRpb24uZC5tdHMiOiAiNjI3YTgwOWM3Y2NiMDEwNGNhMzdjYjZmOTNiOTU5Y2IwOWE0NThhZDI5NTAzZjY1MThkNWJhZjI5OTgwODRiNCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9zdXBwbGllci1sb2NhdGlvbi5tanMiOiAiNDFmY2Q1NGQwM2JiZjQyZTdkNDQ4ZjM0YWI2M2I2YzA1NGUwMmIxODI2NmJlNWQwYzBlNGNhZmMwNzExNDYxYiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy91c2VyLXByb2ZpbGUuZC5tdHMiOiAiZWNlN2FhYTA0ZDkxMDBmZDQzNzkwMzg5OTU0NTRlM2EyYjQ2ZGE5ZDIxYjdkZWY5OGFjMmJiNTgxN2I2Yjk0YSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy91c2VyLXByb2ZpbGUubWpzIjogIjk5MzM4ODdjYmZhYmFhNWM3MDllMDBkMDEzMjc0ZWIwYWQzNDRlNTYxOTI0NTZkNWU5YzYyMmM0NjEyMDIzNDciLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvdm9jYXRpdmUtZGljdGlvbmFyeS5tanMiOiAiZTc2N2FhYWFjYjAyMGI5NTliYjE2MjIxYzFjNzBlN2U3OGJiYjM0YzFlYmY3OTNlOTZhNGI0Y2QxZTAxYWQ0NyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvYWNjZXNzLXN0b3JlLnRlc3QubWpzIjogIjg3ZGZhYWVjNjZiYjI3MmIyMTRmYzNiMTg5ZmE4NzRhM2JmZWM3YjRmOTU5MmFkYjZlMzYxOTdiMzYzODFiNGUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2FwaS1wYXRoLXRyYW5zcG9ydC50ZXN0Lm1qcyI6ICJmY2Q0YjYyMzhkZjMzZjZkNDE3MzA2NDZmNWVlOWYxNjc4YzdiMDhhNDE2ZTg2MzhhZGVjNjM1NjU4NGY1OThiIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9hc3Npc3RhbnQtbmF0aXZlLXBvc3RncmVzLnRlc3QubWpzIjogImQxNTZjMGVhNGZjMDA3ZGM3MmVmYTRhOTE1ZDJjYWExOGE3ODMyODA2M2FhMGUyYjA4MDgzMTRjYTVjMzJlZmYiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2Fzc2lzdGFudC1vcGVyYXRpb24taG9zdC50ZXN0Lm1qcyI6ICIwZjVjMWQ5YmFjNzM5Mzc5YjQxZjc4MzdiYmNkYzYxYzUwOTYyZDdmNWZhNjM2MDM1OWUyZjZiNmU5MzIxZmY4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9hc3Npc3RhbnQtdXNhZ2UudGVzdC5tanMiOiAiOWJjOTViMWJkNmZkZDJhY2I4ZGU0YTY2MGY1Zjk1YTE0OTUyMGNjOWFiODFiZjFkMGFiNGZlYjJjNzQ3YTJkNiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvY2FsZW5kYXItY3VycmVudC1lMS50ZXN0Lm1qcyI6ICIxNzVlNGRkM2JkNWFmY2Y2OTc4MmQ3OTNkODliYTk5NmEyNWI2OTI4YzIwZmNhZTZhYzE4MzY2NjNlMjI5NjA5IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9jbGVyay1jb25maWd1cmF0aW9uLnRlc3QubWpzIjogIjZlZGRmNjFhN2RhMzA5NTAzMjkyMmFiMTk5OGM1NWZhOWY1YmMwNzFiOTgxOTlhMjJhMTMwNTQ0NjE5ZmQyYzgiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2NvbW11bmljYXRpb24tbGFuZ3VhZ2UuaW50ZWdyYXRpb24udGVzdC5tanMiOiAiMmM2MmYxMTFiNTY2ZjI3Yjk3NWMxNGNhMDMzMGM4MGY4Zjk1Mjc0ZWFlNmFjNDY5ZjAzMmQ3MThlOTYzMzk4NiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvY3VycmVudC1lMS1hdXRob3JpdHkudGVzdC5tanMiOiAiMzc5MTE0ZDIwZmYzN2IyOTgyODA1NzUwZTk3MTJkNjc5Zjc4NjBhYzFhODhlNTEzNDBmMmVjYWVlYTZmNjViZCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvY3VycmVudC1odW1hbi1yZWFkLnRlc3QubWpzIjogIjhkZDlkNDFhNDNjZmRjNTJkM2IzM2IxMWIwZWNjZGQ1Y2ZiMWQwMDJjOTdjMDJjNTAzZmNmMWZjODQzMDQ2ZTQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2N1cnJlbnQtd29yay1hdWRpdC1pbmRleC50ZXN0Lm1qcyI6ICI2NThiZDUxNWRhZDllZWM1Y2Y0YTNiNGRhNzMwYjNiNWI1MDE2YzE4ZWMxNzIyYTc5ZDBlOWIwOGJjOWZjNjk0IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9kYXRhYmFzZS1sZWFzZS50ZXN0Lm1qcyI6ICIzMGZkODQ0MWY3MDQwYmMzZDUxM2FjZTRkNWRmMzZjYTEwZDU5ZDIzZGZhNDAyZmQwY2VmZmNkYjU0Y2JhZmE4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9kZWxlZ2F0ZWQtYWNjb3VudC1yZWNoZWNrLnRlc3QubWpzIjogIjkwNTk3MGVkMTY5YWNmYWFmMDI4MWMwODVmZDNhNGU1MmY3OTEyMTdiNWQ3OGY5NDRkYTg1N2ZmYWVmMmYyMmQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2RlbGVnYXRlZC1qb2IudGVzdC5tanMiOiAiZjMxOTYxY2I4ZTAxOGIyN2ZhZjFiNTg2NTE3MGE0NGYxN2I4MzdiNjM5Njg3ODQyMDA2OGYyZjI4ZWI3NzY1YyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvZGVsZWdhdGVkLXByaXZhdGUtcGhhc2VzLnRlc3QubWpzIjogImE0NDgyZDBlYjQ2M2RiMGM0MzMzYjUwM2I0MGFlMzMyYWRhMmM5MGIyOTc0YjEzM2Q5OTU1ODAwZjJjYjk4ZjMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2RldmVsb3BtZW50LWNvbnRleHQudGVzdC5tanMiOiAiZjRlYzZhMGQwYmI0MTgzYjQ1NjhhMzMxYjdkODc2MGExYzcyNGRmNDBkMzM1ZjNlMThkZWUzZTc2YzkyZmIyZiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvZGlhZ25vc3RpYy1waGFzZS50ZXN0Lm1qcyI6ICJkNGQ0NDZkYTVjYjk4YTIwOGEwNWZmYWFmZjJkZjRiNGM4MDViN2FhMjAyZDQwZGJlYjNjYmRlNGNhYzE5YzFlIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9lY3Itc2VydmljZS1jb250aW51aXR5LnRlc3QubWpzIjogIjE3NDA4YjNhMzgyNTRjZGNmN2RmNmE0YTY3MTA2OGZkYmQ5MjMwMWFmMTU0NTA1MWMxNzA1ZDBiYzY5NTQ2MzkiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2VtYmVkZGVkLWNvbW1hbmQtY2hhbm5lbC50ZXN0Lm1qcyI6ICIyZGY1YzE0ZmVkOGRlY2U4MGZiZTA4YmRiNjcxNjE1Y2RlYTRhNjc5OTU5N2ZlMmJjODU0MDQ2MmY3MzBjN2E5IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9lbWJlZGRlZC1yZWFkLWNoYW5uZWwudGVzdC5tanMiOiAiOWU2ZmNkYThjNDg0NDY5NzQ4ODg2NjkxMGQyZWIwNjM2YzgxN2FjM2JhMzkzM2UxZTE5ZjQwOGNlYzA2OTA1MCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvZXh0ZXJuYWwtY2FsbC50ZXN0Lm1qcyI6ICIzMTA3ZjU5YmRmMTUxOTg0NDg4OTRmMGYyMGY0Yjg2ZmRkNTM0MDI4YjkxZDFjZTk0YTIzNjk2YjM0NjY1NGExIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9maXJzdC1wYXJ0eS1zb3VyY2UtYWNjZXNzLnRlc3QubWpzIjogIjI3MjkwMjZhODBiNTU0NzhkMjI2MjdiMzUxZDMyNTllMmE4ZDJjMmM5MWRhYWVhNjJkZTY4NDNkOWM5ZGY4YWMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2ZpeHR1cmVzL2NhbGVuZGFyLWN1cnJlbnQtZTEtcG9zdGdyZXMubWpzIjogIjBlMmU0ZDQzMGY4MmI1M2RjMmEyOWZkNWNhYjlhNzk3ZGU4OWZiMmYzM2U2MjY5MDYwZWQ5NTliZDk0ODVkNjQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2ZpeHR1cmVzL2N1cnJlbnQtZTEtYXV0aG9yaXR5LXBvc3RncmVzLm1qcyI6ICI5MDY2ZTEzMzRlOTRjYmY3OGM1ZDEzZGY5MTU5YzdmYjEyMmU0ZTI1ZTEwZTIzMzhhYmZmODBiYzQ4YjhiODRhIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9maXh0dXJlcy9maXJzdC1wYXJ0eS1zb3VyY2UtcG9zdGdyZXMubWpzIjogIjY5NDJlMjA3OGM1OTI4MGI5OTdmMjcxODMwMjM0ZTA2ZWJmNTZjMzMwNzdmMmQ3NjQ1MzU4NDM3NzRlZWI3ZDYiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2ZpeHR1cmVzL2lkZW50aXR5LXByb2ZpbGUtcG9zdGdyZXMubWpzIjogIjM2YTY2ZmQ1YTQ2NDFlMmQ5ZGExZGY4Mzg5MmM0MjRjMDE4N2I3NjE3ZDA0Yjk0M2JmMTdiOWFhNDczY2FhMTUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L2ZpeHR1cmVzL3N1cHBsaWVyLWxvY2F0aW9uLXBvc3RncmVzLm1qcyI6ICI3ZjdlZjIxOWM0NWQ0MmQxOTFmOTBiY2ExMjNlZGQzYmQzNTVkMzgyYzg1NjU5ZmFjYjBlMjY4ZmU5ZTgzMzZmIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9pZGVudGl0eS1lbWFpbC5pbnRlZ3JhdGlvbi50ZXN0Lm1qcyI6ICJlZjU2NWViYjNjZGIxMmNhMDUyMjI4OTBlMDQyYWNiNTZiMGI3YjIzOWM3ZGI2MWM2ZTU1MDRiOTQ2NGYyMTY4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9pZGVudGl0eS1wZWVyLXJlYWQudGVzdC5tanMiOiAiZWI2NDQxNDdjODRiNDhkNDc2MDM1YTllZGJhN2E4YjNmMzM4OWZmYmMzNWRmYmM0NTdmODNiNzc2NTIzY2IyYSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvaWRlbnRpdHktcHJvZmlsZS5pbnRlZ3JhdGlvbi50ZXN0Lm1qcyI6ICI3NTNiNTIzOTM4ZWRjMjI3YmY2YjUyOTg2NDk0YzhjMzU2ODY3YmFkOWIxOGY1M2M3MTI3OWE0YTAxMWE1ZDRmIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9pZGVudGl0eS1wcm92aWRlci50ZXN0Lm1qcyI6ICIyY2RlZTU2Y2FjMmY3MWJiYTUwZTc2MTc2NDUyYTViYmQ0ZWRmOTI5MDcwNDAwOWZmYjYxMDhkNzhmYTJkZGU4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9pZGVudGl0eS1wcm92aXNpb25pbmcudGVzdC5tanMiOiAiMzliNzRiNWRlN2E0YzNiMTcwNTg3MWNhZTE3MTJjYzJmNmEwNDhhMzIwZjNjYzYxMDA1ZDA1OWFjYzY2OWNlMiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvaWRlbnRpdHktcmVuZXdhbC50ZXN0Lm1qcyI6ICI5YzNjNjFiZGJiZjViZjkwYjVlNDRkNjkzZDNjMzViMTkxYjc4MWRkMmM2ODA0YzkwYzc2NmNkNzc0YzY4ZWQ4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9tYXJrZXQtc3ltYm9sLXRyYW5zcG9ydC50ZXN0Lm1qcyI6ICI3OWRhNmQxZGVlYmFjMDlkZDQ2M2RhODI1YjMwZDZlYjViYjBkNDdhOTMyMzdlMjA2YThhMTBlOWNlZWRkYTU3IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9tb2R1bGUtc2NvcGUudGVzdC5tanMiOiAiNjA0MWJkOTkyNjk0MGNlNmQzZTU0ZTY1Y2JhMDFjMjM0MTAzNWFjNjRjY2RkMjYxM2YwMDM5NWY4NzVmZTQ5NCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvbmF0aXZlLWV4dGVybmFsLXRyYW5zcG9ydC50ZXN0Lm1qcyI6ICJhODhjNTNiNjdkZTBiMjgyODI2YjNhNTM3NGQ0YzYzZWEzNDdhNWNiMDA1ODczNzE3Y2E1ZWVkNWMwYWExZWI3IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9uYXRpdmUtZXh0ZXJuYWwtdHlwZXMudGVzdC5tanMiOiAiMTRjZTNmMTY0ZGUwNzQ3ODRkMjI0NmFkOWEwNDVhMDg0MDQ5MzA0OTQ1ZjFmZjA1MTdmN2E1Y2UxMzkzNDgyYyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3Qvb3BlcmF0aW9uLWNvbnRleHQudGVzdC5tanMiOiAiZjAwMTY5NTA0MTY3YzFiMjA4Y2QwYjUxZjJmMmQ3OTI3ZmNmZmVkMzNhNzA0ODBjZDM5ODBkMjFjNDRmM2U4MCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3Qvb3JnYW5pc2F0aW9uLWxvY2F0aW9uLWdyYW50cy50ZXN0Lm1qcyI6ICIwNDFmYWQ4NmJlY2NlY2FjZWFhNTg0MTY0NjhmZWJmMzNiOTViNzlhZDNkZWQ1ZGJjZTdmZWYyYmQ5MGRjOGRmIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9vcmdhbmlzYXRpb24tb25ib2FyZGluZy1wb3N0Z3Jlcy50ZXN0Lm1qcyI6ICIzMTQ2MWNjZWY2ZmRjM2Y0ZGI1MzI0MWEwMmUwZTFhZDljYjhlZDYxMWFjMjcxNzFiNjAwY2RkNGZmNzYyYmQ3IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9vcmdhbmlzYXRpb24tcHJvZmlsZS50ZXN0Lm1qcyI6ICJjZmE2YzkzZDkyN2ZmZDc4NTUzYjk5N2ZiOTFhY2Y5ODFiZjEzMGM3ZjQ4Y2FiNGM1ZjlkOWM2NjRhMmRiNTYxIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9wZWVyLW9wZXJhdGlvbi50ZXN0Lm1qcyI6ICIyNTBlY2I0NTExMGRkYjYxMzMzNzBiYjg4NzMxZjA5N2NlZDdiMmM2MWY2ZGFmMjlhMjNkZTFiZjY5NmU2NGViIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9wbGF0Zm9ybS1pbmdlc3Rpb24udGVzdC5tanMiOiAiYzY5ZjJkMTNkM2I4YWE0N2Y1ZDdhMDYxNTEyMDI4MWQ5NGNhZmYyN2Q1ZDIzZTY1NTBlYWIxNDU2ZTg2MGM3ZiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvcHJpdmF0ZS1vcGVyYXRpb24taG9zdC50ZXN0Lm1qcyI6ICJmOGIwMWY3ODc0MzBlODE3MTAzYjJmNzE4OTc5MzAwNDFlMzBmMzU5NzYwNzA1ZTFkZjY3ZTRiYjZmNmMzY2I4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9wdWJsaWMtcmVxdWVzdC50ZXN0Lm1qcyI6ICIxZDlhNDRhN2QzNzlhMzEwOTk0NTE5ZjA5ZWNjMzg2OWU1NTE0ZTc1M2IzOGI1NTFmMmEzN2YyZmEzYTExZWViIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9wdWJsaWMtd2ViLXNvdXJjZS5pbnRlZ3JhdGlvbi50ZXN0Lm1qcyI6ICIxN2EwYWEwZjZlNjI0ZmIxMjgwZTBiNjVlZjYzODQ4MTE2OGM1MWI3OWI4Zjc3Mzg4OGMyN2QxNjY0M2FmNjk3IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9wdWJsaWMtd2ViLXRyYW5zcG9ydC50ZXN0Lm1qcyI6ICI0OGE1YzI0NWQ4Mjc2N2Y2ODJiMjU2NmI4OTYzNGViYmFkMDJlNWMzZjIzODNiOWNmZDk5OTA0OTMyMmM3MGM5IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9yZWN1cnJpbmctY3VycmVudC1lMS50ZXN0Lm1qcyI6ICI5YzYxMDhjMDg1NWZjNTZmYmM4ODAxZjExZTQ1NDAyNDFjNDcyYzNhY2YxMzQ3NzYwZDE4MGFjYzQyZGU4OWZlIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9yZWN1cnJpbmctam9iLnRlc3QubWpzIjogIjUxYTM4Y2Q0YzdhODdlYzdkZTJjNjFjY2E5ZDczYTUxZjJiZmNmY2MxNGU5NjJmOTQ3MWViNzE5MTlhMDFjZjgiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3JlcG9ydC1hZG1pc3Npb24udGVzdC5tanMiOiAiMGU1YzRlNDgwNWFmYWUwYzU2NzE5ZWJkNDUxNTNmMGMwZGNkZmU1MjFmNjVjODNiNDQzZjVkMjE1MDQ4MGM1YSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvcmVxdWVzdC1jb250aW51YXRpb24udGVzdC5tanMiOiAiY2YwOTMyMmRjYTE2MjkwMzMwMjhkZDE2M2Y3ODAxZjc0MWZlYzM3ZWFiYjQxODg0ZWQyYzIxNjE3ZWFlYWFjNSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvcmVxdWVzdC1pbnNwZWN0aW9uLnRlc3QubWpzIjogImY5NmNiZjEzNzlkN2MxY2NmZDM4YWNkYTIzMTM2ZjFhMWRhZDViN2IzNWYwOGIzM2EyOWFiMGQ1ODJmOTdhMDQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3JlcXVlc3Qtb3BlcmF0aW9ucy50ZXN0Lm1qcyI6ICI2YzUzNGJlYTExOGFlNDg0NjA3ZDMwMDJmNzI5ZjFjZjk0MDlmMTk5OWY2NDdjOTBhNWIzODQwOTA1ODI0MWRmIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9yZXF1ZXN0LXJlc2VydmF0aW9uLnRlc3QubWpzIjogIjg1Nzk1ZDEzYzkzOTM0MTk5MDYyZTA3NmIwZGUyODgzNWUyOTRjYTA4NTg3MTMxODY4YWVlMzdjM2UzMGM0ZWQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3JlcXVlc3Qtd29yay50ZXN0Lm1qcyI6ICJhMjNjNWVjMDkyMjkzMDcwZTI3OGNkODkyYWIyYTM3MjFhMDRlYTdlOTFmMTk5ZjAxMmUyM2RjZjg1ZmUxZjFkIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9zZXJ2aWNlLXJlYWQudGVzdC5tanMiOiAiOTc1YzhkZjQ1YjNhNDg2MzFmZjJkN2E1ZTQxOGVmZmE2MmU2OGI5MjgzMGI4ZmE0Nzc1NGZiYWJiN2Q2NWUyOCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3Qvc2cyLWRlbmlhbC1hdWRpdC1yZWFkZXItcG9zdGdyZXMudGVzdC5tanMiOiAiMjU2NTAzN2ZmYjlhYzhjMDhjMmNiZTUzMzVhZmNjYjAwNDgwMjFmZTkwNjgzMWI4N2Y0YjViNTc1NDkyMmYwZiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3Qvc2cyLWRlbmlhbC1hdWRpdC1yZWFkZXIudGVzdC5tanMiOiAiMWFiOTdjODY0MDAzZDc1MGNhZDAwZDVmMWVjZTA3NzdiMTk3ZGU3ZDkxM2UyODk5NWNlMDA0NGJlZjgxZTE1NyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3Qvc3VwcGxpZXItZGVsZWdhdGlvbi50ZXN0Lm1qcyI6ICJiNWQ5ZmY3N2U0YWJkZjVhZjMzNmQ4YTZlZDQzNzZjNzE0OWI5NWE4YjQyMDAyM2VmMGRjNDJlOTZiOTFjNDA0IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9zdXBwbGllci1leHBvcnQudGVzdC5tanMiOiAiZWE4M2I4MGFmYTA3Y2YwZjkzZjliNjE3ZmNiNWI0NzU0ZmUxZmJiNDNkYWQzMzYzZWU0NDI2NGMyNzE5YTQ5MiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3Qvc3VwcGxpZXItbG9jYXRpb24tYWRtaXNzaW9uLmludGVncmF0aW9uLnRlc3QubWpzIjogIjRlMDBiMDMxMzkyMDQyNWZhZjYzNGQ3ZDdlNzE5MGYwZTNhYzYzMmZkNTU2N2RmZDZlMzhhODc4MTBkMmE0NmUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3N1cHBsaWVyLWxvY2F0aW9uLnRlc3QubWpzIjogIjgwYjcwNWU3ZGNiNjU3N2ZhNmFjMTY2MTc1MDdjYTcyYjc3ZGFiZjkzMzM5YzBhYTJhODc1MmU3YzQxNDAyMTMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3R5cGVzL2FwaS1wYXRoLm10cyI6ICI5MDY4MTJjZTA5MmFlODBjYTE0MGM0NDE2NWNlMTJiMmY4MGZlNDM1NTU4ZDU0OGZhMWMzODg5ZGM1ODM1Nzk3IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC90eXBlcy9kZWxlZ2F0ZWQtcHJpdmF0ZS1waGFzZXMubXRzIjogIjg3NjRlMWUwZDRhMGIyMWZlMDE2MjM3NDZmMmUyMGU3MGFmOWVhZDAwN2NkMzI0N2RlMGI5NWU2N2ZkZTI4YTMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3R5cGVzL2lkZW50aXR5LXByb2ZpbGUubXRzIjogIjFlYzI0MmJiNTVkMjNmMjQ2YjZmMmIzMWUxMGI5OTBiZjdiYzc4ZDM4MzQwNjYwMjYzOGY3YTYxZWI3MWExMTUiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3R5cGVzL25hdGl2ZS1leHRlcm5hbC5tdHMiOiAiMmNiMDdhMzI5NWI2ZjBmMzM1YWY4MWVlNjhhOTg0YjVhN2NmZGRmYmJhY2I4NzZlZjNkZjE0M2Y1MDg2YzFkNCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvdHlwZXMvcmVxdWVzdC1pbnNwZWN0aW9uLm10cyI6ICJlZTUxNDA1MWNiNjgxMTlhMWNkYmJmNWVlMTgwMzRhZTFlNjE0M2EwYTU4MTBlNzllZDYzZjg2MWNkYjU4MTdlIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC90eXBlcy9yZXF1ZXN0LW9wZXJhdGlvbnMubXRzIjogImU0YTU3OGZhMzM2ZWM1MzA1NWVhYjAyODJkMzkxYTA5ZDMzZGQ4MjUzYmNmY2UyYmU4Mjg0NTVkNjczYTliMGQiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3R5cGVzL3JlcXVlc3Qtd29yay5tdHMiOiAiZDc3MDdiMDZkNDYzMmM4NjYyMDJlNWUxYzkyMGYwZjdkZTg2ZWUxZGFkZmQ0ZjU1MDBmOTJlZmNmOTE4ZTMwNSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvdHlwZXMvc3VwcGxpZXItZGVsZWdhdGlvbi5tdHMiOiAiZWY3ZmNmMTU0MWIwN2I0NzY1Y2RlZTc1ZmUxMDY4YWI5MGJmNmQwY2ZmODM1ZWM3ZmI4ZmZmOGMxMmZhZWEwZSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvdHlwZXMvc3VwcGxpZXItbG9jYXRpb24ubXRzIjogImRhNmYzYWIyMjc2N2Y2MDY4Mzc2MTc0NDNiZGYwMzdmMTQyNjkzZTM1ZjMxMDNlNGZlODUwMDE0NzBjMzBjMmYiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3R5cGVzL3RzY29uZmlnLmpzb24iOiAiNjE3NDhlNGNlMGRhYjIxZjNlMjU4ZjlhOTYxOTBmMWYyYzg5ZjM1YzE4N2E0OWUzOTJhNWViZjNhZTFhNjc1ZCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvdW5tZXRlcmVkLXJlcXVlc3RzLmludGVncmF0aW9uLnRlc3QubWpzIjogIjA2YTU4YTViOTZiMzRjMGJmMmFjNWZhYTI2N2YxNDczYzI1MzY5MmUzNzY4ZGU4MmU2OWJhZDhkMzBhOWI4MjYiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3VubWV0ZXJlZC1yZXF1ZXN0cy50ZXN0Lm1qcyI6ICJkZTRhMDViZDkzODRiMThlZGZkNzdjZmFkY2ZlODg2NjA5ZWQ2MDczZTVlYmE3NjJmMzY0ZjQyYjE0YWI2YjJiIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC91bm1ldGVyZWQtc291cmNlLnRlc3QubWpzIjogImIxZmRlZTEzNTYyNzlkODUyODU2NzkyOWY2YTM3OThkZmM1MWRkMmM0NWRjOThlMWFiNzk3ZTU2ODM5NzFlNzEiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3VzZXItcHJvZmlsZS50ZXN0Lm1qcyI6ICI5NTQzYjkwMDliZTU5NGE0ZWJkYjRmZjliYjc2YzU5MmM4MGNmMGExZjRjMDYwZGUwMDMwMTkzZDdmODFhNGE4IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC92b2NhdGl2ZS1kaWN0aW9uYXJ5LnRlc3QubWpzIjogIjhiZjAxYjRmNWMxMzhjOTIzMjcxMDFiOGM3OTQzZTVlZTgyZTcxY2M5Y2U5OTE3YjdhN2ZmMGZkNjNhY2M0NmYiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLXNvdXJjZS1odWItY29udHJhY3RzL1JFQURNRS5tZCI6ICIxOTJmOWM1YmQxMWFhYjcwMWJjNGJhYTAzYjU2OTY4YzRkMjcwZmQyNjNlMmRmZTBmM2MyNWRiYzFlYmExNjM0IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1zb3VyY2UtaHViLWNvbnRyYWN0cy9jYWxlbmRhci1zdG9yYWdlLWFjY2VwdGFuY2UtdjEuanNvbiI6ICJiZDU3YzliYzc2NzQ5ZWYxMTZlNWI5YmM3MDNlM2E5MjMxNWE3OTc2N2U3NTRhYmZmZTQ2MjliMTJjYWZiZGFiIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1zb3VyY2UtaHViLWNvbnRyYWN0cy9jbGllbnQuZC5tdHMiOiAiYmZlZWIzZjAzYmM3ZDVmNmQ3M2M1ZDlkZDA3OGVjMjdhOGVlNDYyYjFmMjViM2FlY2E3Y2EyMGQxZGRmOTIzNSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tc291cmNlLWh1Yi1jb250cmFjdHMvY2xpZW50Lm1qcyI6ICI3ZTRhMmE5YWMyMjQ1MTU4ZGM4ZDliZGFjNjZkOGM3ZTUzNjdmM2RjMWZlZWMxNzE4YTFkYzIyYzI1ODZiNWFlIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1zb3VyY2UtaHViLWNvbnRyYWN0cy9jb21tb2RpdGllcy12MS5kLm10cyI6ICI0ZWU1MGFhMjk2ZjE5Y2YyODM5M2U2ZmQwNDA0MWIzZjMxNTgzYzVkN2E0MGI2YTY1MzAzM2JhNjBjODdkOTZhIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1zb3VyY2UtaHViLWNvbnRyYWN0cy9jb21tb2RpdGllcy12MS5tanMiOiAiZTFiNDZmNTEwYjYzOTUxZmNhNzAwOWY5MjJjMTUwYmY3YzA4YzczNjM2MjE3MmJlNGIzNjAzOGFhMmQ3NTZlYyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tc291cmNlLWh1Yi1jb250cmFjdHMvaW5kZXguZC50cyI6ICI0N2U2MTViNzA0MDU1ZTUwYTRmMWViMDZkNWJkNWY1YmExZGI5OWI1Y2Q5NzNjY2NmZjI5ZDBlMDM3NjRhMjI0IiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1zb3VyY2UtaHViLWNvbnRyYWN0cy9pbmRleC5tanMiOiAiOGIzY2ZkNTgzZjBkM2Y0ZmE2MjAxYWZhMzIxOTc0ODAxODNkYTliNGVkYjAxODZmMmY3ZjZiODZhYTI2OWMyMSIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tc291cmNlLWh1Yi1jb250cmFjdHMvcGFja2FnZS5qc29uIjogImFlZGMxMTk4OTA4ZGQ2ZDQ5Njg2OTA1NzJlZDZmYzk3M2ViZTM3YTE5ZjQxYmYxNDJkOGUyMTExZTA1ZmYwNGMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLXNvdXJjZS1odWItY29udHJhY3RzL3NlbWFudGljLWNvbnRpbnVvdXMtYWNjZXB0YW5jZS12MS5qc29uIjogImY2MzM2NGM5OTdkYWNkYjc3OWRhODYxNjg1YTkzZmFhMjdkN2I4YmNhODRhNzVjNmQyNzdjOWMxODhjY2VhNzYiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLXNvdXJjZS1odWItY29udHJhY3RzL3NvdXJjZS1hY2Nlc3MtY29udGludWl0eS1hY2NlcHRhbmNlLXYxLmpzb24iOiAiYzk5MzIzYzY2OTBkNDg4OTkyYzQ0NWVmZjRlMWMyNmZlNDhkODFlZGUyNjdiNmY1ZjJhZDRkZjIwODc2ODU0MCIsCiAgICAic2NyaXB0cy9nb3Zlcm5hbmNlL3BsYXRmb3JtLXNvdXJjZS1odWItZm91bmRhdGlvbi50ZXN0Lm1qcyI6ICIxODllM2VlMTRhMmU5YzNmZTUyZDUzZmQzNDA0ZThmY2ExZTFjYTgyZjEyMGFiNmFjMjQ5MDliOWNlZjA5YWNiIgogIH0sCiAgInNka0RpZ2VzdHMiOiB7CiAgICAicmVwb3J0QWRtaXNzaW9uU2NoZW1hRGlnZXN0IjogIjI5NmNhN2VhMzlmNmJhZWFhOWVhNWRlNDg0NmE5NDZlNTgwNGEwYmM1ZmY1M2QwY2E1MmNjYWEwOGViOWU5OGUiLAogICAgInJlcG9ydEFkbWlzc2lvblNvdXJjZURpZ2VzdCI6ICJmMjRlM2Y3MWVmNzZmZGIxZTg5MzVkMGRkYzkzNWVhOTZjMTQ2ZDkzYjdlY2JjOWQ2YTRhNGUyZDc4NzlmNzk0IiwKICAgICJvcGVyYXRpb25Tb3VyY2VEaWdlc3QiOiAiMTcyMmYxNjA0ZGY0MmFlYzA4NGRmMGZmNzYxMDI0MGEyNWU2ODdjYWZmZDU4NTQ3ZGJlZDMyMGEyMDA2NzZlZCIsCiAgICAiaWRlbnRpdHlTb3VyY2VEaWdlc3QiOiAiNjYyZjZjOTUxMzhhMGY4Y2Q4ZjgzNWM1NjkwODRkNjY5ZmJlODVlMzRhNzYyNjc2NTg0Mjk3ZWNkNWYwMzYwNiIsCiAgICAiYWNjZXNzU2NoZW1hRGlnZXN0IjogIjM1NjQ2MzQ5MmMzMzA0Y2ExMWZhNTMzZjZlOTlmMWQ0MTYyOGEzYWI4MzA0ODgxNDJjNjAzMGZiOWE5MjBmZjIiLAogICAgImFjY2Vzc1N0b3JlU291cmNlRGlnZXN0IjogIjcxZTQyZjVlMTk0ZjhiMjUxYzg2YTcwYzIyYmZiZDdjYjk0MGNmNjZiODI3OTE1OWIwODc4MWYwNDJlYzlmNDciLAogICAgIm1vZHVsZUF1ZGl0U2NoZW1hRGlnZXN0IjogImFmMjk2MDc0YjhiNGRhYjJmOTUyZTFkMmUwNTUzZTE3ZDY1NjdmNDgwMTUyODcwZDE1MWRjMzZjOTMwMmU2YWMiLAogICAgInNlcnZpY2VSZWFkU2NoZW1hRGlnZXN0IjogImY3NzU3ZGM1ODA1YjM3NTk5NTk1MDVmYTg1MjcxNWU3MGQyMDdlOTRiZjVkODU4MjdkYjNkNTJiMGE1ZDBkNDkiLAogICAgInByaXZhdGVPcGVyYXRpb25Ib3N0U291cmNlRGlnZXN0IjogIjYzZDJlMjcyMWYyYTdiYzIyMjNlOTBmMzkxOTJlNDkzM2Y2NTdhODlmOTFiZTAzYzg0ZGI3ZGI5OTU4ZjdhMDgiLAogICAgIm1vZHVsZVNjaGVtYURpZ2VzdCI6ICJjNGVhMTg4M2FmMzEwOTM0YjFlODNkZmNmOTM2YmExNWRmYzMyYTNmNGJlMjA2Yzc1MmVmZTJkNjlhNTViOWVkIiwKICAgICJtb2R1bGVTY29wZVNvdXJjZURpZ2VzdCI6ICIxYTM3YTljNWNjYjE5NTE1YmFmMzQzYTEyMmIzYzlhOWUyNDZjMTg5OTViNDIxODU0YzRhMGVmN2I0MjExYmY4IiwKICAgICJjbGVya0NvbmZpZ3VyYXRpb25Tb3VyY2VEaWdlc3QiOiAiYjNiZGFkODY1YTE2Y2JmNjc3ZGIxZGQ3NDUwZjU5NDg3MGFiY2EzMGY4YTI1MmJkNGQzNjFkMjM4NzQxNzI0NiIsCiAgICAiZXh0ZXJuYWxSZXF1ZXN0U2NoZW1hRGlnZXN0IjogIjgyNDRhM2EwMmQ0ZWY1ODIxODIyYTY2ODQwMjMxNDhjNDFiYzljYWFjMzU1YzlmMTIwMDIxNWUxYTMzOWRmNzkiLAogICAgInJlcXVlc3RMZWRnZXJTb3VyY2VEaWdlc3QiOiAiZDI0YTFjOThlZmUyZjA0YTJkOWNkNjMzNWY3NWJkNmEzN2VkYTRiZmUwZWNhMGViYWU3MTJhNjM4ZTllNDNkNSIsCiAgICAicmVxdWVzdFF1b3RhU2NoZW1hRGlnZXN0IjogIjg4YzUwMTRkYjAyN2M0MDU2OGZjYzczN2FjYmNmMjc3NjZiYjVkYjFjNDM0YzMyY2U2YzIzNmFmODU5ZDkwZWYiLAogICAgInJlcXVlc3RSZXNlcnZhdGlvblNjaGVtYURpZ2VzdCI6ICIwYWY1ZWVkMjQxYWQxZGIwOGJmZWQ4OWM5NWM0N2VmMjFhN2RiZWVkMGVlNTRiY2NjY2U1MjE2NGRkY2M0MTI3IiwKICAgICJkZWxlZ2F0ZWRKb2JTY2hlbWFEaWdlc3QiOiAiNmExMjEzMmVmYWIzOTZlNmU2NDdlMTVkMWE5NzExZDBhMWJhY2FhYWI0NDgyNjM5MTc4YWNkMDI1OGQ1MThjYiIsCiAgICAiZGVsZWdhdGVkSm9iU291cmNlRGlnZXN0IjogIjJhMmJjNjYyNjBiYzMzYjFiY2FmZTgwYzlhMWUxZjU5NGMwMjA2YjllZmUzNjIwODI3NjBiMWYyNGQ4ZTdmNGEiLAogICAgInN1cHBsaWVyRGVsZWdhdGlvblNjaGVtYURpZ2VzdCI6ICJjZDEyZjliODgzOTdkYTg4MjQxNDk5NTQ4YjhhNTk3N2QwYWNhODMwYWQ4M2M1M2ExYmNmMTQ2MjY1NTAzNTU1IiwKICAgICJwbGF0Zm9ybUluZ2VzdGlvblNjaGVtYURpZ2VzdCI6ICIxNGQ0NmVjMjgwZTYyNGQ3OTkzMDgzM2IwMjJhNDY4NjY4NjQ1NTdjZWNiZjJlM2I1NWIxYTExNDNmYjlkNjZiIiwKICAgICJwbGF0Zm9ybUluZ2VzdGlvblNvdXJjZURpZ2VzdCI6ICJmMmIzZTI3MmIwMGI3ZmUyZGM1MWMzNDU4MjY4NTVlMmZkMTQyNmJjNDlhODRmZjExZmQyODMxNzg1NGRkOWJjIiwKICAgICJ1bm1ldGVyZWRTb3VyY2VTY2hlbWFEaWdlc3QiOiAiOWZlNTZjNTRjMjJmZTU0YWE0ODY5OTY2Y2YwMGU3MzQ3ZThjMGQwNDBiMWQzZDgxMTBmYzc5NTJhNzhkNWUxMyIsCiAgICAiYXBpUGF0aFRyYW5zcG9ydFNjaGVtYURpZ2VzdCI6ICJiZDM1MzY3ZjIyZWNjYjM0ZGM2YzhmNjJiM2E4MmJmYzg5NDc0NzExNDJmYzVkYWFiNDVhMzJkNjdjMDc3MDdjIiwKICAgICJleHRlcm5hbENhbGxTY2hlbWFEaWdlc3QiOiAiNjlkYjRlYzM3ODc5MzdiMjQ5MjJmN2FjZmMyNjdlNWFhZTQwMGRkYzQ0ZTA3OTllZmYwOWZhN2U2ZDg3ZTIwNiIsCiAgICAiZXh0ZXJuYWxDYWxsU291cmNlRGlnZXN0IjogIjhhNmRlN2JmNTgxNzBlOTdhMDFkYzY1NmYwZWY4MjI3MDFhNWZmNGRhZTM0M2JmYTllNWQzZTdhMzhlODI1YTgiLAogICAgIm1hcmtldFN5bWJvbFRyYW5zcG9ydFNjaGVtYURpZ2VzdCI6ICJmZWUwZjg3MzhmN2NjYjg0ODFjZTI4OTRiNmU1YTg0NzkyMjU2ZDUyMzBlZjBlZjE1ODVmYzM0YWM4NTFkNTA0IiwKICAgICJuYXRpdmVFeHRlcm5hbFRyYW5zcG9ydFNjaGVtYURpZ2VzdCI6ICI2ZmFmZjVmMjU4YjcxY2YyNTI1ZDcwNWM4ZmNmMzhjOGFlZjkzMzFjNGU4ZjBiZGQ2ZjFhZjc0ZTZjZjc2YmRlIiwKICAgICJwdWJsaWNXZWJUcmFuc3BvcnRTY2hlbWFEaWdlc3QiOiAiZjMzNGUwZWZlOTlhYWM3NDJlY2FkNTNlOWNmYTRkMDE5OWRiZDIzMzNhNTY3OTJjNThjMzg3NjIxYjViMTc0ZCIsCiAgICAiZGVsZWdhdGVkUHJpdmF0ZVBoYXNlc1NjaGVtYURpZ2VzdCI6ICIxM2Y0YmIzNzRjYmZiMzE2MDQ4MjMwODMyNjFiYmM4ZjUxNDJlODhiZTc0NDNiNzA0Yzc5MmEyMzJkZWZiNmUzIiwKICAgICJyZXF1ZXN0Q29udGludWF0aW9uU2NoZW1hRGlnZXN0IjogImQxMmIyZTQwNGNkNmE5MTc0Zjk1NGMyMzM5ODI2MzMwNzY1MDFmN2VhNDkzZmFjZDBjYWJmMzRjNzA5NjA0YzEiLAogICAgInJlcXVlc3RDb250aW51YXRpb25Tb3VyY2VEaWdlc3QiOiAiZDQ5NjczZWNlYzNhODVkYWQ0NzhiNGU4ZDNlMzhhYTMwMjQxY2YwNGI2MWI2YTdkZmJiOTllN2FmMzNjM2M1MyIsCiAgICAicmVxdWVzdEluc3BlY3Rpb25TY2hlbWFEaWdlc3QiOiAiMDBkYjRlYmFlNjY2ZjZjZDk0NDc1Yjc4OWZlY2ZiYjc3NWMwZWJiMmQ2NmY4N2U1OTVkNjc0YjgyN2NkZjEzZCIsCiAgICAicmVxdWVzdEluc3BlY3Rpb25Tb3VyY2VEaWdlc3QiOiAiNzcyZjFmNWE1OGU4ZTU0NGQyNzVjNGI4YmIwYWIwOTc3NDMxN2E2NjczYzFmNmJkODU2M2Y5NmZjNmExOTgxMSIsCiAgICAicmVxdWVzdFdvcmtTY2hlbWFEaWdlc3QiOiAiMTlmYjFkOTA0NWJjY2RiMzI5OTMxN2I0YzViN2RmNDFlMzYxZTk3MWM4M2FiNjgzYTU1YjU2ZDZmYmM4ZTVmZSIsCiAgICAicmVxdWVzdFdvcmtTb3VyY2VEaWdlc3QiOiAiMWI5YTU2YWE4NTU0OGZhMDAyNTM2NmJmNzI1Y2NhZDVjNGVmMjc4ZjQzNzUzZGVlOTcxNGVhOTcxOTdiZWU4NiIsCiAgICAiYWRkaXRpb25hbFJlcXVlc3RTY2hlbWFEaWdlc3QiOiAiYTBiZDIxYTI2OGU0MWY4YTQxYmVmYWQ3NzdmNzcxN2ZiMzAxNGZiODUxZmY0MmNkYjI5MDAwNGY5M2E5OGY5NCIsCiAgICAicmVxdWVzdE9wZXJhdGlvbnNTb3VyY2VEaWdlc3QiOiAiNjVlMWQ0NjI2OWRmNTdjY2Q3ZjNmMTYzN2U5YWM2YTczMTcxZWNiZGFkMDJiMzU2NzdkMjM0NjlkNzNlNzIzNyIsCiAgICAicHVibGljSWRlbnRpdHlSZXF1ZXN0U291cmNlRGlnZXN0IjogImE0ZjJjNDFkZjQ4NzcwNDUyMmU1YWMyZTczZTgwZTY2Mjk1NzEzZGQ2YTg0YmQ0Zjk4NGVkZDVjMDdjZGQzOTQiLAogICAgInN1cHBsaWVyTG9jYXRpb25BZG1pc3Npb25TY2hlbWFEaWdlc3QiOiAiOTBhYzFkMjgxMDNmNjg5ZWRjOGQxMTk3OTIxMGNlODNjZDYyMThlOWYzNTQ5ZjM3MTUwZmQzMDdkMTY1ZTljYyIsCiAgICAic3VwcGxpZXJMb2NhdGlvblNjaGVtYURpZ2VzdCI6ICIzNGVjNjMzZGJmMzhkZmZmZDZiMzk1NGFlNzliMGVmNmY3NzFkNzVhZDhmMDQ0Mzg4MmJlNzFjYTc4YjA4NGU1IiwKICAgICJwcm9maWxlU2NoZW1hRGlnZXN0IjogImE0M2UxNDZjZWUxYWQ1ZTViOTU3NTE3ODFmNjkxNjk1YjY2ZTA2MWI4ZWIwNzY0MjIwZWJmMjVjNDRmNTJhZjMiLAogICAgInJlbmV3YWxTY2hlbWFEaWdlc3QiOiAiZWE4YTIzYTRkOWRiOTI1ODdiMWJlMWFiZGU2N2JmYTU0Y2YwNjFiNzljZTYzZWFlMDllOTZkYjNkYTIwZWU3NiIsCiAgICAiZGlhZ25vc3RpY1BoYXNlU291cmNlRGlnZXN0IjogIjUyODE2OTE4MDg3YjliZDQzN2M4Yzc2MTliZTY0MzE0NmY1YWY5NTI3ZWE2OTIyNjNiNGYyYWEwNDcxYzc1NTYiLAogICAgImN1cnJlbnRIdW1hblJlYWRTb3VyY2VEaWdlc3QiOiAiN2I3MmFlNDUyZTI0ODk4MWJkMjMwY2E5NTU5MDlhY2QzODBhYjA3ZGIwZDQxMTg0MDBkYWJiZjk1YTAzY2JlZCIsCiAgICAicGVlck9wZXJhdGlvblNvdXJjZURpZ2VzdCI6ICJhZGYzNDhjZjQ0MjRmMzZkMGMyYjk2YWNjYTU2YTQwODdlMmJiMDJhNDEwNzcwODc4OGU1NTljMWZjZjVkNmE3IiwKICAgICJtb2RlbEV4ZWN1dGlvblNjaGVtYURpZ2VzdCI6ICIxZDRiNmFmNzkwMGI0NGYzZDZhMzExYmRjZWY4NTI4MGQxYjVjOTY4Y2E2NzEyOGUwZTY0MWU5YWRiOGQyNTNjIgogIH0sCiAgIm9wdGlvbmFsUGFja2FnZURpZ2VzdHMiOiB7CiAgICAiY3VycmVudEZyZXNoUmVwb3J0U291cmNlRGlnZXN0IjogImQxZGMwZjQ3ZTM0MzE2N2U4NGE2ZTI3Yzk5ZDA3NTA1MTA3MjQ0OTA5NzJmYmZiZDkzZTQzOTRlOWQ3MDIzNDgiLAogICAgInJlYWRvbmx5TWlzc1JlcG9ydFNvdXJjZURpZ2VzdCI6ICJhNzJkZTI5OGEwNzhmNWE0MWQ0NjYwZmM5OGM3ZGViZTAwYmIwNDI1MmM2ZjAzNmZhZTY3ZGI5YTZiOTQwODY4IiwKICAgICJyb290QXRvbWljQ2xhaW1Tb3VyY2VEaWdlc3QiOiAiYjNkNmYyMTEwZjQxY2E5M2NhYzZhOTQ5YjExM2E4NTgyYjY0MDc2ODhkODFkZjE5MzVjZDg5OTA0MjRiMzkzYSIKICB9LAogICJwcmVzZXJ2ZWRSZWNlaXB0cyI6IHsKICAgICJhcHBzL3NnLXJ1bnRpbWUvb3BlcmF0aW9uLWludGVncmF0aW9uLmpzb24iOiAiYTZiZjUwOTkzYzk4YTcxYWVjY2QzNDlkZDkwNGJhYWZiNTNiM2NkNjUzMzI0ZDk3YmFiM2ZjNWUzNGFjNTA5ZiIsCiAgICAiYXBwcy9zcm0vb3BlcmF0aW9uLWludGVncmF0aW9uLmpzb24iOiAiMTMwM2FjODJjMDU3MGNhNDkyOWY2NGUxNjIwZTJlYzdhNmJmZDM4MDk2MDdmNTdlYjMzZGE2MjFjOGVjZDA2ZCIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL29wZXJhdGlvbi1pbnRlZ3JhdGlvbi5qc29uIjogImE4YjQzZjRmNjIxMzgwNjg0MzE2MGQ0MzczYmI2MmJmZDkzNTdiYTAzY2ZiYzE2ODY1ZmIyYmNlMjY2Zjg4ZjEiLAogICAgImFwcHMvc2ctcnVudGltZS9hc3Npc3RhbnQtY29udGV4dC1pbnRlZ3JhdGlvbi5qc29uIjogImQ5MzJmMjI3OTc3Nzg5NjQzMDg2YjZhOWViMTc5NTk4YTZmNDgwNzE5NjRiMmQyNmJhODJkMjVmY2ViN2IyZWMiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9hc3Npc3RhbnQtY29udGV4dC1pbnRlZ3JhdGlvbi5qc29uIjogIjQwNTczNzllMDJjN2I2OThmM2YyNDM0OGM0MGI4NDI3NWQ5MmMzYTg5MmI1NWU5NmIxYzZkMjMxNzUyOThkZmMiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9zYXZlZC1zZWFyY2hlcy1pbnRlZ3JhdGlvbi5qc29uIjogImZjZmVhM2FlNzM2Y2ZkMzQ0NmRhYzdjNzBjMzRmNmY1OWE3MjNhNDhiZGFlMTEyMzQ3MDZkNzZmMDE2NTJhNmMiLAogICAgImFwcHMvc2ctcnVudGltZS9wcm9jdXJlbWVudC1pbnNpZ2h0cy1pbnRlZ3JhdGlvbi5qc29uIjogIjZkY2EwNmQ4YjA3MzFlNTg1OTI1MTAwYjA1NzhkNDFhNjE3MTFmMzM1OTQwMzUwZDFlYTMyYzI5NmEzZDcxNzciLAogICAgImFwcHMvc2ctcnVudGltZS9hc3Npc3RhbnQtZWNyLWludGVncmF0aW9uLmpzb24iOiAiNTgxNGUyZTVjYmRmMWEzMmQyMmNmZjNhYTU1ZGU4MDZlYzM0YzlkZWJkZWNjMjFmZjA2YzRmOWY4ODdhODJiYyIsCiAgICAiYXBwcy9zZy1ydW50aW1lL2Fzc2lzdGFudC1tYXJrZG93bi1pbnRlZ3JhdGlvbi5qc29uIjogIjI3ZmYwNmFmZjhiYzQ0NTkyZjAwNzM3MzI3NDg4MzRiNzc1OTE4MmZhNDMwN2Q5MDFjN2Q2MzMwNDM4MWEzOGIiLAogICAgImFwcHMvc2ctcnVudGltZS9yZWdpc3RyYXRpb24tc3RhZ2UtaS1pbnRlZ3JhdGlvbi5qc29uIjogIjRhN2E1NzJlNjdlMTJlZDczYzUyMzUwMmNlZjRjYjQzMjAwOWU3MzU3MzdkZjg1MTQxOWQ4MDg5ODY1M2Y0MTQiLAogICAgImFwcHMvc2ctcnVudGltZS9hc3Npc3RhbnQtc2VuZC1hcnJvdy1pbnRlZ3JhdGlvbi5qc29uIjogIjYyYzZhZjY4MTdhMDIyYzMxNzg4ZDgwMWNjMGVhYzI5M2EyNGIzZjI1ZDllNTI5ZDMyYjFiZmY0OTA4ZmEyMzAiCiAgfSwKICAiY2hhbmdlZFBhdGhzIjogWwogICAgImFwcHMvYXJjaGl0ZWN0dXJlLWxhYi9lY3Itc3RhZ2UwMy1zZGstY29tcGF0aWJpbGl0eS5tanMiLAogICAgImFwcHMvYXJjaGl0ZWN0dXJlLWxhYi90ZXN0L3BheWxvYWQtY2FwdHVyZS1wdWJsaWNhdGlvbi50ZXN0Lm1qcyIsCiAgICAiYXBwcy9hcmNoaXRlY3R1cmUtbGFiL3Rlc3QvcHJpdmF0ZS1yZWN1cnJpbmctc291cmNlLnRlc3QubWpzIiwKICAgICJhcHBzL2FyY2hpdGVjdHVyZS1sYWIvdGVzdC9zZGstY29tcGF0aWJpbGl0eS50ZXN0Lm1qcyIsCiAgICAiYXBwcy9kYXNoYm9hcmQtcHJldmlldy9wYWNrYWdlLWxvY2suanNvbiIsCiAgICAiYXBwcy9lY29ub21pYy1jYWxlbmRhci1ydW50aW1lL3BhY2thZ2UtbG9jay5qc29uIiwKICAgICJhcHBzL2lkZW50aXR5LXJ1bnRpbWUvcGFja2FnZS1sb2NrLmpzb24iLAogICAgImFwcHMvaWRlbnRpdHktcnVudGltZS9zcmMvaHR0cC1oYW5kbGVyLnRzIiwKICAgICJhcHBzL2lkZW50aXR5LXJ1bnRpbWUvc3JjL21haWxndW4tZGVsaXZlcnkudHMiLAogICAgImFwcHMvaWRlbnRpdHktcnVudGltZS9zcmMvbWFpbi50cyIsCiAgICAiYXBwcy9pZGVudGl0eS1ydW50aW1lL3NyYy9ub2RlLXNlcnZlci50cyIsCiAgICAiYXBwcy9pZGVudGl0eS1ydW50aW1lL3NyYy9yZXBvcnQtZW1haWwudHMiLAogICAgImFwcHMvaWRlbnRpdHktcnVudGltZS90ZXN0L3JlcG9ydC1lbWFpbC50ZXN0Lm1qcyIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3BhY2thZ2UtbG9jay5qc29uIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvcGFja2FnZS5qc29uIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc2NyaXB0cy9taWdyYXRlLXJlY3VycmluZy5tanMiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS9zcWwvMDA0LXJlY3VycmluZy1zdWJzY3JpcHRpb25zLnNxbCIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NxbC8wMDUtcmVwb3J0LWRlbGl2ZXJ5LnNxbCIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NyYy9ob3N0Lm1qcyIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NyYy9yZWN1cnJpbmcubWpzIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc3JjL3J1bm5lci5tanMiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS9zcmMvcnVudGltZS5tanMiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS9zcmMvc3RvcmUubWpzIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc3JjL3N1YnNjcmlwdGlvbi1hcGkubWpzIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc3JjL3N1YnNjcmlwdGlvbi1zdG9yZS5tanMiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS9zcmMvc3Vic2NyaXB0aW9ucy5tanMiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS90ZXN0cy9yZWN1cnJpbmctc3Vic2NyaXB0aW9ucy50ZXN0Lm1qcyIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3Rlc3RzL3JlcG9ydC1kZWxpdmVyeS50ZXN0Lm1qcyIsCiAgICAiYXBwcy9tYXBzLXJ1bnRpbWUvcGFja2FnZS1sb2NrLmpzb24iLAogICAgImFwcHMvbWFwcy1ydW50aW1lL3Rlc3QvZW1iZWQudGVzdC5tanMiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9kb2NzL3ByaXZhdGUtcmVjdXJyaW5nLWRldmVsb3BtZW50LnBsLm1kIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvbWlncmF0aW9ucy8wMDQtcmVjdXJyaW5nLW1vbml0b3Jpbmcuc3FsIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvcGFja2FnZS1sb2NrLmpzb24iLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9wYWNrYWdlLmpzb24iLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9zY3JpcHRzL21pZ3JhdGUubWpzIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvc3JjL2NvbmZpZy5tanMiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9zcmMvbWFpbi5tanMiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9zcmMvcmVjdXJyaW5nLm1qcyIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3NyYy9yZXBvc2l0b3J5Lm1qcyIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3NyYy9zZXJ2ZXIubWpzIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvc3JjL3NvdXJjZS1odWItY2xpZW50Lm1qcyIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3NyYy93b3JrZXIubWpzIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvdGVzdC9hc3Npc3RhbnQtY29udGV4dC50ZXN0Lm1qcyIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3Rlc3QvcmVjdXJyaW5nLW1vbml0b3JpbmcudGVzdC5tanMiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS90ZXN0L3J1bnRpbWUudGVzdC5tanMiLAogICAgImFwcHMvcGFja2FnZS1saW1pdHMvcGFja2FnZS1sb2NrLmpzb24iLAogICAgImFwcHMvcGFja2FnZS1saW1pdHMvc2NyaXB0cy9jaS1wcm9vZi5tanMiLAogICAgImFwcHMvcGxhdGZvcm0tc291cmNlLWh1Yi9wYWNrYWdlLWxvY2suanNvbiIsCiAgICAiYXBwcy9wbGF0Zm9ybS1zb3VyY2UtaHViL3NjcmlwdHMvY2ktcm91dGluZy5tanMiLAogICAgImFwcHMvcGxhdGZvcm0tc291cmNlLWh1Yi90ZXN0L2NpLXJvdXRpbmcudGVzdC5tanMiLAogICAgImFwcHMvc2ctcnVudGltZS9jb21wb25lbnRzL2FwcHNoZWxsL2FwcHNoZWxsLWRhc2hib2FyZC50c3giLAogICAgImFwcHMvc2ctcnVudGltZS9jb21wb25lbnRzL2FwcHNoZWxsL2Fzc2lzdGFudC1jb252ZXJzYXRpb24tdHJhbnNwb3J0LnRzIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvY29tcG9uZW50cy9hcHBzaGVsbC9hc3Npc3RhbnQtc2NyZWVuLWNvbnRleHQudHMiLAogICAgImFwcHMvc2ctcnVudGltZS9jb21wb25lbnRzL3Byb2N1cmVtZW50LWluc2lnaHRzL3JlcG9ydHMudHN4IiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvY29tcG9uZW50cy9wcm9jdXJlbWVudC1pbnNpZ2h0cy93b3Jrc3BhY2UudHN4IiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvbGliL2Fzc2lzdGFudC9jb250ZXh0LXNlbGVjdGlvbi50cyIsCiAgICAiYXBwcy9zZy1ydW50aW1lL2xpYi9hc3Npc3RhbnQvY29udmVyc2F0aW9uLnRzIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvbGliL2Fzc2lzdGFudC9zb3VyY2VzLnRzIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvcGFja2FnZS1sb2NrLmpzb24iLAogICAgImFwcHMvc2ctcnVudGltZS9wYWNrYWdlLmpzb24iLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9hc3Npc3RhbnQtZWNyLWludGVncml0eS5tanMiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9hc3Npc3RhbnQtZWNyLXByZWNpc2lvbi1pbnRlZ3JpdHkubWpzIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvdGVzdHMvZGlhZ25vc3RpYy10ZWxlbWV0cnktYWRvcHRpb24udGVzdC5tanMiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9uYXRpdmUtc3FsLXJvdW5kdHJpcHMudGVzdC5tanMiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9vcGVyYXRpb24tY29udGV4dC50ZXN0Lm1qcyIsCiAgICAiYXBwcy9zZy1ydW50aW1lL3Rlc3RzL3BjaS1zbWFydC1pbnRlZ3JpdHkudGVzdC5tanMiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9wcml2YXRlLWhvc3QuaW50ZWdyYXRpb24udGVzdC5tanMiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9wcm9jdXJlbWVudC1pbnNpZ2h0cy1jb250ZXh0LnRlc3QudHMiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy94cmF5LWZyZXNoLXBlcmZvcm1hbmNlLWFkb3B0aW9uLnRlc3QubWpzIiwKICAgICJhcHBzL3NybS9hcHAvbG9naW4vcG9yci1hY2NvdW50LnRzeCIsCiAgICAiYXBwcy9zcm0vZGVwbG95bWVudC9yb290LWF0b21pYy1jbGFpbS10YXJnZXRzLmpzb24iLAogICAgImFwcHMvc3JtL3BhY2thZ2UtbG9jay5qc29uIiwKICAgICJhcHBzL3NybS9zY3JpcHRzL2RpYWdub3N0aWMtdGVsZW1ldHJ5LWFkb3B0aW9uLnRlc3QubWpzIiwKICAgICJhcHBzL3NybS9zY3JpcHRzL25hdGl2ZS1leGVjdXRpb24tYWRvcHRpb24udGVzdC5tanMiLAogICAgImFwcHMvc3JtL3NjcmlwdHMvb3BlcmF0aW9uLWNvbnRleHQudGVzdC5tanMiLAogICAgImFwcHMvc3JtL3NjcmlwdHMvcHJpdmF0ZS1ob3N0LmludGVncmF0aW9uLnRlc3QubWpzIiwKICAgICJhcHBzL3NybS9zY3JpcHRzL3JlcXVlc3QtcXVvdGEtYWRvcHRpb24udGVzdC5tanMiLAogICAgImFwcHMvc3JtL3NjcmlwdHMvc3VwcGxpZXItbG9jYXRpb24tYWRtaXNzaW9uLmludGVncmF0aW9uLnRlc3QubWpzIiwKICAgICJhcHBzL3NybS9zY3JpcHRzL3hyYXktcGVyZm9ybWFuY2UtYWRvcHRpb24udGVzdC5tanMiLAogICAgImFwcHMvc3JtL3NyYy9zZXJ2ZXIvcm9vdC1hdG9taWMtY2xhaW0tYWRvcHRpb24udGVzdC50cyIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtY29udHJhY3RzL3BhY2thZ2UuanNvbiIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtY29udHJhY3RzL3NyYy9pbmRleC5kLm10cyIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtY29udHJhY3RzL3NyYy9pbmRleC5tanMiLAogICAgInBhY2thZ2VzL2Fzc2lzdGFudC1jb250ZXh0LWNvbnRyYWN0cy90ZXN0L3Byb2N1cmVtZW50LWluc2lnaHRzLnRlc3QubWpzIiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1nYXRld2F5L3BhY2thZ2UuanNvbiIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtZ2F0ZXdheS9zcmMvaW5kZXguZC5tdHMiLAogICAgInBhY2thZ2VzL2Fzc2lzdGFudC1jb250ZXh0LWdhdGV3YXkvc3JjL2luZGV4Lm1qcyIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtZ2F0ZXdheS9zcmMvbXVsdGktc291cmNlLm1qcyIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtZ2F0ZXdheS90ZXN0L3Byb2N1cmVtZW50LWluc2lnaHRzLnRlc3QubWpzIiwKICAgICJwYWNrYWdlcy9tYXBzLWVtYmVkL3BhY2thZ2UuanNvbiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L2luZGV4LmQubXRzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvaW5kZXgubWpzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvaW5zdGFsbC1yZWN1cnJpbmcubWpzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvbWlncmF0aW9ucy8wMTItcmVjdXJyaW5nLWF1dGhvcml0eS5zcWwiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9taWdyYXRpb25zLzAxMy1yZWN1cnJpbmctcmVjZWl2ZXIuc3FsIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvbWlncmF0aW9ucy8wMTQtcmVjdXJyaW5nLWRlbGl2ZXJ5LnNxbCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L3BhY2thZ2UtbG9jay5qc29uIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvcGFja2FnZS5qc29uIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvcmVjdXJyaW5nLmQubXRzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvcmVjdXJyaW5nLm1qcyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZnJlc2gtcmVwb3J0L3BhY2thZ2UuanNvbiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZnJlc2gtcmVwb3J0L3Rlc3QvY3VycmVudC1mcmVzaC1yZXBvcnQudGVzdC5tanMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9wYWNrYWdlLWxvY2suanNvbiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3BhY2thZ2UuanNvbiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3BheWxvYWQtY2FwdHVyZS9wYWNrYWdlLmpzb24iLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9wYXlsb2FkLWNhcHR1cmUvdGVzdC9wdWJsaWMtcGFja2FnZS50ZXN0Lm1qcyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3JlYWRvbmx5LW1pc3MtcmVwb3J0L3BhY2thZ2UuanNvbiIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3JlYWRvbmx5LW1pc3MtcmVwb3J0L3Rlc3QvcmVhZG9ubHktbWlzcy1yZXBvcnQudGVzdC5tanMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9yb290LWF0b21pYy1jbGFpbS9wYWNrYWdlLmpzb24iLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9yb290LWF0b21pYy1jbGFpbS90ZXN0L3Jvb3QtYXRvbWljLWNsYWltLnRlc3QubWpzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL29wZXJhdGlvbi1jb250ZXh0LmQubXRzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL29wZXJhdGlvbi1jb250ZXh0Lm1qcyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9yZWN1cnJpbmctam9iLmQubXRzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvc3JjL3JlY3VycmluZy1qb2IubWpzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9wcml2YXRlLW9wZXJhdGlvbi1ob3N0LnRlc3QubWpzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvdGVzdC9yZWN1cnJpbmctY3VycmVudC1lMS50ZXN0Lm1qcyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvcmVjdXJyaW5nLWpvYi50ZXN0Lm1qcyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tc291cmNlLWh1Yi1jb250cmFjdHMvcGFja2FnZS5qc29uIiwKICAgICJzY3JpcHRzL2dvdmVybmFuY2UvcGxhdGZvcm0tc291cmNlLWh1Yi1mb3VuZGF0aW9uLnRlc3QubWpzIgogIF0sCiAgImFkZGVkUGF0aHMiOiBbCiAgICAiYXBwcy9hcmNoaXRlY3R1cmUtbGFiL3ByaXZhdGUtcmVjdXJyaW5nLXNvdXJjZS1hZG9wdGlvbi5qc29uIiwKICAgICJhcHBzL2FyY2hpdGVjdHVyZS1sYWIvcHJpdmF0ZS1yZWN1cnJpbmctc291cmNlLmpzb24iLAogICAgImFwcHMvYXJjaGl0ZWN0dXJlLWxhYi9wcml2YXRlLXJlY3VycmluZy1zb3VyY2UubWpzIiwKICAgICJhcHBzL2FyY2hpdGVjdHVyZS1sYWIvdGVzdC9wcml2YXRlLXJlY3VycmluZy1zb3VyY2UudGVzdC5tanMiLAogICAgImFwcHMvaWRlbnRpdHktcnVudGltZS9zcmMvcmVwb3J0LWVtYWlsLnRzIiwKICAgICJhcHBzL2lkZW50aXR5LXJ1bnRpbWUvdGVzdC9yZXBvcnQtZW1haWwudGVzdC5tanMiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS9zY3JpcHRzL21pZ3JhdGUtcmVjdXJyaW5nLm1qcyIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NxbC8wMDQtcmVjdXJyaW5nLXN1YnNjcmlwdGlvbnMuc3FsIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc3FsLzAwNS1yZXBvcnQtZGVsaXZlcnkuc3FsIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc3JjL3JlY3VycmluZy5tanMiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS90ZXN0cy9yZWN1cnJpbmctc3Vic2NyaXB0aW9ucy50ZXN0Lm1qcyIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3Rlc3RzL3JlcG9ydC1kZWxpdmVyeS50ZXN0Lm1qcyIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL2RvY3MvcHJpdmF0ZS1yZWN1cnJpbmctZGV2ZWxvcG1lbnQucGwubWQiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9taWdyYXRpb25zLzAwNC1yZWN1cnJpbmctbW9uaXRvcmluZy5zcWwiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS9zcmMvcmVjdXJyaW5nLm1qcyIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3NyYy93b3JrZXIubWpzIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvdGVzdC9yZWN1cnJpbmctbW9uaXRvcmluZy50ZXN0Lm1qcyIsCiAgICAiYXBwcy9zZy1ydW50aW1lL2Fzc2lzdGFudC1lY3ItcHJlY2lzaW9uLWludGVncmF0aW9uLmpzb24iLAogICAgImFwcHMvc2ctcnVudGltZS9wcml2YXRlLXJlY3VycmluZy1zb3VyY2UtYWRvcHRpb24uanNvbiIsCiAgICAiYXBwcy9zZy1ydW50aW1lL3Rlc3RzL2Fzc2lzdGFudC1lY3ItcHJlY2lzaW9uLWludGVncml0eS5tanMiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9wcm9jdXJlbWVudC1pbnNpZ2h0cy1jb250ZXh0LnRlc3QudHMiLAogICAgImFwcHMvc3JtL3ByaXZhdGUtcmVjdXJyaW5nLXNvdXJjZS1hZG9wdGlvbi5qc29uIiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1jb250cmFjdHMvdGVzdC9wcm9jdXJlbWVudC1pbnNpZ2h0cy50ZXN0Lm1qcyIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtZ2F0ZXdheS90ZXN0L3Byb2N1cmVtZW50LWluc2lnaHRzLnRlc3QubWpzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvaW5zdGFsbC1yZWN1cnJpbmcubWpzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvbWlncmF0aW9ucy8wMTItcmVjdXJyaW5nLWF1dGhvcml0eS5zcWwiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9taWdyYXRpb25zLzAxMy1yZWN1cnJpbmctcmVjZWl2ZXIuc3FsIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvbWlncmF0aW9ucy8wMTQtcmVjdXJyaW5nLWRlbGl2ZXJ5LnNxbCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L3JlY3VycmluZy5kLm10cyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L3JlY3VycmluZy5tanMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvcmVjdXJyaW5nLWpvYi5kLm10cyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9yZWN1cnJpbmctam9iLm1qcyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvcmVjdXJyaW5nLWN1cnJlbnQtZTEudGVzdC5tanMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3JlY3VycmluZy1qb2IudGVzdC5tanMiCiAgXSwKICAicmVjdXJyaW5nQWRkZWRQYXRocyI6IFsKICAgICJhcHBzL2FyY2hpdGVjdHVyZS1sYWIvcHJpdmF0ZS1yZWN1cnJpbmctc291cmNlLWFkb3B0aW9uLmpzb24iLAogICAgImFwcHMvYXJjaGl0ZWN0dXJlLWxhYi9wcml2YXRlLXJlY3VycmluZy1zb3VyY2UuanNvbiIsCiAgICAiYXBwcy9hcmNoaXRlY3R1cmUtbGFiL3ByaXZhdGUtcmVjdXJyaW5nLXNvdXJjZS5tanMiLAogICAgImFwcHMvYXJjaGl0ZWN0dXJlLWxhYi90ZXN0L3ByaXZhdGUtcmVjdXJyaW5nLXNvdXJjZS50ZXN0Lm1qcyIsCiAgICAiYXBwcy9pZGVudGl0eS1ydW50aW1lL3NyYy9yZXBvcnQtZW1haWwudHMiLAogICAgImFwcHMvaWRlbnRpdHktcnVudGltZS90ZXN0L3JlcG9ydC1lbWFpbC50ZXN0Lm1qcyIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3NjcmlwdHMvbWlncmF0ZS1yZWN1cnJpbmcubWpzIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvc3FsLzAwNC1yZWN1cnJpbmctc3Vic2NyaXB0aW9ucy5zcWwiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS9zcWwvMDA1LXJlcG9ydC1kZWxpdmVyeS5zcWwiLAogICAgImFwcHMvaW5zaWdodHMtcnVudGltZS9zcmMvcmVjdXJyaW5nLm1qcyIsCiAgICAiYXBwcy9pbnNpZ2h0cy1ydW50aW1lL3Rlc3RzL3JlY3VycmluZy1zdWJzY3JpcHRpb25zLnRlc3QubWpzIiwKICAgICJhcHBzL2luc2lnaHRzLXJ1bnRpbWUvdGVzdHMvcmVwb3J0LWRlbGl2ZXJ5LnRlc3QubWpzIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvZG9jcy9wcml2YXRlLXJlY3VycmluZy1kZXZlbG9wbWVudC5wbC5tZCIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL21pZ3JhdGlvbnMvMDA0LXJlY3VycmluZy1tb25pdG9yaW5nLnNxbCIsCiAgICAiYXBwcy9uZXdzZmVlZC1ydW50aW1lL3NyYy9yZWN1cnJpbmcubWpzIiwKICAgICJhcHBzL25ld3NmZWVkLXJ1bnRpbWUvc3JjL3dvcmtlci5tanMiLAogICAgImFwcHMvbmV3c2ZlZWQtcnVudGltZS90ZXN0L3JlY3VycmluZy1tb25pdG9yaW5nLnRlc3QubWpzIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvcHJpdmF0ZS1yZWN1cnJpbmctc291cmNlLWFkb3B0aW9uLmpzb24iLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9wcm9jdXJlbWVudC1pbnNpZ2h0cy1jb250ZXh0LnRlc3QudHMiLAogICAgImFwcHMvc3JtL3ByaXZhdGUtcmVjdXJyaW5nLXNvdXJjZS1hZG9wdGlvbi5qc29uIiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1jb250cmFjdHMvdGVzdC9wcm9jdXJlbWVudC1pbnNpZ2h0cy50ZXN0Lm1qcyIsCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtZ2F0ZXdheS90ZXN0L3Byb2N1cmVtZW50LWluc2lnaHRzLnRlc3QubWpzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvaW5zdGFsbC1yZWN1cnJpbmcubWpzIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvbWlncmF0aW9ucy8wMTItcmVjdXJyaW5nLWF1dGhvcml0eS5zcWwiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9jdXJyZW50LWUxLWF1dGhvcml0eS9taWdyYXRpb25zLzAxMy1yZWN1cnJpbmctcmVjZWl2ZXIuc3FsIiwKICAgICJwYWNrYWdlcy9wbGF0Zm9ybS1jb250cmFjdHMvY3VycmVudC1lMS1hdXRob3JpdHkvbWlncmF0aW9ucy8wMTQtcmVjdXJyaW5nLWRlbGl2ZXJ5LnNxbCIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L3JlY3VycmluZy5kLm10cyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL2N1cnJlbnQtZTEtYXV0aG9yaXR5L3JlY3VycmluZy5tanMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy9zcmMvcmVjdXJyaW5nLWpvYi5kLm10cyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3NyYy9yZWN1cnJpbmctam9iLm1qcyIsCiAgICAicGFja2FnZXMvcGxhdGZvcm0tY29udHJhY3RzL3Rlc3QvcmVjdXJyaW5nLWN1cnJlbnQtZTEudGVzdC5tanMiLAogICAgInBhY2thZ2VzL3BsYXRmb3JtLWNvbnRyYWN0cy90ZXN0L3JlY3VycmluZy1qb2IudGVzdC5tanMiCiAgXSwKICAicHJlZGVjZXNzb3JQcm9qZWN0aW9uUGF0aHMiOiBbCiAgICAicGFja2FnZXMvYXNzaXN0YW50LWNvbnRleHQtZ2F0ZXdheS9zcmMvZWNvbm9taWMtY2FsZW5kYXIubWpzIiwKICAgICJwYWNrYWdlcy9hc3Npc3RhbnQtY29udGV4dC1nYXRld2F5L3Rlc3QvZWNvbm9taWMtY2FsZW5kYXIudGVzdC5tanMiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9hc3Npc3RhbnQtZWNyLWludGVncml0eS5tanMiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9hc3Npc3RhbnQtZWNyLWludGVncml0eS50ZXN0Lm1qcyIsCiAgICAiYXBwcy9zZy1ydW50aW1lL3Rlc3RzL2Fzc2lzdGFudC1lY3ItcHJlY2lzaW9uLWludGVncml0eS5tanMiLAogICAgImFwcHMvc2ctcnVudGltZS90ZXN0cy9wY2ktc21hcnQtaW50ZWdyaXR5LnRlc3QubWpzIiwKICAgICJhcHBzL3NnLXJ1bnRpbWUvYXNzaXN0YW50LWVjci1wcmVjaXNpb24taW50ZWdyYXRpb24uanNvbiIKICBdLAogICJydW50aW1lQWN0aXZhdGVkIjogZmFsc2UsCiAgIm5ld0dyYW50c0luc3RhbGxlZCI6IGZhbHNlLAogICJwcm92aWRlckNhbGxzUGVyZm9ybWVkIjogZmFsc2UsCiAgImRlcGxveW1lbnRQZXJmb3JtZWQiOiBmYWxzZQp9Cg==','base64')

import {PRIVATE_RECURRING_COMPLETION_REVIEW,PRIVATE_RECURRING_COMPLETION_PROVENANCE} from './controlled-package-ci.mjs'
function completeRecurringFixture(){
 const review=PRIVATE_RECURRING_COMPLETION_REVIEW,files=Object.entries(review.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status}))
 return {files,p:{...pr(),number:review.prNumber,changed_files:files.length,base:{...pr().base,sha:review.baseSha},head:{...pr().head,sha:review.sourceSha,ref:review.branch}}}
}
test('complete recurring review preserves both accepted sets and adds only the remaining FRESH acceptance test',()=>{
 assert.equal(createHash('sha256').update(JSON.stringify(PRIVATE_RECURRING_REVIEW.entries)).digest('hex'),'0e92b98f27170fb1345301025e4101bdc37d07290a0f2ea83b9c07cc5b8e22bd')
 assert.equal(createHash('sha256').update(JSON.stringify(PRIVATE_RECURRING_FINAL_REVIEW.entries)).digest('hex'),'4764a4c5a77d84f7751626ab77fcba4b204b134e9e71f4fb282ea46275f1eec9')
 assert.equal(createHash('sha256').update(finalRecurringBytes).digest('hex'),PRIVATE_RECURRING_FINAL_PROVENANCE.recordSha256)
 const next=PRIVATE_RECURRING_COMPLETION_REVIEW.entries
 assert.equal(Object.keys(next).length,124)
 assert.deepEqual(Object.keys(next).filter(p=>!Object.hasOwn(PRIVATE_RECURRING_FINAL_REVIEW.entries,p)),['apps/sg-runtime/tests/xray-fresh-performance-adoption.test.mjs'])
 assert.equal(createHash('sha256').update(JSON.stringify(next)).digest('hex'),'e575efe03510f7096e2cdfd7119880be79d0fdf1c28dac37d479b4af67846782')
 const pins=['apps/architecture-lab/private-recurring-source.json','apps/architecture-lab/private-recurring-source.mjs',...Object.values(PRIVATE_RECURRING_PROVENANCE.adoptions)]
 assert.deepEqual(Object.keys(PRIVATE_RECURRING_FINAL_REVIEW.entries).filter(p=>JSON.stringify(next[p])!==JSON.stringify(PRIVATE_RECURRING_FINAL_REVIEW.entries[p])).sort(),pins.sort())
})
test('complete recurring review rejects mixed, missing, changed, foreign and unsafe sources',()=>{
 const {files,p}=completeRecurringFixture();assertArchitectureFiles(p,files);assert.equal(selectCandidate(context(),p,p.head.sha,{files}),p.head.sha)
 for(const f of files){assertPrivateRecurringReviewEntry(f,'100644 blob '+f.sha+'\t'+f.filename+'\0');rejection(()=>assertPrivateRecurringReviewEntry(f,'120000 blob '+f.sha+'\t'+f.filename+'\0'))}
 for(const edit of [f=>f.pop(),f=>f.push(f[0]),f=>f[0].sha='f'.repeat(40),f=>f[0].status='removed',f=>f[0].previous_filename='other',f=>f[0].filename='apps/sg-runtime/unreviewed.mjs',f=>{const old=PRIVATE_RECURRING_FINAL_REVIEW.entries[PRIVATE_RECURRING_PROVENANCE.recordPath];Object.assign(f.find(e=>e.filename===PRIVATE_RECURRING_PROVENANCE.recordPath),{sha:old.sha})}]){
  const f=structuredClone(files);edit(f);rejection(()=>selectCandidate(context(),{...p,changed_files:f.length},p.head.sha,{files:f}))
 }
 for(const patch of [{number:1000},{head:{...p.head,ref:'architecture/borrowed'}},{user:{login:'untrusted'}}])rejection(()=>selectCandidate(context(),{...p,...patch},p.head.sha,{files}))
})
function completeRecurringMetadataFixture(){
 const {options}=recurringMetadataFixture(),record=JSON.parse(completeRecurringBytes),adoptions=structuredClone(options.adoptions)
 for(const a of Object.values(adoptions))a.sourceRecordSha256=PRIVATE_RECURRING_COMPLETION_PROVENANCE.recordSha256
 return {record,options:{...options,adoptions,digestForPath:p=>record.sourceDigests[p]}}
}
test('complete recurring record authenticates all368 sources and refuses FRESH, receipt, adoption or record drift',()=>{
 const {record,options}=completeRecurringMetadataFixture();assert.equal(Object.keys(assertPrivateRecurringRecord(completeRecurringBytes,options).sourceDigests).length,368)
 const p='apps/sg-runtime/tests/xray-fresh-performance-adoption.test.mjs'
 assert(Object.hasOwn(record.sourceDigests,p));rejection(()=>assertPrivateRecurringRecord(completeRecurringBytes,{...options,digestForPath:q=>q===p?'0'.repeat(64):record.sourceDigests[q]}))
 rejection(()=>assertPrivateRecurringRecord(Buffer.concat([completeRecurringBytes,Buffer.from('\n')]),options))
 rejection(()=>assertPrivateRecurringRecord(completeRecurringBytes,{...options,adoptions:finalRecurringMetadataFixture().options.adoptions}))
 const h=Object.keys(options.historicalReceipts)[0];rejection(()=>assertPrivateRecurringRecord(completeRecurringBytes,{...options,historicalReceipts:{...options.historicalReceipts,[h]:Buffer.from('{}')}}))
})
test('complete recurring proof preserves legacy Root without claiming runtime activation',()=>{
 const {options}=completeRecurringMetadataFixture(),b=options.currentReceipts['apps/sg-runtime/operation-integration.json'],r=JSON.parse(b)
 assert.deepEqual(privateRecurringProofContract(r,completeRecurringBytes,b),privateRecurringProofContract(r,finalRecurringBytes,b))
 const record=JSON.parse(completeRecurringBytes);for(const flag of ['runtimeActivated','newGrantsInstalled','providerCallsPerformed','deploymentPerformed'])assert.equal(record[flag],false)
 rejection(()=>privateRecurringProofContract(r,completeRecurringBytes,Buffer.concat([b,Buffer.from('\n')])))
})


function piShellFixture(){
 const r=PRIVATE_RECURRING_SHELL_REVIEW,files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status}))
 return{r,files,p:{...pr(),number:r.prNumber,changed_files:files.length,base:{...pr().base,sha:r.baseSha},head:{...pr().head,sha:r.sourceSha,ref:r.branch}}}
}
test('PI completion admits exactly eighteen owner-routed source versions and regular modes',()=>{
 const {r,files,p}=piShellFixture();assert.equal(files.length,18);assert.equal(r.prNumber,1014)
 assert.equal(createHash('sha256').update(JSON.stringify(r.entries)).digest('hex'),'9833b46d3daf5335c5166919be7fe40544c8f408c42ed4b809fb2d7c86176ac9')
 assert.deepEqual([...new Set(Object.values(r.entries).map(e=>e.projectKey))].sort(),['ARCHITECTURE','SG2'])
 assertArchitectureFiles(p,files);assert.equal(selectCandidate(context(),p,r.sourceSha,{files}),r.sourceSha)
 for(const f of files){assertPrivateRecurringReviewEntry(f,'100644 blob '+f.sha+'\t'+f.filename+'\0');for(const mode of ['100755','120000','160000'])rejection(()=>assertPrivateRecurringReviewEntry(f,mode+' blob '+f.sha+'\t'+f.filename+'\0'))}
})
test('PI shell correction rejects changed scope, source bytes, status and borrowed owner identity',()=>{
 const {r,files,p}=piShellFixture()
 for(const edit of [f=>f.pop(),f=>f.push(f[0]),f=>f[0].sha='f'.repeat(40),f=>f[0].status='removed',f=>f[0].previous_filename='elsewhere',f=>f[0].filename='apps/sg-runtime/app/api/unreviewed.ts']){
  const bad=structuredClone(files);edit(bad);rejection(()=>selectCandidate(context(),{...p,changed_files:bad.length},r.sourceSha,{files:bad}))
 }
 for(const edit of [q=>q.number=995,q=>q.head.ref='architecture/pi-private-recurring-20261111',q=>q.head.ref='architecture/another',q=>q.head.repo.full_name='attacker/fork',q=>q.user.login='attacker',q=>q.base.ref='staging',q=>q.head.sha=sha]){
  const bad=structuredClone(p);edit(bad);rejection(()=>selectCandidate(context(),bad,r.sourceSha,{files}))
 }
})
test('PI shell correction cannot reuse or alter any of the three accepted recurring review sets',()=>{
 const shell=piShellFixture()
 for(const old of [PRIVATE_RECURRING_REVIEW,PRIVATE_RECURRING_FINAL_REVIEW,PRIVATE_RECURRING_COMPLETION_REVIEW]){
  const files=Object.entries(old.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status})),p={...pr(),number:old.prNumber,changed_files:files.length,base:{...pr().base,sha:old.baseSha},head:{...pr().head,sha:old.sourceSha,ref:old.branch}}
  assert.equal(selectCandidate(context(),p,p.head.sha,{files}),p.head.sha)
  rejection(()=>selectCandidate(context(),{...shell.p,changed_files:files.length},shell.r.sourceSha,{files}))
  rejection(()=>selectCandidate(context(),{...p,changed_files:shell.files.length},p.head.sha,{files:shell.files}))
 }
})

import {assertPiCompletionRecord} from './controlled-package-ci.mjs'
const piCompletionRecord=Buffer.from("{\n  \"schemaVersion\": \"1.0.0\",\n  \"taskId\": \"SG2-PI-RECURRING-E2E-20261111\",\n  \"targetEnvironment\": \"development\",\n  \"scope\": \"PROCUREMENT_INSIGHTS_LIBRARY_AND_SOURCE_ACTION_COMPLETION\",\n  \"baseCandidateSha\": \"1ab05e295fa974cb9d92f34b5f472207c45da45c\",\n  \"magicPathRevision\": \"471325033734762496\",\n  \"sourceDigests\": {\n    \"apps/insights-runtime/src/publication-query.mjs\": \"61a3b2b606af726b835a91e4592ea049bf37efaa596ce08bafae59bb74996243\",\n    \"apps/insights-runtime/src/subscription-api.mjs\": \"0ded6891898033e4a5657c54bace8c56b11e9911a016c593733cd5320d14e327\",\n    \"apps/insights-runtime/src/subscription-store.mjs\": \"dd159b75554c429660fc04276993fb19e02e8bc794b4d98e26e1ddfae4693a9b\",\n    \"apps/insights-runtime/tests/report-library.test.mjs\": \"f17dc930fc82e33cb9141257b0965581f5d49e56eb1d686593f7222bacd078c4\",\n    \"apps/insights-runtime/tests/subscriptions.test.mjs\": \"f3a33986059e5f985478f786c90a532b5d0ea55e87974593baeab62db17822f4\",\n    \"apps/sg-runtime/components/procurement-insights/inline-item.tsx\": \"4920e9315509d0e053ce50501cdf24ef1c5bddd306ecd1db430f51e495eb297a\",\n    \"apps/sg-runtime/components/procurement-insights/reports.tsx\": \"b888e0b328bd93898e78f526bf9a9f3eb0eef8d61265ff2ac6438b3e2ee45e3e\",\n    \"apps/sg-runtime/components/procurement-insights/workspace.css\": \"47a92d5c11f9e5d325271a7bc7cd1efe47d42e8229e3281f240b64d77a67c5dd\",\n    \"apps/sg-runtime/components/procurement-insights/workspace.tsx\": \"5df38d04b12418e58fa1d682bb4651e008abb6e28a455d090de159c9eaded384\",\n    \"apps/sg-runtime/package.json\": \"b3781339ad7260d054ebf37b6e2df4f163ce01c51c91d9bc43e99ae8c9b4aff5\",\n    \"apps/sg-runtime/tests/procurement-insights-completion.test.mjs\": \"ea0b0cba039ff6555cd94f7ff9c9495a37e71e15603209efa40896a0f2d39429\",\n    \"apps/sg-runtime/tests/procurement-insights-completion-integrity.mjs\": \"2013483eefce5ab9b5ed7bc64a3c6a0b5d53e08d70e19a399da74d96dafb6e45\",\n    \"apps/sg-runtime/tests/procurement-insights-shell-integrity.mjs\": \"504b57afdcee1b2698ffc1ca11cd20d604fc9fc82e25a5a3b05d5000686df3aa\"\n  },\n  \"preservedReceipts\": {\n    \"apps/sg-runtime/procurement-insights-shell-integration.json\": \"1b1279e669e955e604c7c646482a6ce119eac5eeb09491ade78a37aa7fc133a1\",\n    \"apps/architecture-lab/private-recurring-source.json\": \"75877d5750e07d1c8172be0af76bc5933f2eeefc22cc39747a2621b9cab24619\",\n    \"apps/sg-runtime/operation-integration.json\": \"a6bf50993c98a71aeccd349dd904baafb53b3cd653324d97bab3fc5e34ac509f\",\n    \"apps/srm/operation-integration.json\": \"1303ac82c0570ca4929f64e1620e2ec7a6bfd3809607f57eb33da621c8ecd06d\",\n    \"apps/newsfeed-runtime/operation-integration.json\": \"a8b43f4f6213806843160d4373bb62bfd9357ba03cfbc16865fb2bce266f88f1\",\n    \"apps/sg-runtime/assistant-context-integration.json\": \"d932f227977789643086b6a9eb179598a6f48071964b2d26ba82d25fceb7b2ec\",\n    \"apps/newsfeed-runtime/assistant-context-integration.json\": \"4057379e02c7b698f3f24348c40b84275d92c3a892b55e96b1c6d23175298dfc\",\n    \"apps/newsfeed-runtime/saved-searches-integration.json\": \"fcfea3ae736cfd3446dac7c70c34f6f59a723a48bdae11234706d76f01652a6c\",\n    \"apps/sg-runtime/procurement-insights-integration.json\": \"6dca06d8b0731e585925100b0578d41a61711f335940350d1ea32c296a3d7177\",\n    \"apps/sg-runtime/assistant-ecr-integration.json\": \"5814e2e5cbdf1a32d22cff3aa55de806ec34c9debdecc21ff06c4f9f887a82bc\",\n    \"apps/sg-runtime/assistant-markdown-integration.json\": \"27ff06aff8bc44592f0073732748834b7759182fa4307d901c7d63304381a38b\",\n    \"apps/sg-runtime/registration-stage-i-integration.json\": \"4a7a572e67e12ed73c523502cef4cb432009e735737df851419d80898653f414\",\n    \"apps/sg-runtime/assistant-send-arrow-integration.json\": \"62c6af6817a022c31788d801cc0eac293a24b3f25d9e529d32b1bff4908fa230\",\n    \"apps/architecture-lab/private-recurring-source-adoption.json\": \"a79c186897851acb93142949fe7aee19184cbfe68b3acdf51cbda084c00c1254\",\n    \"apps/sg-runtime/private-recurring-source-adoption.json\": \"edf9d51c199251e148b39c92a3084944c1a4b8419be29175c88b6e2583df11f2\",\n    \"apps/srm/private-recurring-source-adoption.json\": \"88d0252f634eface35b34adf31ac97cbf0d396fcf1fe6da452c74bdc23c7c633\"\n  },\n  \"authorisationChanged\": false,\n  \"schemaChanged\": false,\n  \"providerCallsPerformed\": false,\n  \"deploymentPerformed\": false\n}\n")
test('trusted PI completion binds all current source bytes and the same sixteen predecessor receipts as pure data',()=>{
 const a=JSON.parse(piCompletionRecord),options={sha256ForPath:p=>a.sourceDigests[p]??a.preservedReceipts[p],blobForPath:p=>PRIVATE_RECURRING_SHELL_REVIEW.entries[p].sha,historicalDigestForPath:(sha,p)=>{assert.equal(sha,a.baseCandidateSha);return a.preservedReceipts[p]}}
 assert.equal(Object.keys(assertPiCompletionRecord(piCompletionRecord,options).sourceDigests).length,13)
 for(const p of Object.keys(a.sourceDigests)){
  rejection(()=>assertPiCompletionRecord(piCompletionRecord,{...options,sha256ForPath:q=>q===p?'0'.repeat(64):options.sha256ForPath(q)}))
  rejection(()=>assertPiCompletionRecord(piCompletionRecord,{...options,blobForPath:q=>q===p?'0'.repeat(40):options.blobForPath(q)}))
 }
 for(const p of Object.keys(a.preservedReceipts))for(const field of ['sha256ForPath','historicalDigestForPath']){
  const value={...options,[field]:field==='sha256ForPath'?q=>q===p?'0'.repeat(64):options.sha256ForPath(q):(sha,q)=>q===p?'0'.repeat(64):options.historicalDigestForPath(sha,q)}
  rejection(()=>assertPiCompletionRecord(piCompletionRecord,value))
 }
 rejection(()=>assertPiCompletionRecord(Buffer.concat([piCompletionRecord,Buffer.from(' ')]),options))
})
test('complete registration admission pins67 entries and preserves all old59/48/41 reviews',async()=>{
 const c=await import('./controlled-package-ci.mjs')
 assert.equal(Object.keys(c.REGISTRATION_SDK_FIXTURE_HISTORY_REVIEW.entries).length,67)
 assert.equal(Object.keys(c.REGISTRATION_SDK_COMPLETE_HISTORY_REVIEW.entries).length,67)
 assert.deepEqual(Object.keys(c.REGISTRATION_SDK_FIXTURE_HISTORY_REVIEW.entries).filter(p=>JSON.stringify(c.REGISTRATION_SDK_FIXTURE_HISTORY_REVIEW.entries[p])!==JSON.stringify(c.REGISTRATION_SDK_COMPLETE_HISTORY_REVIEW.entries[p])).sort(),["apps/architecture-lab/test/sdk-compatibility.test.mjs","apps/sg-runtime/tests/organisation-sdk-history.test.mjs","packages/platform-contracts/readonly-miss-report/test/readonly-miss-report.test.mjs","packages/platform-contracts/test/organisation-sdk-compatibility.json","packages/platform-contracts/test/organisation-sdk-compatibility.mjs","packages/platform-contracts/test/organisation-sdk-compatibility.test.mjs"])
 assert.equal(Object.keys(c.REGISTRATION_SDK_IDENTITY_HISTORY_REVIEW.entries).length,65)
 assert.equal(Object.keys(c.REGISTRATION_SDK_RECONCILED_REVIEW.entries).length,65)
 assert.deepEqual(Object.keys(c.REGISTRATION_SDK_FIXTURE_HISTORY_REVIEW.entries).filter(p=>JSON.stringify(c.REGISTRATION_SDK_FIXTURE_HISTORY_REVIEW.entries[p])!==JSON.stringify(c.REGISTRATION_SDK_RECONCILED_REVIEW.entries[p])).sort(),["apps/architecture-lab/private-recurring-source.mjs","apps/architecture-lab/test/private-recurring-source.test.mjs","apps/architecture-lab/test/sdk-compatibility.test.mjs","apps/sg-runtime/tests/organisation-sdk-history.test.mjs","packages/platform-contracts/readonly-miss-report/test/readonly-miss-report.test.mjs","packages/platform-contracts/test/organisation-sdk-compatibility.json","packages/platform-contracts/test/organisation-sdk-compatibility.mjs","packages/platform-contracts/test/organisation-sdk-compatibility.test.mjs"])
 for(const [filename,e]of Object.entries(c.REGISTRATION_SDK_RECONCILED_REVIEW.entries))c.assertRegistrationSdkReviewEntry({filename,status:e.status,sha:e.sha},e.mode+' blob '+e.sha+'\t'+filename+'\0')
 assert.equal(Object.keys(c.REGISTRATION_SDK_TEST_SOURCE_REVIEW.entries).length,59)
 assert.equal(Object.keys(c.REGISTRATION_SDK_COMPLETE_REVIEW.entries).length,59)
 assert.equal(Object.keys(c.REGISTRATION_SDK_PREVIOUS_REVIEW.entries).length,48)
 assert.equal(Object.keys(c.REGISTRATION_SDK_INITIAL_REVIEW.entries).length,41)
 assert.deepEqual(Object.fromEntries(['ARCHITECTURE','SG2','SRM'].map(p=>[p,Object.values(c.REGISTRATION_SDK_FIXTURE_HISTORY_REVIEW.entries).filter(e=>e.projectKey===p).length])),{ARCHITECTURE:36,SG2:17,SRM:14})
 for(const [filename,e]of Object.entries(c.REGISTRATION_SDK_FIXTURE_HISTORY_REVIEW.entries)){
  c.assertRegistrationSdkReviewEntry({filename,status:e.status,sha:e.sha},e.mode+' blob '+e.sha+'\t'+filename+'\0')
  assert.throws(()=>c.assertRegistrationSdkReviewEntry({filename,status:e.status,sha:'0'.repeat(40)},e.mode+' blob '+e.sha+'\t'+filename+'\0'))
 }
})
test('reconciled165-file source record remains closed to byte changes, forged records and receipt rewriting',async()=>{
 const c=await import('./controlled-package-ci.mjs'),fs=await import('node:fs'),crypto=await import('node:crypto'),cp=await import('node:child_process')
 const bytes=fs.readFileSync(new URL('../../Canon/proposals/registration-recurring-admission-20261111/source-record.json',import.meta.url)),r=JSON.parse(bytes)
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),c.REGISTRATION_SDK_RECONCILED_PROVENANCE.recordDigest)
 const maps={...r.sourceDigests,...r.compatibilityTestSourceDigests,...r.preservedSourceDigests,...r.consumerSourceDigests.SG2,...r.consumerSourceDigests.SRM},receipts={},historicalReceipts={}
 for(const project of ['SG2','SRM']){
  const p='apps/'+(project==='SG2'?'sg-runtime':'srm')+'/operation-integration.json',raw=cp.execFileSync('git',['show',r.previousSourceSha+':'+p]),prior=JSON.parse(raw)
  historicalReceipts[project]=raw
  receipts[project]={...prior,sdkSourceContinuations:[{schemaVersion:'1.0',acceptanceId:'organisation-bootstrap-v1',taskId:c.REGISTRATION_SDK_PROVENANCE.bindings[project].taskId,targetEnvironment:'development',previousReceiptSha256:crypto.createHash('sha256').update(raw).digest('hex')}]}
 }
 assert.deepEqual(c.assertRegistrationSdkRecord(bytes,{digestForPath:p=>maps[p],receipts,historicalReceipts}),r)
 const target='packages/platform-contracts/src/recurring-job.mjs'
 assert.throws(()=>c.assertRegistrationSdkRecord(bytes,{digestForPath:p=>p===target?'0'.repeat(64):maps[p],receipts,historicalReceipts}))
 const bad=structuredClone(receipts);bad.SG2.contract.sourceDigest='0'.repeat(64)
 assert.throws(()=>c.assertRegistrationSdkRecord(bytes,{digestForPath:p=>maps[p],receipts:bad,historicalReceipts}))
 const forged=structuredClone(r);forged.runtimeOptedIn=true
 assert.throws(()=>c.assertRegistrationSdkRecord(Buffer.from(JSON.stringify(forged)+'\n'),{digestForPath:p=>maps[p],receipts,historicalReceipts}))
})

test('the complete67 metadata keeps all current and immutable guard checks closed',async()=>{
 const c=await import('./controlled-package-ci.mjs'),fs=await import('node:fs'),cp=await import('node:child_process'),crypto=await import('node:crypto');
 const review=JSON.parse(fs.readFileSync(new URL('../../Canon/proposals/registration-complete-history-closure-20261111/source-review.json',import.meta.url))),r=review.sourceRecord,b=Buffer.from(JSON.stringify(r,null,2)+'\n');
 assert.equal(crypto.createHash('sha256').update(b).digest('hex'),c.REGISTRATION_SDK_COMPLETE_HISTORY_PROVENANCE.recordDigest);
 const maps={...r.preservedSourceDigests,...r.sourceDigests,...r.compatibilityTestSourceDigests,...r.consumerSourceDigests.SG2,...r.consumerSourceDigests.SRM},receipts={},historicalReceipts={};
 for(const project of ['SG2','SRM']){const p='apps/'+(project==='SG2'?'sg-runtime':'srm')+'/operation-integration.json',raw=cp.execFileSync('git',['show',r.previousSourceSha+':'+p]),prior=JSON.parse(raw);historicalReceipts[project]=raw;receipts[project]={...prior,sdkSourceContinuations:[{schemaVersion:'1.0',acceptanceId:'organisation-bootstrap-v1',taskId:c.REGISTRATION_SDK_PROVENANCE.bindings[project].taskId,targetEnvironment:'development',previousReceiptSha256:crypto.createHash('sha256').update(raw).digest('hex')}]};}
 assert.deepEqual(c.assertRegistrationSdkRecord(b,{digestForPath:p=>maps[p],receipts,historicalReceipts}),r);
 for(const target of c.REGISTRATION_SDK_COMPLETE_HISTORY_PROVENANCE.guardCurrentOverrides)assert.throws(()=>c.assertRegistrationSdkRecord(b,{digestForPath:p=>p===target?r.preservedSourceDigests[p]:maps[p],receipts,historicalReceipts}),/REGISTRATION_SDK_SOURCE_BYTES_REJECTED/);
 const bad=structuredClone(r);bad.runtimeOptedIn=true;assert.throws(()=>c.assertRegistrationSdkRecord(Buffer.from(JSON.stringify(bad)+'\n'),{digestForPath:p=>maps[p],receipts,historicalReceipts}));
});
test('fixture correction record keeps all source and historical boundaries closed',async()=>{
 const c=await import('./controlled-package-ci.mjs'),fs=await import('node:fs'),cp=await import('node:child_process'),crypto=await import('node:crypto');const r=JSON.parse(fs.readFileSync(new URL('../../Canon/proposals/registration-history-test-fixtures-20261111/source-review.json',import.meta.url))).sourceRecord,b=Buffer.from(JSON.stringify(r,null,2)+'\n');assert.equal(crypto.createHash('sha256').update(b).digest('hex'),c.REGISTRATION_SDK_FIXTURE_PROVENANCE.recordDigest);
 const maps={...r.preservedSourceDigests,...r.sourceDigests,...r.compatibilityTestSourceDigests,...r.consumerSourceDigests.SG2,...r.consumerSourceDigests.SRM},receipts={},historicalReceipts={};for(const project of ['SG2','SRM']){const p='apps/'+(project==='SG2'?'sg-runtime':'srm')+'/operation-integration.json',raw=cp.execFileSync('git',['show',r.previousSourceSha+':'+p]);historicalReceipts[project]=raw;receipts[project]={...JSON.parse(raw),sdkSourceContinuations:[{schemaVersion:'1.0',acceptanceId:'organisation-bootstrap-v1',taskId:c.REGISTRATION_SDK_PROVENANCE.bindings[project].taskId,targetEnvironment:'development',previousReceiptSha256:crypto.createHash('sha256').update(raw).digest('hex')}]};}
 assert.deepEqual(c.assertRegistrationSdkRecord(b,{digestForPath:p=>maps[p],receipts,historicalReceipts}),r);for(const target of ["apps/architecture-lab/test/sdk-compatibility.test.mjs","packages/platform-contracts/readonly-miss-report/test/readonly-miss-report.test.mjs","apps/sg-runtime/tests/organisation-sdk-history.test.mjs"])assert.throws(()=>c.assertRegistrationSdkRecord(b,{digestForPath:p=>p===target?'0'.repeat(64):maps[p],receipts,historicalReceipts}),/REGISTRATION_SDK_SOURCE_BYTES_REJECTED/);
});
test('all three exact67 and both approved65 physical graphs reject mixed, native and recurring drift',{timeout:120000},async t=>{
 const c=await import('./controlled-package-ci.mjs'),f=await import('node:fs'),p=await import('node:path'),os=await import('node:os'),cp=await import('node:child_process');
 const repo=cp.execFileSync('git',['rev-parse','--show-toplevel'],{encoding:'utf8'}).trim();
 const immutableInputs=new Map();
 const readGit=(sha,name)=>{
  const key=sha+':'+name;
  if(!immutableInputs.has(key))immutableInputs.set(key,cp.execFileSync('git',['show',key],{cwd:repo,stdio:['ignore','pipe','pipe']}));
  return Buffer.from(immutableInputs.get(key));
 };
 const base='0775f8a18d2fbeca462bb0a9d654914b15c53dad';
 const original=p.join(repo,'Canon/proposals/registration-recurring-admission-20261111'),middle=p.join(repo,'Canon/proposals/registration-identity-history-successor-20261111'),complete=p.join(repo,'Canon/proposals/registration-complete-history-closure-20261111'),latest=p.join(repo,'Canon/proposals/registration-history-test-fixtures-20261111'),packet=JSON.parse(f.readFileSync(p.join(latest,'source-review.json'))),completePacket=JSON.parse(f.readFileSync(p.join(complete,'source-review.json'))),rec=JSON.parse(readGit(base,'apps/architecture-lab/private-recurring-source.json'));
 const natives=new Set(['apps/identity-runtime/src/organisation-draft.ts','apps/identity-runtime/src/main.ts','apps/identity-runtime/src/http-handler.ts','apps/identity-runtime/test/organisation-draft.test.mjs','apps/identity-runtime/README.md','Canon/evidence/2026-11-11-registration-native-draft-http.md']),owners={ARCHITECTURE:'5a963f313317d57e1946e1d7aabd28192db9c7bd',SG2:'1ea8487fe7cc40cd5a817958c8b093203233fe82',SRM:'2e087d89e6d0bf9f75a289df3e6c161ba658a922'};
 const composed=p.join(repo,'Canon/proposals/registration-ecr-week-reconciliation-20261111'),composition=JSON.parse(f.readFileSync(p.join(composed,'source-review.json')));
 const directPrefix=p.join(repo,'Canon/proposals/registration-ecr-direct-history-20261112'),directPacket=JSON.parse(f.readFileSync(p.join(directPrefix,'source-review.json')));
 const ownerEvidence=f.readFileSync(p.join(repo,'Canon/evidence/2026-11-12-registration-ecr-direct-history-ci-acceptance.md'),'utf8'),ownerParts=ownerEvidence.split('<!-- registration-source-packet-json -->');assert.equal(ownerParts.length,2);const ownerBlock=ownerParts[1].trim(),fence=String.fromCharCode(96).repeat(3);assert(ownerBlock.startsWith(fence+'json\n')&&ownerBlock.endsWith('\n'+fence));const ownerPacket=JSON.parse(ownerBlock.slice(8,-4));
 const oldOwnerBlock=readGit('f1ac06bf9724967d75d2515dcbd60578c6cd257d','Canon/evidence/2026-11-12-registration-ecr-direct-history-ci-acceptance.md').toString().split('<!-- registration-source-packet-json -->')[1].trim(),oldOwnerPacket=JSON.parse(oldOwnerBlock.slice(8,-4));
 const priorCalendarBlock=readGit('ad9f773eca6cca01dd9686ebe5217dc48d91429c','Canon/evidence/2026-11-12-registration-ecr-direct-history-ci-acceptance.md').toString().split('<!-- registration-source-packet-json -->')[1].trim(),priorCalendarPacket=JSON.parse(priorCalendarBlock.slice(8,-4));
 const oldCorrectiveBlock=readGit('995d620a0d835b72c98831fe5f7637345d0d036e','Canon/evidence/2026-11-12-registration-ecr-direct-history-ci-acceptance.md').toString().split('<!-- registration-source-packet-json -->')[1].trim(),oldCorrectivePacket=JSON.parse(oldCorrectiveBlock.slice(8,-4));
 const variants=[{label:'currentCalendar70',review:c.REGISTRATION_SDK_MAIN70_HISTORY_REVIEW,prefix:directPrefix,reg:ownerPacket.sourceRecord,extra:ownerPacket.additionalSourceTexts,helperText:ownerPacket.helperText,helperTestText:ownerPacket.helperTestText,parallel:true,ownerRepair:true,calendar:true,calendarCorrective:true,calendarConsumer:true},{label:'calendarCorrective69',review:c.REGISTRATION_SDK_CALENDAR_CORRECTIVE_HISTORY_REVIEW,prefix:directPrefix,reg:oldCorrectivePacket.sourceRecord,extra:oldCorrectivePacket.additionalSourceTexts,helperText:oldCorrectivePacket.helperText,helperTestText:oldCorrectivePacket.helperTestText,parallel:true,ownerRepair:true,calendar:true,calendarCorrective:true},{label:'calendar69',review:c.REGISTRATION_SDK_PRE_CORRECTIVE_REVIEW,prefix:directPrefix,reg:priorCalendarPacket.sourceRecord,extra:priorCalendarPacket.additionalSourceTexts,helperText:priorCalendarPacket.helperText,helperTestText:priorCalendarPacket.helperTestText,parallel:true,ownerRepair:true,calendar:true},{label:'ownerRepaired68',review:c.REGISTRATION_SDK_OWNER_HISTORY_REVIEW,prefix:directPrefix,reg:oldOwnerPacket.sourceRecord,extra:oldOwnerPacket.additionalSourceTexts,helperText:oldOwnerPacket.helperText,helperTestText:oldOwnerPacket.helperTestText,parallel:true,ownerRepair:true},{label:'directEcr68',review:c.REGISTRATION_SDK_DIRECT_ECR_REVIEW,prefix:directPrefix,reg:directPacket.sourceRecord,extra:directPacket.additionalSourceTexts,parallel:true},{label:'ecrWeek67',review:c.REGISTRATION_SDK_PARALLEL_ECR_REVIEW,prefix:composed,reg:composition.sourceRecord,extra:composition.additionalSourceTexts,parallel:true},{label:'approved1026',review:c.REGISTRATION_SDK_FIXTURE_HISTORY_REVIEW,prefix:latest,reg:packet.sourceRecord,extra:packet.additionalSourceTexts},{label:'approved1024',review:c.REGISTRATION_SDK_COMPLETE_HISTORY_REVIEW,prefix:complete,reg:completePacket.sourceRecord,extra:completePacket.additionalSourceTexts},{label:'approved1022',review:c.REGISTRATION_SDK_IDENTITY_HISTORY_REVIEW,prefix:middle,reg:JSON.parse(f.readFileSync(p.join(original,'source-record.json'))),extra:{}},{label:'approved1016',review:c.REGISTRATION_SDK_RECONCILED_REVIEW,prefix:original,reg:JSON.parse(f.readFileSync(p.join(original,'source-record.json'))),extra:{}}];
 for(const v of variants)await t.test(v.label,()=>{
  const root=f.mkdtempSync(p.join(os.tmpdir(),'registration67-physical-'));t.after(()=>f.rmSync(root,{recursive:true,force:true}));
  const maps=[v.reg.sourceDigests,v.reg.compatibilityTestSourceDigests,v.reg.preservedSourceDigests,...Object.values(v.reg.consumerSourceDigests)],needed=new Set([...Object.keys(v.review.entries),...Object.keys(rec.sourceDigests),...Object.keys(rec.preservedReceipts),...maps.flatMap(Object.keys),'apps/architecture-lab/private-recurring-source.json',...Object.values(c.PRIVATE_RECURRING_PROVENANCE.adoptions)]);
  if(v.parallel)for(const name of [...Object.keys(c.ASSISTANT_ECR_WEEK_REVIEW.sourceDigests),...Object.keys(c.ASSISTANT_ECR_WEEK_REVIEW.preservedReceipts)])needed.add(name);
  if(v.calendar){for(const name of Object.keys(c.ECR_MARKET_CALENDAR_REVIEW.entries))needed.add(name);const cal=JSON.parse(readGit(c.ECR_MARKET_CALENDAR_REVIEW.sourceSha,c.ECR_MARKET_CALENDAR_PROVENANCE.recordPath));for(const name of Object.keys(cal.preservedReceipts))needed.add(name);}
  if(v.calendarCorrective)for(const name of Object.keys(c.ECR_CALENDAR_TEST_REVIEW.entries))needed.add(name);
  if(v.calendarConsumer){needed.add(ownerPacket.calendarConsumer.recordPath);const a=JSON.parse(readGit(ownerPacket.calendarConsumer.sourceSha,ownerPacket.calendarConsumer.recordPath));for(const name of [...Object.keys(a.sourceDigests),...Object.keys(a.preservedReceipts)])needed.add(name)}
  for(const name of needed){const e=v.review.entries[name];let b;if(name==='packages/platform-contracts/test/organisation-sdk-compatibility.json')b=Buffer.from(JSON.stringify(v.reg,null,2)+'\n');else if(name==='packages/platform-contracts/test/organisation-sdk-compatibility.mjs')b=v.helperText?Buffer.from(v.helperText):f.readFileSync(p.join(v.prefix,'organisation-sdk-compatibility.mjs.txt'));else if(name==='packages/platform-contracts/test/organisation-sdk-compatibility.test.mjs')b=v.helperTestText?Buffer.from(v.helperTestText):f.readFileSync(p.join(v.prefix,'organisation-sdk-compatibility.test.mjs.txt'));else if(Object.hasOwn(v.extra,name))b=Buffer.from(v.extra[name]);else if(v.calendarConsumer&&(name===ownerPacket.calendarConsumer.recordPath||c.ECR_MARKET_CALENDAR_PROVENANCE.consumerPaths.includes(name)))b=readGit(ownerPacket.calendarConsumer.sourceSha,name);else if(v.calendarCorrective&&Object.hasOwn(c.ECR_CALENDAR_TEST_REVIEW.entries,name))b=readGit(c.ECR_CALENDAR_TEST_REVIEW.sourceSha,name);else if(v.calendar&&Object.hasOwn(c.ECR_MARKET_CALENDAR_REVIEW.entries,name))b=readGit(c.ECR_MARKET_CALENDAR_REVIEW.sourceSha,name);else if(v.parallel&&!e&&Object.hasOwn(c.ASSISTANT_ECR_WEEK_REVIEW.sourceDigests,name))b=readGit('38a9fe371e7993b47e2358d297647086ea999428',name);else b=readGit(e?(natives.has(name)?'6dd651bee360d80a644f7526cf1397f60a0db461':owners[e.projectKey]):base,name);const file=p.join(root,name);f.mkdirSync(p.dirname(file),{recursive:true});f.writeFileSync(file,b);}
  const gitdir=cp.execFileSync('git',['rev-parse','--absolute-git-dir'],{cwd:repo,encoding:'utf8'}).trim();f.writeFileSync(p.join(root,'.git'),'gitdir: '+gitdir+'\n');
  assert.equal(Object.keys(c.assertRegistrationSdkProvenance(root).sourceDigests).length,165);assert.equal(Object.keys(c.assertPrivateRecurringProvenance(root).sourceDigests).length,368);
  const receipt=JSON.parse(f.readFileSync(p.join(root,'apps/sg-runtime/operation-integration.json'))),contract={...c.adoptedOperationContract(receipt),sourceDigest:v.reg.sdkDigests.operationSourceDigest};assert.equal(c.operationContractProvenanceDigest(root,contract,{reviewedPrivateRecurring:true}),v.reg.sdkDigests.operationSourceDigest);
  if(v.parallel){
   for(const name of Object.keys(c.ASSISTANT_ECR_WEEK_REVIEW.sourceDigests)){const target=p.join(root,name),before=f.readFileSync(target);f.appendFileSync(target,'\nUNADMITTED_ECR');assert.throws(()=>c.assertPrivateRecurringProvenance(root),name);f.writeFileSync(target,before);}
   const target=p.join(root,c.ASSISTANT_ECR_WEEK_REVIEW.recordPath),before=f.readFileSync(target);f.unlinkSync(target);assert.throws(()=>c.assertPrivateRecurringProvenance(root));f.writeFileSync(target,before);
  }
   if(v.calendarConsumer)for(const name of [ownerPacket.calendarConsumer.recordPath,...c.ECR_MARKET_CALENDAR_PROVENANCE.consumerPaths]){const target=p.join(root,name),before=f.readFileSync(target);f.appendFileSync(target,'\nUNREVIEWED_CONSUMER');assert.throws(()=>c.assertPrivateRecurringProvenance(root),name);f.writeFileSync(target,before);f.unlinkSync(target);assert.throws(()=>c.assertPrivateRecurringProvenance(root),'missing consumer: '+name);f.writeFileSync(target,before);}
   if(v.calendarCorrective)for(const name of Object.keys(c.ECR_CALENDAR_TEST_REVIEW.entries)){const target=p.join(root,name),before=f.readFileSync(target);f.appendFileSync(target,'\nUNREVIEWED_CORRECTIVE');assert.throws(()=>c.assertPrivateRecurringProvenance(root),name);f.writeFileSync(target,before);f.unlinkSync(target);assert.throws(()=>c.assertPrivateRecurringProvenance(root),'missing corrective: '+name);f.writeFileSync(target,before);}
   if(v.calendar)for(const name of Object.keys(c.ECR_MARKET_CALENDAR_REVIEW.entries)){const target=p.join(root,name),before=f.readFileSync(target);f.appendFileSync(target,'\nUNREVIEWED_CALENDAR');assert.throws(()=>c.assertPrivateRecurringProvenance(root),name);f.writeFileSync(target,before);f.unlinkSync(target);assert.throws(()=>c.assertPrivateRecurringProvenance(root),'missing Calendar source: '+name);f.writeFileSync(target,before);}
   if(v.ownerRepair)for(const input of ownerPacket.ownerInputs.filter(input=>Object.hasOwn(v.review.entries,input.path))){const target=p.join(root,input.path),before=f.readFileSync(target);f.appendFileSync(target,'\nUNREVIEWED_OWNER_TEST');assert.throws(()=>c.assertPrivateRecurringProvenance(root),input.path);f.writeFileSync(target,before);f.unlinkSync(target);assert.throws(()=>c.assertPrivateRecurringProvenance(root),'missing required owner path cannot use an earlier review: '+input.path);f.writeFileSync(target,before);}
  const helper=p.join(root,'packages/platform-contracts/test/organisation-sdk-compatibility.mjs'),savedHelper=f.readFileSync(helper),other=variants.find(x=>x.label!==v.label);f.writeFileSync(helper,other.helperText?Buffer.from(other.helperText):f.readFileSync(p.join(other.prefix,'organisation-sdk-compatibility.mjs.txt')));assert.throws(()=>c.assertPrivateRecurringProvenance(root),/REGISTRATION_SDK_SOURCE_BYTES_REJECTED/);f.writeFileSync(helper,savedHelper);
  const native=p.join(root,'apps/identity-runtime/src/http-handler.ts'),saved=f.readFileSync(native);f.appendFileSync(native,'\nUNREVIEWED');assert.throws(()=>c.assertPrivateRecurringProvenance(root),/REGISTRATION_SDK_SOURCE_BYTES_REJECTED/);f.writeFileSync(native,saved);
  const protectedPaths=new Set(maps.flatMap(Object.keys)),unmapped=Object.keys(rec.sourceDigests).find(name=>!v.review.entries[name]&&!protectedPaths.has(name));assert(unmapped);f.appendFileSync(p.join(root,unmapped),'\nUNREVIEWED');assert.throws(()=>c.assertPrivateRecurringProvenance(root),/PRIVATE_RECURRING_SOURCE_BYTES_REJECTED/);
 });
});

import {ASSISTANT_ECR_WEEK_REVIEW as ecrWeeksReview,assertAssistantEcrWeekRecord,assistantEcrWeekSourceProjection} from './controlled-package-ci.mjs'
test('ECR week continuation is closed to14 exact bytes and12 immutable receipts',()=>{
 assert.equal(Object.keys(ecrWeeksReview.sourceDigests).length,14)
 assert.equal(Object.keys(ecrWeeksReview.preservedReceipts).length,12)
 assert.equal(ecrWeeksReview.prNumber,1021)
 assert.equal(ecrWeeksReview.previousSourceSha,'b6df3533750d0278440b0a432e412731bff47a42')
 const record=Buffer.from("{\n  \"schemaVersion\": \"1.0.0\",\n  \"taskId\": \"SG2-ACG-ECR-INCOMPLETE-20261111\",\n  \"producerTaskId\": \"ARCH-ACG-ECR-WEEK-ADOPTION-20261111\",\n  \"targetEnvironment\": \"development\",\n  \"scope\": \"ASSISTANT_ECR_WEEKS_AND_ADMISSION_CORRECTION\",\n  \"previousSourceSha\": \"b6df3533750d0278440b0a432e412731bff47a42\",\n  \"sourceDigests\": {\n    \"apps/sg-runtime/components/appshell/assistant-conversation-session.ts\": \"96d063c60c29030ea06a7f242567690d48f694ebae51538f1ec229b0ae6568df\",\n    \"apps/sg-runtime/lib/assistant/context-selection.ts\": \"8a8f4e995f2cf3f739d8182905e436675cb4ddd0d9b9240146c2d6b6cd917ab2\",\n    \"apps/sg-runtime/lib/assistant/conversation.ts\": \"04fdf8afb4571a9acac826d0ffe1f6061813216c6b262ce5b571769eb40aed5d\",\n    \"apps/sg-runtime/lib/assistant/model.ts\": \"b9c0558a11017760fcc25768aee1c8269dcd5093963255b79f4446af2b55246f\",\n    \"apps/sg-runtime/lib/assistant/runtime.ts\": \"52f379da1e703976fefa7900519b8c716df25b026079a6a99dd2732867d6c6ef\",\n    \"apps/sg-runtime/tests/assistant-conversation-handler.test.ts\": \"f5af231edac5eb8f82a5c7a349d47c2819191d692d7f19f536b396ac44c37b46\",\n    \"apps/sg-runtime/tests/assistant-conversation.test.ts\": \"b954b440d59bcd1a66f90ec3d02d274b84917f5d8de97761fb38941fd23bddf1\",\n    \"apps/sg-runtime/tests/assistant-economic-calendar.test.ts\": \"d4ab11946dc33a309c8346aa2edd80fdcb68d59ab847b6ec10a807782f2ee1f9\",\n    \"apps/sg-runtime/tests/assistant-model.test.ts\": \"f589c834c94488e7b9d37524cd0a13515ac0ce7b8f9071a07bb11d9f3fcd7908\",\n    \"apps/sg-runtime/tests/pci-smart-integrity.test.mjs\": \"aa9b2199d5d2cd1554f808a02f7fd63bf397adca045f4d535e7d2af0f158c080\",\n    \"apps/sg-runtime/tests/assistant-ecr-week-integrity.mjs\": \"8c602c69c4da51e51525d48d73674e223daa8dbd96bf58d80863c0471a652639\",\n    \"apps/sg-runtime/tests/assistant-ecr-week-integrity.test.mjs\": \"0787795fdd513113107c3ee7e0b840a588f27186c5adfba92f7d8020aefda46f\"\n  },\n  \"previousReceipts\": {\n    \"apps/sg-runtime/operation-integration.json\": \"a6bf50993c98a71aeccd349dd904baafb53b3cd653324d97bab3fc5e34ac509f\",\n    \"apps/sg-runtime/assistant-context-integration.json\": \"d932f227977789643086b6a9eb179598a6f48071964b2d26ba82d25fceb7b2ec\",\n    \"apps/sg-runtime/procurement-insights-integration.json\": \"6dca06d8b0731e585925100b0578d41a61711f335940350d1ea32c296a3d7177\",\n    \"apps/sg-runtime/assistant-markdown-integration.json\": \"27ff06aff8bc44592f0073732748834b7759182fa4307d901c7d63304381a38b\",\n    \"apps/sg-runtime/registration-stage-i-integration.json\": \"4a7a572e67e12ed73c523502cef4cb432009e735737df851419d80898653f414\",\n    \"apps/sg-runtime/assistant-send-arrow-integration.json\": \"62c6af6817a022c31788d801cc0eac293a24b3f25d9e529d32b1bff4908fa230\",\n    \"apps/sg-runtime/assistant-ecr-integration.json\": \"5814e2e5cbdf1a32d22cff3aa55de806ec34c9debdecc21ff06c4f9f887a82bc\",\n    \"apps/sg-runtime/assistant-ecr-precision-integration.json\": \"a017c2b971e3c72606847264150715c983fa9483537d26be90144a64e0377ee7\",\n    \"apps/sg-runtime/private-recurring-source-adoption.json\": \"edf9d51c199251e148b39c92a3084944c1a4b8419be29175c88b6e2583df11f2\",\n    \"apps/architecture-lab/private-recurring-source.json\": \"75877d5750e07d1c8172be0af76bc5933f2eeefc22cc39747a2621b9cab24619\",\n    \"apps/architecture-lab/private-recurring-source-adoption.json\": \"a79c186897851acb93142949fe7aee19184cbfe68b3acdf51cbda084c00c1254\",\n    \"apps/srm/private-recurring-source-adoption.json\": \"88d0252f634eface35b34adf31ac97cbf0d396fcf1fe6da452c74bdc23c7c633\"\n  },\n  \"authorisationChanged\": false,\n  \"schemaChanged\": false,\n  \"modelChanged\": false,\n  \"limitsChanged\": false,\n  \"providerAcquisitionAdded\": false,\n  \"deploymentPerformed\": false\n}\n")
 const options={sourceDigestForPath:p=>ecrWeeksReview.sourceDigests[p],currentReceiptDigestForPath:p=>ecrWeeksReview.preservedReceipts[p],historicalReceiptDigestForPath:p=>ecrWeeksReview.preservedReceipts[p]}
 const a=assertAssistantEcrWeekRecord(record,options)
 assert.equal(a.scope,'ASSISTANT_ECR_WEEKS_AND_ADMISSION_CORRECTION')
 for(const flag of ['authorisationChanged','schemaChanged','modelChanged','limitsChanged','providerAcquisitionAdded','deploymentPerformed'])assert.equal(a[flag],false)
 rejection(()=>assertAssistantEcrWeekRecord(Buffer.concat([record,Buffer.from('\n')]),options))
 for(const name of Object.keys(ecrWeeksReview.sourceDigests))
  rejection(()=>assertAssistantEcrWeekRecord(record,{...options,sourceDigestForPath:p=>p===name?'0'.repeat(64):options.sourceDigestForPath(p)}))
 for(const name of Object.keys(ecrWeeksReview.preservedReceipts)){
  rejection(()=>assertAssistantEcrWeekRecord(record,{...options,currentReceiptDigestForPath:p=>p===name?'0'.repeat(64):options.currentReceiptDigestForPath(p)}))
  rejection(()=>assertAssistantEcrWeekRecord(record,{...options,historicalReceiptDigestForPath:p=>p===name?'0'.repeat(64):options.historicalReceiptDigestForPath(p)}))
 }
})
test('ECR continuation absence preserves legacy validation; forged and linked records fail closed',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'ecr-weeks-policy-'))
 try{
  assert.equal(assistantEcrWeekSourceProjection(root),null)
  const record=path.join(root,ecrWeeksReview.recordPath);fs.mkdirSync(path.dirname(record),{recursive:true})
  fs.writeFileSync(record,'{}');rejection(()=>assistantEcrWeekSourceProjection(root))
  fs.unlinkSync(record);fs.writeFileSync(path.join(root,'other'),'{}');fs.symlinkSync(path.join(root,'other'),record)
  rejection(()=>assistantEcrWeekSourceProjection(root))
 }finally{fs.rmSync(root,{recursive:true,force:true})}
})

test('Market Calendar admits only its18 reviewed regular source blobs and preserves all candidate fences',()=>{
 const r=ECR_MARKET_CALENDAR_REVIEW,files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status})),p={...pr(),number:r.prNumber,changed_files:files.length,base:{...pr().base,sha:r.baseSha},head:{...pr().head,sha:r.sourceSha,ref:r.branch}}
 assert.equal(files.length,18);assert.equal(r.prNumber,1018)
 assertArchitectureFiles(p,files);assert.equal(selectCandidate(context(),p,r.sourceSha,{files}),r.sourceSha)
 for(const f of files){assertEcrMarketCalendarReviewEntry(f,'100644 blob '+f.sha+'\t'+f.filename+'\0');for(const mode of ['100755','120000','160000'])rejection(()=>assertEcrMarketCalendarReviewEntry(f,mode+' blob '+f.sha+'\t'+f.filename+'\0'))}
 for(const edit of [a=>a.pop(),a=>a.push(a[0]),a=>a[0]={...a[0],sha:'f'.repeat(40)},a=>a[0]={...a[0],status:'removed'},a=>a[0]={...a[0],previous_filename:a[0].filename},a=>a[0]={...a[0],filename:'apps/economic-calendar-runtime/src/unreviewed.mjs'}]){const bad=structuredClone(files);edit(bad);rejection(()=>selectCandidate(context(),{...p,changed_files:bad.length},r.sourceSha,{files:bad}))}
 for(const edit of [q=>q.number++,q=>q.head.ref='architecture/unreviewed',q=>q.head.ref='sg2/market-calendar',q=>q.head.repo.full_name='profitia/fork',q=>q.user.login='attacker',q=>q.base.ref='staging',q=>q.head.sha=sha]){const bad=structuredClone(p);edit(bad);rejection(()=>selectCandidate(context(),bad,r.sourceSha,{files}))}
 const generic=architectureFiles();rejection(()=>selectCandidate(context(),{...p,changed_files:generic.length},r.sourceSha,{files:generic}))
})

test('Market Calendar authenticates the real Git source and immutable receipts before historical projection',()=>{
 const r=ECR_MARKET_CALENDAR_REVIEW,cfg=ECR_MARKET_CALENDAR_PROVENANCE,cache=new Map(),root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..')
 const historical=(sha,p)=>{const key=sha+':'+p;if(!cache.has(key))cache.set(key,execFileSync('git',['cat-file','blob',key],{cwd:root,stdio:['ignore','pipe','pipe']}));return Buffer.from(cache.get(key))}
 const current=p=>{if(p===cfg.consumerRecord)throw Object.assign(Error('not yet adopted'),{code:'ENOENT'});return historical(r.sourceSha,p)}
 const prior=marketCalendarTrustedPredecessor(current,historical)
 for(const[p,e]of Object.entries(r.entries))if(e.status==='added')assert.throws(()=>prior(p),e=>e.code==='ENOENT');else assert.deepEqual(prior(p),historical(r.baseSha,p))
 const record=JSON.parse(current(cfg.recordPath))
 for(const p of [...Object.keys(r.entries),...Object.keys(record.preservedReceipts)])rejection(()=>marketCalendarTrustedPredecessor(f=>f===p?Buffer.concat([current(f),Buffer.from('tamper')]):current(f),historical))
 const denied=Object.assign(Error('opaque denial'),{code:'EACCES'});assert.throws(()=>marketCalendarTrustedPredecessor(()=>{throw denied},historical),e=>e===denied)
 const empty=p=>{throw Object.assign(Error('absent'),{code:'ENOENT'})};assert.equal(marketCalendarTrustedPredecessor(empty,historical),empty)
 // A consumer is a separate SG2 source adoption, not a mixed producer PR. The
 // trusted verifier never imports its JavaScript while a credential may exist.
 const additions=Object.fromEntries(cfg.consumerPaths.map(p=>[p,Buffer.from('synthetic SG2 source '+p)]));additions['apps/sg-runtime/package.json']=current('apps/sg-runtime/package.json')
 const a={schemaVersion:'1.0.0',taskId:'SG2-PROCUREMENT-MARKET-CALENDAR-20261111',targetEnvironment:'development',scope:'MARKET_CALENDAR_CONSUMER_SOURCE',previousSourceSha:r.sourceSha,producerRecordSha256:cfg.recordSha256,sourceDigests:Object.fromEntries(Object.entries(additions).map(([p,b])=>[p,createHash('sha256').update(b).digest('hex')])),preservedReceipts:Object.fromEntries(cfg.consumerReceipts.map(p=>[p,createHash('sha256').update(current(p)).digest('hex')])),noProviderAcquisition:true,noIndependentStore:true,noNotificationDelivery:true,activationIsSeparate:true}
 const read=(manifest=a,files=additions)=>p=>p===cfg.consumerRecord?Buffer.from(JSON.stringify(manifest)):files[p]??current(p)
 const adopted=marketCalendarTrustedPredecessor(read(),historical);assert.deepEqual(adopted('apps/sg-runtime/package.json'),current('apps/sg-runtime/package.json'))
 for(const edit of [a=>a.noNotificationDelivery=false,a=>a.unknown=true,a=>a.taskId='different',a=>a.sourceDigests['apps/sg-runtime/unreviewed.ts']='0'.repeat(64),a=>delete a.sourceDigests[cfg.consumerPaths[0]],a=>a.preservedReceipts[cfg.consumerReceipts[0]]='0'.repeat(64)]){const bad=structuredClone(a);edit(bad);rejection(()=>marketCalendarTrustedPredecessor(read(bad),historical))}
 const changed={...additions,'apps/sg-runtime/package.json':Buffer.from(JSON.stringify({...JSON.parse(additions['apps/sg-runtime/package.json']),dependencies:{'@profitia/unreviewed':'1.0.0'}}))},rebound=structuredClone(a);rebound.sourceDigests['apps/sg-runtime/package.json']=createHash('sha256').update(changed['apps/sg-runtime/package.json']).digest('hex');rejection(()=>marketCalendarTrustedPredecessor(read(rebound,changed),historical))
})

// Preserve the parallel active instruction during the one-row PI adoption.
test('Market Calendar governance refresh preserves every main document and active universal wrapper',()=>{
 const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),read=(sha,p)=>JSON.parse(execFileSync('git',['cat-file','blob',sha+':'+p],{cwd:root,encoding:'utf8'}))
 const p='Canon/registries/governance-manifest-v2.json',before=read(ECR_MARKET_CALENDAR_REVIEW.baseSha,p),after=read(ECR_MARKET_CALENDAR_REVIEW.sourceSha,p)
 const addition=after.documents.filter(d=>!before.documents.some(b=>b.id===d.id));assert.equal(addition.length,1);assert.equal(addition[0].id,'procurement-insights-market-calendar-amendment')
 assert.deepEqual({...after,manifestVersion:before.manifestVersion,documents:after.documents.filter(d=>d.id!==addition[0].id)},before)
 assert.equal(after.documents.find(d=>d.id==='universal-project-execution-wrapper').status,'ACTIVE')
})

test('Market Calendar and accepted ECR weeks compose over all368 real recurring sources without weakening either closure',()=>{
 const repositoryRoot=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..')
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'calendar-week-source-'))
 const git=(...args)=>execFileSync('git',args,{cwd:repositoryRoot,stdio:['ignore','pipe','pipe']})
 const source=p=>git('cat-file','blob',ECR_MARKET_CALENDAR_REVIEW.sourceSha+':'+p)
 const recurring=JSON.parse(source(PRIVATE_RECURRING_PROVENANCE.recordPath))
 const calendar=JSON.parse(source(ECR_MARKET_CALENDAR_PROVENANCE.recordPath))
 const files=new Set([
  ...Object.keys(recurring.sourceDigests),...Object.keys(recurring.preservedReceipts),
  ...Object.keys(calendar.preservedReceipts),
  ...Object.values(PRIVATE_RECURRING_PROVENANCE.adoptions),PRIVATE_RECURRING_PROVENANCE.recordPath,
  ...Object.keys(ECR_MARKET_CALENDAR_REVIEW.entries),
  ...Object.keys(ecrWeeksReview.sourceDigests),...Object.keys(ecrWeeksReview.preservedReceipts),ecrWeeksReview.recordPath
 ])
 try{
  fs.writeFileSync(path.join(root,'.git'),'gitdir: '+String(git('rev-parse','--absolute-git-dir')).trim()+'\n')
  for(const p of files){const f=path.join(root,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,source(p),{mode:0o644})}
  assert.equal(Object.keys(assertPrivateRecurringProvenance(root).sourceDigests).length,368)
  // The previous physical-only week reader rejects the composed guard. The
  // authenticated Calendar view is required, and preserves all14 week hashes.
  rejection(()=>assistantEcrWeekSourceProjection(root))
  for(const p of ['apps/economic-calendar-runtime/src/server.mjs','apps/sg-runtime/lib/assistant/context-selection.ts','apps/sg-runtime/operation-integration.json']){
   const f=path.join(root,p),before=fs.readFileSync(f)
   fs.writeFileSync(f,Buffer.concat([before,Buffer.from('UNREVIEWED')]))
   rejection(()=>assertPrivateRecurringProvenance(root));fs.writeFileSync(f,before)
  }
  const executable=path.join(root,'apps/sg-runtime/tests/assistant-ecr-week-integrity.mjs')
  fs.chmodSync(executable,0o755);rejection(()=>assertPrivateRecurringProvenance(root));fs.chmodSync(executable,0o644)
  const linked=path.join(root,'apps/sg-runtime/lib/assistant/context-selection.ts'),bytes=fs.readFileSync(linked),outside=path.join(root,'linked-source')
  fs.writeFileSync(outside,bytes);fs.unlinkSync(linked);fs.symlinkSync(outside,linked)
  rejection(()=>assertPrivateRecurringProvenance(root));fs.unlinkSync(linked);fs.writeFileSync(linked,bytes)
  assert.equal(Object.keys(assertPrivateRecurringProvenance(root).sourceDigests).length,368)
 }finally{fs.rmSync(root,{recursive:true,force:true})}
})

test('parallel ECR reconciliation retains exact B5 scope and all old records',async()=>{
 const c=await import('./controlled-package-ci.mjs'),crypto=await import('node:crypto'),fs=await import('node:fs');
 const current=c.REGISTRATION_SDK_PARALLEL_ECR_REVIEW,old=c.REGISTRATION_SDK_FIXTURE_HISTORY_REVIEW;
 assert.equal(Object.keys(current.entries).length,67);assert.equal(Object.keys(old.entries).length,67);
 assert.deepEqual(Object.keys(current.entries).filter(p=>current.entries[p].sha!==old.entries[p].sha).sort(),["apps/architecture-lab/private-recurring-source.mjs","apps/architecture-lab/test/private-recurring-source.test.mjs","apps/sg-runtime/tests/pci-smart-integrity.test.mjs","packages/platform-contracts/test/organisation-sdk-compatibility.json","packages/platform-contracts/test/organisation-sdk-compatibility.mjs","packages/platform-contracts/test/organisation-sdk-compatibility.test.mjs"]);
 for(const p of Object.keys(old.entries)){const{sha:a,...before}=old.entries[p],{sha:b,...after}=current.entries[p];assert.deepEqual(after,before,'unchanged owner/status/mode '+p);}
 const packet=JSON.parse(fs.readFileSync(new URL('../../Canon/proposals/registration-ecr-week-reconciliation-20261111/source-review.json',import.meta.url))),bytes=Buffer.from(JSON.stringify(packet.sourceRecord,null,2)+'\n');
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),c.REGISTRATION_SDK_ECR_WEEK_PROVENANCE.recordDigest);
 assert.equal(c.REGISTRATION_SDK_ECR_WEEK_PROVENANCE.parallelSourceSha,'38a9fe371e7993b47e2358d297647086ea999428');
 assert.equal(c.REGISTRATION_SDK_FIXTURE_PROVENANCE.recordDigest,'b5a228db0a77f4cd7e2235506738a994fffcd741ff942e67717633d858c5b94a');
 assert.equal(c.REGISTRATION_SDK_COMPLETE_HISTORY_PROVENANCE.recordDigest,'ffe2065f84e7a9808a74f896170588b9ff5fc66973096a15a407a7cbf006808d');
});

test('direct ECR history successor retains the complete approved67 and exact68 closure',async()=>{
 const c=await import('./controlled-package-ci.mjs'),crypto=await import('node:crypto'),fs=await import('node:fs');
 const active=c.REGISTRATION_SDK_DIRECT_ECR_REVIEW,old=c.REGISTRATION_SDK_PARALLEL_ECR_REVIEW;
 assert.equal(Object.keys(active.entries).length,68);assert.equal(Object.keys(old.entries).length,67);
 assert.deepEqual(Object.keys(active.entries).filter(p=>!old.entries[p]),["apps/sg-runtime/tests/assistant-ecr-week-integrity.test.mjs"]);
 assert.equal(Object.entries(old.entries).filter(([p,e])=>e.sha===active.entries[p].sha).length,64);
 for(const[p,e]of Object.entries(old.entries)){const{sha:a,...before}=e,{sha:b,...after}=active.entries[p];assert.deepEqual(after,before,'owner/mode/status retained '+p);}
 const packet=JSON.parse(fs.readFileSync(new URL('../../Canon/proposals/registration-ecr-direct-history-20261112/source-review.json',import.meta.url)));
 const bytes=Buffer.from(JSON.stringify(packet.sourceRecord,null,2)+'\n');assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),c.REGISTRATION_SDK_ECR_DIRECT_PROVENANCE.recordDigest);
 assert.equal(c.REGISTRATION_SDK_ECR_WEEK_PROVENANCE.recordDigest,'b0b9ceb1799499cb2088ed8be523d6c1758573995e65ca53693b15eeaeafe698');
 assert.equal(Object.keys(c.REGISTRATION_SDK_ECR_DIRECT_PROVENANCE.parallelGuardPins).length,3);
 for(const p of Object.keys(c.REGISTRATION_SDK_ECR_WEEK_PROVENANCE.parallelGuardPins))assert.equal(c.REGISTRATION_SDK_ECR_DIRECT_PROVENANCE.parallelGuardPins[p],c.REGISTRATION_SDK_ECR_WEEK_PROVENANCE.parallelGuardPins[p]);
});

test('delegated exact68 owner repair retains every frozen source and earlier reviewed graph',async()=>{
 const c=await import('./controlled-package-ci.mjs'),fs=await import('node:fs'),crypto=await import('node:crypto');
 const old=c.REGISTRATION_SDK_DIRECT_ECR_REVIEW,active=c.REGISTRATION_SDK_OWNER_HISTORY_REVIEW;
 assert.equal(Object.keys(active.entries).length,68);assert.deepEqual(Object.keys(active.entries),Object.keys(old.entries));
 assert.deepEqual(Object.keys(active.entries).filter(p=>active.entries[p].sha!==old.entries[p].sha).sort(),["apps/sg-runtime/tests/assistant-ecr-week-integrity.test.mjs","apps/srm/scripts/native-execution-adoption.test.mjs","packages/platform-contracts/test/organisation-sdk-compatibility.json","packages/platform-contracts/test/organisation-sdk-compatibility.mjs","packages/platform-contracts/test/organisation-sdk-compatibility.test.mjs"]);
 for(const[p,e]of Object.entries(old.entries)){const{sha:a,...before}=e,{sha:b,...after}=active.entries[p];assert.deepEqual(after,before,'unchanged ownership/status/mode '+p);}
 assert.equal(c.REGISTRATION_SDK_OWNER_PROVENANCE.recordDigest,'52f6fbeba63a7585d3b909ca6cb5b91c1b6b2ebdeb118975473f312acc6ba7f3');
 assert.equal(c.REGISTRATION_SDK_ECR_DIRECT_PROVENANCE.recordDigest,'8e3eb5304ba9f3270b8021341a7220dff29acd5bbcf6fcd8c4cb301bf7071059');
 assert.deepEqual(c.REGISTRATION_SDK_OWNER_PROVENANCE.parallelGuardPins,c.REGISTRATION_SDK_ECR_DIRECT_PROVENANCE.parallelGuardPins);
 const text=execFileSync('git',['show','f1ac06bf9724967d75d2515dcbd60578c6cd257d:Canon/evidence/2026-11-12-registration-ecr-direct-history-ci-acceptance.md'],{encoding:'utf8'}).split('<!-- registration-source-packet-json -->')[1].trim(),packet=JSON.parse(text.slice(8,-4));
 const original=JSON.parse(fs.readFileSync(new URL('../../Canon/proposals/registration-ecr-direct-history-20261112/source-review.json',import.meta.url))).sourceRecord;
 for(const key of Object.keys(original).filter(k=>k!=='consumerSourceDigests'))assert.deepEqual(packet.sourceRecord[key],original[key],'frozen '+key);
 for(const project of ['SG2','SRM'])assert.deepEqual(Object.keys(packet.sourceRecord.consumerSourceDigests[project]),Object.keys(original.consumerSourceDigests[project]));
 assert.equal(crypto.createHash('sha256').update(JSON.stringify(packet.sourceRecord,null,2)+'\n').digest('hex'),c.REGISTRATION_SDK_OWNER_PROVENANCE.recordDigest);
});

test('approved1046 adds only the Calendar proof path and preserves the exact68 history and frozen runtime',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.REGISTRATION_SDK_ROUTING_HISTORY_REVIEW,old=c.REGISTRATION_SDK_OWNER_HISTORY_REVIEW;
 assert.equal(Object.keys(r.entries).length,69);assert.equal(Object.keys(old.entries).length,68);
 assert.deepEqual(Object.keys(r.entries).filter(p=>!Object.hasOwn(old.entries,p)),['apps/architecture-lab/test/market-calendar-source.test.mjs']);
 assert.equal(c.REGISTRATION_SDK_CALENDAR_PROVENANCE.recordDigest,'49d746aad0ff4de6d0e910e2e3aaf7c53c9e4e0ab3aed9d86acd94761ec707ba');
 assert.deepEqual(c.REGISTRATION_SDK_CALENDAR_PROVENANCE.parallelGuardPins,c.REGISTRATION_SDK_OWNER_PROVENANCE.parallelGuardPins);
 assert.equal(Object.keys(c.REGISTRATION_SDK_CALENDAR_PROVENANCE.calendarGuardPins).length,3);
 for(const[p,e]of Object.entries(old.entries)){const{sha:a,...before}=e,{sha:b,...after}=r.entries[p];assert.deepEqual(after,before,'unchanged owner/status/mode '+p)}
 const text=fs.readFileSync(new URL('../../Canon/evidence/2026-11-12-registration-ecr-direct-history-ci-acceptance.md',import.meta.url),'utf8').split('<!-- registration-source-packet-json -->')[1].trim(),p=JSON.parse(text.slice(8,-4));
 const original=JSON.parse(fs.readFileSync(new URL('../../Canon/proposals/registration-ecr-direct-history-20261112/source-review.json',import.meta.url))).sourceRecord;
 for(const k of Object.keys(original).filter(k=>!['consumerSourceDigests','compatibilityTestSourceDigests'].includes(k)))assert.deepEqual(p.sourceRecord[k],original[k],'frozen '+k);
 const files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status})),candidate={...pr(),number:r.prNumber,changed_files:files.length,base:{...pr().base,sha:r.baseSha},head:{...pr().head,sha:r.sourceSha,ref:r.branch}};
 assertArchitectureFiles(candidate,files);assert.equal(selectCandidate(context(),candidate,r.sourceSha,{files}),r.sourceSha);
 for(const f of files){c.assertRegistrationSdkReviewEntry(f,'100644 blob '+f.sha+'\t'+f.filename+'\0');for(const mode of ['100755','120000','160000'])rejection(()=>c.assertRegistrationSdkReviewEntry(f,mode+' blob '+f.sha+'\t'+f.filename+'\0'));}
 for(const edit of [a=>a.pop(),a=>a.push(a[0]),a=>a[0]={...a[0],sha:'f'.repeat(40)},a=>a.push({filename:'apps/identity-runtime/src/unreviewed.ts',sha:'a'.repeat(40),status:'added'})]){const bad=structuredClone(files);edit(bad);rejection(()=>selectCandidate(context(),{...candidate,changed_files:bad.length},r.sourceSha,{files:bad}));}
});

// The successor is preparation-only until separately accepted by the owner.
test('Calendar test correction is restricted to its three exact Architecture files, owner and PR',()=>{
 const r=ECR_CALENDAR_TEST_REVIEW,files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status})),p={...pr(),number:r.prNumber,changed_files:files.length,base:{...pr().base,sha:r.baseSha},head:{...pr().head,sha:r.sourceSha,ref:r.branch}}
 assert.equal(files.length,3);assertArchitectureFiles(p,files);assert.equal(selectCandidate(context(),p,r.sourceSha,{files}),r.sourceSha)
 for(const f of files){assertCalendarTestReviewEntry(f,'100644 blob '+f.sha+'\t'+f.filename+'\0');for(const mode of ['100755','120000','160000'])rejection(()=>assertCalendarTestReviewEntry(f,mode+' blob '+f.sha+'\t'+f.filename+'\0'))}
 for(const edit of [a=>a.pop(),a=>a.push(a[0]),a=>a[0]={...a[0],sha:'f'.repeat(40)},a=>a[0]={...a[0],status:'removed'},a=>a[0]={...a[0],previous_filename:a[0].filename},a=>a[0]={...a[0],filename:'apps/sg-runtime/middleware.ts'}]){const bad=structuredClone(files);edit(bad);rejection(()=>selectCandidate(context(),{...p,changed_files:bad.length},r.sourceSha,{files:bad}))}
 for(const edit of [q=>q.number++,q=>q.head.ref='architecture/other',q=>q.head.repo.full_name='profitia/fork',q=>q.user.login='attacker',q=>q.base.ref='staging',q=>q.head.sha=sha]){const bad=structuredClone(p);edit(bad);rejection(()=>selectCandidate(context(),bad,r.sourceSha,{files}))}
})
test('Calendar correction authenticates real Git bytes and every current consumer source before preserving original history',()=>{
 const r=ECR_CALENDAR_TEST_REVIEW,cfg=ECR_MARKET_CALENDAR_PROVENANCE,base=ECR_MARKET_CALENDAR_REVIEW,cache=new Map(),root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..')
 const historical=(sha,p)=>{const key=sha+':'+p;if(!cache.has(key))cache.set(key,execFileSync('git',['cat-file','blob',key],{cwd:root,stdio:['ignore','pipe','pipe']}));return Buffer.from(cache.get(key))}
 const missing=()=>{throw Object.assign(Error('not adopted'),{code:'ENOENT'})},current=p=>p===cfg.consumerRecord?missing():historical(r.sourceSha,p)
 const restored=calendarTestCompatibilityTrustedCurrent(current,historical)
 for(const[p,e]of Object.entries(r.entries))if(e.status==='added')assert.throws(()=>restored(p),e=>e.code==='ENOENT');else assert.deepEqual(restored(p),historical(r.baseSha,p))
 assert.deepEqual(current(cfg.recordPath),historical(r.baseSha,cfg.recordPath))
 const files=Object.fromEntries(cfg.consumerPaths.map(p=>[p,Buffer.from('SYNTHETIC_TEST_ONLY '+p)]));files['apps/sg-runtime/package.json']=current('apps/sg-runtime/package.json')
 const hash=b=>createHash('sha256').update(b).digest('hex'),a={schemaVersion:'1.0.0',taskId:'SG2-PROCUREMENT-MARKET-CALENDAR-20261111',targetEnvironment:'development',scope:'MARKET_CALENDAR_CONSUMER_SOURCE',previousSourceSha:r.baseSha,producerRecordSha256:cfg.recordSha256,sourceDigests:Object.fromEntries(Object.entries(files).map(([p,b])=>[p,hash(b)])),preservedReceipts:Object.fromEntries(cfg.consumerReceipts.map(p=>[p,hash(current(p))])),noProviderAcquisition:true,noIndependentStore:true,noNotificationDelivery:true,activationIsSeparate:true}
 assert.equal(cfg.consumerPaths.length,20)
 const read=p=>p===cfg.consumerRecord?Buffer.from(JSON.stringify(a)):files[p]??current(p),prior=marketCalendarTrustedPredecessor(read,historical)
 for(const[p,e]of Object.entries(base.entries))if(e.status==='added')assert.throws(()=>prior(p),e=>e.code==='ENOENT');else assert.deepEqual(prior(p),historical(base.baseSha,p))
 const record=JSON.parse(current(cfg.recordPath))
 for(const p of [...Object.keys(r.entries),...cfg.consumerPaths,...cfg.consumerReceipts,...Object.keys(base.entries),...Object.keys(record.preservedReceipts)])rejection(()=>marketCalendarTrustedPredecessor(f=>f===p?Buffer.concat([read(f),Buffer.from('tamper')]):read(f),historical))
 const denied=Object.assign(Error('denied'),{code:'EACCES'});assert.throws(()=>calendarTestCompatibilityTrustedCurrent(()=>{throw denied},historical),e=>e===denied)
 const foreign=Object.assign(Error('foreign Git error'),{status:128,stderr:"fatal: path 'other' does not exist in 'main'"});assert.throws(()=>calendarTestCompatibilityTrustedCurrent(()=>{throw foreign},historical),e=>e===foreign)
 const fixture=fs.mkdtempSync(path.join(os.tmpdir(),'calendar-test-source-'))
 try{for(const p of Object.keys(r.entries)){fs.mkdirSync(path.dirname(path.join(fixture,p)),{recursive:true});fs.writeFileSync(path.join(fixture,p),current(p))}fs.mkdirSync(path.dirname(path.join(fixture,cfg.recordPath)),{recursive:true});fs.writeFileSync(path.join(fixture,cfg.recordPath),current(cfg.recordPath));calendarTestCompatibilityTrustedCurrent(p=>readCalendarSourceFile(fixture,p),historical)
 for(const p of Object.keys(r.entries)){const file=path.join(fixture,p),bytes=fs.readFileSync(file);fs.chmodSync(file,0o755);rejection(()=>calendarTestCompatibilityTrustedCurrent(n=>readCalendarSourceFile(fixture,n),historical));fs.chmodSync(file,0o644);fs.unlinkSync(file);fs.symlinkSync(path.join(fixture,cfg.recordPath),file);rejection(()=>calendarTestCompatibilityTrustedCurrent(n=>readCalendarSourceFile(fixture,n),historical));fs.unlinkSync(file);fs.writeFileSync(file,bytes)}
 }finally{fs.rmSync(fixture,{recursive:true,force:true})}
})

function piCurrentShellFixture(){
 const r=PRIVATE_RECURRING_SHELL_CURRENT_REVIEW,files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status}))
 return {r,files,p:{...pr(),number:r.prNumber,changed_files:files.length,base:{...pr().base,sha:r.baseSha},head:{...pr().head,sha:r.sourceSha,ref:r.branch}}}
}
test('PI completion admits exactly twenty-one owner-routed source versions and regular modes',()=>{
 const {r,files,p}=piCurrentShellFixture();assert.equal(files.length,21);assert.equal(r.prNumber,1014)
 assert.equal(createHash('sha256').update(JSON.stringify(r.entries)).digest('hex'),'2879e91d5a653714e131711893db6172789d3f56a8ef5e5dd3a9ef56f317cc01')
 assert.deepEqual([...new Set(Object.values(r.entries).map(e=>e.projectKey))].sort(),['ARCHITECTURE','SG2'])
 assertArchitectureFiles(p,files);assert.equal(selectCandidate(context(),p,r.sourceSha,{files}),r.sourceSha)
 for(const f of files){assertPrivateRecurringReviewEntry(f,'100644 blob '+f.sha+'\t'+f.filename+'\0');for(const mode of ['100755','120000','160000'])rejection(()=>assertPrivateRecurringReviewEntry(f,mode+' blob '+f.sha+'\t'+f.filename+'\0'))}
})
test('PI shell correction rejects changed scope, source bytes, status and borrowed owner identity',()=>{
 const {r,files,p}=piCurrentShellFixture()
 for(const edit of [f=>f.pop(),f=>f.push(f[0]),f=>f[0].sha='f'.repeat(40),f=>f[0].status='removed',f=>f[0].previous_filename='elsewhere',f=>f[0].filename='apps/sg-runtime/app/api/unreviewed.ts']){
  const bad=structuredClone(files);edit(bad);rejection(()=>selectCandidate(context(),{...p,changed_files:bad.length},r.sourceSha,{files:bad}))
 }
 for(const edit of [q=>q.number=995,q=>q.head.ref='architecture/pi-private-recurring-20261111',q=>q.head.ref='architecture/another',q=>q.head.repo.full_name='attacker/fork',q=>q.user.login='attacker',q=>q.base.ref='staging',q=>q.head.sha=sha]){
  const bad=structuredClone(p);edit(bad);rejection(()=>selectCandidate(context(),bad,r.sourceSha,{files}))
 }
})
test('PI shell correction cannot reuse or alter any of the three accepted recurring review sets',()=>{
 const shell=piCurrentShellFixture()
 for(const old of [PRIVATE_RECURRING_REVIEW,PRIVATE_RECURRING_FINAL_REVIEW,PRIVATE_RECURRING_COMPLETION_REVIEW]){
  const files=Object.entries(old.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status})),p={...pr(),number:old.prNumber,changed_files:files.length,base:{...pr().base,sha:old.baseSha},head:{...pr().head,sha:old.sourceSha,ref:old.branch}}
  assert.equal(selectCandidate(context(),p,p.head.sha,{files}),p.head.sha)
  rejection(()=>selectCandidate(context(),{...shell.p,changed_files:files.length},shell.r.sourceSha,{files}))
  rejection(()=>selectCandidate(context(),{...p,changed_files:shell.files.length},p.head.sha,{files:shell.files}))
 }
})

const piCurrentCompletionRecord=Buffer.from("{\n  \"schemaVersion\": \"1.0.0\",\n  \"taskId\": \"SG2-PI-RECURRING-E2E-20261111\",\n  \"targetEnvironment\": \"development\",\n  \"scope\": \"PROCUREMENT_INSIGHTS_LIBRARY_AND_SOURCE_ACTION_COMPLETION\",\n  \"baseCandidateSha\": \"924f803f807f63de2505734b50883c9047e78a70\",\n  \"magicPathRevision\": \"471325033734762496\",\n  \"sourceDigests\": {\n    \"apps/architecture-lab/private-recurring-source.mjs\": \"20c4fb3c8a6627adbc0af3bfbb7222f7671f78da1b7a3d3d257955e3ff411de7\",\n    \"apps/architecture-lab/test/market-calendar-source.test.mjs\": \"16215b8832bb8c82f40854add4c7ddd86de3d4c8cc5cbd6b1b3100ef12e6bed3\",\n    \"apps/insights-runtime/src/publication-query.mjs\": \"61a3b2b606af726b835a91e4592ea049bf37efaa596ce08bafae59bb74996243\",\n    \"apps/insights-runtime/src/subscription-api.mjs\": \"0ded6891898033e4a5657c54bace8c56b11e9911a016c593733cd5320d14e327\",\n    \"apps/insights-runtime/src/subscription-store.mjs\": \"dd159b75554c429660fc04276993fb19e02e8bc794b4d98e26e1ddfae4693a9b\",\n    \"apps/insights-runtime/tests/report-library.test.mjs\": \"f17dc930fc82e33cb9141257b0965581f5d49e56eb1d686593f7222bacd078c4\",\n    \"apps/insights-runtime/tests/subscriptions.test.mjs\": \"f3a33986059e5f985478f786c90a532b5d0ea55e87974593baeab62db17822f4\",\n    \"apps/sg-runtime/components/procurement-insights/inline-item.tsx\": \"4920e9315509d0e053ce50501cdf24ef1c5bddd306ecd1db430f51e495eb297a\",\n    \"apps/sg-runtime/components/procurement-insights/reports.tsx\": \"b888e0b328bd93898e78f526bf9a9f3eb0eef8d61265ff2ac6438b3e2ee45e3e\",\n    \"apps/sg-runtime/components/procurement-insights/workspace.css\": \"47a92d5c11f9e5d325271a7bc7cd1efe47d42e8229e3281f240b64d77a67c5dd\",\n    \"apps/sg-runtime/components/procurement-insights/workspace.tsx\": \"5df38d04b12418e58fa1d682bb4651e008abb6e28a455d090de159c9eaded384\",\n    \"apps/sg-runtime/middleware.ts\": \"d8736f570d537e5f9841f5120470f1c46a617233756c12038df0a5a9215c9179\",\n    \"apps/sg-runtime/package.json\": \"b3781339ad7260d054ebf37b6e2df4f163ce01c51c91d9bc43e99ae8c9b4aff5\",\n    \"apps/sg-runtime/procurement-insights-shell-integration.json\": \"1b1279e669e955e604c7c646482a6ce119eac5eeb09491ade78a37aa7fc133a1\",\n    \"apps/sg-runtime/tests/porr-demo-middleware.test.ts\": \"5c6a2fe0721c51ed95d01df9afb8acb6a6d2885be9e2067e652cc82d1c1351d6\",\n    \"apps/sg-runtime/tests/pci-smart-integrity.test.mjs\": \"0f8e27f2897dccf0d012f2fa3e136fa1d7f96df52b00a4f1bcffded15a99ea5f\",\n    \"apps/sg-runtime/tests/procurement-insights-completion.test.mjs\": \"ea0b0cba039ff6555cd94f7ff9c9495a37e71e15603209efa40896a0f2d39429\",\n    \"apps/sg-runtime/tests/procurement-insights-completion-integrity.mjs\": \"62e55140182e65219e51c6925c8abd3c2590bc8df677972101f78b426eae4888\",\n    \"apps/sg-runtime/tests/procurement-insights-shell-integrity.mjs\": \"007a689567e7eb179eaae1a2e24077dd7335f8b88fc8cf5b523e8dacb82e6e52\",\n    \"apps/sg-runtime/tests/assistant-ecr-week-integrity.test.mjs\": \"297a0eaa12b5782d124c578d7766c9e6345e9acff65936dc8abd4c4f8bf72b41\"\n  },\n  \"preservedReceipts\": {\n    \"apps/architecture-lab/private-recurring-source.json\": \"75877d5750e07d1c8172be0af76bc5933f2eeefc22cc39747a2621b9cab24619\",\n    \"apps/sg-runtime/operation-integration.json\": \"a6bf50993c98a71aeccd349dd904baafb53b3cd653324d97bab3fc5e34ac509f\",\n    \"apps/srm/operation-integration.json\": \"1303ac82c0570ca4929f64e1620e2ec7a6bfd3809607f57eb33da621c8ecd06d\",\n    \"apps/newsfeed-runtime/operation-integration.json\": \"a8b43f4f6213806843160d4373bb62bfd9357ba03cfbc16865fb2bce266f88f1\",\n    \"apps/sg-runtime/assistant-context-integration.json\": \"d932f227977789643086b6a9eb179598a6f48071964b2d26ba82d25fceb7b2ec\",\n    \"apps/newsfeed-runtime/assistant-context-integration.json\": \"4057379e02c7b698f3f24348c40b84275d92c3a892b55e96b1c6d23175298dfc\",\n    \"apps/newsfeed-runtime/saved-searches-integration.json\": \"fcfea3ae736cfd3446dac7c70c34f6f59a723a48bdae11234706d76f01652a6c\",\n    \"apps/sg-runtime/procurement-insights-integration.json\": \"6dca06d8b0731e585925100b0578d41a61711f335940350d1ea32c296a3d7177\",\n    \"apps/sg-runtime/assistant-ecr-integration.json\": \"5814e2e5cbdf1a32d22cff3aa55de806ec34c9debdecc21ff06c4f9f887a82bc\",\n    \"apps/sg-runtime/assistant-markdown-integration.json\": \"27ff06aff8bc44592f0073732748834b7759182fa4307d901c7d63304381a38b\",\n    \"apps/sg-runtime/registration-stage-i-integration.json\": \"4a7a572e67e12ed73c523502cef4cb432009e735737df851419d80898653f414\",\n    \"apps/sg-runtime/assistant-send-arrow-integration.json\": \"62c6af6817a022c31788d801cc0eac293a24b3f25d9e529d32b1bff4908fa230\",\n    \"apps/architecture-lab/private-recurring-source-adoption.json\": \"a79c186897851acb93142949fe7aee19184cbfe68b3acdf51cbda084c00c1254\",\n    \"apps/sg-runtime/private-recurring-source-adoption.json\": \"edf9d51c199251e148b39c92a3084944c1a4b8419be29175c88b6e2583df11f2\",\n    \"apps/srm/private-recurring-source-adoption.json\": \"88d0252f634eface35b34adf31ac97cbf0d396fcf1fe6da452c74bdc23c7c633\",\n    \"apps/sg-runtime/assistant-ecr-week-integration.json\": \"31ce8f1d7e5ca1d9c3aedf80f92e23fe0f1a93cb8f5fd5d003eb54a244859dd4\",\n    \"apps/economic-calendar-runtime/market-calendar-preferences-integration.json\": \"e3bc27ddf22b9165555c05f938a3c5d8f9f4f09334fcb7c55e760da44e9a59b6\"\n  },\n  \"authorisationChanged\": false,\n  \"schemaChanged\": false,\n  \"providerCallsPerformed\": false,\n  \"deploymentPerformed\": false\n}\n")
test('trusted PI completion binds all current source bytes and the same seventeen predecessor receipts as pure data',()=>{
 const a=JSON.parse(piCurrentCompletionRecord),options={sha256ForPath:p=>a.sourceDigests[p]??a.preservedReceipts[p],blobForPath:p=>PRIVATE_RECURRING_SHELL_CURRENT_REVIEW.entries[p].sha,historicalDigestForPath:(sha,p)=>{assert.equal(sha,a.baseCandidateSha);return a.preservedReceipts[p]}}
 assert.equal(Object.keys(assertPiCompletionRecord(piCurrentCompletionRecord,options).sourceDigests).length,20)
 for(const p of Object.keys(a.sourceDigests)){
  rejection(()=>assertPiCompletionRecord(piCurrentCompletionRecord,{...options,sha256ForPath:q=>q===p?'0'.repeat(64):options.sha256ForPath(q)}))
  rejection(()=>assertPiCompletionRecord(piCurrentCompletionRecord,{...options,blobForPath:q=>q===p?'0'.repeat(40):options.blobForPath(q)}))
 }
 for(const p of Object.keys(a.preservedReceipts))for(const field of ['sha256ForPath','historicalDigestForPath']){
  const value={...options,[field]:field==='sha256ForPath'?q=>q===p?'0'.repeat(64):options.sha256ForPath(q):(sha,q)=>q===p?'0'.repeat(64):options.historicalDigestForPath(sha,q)}
  rejection(()=>assertPiCompletionRecord(piCurrentCompletionRecord,value))
 }
 rejection(()=>assertPiCompletionRecord(Buffer.concat([piCurrentCompletionRecord,Buffer.from(' ')]),options))
})

function piCalendarShellFixture(){
 const r=PRIVATE_RECURRING_SHELL_CALENDAR_REVIEW,files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status}))
 return {r,files,p:{...pr(),number:r.prNumber,changed_files:files.length,base:{...pr().base,sha:r.baseSha},head:{...pr().head,sha:r.sourceSha,ref:r.branch}}}
}
test('PI completion admits exactly twenty-one owner-routed source versions and regular modes',()=>{
 const {r,files,p}=piCalendarShellFixture();assert.equal(files.length,21);assert.equal(r.prNumber,1014)
 assert.equal(createHash('sha256').update(JSON.stringify(r.entries)).digest('hex'),'e5472bb16f11fcc2e8e997f8b15e6568b6f6b01ddc79d90f22d57c23507d01ec')
 assert.deepEqual([...new Set(Object.values(r.entries).map(e=>e.projectKey))].sort(),['ARCHITECTURE','SG2'])
 assertArchitectureFiles(p,files);assert.equal(selectCandidate(context(),p,r.sourceSha,{files}),r.sourceSha)
 for(const f of files){assertPrivateRecurringReviewEntry(f,'100644 blob '+f.sha+'\t'+f.filename+'\0');for(const mode of ['100755','120000','160000'])rejection(()=>assertPrivateRecurringReviewEntry(f,mode+' blob '+f.sha+'\t'+f.filename+'\0'))}
})
test('PI shell correction rejects changed scope, source bytes, status and borrowed owner identity',()=>{
 const {r,files,p}=piCalendarShellFixture()
 for(const edit of [f=>f.pop(),f=>f.push(f[0]),f=>f[0].sha='f'.repeat(40),f=>f[0].status='removed',f=>f[0].previous_filename='elsewhere',f=>f[0].filename='apps/sg-runtime/app/api/unreviewed.ts']){
  const bad=structuredClone(files);edit(bad);rejection(()=>selectCandidate(context(),{...p,changed_files:bad.length},r.sourceSha,{files:bad}))
 }
 for(const edit of [q=>q.number=995,q=>q.head.ref='architecture/pi-private-recurring-20261111',q=>q.head.ref='architecture/another',q=>q.head.repo.full_name='attacker/fork',q=>q.user.login='attacker',q=>q.base.ref='staging',q=>q.head.sha=sha]){
  const bad=structuredClone(p);edit(bad);rejection(()=>selectCandidate(context(),bad,r.sourceSha,{files}))
 }
})
test('PI shell correction cannot reuse or alter any of the three accepted recurring review sets',()=>{
 const shell=piCalendarShellFixture()
 for(const old of [PRIVATE_RECURRING_REVIEW,PRIVATE_RECURRING_FINAL_REVIEW,PRIVATE_RECURRING_COMPLETION_REVIEW]){
  const files=Object.entries(old.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status})),p={...pr(),number:old.prNumber,changed_files:files.length,base:{...pr().base,sha:old.baseSha},head:{...pr().head,sha:old.sourceSha,ref:old.branch}}
  assert.equal(selectCandidate(context(),p,p.head.sha,{files}),p.head.sha)
  rejection(()=>selectCandidate(context(),{...shell.p,changed_files:files.length},shell.r.sourceSha,{files}))
  rejection(()=>selectCandidate(context(),{...p,changed_files:shell.files.length},p.head.sha,{files:shell.files}))
 }
})

const piCalendarCompletionRecord=Buffer.from("{\n  \"schemaVersion\": \"1.0.0\",\n  \"taskId\": \"SG2-PI-RECURRING-E2E-20261111\",\n  \"targetEnvironment\": \"development\",\n  \"scope\": \"PROCUREMENT_INSIGHTS_LIBRARY_AND_SOURCE_ACTION_COMPLETION\",\n  \"baseCandidateSha\": \"42e9d43ea846a5e6216faa18bfec8f939aac6971\",\n  \"magicPathRevision\": \"471325033734762496\",\n  \"sourceDigests\": {\n    \"apps/architecture-lab/private-recurring-source.mjs\": \"20c4fb3c8a6627adbc0af3bfbb7222f7671f78da1b7a3d3d257955e3ff411de7\",\n    \"apps/architecture-lab/test/market-calendar-source.test.mjs\": \"2c68bd444e13b16c171100fc3c2f3a786ed6cad2fc896eff4ad463b4d9feac27\",\n    \"apps/insights-runtime/src/publication-query.mjs\": \"61a3b2b606af726b835a91e4592ea049bf37efaa596ce08bafae59bb74996243\",\n    \"apps/insights-runtime/src/subscription-api.mjs\": \"0ded6891898033e4a5657c54bace8c56b11e9911a016c593733cd5320d14e327\",\n    \"apps/insights-runtime/src/subscription-store.mjs\": \"dd159b75554c429660fc04276993fb19e02e8bc794b4d98e26e1ddfae4693a9b\",\n    \"apps/insights-runtime/tests/report-library.test.mjs\": \"f17dc930fc82e33cb9141257b0965581f5d49e56eb1d686593f7222bacd078c4\",\n    \"apps/insights-runtime/tests/subscriptions.test.mjs\": \"f3a33986059e5f985478f786c90a532b5d0ea55e87974593baeab62db17822f4\",\n    \"apps/sg-runtime/components/procurement-insights/inline-item.tsx\": \"4920e9315509d0e053ce50501cdf24ef1c5bddd306ecd1db430f51e495eb297a\",\n    \"apps/sg-runtime/components/procurement-insights/reports.tsx\": \"b888e0b328bd93898e78f526bf9a9f3eb0eef8d61265ff2ac6438b3e2ee45e3e\",\n    \"apps/sg-runtime/components/procurement-insights/workspace.css\": \"6a867d1642b48617f88fa8039962b7e3763bc1a686a6850860762c97e48068df\",\n    \"apps/sg-runtime/components/procurement-insights/workspace.tsx\": \"5b9c9b31b1a9a2787b639b9496cfa4b9aa021304e1734bcf2ade9a6d4341179b\",\n    \"apps/sg-runtime/package.json\": \"2c9b703fb76ae597046aa40b947adb395969a15b688d5f5a08753f2d408851f6\",\n    \"apps/sg-runtime/procurement-insights-shell-integration.json\": \"1b1279e669e955e604c7c646482a6ce119eac5eeb09491ade78a37aa7fc133a1\",\n    \"apps/sg-runtime/tests/porr-demo-middleware.test.ts\": \"5c6a2fe0721c51ed95d01df9afb8acb6a6d2885be9e2067e652cc82d1c1351d6\",\n    \"apps/sg-runtime/tests/pci-smart-integrity.test.mjs\": \"aab40510f409559e3a023c53e069ca5c50bf1bd3bb6a5dd9f2f9e2e177f3caa7\",\n    \"apps/sg-runtime/tests/procurement-insights-completion.test.mjs\": \"ea0b0cba039ff6555cd94f7ff9c9495a37e71e15603209efa40896a0f2d39429\",\n    \"apps/sg-runtime/tests/procurement-insights-completion-integrity.mjs\": \"3af917f913cef82d1c548db1b3a2c4fc3d359617c59837a7dd7fd1ccca0645a3\",\n    \"apps/sg-runtime/tests/procurement-insights-shell-integrity.mjs\": \"007a689567e7eb179eaae1a2e24077dd7335f8b88fc8cf5b523e8dacb82e6e52\",\n    \"apps/sg-runtime/tests/assistant-ecr-week-integrity.test.mjs\": \"297a0eaa12b5782d124c578d7766c9e6345e9acff65936dc8abd4c4f8bf72b41\",\n    \"apps/sg-runtime/tests/market-calendar-integrity.test.mjs\": \"09e8c1161148a0b40dd60f68ea81f5d390689cd7f3ab3ede9be89c18d3dca32d\"\n  },\n  \"preservedReceipts\": {\n    \"apps/architecture-lab/private-recurring-source.json\": \"75877d5750e07d1c8172be0af76bc5933f2eeefc22cc39747a2621b9cab24619\",\n    \"apps/sg-runtime/operation-integration.json\": \"a6bf50993c98a71aeccd349dd904baafb53b3cd653324d97bab3fc5e34ac509f\",\n    \"apps/srm/operation-integration.json\": \"1303ac82c0570ca4929f64e1620e2ec7a6bfd3809607f57eb33da621c8ecd06d\",\n    \"apps/newsfeed-runtime/operation-integration.json\": \"a8b43f4f6213806843160d4373bb62bfd9357ba03cfbc16865fb2bce266f88f1\",\n    \"apps/sg-runtime/assistant-context-integration.json\": \"d932f227977789643086b6a9eb179598a6f48071964b2d26ba82d25fceb7b2ec\",\n    \"apps/newsfeed-runtime/assistant-context-integration.json\": \"4057379e02c7b698f3f24348c40b84275d92c3a892b55e96b1c6d23175298dfc\",\n    \"apps/newsfeed-runtime/saved-searches-integration.json\": \"fcfea3ae736cfd3446dac7c70c34f6f59a723a48bdae11234706d76f01652a6c\",\n    \"apps/sg-runtime/procurement-insights-integration.json\": \"6dca06d8b0731e585925100b0578d41a61711f335940350d1ea32c296a3d7177\",\n    \"apps/sg-runtime/assistant-ecr-integration.json\": \"5814e2e5cbdf1a32d22cff3aa55de806ec34c9debdecc21ff06c4f9f887a82bc\",\n    \"apps/sg-runtime/assistant-markdown-integration.json\": \"27ff06aff8bc44592f0073732748834b7759182fa4307d901c7d63304381a38b\",\n    \"apps/sg-runtime/registration-stage-i-integration.json\": \"4a7a572e67e12ed73c523502cef4cb432009e735737df851419d80898653f414\",\n    \"apps/sg-runtime/assistant-send-arrow-integration.json\": \"62c6af6817a022c31788d801cc0eac293a24b3f25d9e529d32b1bff4908fa230\",\n    \"apps/architecture-lab/private-recurring-source-adoption.json\": \"a79c186897851acb93142949fe7aee19184cbfe68b3acdf51cbda084c00c1254\",\n    \"apps/sg-runtime/private-recurring-source-adoption.json\": \"edf9d51c199251e148b39c92a3084944c1a4b8419be29175c88b6e2583df11f2\",\n    \"apps/srm/private-recurring-source-adoption.json\": \"88d0252f634eface35b34adf31ac97cbf0d396fcf1fe6da452c74bdc23c7c633\",\n    \"apps/sg-runtime/assistant-ecr-week-integration.json\": \"31ce8f1d7e5ca1d9c3aedf80f92e23fe0f1a93cb8f5fd5d003eb54a244859dd4\",\n    \"apps/economic-calendar-runtime/market-calendar-preferences-integration.json\": \"e3bc27ddf22b9165555c05f938a3c5d8f9f4f09334fcb7c55e760da44e9a59b6\",\n    \"apps/architecture-lab/market-calendar-test-compatibility.json\": \"52e859d4a99bc4c8e4d986f38afea2d58e9c1fe1ee1e0eb62cc2672dbdb60078\",\n    \"apps/sg-runtime/market-calendar-integration.json\": \"42406b5b07071408d35e39d5b9bb20d18402e52581d3c516bb08fb68b718f119\",\n    \"apps/sg-runtime/oil-renderer-integration.json\": \"6afdd65e66d8a7d8ceb4ab68601ba6d1c1bfac43bbac879d01bb61c9962e7ad6\"\n  },\n  \"authorisationChanged\": false,\n  \"schemaChanged\": false,\n  \"providerCallsPerformed\": false,\n  \"deploymentPerformed\": false\n}\n")
test('trusted PI completion binds all current source bytes and the same twenty predecessor receipts as pure data',()=>{
 const a=JSON.parse(piCalendarCompletionRecord),options={sha256ForPath:p=>a.sourceDigests[p]??a.preservedReceipts[p],blobForPath:p=>PRIVATE_RECURRING_SHELL_CALENDAR_REVIEW.entries[p].sha,historicalDigestForPath:(sha,p)=>{assert.equal(sha,a.baseCandidateSha);return a.preservedReceipts[p]}}
 assert.equal(Object.keys(assertPiCompletionRecord(piCalendarCompletionRecord,options).sourceDigests).length,20)
 for(const p of Object.keys(a.sourceDigests)){
  rejection(()=>assertPiCompletionRecord(piCalendarCompletionRecord,{...options,sha256ForPath:q=>q===p?'0'.repeat(64):options.sha256ForPath(q)}))
  rejection(()=>assertPiCompletionRecord(piCalendarCompletionRecord,{...options,blobForPath:q=>q===p?'0'.repeat(40):options.blobForPath(q)}))
 }
 for(const p of Object.keys(a.preservedReceipts))for(const field of ['sha256ForPath','historicalDigestForPath']){
  const value={...options,[field]:field==='sha256ForPath'?q=>q===p?'0'.repeat(64):options.sha256ForPath(q):(sha,q)=>q===p?'0'.repeat(64):options.historicalDigestForPath(sha,q)}
  rejection(()=>assertPiCompletionRecord(piCalendarCompletionRecord,value))
 }
 rejection(()=>assertPiCompletionRecord(Buffer.concat([piCalendarCompletionRecord,Buffer.from(' ')]),options))
})
test('accepted Calendar corrective composes within the same69 paths and retains the complete prior49 graph',async()=>{
 const c=await import('./controlled-package-ci.mjs'),active=c.REGISTRATION_SDK_CALENDAR_CORRECTIVE_HISTORY_REVIEW,prior=c.REGISTRATION_SDK_PRE_CORRECTIVE_REVIEW;
 assert.equal(Object.keys(active.entries).length,69);assert.deepEqual(Object.keys(active.entries),Object.keys(prior.entries));
 assert.deepEqual(Object.keys(active.entries).filter(p=>active.entries[p].sha!==prior.entries[p].sha).sort(),['apps/architecture-lab/test/market-calendar-source.test.mjs','packages/platform-contracts/test/organisation-sdk-compatibility.json','packages/platform-contracts/test/organisation-sdk-compatibility.mjs','packages/platform-contracts/test/organisation-sdk-compatibility.test.mjs']);
 assert.equal(c.REGISTRATION_SDK_CALENDAR_PROVENANCE.recordDigest,'49d746aad0ff4de6d0e910e2e3aaf7c53c9e4e0ab3aed9d86acd94761ec707ba');
 assert.equal(c.REGISTRATION_SDK_COMPOSED_CALENDAR_PROVENANCE.recordDigest,'a8050a2acde67bfc74457dd55824b074d09b26428a43bc1584f9e27916b4edd8');
 assert.equal(c.REGISTRATION_SDK_COMPOSED_CALENDAR_PROVENANCE.calendarTestCompatibilityReceipt.sha256,'52e859d4a99bc4c8e4d986f38afea2d58e9c1fe1ee1e0eb62cc2672dbdb60078');
 assert.deepEqual(c.REGISTRATION_SDK_COMPOSED_CALENDAR_PROVENANCE.parallelGuardPins,c.REGISTRATION_SDK_CALENDAR_PROVENANCE.parallelGuardPins);
 for(const[p,e]of Object.entries(prior.entries)){const{sha:a,...before}=e,{sha:b,...after}=active.entries[p];assert.deepEqual(after,before,'same owner/status/mode '+p)}
});

import {OIL_RENDERER_SUCCESSOR_REVIEW,oilRendererTrustedPredecessor,oilRendererCanonicalRead} from './controlled-package-ci.mjs'
const rendererSuccessorFixture={"apps/insights-runtime/render/report.py":"\"\"\"Deterministic v0.5 renderer. No provider access, calculation of Forecast or prose edits.\"\"\"\nimport argparse, hashlib, json, re, time\nfrom pathlib import Path\nfrom datetime import datetime\nfrom zoneinfo import ZoneInfo\nfrom xml.sax.saxutils import escape\nfrom reportlab.lib import colors\nfrom reportlab.lib.pagesizes import A4\nfrom reportlab.lib.styles import ParagraphStyle\nfrom reportlab.pdfbase import pdfmetrics\nfrom reportlab.pdfbase.ttfonts import TTFont\nfrom reportlab.platypus import BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Table, TableStyle, PageBreak, NextPageTemplate\nfrom pypdf import PdfReader\n\nKEYS=['executive','statistical','events','macro','outlook','calendar','asphalt','procurement']\nTITLES=['Najważniejsze wnioski','Brent, WTI i bitumen: notowania i prognozy historyczne','Co się wydarzyło i dlaczego','Istotne odczyty i wskaźniki rynku','Perspektywa rynku i scenariusze','Kalendarz i publikacje do potwierdzenia','Od ropy do bitumenu i asfaltu','Warunkowe wnioski zakupowe']\nNAME='OIL_ASPHALT_MARKET_OUTLOOK_v0.5_PL'\ndef number(value):\n    return 'brak danych' if value is None else f'{value:,.2f}'.replace(',',' ').replace('.',',') if isinstance(value,(int,float)) else str(value)\ndef local(value):\n    return datetime.fromisoformat(value.replace('Z','+00:00')).astimezone(ZoneInfo('Europe/Warsaw')).strftime('%d.%m.%Y, %H:%M %Z')\ndef checked_url(value):\n    if not value or not re.match(r'^https?://[^\\s<>\"\\x00-\\x1f]+$',value): return None\n    return value\ndef publisher_label(e):\n    value=e.get('publisher') or e.get('provider')\n    return str(value.get('name') or value.get('id') or 'Źródło') if isinstance(value,dict) else str(value or 'Źródło')\ndef render(bundle,narrative,receipt,out,font,bold=None):\n    render_start=time.perf_counter_ns()\n    assert bundle['schemaVersion']=='ReportEvidenceBundle/OilAsphalt/0.5'\n    assert receipt.get('profileId')==bundle['profileId'] and receipt.get('status')=='completed', 'REAL_V05_GENERATION_REQUIRED'\n    assert receipt.get('evidenceFingerprint')==bundle['fingerprint'], 'EXACT_GENERATED_EVIDENCE_REQUIRED'\n    assert set(narrative)==set(KEYS) and bundle['admissionRef']\n    out.mkdir(parents=True,exist_ok=True)\n    assert not (out/(NAME+'.pdf')).exists(), 'IMMUTABLE_OUTPUT_ALREADY_EXISTS'\n    pdfmetrics.registerFont(TTFont('OilSans',font));pdfmetrics.registerFont(TTFont('OilBold',bold or font))\n    normal=ParagraphStyle('body',fontName='OilSans',fontSize=10.4,leading=14.1,spaceAfter=7,textColor=colors.HexColor('#263745'))\n    small=ParagraphStyle('small',parent=normal,fontSize=8.5,leading=10.7,spaceAfter=3)\n    note=ParagraphStyle('note',parent=small,fontSize=8.2,leading=10,spaceAfter=2)\n    heading=ParagraphStyle('heading',parent=normal,fontName='OilBold',fontSize=12,leading=15,spaceBefore=8,spaceAfter=6,textColor=colors.HexColor('#164d59'))\n    title=ParagraphStyle('title',parent=heading,fontSize=21,leading=25,spaceBefore=0,spaceAfter=7)\n    ids={e['id']:e for e in bundle['evidence']}\n    ids['FORECAST']={'publisher':'Forecast Core / Macrobond','title':'Zamrożony eksperyment historyczny; modele i sprawdzalność w aneksie','publishedAt':None,'materialDepth':'CANONICAL_FROZEN_D0','url':None}\n    ids['METHODOLOGY']={'publisher':'SpendGuru - profil ewaluacji v0.5','title':'Brak danych o regionie, ofertach i umowie nabywcy. TE Calendar wyłączony decyzją właściciela; wymagany przegląd człowieka.','publishedAt':None,'materialDepth':'PILOT_LIMITATIONS','url':None}\n    assigned={};page_notes=[[] for _ in range(4)];html_rows={};md_rows={}\n    def reference(ref,page):\n        assert ref in ids, 'UNVERIFIED_CITATION'\n        if ref not in assigned:assigned[ref]=len(assigned)+1;page_notes[page].append(ref)\n        n=assigned[ref];return f'<super><link href=\"#source_{n}\" color=\"#16556a\">{n}</link></super>'\n    for i,key in enumerate(KEYS):\n        html_rows[key]=[];md_rows[key]=[]\n        for statement in narrative[key]:\n            text=statement['text'];assert not re.search(r'\\d|\\bEV\\d+\\b|https?://',text), 'MODEL_NUMERICAL_CLAIM'\n            assert statement['refs']\n            citations='<super>,</super>'.join(reference(ref,i//2) for ref in statement['refs'])\n            html_rows[key].append(Paragraph(escape(text)+citations,normal))\n            md_rows[key].append(text+''.join(f'[^{assigned[r]}]' for r in statement['refs']))\n    for ref,page in [('CI_STOCKS',1),('CI_REFINERY',1),('CI_SUPPLIED',1),('CI_POSITION',2)]:\n        if ref in ids: reference(ref,page)\n    current=[e for e in bundle['evidence'] if e['family']=='market-observations' and e.get('facts',{}).get('price') is not None]\n    price_rows=[['Instrument i rynek','Notowanie / jednostka','Czas obserwacji','Zmiana zamknięć (7 dni)']]\n    for e in current:\n        p=e['facts'];change=p.get('weeklyChange');delta='brak porównywalnych danych' if not change else number(change['percent'])+'% ('+change['from'][:10]+' - '+change['to'][:10]+')'\n        price_rows.append([f\"{(p.get('label') or p['symbol'])} / {p['symbol']} / {p['instrumentType']} / {p.get('referenceMarket','rynek niepotwierdzony')}\",number(p['price'])+' '+(p.get('unit') or 'jednostka niepotwierdzona')+' ('+(p.get('currency') or 'waluta niepotwierdzona')+')',(p.get('observationDisplay') or p['observationAt']),delta])\n    if len(price_rows)==1:price_rows.append(['Aktualne instrumenty TE','brak dopuszczonego odczytu','brak danych','nie obliczano'])\n    commodity_rows=[['USA - wskaźnik','Odczyt / okres','Zmiana tygodniowa']]\n    short_labels={'CI01':'Ropa komercyjna bez SPR','CI02':'Zapasy destylatów','CI03':'Wykorzystanie rafinerii','CI04':'Przerób ropy','CI05':'Product Supplied: benzyna','CI06':'Product Supplied: destylaty'}\n    for ref in ['CI_STOCKS','CI_REFINERY','CI_SUPPLIED']:\n        for row in ids.get(ref,{}).get('facts',{}).get('rows',[]):\n            percent=row['unit']=='%'\n            val=number(row['value'])+'%' if percent else f\"{row['value']/1000:,.3f}\".replace(',',' ').replace('.',',')+(' mln bbl' if row['unit']=='MBBL' else ' mln bbl/d')\n            change=(f\"{row['weeklyChange']:+.1f}\".replace('.',',')+' pkt proc.') if percent else f\"{row['weeklyChange']/1000:+.3f}\".replace('.',',')+(' mln bbl' if row['unit']=='MBBL' else ' mln bbl/d')\n            commodity_rows.append([short_labels[row['id']],val+' / '+row.get('period','okres w źródle'),change])\n    cot=ids.get('CI_POSITION',{}).get('facts',{}).get('rows',[None])[0]\n    integer=lambda v:f'{v:,}'.replace(',',' ')\n    positioning='Brak dopuszczonego, porównywalnego odczytu pozycjonowania CFTC.'\n    if cot:\n        positioning='WTI - kontrakty terminowe bez opcji, pozycje '+cot['positionDate']+' wobec '+cot['previousPositionDate']+': Managed Money netto '+integer(cot['managedMoneyNet'])+' kontraktów (zmiana '+integer(cot['netChange'])+'); Open Interest '+integer(cot['openInterest'])+'. Data publikacji: '+str(cot.get('publicationAt','niepotwierdzona'))+'.'\n    forecast=bundle['forecast'];series=forecast.get('series',[])\n    historical='Brak dopuszczonej aktualnej prognozy Forecast Core na kolejny tydzień. Nie wyliczano nowych modeli ani przedziałów.'\n    if series:\n        historical='Forecast Core: start '+series[0]['models'][0]['origin']+', cel '+series[0]['models'][0]['target']+'. Pełne wyniki, sprawdzalność i ograniczenia w aneksie. Status: '+forecast.get('status','UNKNOWN')+'.'\n    windows=bundle['windows'];lead='Asfalt drogowy | ewaluacja wewnętrzna - PARTIAL | stan wiedzy: '+local(bundle['asOf'])\n    window='Przegląd '+windows['review']['fromDate']+' - '+windows['review']['throughDate']+' (tylko do granicy wiedzy). Perspektywa '+windows['outlook']['fromDate']+' - '+windows['outlook']['throughDate']+'.'\n    md=['# Oil & Asphalt Market Outlook',lead,window,'Status eksperymentalny. Wymagany przegląd człowieka przed wykorzystaniem zewnętrznym.']\n    for i,key in enumerate(KEYS):\n        md.extend(['','## '+str(i+1)+'. '+TITLES[i],*md_rows[key]])\n        if i==1:\n            md+=['Notowania to ostatnie wartości TE; zmiany dotyczą odrębnej historii zamknięć. CFD to kontrakt różnicowy. CNY/t oznacza juany za tonę; nie jest to polska cena zakupu asfaltu.', ' | '.join(price_rows[0]),' | '.join(['---']*4),*[' | '.join(row) for row in price_rows[1:]],historical]\n        if i==3: md+=[' | '.join(commodity_rows[0]),' | '.join(['---']*3),*[' | '.join(row) for row in commodity_rows[1:]],'EIA: tygodnie referencyjne. bbl - baryłka; bbl/d - baryłki dziennie. SPR - strategiczna rezerwa ropy USA. Daty publikacji niepotwierdzone.']\n        if i==4: md.append(positioning)\n    body_characters=len('\\n'.join(md))\n    def footnote(ref):\n        e=ids[ref];n=assigned[ref];url=checked_url(e.get('url'));depth=e.get('materialDepth','UNKNOWN')\n        kind='; tytuł/fragment, pełny tekst niezweryfikowany' if depth in ['SNIPPET','TITLE_ONLY','TITLE_DESCRIPTION','TITLE_DESCRIPTION_METADATA','PUBLISHED_SUMMARY','UNKNOWN'] else ''\n        date=(e.get('publishedAt') or e.get('facts',{}).get('observationAt') or '')[:10]\n        label=f\"{n}. {publisher_label(e)}, {e.get('title') or e.get('sourceRecordRef') or ''} {date}{kind}\"\n        return label,url\n    for ref,n in assigned.items():\n        label,url=footnote(ref);md.append(f'[^{n}]: {label}'+(f' [{url}]({url})' if url else ''))\n    # Continuous pagination preserves the original narrative instead of forcing\n    # every pair of sections into one fixed-height page.\n    w=A4[0]-88\n    pdf=out/(NAME+'.pdf')\n    doc=BaseDocTemplate(str(pdf),invariant=1,pagesize=A4,leftMargin=44,rightMargin=44,topMargin=40,bottomMargin=44,title='Oil & Asphalt Market Outlook v0.5',author='SpendGuru / Procurement Insights')\n    def footer(canvas,document):\n        canvas.saveState();canvas.setStrokeColor(colors.HexColor('#c4d5db'));canvas.line(44,40,A4[0]-44,40)\n        canvas.setFont('OilSans',8);canvas.setFillColor(colors.HexColor('#4f6370'));canvas.drawString(44,24,'SpendGuru | ewaluacja wewnętrzna - wymagana ocena człowieka');canvas.drawRightString(A4[0]-44,24,f'{document.page}/4');canvas.restoreState()\n    doc.addPageTemplates([PageTemplate(id='flow',frames=[Frame(44,48,w,A4[1]-92,leftPadding=0,rightPadding=0,topPadding=0,bottomPadding=0)],onPage=footer)])\n    flow=[Paragraph('Oil & Asphalt Market Outlook',title),Paragraph(escape(lead),small),Paragraph(escape(window),small),Paragraph('Wydanie eksperymentalne. Region, ekspozycja i formuła kontraktu nabywcy nie zostały określone.',small)]\n    section_starts=[]\n    for i,key in enumerate(KEYS):\n        section_starts.append(len(flow))\n        flow.append(Paragraph(f'{i+1}. '+escape(TITLES[i]),heading));flow.extend(html_rows[key])\n        if i==1:\n            table=Table([[Paragraph(escape(v),small) for v in row] for row in price_rows],colWidths=[w*.29,w*.25,w*.23,w*.23],repeatRows=1)\n            table.setStyle(TableStyle([('VALIGN',(0,0),(-1,-1),'TOP'),('BACKGROUND',(0,0),(-1,0),colors.HexColor('#e9f0f2')),('LEFTPADDING',(0,0),(-1,-1),4),('RIGHTPADDING',(0,0),(-1,-1),4),('TOPPADDING',(0,0),(-1,-1),4),('BOTTOMPADDING',(0,0),(-1,-1),4)]))\n            flow.extend([table,Spacer(1,6),Paragraph('Notowania to ostatnie wartości TE; zmiany dotyczą odrębnej historii zamknięć. CFD to kontrakt różnicowy. CNY/t oznacza juany za tonę; nie jest to polska cena zakupu asfaltu.',small),Paragraph(escape(historical),small)])\n        if i==3:\n            table=Table([[Paragraph(escape(v),small) for v in row] for row in commodity_rows],colWidths=[w*.43,w*.30,w*.27],repeatRows=1)\n            table.setStyle(TableStyle([('VALIGN',(0,0),(-1,-1),'TOP'),('BACKGROUND',(0,0),(-1,0),colors.HexColor('#e9f0f2')),('LEFTPADDING',(0,0),(-1,-1),4),('RIGHTPADDING',(0,0),(-1,-1),4),('TOPPADDING',(0,0),(-1,-1),3),('BOTTOMPADDING',(0,0),(-1,-1),3)]))\n            flow.extend([table,Spacer(1,5),Paragraph('EIA: tygodnie referencyjne. bbl - baryłka; bbl/d - baryłki dziennie. SPR - strategiczna rezerwa ropy USA. Daty publikacji niepotwierdzone.',small)])\n        if i==4: flow.append(Paragraph(escape(positioning),small))\n    flow.append(Paragraph('Przypisy źródłowe',heading))\n    for ref,n in assigned.items():\n        e=ids[ref];url=checked_url(e.get('url'));date=(e.get('publishedAt') or e.get('facts',{}).get('observationAt') or '')[:10]\n        label=f\"{n}. {publisher_label(e)}\"+(f\", {date}\" if date else '')\n        flow.append(Paragraph(f'<a name=\"source_{n}\"/>'+escape(label)+(f' <link href=\"{escape(url)}\" color=\"#16556a\">Źródło</link>' if url else '')+'; pełny opis i ograniczenia w aneksie.',note))\n    # Preserve the original four section-pair pages when every pair fits.\n    # Otherwise continuous flow accommodates the full narrative without cuts.\n    boundaries=[0]+[section_starts[i] for i in (2,4,6)]+[len(flow)]\n    available=A4[1]-92\n    heights=[sum(p.wrap(w,available)[1]+p.getSpaceBefore()+p.getSpaceAfter() for p in flow[a:b]) for a,b in zip(boundaries,boundaries[1:])]\n    if all(height<=available-12 for height in heights):\n        for index in reversed(boundaries[1:-1]): flow.insert(index,PageBreak())\n    pdf_build_start=time.perf_counter_ns();doc.build(flow);pdf_build_ms=(time.perf_counter_ns()-pdf_build_start)/1e6;reader=PdfReader(str(pdf));assert len(reader.pages)==4,'FOUR_READABLE_PAGES_REQUIRED'\n    assert all(abs(float(p.mediabox.width)-A4[0])<1 and abs(float(p.mediabox.height)-A4[1])<1 for p in reader.pages)\n    text='\\n'.join(p.extract_text() or '' for p in reader.pages);assert not re.search(r'\\bEV\\d+\\b',text),'RAW_INTERNAL_CITATION'\n    (out/(NAME+'.md')).write_text('\\n\\n'.join(md)+'\\n')\n    appendix=['# Aneks: dane, prognozy i pochodzenie','Stan wiedzy: '+bundle['asOf'],'TE Calendar świadomie wyłączony: obecna subskrypcja go nie obejmuje.','## Aktualne dodatkowe dane TE',json.dumps(current,ensure_ascii=False,indent=2),'## Forecast Core - odniesienie historyczne',historical]\n    appendix+=['## Historyczne obserwacje TE - odrębne od najnowszego notowania',json.dumps(bundle.get('marketEvidenceHistory',[]),ensure_ascii=False,indent=2)]\n    for s in series:\n        appendix+=['### '+s['label']+' / '+s['seriesId'],'Model | Origin | Target | Punkt | n | MAE | RMSE | sMAPE','--- | --- | --- | --- | --- | --- | --- | ---']\n        for m in s['models']:\n            v=m['verification'];appendix.append(' | '.join([m['name'],m['origin'],m['target'],number(m['point']),str(v['sampleSize']),number(v['mae']),number(v['rmse']),number(v['smape'])]))\n        appendix+=['Pełne wartości bez zaokrąglenia i ostatni zweryfikowany przypadek:',json.dumps(s,ensure_ascii=False,indent=2)]\n    appendix+=['## Nowe wskaźniki EIA i CFTC',json.dumps([e for e in bundle['evidence'] if e['provider'] in ['eia','cftc']],ensure_ascii=False,indent=2),'## Kalendarz - kandydat niepublikowany jako potwierdzony termin',json.dumps(ids.get('CI_CALENDAR',{'facts':{'status':'NO_CONFIRMED_EVENTS'}})['facts'],ensure_ascii=False,indent=2)]\n    appendix+=['## Prognozy Trading Economics - odrębne horyzonty',json.dumps([e for e in bundle['evidence'] if e['family']=='external-forecasts'],ensure_ascii=False,indent=2),'## Źródła i coverage',json.dumps(bundle['evidence'],ensure_ascii=False,indent=2),json.dumps(bundle.get('coverage',{}),ensure_ascii=False,indent=2),'## Odstępstwa i prawa',json.dumps(bundle['pilotDeviations'],ensure_ascii=False,indent=2),'Retencja surowych treści providerów: zero sekund. Metadane, dozwolone projekcje i parafrazy zgodnie z licencją; brak archiwum pełnych artykułów.','Fingerprint bundle: '+bundle['fingerprint']]\n    (out/'ANEKS_DANYCH_FORECAST_I_ZRODEL.md').write_text('\\n\\n'.join(appendix)+'\\n')\n    result={'rendererTotalMs':(time.perf_counter_ns()-render_start)/1e6,'pdfBuildMs':pdf_build_ms,'status':'RENDERED_HUMAN_REVIEW_REQUIRED','pages':4,'pageSize':'A4','mainCharactersWithHeadingsAndTable':body_characters,'numberedFootnotes':len(assigned),'pdfSha256':hashlib.sha256(pdf.read_bytes()).hexdigest(),'evidenceFingerprint':bundle['fingerprint'],'asOf':bundle['asOf'],'rawModelTextEdited':False,'originalNarrativePreserved':True,'reportNarrativeEditorialChanges':'NO_AUTOMATIC_EDITORIAL_CHANGES','visualReview':'REQUIRED'}\n    (out/'RENDER_VALIDATION.json').write_text(json.dumps(result,indent=2)+'\\n');print(json.dumps(result))\nif __name__=='__main__':\n    p=argparse.ArgumentParser();p.add_argument('--bundle',required=True);p.add_argument('--narrative',required=True);p.add_argument('--receipt',required=True);p.add_argument('--output',required=True);p.add_argument('--font',required=True);p.add_argument('--bold');a=p.parse_args()\n    render(json.loads(Path(a.bundle).read_text()),json.loads(Path(a.narrative).read_text()),json.loads(Path(a.receipt).read_text()),Path(a.output),a.font,a.bold)\n","apps/insights-runtime/tests/postgres.test.mjs":"import test from \"node:test\";\nimport { spawnSync } from \"node:child_process\";\nimport { fileURLToPath } from \"node:url\";\nimport assert from \"node:assert/strict\";\nimport { randomUUID } from \"node:crypto\";\nimport { Pool } from \"pg\";\nimport { readFileSync, writeFileSync, mkdirSync } from \"node:fs\";\nimport { PostgresReportStore } from \"../src/store.mjs\";\nimport { createReportRunner } from \"../src/runner.mjs\";\nimport { createReportApi } from \"../src/api.mjs\";\nimport { createScheduler } from \"../src/scheduler.mjs\";\nimport {\n  CANON_SHA256,\n  SECTIONS,\n  ReportError,\n} from \"../../../packages/insights-contracts/index.mjs\";\nimport { qualityGate } from \"../src/composer.mjs\";\nimport { createRenderer } from \"../src/renderer.mjs\";\nimport { mkdtempSync, rmSync } from \"node:fs\";\nimport { tmpdir } from \"node:os\";\nimport { join } from \"node:path\";\nimport { createHash } from \"node:crypto\";\n\ntest(\"renderer handles incomplete vendor metadata, long unedited prose and deterministic pagination\", {skip: process.env.INSIGHTS_TEST_RENDER !== \"true\"}, () => {\n  // Controlled synthetic layout case; no provider data, model or network.\n  const dir = mkdtempSync(join(tmpdir(), \"oil-render-regression-\"));\n  try {\n    const keys = [\"executive\", \"statistical\", \"events\", \"macro\", \"outlook\", \"calendar\", \"asphalt\", \"procurement\"];\n    const phrase = \"To kontrolowany materiał do sprawdzenia układu dokumentu i zachowania pełnej treści. Nie stanowi obserwacji rynkowej ani rekomendacji zakupowej. \";\n    const evidence = Array.from({length:18}, (_,i) => ({id:\"TEST_\"+i,provider:\"test-only\",publisher:{id:\"test\",name:\"Kontrolowane źródło\"},title:\"Materiał testowy\",url:\"https://example.invalid/layout-test\",publishedAt:null,materialDepth:\"CONTROLLED_TEST_ONLY\",family:i<6?\"market-observations\":\"news\",facts:i<6?{symbol:[\"CL1:COM\",\"CO1:COM\",\"BIT:COM\"][i%3],label:null,price:10+i,currency:null,unit:i<3?\"TEST/t\":null,instrumentType:\"UNKNOWN\",referenceMarket:\"Rynek testowy\",observationAt:\"2026-11-10T08:00:00Z\",weeklyChange:null}:{} }));\n    const narrative = Object.fromEntries(keys.map((k,i)=>[k,Array.from({length:[3,4,3,3,3,3,3,4][i]},(_,j)=>({text:phrase.repeat(3),refs:[\"TEST_\"+((i*3+j)%18)]}))]));\n    const bundle={schemaVersion:\"ReportEvidenceBundle/OilAsphalt/0.5\",profileId:\"CONTROLLED_TEST_ONLY\",fingerprint:\"test-fingerprint\",admissionRef:\"TEST_NOT_LIVE\",asOf:\"2026-11-10T08:00:00Z\",evidence,forecast:{series:[]},windows:{review:{fromDate:\"2026-11-03\",throughDate:\"2026-11-09\"},outlook:{fromDate:\"2026-11-10\",throughDate:\"2026-11-16\"}},pilotDeviations:[],coverage:{}};\n    const receipt={profileId:bundle.profileId,status:\"completed\",evidenceFingerprint:bundle.fingerprint};\n    for(const[n,v]of Object.entries({bundle,narrative,receipt}))writeFileSync(join(dir,n+\".json\"),JSON.stringify(v));\n    const hashes=[];\n    for(let i=0;i<2;i++){\n      const out=join(dir,\"output-\"+i),root=fileURLToPath(new URL(\"../render/\",import.meta.url));\n      const r=spawnSync(process.env.INSIGHTS_TEST_PYTHON??\"python3\",[join(root,\"report.py\"),\"--bundle\",join(dir,\"bundle.json\"),\"--narrative\",join(dir,\"narrative.json\"),\"--receipt\",join(dir,\"receipt.json\"),\"--output\",out,\"--font\",join(root,\"fonts/DejaVuSans.ttf\"),\"--bold\",join(root,\"fonts/DejaVuSans-Bold.ttf\")],{encoding:\"utf8\",timeout:60000,env:{...process.env,PYTHONHASHSEED:\"0\",TZ:\"UTC\"}});\n      assert.equal(r.status,0,r.stderr);\n      const metadata=JSON.parse(readFileSync(join(out,\"RENDER_VALIDATION.json\")));\n      assert.equal(metadata.pages,4);assert.equal(metadata.originalNarrativePreserved,true);\n      const markdown=readFileSync(join(out,\"OIL_ASPHALT_MARKET_OUTLOOK_v0.5_PL.md\"),\"utf8\");\n      assert.ok(markdown.includes(\"waluta niepotwierdzona\"));assert.ok(markdown.includes(\"jednostka niepotwierdzona\"));\n      assert.ok(markdown.includes(\"Kontrolowane źródło\"));assert.ok(!markdown.includes(\"{'id':\"));\n      for(const statements of Object.values(narrative))for(const statement of statements)assert.ok(markdown.includes(statement.text));\n      hashes.push(createHash(\"sha256\").update(readFileSync(join(out,\"OIL_ASPHALT_MARKET_OUTLOOK_v0.5_PL.pdf\"))).digest(\"hex\"));\n    }\n    assert.equal(hashes[0],hashes[1],\"identical inputs preserve exact PDF bytes\");\n    const short=Object.fromEntries(keys.map(k=>[k,[{text:phrase,refs:[\"METHODOLOGY\"]}]]));\n    writeFileSync(join(dir,\"narrative.json\"),JSON.stringify(short));\n    const root=fileURLToPath(new URL(\"../render/\",import.meta.url)),out=join(dir,\"short-output\");\n    const r=spawnSync(process.env.INSIGHTS_TEST_PYTHON??\"python3\",[join(root,\"report.py\"),\"--bundle\",join(dir,\"bundle.json\"),\"--narrative\",join(dir,\"narrative.json\"),\"--receipt\",join(dir,\"receipt.json\"),\"--output\",out,\"--font\",join(root,\"fonts/DejaVuSans.ttf\"),\"--bold\",join(root,\"fonts/DejaVuSans-Bold.ttf\")],{encoding:\"utf8\",timeout:60000,env:{...process.env,PYTHONHASHSEED:\"0\",TZ:\"UTC\"}});\n    assert.equal(r.status,0,r.stderr);\n    assert.equal(JSON.parse(readFileSync(join(out,\"RENDER_VALIDATION.json\"))).pages,4,\"short input preserves the same four-page renderer contract\");\n\n  } finally {rmSync(dir,{recursive:true,force:true});}\n});\nconst enabled = !!process.env.INSIGHTS_TEST_DATABASE_URL;\nconst TEST_ORG = \"org-a-\" + randomUUID(),\n  REPLAY_ORG = \"offline-replay-\" + randomUUID();\nconst profile = {\n  id: \"oil-v05-autonomous-1\",\n  version: \"oil-v05-autonomous-1\",\n  environment: \"development\",\n  canonSha256: CANON_SHA256,\n  model: \"gpt-6.1-sol\",\n  budgetMicroUsd: 5000000,\n  counterReservationMicroUsd: 100000,\n  maximumInputTokens: 15000,\n  maximumOutputTokens: 16000,\n  maximumBodyBytes: 65536,\n  timeoutMs: 600000,\n  autoRetry: false,\n  store: false,\n  rawRetentionSeconds: 0,\n};\nconst now = () => \"2026-11-10T08:00:00.000Z\",\n  ctx = (org = TEST_ORG) => ({\n    environment: \"development\",\n    organisationId: org,\n    actorId: \"test-service\",\n    actorKind: \"SERVICE\",\n    decisionId: \"CONTROLLED_TEST_AUTHORITY\",\n    expiresAt: \"2099-01-01T00:00:00Z\",\n  });\nconst input = JSON.parse(\n  readFileSync(new URL(\"./fixtures/offline-report.json\", import.meta.url)),\n).command;\nfunction ports(store, { render, generate, source } = {}) {\n  const counts = { source: 0, count: 0, generate: 0, render: 0 };\n  let revoked = false;\n  const authority = {\n    async authorizeJob(j) {\n      if (revoked) throw new ReportError(\"WAITING_AUTHORIZATION\");\n      return {\n        context: ctx(j.organisationId),\n        profileId: profile.id,\n        budgetMicroUsd: 5000000,\n        expiresAt: \"2099-01-01T00:00:00Z\",\n        receiptRef: \"TEST_E1\",\n      };\n    },\n    async schedulerContext() {\n      return ctx();\n    },\n    async execute(_in, action) {\n      if (revoked) throw new ReportError(\"OPERATION_DENIED\", 403);\n      return action(ctx());\n    },\n  };\n  const composer = {\n    async prepare() {\n      return {\n        maximumCostMicroUsd: 100000,\n        counterMaximumCostMicroUsd: 100000,\n      };\n    },\n    async count() {\n      counts.count++;\n      return { receiptRef: \"TEST_COUNTER\", costMicroUsd: null };\n    },\n    async generate(j, b, p, o) {\n      counts.generate++;\n      if (generate) return generate(j, b, p, o);\n      return {\n        receiptRef: \"TEST_GENERATION\",\n        costMicroUsd: 10000,\n        status: \"completed\",\n        model: profile.model,\n        profileId: profile.id,\n        evidenceFingerprint: b.fingerprint,\n        narrative: Object.fromEntries(\n          SECTIONS.map((k) => [\n            k,\n            [\n              {\n                text: \"Kontrolowany materiał testowy. Brak potwierdzonych danych wymaga ostrożności.\",\n                refs: [\"METHODOLOGY\"],\n              },\n            ],\n          ]),\n        ),\n      };\n    },\n  };\n  const deps = {\n    store,\n    authority,\n    sources: {\n      async admitted(q) {\n        return q.id === \"te-snapshot\";\n      },\n      async acquire(q, j, o) {\n        counts.source++;\n        if (source) return source(q, j, o);\n        return {\n          receiptRef: \"TEST_HUB\",\n          costMicroUsd: 0,\n          status: \"EMPTY\",\n          projection: [],\n        };\n      },\n    },\n    canonical: {\n      async read() {\n        return {\n          market: {\n            status: \"CONTROLLED_TEST_ONLY\",\n            series: [{ seriesId: \"cl_c1_cl\", status: \"CONTROLLED_TEST_ONLY\" }],\n          },\n        };\n      },\n    },\n    composer,\n    quality: qualityGate,\n    renderer: async (...args) => {\n      counts.render++;\n      return render\n        ? render(...args)\n        : {\n            artifacts: {\n              pdf: Buffer.from(\"%PDF-1.7\\nCONTROLLED_TEST_ONLY\"),\n              markdown: \"controlled\",\n              appendix: \"controlled\",\n            },\n            metadata: { pages: 4, testOnly: true },\n          };\n    },\n    now,\n  };\n  return {\n    deps,\n    counts,\n    revoke() {\n      revoked = true;\n    },\n  };\n}\ntest(\n  \"Postgres acceptance: one job, tenant isolation, API4, scheduler, leases, recovery and uncertain costs\",\n  { skip: !enabled },\n  async (t) => {\n    const pool = new Pool({\n        connectionString: process.env.INSIGHTS_TEST_DATABASE_URL,\n        max: 8,\n      }),\n      store = new PostgresReportStore(pool);\n    t.after(() => pool.end());\n    const p = ports(\n        store,\n        process.env.INSIGHTS_TEST_RENDER === \"true\"\n          ? {\n              render: createRenderer({\n                python: process.env.INSIGHTS_TEST_PYTHON ?? \"python3\",\n              }),\n            }\n          : {},\n      ),\n      runner = createReportRunner(p.deps);\n    const jobs = await Promise.all(\n      Array.from({ length: 8 }, () =>\n        runner.start(ctx(), input, profile, \"API\"),\n      ),\n    );\n    assert.equal(new Set(jobs.map((x) => x.id)).size, 1);\n    const job = jobs[0];\n    const scheduler = createScheduler({\n      runner,\n      authority: p.deps.authority,\n      definitions: [\n        {\n          id: \"oil-asphalt\",\n          profileVersion: profile.version,\n          revision: 1,\n          schedule: {\n            enabled: true,\n            weekday: 2,\n            localTime: \"08:00\",\n            timezone: \"Europe/Warsaw\",\n            catchUp: \"LATEST_ONLY\",\n            graceMinutes: 15,\n          },\n        },\n      ],\n      profiles: { [profile.version]: profile },\n      now,\n    });\n    assert.equal((await scheduler.tick())[0].id, job.id);\n    await Promise.all([\n      runner.run(TEST_ORG, job.id),\n      runner.run(TEST_ORG, job.id),\n    ]);\n    const complete = await store.get(TEST_ORG, job.id);\n    assert.equal(complete.status, \"AWAITING_REVIEW\");\n    assert.equal(p.counts.generate, 1);\n    assert.equal(p.counts.count, 1);\n    assert.equal(await store.get(\"org-b\", job.id), null);\n    assert.equal(await store.artifact(\"org-b\", job.id), null);\n    await runner.run(TEST_ORG, job.id);\n    assert.equal(p.counts.generate, 1);\n    const api = createReportApi({\n      runner,\n      store,\n      authority: p.deps.authority,\n      profiles: { [profile.version]: profile },\n      now,\n    });\n    const req = (path, options = {}) =>\n      new Request(\"https://test.local\" + path, {\n        ...options,\n        headers: {\n          authorization: \"Bearer controlled-test-only\",\n          ...options.headers,\n        },\n      });\n    const started = await api(\n      req(\"/api/v1/insights/report-jobs\", {\n        method: \"POST\",\n        headers: { \"content-type\": \"application/json\" },\n        body: JSON.stringify(input),\n      }),\n    );\n    assert.equal(started.status, 202);\n    assert.equal((await started.json()).jobId, job.id);\n    assert.equal(\n      (await api(req(\"/api/v1/insights/report-jobs/\" + job.id))).status,\n      200,\n    );\n    assert.equal(\n      (await (await api(req(\"/api/v1/insights/report-editions\"))).json())\n        .editions[0].editionId,\n      job.id,\n    );\n    const download = await api(\n      req(\"/api/v1/insights/report-editions/\" + job.id + \"/pdf\"),\n    );\n    assert.equal(download.status, 200);\n    assert.equal((await download.text()).slice(0, 5), \"%PDF-\");\n    assert.equal(\n      (await api(req(\"/api/v1/insights/report-jobs?organisationId=org-b\")))\n        .status,\n      400,\n    );\n    p.revoke();\n    assert.equal(\n      (await api(req(\"/api/v1/insights/report-editions/\" + job.id + \"/pdf\")))\n        .status,\n      403,\n    );\n    // Process replacement after rendering fails: durable model output is reused.\n    let crash = true;\n    const p2 = ports(store, {\n        render: async () => {\n          if (crash) throw Error(\"CONTROLLED_RENDER_CRASH\");\n          return {\n            artifacts: { pdf: Buffer.from(\"%PDF-recovered\") },\n            metadata: { pages: 4 },\n          };\n        },\n      }),\n      j2 = await createReportRunner(p2.deps).start(\n        ctx(),\n        { ...input, revision: 2 },\n        profile,\n      );\n    assert.equal(\n      (await createReportRunner(p2.deps).run(TEST_ORG, j2.id)).status,\n      \"FAILED\",\n    );\n    crash = false;\n    assert.equal(\n      (await createReportRunner(p2.deps).run(TEST_ORG, j2.id)).status,\n      \"AWAITING_REVIEW\",\n    );\n    assert.equal(p2.counts.generate, 1);\n    // A generation with uncertain billing cannot be retried, even after restart.\n    const p3 = ports(store, {\n        generate: async () => {\n          throw Error(\"UNKNOWN_UPSTREAM_STATUS\");\n        },\n      }),\n      r3 = createReportRunner(p3.deps),\n      j3 = await r3.start(ctx(), { ...input, revision: 3 }, profile);\n    assert.equal(\n      (await r3.run(TEST_ORG, j3.id)).status,\n      \"RECONCILIATION_REQUIRED\",\n    );\n    await r3.run(TEST_ORG, j3.id);\n    assert.equal(p3.counts.generate, 1);\n    const unknown = await store.get(TEST_ORG, j3.id);\n    assert.equal(unknown.calls[\"openai:compose\"].costMicroUsd, null);\n    assert.equal(unknown.calls[\"openai:compose\"].reservedMicroUsd, 100000);\n    // Fenced lease: stale holder cannot checkpoint after another claim.\n    const j4 = await r3.start(ctx(), { ...input, revision: 4 }, profile),\n      lease = await store.claim(TEST_ORG, j4.id, 1);\n    await new Promise((r) => setTimeout(r, 5));\n    const replacement = await store.claim(TEST_ORG, j4.id);\n    assert.ok(replacement);\n    await assert.rejects(\n      store.checkpoint(TEST_ORG, j4.id, lease, j4),\n      (e) => e.code === \"LEASE_LOST\",\n    );\n    await store.release(TEST_ORG, j4.id, replacement);\n\n    // Real separate process exits after committed INTENT, before settlement.\n    const crashJob = await r3.start(ctx(), { ...input, revision: 5 }, profile);\n    const script = `import {Pool} from 'pg';import {PostgresReportStore} from './src/store.mjs';const p=new Pool({connectionString:process.env.INSIGHTS_TEST_DATABASE_URL});const s=new PostgresReportStore(p);const l=await s.claim(${JSON.stringify(TEST_ORG)},${JSON.stringify(crashJob.id)});const j=l.job;j.calls['openai:compose']={status:'INTENT',reservedMicroUsd:100000,costMicroUsd:null};j.status='RUNNING';await s.checkpoint(${JSON.stringify(TEST_ORG)},j.id,l,j);process.exit(77);`;\n    const killed = spawnSync(\n      process.execPath,\n      [\"--input-type=module\", \"-e\", script],\n      {\n        cwd: fileURLToPath(new URL(\"../\", import.meta.url)),\n        env: process.env,\n        encoding: \"utf8\",\n      },\n    );\n    assert.equal(killed.status, 77, killed.stderr);\n    // Advance only this isolated test lease to simulate expiry after the crash.\n    await store.transaction(TEST_ORG, (db) =>\n      db.query(\n        \"UPDATE insights_private.report_jobs SET lease_until=now()-interval '1 second' WHERE id=$1\",\n        [crashJob.id],\n      ),\n    );\n    const afterCrash = await createReportRunner(p3.deps).run(\n      TEST_ORG,\n      crashJob.id,\n    );\n    assert.equal(afterCrash.status, \"RECONCILIATION_REQUIRED\");\n    assert.equal(p3.counts.generate, 1);\n    if (process.env.INSIGHTS_TEST_RECEIPT_OUT)\n      writeFileSync(\n        process.env.INSIGHTS_TEST_RECEIPT_OUT,\n        JSON.stringify(\n          {\n            status: \"OFFLINE_POSTGRES_API_SCHEDULER_RECOVERY_PASS\",\n            jobId: job.id,\n            calls: p.counts,\n            unknownCostRetained: true,\n            tenantIsolation: true,\n            live: false,\n          },\n          null,\n          2,\n        ),\n      );\n  },\n);\ntest(\n  \"Existing immutable report replay through durable runner and API download; no live model/provider\",\n  { skip: !enabled || !process.env.INSIGHTS_REPLAY_ROOT },\n  async (t) => {\n    const pool = new Pool({\n        connectionString: process.env.INSIGHTS_TEST_DATABASE_URL,\n      }),\n      store = new PostgresReportStore(pool);\n    t.after(() => pool.end());\n    const base = process.env.INSIGHTS_REPLAY_ROOT,\n      load = (n) => JSON.parse(readFileSync(base + \"/\" + n));\n    const bundle = load(\n        \"deliverables-final-v2/OIL_COMMODITY_EVIDENCE_BUNDLE.json\",\n      ),\n      narrative = load(\"execution-live-v1/REVIEWED_NARRATIVE.json\"),\n      oldReceipt = load(\"deliverables-final-v2/OPENAI_EXECUTION_RECEIPT.json\");\n    // Test dependency substitutes frozen, licence-controlled local replay material.\n    const projection = bundle.evidence.map((e) => ({\n      ...e,\n      publishedAt: e.publishedAt ?? null,\n      availableAt: e.availableAt ?? null,\n      receiptRef: e.receiptRef ?? \"HISTORICAL_RECEIPT\",\n      licenceRef: e.licenceRef ?? \"HISTORICAL_LICENSE_REFERENCE\",\n      projectionBasisRef: \"OFFLINE_REPLAY_NO_PUBLICATION\",\n    }));\n    const renderer = createRenderer({\n        python: process.env.INSIGHTS_TEST_PYTHON ?? \"python3\",\n      }),\n      p = ports(store, {\n        source: async () => ({\n          receiptRef: \"HISTORICAL_REPLAY_ONLY\",\n          costMicroUsd: 0,\n          status: \"SUCCEEDED\",\n          projection,\n        }),\n        generate: async (j, b) => ({\n          ...oldReceipt,\n          receiptRef: oldReceipt.requestId ?? \"HISTORICAL_OPENAI_RESPONSE\",\n          costMicroUsd: 0,\n          status: \"completed\",\n          evidenceFingerprint: b.fingerprint,\n          profileId: profile.id,\n          narrative,\n          replay: true,\n        }),\n        render: renderer,\n      });\n    p.deps.now = () => bundle.asOf;\n    const runner = createReportRunner(p.deps),\n      job = await runner.start(\n        ctx(REPLAY_ORG),\n        {\n          ...input,\n          period: {\n            fromDate: bundle.windows.review.fromDate,\n            throughDate: bundle.windows.review.throughDate,\n          },\n          asOf: bundle.asOf,\n          allowPartial: true,\n          revision: 10,\n        },\n        profile,\n      );\n    const done = await runner.run(REPLAY_ORG, job.id);\n    assert.equal(done.status, \"AWAITING_REVIEW\", JSON.stringify(done.error));\n    const api = createReportApi({\n      runner,\n      store,\n      authority: { execute: async (_i, f) => f(ctx(REPLAY_ORG)) },\n      profiles: { [profile.version]: profile },\n      now,\n    });\n    const response = await api(\n      new Request(\n        \"https://test.local/api/v1/insights/report-editions/\" + job.id + \"/pdf\",\n        { headers: { authorization: \"Bearer offline-test-only\" } },\n      ),\n    );\n    assert.equal(response.status, 200);\n    const bytes = Buffer.from(await response.arrayBuffer());\n    assert.equal(bytes.subarray(0, 5).toString(), \"%PDF-\");\n    if (process.env.INSIGHTS_REPLAY_OUT) {\n      mkdirSync(process.env.INSIGHTS_REPLAY_OUT, { recursive: true });\n      writeFileSync(\n        process.env.INSIGHTS_REPLAY_OUT +\n          \"/OFFLINE_HISTORICAL_REPLAY_NOT_NEW_EDITION.pdf\",\n        bytes,\n      );\n      writeFileSync(\n        process.env.INSIGHTS_REPLAY_OUT + \"/REPLAY_RECEIPT.json\",\n        JSON.stringify(\n          {\n            jobId: job.id,\n            status: done.status,\n            historicalAsOf: bundle.asOf,\n            testOnly: true,\n            newProviderCalls: 0,\n            newModelCalls: 0,\n            pages: done.stages.render.value.pages,\n          },\n          null,\n          2,\n        ),\n      );\n    }\n  },\n);\n\n\ntest(\"receiving E1 transaction owns the job write and rolls it back on final denial\", {skip:!enabled}, async()=>{\n const pool=new Pool({connectionString:process.env.INSIGHTS_TEST_DATABASE_URL,max:2});\n const store=new PostgresReportStore(pool);\n const org=\"e1-rollback-\"+randomUUID(),c=await pool.connect();\n try{\n  await c.query(\"BEGIN\");\n  const j=await store.withClient(org,c,()=>store.start(ctx(org),input,profile,\"API\"));\n  assert(j.id);\n  await c.query(\"ROLLBACK\");\n  assert.equal(await store.get(org,j.id),null);\n  await c.query(\"BEGIN\");\n  const committed=await store.withClient(org,c,()=>store.start(ctx(org),input,profile,\"API\"));\n  await c.query(\"COMMIT\");\n  assert.equal((await store.get(org,committed.id)).id,committed.id);\n }finally{c.release();await pool.end()}\n});\n\n\ntest(\"provider rejection produces explicit PARTIAL coverage without retry or losing admitted canonical facts\", {skip:!enabled}, async()=>{\n const pool=new Pool({connectionString:process.env.INSIGHTS_TEST_DATABASE_URL,max:3});\n const store=new PostgresReportStore(pool),org=\"source-partial-\"+randomUUID();\n try{\n  const f=ports(store,{source:async()=>{throw Object.assign(Error(\"CONTROLLED_PROVIDER_DENIAL\"),{code:\"SOURCE_NOT_ENTITLED\"})}});\n  const runner=createReportRunner(f.deps),job=await runner.start(ctx(org),input,profile);\n  const done=await runner.run(org,job.id);\n  assert.equal(done.status,\"AWAITING_REVIEW\");assert.equal(done.coverage,\"PARTIAL\");\n  const attempt=done.calls['source:te-snapshot'];assert.equal(attempt.status,'FAILED_NO_RETRY');\n  assert.equal(attempt.result.receiptRef,null);assert.equal(attempt.result.usage.providerCost,'UNKNOWN_NOT_OPENAI');\n  await runner.run(org,job.id);assert.equal(f.counts.source,1);assert.equal(f.counts.generate,1);\n }finally{await pool.end()}\n});\n","apps/sg-runtime/tests/assistant-ecr-week-integrity.mjs":"// Test/build-only source continuation. Never imported by product code.\nimport assert from 'node:assert/strict'\nimport {createHash} from 'node:crypto'\nexport const WEEK_RECEIPT=\"apps/sg-runtime/assistant-ecr-week-integration.json\"\nexport const WEEK_BASE=\"b6df3533750d0278440b0a432e412731bff47a42\"\nexport const WEEK_PATHS=Object.freeze([\n \"apps/sg-runtime/components/appshell/assistant-conversation-session.ts\",\n \"apps/sg-runtime/lib/assistant/context-selection.ts\",\n \"apps/sg-runtime/lib/assistant/conversation.ts\",\n \"apps/sg-runtime/lib/assistant/model.ts\",\n \"apps/sg-runtime/lib/assistant/runtime.ts\",\n \"apps/sg-runtime/tests/assistant-conversation-handler.test.ts\",\n \"apps/sg-runtime/tests/assistant-conversation.test.ts\",\n \"apps/sg-runtime/tests/assistant-economic-calendar.test.ts\",\n \"apps/sg-runtime/tests/assistant-model.test.ts\",\n \"apps/sg-runtime/tests/pci-smart-integrity.test.mjs\",\n \"apps/sg-runtime/tests/assistant-ecr-week-integrity.mjs\",\n \"apps/sg-runtime/tests/assistant-ecr-week-integrity.test.mjs\"\n])\nexport const WEEK_RECEIPTS=Object.freeze([\n \"apps/sg-runtime/operation-integration.json\",\n \"apps/sg-runtime/assistant-context-integration.json\",\n \"apps/sg-runtime/procurement-insights-integration.json\",\n \"apps/sg-runtime/assistant-markdown-integration.json\",\n \"apps/sg-runtime/registration-stage-i-integration.json\",\n \"apps/sg-runtime/assistant-send-arrow-integration.json\",\n \"apps/sg-runtime/assistant-ecr-integration.json\",\n \"apps/sg-runtime/assistant-ecr-precision-integration.json\",\n \"apps/sg-runtime/private-recurring-source-adoption.json\",\n \"apps/architecture-lab/private-recurring-source.json\",\n \"apps/architecture-lab/private-recurring-source-adoption.json\",\n \"apps/srm/private-recurring-source-adoption.json\"\n])\nconst ARCH=\"apps/architecture-lab/private-recurring-source.mjs\",ADDITIONS=new Set([\"apps/sg-runtime/tests/assistant-ecr-week-integrity.mjs\",\"apps/sg-runtime/tests/assistant-ecr-week-integrity.test.mjs\"])\nconst hash=b=>createHash('sha256').update(b).digest('hex')\nexport function weekArchitectureSource(before,pin){\n const marker=\"import assert from 'node:assert/strict'\",entry='export function recurringSourcePredecessor(current,historical){'\n assert.equal(before.split(marker).length,2);assert.equal(before.split(entry).length,2)\n return before.replace(marker,\"import {assistantEcrWeekPredecessor} from '../sg-runtime/tests/assistant-ecr-week-integrity.mjs'\\nexport const ECR_WEEK_SOURCE_SHA='\"+pin+\"'\\n\"+marker)\n  .replace(entry,entry+\"\\n const successor=assistantEcrWeekPredecessor(current,historical,ECR_WEEK_SOURCE_SHA)\\n if(successor){const accepted=recurringSourcePredecessor(successor.previousBytes,historical);assert(accepted,'accepted recurring source retained');return {...accepted,successor}}\")\n}\nexport function weekScopeSource(before){\n return before.replace(\"import './assistant-ecr-integrity.test.mjs'\",\"import './assistant-ecr-integrity.test.mjs'\\nimport './assistant-ecr-week-integrity.test.mjs'\\nimport {WEEK_RECEIPT} from './assistant-ecr-week-integrity.mjs'\")\n  .replace(' const recurring=recurringSourcePredecessor(current,historical)',' const recurring=recurringSourcePredecessor(current,historical)\\n const week=recurring?.successor')\n  .replace(\"(!recurring||file!=='apps/sg-runtime/private-recurring-source-adoption.json')\",\"(!week||file!==WEEK_RECEIPT)&&(!recurring||file!=='apps/sg-runtime/private-recurring-source-adoption.json')\")\n  .replace('assertSourceCoverage(changed,{','assertSourceCoverage(changed,{...week?.manifest.sourceDigests,')\n}\nexport function assistantEcrWeekPredecessor(current,historical,expectedDigest){\n const renderer=oilRendererSourcePredecessor(current,historical)\n if(renderer){\n  const accepted=assistantEcrWeekPredecessor(renderer.previousBytes,historical,expectedDigest)\n  assert(accepted,'accepted ECR week source retained')\n  // A computed coverage view for the unchanged aggregate consumer. The original\n  // week receipt and all historical bytes remain immutable; each added byte is\n  // authenticated above before its closed binding is exposed to scope coverage.\n  return {...accepted,renderer,manifest:{...accepted.manifest,sourceDigests:{...accepted.manifest.sourceDigests,...renderer.manifest.sourceDigests,[OIL_RENDERER_RECEIPT]:hash(current(OIL_RENDERER_RECEIPT))}}}\n }\n let bytes\n try{bytes=current(WEEK_RECEIPT)}catch(e){\n  const message=String(e?.stderr??e?.message??'')\n  if(e?.code==='ENOENT'||e?.status===128&&[\"' does not exist in \",\"' exists on disk, but not in \"].some(s=>message.includes(\"'\"+WEEK_RECEIPT+s)))return null\n  throw e\n }\n assert.match(expectedDigest??'',/^[a-f0-9]{64}$/);assert.equal(hash(bytes),expectedDigest,'exact reviewed ECR week source record')\n const a=JSON.parse(bytes)\n assert.deepEqual(Object.keys(a).sort(),['schemaVersion','taskId','producerTaskId','targetEnvironment','scope','previousSourceSha','sourceDigests','previousReceipts','authorisationChanged','schemaChanged','modelChanged','limitsChanged','providerAcquisitionAdded','deploymentPerformed'].sort())\n assert.equal(a.schemaVersion,'1.0.0');assert.equal(a.taskId,'SG2-ACG-ECR-INCOMPLETE-20261111');assert.equal(a.producerTaskId,'ARCH-ACG-ECR-WEEK-ADOPTION-20261111')\n assert.equal(a.targetEnvironment,'development');assert.equal(a.scope,'ASSISTANT_ECR_WEEKS_AND_ADMISSION_CORRECTION');assert.equal(a.previousSourceSha,WEEK_BASE)\n for(const k of ['authorisationChanged','schemaChanged','modelChanged','limitsChanged','providerAcquisitionAdded','deploymentPerformed'])assert.equal(a[k],false,k)\n assert.deepEqual(Object.keys(a.sourceDigests).sort(),[...WEEK_PATHS].sort())\n for(const p of WEEK_PATHS)assert.equal(hash(current(p)),a.sourceDigests[p],'exact current ECR correction '+p)\n assert.deepEqual(Object.keys(a.previousReceipts).sort(),[...WEEK_RECEIPTS].sort())\n for(const p of WEEK_RECEIPTS){assert.equal(hash(current(p)),a.previousReceipts[p],'immutable receipt '+p);assert.equal(hash(historical(WEEK_BASE,p)),a.previousReceipts[p],'accepted receipt '+p)}\n assert.equal(String(current(ARCH)),weekArchitectureSource(String(historical(WEEK_BASE,ARCH)),expectedDigest),'only a bounded source continuation may extend the shared guard')\n const scope='apps/sg-runtime/tests/pci-smart-integrity.test.mjs'\n assert.equal(String(current(scope)),weekScopeSource(String(historical(WEEK_BASE,scope))),'strict candidate scope coverage retained')\n const mapped=new Set([...WEEK_PATHS,ARCH]),cache=new Map()\n return {manifest:a,previousBytes:p=>{\n  if(p===WEEK_RECEIPT||ADDITIONS.has(p))throw Object.assign(Error('ECR correction absent from predecessor'),{code:'ENOENT'})\n  if(!mapped.has(p))return current(p)\n  if(!cache.has(p))cache.set(p,Buffer.from(historical(WEEK_BASE,p)))\n  return Buffer.from(cache.get(p))\n }}\n}\n// Exact renderer source successor only. No runtime grant, model call or history rewrite.\nexport const OIL_RENDERER_RECEIPT=\"apps/sg-runtime/oil-renderer-integration.json\"\nexport const OIL_RENDERER_BASE=\"bfc4a228d9f3d583c37c5fd984c7e4da602bf75d\"\nexport const OIL_RENDERER_PATHS=Object.freeze([\"apps/insights-runtime/render/report.py\", \"apps/insights-runtime/tests/postgres.test.mjs\", \"apps/sg-runtime/tests/assistant-ecr-week-integrity.mjs\"])\nexport const OIL_RENDERER_PRESERVED=Object.freeze([\"apps/sg-runtime/operation-integration.json\", \"apps/sg-runtime/assistant-context-integration.json\", \"apps/sg-runtime/procurement-insights-integration.json\", \"apps/sg-runtime/assistant-markdown-integration.json\", \"apps/sg-runtime/registration-stage-i-integration.json\", \"apps/sg-runtime/assistant-send-arrow-integration.json\", \"apps/sg-runtime/assistant-ecr-integration.json\", \"apps/sg-runtime/assistant-ecr-precision-integration.json\", \"apps/sg-runtime/assistant-ecr-week-integration.json\", \"apps/sg-runtime/private-recurring-source-adoption.json\", \"apps/architecture-lab/private-recurring-source.json\", \"apps/architecture-lab/private-recurring-source-adoption.json\", \"apps/srm/private-recurring-source-adoption.json\", \"apps/architecture-lab/sdk-1.34-compatibility.json\"])\nconst OIL_RENDERER_RUNTIME=Object.freeze({\"apps/insights-runtime/render/report.py\": \"fc60502cbab052bbe90f7598b437b896bcd94c32fc6037d48203bf0e5d6456cf\", \"apps/insights-runtime/tests/postgres.test.mjs\": \"f887f544b7eced7928d41b0ed84b0e5b0ccd4b7828f7272d10f42e19a5409a47\"})\nexport function oilRendererSourcePredecessor(current,historical){\n let bytes\n try{bytes=current(OIL_RENDERER_RECEIPT)}catch(e){\n  const message=String(e?.stderr??e?.message??'')\n  if(e?.code==='ENOENT'||e?.status===128&&[\"' does not exist in \",\"' exists on disk, but not in \"].some(s=>message.includes(\"'\"+OIL_RENDERER_RECEIPT+s)))return null\n  throw e\n }\n const a=JSON.parse(bytes)\n assert.deepEqual(Object.keys(a).sort(),['schemaVersion','taskId','targetEnvironment','scope','previousSourceSha','sourceDigests','preservedReceipts','authorisationChanged','schemaChanged','modelChanged','policiesChanged','providerAcquisitionAdded','deploymentPerformed','originalNarrativePreserved','humanReviewRequired'].sort())\n assert.equal(a.schemaVersion,'1.0.0');assert.equal(a.taskId,'SG2-OIL-RENDERER-FINAL-RECOVERY-20261112')\n assert.equal(a.targetEnvironment,'development');assert.equal(a.scope,'EXACT_RENDERER_SOURCE_SUCCESSOR');assert.equal(a.previousSourceSha,OIL_RENDERER_BASE)\n for(const k of ['authorisationChanged','schemaChanged','modelChanged','policiesChanged','providerAcquisitionAdded','deploymentPerformed'])assert.equal(a[k],false,k)\n assert.equal(a.originalNarrativePreserved,true);assert.equal(a.humanReviewRequired,true)\n assert.deepEqual(Object.keys(a.sourceDigests).sort(),[...OIL_RENDERER_PATHS].sort())\n for(const p of OIL_RENDERER_PATHS){assert.match(a.sourceDigests[p],/^[a-f0-9]{64}$/);assert.equal(hash(current(p)),a.sourceDigests[p],'exact current renderer successor '+p)}\n for(const[p,pin]of Object.entries(OIL_RENDERER_RUNTIME))assert.equal(a.sourceDigests[p],pin,'unchanged approved renderer bytes '+p)\n assert.deepEqual(Object.keys(a.preservedReceipts).sort(),[...OIL_RENDERER_PRESERVED].sort())\n for(const p of OIL_RENDERER_PRESERVED){assert.equal(hash(current(p)),a.preservedReceipts[p],'immutable prior receipt '+p);assert.equal(hash(historical(OIL_RENDERER_BASE,p)),a.preservedReceipts[p],'accepted prior receipt '+p)}\n const mapped=new Set(OIL_RENDERER_PATHS),cache=new Map()\n return{manifest:a,previousBytes:p=>{\n  if(p===OIL_RENDERER_RECEIPT)throw Object.assign(Error('Renderer source absent from predecessor'),{code:'ENOENT'})\n  if(!mapped.has(p))return current(p)\n  if(!cache.has(p))cache.set(p,Buffer.from(historical(OIL_RENDERER_BASE,p)))\n  return Buffer.from(cache.get(p))\n }}\n}\n","apps/sg-runtime/oil-renderer-integration.json":"{\n  \"schemaVersion\": \"1.0.0\",\n  \"taskId\": \"SG2-OIL-RENDERER-FINAL-RECOVERY-20261112\",\n  \"targetEnvironment\": \"development\",\n  \"scope\": \"EXACT_RENDERER_SOURCE_SUCCESSOR\",\n  \"previousSourceSha\": \"bfc4a228d9f3d583c37c5fd984c7e4da602bf75d\",\n  \"sourceDigests\": {\n    \"apps/insights-runtime/render/report.py\": \"fc60502cbab052bbe90f7598b437b896bcd94c32fc6037d48203bf0e5d6456cf\",\n    \"apps/insights-runtime/tests/postgres.test.mjs\": \"f887f544b7eced7928d41b0ed84b0e5b0ccd4b7828f7272d10f42e19a5409a47\",\n    \"apps/sg-runtime/tests/assistant-ecr-week-integrity.mjs\": \"c821676bb3a38295be2c48e2dd7766a9f4a29a5c264c9e6de3ca37b2a89e585b\"\n  },\n  \"preservedReceipts\": {\n    \"apps/sg-runtime/operation-integration.json\": \"a6bf50993c98a71aeccd349dd904baafb53b3cd653324d97bab3fc5e34ac509f\",\n    \"apps/sg-runtime/assistant-context-integration.json\": \"d932f227977789643086b6a9eb179598a6f48071964b2d26ba82d25fceb7b2ec\",\n    \"apps/sg-runtime/procurement-insights-integration.json\": \"6dca06d8b0731e585925100b0578d41a61711f335940350d1ea32c296a3d7177\",\n    \"apps/sg-runtime/assistant-markdown-integration.json\": \"27ff06aff8bc44592f0073732748834b7759182fa4307d901c7d63304381a38b\",\n    \"apps/sg-runtime/registration-stage-i-integration.json\": \"4a7a572e67e12ed73c523502cef4cb432009e735737df851419d80898653f414\",\n    \"apps/sg-runtime/assistant-send-arrow-integration.json\": \"62c6af6817a022c31788d801cc0eac293a24b3f25d9e529d32b1bff4908fa230\",\n    \"apps/sg-runtime/assistant-ecr-integration.json\": \"5814e2e5cbdf1a32d22cff3aa55de806ec34c9debdecc21ff06c4f9f887a82bc\",\n    \"apps/sg-runtime/assistant-ecr-precision-integration.json\": \"a017c2b971e3c72606847264150715c983fa9483537d26be90144a64e0377ee7\",\n    \"apps/sg-runtime/assistant-ecr-week-integration.json\": \"31ce8f1d7e5ca1d9c3aedf80f92e23fe0f1a93cb8f5fd5d003eb54a244859dd4\",\n    \"apps/sg-runtime/private-recurring-source-adoption.json\": \"edf9d51c199251e148b39c92a3084944c1a4b8419be29175c88b6e2583df11f2\",\n    \"apps/architecture-lab/private-recurring-source.json\": \"75877d5750e07d1c8172be0af76bc5933f2eeefc22cc39747a2621b9cab24619\",\n    \"apps/architecture-lab/private-recurring-source-adoption.json\": \"a79c186897851acb93142949fe7aee19184cbfe68b3acdf51cbda084c00c1254\",\n    \"apps/srm/private-recurring-source-adoption.json\": \"88d0252f634eface35b34adf31ac97cbf0d396fcf1fe6da452c74bdc23c7c633\",\n    \"apps/architecture-lab/sdk-1.34-compatibility.json\": \"458ddbf661ce1a5666260a072a03f24ac016346bdd9a9efef7f2a1d497eee403\"\n  },\n  \"authorisationChanged\": false,\n  \"schemaChanged\": false,\n  \"modelChanged\": false,\n  \"policiesChanged\": false,\n  \"providerAcquisitionAdded\": false,\n  \"deploymentPerformed\": false,\n  \"originalNarrativePreserved\": true,\n  \"humanReviewRequired\": true\n}\n"}
test('renderer admission validates every exact source and immutable receipt before old ECR/Recurring checks',()=>{
 const r=OIL_RENDERER_SUCCESSOR_REVIEW,cache=new Map(),read=p=>{
  if(Object.hasOwn(rendererSuccessorFixture,p))return Buffer.from(rendererSuccessorFixture[p])
  if(!Object.hasOwn(r.preservedReceipts,p))throw Object.assign(Error('absent'),{code:'ENOENT'})
  if(!cache.has(p))cache.set(p,execFileSync('git',['show',r.previousSourceSha+':'+p],{cwd:authorityRoot}))
  return Buffer.from(cache.get(p))
 }
 const historical=(sha,p)=>{assert.equal(sha,r.previousSourceSha);return Object.hasOwn(r.preservedReceipts,p)?read(p):Buffer.from('immutable predecessor '+p)}
 const prior=oilRendererTrustedPredecessor(read,historical)
 assert.notEqual(prior,read)
 for(const p of Object.keys(r.sourceDigests))assert.deepEqual(prior(p),historical(r.previousSourceSha,p))
 for(const p of Object.keys(r.preservedReceipts))assert.deepEqual(prior(p),read(p))
 assert.throws(()=>prior(r.recordPath),{code:'ENOENT'})
 for(const p of [r.recordPath,...Object.keys(r.sourceDigests),...Object.keys(r.preservedReceipts)])rejection(()=>oilRendererTrustedPredecessor(f=>f===p?Buffer.concat([read(f),Buffer.from('unadmitted')]):read(f),historical))
 for(const p of Object.keys(r.preservedReceipts))rejection(()=>oilRendererTrustedPredecessor(read,(sha,f)=>f===p?Buffer.from('rewritten history'):historical(sha,f)))
 const absent=p=>{throw Object.assign(Error('absent'),{code:'ENOENT'})};assert.equal(oilRendererTrustedPredecessor(absent,historical),absent)
 const denied=Object.assign(Error('denied'),{code:'EACCES'});assert.throws(()=>oilRendererTrustedPredecessor(()=>{throw denied},historical),e=>e===denied)
})
test('renderer admission refuses linked, executable, malformed and unbound current sources',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'oil-renderer-admission-')),r=OIL_RENDERER_SUCCESSOR_REVIEW
 const write=(p,b)=>{const file=path.join(root,p);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,b)}
 try{
  const read=oilRendererCanonicalRead(root);assert.throws(()=>read('absent'),{code:'ENOENT'})
  write(r.recordPath,'{}');rejection(()=>oilRendererCanonicalRead(root));fs.unlinkSync(path.join(root,r.recordPath))
  fs.symlinkSync(path.join(root,'missing'),path.join(root,r.recordPath));rejection(()=>oilRendererCanonicalRead(root));fs.unlinkSync(path.join(root,r.recordPath))
  write(r.recordPath,rendererSuccessorFixture[r.recordPath]);fs.chmodSync(path.join(root,r.recordPath),0o755);rejection(()=>oilRendererCanonicalRead(root));fs.chmodSync(path.join(root,r.recordPath),0o644)
  const source=Object.keys(r.sourceDigests)[0];write(source,'not exact reviewed source');rejection(()=>oilRendererCanonicalRead(root))
 }finally{fs.rmSync(root,{recursive:true,force:true})}
})
test('renderer admission composes with the actual accepted ECR and Recurring graph without replacing old checks',()=>{
 const parent=fs.mkdtempSync(path.join(os.tmpdir(),'oil-renderer-actual-graph-')),root=path.join(parent,'candidate')
 try{
  execFileSync('git',['clone','--quiet','--shared','--no-checkout',authorityRoot,root],{stdio:['ignore','pipe','pipe']})
  execFileSync('git',['checkout','--quiet','--detach',OIL_RENDERER_SUCCESSOR_REVIEW.currentMainSha],{cwd:root,stdio:['ignore','pipe','pipe']})
  for(const[p,b]of Object.entries(rendererSuccessorFixture)){const target=path.join(root,p);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,b)}
  const accepted=assertPrivateRecurringProvenance(root);assert(accepted);assert.equal(Object.keys(accepted.sourceDigests).length,368)
  for(const p of Object.keys(OIL_RENDERER_SUCCESSOR_REVIEW.sourceDigests)){
   const target=path.join(root,p),before=fs.readFileSync(target);fs.appendFileSync(target,'UNREVIEWED');rejection(()=>assertPrivateRecurringProvenance(root));fs.writeFileSync(target,before)
  }
 }finally{fs.rmSync(parent,{recursive:true,force:true})}

})

test('accepted Calendar consumer retains all69 ownership and immutable manifest history',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.REGISTRATION_SDK_CALENDAR_CONSUMER_HISTORY_REVIEW,old=c.REGISTRATION_SDK_CALENDAR_CORRECTIVE_HISTORY_REVIEW;
 assert.equal(Object.keys(r.entries).length,69);assert.deepEqual(Object.keys(r.entries),Object.keys(old.entries));
 assert.deepEqual(Object.keys(r.entries).filter(p=>r.entries[p].sha!==old.entries[p].sha).sort(),['apps/sg-runtime/tests/pci-smart-integrity.test.mjs','packages/platform-contracts/test/organisation-sdk-compatibility.json','packages/platform-contracts/test/organisation-sdk-compatibility.mjs','packages/platform-contracts/test/organisation-sdk-compatibility.test.mjs']);
 assert.equal(c.REGISTRATION_SDK_CALENDAR_CONSUMER_HISTORY_PROVENANCE.recordDigest,'c26ca9c1c02b788bd010b315d5c522c8247fedb5b72d858eafd7780667c76bcb');
 assert.deepEqual(c.REGISTRATION_SDK_CALENDAR_CONSUMER_HISTORY_PROVENANCE.preservedCurrentOverrides,{"apps/sg-runtime/package.json":"d2ed74190322d0e5315212519709ca2e06a6cbfc32def8e23e64794101ee1517"});
 assert.equal(c.REGISTRATION_SDK_COMPOSED_CALENDAR_PROVENANCE.recordDigest,'a8050a2acde67bfc74457dd55824b074d09b26428a43bc1584f9e27916b4edd8');
 for(const[p,e]of Object.entries(old.entries)){const{sha:a,...before}=e,{sha:b,...after}=r.entries[p];assert.deepEqual(after,before,'unchanged owner/status/mode '+p)}
});

// Retain the two original renderer source negatives without amending the
// independently accepted Calendar aggregate or its historical source binding.
const rendererSourceHistory=(sha,p)=>execFileSync('git',['show',sha+':'+p],{cwd:authorityRoot,stdio:['ignore','pipe','pipe']})
const rendererSourceRead=p=>Object.hasOwn(rendererSuccessorFixture,p)?Buffer.from(rendererSuccessorFixture[p]):rendererSourceHistory(OIL_RENDERER_SUCCESSOR_REVIEW.previousSourceSha,p)
test('renderer successor verifies every current byte and preserves all accepted source receipts',async()=>{
 const {oilRendererSourcePredecessor,OIL_RENDERER_RECEIPT,OIL_RENDERER_PATHS,OIL_RENDERER_PRESERVED,OIL_RENDERER_BASE}=await import('data:text/javascript;base64,'+Buffer.from(rendererSuccessorFixture['apps/sg-runtime/tests/assistant-ecr-week-integrity.mjs']).toString('base64'))
 const current=rendererSourceRead,historical=rendererSourceHistory;const view=oilRendererSourcePredecessor(current,historical);assert(view)
 for(const p of [...OIL_RENDERER_PATHS,...OIL_RENDERER_PRESERVED])assert.throws(()=>oilRendererSourcePredecessor(f=>f===p?Buffer.concat([current(f),Buffer.from('UNREVIEWED')]):current(f),historical),p)
 for(const p of OIL_RENDERER_PATHS)assert.deepEqual(view.previousBytes(p),historical(OIL_RENDERER_BASE,p))
 assert.equal(oilRendererSourcePredecessor(view.previousBytes,historical),null)
 assert.throws(()=>view.previousBytes(OIL_RENDERER_RECEIPT),{code:'ENOENT'})
 const denied=Object.assign(Error('Denied'),{code:'EACCES'});assert.throws(()=>oilRendererSourcePredecessor(()=>{throw denied},historical),e=>e===denied)
})
test('renderer successor rejects widened scope, history edits and rebound business code',async()=>{
 const {oilRendererSourcePredecessor,OIL_RENDERER_RECEIPT,OIL_RENDERER_PATHS}=await import('data:text/javascript;base64,'+Buffer.from(rendererSuccessorFixture['apps/sg-runtime/tests/assistant-ecr-week-integrity.mjs']).toString('base64'))
 const current=rendererSourceRead,historical=rendererSourceHistory;const original=()=>JSON.parse(current(OIL_RENDERER_RECEIPT)),reader=(a,read=current)=>p=>p===OIL_RENDERER_RECEIPT?Buffer.from(JSON.stringify(a)):read(p)
 for(const change of [a=>a.authorisationChanged=true,a=>a.policiesChanged=true,a=>a.originalNarrativePreserved=false,a=>a.humanReviewRequired=false,a=>a.previousSourceSha='0'.repeat(40),a=>a.sourceDigests['apps/srm/unadmitted.ts']='0'.repeat(64),a=>delete a.sourceDigests[OIL_RENDERER_PATHS[0]],a=>a.preservedReceipts['apps/sg-runtime/assistant-context-integration.json']='0'.repeat(64),a=>a.extra=true]){
  const a=original();change(a);assert.throws(()=>oilRendererSourcePredecessor(reader(a),historical))
 }
 const p=OIL_RENDERER_PATHS[0],bad=Buffer.concat([current(p),Buffer.from('BUSINESS_DRIFT')]),a=original();a.sourceDigests[p]=createHash('sha256').update(bad).digest('hex')
 assert.throws(()=>oilRendererSourcePredecessor(reader(a,f=>f===p?bad:current(f)),historical),/unchanged approved renderer bytes/)
 assert.throws(()=>oilRendererSourcePredecessor(reader({...original(),modelChanged:true}),historical))
})

import {PRIVATE_RECURRING_CONSENT_TRANSPORT_REVIEW,assertRecurringConsentTransportRecord} from './controlled-package-ci.mjs'
import {PRIVATE_RECURRING_CONSUMER_TEST_REVIEW} from './controlled-package-ci.mjs'
test('recurring consumer test continuation admits only29 exact routed files and preserves the accepted27',()=>{
 const r=PRIVATE_RECURRING_CONSUMER_TEST_REVIEW,files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status})),p={...pr(),number:r.prNumber,changed_files:files.length,base:{...pr().base,sha:r.baseSha},head:{...pr().head,sha:r.sourceSha,ref:r.branch}}
 assert.equal(files.length,29)
 assert.equal(createHash('sha256').update(JSON.stringify(r.entries)).digest('hex'),'4dc65bcc37bcc7a5fe06fb1d77bc4ca23dd7db2db67ea6847045fdf7a09f103f')
 assert.equal(createHash('sha256').update(JSON.stringify(PRIVATE_RECURRING_CONSENT_TRANSPORT_REVIEW.entries)).digest('hex'),'b09ab1e109ba131a3d44c059d51546fc5ac6e56456eaf7472835f8bd78b1c5d7')
 assertArchitectureFiles(p,files);assert.equal(selectCandidate(context(),p,r.sourceSha,{files}),r.sourceSha)
 for(const f of files){assertPrivateRecurringReviewEntry(f,'100644 blob '+f.sha+'\t'+f.filename+'\0');for(const mode of ['100755','120000','160000'])rejection(()=>assertPrivateRecurringReviewEntry(f,mode+' blob '+f.sha+'\t'+f.filename+'\0'))}
 for(const change of [f=>f.pop(),f=>f.push(f[0]),f=>f[0].sha='f'.repeat(40),f=>f[0].status='removed',f=>f[0].previous_filename='elsewhere',f=>f[0].filename='apps/srm/src/server/unreviewed.ts']){const bad=structuredClone(files);change(bad);rejection(()=>selectCandidate(context(),{...p,changed_files:bad.length},r.sourceSha,{files:bad}))}
 for(const change of [q=>q.number=995,q=>q.head.ref='architecture/another',q=>q.head.repo.full_name='attacker/fork',q=>q.user.login='attacker',q=>q.base.ref='staging',q=>q.head.sha=sha]){const bad=structuredClone(p);change(bad);rejection(()=>selectCandidate(context(),bad,r.sourceSha,{files}))}
})
test('trusted consumer continuation checks15 exact sources and all20 immutable receipts without candidate execution',()=>{
 const r=PRIVATE_RECURRING_CONSUMER_TEST_REVIEW,bytes=execFileSync('git',['show',r.sourceSha+':packages/platform-contracts/test/recurring-consent-transport-source.json'],{cwd:authorityRoot}),a=JSON.parse(bytes)
 const options={sha256ForPath:p=>a.sourceDigests[p]??a.preservedReceipts[p],blobForPath:p=>r.entries[p]?.sha,historicalDigestForPath:(sha,p)=>{assert.equal(sha,a.baseCandidateSha);return a.preservedReceipts[p]}}
 assert.equal(Object.keys(assertRecurringConsentTransportRecord(bytes,options).sourceDigests).length,15)
 for(const p of Object.keys(a.sourceDigests)){rejection(()=>assertRecurringConsentTransportRecord(bytes,{...options,sha256ForPath:q=>q===p?'0'.repeat(64):options.sha256ForPath(q)}));if(r.entries[p])rejection(()=>assertRecurringConsentTransportRecord(bytes,{...options,blobForPath:q=>q===p?'0'.repeat(40):options.blobForPath(q)}))}
 for(const p of Object.keys(a.preservedReceipts))for(const field of ['sha256ForPath','historicalDigestForPath']){const bad={...options,[field]:field==='sha256ForPath'?q=>q===p?'0'.repeat(64):options.sha256ForPath(q):(sha,q)=>q===p?'0'.repeat(64):options.historicalDigestForPath(sha,q)};rejection(()=>assertRecurringConsentTransportRecord(bytes,bad))}
 rejection(()=>assertRecurringConsentTransportRecord(Buffer.concat([bytes,Buffer.from(' ')]),options))
})
function piConsentTransportFixture(){
 const r=PRIVATE_RECURRING_CONSENT_TRANSPORT_REVIEW,files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status}))
 return {r,files,p:{...pr(),number:r.prNumber,changed_files:files.length,base:{...pr().base,sha:r.baseSha},head:{...pr().head,sha:r.sourceSha,ref:r.branch}}}
}
test('recurring consent admits exactly27 routed regular source versions without widening old reviews',()=>{
 const {r,files,p}=piConsentTransportFixture()
 assert.equal(files.length,27)
 assert.equal(createHash('sha256').update(JSON.stringify(r.entries)).digest('hex'),'b09ab1e109ba131a3d44c059d51546fc5ac6e56456eaf7472835f8bd78b1c5d7')
 assertArchitectureFiles(p,files);assert.equal(selectCandidate(context(),p,r.sourceSha,{files}),r.sourceSha)
 for(const f of files){
  assertPrivateRecurringReviewEntry(f,'100644 blob '+f.sha+'\t'+f.filename+'\0')
  for(const mode of ['100755','120000','160000'])rejection(()=>assertPrivateRecurringReviewEntry(f,mode+' blob '+f.sha+'\t'+f.filename+'\0'))
 }
 for(const old of [PRIVATE_RECURRING_REVIEW,PRIVATE_RECURRING_FINAL_REVIEW,PRIVATE_RECURRING_COMPLETION_REVIEW,PRIVATE_RECURRING_SHELL_REVIEW,PRIVATE_RECURRING_SHELL_CURRENT_REVIEW,PRIVATE_RECURRING_SHELL_CALENDAR_REVIEW]){
  const f=Object.entries(old.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status})),q={...pr(),number:old.prNumber,changed_files:f.length,base:{...pr().base,sha:old.baseSha},head:{...pr().head,sha:old.sourceSha,ref:old.branch}}
  assert.equal(selectCandidate(context(),q,old.sourceSha,{files:f}),old.sourceSha)
  if(old.prNumber!==r.prNumber)rejection(()=>selectCandidate(context(),{...p,changed_files:f.length},r.sourceSha,{files:f}))
 }
 assert.equal(createHash('sha256').update(JSON.stringify(PRIVATE_RECURRING_SHELL_CALENDAR_REVIEW.entries)).digest('hex'),'e5472bb16f11fcc2e8e997f8b15e6568b6f6b01ddc79d90f22d57c23507d01ec')
})
test('recurring consent rejects changed source, scope, mode, PR and borrowed identity',()=>{
 const {r,files,p}=piConsentTransportFixture()
 for(const edit of [f=>f.pop(),f=>f.push(f[0]),f=>f[0].sha='f'.repeat(40),f=>f[0].status='removed',f=>f[0].previous_filename='elsewhere',f=>f[0].filename='apps/sg-runtime/app/api/unreviewed.ts']){
  const bad=structuredClone(files);edit(bad);rejection(()=>selectCandidate(context(),{...p,changed_files:bad.length},r.sourceSha,{files:bad}))
 }
 for(const edit of [q=>q.number=995,q=>q.head.ref='architecture/another',q=>q.head.repo.full_name='attacker/fork',q=>q.user.login='attacker',q=>q.base.ref='staging',q=>q.head.sha=sha]){
  const bad=structuredClone(p);edit(bad);rejection(()=>selectCandidate(context(),bad,r.sourceSha,{files}))
 }
})
const piConsentTransportRecord=Buffer.from("{\n  \"schemaVersion\": \"1.0.0\",\n  \"taskId\": \"ARCH-PI-RECURRING-E1-20261111\",\n  \"targetEnvironment\": \"development\",\n  \"scope\": \"RECURRING_CONSENT_BEARER_TRANSPORT_CORRECTION\",\n  \"baseCandidateSha\": \"0c5a6ce71127f13402a14b256745e0fb0ffd5a1d\",\n  \"sourceDigests\": {\n    \"packages/platform-contracts/current-e1-authority/recurring.mjs\": \"b1795c5b90f95b07ab0c5b3694a5cf89b219ef79d6bde599c59c1272119ea052\",\n    \"packages/platform-contracts/test/recurring-consent-transport.test.mjs\": \"584aa9260f2074d9f6e92733c5087c3ee20ff6179752b9273a575a78708007f5\",\n    \"packages/platform-contracts/test/recurring-consent-transport-source.mjs\": \"92db43f06c8a3ee97eb314bc4ae2acb388b6baf98197013e6099fce4da06f30c\",\n    \"apps/architecture-lab/private-recurring-source.mjs\": \"f89a8527e2ffda7531a2dae4be3202b0a267e093591a8dec610cb13e114dd3a9\",\n    \"apps/sg-runtime/tests/procurement-insights-completion-integrity.mjs\": \"0359f3796885e91be502c39465eababadab49e489ae207cf5abde2facf449e4e\",\n    \"apps/sg-runtime/components/procurement-insights/workspace.css\": \"59b202600210bffc554d8417c05c3229ab7380ce865812e6cbc6092197edb9cd\",\n    \"apps/sg-runtime/market-calendar-integration.json\": \"b66d88e724f84d513677554e77484bc29a2021b238ce28d4b7db7492aba9903c\",\n    \"apps/sg-runtime/components/procurement-insights/market-calendar.css\": \"5c7e8db2f6eac2241ab568028a8abcb2ace7fc65fc587ad81cbf3b0b371cb4f0\",\n    \"apps/sg-runtime/components/procurement-insights/market-calendar.tsx\": \"a712cd3acedf4e4a578aab6934e3c49e9fb35b97307bd6ef80e0c9643532bf34\",\n    \"apps/sg-runtime/tests/market-calendar.test.tsx\": \"46f758d97137fd35dddaae0392049f245335653ac2bdb2c6ec5f89c3e2007482\",\n    \"apps/platform-source-hub/scripts/ci-routing.mjs\": \"39da4bc9fc2045ba03163c4030ca3aaa382dd6c5b1ddf7b207b6239f02134a85\",\n    \"apps/platform-source-hub/test/ci-routing.test.mjs\": \"27271f417feb12e3711b2398c0a5b306b5533fe893b0bf82c79a2739c173d983\"\n  },\n  \"preservedReceipts\": {\n    \"apps/architecture-lab/private-recurring-source.json\": \"75877d5750e07d1c8172be0af76bc5933f2eeefc22cc39747a2621b9cab24619\",\n    \"apps/sg-runtime/operation-integration.json\": \"a6bf50993c98a71aeccd349dd904baafb53b3cd653324d97bab3fc5e34ac509f\",\n    \"apps/srm/operation-integration.json\": \"1303ac82c0570ca4929f64e1620e2ec7a6bfd3809607f57eb33da621c8ecd06d\",\n    \"apps/newsfeed-runtime/operation-integration.json\": \"a8b43f4f6213806843160d4373bb62bfd9357ba03cfbc16865fb2bce266f88f1\",\n    \"apps/sg-runtime/assistant-context-integration.json\": \"d932f227977789643086b6a9eb179598a6f48071964b2d26ba82d25fceb7b2ec\",\n    \"apps/newsfeed-runtime/assistant-context-integration.json\": \"4057379e02c7b698f3f24348c40b84275d92c3a892b55e96b1c6d23175298dfc\",\n    \"apps/newsfeed-runtime/saved-searches-integration.json\": \"fcfea3ae736cfd3446dac7c70c34f6f59a723a48bdae11234706d76f01652a6c\",\n    \"apps/sg-runtime/procurement-insights-integration.json\": \"6dca06d8b0731e585925100b0578d41a61711f335940350d1ea32c296a3d7177\",\n    \"apps/sg-runtime/assistant-ecr-integration.json\": \"5814e2e5cbdf1a32d22cff3aa55de806ec34c9debdecc21ff06c4f9f887a82bc\",\n    \"apps/sg-runtime/assistant-markdown-integration.json\": \"27ff06aff8bc44592f0073732748834b7759182fa4307d901c7d63304381a38b\",\n    \"apps/sg-runtime/registration-stage-i-integration.json\": \"4a7a572e67e12ed73c523502cef4cb432009e735737df851419d80898653f414\",\n    \"apps/sg-runtime/assistant-send-arrow-integration.json\": \"62c6af6817a022c31788d801cc0eac293a24b3f25d9e529d32b1bff4908fa230\",\n    \"apps/architecture-lab/private-recurring-source-adoption.json\": \"a79c186897851acb93142949fe7aee19184cbfe68b3acdf51cbda084c00c1254\",\n    \"apps/sg-runtime/private-recurring-source-adoption.json\": \"edf9d51c199251e148b39c92a3084944c1a4b8419be29175c88b6e2583df11f2\",\n    \"apps/srm/private-recurring-source-adoption.json\": \"88d0252f634eface35b34adf31ac97cbf0d396fcf1fe6da452c74bdc23c7c633\",\n    \"apps/sg-runtime/assistant-ecr-week-integration.json\": \"31ce8f1d7e5ca1d9c3aedf80f92e23fe0f1a93cb8f5fd5d003eb54a244859dd4\",\n    \"apps/economic-calendar-runtime/market-calendar-preferences-integration.json\": \"e3bc27ddf22b9165555c05f938a3c5d8f9f4f09334fcb7c55e760da44e9a59b6\",\n    \"apps/architecture-lab/market-calendar-test-compatibility.json\": \"52e859d4a99bc4c8e4d986f38afea2d58e9c1fe1ee1e0eb62cc2672dbdb60078\",\n    \"apps/sg-runtime/oil-renderer-integration.json\": \"6afdd65e66d8a7d8ceb4ab68601ba6d1c1bfac43bbac879d01bb61c9962e7ad6\",\n    \"apps/sg-runtime/procurement-insights-completion-integration.json\": \"095ab52d695419d34ed053a6961e389024067a8ab4a16a9b6bb2c379571832a0\"\n  },\n  \"authorisationChanged\": false,\n  \"schemaChanged\": false,\n  \"providerCallsPerformed\": false,\n  \"deploymentPerformed\": false,\n  \"reviewBaseSha\": \"99cd4aa1591ba2fc3a387ce637f920dac74880be\",\n  \"reviewedPaths\": [\n    \"apps/architecture-lab/private-recurring-source.mjs\",\n    \"apps/architecture-lab/test/market-calendar-source.test.mjs\",\n    \"apps/insights-runtime/src/publication-query.mjs\",\n    \"apps/insights-runtime/src/subscription-api.mjs\",\n    \"apps/insights-runtime/src/subscription-store.mjs\",\n    \"apps/insights-runtime/tests/report-library.test.mjs\",\n    \"apps/insights-runtime/tests/subscriptions.test.mjs\",\n    \"apps/platform-source-hub/scripts/ci-routing.mjs\",\n    \"apps/platform-source-hub/test/ci-routing.test.mjs\",\n    \"apps/sg-runtime/components/procurement-insights/inline-item.tsx\",\n    \"apps/sg-runtime/components/procurement-insights/reports.tsx\",\n    \"apps/sg-runtime/components/procurement-insights/workspace.css\",\n    \"apps/sg-runtime/components/procurement-insights/workspace.tsx\",\n    \"apps/sg-runtime/package.json\",\n    \"apps/sg-runtime/procurement-insights-completion-integration.json\",\n    \"apps/sg-runtime/procurement-insights-shell-integration.json\",\n    \"apps/sg-runtime/tests/assistant-ecr-week-integrity.test.mjs\",\n    \"apps/sg-runtime/tests/market-calendar-integrity.test.mjs\",\n    \"apps/sg-runtime/tests/pci-smart-integrity.test.mjs\",\n    \"apps/sg-runtime/tests/porr-demo-middleware.test.ts\",\n    \"apps/sg-runtime/tests/procurement-insights-completion-integrity.mjs\",\n    \"apps/sg-runtime/tests/procurement-insights-completion.test.mjs\",\n    \"apps/sg-runtime/tests/procurement-insights-shell-integrity.mjs\",\n    \"packages/platform-contracts/current-e1-authority/recurring.mjs\",\n    \"packages/platform-contracts/test/recurring-consent-transport-source.json\",\n    \"packages/platform-contracts/test/recurring-consent-transport-source.mjs\",\n    \"packages/platform-contracts/test/recurring-consent-transport.test.mjs\"\n  ]\n}\n")
test('trusted recurring consent validates twelve exact sources and twenty immutable receipts as data',()=>{
 const a=JSON.parse(piConsentTransportRecord),options={sha256ForPath:p=>a.sourceDigests[p]??a.preservedReceipts[p],blobForPath:p=>PRIVATE_RECURRING_CONSENT_TRANSPORT_REVIEW.entries[p]?.sha,historicalDigestForPath:(sha,p)=>{assert.equal(sha,a.baseCandidateSha);return a.preservedReceipts[p]}}
 assert.equal(Object.keys(assertRecurringConsentTransportRecord(piConsentTransportRecord,options).sourceDigests).length,12)
 for(const p of Object.keys(a.sourceDigests)){
  rejection(()=>assertRecurringConsentTransportRecord(piConsentTransportRecord,{...options,sha256ForPath:q=>q===p?'0'.repeat(64):options.sha256ForPath(q)}))
  if(PRIVATE_RECURRING_CONSENT_TRANSPORT_REVIEW.entries[p])rejection(()=>assertRecurringConsentTransportRecord(piConsentTransportRecord,{...options,blobForPath:q=>q===p?'0'.repeat(40):options.blobForPath(q)}))
 }
 for(const p of Object.keys(a.preservedReceipts))for(const field of ['sha256ForPath','historicalDigestForPath']){
  const value={...options,[field]:field==='sha256ForPath'?q=>q===p?'0'.repeat(64):options.sha256ForPath(q):(sha,q)=>q===p?'0'.repeat(64):options.historicalDigestForPath(sha,q)}
  rejection(()=>assertRecurringConsentTransportRecord(piConsentTransportRecord,value))
 }
 rejection(()=>assertRecurringConsentTransportRecord(Buffer.concat([piConsentTransportRecord,Buffer.from(' ')]),options))
})

test('registration closes raw current source before independent Oil history in the real accepted Calendar composition',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.REGISTRATION_SDK_ROUTING_HISTORY_REVIEW,prior=c.REGISTRATION_SDK_CALENDAR_CONSUMER_HISTORY_REVIEW
 assert.equal(Object.keys(r.entries).length,69)
 assert.deepEqual(Object.keys(r.entries).filter(p=>r.entries[p].sha!==prior.entries[p].sha).sort(),['apps/architecture-lab/test/sdk-compatibility.test.mjs','packages/platform-contracts/test/organisation-sdk-compatibility.json','packages/platform-contracts/test/organisation-sdk-compatibility.mjs','packages/platform-contracts/test/organisation-sdk-compatibility.test.mjs'])
 assert.equal(c.REGISTRATION_SDK_CALENDAR_CONSUMER_HISTORY_PROVENANCE.recordDigest,'c26ca9c1c02b788bd010b315d5c522c8247fedb5b72d858eafd7780667c76bcb')
 const parent=fs.mkdtempSync(path.join(os.tmpdir(),'registration-oil-actual-graph-')),root=path.join(parent,'candidate')
 try{
  execFileSync('git',['clone','--quiet','--shared','--no-checkout',authorityRoot,root],{stdio:['ignore','pipe','pipe']})
  execFileSync('git',['checkout','--quiet','--detach',"99cd4aa1591ba2fc3a387ce637f920dac74880be"],{cwd:root,stdio:['ignore','pipe','pipe']})
  for(const file of Object.keys(r.entries)){
   const bytes=execFileSync('git',['show',r.sourceSha+':'+file],{cwd:authorityRoot,stdio:['ignore','pipe','pipe']})
   const target=path.join(root,file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,bytes)
  }
  assert.equal(c.assertRegistrationSdkProvenance(root).platformVersion,'1.36.0')
  assert(c.assertPrivateRecurringProvenance(root))
  for(const file of ['packages/platform-contracts/src/organisation-bootstrap.mjs','apps/sg-runtime/operation-integration.json','apps/sg-runtime/oil-renderer-integration.json','apps/insights-runtime/render/report.py','apps/insights-runtime/tests/postgres.test.mjs','apps/sg-runtime/tests/assistant-ecr-week-integrity.mjs','apps/sg-runtime/market-calendar-integration.json','apps/sg-runtime/components/procurement-insights/market-calendar.tsx']){
   const target=path.join(root,file),before=fs.readFileSync(target);fs.appendFileSync(target,'UNREVIEWED');assert.throws(()=>c.assertPrivateRecurringProvenance(root),file);fs.writeFileSync(target,before)
  }
 }finally{fs.rmSync(parent,{recursive:true,force:true})}
})

test('separate SG2 Calendar test owner composes with all69 source history and complete physical authentication',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.REGISTRATION_SDK_MAIN70_HISTORY_REVIEW,prior=c.REGISTRATION_SDK_ROUTING_HISTORY_REVIEW
 assert.equal(Object.keys(r.entries).length,70)
 assert.deepEqual(Object.keys(r.entries).filter(p=>r.entries[p].sha!==prior.entries[p]?.sha).sort(),['apps/platform-source-hub/test/ci-routing.test.mjs','apps/sg-runtime/tests/market-calendar-integrity.mjs','packages/platform-contracts/test/organisation-sdk-compatibility.json','packages/platform-contracts/test/organisation-sdk-compatibility.mjs','packages/platform-contracts/test/organisation-sdk-compatibility.test.mjs'])
 assert.equal(c.REGISTRATION_SDK_ROUTING_HISTORY_PROVENANCE.recordDigest,'61c57570f25fe90c89a5d2bd0f27f2b228091a6bd239a72a7f1fc87e06ae36ad')
 const parent=fs.mkdtempSync(path.join(os.tmpdir(),'registration-oil-actual-graph-')),root=path.join(parent,'candidate')
 try{
  execFileSync('git',['clone','--quiet','--shared','--no-checkout',authorityRoot,root],{stdio:['ignore','pipe','pipe']})
  execFileSync('git',['checkout','--quiet','--detach',"e654d2daf9959a8f26e4fee38220b140bfd0ddc2"],{cwd:root,stdio:['ignore','pipe','pipe']})
  for(const file of Object.keys(r.entries)){
   const bytes=execFileSync('git',['show',r.sourceSha+':'+file],{cwd:authorityRoot,stdio:['ignore','pipe','pipe']})
   const target=path.join(root,file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,bytes)
  }
  assert.equal(c.assertRegistrationSdkProvenance(root).platformVersion,'1.36.0')
  assert(c.assertPrivateRecurringProvenance(root))
  for(const file of ['apps/platform-source-hub/test/ci-routing.test.mjs','apps/sg-runtime/tests/market-calendar-integrity.mjs','packages/platform-contracts/src/organisation-bootstrap.mjs','apps/sg-runtime/operation-integration.json','apps/sg-runtime/oil-renderer-integration.json','apps/insights-runtime/render/report.py','apps/insights-runtime/tests/postgres.test.mjs','apps/sg-runtime/tests/assistant-ecr-week-integrity.mjs','apps/sg-runtime/market-calendar-integration.json','apps/sg-runtime/components/procurement-insights/market-calendar.tsx']){
   const target=path.join(root,file),before=fs.readFileSync(target);fs.appendFileSync(target,'UNREVIEWED');assert.throws(()=>c.assertPrivateRecurringProvenance(root),file);fs.writeFileSync(target,before)
  }
 }finally{fs.rmSync(parent,{recursive:true,force:true})}
})


test('current registration74 authenticates raw SDK and parallel PI sources before historical projection',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.REGISTRATION_SDK_REVIEW;
 assert.equal(Object.keys(r.entries).length,74);
 assert.equal(Object.keys(c.REGISTRATION_SDK_MAIN73_HISTORY_REVIEW.entries).length,73);
 assert.equal(c.REGISTRATION_SDK_MAIN73_HISTORY_REVIEW.sourceSha,'b6531e0a05d3bdda3086a1525515d662f02267b1');
 assert.equal(Object.keys(c.REGISTRATION_SDK_MAIN70_HISTORY_REVIEW.entries).length,70);
 assert.equal(r.sourceSha,'5250dfdfd9e26b0d40c15c031718288360b763af');
 const files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status})),candidate={...pr(),number:r.prNumber,changed_files:files.length,base:{...pr().base,sha:r.baseSha},head:{...pr().head,sha:r.sourceSha,ref:r.branch}};
 assertArchitectureFiles(candidate,files);assert.equal(selectCandidate(context(),candidate,r.sourceSha,{files}),r.sourceSha);
 for(const edit of [a=>a.pop(),a=>a[0]={...a[0],sha:'f'.repeat(40)},a=>a.push({filename:'apps/identity-runtime/src/unreviewed.ts',sha:'a'.repeat(40),status:'added'})]){const bad=structuredClone(files);edit(bad);assert.throws(()=>selectCandidate(context(),{...candidate,changed_files:bad.length},r.sourceSha,{files:bad}));}
 const parent=fs.mkdtempSync(path.join(os.tmpdir(),'registration74-actual-graph-')),root=path.join(parent,'candidate');
 try{
  execFileSync('git',['clone','--quiet','--shared','--no-checkout',authorityRoot,root],{stdio:['ignore','pipe','pipe']});
  execFileSync('git',['checkout','--quiet','--detach',r.sourceSha],{cwd:root,stdio:['ignore','pipe','pipe']});
  c.assertArchitectureCheckout(root,r.sourceSha,{kind:'ARCHITECTURE',baseSha:r.baseSha,files},authorityRoot);
  assert.equal(c.assertRegistrationSdkProvenance(root).platformVersion,'1.36.0');
  assert(c.assertPrivateRecurringProvenance(root));
  for(const file of [
   'packages/platform-contracts/src/organisation-bootstrap.mjs',
   'packages/platform-contracts/current-e1-authority/recurring.mjs',
   'packages/platform-contracts/test/organisation-sdk-compatibility.mjs',
   'packages/platform-contracts/test/recurring-consent-transport.test.mjs',
   'apps/sg-runtime/tests/procurement-insights-completion.test.mjs',
   'apps/sg-runtime/tests/market-calendar-integrity.test.mjs',
   'apps/sg-runtime/tests/assistant-send-arrow-integrity.test.mjs',
   'apps/sg-runtime/tests/porr-demo-middleware.test.ts',
   'apps/sg-runtime/operation-integration.json',
   'apps/srm/operation-integration.json',
   'apps/sg-runtime/components/procurement-insights/reports.tsx',
   'apps/platform-source-hub/test/ci-routing.test.mjs',
   'AGENTS.md','Canon/registries/governance-manifest-v2.json','Canon/v1.1-business-solution-design-and-canonization-canon.md','docs/agent-instructions/bsdc-launcher-v1.1.md',
   'apps/architecture-lab/market-calendar-source.mjs',
   'scripts/governance/platform-source-hub-foundation.test.mjs',
   'Canon/evidence/2026-11-12-bsdc-v11-manifest-continuity.json'
  ]){
   const target=path.join(root,file),before=fs.readFileSync(target);
   fs.appendFileSync(target,'UNREVIEWED');
   assert.throws(()=>c.assertRegistrationSdkProvenance(root),file);
   assert.throws(()=>c.assertPrivateRecurringProvenance(root),file);
   fs.writeFileSync(target,before);
  }
  const file='packages/platform-contracts/test/organisation-sdk-compatibility.mjs',target=path.join(root,file),before=fs.readFileSync(target);
  fs.chmodSync(target,0o755);assert.throws(()=>c.assertRegistrationSdkProvenance(root));fs.chmodSync(target,0o644);
  fs.unlinkSync(target);fs.symlinkSync('organisation-sdk-compatibility.json',target);assert.throws(()=>c.assertRegistrationSdkProvenance(root));
  fs.unlinkSync(target);fs.writeFileSync(target,before);
  assert(c.assertPrivateRecurringProvenance(root));
  // The entire accepted73 graph remains verifiable; mixed or amended graphs
  // cannot borrow its helper as a fallback for the new physical closure.
  execFileSync('git',['checkout','--quiet','--detach','6d56144ecd2a58c5f36c5f66548de64e42348474'],{cwd:root,stdio:['ignore','pipe','pipe']});
  assert.equal(c.assertRegistrationSdkProvenance(root).platformVersion,'1.36.0');
  assert(c.assertPrivateRecurringProvenance(root));
  const oldHelper=fs.readFileSync(target),newHelper=execFileSync('git',['show',r.sourceSha+':'+file],{cwd:root});
  fs.writeFileSync(target,newHelper);assert.throws(()=>c.assertRegistrationSdkProvenance(root));fs.writeFileSync(target,oldHelper);
  fs.appendFileSync(target,'UNREVIEWED_73');assert.throws(()=>c.assertRegistrationSdkProvenance(root));fs.writeFileSync(target,oldHelper);
  assert(c.assertPrivateRecurringProvenance(root));
 }finally{fs.rmSync(parent,{recursive:true,force:true})}
});



test('assistant quality G1 admits only the exact reviewed five-file owner closure',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.ASSISTANT_QUALITY_G1_REVIEW
 const files=Object.entries(r.blobs).map(([filename,sha])=>({filename,sha,status:r.statuses[filename]}))
 const candidate={...pr(),number:r.prNumber,changed_files:files.length,base:{...pr().base,sha:r.reviewedBaseSha},head:{...pr().head,ref:r.branch,sha:r.reviewedCandidateSha}}
 assert.equal(selectCandidate(context(),candidate,candidate.head.sha,{files}),candidate.head.sha)
 assertArchitectureFiles(candidate,files)
 for(const edit of [f=>f.pop(),f=>f.push({...f[0],filename:'Canon/extra.md'}),f=>f[0].sha='f'.repeat(40),f=>f[0].status='removed',f=>f[0].previous_filename='Canon/old.md',f=>f[1]={...f[0]},f=>f[0].filename='packages/assistant-quality-control/src/controller.mjs']){
  const changed=structuredClone(files);edit(changed)
  assert.throws(()=>selectCandidate(context(),{...candidate,changed_files:changed.length},candidate.head.sha,{files:changed}))
 }
 for(const edit of [p=>p.number++,p=>p.head.ref='architecture/quality-copy',p=>p.head.ref='sg2/quality-copy',p=>p.user.login='other',p=>p.head.repo.full_name='profitia/fork',p=>p.state='closed']){
  const changed=structuredClone(candidate);edit(changed)
  assert.throws(()=>selectCandidate(context(),changed,changed.head.sha,{files}))
 }
 assert.throws(()=>selectCandidate(context(),candidate,'e'.repeat(40),{files}))
 assert.throws(()=>selectCandidate({...context(),ref:'refs/pull/1042/merge'},candidate,candidate.head.sha,{files}))
 // A fresh main merge is permitted only with exactly the same five blobs,
 // statuses, modes and actual owner routes; expected SHA still binds live HEAD.
 const refreshed={...candidate,head:{...candidate.head,sha:'d'.repeat(40)}}
 assert.equal(selectCandidate(context(),refreshed,refreshed.head.sha,{files}),refreshed.head.sha)
 for(const f of files){
  c.assertAssistantQualityG1ReviewEntry(f,'100644 blob '+f.sha+'\t'+f.filename+'\0')
  for(const entry of ['100755 blob '+f.sha+'\t'+f.filename+'\0','120000 blob '+f.sha+'\t'+f.filename+'\0','100644 blob '+f.sha+'\tother\0'])assert.throws(()=>c.assertAssistantQualityG1ReviewEntry(f,entry))
 }
 assert.deepEqual(PRIVATE_PACKAGES,['@profitia/advisory-widget','@profitia/cic-core','@profitia/cic-procurement'])
 assert(!Object.keys(LOCAL_PACKAGES).some(n=>n.includes('assistant-quality')))
})

test('assistant quality Stage1 source CI class binds finite paths, identity, expiry and immutable specification',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.ASSISTANT_QUALITY_STAGE1_SOURCE_REVIEW
 assert.equal(r.paths.length,27);assert.equal(new Set(r.paths).size,27)
 const files=[{filename:'packages/assistant-quality-control/src/executor.mjs',sha:other,status:'modified'},
  {filename:r.pdrPath,sha:'c'.repeat(40),status:'modified'}]
 assert(c.isAssistantQualityStage1SourceReview(files))
 assert(!c.isAssistantQualityStage1SourceReview([files[1]]))
 c.assertAssistantQualityStage1SourceWindow(Date.parse(r.expiresAt)-1)
 for(const now of [Date.parse(r.expiresAt),Date.parse(r.expiresAt)+1,NaN])assert.throws(()=>c.assertAssistantQualityStage1SourceWindow(now))
 const candidate={...pr(),number:1074,changed_files:2,base:{...pr().base,sha},head:{...pr().head,ref:r.branch}}
 if(Date.now()<Date.parse(r.expiresAt))assert.equal(selectCandidate(context(),candidate,other,{files}),other)
 else assert.throws(()=>selectCandidate(context(),candidate,other,{files}))
 for(const change of [p=>p.user.login='other',p=>p.head.repo.full_name='profitia/fork',p=>p.head.ref='sg2/quality-copy',p=>p.head.ref='architecture/other',p=>p.state='closed']){
  const changed=structuredClone(candidate);change(changed);assert.throws(()=>selectCandidate(context(),changed,other,{files}))
 }
 assert.throws(()=>selectCandidate(context(),candidate,'d'.repeat(40),{files}))
 for(const filename of ['.github/workflows/assistant-quality-repair.yml','packages/assistant-quality-control/package.json',
  'packages/assistant-quality-control/package-lock.json','packages/assistant-quality-control/migrations/001-control.sql',
  'packages/assistant-quality-control/src/new-unreviewed.mjs','apps/package-limits/migrations/005-assistant-quality-usage.sql',
  'apps/sg-runtime/lib/assistant/quality-response.ts','scripts/governance/controlled-package-ci.mjs','Canon/registries/current-architecture-baseline-v1.json']){
  assert(!c.isAssistantQualityStage1SourceReview([...files,{filename,sha:other,status:'added'}]))
 }
 for(const change of [f=>f[0].status='removed',f=>f[0].previous_filename='old.mjs',f=>f[0].sha='main',f=>f.push({...f[0]})]){
  const changed=structuredClone(files);change(changed);assert(!c.isAssistantQualityStage1SourceReview(changed))
 }
 for(const file of files){c.assertAssistantQualityStage1SourceEntry(file,'100644 blob '+file.sha+'\t'+file.filename+'\0')
  for(const mode of ['100755','120000','160000'])assert.throws(()=>c.assertAssistantQualityStage1SourceEntry(file,mode+' blob '+file.sha+'\t'+file.filename+'\0'))}
 const specification=fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..',r.pdrPath),'utf8')
 c.assertAssistantQualityStage1Specification(specification)
 c.assertAssistantQualityStage1Specification(specification+'\nStatus evidence outside the frozen specification.\n')
 assert.throws(()=>c.assertAssistantQualityStage1Specification(specification.replace('## 4.','## 4. CHANGED')))
 assert.throws(()=>c.assertAssistantQualityStage1Specification(specification.replace('ETAP 2 — NIE_ROZPOCZĘTY / BRAK ZLECENIA','ETAP 2 — W_TOKU')))
 assert.deepEqual(PRIVATE_PACKAGES,['@profitia/advisory-widget','@profitia/cic-core','@profitia/cic-procurement'])
 assert.equal(CIC_ANALYTICAL_ECR_PIN.version,'1.6.0')
})

test('assistant quality Stage1 source checkout authenticates actual Git bytes before private installation',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.ASSISTANT_QUALITY_STAGE1_SOURCE_REVIEW
 const root=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'aqc-source-ci-fixture-'))),source='packages/assistant-quality-control/src/executor.mjs'
 const git=(...a)=>execFileSync('git',a,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim()
 try{
  git('init','--quiet');git('config','user.name','AQC source CI fixture');git('config','user.email','fixture@example.invalid')
  for(const [p,content]of [[source,'export const fixture=1\n'],[r.pdrPath,fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..',r.pdrPath),'utf8')]]){
   const file=path.join(root,p);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,content)
  }
  git('add','.');git('commit','--quiet','-m','fixture base');const baseSha=git('rev-parse','HEAD')
  fs.writeFileSync(path.join(root,source),'export const fixture=2\n');git('add','.');git('commit','--quiet','-m','fixture candidate')
  const head=git('rev-parse','HEAD'),files=[{filename:source,sha:git('rev-parse','HEAD:'+source),status:'modified'}],admission={kind:'ARCHITECTURE',baseSha,files}
  if(Date.now()>=Date.parse(r.expiresAt)){assert.throws(()=>assertArchitectureCheckout(root,head,admission));return}
  assertArchitectureCheckout(root,head,admission)
  fs.appendFileSync(path.join(root,source),'MUTATED');assert.throws(()=>assertArchitectureCheckout(root,head,admission));git('checkout','--',source)
  fs.chmodSync(path.join(root,source),0o755);git('add',source);git('commit','--quiet','-m','executable candidate');assert.throws(()=>assertArchitectureCheckout(root,git('rev-parse','HEAD'),admission))
  git('checkout','--quiet','--detach',head);const card=path.join(root,r.pdrPath),old=fs.readFileSync(card,'utf8');fs.writeFileSync(card,old.replace('## 4.','## 4. CHANGED'))
  assert.throws(()=>assertArchitectureCheckout(root,head,admission))
 }finally{fs.rmSync(root,{recursive:true,force:true})}
})

// Exact new task, separate producer and SG2 owner inputs; no runtime activation.
test('complete Calendar delivery pins58 producer and7 consumer paths without widening older owner/credential gates',()=>{
 for(const r of [ECR_COMPLETE_FUNCTIONAL_REVIEW,ECR_COMPLETE_FUNCTIONAL_CONSUMER_REVIEW]){
  const files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status})),candidate={...pr(),number:r.prNumber,changed_files:files.length,base:{...pr().base,sha:r.baseSha},head:{...pr().head,sha:r.sourceSha,ref:r.branch}}
  assert.equal(selectCandidate(context(),candidate,r.sourceSha,{files}),r.sourceSha)
  if(r===ECR_COMPLETE_FUNCTIONAL_REVIEW)assertArchitectureFiles(candidate,files)
  for(const f of files){assertCompleteFunctionalReviewEntry(f,'100644 blob '+f.sha+'\t'+f.filename+'\0',r);for(const mode of ['100755','120000','160000'])rejection(()=>assertCompleteFunctionalReviewEntry(f,mode+' blob '+f.sha+'\t'+f.filename+'\0',r))}
  for(const edit of [v=>v.pop(),v=>v.push(v[0]),v=>v[0]={...v[0],sha:'0'.repeat(40)},v=>v[0]={...v[0],status:'removed'},v=>v[0]={...v[0],filename:'apps/identity-runtime/src/unreviewed.ts'},v=>v[0]={...v[0],previous_filename:v[0].filename}]){const bad=structuredClone(files);edit(bad);rejection(()=>selectCandidate(context(),{...candidate,changed_files:bad.length},r.sourceSha,{files:bad}))}
  for(const edit of [v=>v.number++,v=>v.head.ref='architecture/unreviewed',v=>v.head.repo.full_name='profitia/fork',v=>v.user.login='attacker',v=>v.base.ref='staging',v=>v.head.sha=sha]){const bad=structuredClone(candidate);edit(bad);rejection(()=>selectCandidate(context(),bad,r.sourceSha,{files}))}
 }
 assert.equal(Object.keys(ECR_COMPLETE_FUNCTIONAL_REVIEW.entries).length,58);assert.equal(Object.keys(ECR_COMPLETE_FUNCTIONAL_CONSUMER_REVIEW.entries).length,7)
})
function completeCalendarFixture(){
 const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),p=ECR_COMPLETE_FUNCTIONAL_REVIEW,c=ECR_COMPLETE_FUNCTIONAL_CONSUMER_REVIEW,cfg=ECR_COMPLETE_FUNCTIONAL_PROVENANCE,cache=new Map()
 const historical=(sha,p)=>{const k=sha+':'+p;if(!cache.has(k))cache.set(k,execFileSync('git',['cat-file','blob',k],{cwd:root,stdio:['ignore','pipe','pipe']}));return Buffer.from(cache.get(k))}
 const current=consumer=>file=>{if(!consumer&&file===cfg.consumerRecord)throw Object.assign(Error('not adopted'),{code:'ENOENT'});return historical(consumer&&Object.hasOwn(c.entries,file)?c.sourceSha:p.sourceSha,file)}
 return{root,p,c,cfg,historical,current}
}
test('complete Calendar verifies every real producer/consumer Git blob and all38 historical receipts before projection',()=>{
 const f=completeCalendarFixture()
 for(const consumer of [false,true]){
  const read=f.current(consumer),prior=completeFunctionalTrustedPredecessor(read,f.historical),entries={...f.p.entries,...(consumer?f.c.entries:{})},receipt=JSON.parse(read(f.cfg.producerRecord))
  assert.equal(Object.keys(receipt.preservedReceipts).length,38)
  for(const[p,e]of Object.entries(entries)){if(e.status==='added')assert.throws(()=>prior(p),{code:'ENOENT'});else assert.deepEqual(prior(p),f.historical(f.p.baseSha,p));rejection(()=>completeFunctionalTrustedPredecessor(file=>file===p?Buffer.concat([read(file),Buffer.from('UNREVIEWED')]):read(file),f.historical))}
  for(const p of Object.keys(receipt.preservedReceipts))rejection(()=>completeFunctionalTrustedPredecessor(file=>file===p?Buffer.concat([read(file),Buffer.from('UNREVIEWED')]):read(file),f.historical))
  const a=structuredClone(receipt);a.sourceDigests[Object.keys(a.sourceDigests)[0]]='0'.repeat(64);rejection(()=>completeFunctionalTrustedPredecessor(p=>p===f.cfg.producerRecord?Buffer.from(JSON.stringify(a)):read(p),f.historical))
 }
 const foreign=Object.assign(Error('unrelated Git failure'),{status:128,stderr:"fatal: path 'other' does not exist in 'main'"});assert.throws(()=>completeFunctionalTrustedPredecessor(()=>{throw foreign},f.historical),e=>e===foreign)
 const denied=Object.assign(Error('denied'),{code:'EACCES'});assert.throws(()=>completeFunctionalTrustedPredecessor(()=>{throw denied},f.historical),e=>e===denied)
})
test('complete Calendar physical authentication rejects executable and symbolic source, before any candidate code can run',()=>{
 const f=completeCalendarFixture(),root=fs.mkdtempSync(path.join(os.tmpdir(),'calendar-complete-source-'))
 try{
  const record=JSON.parse(f.current(false)(f.cfg.producerRecord))
  for(const file of [...Object.keys(f.p.entries),...Object.keys(record.preservedReceipts)]){const target=path.join(root,file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,f.current(false)(file))}
  // Historical reads use the existing object store; the fixture never evaluates
  // the projected product, signing or source-acquisition implementation.
  fs.mkdirSync(path.join(root,'.git'));fs.writeFileSync(path.join(root,'.git/HEAD'),'ref: refs/heads/fixture\n');fs.writeFileSync(path.join(root,'.git/config'),'[core]\nrepositoryformatversion = 0\n');fs.mkdirSync(path.join(root,'.git/objects/info'),{recursive:true});fs.mkdirSync(path.join(root,'.git/refs/heads'),{recursive:true});fs.writeFileSync(path.join(root,'.git/objects/info/alternates'),path.resolve(f.root,execFileSync('git',['rev-parse','--git-common-dir'],{cwd:f.root,encoding:'utf8'}).trim(),'objects')+'\n')
  assertCompleteFunctionalProvenance(root)
  for(const file of [f.cfg.producerRecord,f.cfg.helper,'apps/identity-runtime/src/calendar-email.ts']){const target=path.join(root,file),bytes=fs.readFileSync(target);fs.chmodSync(target,0o755);rejection(()=>assertCompleteFunctionalProvenance(root));fs.chmodSync(target,0o644);fs.unlinkSync(target);fs.symlinkSync(path.join(root,f.cfg.producerRecord),target);rejection(()=>assertCompleteFunctionalProvenance(root));fs.unlinkSync(target);fs.writeFileSync(target,bytes)}
 }finally{fs.rmSync(root,{recursive:true,force:true})}
})

test('complete Calendar SDK bridge is confined to its exact legacy lock and reviewed1.8 producer, with independent consumer adoption',()=>{
 const f=completeCalendarFixture(),root=fs.mkdtempSync(path.join(os.tmpdir(),'calendar-complete-sdk-'))
 try{
  const record=JSON.parse(f.current(false)(f.cfg.producerRecord)),read=f.current(false)
  const write=(p,b)=>{fs.mkdirSync(path.dirname(path.join(root,p)),{recursive:true});fs.writeFileSync(path.join(root,p),b)}
  for(const p of [...Object.keys(f.p.entries),...Object.keys(record.preservedReceipts),'apps/sg-runtime/package.json','apps/sg-runtime/package-lock.json'])write(p,read(p))
  for(const rel of Object.values(LOCAL_PACKAGES)){const p=path.posix.normalize('apps/sg-runtime/'+rel+'/package.json');write(p,read(p))}
  fs.mkdirSync(path.join(root,'.git/objects/info'),{recursive:true});fs.mkdirSync(path.join(root,'.git/refs/heads'),{recursive:true});fs.writeFileSync(path.join(root,'.git/HEAD'),'ref: refs/heads/fixture\n');fs.writeFileSync(path.join(root,'.git/config'),'[core]\nrepositoryformatversion = 0\n');fs.writeFileSync(path.join(root,'.git/objects/info/alternates'),path.resolve(f.root,execFileSync('git',['rev-parse','--git-common-dir'],{cwd:f.root,encoding:'utf8'}).trim(),'objects')+'\n')
  const lock=JSON.parse(read('apps/sg-runtime/package-lock.json'))
  assertLocalPackageSources(root,lock,f.root,{reviewedPrivateRecurring:true})
  for(const version of ['1.7.0','1.7.2','1.8.1']){const bad=structuredClone(lock);bad.packages['node_modules/@profitia/platform-source-hub-contracts'].version=version;rejection(()=>assertLocalPackageSources(root,bad,f.root,{reviewedPrivateRecurring:true}))}
  for(const p of Object.keys(f.c.entries))write(p,f.current(true)(p))
  const adopted=JSON.parse(f.current(true)('apps/sg-runtime/package-lock.json'))
  assertLocalPackageSources(root,adopted,f.root,{reviewedPrivateRecurring:true})
  const changed=structuredClone(adopted);changed.packages['node_modules/@profitia/platform-source-hub-contracts'].version='1.7.1';write('apps/sg-runtime/package-lock.json',JSON.stringify(changed));rejection(()=>assertLocalPackageSources(root,changed,f.root,{reviewedPrivateRecurring:true}))
 }finally{fs.rmSync(root,{recursive:true,force:true})}
})

// Preserve the accepted historical correction's exact fixture and assertions.
// A later transport continuation does not rewrite what that decision accepted.
function historicalCompleteCalendarFixture(){
 const f=completeCalendarFixture(),policy=f.historical('c5dc601c224c4902967ae6427672aeb82e94fb8f','scripts/governance/controlled-package-ci.mjs').toString()
 const record=name=>JSON.parse(policy.match(new RegExp('^export const '+name+'=Object.freeze\\((.*)\\)$','m'))[1])
 const p=record('ECR_COMPLETE_FUNCTIONAL_REVIEW'),c=record('ECR_COMPLETE_FUNCTIONAL_CONSUMER_REVIEW'),cfg=record('ECR_COMPLETE_FUNCTIONAL_PROVENANCE')
 return{...f,p,c,cfg,current:consumer=>file=>f.historical(consumer&&Object.hasOwn(c.entries,file)?c.sourceSha:p.sourceSha,file)}
}
test('Calendar historical-read correction retains the approved operation scope, six UI sources and all prior receipts',()=>{
 const f=historicalCompleteCalendarFixture(),oldProducer='ce6c5d0f51cd670d81a17c416924a5f56a211cde',oldConsumer='4f560653f32f6cdaea08398f6356265e4e5fde34'
 const changed=(review,old)=>Object.keys(review.entries).filter(p=>!f.historical(old,p).equals(f.historical(review.sourceSha,p))).sort()
 assert.deepEqual(changed(f.p,oldProducer),[
  'apps/architecture-lab/ecr-complete-functional-source.mjs',
  'apps/economic-calendar-runtime/complete-functional-source-integration.json',
  'apps/economic-calendar-runtime/migrations/005-expanded-results.sql',
  'apps/economic-calendar-runtime/operations/complete-functional-owner-plan.json',
  'apps/economic-calendar-runtime/src/result-links.mjs',
  'apps/economic-calendar-runtime/test/expanded-results.test.mjs',
  'apps/identity-runtime/test/calendar-authority-postgres.test.mjs'
 ])
 assert.deepEqual(changed(f.c,oldConsumer),[f.cfg.consumerRecord])
 const p='apps/economic-calendar-runtime/operations/complete-functional-owner-plan.json',migration='apps/economic-calendar-runtime/migrations/005-expanded-results.sql',old=f.historical(oldProducer,p),current=f.historical(f.p.sourceSha,p),a=JSON.parse(old),b=JSON.parse(current)
 const digest=createHash('sha256').update(f.historical(f.p.sourceSha,migration)).digest('hex')
 assert.equal(b.sourceDigests[migration],digest)
 assert.equal(old.toString().replace(a.sourceDigests[migration],digest),current.toString())
 for(const record of [f.cfg.producerRecord,f.cfg.consumerRecord]){
  const previous=JSON.parse(f.historical(record===f.cfg.producerRecord?oldProducer:oldConsumer,record)),now=JSON.parse(f.current(true)(record))
  assert.deepEqual(now.preservedReceipts,previous.preservedReceipts)
 }
})

function piLiveAcceptanceFixture(){
 const r=PRIVATE_RECURRING_LIVE_ACCEPTANCE_REVIEW,files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status}))
 return{r,files,p:{...pr(),number:r.prNumber,changed_files:files.length,base:{...pr().base,sha:r.baseSha},head:{...pr().head,sha:r.sourceSha,ref:r.branch}}}
}
test('PI live corrections admit only the twelve exact routed source versions and preserve earlier reviews',()=>{
 const {r,files,p}=piLiveAcceptanceFixture();assert.equal(files.length,12)
 assert.equal(createHash('sha256').update(JSON.stringify(r.entries)).digest('hex'),'ae3c35fc25bab49c31491330c8c7152057c2a559e68a57e58d8a7bb194149373')
 assertArchitectureFiles(p,files);assert.equal(selectCandidate(context(),p,r.sourceSha,{files}),r.sourceSha)
 for(const f of files){assertPrivateRecurringReviewEntry(f,'100644 blob '+f.sha+'\t'+f.filename+'\0');for(const mode of ['100755','120000','160000'])rejection(()=>assertPrivateRecurringReviewEntry(f,mode+' blob '+f.sha+'\t'+f.filename+'\0'))}
 for(const edit of [f=>f.pop(),f=>f.push(f[0]),f=>f[0].sha='f'.repeat(40),f=>f[0].status='removed',f=>f[0].previous_filename='elsewhere',f=>f[0].filename='apps/sg-runtime/app/api/unreviewed.ts']){
  const bad=structuredClone(files);edit(bad);rejection(()=>selectCandidate(context(),{...p,changed_files:bad.length},r.sourceSha,{files:bad}))
 }
 for(const edit of [q=>q.number=1014,q=>q.head.ref='architecture/another',q=>q.head.repo.full_name='attacker/fork',q=>q.user.login='attacker',q=>q.base.ref='staging',q=>q.head.sha=sha]){const bad=structuredClone(p);edit(bad);rejection(()=>selectCandidate(context(),bad,r.sourceSha,{files}))}
 assert.equal(createHash('sha256').update(JSON.stringify(PRIVATE_RECURRING_CONSUMER_TEST_REVIEW.entries)).digest('hex'),'4dc65bcc37bcc7a5fe06fb1d77bc4ca23dd7db2db67ea6847045fdf7a09f103f')
})
test('trusted live correction projection validates all current bytes and immutable history as data',()=>{
 const r=PRIVATE_RECURRING_LIVE_ACCEPTANCE_REVIEW,cache=new Map(),current=p=>{if(!cache.has(p))cache.set(p,execFileSync('git',['show',r.sourceSha+':'+p],{cwd:authorityRoot}));return cache.get(p)}
 const bytes=current(PI_LIVE_ACCEPTANCE_PROVENANCE_PATH),a=JSON.parse(bytes),options={sha256ForPath:p=>a.sourceDigests[p]??a.preservedReceipts[p],blobForPath:p=>r.entries[p]?.sha,historicalDigestForPath:(sha,p)=>{assert.equal(sha,a.baseCandidateSha);return a.preservedReceipts[p]}}
 assert.equal(Object.keys(assertPiLiveAcceptanceRecord(bytes,options).sourceDigests).length,11)
 for(const p of Object.keys(a.sourceDigests))for(const field of ['sha256ForPath','blobForPath'])rejection(()=>assertPiLiveAcceptanceRecord(bytes,{...options,[field]:q=>q===p?'0'.repeat(field==='blobForPath'?40:64):options[field](q)}))
 for(const p of Object.keys(a.preservedReceipts))for(const field of ['sha256ForPath','historicalDigestForPath'])rejection(()=>assertPiLiveAcceptanceRecord(bytes,{...options,[field]:field==='sha256ForPath'?q=>q===p?'0'.repeat(64):options[field](q):(sha,q)=>q===p?'0'.repeat(64):options[field](sha,q)}))
 rejection(()=>assertPiLiveAcceptanceRecord(Buffer.concat([bytes,Buffer.from(' ')]),options))
 const historical=(sha,p)=>execFileSync('git',['show',sha+':'+p],{cwd:authorityRoot}),previous=assertPiLiveAcceptanceProjection(bytes,{current,historical})
 assert.deepEqual(previous('apps/sg-runtime/components/procurement-insights/workspace.tsx'),historical(a.baseCandidateSha,'apps/sg-runtime/components/procurement-insights/workspace.tsx'))
 assert.throws(()=>previous(PI_LIVE_ACCEPTANCE_PROVENANCE_PATH),{code:'ENOENT'})
 assert.deepEqual(previous('apps/sg-runtime/operation-integration.json'),current('apps/sg-runtime/operation-integration.json'))
})

test('Calendar and PI peer policies authenticate each real complete source graph and reject an unadmitted mixed graph',()=>{
 for(const source of [ECR_COMPLETE_FUNCTIONAL_REVIEW.sourceSha,PRIVATE_RECURRING_LIVE_ACCEPTANCE_REVIEW.sourceSha]){
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'calendar-pi-peer-policy-'))
  try{
   execFileSync('git',['clone','--quiet','--shared','--no-checkout',authorityRoot,root],{stdio:['ignore','pipe','pipe']})
   execFileSync('git',['checkout','--quiet','--detach',source],{cwd:root,stdio:['ignore','pipe','pipe']})
   assert(assertPrivateRecurringProvenance(root),'complete actual source graph '+source)
   if(source===ECR_COMPLETE_FUNCTIONAL_REVIEW.sourceSha){
    // The two producer closures overlap. A future mixed source needs its own
    // exact owner adoption; accepted policy coexistence cannot admit it.
    for(const p of Object.keys(PRIVATE_RECURRING_LIVE_ACCEPTANCE_REVIEW.entries)){
     const b=execFileSync('git',['cat-file','blob',PRIVATE_RECURRING_LIVE_ACCEPTANCE_REVIEW.sourceSha+':'+p],{cwd:authorityRoot,stdio:['ignore','pipe','pipe']})
     fs.mkdirSync(path.dirname(path.join(root,p)),{recursive:true});fs.writeFileSync(path.join(root,p),b)
    }
    assert.throws(()=>assertPrivateRecurringProvenance(root),/ECR_COMPLETE_FUNCTIONAL_BYTES_REJECTED/)
   }
  }finally{fs.rmSync(root,{recursive:true,force:true})}
 }
})


test('PI fixture continuation changes only its routing test and current receipt while preserving original source12',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.PRIVATE_RECURRING_LIVE_FIXTURE_REVIEW,old=c.PRIVATE_RECURRING_LIVE_ACCEPTANCE_REVIEW;
 assert.equal(createHash('sha256').update(JSON.stringify(old.entries)).digest('hex'),'ae3c35fc25bab49c31491330c8c7152057c2a559e68a57e58d8a7bb194149373');
 assert.deepEqual(Object.keys(r.entries),Object.keys(old.entries));assert.equal(Object.keys(r.entries).length,12);
 const delta=Object.keys(r.entries).filter(p=>JSON.stringify(r.entries[p])!==JSON.stringify(old.entries[p])).sort();
 assert.deepEqual(delta,['apps/platform-source-hub/test/ci-routing.test.mjs','apps/sg-runtime/procurement-insights-live-acceptance.json']);
 const files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status}));
 const p={...pr(),number:r.prNumber,changed_files:files.length,base:{...pr().base,sha:r.baseSha},head:{...pr().head,sha:r.sourceSha,ref:r.branch}};
 assertArchitectureFiles(p,files);assert.equal(selectCandidate(context(),p,r.sourceSha,{files}),r.sourceSha);
 for(const f of files){assertPrivateRecurringReviewEntry(f,'100644 blob '+f.sha+'\t'+f.filename+'\0');for(const mode of ['100755','120000','160000'])rejection(()=>assertPrivateRecurringReviewEntry(f,mode+' blob '+f.sha+'\t'+f.filename+'\0'))}
 for(const edit of [f=>f.pop(),f=>f.push(f[0]),f=>f[0].sha='f'.repeat(40),f=>f[0].status='removed',f=>f[0].previous_filename='elsewhere',f=>f[0].filename='apps/sg-runtime/app/api/unreviewed.ts']){
  const bad=structuredClone(files);edit(bad);rejection(()=>selectCandidate(context(),{...p,changed_files:bad.length},r.sourceSha,{files:bad}));
 }
 for(const changed of delta){const mixed=structuredClone(files);mixed.find(f=>f.filename===changed).sha=old.entries[changed].sha;rejection(()=>selectCandidate(context(),p,r.sourceSha,{files:mixed}));}
 for(const edit of [q=>q.number=1014,q=>q.head.ref='architecture/another',q=>q.head.repo.full_name='attacker/fork',q=>q.user.login='attacker',q=>q.base.ref='staging',q=>q.head.sha=sha]){const bad=structuredClone(p);edit(bad);rejection(()=>selectCandidate(context(),bad,r.sourceSha,{files}));}
});
test('PI fixture projection authenticates both complete reviews and refuses mixed source and receipt bytes',async()=>{
 const c=await import('./controlled-package-ci.mjs');
 for(const r of [c.PRIVATE_RECURRING_LIVE_ACCEPTANCE_REVIEW,c.PRIVATE_RECURRING_LIVE_FIXTURE_REVIEW]){
  const cache=new Map(),current=p=>{if(!cache.has(p))cache.set(p,execFileSync('git',['show',r.sourceSha+':'+p],{cwd:authorityRoot}));return cache.get(p)};
  const bytes=current(PI_LIVE_ACCEPTANCE_PROVENANCE_PATH),a=JSON.parse(bytes),options={sha256ForPath:p=>a.sourceDigests[p]??a.preservedReceipts[p],blobForPath:p=>r.entries[p]?.sha,historicalDigestForPath:(sha,p)=>{assert.equal(sha,a.baseCandidateSha);return a.preservedReceipts[p]}};
  assert.equal(Object.keys(assertPiLiveAcceptanceRecord(bytes,options).sourceDigests).length,11);
  for(const p of Object.keys(a.sourceDigests))for(const field of ['sha256ForPath','blobForPath'])rejection(()=>assertPiLiveAcceptanceRecord(bytes,{...options,[field]:q=>q===p?'0'.repeat(field==='blobForPath'?40:64):options[field](q)}));
  for(const p of Object.keys(a.preservedReceipts))for(const field of ['sha256ForPath','historicalDigestForPath'])rejection(()=>assertPiLiveAcceptanceRecord(bytes,{...options,[field]:field==='sha256ForPath'?q=>q===p?'0'.repeat(64):options[field](q):(sha,q)=>q===p?'0'.repeat(64):options[field](sha,q)}));
  rejection(()=>assertPiLiveAcceptanceRecord(Buffer.concat([bytes,Buffer.from(' ')]),options));
  const historical=(sha,p)=>execFileSync('git',['show',sha+':'+p],{cwd:authorityRoot}),previous=assertPiLiveAcceptanceProjection(bytes,{current,historical});
  for(const p of ['apps/insights-runtime/src/host.mjs','apps/sg-runtime/components/procurement-insights/workspace.tsx'])assert.deepEqual(previous(p),historical(a.baseCandidateSha,p));
  assert.throws(()=>previous(PI_LIVE_ACCEPTANCE_PROVENANCE_PATH),{code:'ENOENT'});
 }
 assert(c.assertPrivateRecurringProvenance(legacyRecurringFixture.root));
});


test('PI SRM continuation pins exactly thirteen current files without rewriting either twelve-file review',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.PRIVATE_RECURRING_LIVE_SRM_REVIEW,old=c.PRIVATE_RECURRING_LIVE_FIXTURE_REVIEW;
 assert.equal(createHash('sha256').update(JSON.stringify(old.entries)).digest('hex'),'a18b05983e4b7927ac756c36f738b5556ad67746a2cae99ddf94755174851e96');
 assert.equal(Object.keys(r.entries).length,13);assert.equal(createHash('sha256').update(JSON.stringify(r.entries)).digest('hex'),'c7da3065f39556ea2c523906cadfd86c2855938509b7efdfb7e5ed501bfadc70');
 assert.deepEqual(Object.keys(r.entries).filter(p=>JSON.stringify(r.entries[p])!==JSON.stringify(old.entries[p])).sort(),['apps/platform-source-hub/test/ci-routing.test.mjs','apps/sg-runtime/procurement-insights-live-acceptance.json','apps/sg-runtime/tests/procurement-insights-live-acceptance-source.mjs','apps/sg-runtime/tests/procurement-insights-live-acceptance-source.test.mjs','apps/srm/scripts/supplier-location-admission.integration.test.mjs']);
 const files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status}));
 const p={...pr(),number:r.prNumber,changed_files:files.length,base:{...pr().base,sha:r.baseSha},head:{...pr().head,sha:r.sourceSha,ref:r.branch}};
 assertArchitectureFiles(p,files);assert.equal(selectCandidate(context(),p,r.sourceSha,{files}),r.sourceSha);
 for(const f of files){assertPrivateRecurringReviewEntry(f,'100644 blob '+f.sha+'\t'+f.filename+'\0');for(const mode of ['100755','120000','160000'])rejection(()=>assertPrivateRecurringReviewEntry(f,mode+' blob '+f.sha+'\t'+f.filename+'\0'));}
 for(const edit of [f=>f.pop(),f=>f.push(f[0]),f=>f[0].sha='f'.repeat(40),f=>f[0].status='removed',f=>f[0].previous_filename='elsewhere',f=>f[0].filename='apps/sg-runtime/app/api/unreviewed.ts']){const bad=structuredClone(files);edit(bad);rejection(()=>selectCandidate(context(),{...p,changed_files:bad.length},r.sourceSha,{files:bad}));}
 for(const changed of Object.keys(old.entries).filter(p=>r.entries[p].sha!==old.entries[p].sha)){const mixed=structuredClone(files);mixed.find(f=>f.filename===changed).sha=old.entries[changed].sha;rejection(()=>selectCandidate(context(),p,r.sourceSha,{files:mixed}));}
 for(const edit of [q=>q.number=1014,q=>q.head.ref='architecture/another',q=>q.head.repo.full_name='attacker/fork',q=>q.user.login='attacker',q=>q.base.ref='staging',q=>q.head.sha=sha]){const bad=structuredClone(p);edit(bad);rejection(()=>selectCandidate(context(),bad,r.sourceSha,{files}));}
});
test('PI SRM projection authenticates every current source and restores the exact unchanged historical P1 test',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.PRIVATE_RECURRING_LIVE_SRM_REVIEW,cache=new Map();
 const current=p=>{if(!cache.has(p))cache.set(p,execFileSync('git',['show',r.sourceSha+':'+p],{cwd:authorityRoot}));return cache.get(p)},historical=(sha,p)=>execFileSync('git',['show',sha+':'+p],{cwd:authorityRoot});
 const bytes=current(PI_LIVE_ACCEPTANCE_PROVENANCE_PATH),a=JSON.parse(bytes),options={sha256ForPath:p=>a.sourceDigests[p]??a.preservedReceipts[p],blobForPath:p=>r.entries[p]?.sha,historicalDigestForPath:(sha,p)=>{assert.equal(sha,a.baseCandidateSha);return a.preservedReceipts[p]}};
 assert.equal(Object.keys(assertPiLiveAcceptanceRecord(bytes,options).sourceDigests).length,12);
 for(const p of Object.keys(a.sourceDigests))for(const field of ['sha256ForPath','blobForPath'])rejection(()=>assertPiLiveAcceptanceRecord(bytes,{...options,[field]:q=>q===p?'0'.repeat(field==='blobForPath'?40:64):options[field](q)}));
 for(const p of Object.keys(a.preservedReceipts))for(const field of ['sha256ForPath','historicalDigestForPath'])rejection(()=>assertPiLiveAcceptanceRecord(bytes,{...options,[field]:field==='sha256ForPath'?q=>q===p?'0'.repeat(64):options[field](q):(sha,q)=>q===p?'0'.repeat(64):options[field](sha,q)}));
 rejection(()=>assertPiLiveAcceptanceRecord(Buffer.concat([bytes,Buffer.from(' ')]),options));
 const previous=assertPiLiveAcceptanceProjection(bytes,{current,historical}),target='apps/srm/scripts/supplier-location-admission.integration.test.mjs';
 assert.deepEqual(previous(target),historical(a.baseCandidateSha,target));assert.notDeepEqual(previous(target),current(target));
 assert.throws(()=>previous(PI_LIVE_ACCEPTANCE_PROVENANCE_PATH),{code:'ENOENT'});
});

test('registration lifecycle admits exactly the joint Stage I source and preserves every owner boundary',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.REGISTRATION_LIFECYCLE_REVIEW;
 assert.equal(Object.keys(r.entries).length,196);
 assert.equal(createHash('sha256').update(JSON.stringify(r.entries)).digest('hex'),'74ad68f2f29b9d627d16380de26e352b0b326b9dd6575545a73cd0c43e231b41');
 assert.deepEqual(Object.values(r.entries).reduce((a,e)=>(a[e.projectKey]=(a[e.projectKey]??0)+1,a),{}),{ARCHITECTURE:96,SG2:56,SRM:44});
 const files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status}));
 const p={...pr(),number:r.prNumber,changed_files:files.length,base:{...pr().base,sha:r.baseSha},head:{...pr().head,sha:r.sourceSha,ref:r.branch}};
 assertArchitectureFiles(p,files);assert.equal(selectCandidate(context(),p,r.sourceSha,{files}),r.sourceSha);
 for(const f of files){
  c.assertRegistrationLifecycleReviewEntry(f,'100644 blob '+f.sha+'\t'+f.filename+'\0');
  for(const mode of ['100755','120000','160000'])rejection(()=>c.assertRegistrationLifecycleReviewEntry(f,mode+' blob '+f.sha+'\t'+f.filename+'\0'));
 }
 for(const edit of [f=>f.pop(),f=>f.push(f[0]),f=>f[0].sha='f'.repeat(40),f=>f[0].status='removed',f=>f[0].previous_filename='elsewhere',f=>f[0].filename='apps/sg-runtime/app/api/unreviewed.ts']){
  const bad=structuredClone(files);edit(bad);rejection(()=>selectCandidate(context(),{...p,changed_files:bad.length},r.sourceSha,{files:bad}));
 }
 for(const edit of [p=>p.number=1076,p=>p.head.ref='architecture/another',p=>p.head.repo.full_name='attacker/fork',p=>p.user.login='attacker',p=>p.base.ref='staging',p=>p.head.sha=sha]){
  const bad=structuredClone(p);edit(bad);rejection(()=>selectCandidate(context(),bad,r.sourceSha,{files}));
 }
});
test('trusted registration lifecycle decoder authenticates all current bytes before either historical projection',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.REGISTRATION_LIFECYCLE_REVIEW,cfg=c.REGISTRATION_LIFECYCLE_PROVENANCE,cache=new Map();
 const current=p=>{if(!cache.has(p))cache.set(p,execFileSync('git',['show',r.sourceSha+':'+p],{cwd:authorityRoot,stdio:['ignore','pipe','pipe']}));return cache.get(p)};
 const a=c.registrationLifecycleCanonicalRead(authorityRoot,current);
 assert.equal(a.record.platformVersion,'1.37.0');assert.equal(Object.keys(a.currentSourceDigests).length,335);
 for(const p of Object.keys(a.currentSourceDigests))rejection(()=>c.registrationLifecycleCanonicalRead(authorityRoot,q=>q===p?Buffer.concat([current(q),Buffer.from(' ')]):current(q)));
 for(const p of [cfg.recordPath,cfg.guardPath])rejection(()=>c.registrationLifecycleCanonicalRead(authorityRoot,q=>q===p?Buffer.concat([current(q),Buffer.from(' ')]):current(q)));
 for(const {path:p} of Object.values(cfg.receipts))rejection(()=>c.registrationLifecycleCanonicalRead(authorityRoot,q=>q===p?Buffer.from(JSON.stringify({...JSON.parse(current(q)),platformVersion:'1.38.0'})):current(q)));
 for(const [reader,sha] of [[a.previousBytes,cfg.previousSourceSha],[a.acceptedMainBytes,cfg.acceptedMainSha]]){
  assert.deepEqual(reader('packages/platform-contracts/package.json'),execFileSync('git',['show',sha+':packages/platform-contracts/package.json'],{cwd:authorityRoot}));
  assert.throws(()=>reader(cfg.recordPath),{code:'ENOENT'});rejection(()=>reader('../outside'));
 }
 assert.equal(c.registrationLifecycleCanonicalRead(authorityRoot,p=>{if(p===cfg.recordPath)throw Object.assign(Error('absent'),{code:'ENOENT'});return current(p)}),null);
 rejection(()=>c.registrationLifecycleCanonicalRead(authorityRoot,()=>{throw Object.assign(Error('unreadable'),{status:128,stderr:Buffer.from('fatal: invalid object')})}));
});
test('registration lifecycle peers remain exact and cannot alter private package pins',async()=>{
 const c=await import('./controlled-package-ci.mjs');
 for(const [key,spec] of Object.entries(c.REGISTRATION_LIFECYCLE_PEERS)){
  const [ownerVersion,section,name]=key.split(':'),at=ownerVersion.lastIndexOf('@'),owner=ownerVersion.slice(0,at),version=ownerVersion.slice(at+1);
  const candidate=lock();candidate.packages['node_modules/'+owner]={version,resolved:LOCAL_PACKAGES[owner],[section]:{[name]:spec}};
  if(Object.hasOwn(LOCAL_PACKAGES,owner))c.assertPackagePolicy(candidate,lock(),configuration,{reviewedLifecycle:true});
  const manifest={name:owner,version,[section]:{[name]:spec}};
  c.assertManifestPolicy(manifest,manifest,{reviewedLifecycle:true});
  const bad=structuredClone(manifest);bad[section][name]=spec+' || 99.0.0';rejection(()=>c.assertManifestPolicy(bad,manifest,{reviewedLifecycle:true}));
 }
 const changed=lock();changed.packages['node_modules/@profitia/cic-core'].integrity='sha512-forged';
 rejection(()=>c.assertPackagePolicy(changed,lock(),configuration,{reviewedLifecycle:true}));
});

test('registration lifecycle controlled proof binds the current SDK digest and exact SG2 receipt',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.REGISTRATION_LIFECYCLE_REVIEW,cfg=c.REGISTRATION_LIFECYCLE_PROVENANCE;
 const read=p=>execFileSync('git',['show',r.sourceSha+':'+p],{cwd:authorityRoot,stdio:['ignore','pipe','pipe']});
 const bytes=read(cfg.recordPath),receiptBytes=read('apps/sg-runtime/operation-integration.json'),receipt=JSON.parse(receiptBytes),a=JSON.parse(bytes);
 const contract=c.registrationLifecycleProofContract(receipt,bytes,receiptBytes);
 assert.equal(contract.sourceDigest,a.sdkDigests.operationSourceDigest);assert.equal(contract.implementation,'1.0.0-candidate.16');
 assert.notEqual(contract.sourceDigest,c.adoptedOperationContract(receipt).sourceDigest);
 rejection(()=>c.registrationLifecycleProofContract(receipt,Buffer.concat([bytes,Buffer.from(' ')]),receiptBytes));
 rejection(()=>c.registrationLifecycleProofContract(receipt,bytes,Buffer.concat([receiptBytes,Buffer.from(' ')])));
 assert.equal(c.registrationLifecycleProofContract(receipt,null,receiptBytes),null);
});
// These historical positive fixtures compare against their accepted
// pre-Calendar authority snapshot, never the later 1.8.0 source graph.
// The physical current graph must first satisfy the full trusted verifier.
function calendarPolicyFixtureAuthority(c){
 if(currentSdkProofContext(authorityRoot)){const root=legacyMapsRoot();assert.equal(JSON.parse(fs.readFileSync(path.join(root,'packages/platform-contracts/package.json'))).version,'1.37.0');return{root,close(){}}}
 if(!fs.existsSync(path.join(authorityRoot,c.ECR_COMPLETE_FUNCTIONAL_PROVENANCE.producerRecord)))return{root:authorityRoot,close(){}};
 assert(c.assertCompleteFunctionalProvenance(authorityRoot));
 const directory=fs.mkdtempSync(path.join(os.tmpdir(),'calendar-policy-authority-')),root=path.join(directory,'source');
 try{
  execFileSync('git',['worktree','add','--detach',root,c.ECR_COMPLETE_FUNCTIONAL_CI_REPAIR.baseSha],{cwd:authorityRoot,stdio:'pipe'});
  return{root,close(){execFileSync('git',['worktree','remove','--force',root],{cwd:authorityRoot,stdio:'pipe'});fs.rmSync(directory,{recursive:true,force:true})}};
 }catch(e){fs.rmSync(directory,{recursive:true,force:true});throw e}
}
test('registration lifecycle real checkout satisfies source, dependency and predecessor controls together',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.REGISTRATION_LIFECYCLE_REVIEW,dir=fs.mkdtempSync(path.join(os.tmpdir(),'registration-ci-checkout-')),root=path.join(dir,'source');
 const dependencyAuthority=calendarPolicyFixtureAuthority(c);
 try{
  execFileSync('git',['worktree','add','--detach',root,r.sourceSha],{cwd:authorityRoot,stdio:'pipe'});
  const files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status}));
  c.assertArchitectureCheckout(root,r.sourceSha,{kind:'ARCHITECTURE',baseSha:r.baseSha,files},authorityRoot);
  assert.equal(c.assertRegistrationSdkProvenance(root).lifecycle.platformVersion,'1.37.0');
  assert(c.assertPrivateRecurringProvenance(root));
  const lock=JSON.parse(fs.readFileSync(path.join(root,'apps/sg-runtime/package-lock.json')));
  c.assertPackagePolicy(lock,JSON.parse(fs.readFileSync(path.join(dependencyAuthority.root,'apps/sg-runtime/package-lock.json'))),configuration,{reviewedPrivateRecurring:true,reviewedLifecycle:true});
  c.assertLocalPackageSources(root,lock,dependencyAuthority.root,{reviewedPrivateRecurring:true});
 }finally{dependencyAuthority.close();execFileSync('git',['worktree','remove','--force',root],{cwd:authorityRoot,stdio:'pipe'});fs.rmSync(dir,{recursive:true,force:true})}
});

// Proposed bounded notification continuation: old assertions above remain intact.
import {APPSHELL_NOTIFICATION_REVIEW,assistantNotificationsTrustedPredecessor,readNotificationPhysicalSource} from './controlled-package-ci.mjs'
function notificationGitFixture(sha){
 const authority=fileURLToPath(new URL('../../',import.meta.url)),dir=fs.mkdtempSync(path.join(os.tmpdir(),'notification-admission-git-'))
 // Only immutable repository bytes are read. Candidate helpers are never imported.
 if(spawnSync('git',['cat-file','-e',sha+'^{commit}'],{cwd:authority,stdio:'ignore'}).status!==0)execFileSync('git',['fetch','--no-tags','origin',sha],{cwd:authority,stdio:['ignore','pipe','pipe']})
 execFileSync('git',['clone','--shared','--no-checkout',authority,dir],{stdio:['ignore','pipe','pipe']})
 execFileSync('git',['checkout','--quiet','--detach',sha],{cwd:dir,stdio:['ignore','pipe','pipe']})
 return {root:dir,close:()=>fs.rmSync(dir,{recursive:true,force:true})}
}
test('notification proposal authenticates seven current files and 26 old receipts before exact history',()=>{
 const fixture=notificationGitFixture(APPSHELL_NOTIFICATION_REVIEW.candidateSha),root=fixture.root,cfg=APPSHELL_NOTIFICATION_REVIEW,current=p=>fs.readFileSync(path.join(root,p)),historical=(sha,p)=>execFileSync('git',['show',sha+':'+p],{cwd:root,stdio:['ignore','pipe','pipe']})
 try{
 const view=assistantNotificationsTrustedPredecessor(current,historical);assert(view)
 for(const [p,e]of Object.entries(cfg.entries))if(e.status==='added')assert.throws(()=>view.previousBytes(p),{code:'ENOENT'});else assert.deepEqual(view.previousBytes(p),historical(cfg.baseSha,p))
 for(const p of [...Object.keys(cfg.entries),...Object.keys(cfg.preservedReceipts)]){
  assert.throws(()=>assistantNotificationsTrustedPredecessor(f=>f===p?Buffer.concat([current(f),Buffer.from('UNADMITTED')]):current(f),historical),p)
  const missing=f=>{if(f===p)throw Object.assign(Error('Missing'),{code:'ENOENT'});return current(f)}
  if(p===cfg.recordPath)assert.equal(assistantNotificationsTrustedPredecessor(missing,historical),null);else assert.throws(()=>assistantNotificationsTrustedPredecessor(missing,historical),p)
 }
 assert.throws(()=>assistantNotificationsTrustedPredecessor(current,()=>Buffer.from('WRONG_HISTORY')))
 for(const e of [Object.assign(Error('Denied'),{code:'EACCES'}),Error('Unexpected')])assert.throws(()=>assistantNotificationsTrustedPredecessor(()=>{throw e},historical),x=>x===e)
 assert.equal(assistantNotificationsTrustedPredecessor(()=>{throw Object.assign(Error('Absent'),{code:'ENOENT'})},historical),null)
 // Candidate code is treated only as bytes, never evaluated by trusted admission.
 assert(!!assertPrivateRecurringProvenance(root),'new graph composes with existing exact private-source admission')
 const recordFile=path.join(root,cfg.recordPath),saved=fs.readFileSync(recordFile)
 try{fs.unlinkSync(recordFile);assert.throws(()=>assertPrivateRecurringProvenance(root),'missing optional continuation cannot admit changed source')}finally{fs.writeFileSync(recordFile,saved)}
 const malicious=Buffer.from('throw new Error("CANDIDATE_CODE_MUST_NOT_RUN")')
 assert.throws(()=>assistantNotificationsTrustedPredecessor(p=>p.endsWith('assistant-notifications-integrity.mjs')?malicious:current(p),historical),/APPSHELL_NOTIFICATION_SOURCE_REJECTED/)
 }finally{fixture.close()}
})
test('notification policy bootstrap retains original admission when the UI continuation is genuinely absent',()=>{
 const fixture=notificationGitFixture(APPSHELL_NOTIFICATION_REVIEW.baseSha)
 try{assert(assertPrivateRecurringProvenance(fixture.root))}finally{fixture.close()}
})
test('notification proposal retains raw regular-file, mode, size, realpath and symlink fences',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'notification-source-fences-')),p=Object.keys(APPSHELL_NOTIFICATION_REVIEW.entries)[0],f=path.join(dir,p)
 try{
  fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,'SYNTHETIC_ONLY');assert.equal(String(readNotificationPhysicalSource(dir,p)),'SYNTHETIC_ONLY')
  fs.chmodSync(f,0o755);assert.throws(()=>readNotificationPhysicalSource(dir,p),/MODE_REJECTED/);fs.chmodSync(f,0o644)
  fs.unlinkSync(f);fs.symlinkSync(path.join(dir,'target'),f);fs.writeFileSync(path.join(dir,'target'),'SYNTHETIC_ONLY');assert.throws(()=>readNotificationPhysicalSource(dir,p),/SOURCE_FILE_REJECTED/)
  assert.throws(()=>readNotificationPhysicalSource(dir,'../outside'),/SOURCE_FILE_REJECTED/)
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
})

test('trusted package preflight supports the actual accepted lock entries without resolved while preserving exact artifact identity',()=>{
  const lock=JSON.parse(fs.readFileSync(path.join(authorityRoot,'apps/sg-runtime/package-lock.json'),'utf8'))
  let withoutResolved=0
  for(const name of PRIVATE_PACKAGES){
    const pin=lock.packages['node_modules/'+name]
    if(pin.resolved===undefined)withoutResolved++
    assert.equal(trustedPackageProbeSpec(name,pin),name+'@'+pin.version)
    const metadata={tarball:pin.resolved??'https://npm.pkg.github.com/download/'+name+'/'+pin.version+'/fixture-artifact',integrity:pin.integrity}
    assertTrustedPackageRegistryMetadata(name,pin,metadata)
    assertTrustedPackageRegistryMetadata(name,pin,{tarball:metadata.tarball})
    for(const changed of [{...metadata,integrity:'sha512-changed'},{...metadata,tarball:metadata.tarball.replace('npm.pkg.github.com','other.example')},{...metadata,tarball:metadata.tarball.replace('/'+pin.version+'/','/99.99.99/')},{...metadata,tarball:metadata.tarball+'?redirect=other'},{...metadata,tarball:metadata.tarball.replace('https://','http://')}])assert.throws(()=>assertTrustedPackageRegistryMetadata(name,pin,changed))
    if(pin.resolved)assert.throws(()=>assertTrustedPackageRegistryMetadata(name,pin,{...metadata,tarball:metadata.tarball+'changed'}))
  }
  assert.equal(withoutResolved,2)
  assert.throws(()=>trustedPackageProbeSpec('@other/package',{version:'1.0.0',integrity:'sha512-x'}))
  assert.throws(()=>trustedPackageProbeSpec(PRIVATE_PACKAGES[0],{version:'latest',integrity:'sha512-x'}))
})
test('trusted read-only package probe measures SHA-512 bytes and rejects substitutions and unsafe archive paths',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'trusted-probe-')),bytes=Buffer.from('isolated immutable artifact fixture'),name=PRIVATE_PACKAGES[0]
  const pin={version:'1.0.0',integrity:'sha512-'+createHash('sha512').update(bytes).digest('base64')},report={name,version:'1.0.0',filename:'fixture.tgz'}
  try{
    fs.writeFileSync(path.join(dir,report.filename),bytes)
    assertTrustedPackedArtifact(dir,report,name,pin)
    for(const changed of [{...report,name:PRIVATE_PACKAGES[1]},{...report,version:'1.0.1'},{...report,filename:'../fixture.tgz'},{...report,integrity:'sha512-changed'}])assert.throws(()=>assertTrustedPackedArtifact(dir,changed,name,pin))
    fs.appendFileSync(path.join(dir,report.filename),'changed')
    assert.throws(()=>assertTrustedPackedArtifact(dir,report,name,pin))
  }finally{fs.rmSync(dir,{recursive:true,force:true})}
})

function controlledBuildIsolationFixture(){
 const directory=fs.mkdtempSync(path.join(os.tmpdir(),'controlled-build-isolation-')),source=path.join(directory,'source'),temp=path.join(directory,'runner-temp')
 fs.mkdirSync(source);fs.mkdirSync(temp)
 const git=(root,args)=>isolationGitExec('git',args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim()
 git(source,['init','-q']);fs.writeFileSync(path.join(source,'.gitignore'),'node_modules/\n.build/\n');fs.writeFileSync(path.join(source,'input.txt'),'immutable source\n')
 git(source,['add','.']);git(source,['-c','user.name=Isolation Fixture','-c','user.email=ci@fixture.invalid','-c','commit.gpgsign=false','commit','-qm','source input'])
 return {directory,source,temp,git,sha:git(source,['rev-parse','HEAD'])}
}
test('isolated execution checkout preserves clean source while real build outputs mutate its independent working files',()=>{
 const f=controlledBuildIsolationFixture()
 try{
  const state=createExecutionCheckout(f.source,f.sha,f.sha,f.temp),root=state.executionRoot
  assert.equal(assertExecutionCheckout(root,f.source,state,f.temp),root)
  assert.equal(f.git(root,['remote','get-url','origin']),'https://github.com/profitia/SG-dev')
  fs.writeFileSync(path.join(root,'input.txt'),'generated working file\n');fs.writeFileSync(path.join(root,'new-build-artifact.js'),'export default 1\n')
  assert.equal(fs.readFileSync(path.join(f.source,'input.txt'),'utf8'),'immutable source\n')
  assertPristineSourceInput(f.source,f.sha)
  assert.throws(()=>assertPristineSourceInput(root,f.sha),/SOURCE_CHECKOUT_DIRTY/)
  assertExecutionCheckout(root,f.source,state,f.temp)
 }finally{fs.rmSync(f.directory,{recursive:true,force:true})}
})
test('isolated execution never excuses changed or extra files in the preserved source input',()=>{
 const f=controlledBuildIsolationFixture()
 try{
  createExecutionCheckout(f.source,f.sha,f.sha,f.temp)
  fs.appendFileSync(path.join(f.source,'input.txt'),'unapproved change\n')
  assert.throws(()=>assertPristineSourceInput(f.source,f.sha),/SOURCE_CHECKOUT_DIRTY/)
  fs.writeFileSync(path.join(f.source,'input.txt'),'immutable source\n');fs.writeFileSync(path.join(f.source,'unapproved.js'),'export default 2\n')
  assert.throws(()=>assertPristineSourceInput(f.source,f.sha),/SOURCE_CHECKOUT_DIRTY/)
 }finally{fs.rmSync(f.directory,{recursive:true,force:true})}
})
test('isolated execution rejects wrong source, nested workspace, symlink, substituted directory and changed execution HEAD',()=>{
 const f=controlledBuildIsolationFixture()
 try{
  assert.throws(()=>createExecutionCheckout(f.source,'f'.repeat(40),f.sha,f.temp),/CANDIDATE_CHECKOUT_MISMATCH/)
  assert.throws(()=>createExecutionCheckout(f.source,f.sha,f.sha,f.source),/EXECUTION_CHECKOUT_REJECTED/)
  const state=createExecutionCheckout(f.source,f.sha,f.sha,f.temp)
  assert.throws(()=>assertExecutionCheckout(f.source,f.source,{...state,executionRoot:f.source},f.temp),/EXECUTION_CHECKOUT_REJECTED/)
  const link=path.join(f.directory,'execution-link');fs.symlinkSync(state.executionRoot,link,'dir')
  assert.throws(()=>assertExecutionCheckout(link,f.source,state,f.temp),/EXECUTION_CHECKOUT_REJECTED/)
  assert.throws(()=>assertExecutionCheckout(state.executionRoot,f.source,{...state,executionRoot:link},f.temp),/EXECUTION_CHECKOUT_REJECTED/)
  fs.writeFileSync(path.join(state.executionRoot,'input.txt'),'different commit\n');f.git(state.executionRoot,['add','input.txt'])
  f.git(state.executionRoot,['-c','user.name=Isolation Fixture','-c','user.email=ci@fixture.invalid','-c','commit.gpgsign=false','commit','-qm','unapproved execution commit'])
  assert.throws(()=>assertExecutionCheckout(state.executionRoot,f.source,state,f.temp),/EXECUTION_CHECKOUT_REJECTED/)
  assertPristineSourceInput(f.source,f.sha)
 }finally{fs.rmSync(f.directory,{recursive:true,force:true})}
})
test('controlled workflow installs and executes only the isolated checkout and proves preserved source after credentials ended',()=>{
 const workflow=fs.readFileSync(path.join(authorityRoot,'.github/workflows/platform-contracts-ci.yml'),'utf8').split('  controlled-sg2:')[1].split('  environment-policy-probe:')[0]
 const install=workflow.split('- name: Read-only credential phase; clean install with lifecycle scripts disabled')[1].split('- name:')[0]
 const execute=workflow.split('- name: Run lifecycle, real API tests, typecheck and build after credential phase ended')[1].split('- name:')[0]
 const proof=workflow.split('- name: Record sanitized exact-source proof after successful execution')[1].split('- uses:')[0]
 const output='${{ steps.execution.outputs.execution_root }}'
 assert.ok(install.includes('EXECUTION_ROOT: '+output));assert.ok(install.includes('NPM_TOKEN: ${{ github.token }}'))
 assert.ok(execute.includes('working-directory: '+output+'/apps/sg-runtime'));assert.ok(execute.includes('CANDIDATE_ROOT: '+output))
 assert.equal(execute.includes('${{ github.token }}'),false);assert.ok(proof.includes('EXECUTION_ROOT: '+output))
 const prepared=workflow.indexOf(' prepare-execution'),installed=workflow.indexOf(' install\n'),checked=workflow.indexOf(' check-execution-input'),built=workflow.indexOf('npm run build'),proved=workflow.indexOf(' proof\n')
 assert.ok(prepared>0&&installed>prepared&&checked>installed&&built>checked&&proved>built)

})

test('Calendar transport continuation preserves all unrelated accepted source bytes, peer controls and operational scopes',()=>{
 const f=completeCalendarFixture(),previous='4e1c46554f8937807ca80b1449e8f637f652dc68',policy=f.historical('c5dc601c224c4902967ae6427672aeb82e94fb8f','scripts/governance/controlled-package-ci.mjs').toString(),old=JSON.parse(policy.match(/^export const ECR_COMPLETE_FUNCTIONAL_REVIEW=Object.freeze\((.*)\)$/m)[1])
 const changed=new Set(['apps/architecture-lab/ecr-complete-functional-source.mjs','apps/economic-calendar-runtime/complete-functional-source-integration.json','apps/economic-calendar-runtime/operations/complete-functional-owner-plan.json','apps/platform-source-hub/scripts/migrate.mjs','apps/platform-source-hub/src/repository.mjs','apps/platform-source-hub/test/ci-routing.test.mjs','packages/platform-contracts/test/recurring-consent-transport-source.mjs'])
 for(const p of Object.keys(old.entries))if(!changed.has(p))assert.deepEqual(f.historical(f.p.sourceSha,p),f.historical(previous,p),p)
 const added=Object.keys(f.p.entries).filter(p=>!Object.hasOwn(old.entries,p)).sort()
 assert.deepEqual(added,['apps/platform-source-hub/migrations/012-calendar-transport-continuity.sql','apps/platform-source-hub/operations/replace-ecr-calendar-transport.sql','apps/platform-source-hub/test/calendar-transport-continuity.test.mjs','apps/platform-source-hub/test/historical-recurring-routing.test.mjs'])
 const plan='apps/economic-calendar-runtime/operations/complete-functional-owner-plan.json',a=JSON.parse(f.historical(previous,plan)),b=JSON.parse(f.historical(f.p.sourceSha,plan))
 for(const k of ['store','storageRights','calendarStorageRights','curation','identity','synchronisation','releases','sg2ReleaseBindings','newInfrastructure','newPaidSubscription','newProviderCredentials','stagingProduction'])assert.deepEqual(b[k],a[k],k)
 assert.equal(b.previousOwnerApprovedPlanSha256,createHash('sha256').update(f.historical(previous,plan)).digest('hex'))
 for(const p of Object.keys(f.c.entries).filter(p=>p!==f.cfg.consumerRecord))assert.deepEqual(f.historical(f.c.sourceSha,p),f.historical('4f560653f32f6cdaea08398f6356265e4e5fde34',p),p)
 assert.equal(createHash('sha256').update(JSON.stringify(PRIVATE_RECURRING_LIVE_SRM_REVIEW.entries)).digest('hex'),'c7da3065f39556ea2c523906cadfd86c2855938509b7efdfb7e5ed501bfadc70')
})


test('Stage I reconciliation admits only the 201-file current owner source and keeps the original review immutable',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.REGISTRATION_LIFECYCLE_TEST_REVIEW;
 assert.equal(r.prNumber,1083);assert.equal(Object.keys(r.entries).length,201);
 assert.equal(createHash('sha256').update(JSON.stringify(r.entries)).digest('hex'),'821273141e4d5f18b44c135d559df7c385da0cd95f82b89f40f9d63049a8d1d2');
 assert.deepEqual(Object.values(r.entries).reduce((a,e)=>(a[e.projectKey]=(a[e.projectKey]??0)+1,a),{}),{ARCHITECTURE:100,SG2:57,SRM:44});
 assert.equal(createHash('sha256').update(JSON.stringify(c.REGISTRATION_LIFECYCLE_REVIEW.entries)).digest('hex'),'74ad68f2f29b9d627d16380de26e352b0b326b9dd6575545a73cd0c43e231b41');
 const files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status}));
 const p={...pr(),number:r.prNumber,changed_files:files.length,base:{...pr().base,sha:r.baseSha},head:{...pr().head,sha:r.sourceSha,ref:r.branch}};
 assertArchitectureFiles(p,files);assert.equal(selectCandidate(context(),p,r.sourceSha,{files}),r.sourceSha);
 for(const change of [{number:1075},{head:{...p.head,ref:'architecture/foreign'}},{head:{...p.head,sha:'f'.repeat(40)}}])rejection(()=>selectCandidate(context(),{...p,...change},r.sourceSha,{files}));
 for(const modified of [files.slice(1),[...files,{filename:'apps/srm/foreign.ts',sha:'a'.repeat(40),status:'added'}],files.map((f,i)=>i?f:{...f,sha:'f'.repeat(40)}),files.map((f,i)=>i?f:{...f,previous_filename:'old.ts'})])rejection(()=>selectCandidate(context(),{...p,changed_files:modified.length},r.sourceSha,{files:modified}));
 for(const f of files){c.assertRegistrationLifecycleReviewEntry(f,r.entries[f.filename].mode+' blob '+f.sha+'\t'+f.filename+'\0');rejection(()=>c.assertRegistrationLifecycleReviewEntry(f,'100755 blob '+f.sha+'\t'+f.filename+'\0'));}
});
test('trusted Stage I reconciliation authenticates all 345 physical inputs and all three current owner receipts as data',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.REGISTRATION_LIFECYCLE_TEST_REVIEW,cfg=c.REGISTRATION_LIFECYCLE_PROVENANCE,cache=new Map();
 const current=p=>{if(!cache.has(p))cache.set(p,execFileSync('git',['show',r.sourceSha+':'+p],{cwd:authorityRoot,stdio:['ignore','pipe','pipe']}));return cache.get(p)};
 const a=c.registrationLifecycleCanonicalRead(authorityRoot,current);
 assert.equal(a.record.platformVersion,'1.37.0');assert.equal(Object.keys(a.currentSourceDigests).length,345);assert.equal(a.record.ownerInputs.length,7);
 for(const p of Object.keys(c.REGISTRATION_LIFECYCLE_TEST_PROVENANCE.receiptDigests))rejection(()=>c.registrationLifecycleCanonicalRead(authorityRoot,q=>q===p?Buffer.concat([current(q),Buffer.from(' ')]):current(q)));
 for(const p of Object.keys(a.currentSourceDigests))rejection(()=>c.registrationLifecycleCanonicalRead(authorityRoot,q=>q===p?Buffer.concat([current(q),Buffer.from(' ')]):current(q)));
 for(const p of [cfg.recordPath,cfg.guardPath])rejection(()=>c.registrationLifecycleCanonicalRead(authorityRoot,q=>q===p?Buffer.concat([current(q),Buffer.from(' ')]):current(q)));
 for(const {path:p} of Object.values(cfg.receipts))for(const field of ['taskId','projectKey','sourceRecordSha256','scope','runtimeOptedIn'])rejection(()=>c.registrationLifecycleCanonicalRead(authorityRoot,q=>q===p?Buffer.from(JSON.stringify({...JSON.parse(current(q)),[field]:field==='runtimeOptedIn'?true:'foreign'})):current(q)));
 for(const p of a.sourceReconciliation.predecessorAbsentPaths)assert.throws(()=>a.previousBytes(p),{code:'ENOENT'});
 for(const p of Object.keys(a.sourceReconciliation.currentMainSourceDigests))assert.deepEqual(current(p),execFileSync('git',['show',a.sourceReconciliation.currentMainSha+':'+p],{cwd:authorityRoot}));
 const receiptBytes=current('apps/sg-runtime/operation-integration.json'),receipt=JSON.parse(receiptBytes);
 assert.equal(c.registrationLifecycleProofContract(receipt,current(cfg.recordPath),receiptBytes).sourceDigest,a.record.sdkDigests.operationSourceDigest);
});
test('Stage I reconciliation real checkout preserves exact source, package policy and legacy closure together',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.REGISTRATION_LIFECYCLE_TEST_REVIEW,dir=fs.mkdtempSync(path.join(os.tmpdir(),'registration-reconciled-ci-checkout-')),root=path.join(dir,'source');
 const dependencyAuthority=calendarPolicyFixtureAuthority(c);
 try{
  execFileSync('git',['worktree','add','--detach',root,r.sourceSha],{cwd:authorityRoot,stdio:'pipe'});
  const files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status}));
  c.assertArchitectureCheckout(root,r.sourceSha,{kind:'ARCHITECTURE',baseSha:r.baseSha,files},authorityRoot);
  assert.equal(c.assertRegistrationSdkProvenance(root).lifecycle.platformVersion,'1.37.0');
  const lock=JSON.parse(fs.readFileSync(path.join(root,'apps/sg-runtime/package-lock.json')));
  c.assertLocalPackageSources(root,lock,dependencyAuthority.root,{reviewedPrivateRecurring:true});
 }finally{dependencyAuthority.close();try{execFileSync('git',['worktree','remove','--force',root],{cwd:authorityRoot,stdio:'pipe'})}catch{}fs.rmSync(dir,{recursive:true,force:true});}
});

test('Stage I corrected-source continuation admits only the 201-file current owner source and keeps the original review immutable',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.REGISTRATION_LIFECYCLE_TEST_CORRECTED_REVIEW;
 assert.equal(r.prNumber,1083);assert.equal(Object.keys(r.entries).length,201);
 assert.equal(createHash('sha256').update(JSON.stringify(r.entries)).digest('hex'),'3717669e57b2c1d78548a4bc75b03fcb2c6456d05609a55dd605509ee3114e49');
 assert.deepEqual(Object.values(r.entries).reduce((a,e)=>(a[e.projectKey]=(a[e.projectKey]??0)+1,a),{}),{ARCHITECTURE:100,SG2:57,SRM:44});
 assert.equal(createHash('sha256').update(JSON.stringify(c.REGISTRATION_LIFECYCLE_REVIEW.entries)).digest('hex'),'74ad68f2f29b9d627d16380de26e352b0b326b9dd6575545a73cd0c43e231b41');
 const files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status}));
 const p={...pr(),number:r.prNumber,changed_files:files.length,base:{...pr().base,sha:r.baseSha},head:{...pr().head,sha:r.sourceSha,ref:r.branch}};
 assertArchitectureFiles(p,files);assert.equal(selectCandidate(context(),p,r.sourceSha,{files}),r.sourceSha);
 for(const change of [{number:1075},{head:{...p.head,ref:'architecture/foreign'}},{head:{...p.head,sha:'f'.repeat(40)}}])rejection(()=>selectCandidate(context(),{...p,...change},r.sourceSha,{files}));
 for(const modified of [files.slice(1),[...files,{filename:'apps/srm/foreign.ts',sha:'a'.repeat(40),status:'added'}],files.map((f,i)=>i?f:{...f,sha:'f'.repeat(40)}),files.map((f,i)=>i?f:{...f,previous_filename:'old.ts'})])rejection(()=>selectCandidate(context(),{...p,changed_files:modified.length},r.sourceSha,{files:modified}));
 for(const f of files){c.assertRegistrationLifecycleReviewEntry(f,r.entries[f.filename].mode+' blob '+f.sha+'\t'+f.filename+'\0');rejection(()=>c.assertRegistrationLifecycleReviewEntry(f,'100755 blob '+f.sha+'\t'+f.filename+'\0'));}
});
test('trusted Stage I corrected-source continuation authenticates all 345 physical inputs and all three current owner receipts as data',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.REGISTRATION_LIFECYCLE_TEST_CORRECTED_REVIEW,cfg=c.REGISTRATION_LIFECYCLE_PROVENANCE,cache=new Map();
 const current=p=>{if(!cache.has(p))cache.set(p,execFileSync('git',['show',r.sourceSha+':'+p],{cwd:authorityRoot,stdio:['ignore','pipe','pipe']}));return cache.get(p)};
 const a=c.registrationLifecycleCanonicalRead(authorityRoot,current);
 assert.equal(a.record.platformVersion,'1.37.0');assert.equal(Object.keys(a.currentSourceDigests).length,345);assert.equal(a.record.ownerInputs.length,7);
 for(const p of Object.keys(c.REGISTRATION_LIFECYCLE_TEST_CORRECTED_PROVENANCE.receiptDigests))rejection(()=>c.registrationLifecycleCanonicalRead(authorityRoot,q=>q===p?Buffer.concat([current(q),Buffer.from(' ')]):current(q)));
 for(const p of Object.keys(a.currentSourceDigests))rejection(()=>c.registrationLifecycleCanonicalRead(authorityRoot,q=>q===p?Buffer.concat([current(q),Buffer.from(' ')]):current(q)));
 for(const p of [cfg.recordPath,cfg.guardPath])rejection(()=>c.registrationLifecycleCanonicalRead(authorityRoot,q=>q===p?Buffer.concat([current(q),Buffer.from(' ')]):current(q)));
 for(const {path:p} of Object.values(cfg.receipts))for(const field of ['taskId','projectKey','sourceRecordSha256','scope','runtimeOptedIn'])rejection(()=>c.registrationLifecycleCanonicalRead(authorityRoot,q=>q===p?Buffer.from(JSON.stringify({...JSON.parse(current(q)),[field]:field==='runtimeOptedIn'?true:'foreign'})):current(q)));
 for(const p of a.sourceReconciliation.predecessorAbsentPaths)assert.throws(()=>a.previousBytes(p),{code:'ENOENT'});
 for(const p of Object.keys(a.sourceReconciliation.currentMainSourceDigests))assert.deepEqual(current(p),execFileSync('git',['show',a.sourceReconciliation.currentMainSha+':'+p],{cwd:authorityRoot}));
 const receiptBytes=current('apps/sg-runtime/operation-integration.json'),receipt=JSON.parse(receiptBytes);
 assert.equal(c.registrationLifecycleProofContract(receipt,current(cfg.recordPath),receiptBytes).sourceDigest,a.record.sdkDigests.operationSourceDigest);
});
test('Stage I corrected-source continuation real checkout preserves exact source, package policy and legacy closure together',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.REGISTRATION_LIFECYCLE_TEST_CORRECTED_REVIEW,dir=fs.mkdtempSync(path.join(os.tmpdir(),'registration-reconciled-ci-checkout-')),root=path.join(dir,'source');
 const dependencyAuthority=calendarPolicyFixtureAuthority(c);
 try{
  execFileSync('git',['worktree','add','--detach',root,r.sourceSha],{cwd:authorityRoot,stdio:'pipe'});
  const files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status}));
  c.assertArchitectureCheckout(root,r.sourceSha,{kind:'ARCHITECTURE',baseSha:r.baseSha,files},authorityRoot);
  assert.equal(c.assertRegistrationSdkProvenance(root).lifecycle.platformVersion,'1.37.0');
  const lock=JSON.parse(fs.readFileSync(path.join(root,'apps/sg-runtime/package-lock.json')));
  c.assertLocalPackageSources(root,lock,dependencyAuthority.root,{reviewedPrivateRecurring:true});
 }finally{dependencyAuthority.close();try{execFileSync('git',['worktree','remove','--force',root],{cwd:authorityRoot,stdio:'pipe'})}catch{}fs.rmSync(dir,{recursive:true,force:true});}
});

// The optional knowledge layer is authenticated as inert data, before any
// previous source graph is projected. No candidate module is imported.
test('Platform Knowledge exact owner inputs preserve all candidate and regular-file fences',()=>{
 const r=PLATFORM_KNOWLEDGE_STAGE2_REVIEW,files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status}));
 const p={...architecturePr(files.length),number:r.prNumber,head:{...architecturePr().head,ref:r.branch}};
 assert.equal(selectCandidate(context(),p,other,{files}),other);
 for(const f of files){const e=r.entries[f.filename];assertKnowledgeStage2Entry(f,e.mode+' blob '+f.sha+'\t'+f.filename+'\0');for(const mode of ['100755','120000','160000'])assert.throws(()=>assertKnowledgeStage2Entry(f,mode+' blob '+f.sha+'\t'+f.filename+'\0'));}
 for(const mutate of [p=>p.number++,p=>p.head.ref='architecture/another',p=>p.base.ref='staging',p=>p.user.login='foreign',p=>p.head.repo.full_name='foreign/fork']){const v=structuredClone(p);mutate(v);assert.throws(()=>selectCandidate(context(),v,other,{files}));}
 for(const mutate of [f=>f.pop(),f=>f.push(f[0]),f=>f[0].sha='0'.repeat(40),f=>f[0].status='removed',f=>f[0].previous_filename='unexpected']){const v=structuredClone(files);mutate(v);assert.throws(()=>selectCandidate(context(),p,other,{files:v}));}
});
test('Platform Knowledge authenticates current source and all immutable receipts before its accepted predecessor',()=>{
 const root=authorityRoot,cache=new Map(),history=(sha,p)=>{const k=sha+':'+p;if(!cache.has(k))cache.set(k,execFileSync('git',['show',k],{cwd:root,stdio:['ignore','pipe','ignore']}));return cache.get(k);};
 const read=p=>fs.existsSync(path.join(root,PLATFORM_KNOWLEDGE_STAGE2_PROVENANCE.recordPath))?fs.readFileSync(path.join(root,p)):history(PLATFORM_KNOWLEDGE_STAGE2_REVIEW.sourceSha,p);
 const v=knowledgeStage2TrustedPredecessor(read,history);assert(v);const cfg=[PLATFORM_KNOWLEDGE_STAGE2_PROVENANCE,PLATFORM_KNOWLEDGE_STAGE2_REPAIR_PROVENANCE,PLATFORM_KNOWLEDGE_STAGE2_PI_COMPOSITION_PROVENANCE,PLATFORM_KNOWLEDGE_STAGE2_SRM_TARGET_PROVENANCE,PLATFORM_KNOWLEDGE_STAGE2_ACG_COMPOSITION_PROVENANCE].find(p=>p.recordSha256===createHash('sha256').update(read(p.recordPath)).digest('hex'));assert(cfg);assert.equal(v.manifest.sdkDigests.operationSourceDigest,cfg.operationSourceDigest);
 for(const p of Object.keys(v.manifest.replacements))assert.deepEqual(v.previousBytes(p),history(v.manifest.previousSourceSha,p));
 for(const p of v.manifest.knowledgeAddedPaths)assert.throws(()=>v.previousBytes(p),{code:'ENOENT'});
 for(const p of ['packages/platform-contracts/src/knowledge-operations.mjs','packages/platform-contracts/current-e1-authority/migrations/015-knowledge-authority.sql','apps/sg-runtime/package-lock.json','apps/srm/knowledge-source-adoption.json','apps/sg-runtime/operation-integration.json','apps/architecture-lab/knowledge-source.mjs',PLATFORM_KNOWLEDGE_STAGE2_PROVENANCE.recordPath])assert.throws(()=>knowledgeStage2TrustedPredecessor(f=>f===p?Buffer.concat([read(f),Buffer.from('UNREVIEWED')]):read(f),history));
 assert.equal(knowledgeStage2TrustedPredecessor(()=>{throw Object.assign(Error('Absent'),{code:'ENOENT'});},history),null);
 const denied=Object.assign(Error('Denied'),{code:'EACCES'});assert.throws(()=>knowledgeStage2TrustedPredecessor(()=>{throw denied;},history),e=>e===denied);
 // Actual accepted-source verification remains in the current-source SDK test above.
 // This fixture independently authenticates every proposed byte even before admission.
 assert.equal(Object.keys(v.manifest.sourceDigests).length,cfg.sourceFileCount);
 assert.equal(Object.keys({...v.manifest.preservedReceipts,...v.manifest.retainedSuccessorReceipts}).length,cfg===PLATFORM_KNOWLEDGE_STAGE2_PROVENANCE?15:cfg.receiptFileCount);
});


test('trusted policy content reader verifies small immutable files without a blob fallback',async()=>{
 const {readControlPolicyFile}=await import('./controlled-package-ci.mjs'),name=CONTROL_POLICY_FILES[0],bytes=Buffer.from('trusted policy\n')
 const blob=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),calls=[]
 const metadata={type:'file',path:name,sha:blob,size:bytes.length,encoding:'base64',content:bytes.toString('base64')+'\n'}
 const read=async endpoint=>{calls.push(endpoint);return {data:metadata}}
 assert.deepEqual(await readControlPolicyFile(name,sha,read),bytes)
 assert.deepEqual(calls,[`repos/${REPOSITORY}/contents/${name}?ref=${sha}`])
})
test('trusted policy content reader recovers omitted large bytes by their immutable authenticated Git blob',async()=>{
 const {readControlPolicyFile}=await import('./controlled-package-ci.mjs'),name='scripts/governance/controlled-package-ci.mjs',bytes=Buffer.alloc(1024*1024+1,97)
 const blob=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),calls=[]
 const metadata={type:'file',path:name,sha:blob,size:bytes.length,encoding:'none',content:''}
 const read=async endpoint=>{calls.push(endpoint);return {data: endpoint.includes('/git/blobs/')?{sha:blob,size:bytes.length,encoding:'base64',content:bytes.toString('base64')}:metadata}}
 assert.deepEqual(await readControlPolicyFile(name,sha,read),bytes)
 assert.deepEqual(calls,[`repos/${REPOSITORY}/contents/${name}?ref=${sha}`,`repos/${REPOSITORY}/git/blobs/${blob}`])
})
test('trusted policy content reader refuses foreign paths refs metadata truncated and corrupt content',async()=>{
 const {readControlPolicyFile}=await import('./controlled-package-ci.mjs'),name=CONTROL_POLICY_FILES[0],bytes=Buffer.from('trusted policy\n')
 const blob=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')
 const metadata={type:'file',path:name,sha:blob,size:bytes.length,encoding:'base64',content:bytes.toString('base64')}
 for(const [n,r] of [['secrets.env',sha],[name,'main'],[name,sha+'?ref=main']])await assert.rejects(()=>readControlPolicyFile(n,r,async()=>{throw Error('unexpected API call')}),/CONTROL_POLICY_CONTENT_REJECTED/)
 for(const change of [{type:'symlink'},{path:'foreign'},{sha:'x'.repeat(40)},{size:NaN},{size:-1},{size:8*1024*1024+1},{encoding:'none',content:''},{content:''},{content:metadata.content+'!'},{content:Buffer.from('forged policy!\n').toString('base64')},{sha:other}])
  await assert.rejects(()=>readControlPolicyFile(name,sha,async()=>({data:{...metadata,...change}})),/CONTROL_POLICY_CONTENT_(REJECTED|MISMATCH)/)
})
test('trusted policy content reader refuses mismatched or unavailable large Git blobs without weaker fallback',async()=>{
 const {readControlPolicyFile}=await import('./controlled-package-ci.mjs'),name='scripts/governance/controlled-package-ci.mjs',bytes=Buffer.alloc(1024*1024+1,97)
 const blob=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')
 const metadata={type:'file',path:name,sha:blob,size:bytes.length,encoding:'none',content:''}
 const correct={sha:blob,size:bytes.length,encoding:'base64',content:bytes.toString('base64')}
 for(const change of [{sha:other},{size:bytes.length-1},{encoding:'none'},{content:''},{content:Buffer.alloc(bytes.length,98).toString('base64')}])
  await assert.rejects(()=>readControlPolicyFile(name,sha,async endpoint=>({data:endpoint.includes('/git/blobs/')?{...correct,...change}:metadata})),/CONTROL_POLICY_CONTENT_(REJECTED|MISMATCH)/)
 await assert.rejects(()=>readControlPolicyFile(name,sha,async endpoint=>{if(endpoint.includes('/git/blobs/'))throw Error('GITHUB_API_403');return {data:metadata}}),/GITHUB_API_403/)
})


// Proposed finite exception for the already-open Stage1 legacy lineage. It
// admits engineering source validation only; it cannot activate a runtime.
test('quality Stage1 legacy continuation has a finite branch/path/window and rejects protected expansion',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.ASSISTANT_QUALITY_SG2_STAGE1_REVIEW
 assert.equal(r.paths.length,24);assert.equal(new Set(r.paths).size,24)
 assert.deepEqual(r.branches,['sg2/cic-quality-stage1-runtime-20261112','sg2/cic-quality-host-integration-20261117'])
 const files=r.paths.map(filename=>({filename,status:'added',sha:'a'.repeat(40)}))
 c.assertQualityStage1SourceFiles(files,Date.parse('2026-11-17T00:00:00.000Z'))
 for(const changed of [[],files.concat(files[0]),[...files,{filename:'.github/workflows/platform-contracts-ci.yml',status:'added',sha:'a'.repeat(40)}],
  files.map((f,i)=>i?f:{...f,status:'removed'}),files.map((f,i)=>i?f:{...f,previous_filename:'old.ts'}),files.map((f,i)=>i?f:{...f,sha:'invalid'})])
  rejection(()=>c.assertQualityStage1SourceFiles(changed,Date.parse('2026-11-17T00:00:00.000Z')))
 rejection(()=>c.assertQualityStage1SourceFiles(files,Date.parse(r.expiresAt)))
 for(const p of r.paths)assert(p.startsWith('apps/sg-runtime/')||p==='apps/architecture-lab/private-recurring-source.mjs')
 assert(!r.paths.some(p=>p.startsWith('packages/')||p.endsWith('/.npmrc')||p.includes('operation-integration')||p.includes('assistant-context-integration')))
})
test('quality dependency admission accepts only the measured CIC1.8 artifact and retains all prior tests and packages',async()=>{
 const c=await import('./controlled-package-ci.mjs')
 const authorityLock=JSON.parse(execFileSync('git',['show','4da39c3fe1fb79c913fb360fc0053ac625f40cb9:apps/sg-runtime/package-lock.json'],{cwd:authorityRoot})),authorityManifest=JSON.parse(execFileSync('git',['show','4da39c3fe1fb79c913fb360fc0053ac625f40cb9:apps/sg-runtime/package.json'],{cwd:authorityRoot}))
 const read=(sha,file)=>JSON.parse(execFileSync('git',['show',sha+':apps/sg-runtime/'+file],{cwd:authorityRoot}))
 const source='916e7908d06e8a7b1f8becb9ec19f2aafa1b4366',lock=read(source,'package-lock.json'),manifest=read(source,'package.json')
 assert.equal(c.assertQualityStage1Packages(lock,manifest,authorityLock,authorityManifest,true),true)
 assert.equal(c.assertQualityStage1Packages(read('d9413b1945d54cbbf730a3437f9b2d368095e98e','package-lock.json'),read('d9413b1945d54cbbf730a3437f9b2d368095e98e','package.json'),authorityLock,authorityManifest,false),true)
 for(const edit of [x=>x.packages['node_modules/@profitia/cic-core'].integrity+='x',x=>x.packages['node_modules/@profitia/cic-core'].version='1.9.0',
  x=>x.packages['node_modules/@profitia/cic-core'].resolved+='?credential=not-allowed',x=>x.packages[''].dependencies.pg='0.0.0']){
  const x=structuredClone(lock);edit(x);rejection(()=>c.assertQualityStage1Packages(x,manifest,authorityLock,authorityManifest,true))
 }
 for(const edit of [x=>x.scripts['test:assistant']='true',x=>x.scripts.postinstall='curl example.invalid',x=>x.dependencies['@profitia/cic-procurement']='2.0.0']){
  const x=structuredClone(manifest);edit(x);rejection(()=>c.assertQualityStage1Packages(lock,x,authorityLock,authorityManifest,true))
 }
 rejection(()=>c.assertQualityStage1Packages(lock,manifest,authorityLock,authorityManifest,false))
})
test('Calendar PI compatibility preserves original58+7 and admits only the exact three-file SG2 repair',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.ECR_COMPLETE_FUNCTIONAL_PI_REVIEW,cfg=c.ECR_COMPLETE_FUNCTIONAL_PI_COMPAT;
 assert.equal(Object.keys(r.entries).length,61);assert.equal(Object.keys(cfg.entries).length,3);
 for(const[p,e]of Object.entries(c.ECR_COMPLETE_FUNCTIONAL_REVIEW.entries))assert.deepEqual(r.entries[p],e);
 assert(Object.values(cfg.entries).every(e=>e.projectKey==='SG2'&&e.owner==='SG Runtime'&&e.surfaceId==='SG2-BASE-001'));
 const files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status}));
 const p={...pr(),number:r.prNumber,changed_files:files.length,base:{...pr().base,sha:r.baseSha},head:{...pr().head,sha:r.sourceSha,ref:r.branch}};
 assertArchitectureFiles(p,files);assert.equal(selectCandidate(context(),p,r.sourceSha,{files}),r.sourceSha);
 for(const changed of [files.slice(1),[...files,{filename:'apps/sg-runtime/unapproved.ts',sha:'a'.repeat(40),status:'added'}],files.map((f,i)=>i?f:{...f,sha:'f'.repeat(40)}),files.map((f,i)=>i?f:{...f,previous_filename:'old.ts'})])rejection(()=>selectCandidate(context(),{...p,changed_files:changed.length},r.sourceSha,{files:changed}));
 for(const f of files){c.assertCompleteFunctionalReviewEntry(f,r.entries[f.filename].mode+' blob '+f.sha+'\t'+f.filename+'\0',r);rejection(()=>c.assertCompleteFunctionalReviewEntry(f,'100755 blob '+f.sha+'\t'+f.filename+'\0',r));}
 for(const change of [{number:1096},{head:{...p.head,ref:'sg2/foreign'}},{head:{...p.head,sha:'f'.repeat(40)}}])rejection(()=>selectCandidate(context(),{...p,...change},r.sourceSha,{files}));
});
test('Calendar PI repair authenticates physical producer, bridge and immutable history before any old view',async()=>{
 const c=await import('./controlled-package-ci.mjs'),cfg=c.ECR_COMPLETE_FUNCTIONAL_PI_COMPAT;
 const historical=(sha,p)=>isolationGitExec('git',['show',sha+':'+p],{cwd:authorityRoot,stdio:['ignore','pipe','pipe']});
 const current=p=>historical(cfg.sourceSha,p),previous=c.completeFunctionalPiTrustedCurrent(current,historical);
 assert.deepEqual(previous(cfg.hookPath),historical(cfg.baseSha,cfg.hookPath));
 for(const[p,e]of Object.entries(cfg.entries)){
  rejection(()=>c.completeFunctionalPiTrustedCurrent(f=>f===p?Buffer.concat([current(f),Buffer.from('UNACCEPTED')]):current(f),historical));
  if(e.status==='added')assert.throws(()=>previous(p),{code:'ENOENT'});
 }
 for(const p of Object.keys(c.ECR_COMPLETE_FUNCTIONAL_REVIEW.entries))rejection(()=>c.completeFunctionalPiTrustedCurrent(f=>f===p?Buffer.concat([current(f),Buffer.from('UNACCEPTED')]):current(f),historical));
 rejection(()=>c.completeFunctionalPiTrustedCurrent(current,(sha,p)=>p===cfg.hookPath?Buffer.concat([historical(sha,p),Buffer.from('UNACCEPTED')]):historical(sha,p)));
 rejection(()=>c.completeFunctionalPiTrustedCurrent(p=>{if(p===c.ECR_COMPLETE_FUNCTIONAL_PROVENANCE.producerRecord)throw Object.assign(Error('absent'),{code:'ENOENT'});return current(p)},historical));
 assert.throws(()=>c.completeFunctionalPiTrustedCurrent(()=>{throw Object.assign(Error('denied'),{code:'EACCES'})},historical),{code:'EACCES'});
});

// A real accepted-owner composition proves that the independent public path
// derives the same exact contract as the trusted producer's filesystem guard.
test('public proof uses the exact current knowledge record and matches the real controlled source contract',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pk-public-proof-')),root=path.join(dir,'source'),review=PLATFORM_KNOWLEDGE_STAGE2_REVIEW
 try{
  execFileSync('git',['worktree','add','--detach',root,review.sourceSha],{cwd:authorityRoot,stdio:'pipe'})
  const receiptBytes=fs.readFileSync(path.join(root,'apps/sg-runtime/operation-integration.json')),receipt=JSON.parse(receiptBytes),recurringRecord=fs.readFileSync(path.join(root,'apps/architecture-lab/private-recurring-source.json')),knowledgeRecord=fs.readFileSync(path.join(root,PLATFORM_KNOWLEDGE_STAGE2_PROVENANCE.recordPath)),options={receiptBytes,recurringRecord,knowledgeRecord}
  const expected=currentProofContract(root,receipt),actual=publicProofContract(receipt,options)
  assert.deepEqual(actual,expected)
  assert.equal(actual.sourceDigest,PLATFORM_KNOWLEDGE_STAGE2_PROVENANCE.operationSourceDigest)
  const prior=publicProofContract(receipt,{...options,knowledgeRecord:null})
  assert.deepEqual({...actual,sourceDigest:prior.sourceDigest},prior)
  assert.notEqual(prior.sourceDigest,actual.sourceDigest,'the stale public recipe must not silently accept a different SDK')
  for(const bytes of [Buffer.from('{}'),Buffer.concat([knowledgeRecord,Buffer.from('\n')]),Buffer.from(knowledgeRecord.toString().replace('SOURCE_ACCEPTANCE','SOURCE_ACCEPTANCE_FORGED'))])
   assert.throws(()=>publicProofContract(receipt,{...options,knowledgeRecord:bytes}),/KNOWLEDGE_STAGE2_RECORD_REJECTED/)
  const old=execFileSync('git',['show','8ffe8b2a19ebba0da5a29d23031ba41938a830d7:'+PLATFORM_KNOWLEDGE_STAGE2_PROVENANCE.recordPath],{cwd:authorityRoot,stdio:['ignore','pipe','pipe']})
  assert.throws(()=>publicProofContract(receipt,{...options,knowledgeRecord:old}),/KNOWLEDGE_STAGE2_RECORD_REJECTED/)
  assert.throws(()=>publicProofContract({...receipt,projectKey:'FOREIGN'},options))
  assert.throws(()=>publicProofContract(receipt,{...options,recurringRecord:Buffer.from('{}')}))
 }finally{execFileSync('git',['worktree','remove','--force',root],{cwd:authorityRoot,stdio:'pipe'});fs.rmSync(dir,{recursive:true,force:true})}
})
test('public proof absence preserves every original authority-source contract field',()=>{
 const c=currentSdkProofContext(authorityRoot),read=c?c.baseline('authority'):p=>fs.readFileSync(path.join(authorityRoot,p))
 const receiptBytes=read('apps/sg-runtime/operation-integration.json'),receipt=JSON.parse(receiptBytes),recurringRecord=read('apps/architecture-lab/private-recurring-source.json')
 const before=JSON.stringify(receipt)
 assert.deepEqual(publicProofContract(receipt,{receiptBytes,recurringRecord}),privateRecurringProofContract(receipt,recurringRecord,receiptBytes))
 assert.equal(JSON.stringify(receipt),before)
})


test('quality Stage1 resolution fences the exact internal SG2 candidate and authenticates the complete file list',async t=>{
 t.mock.timers.enable({apis:['Date'],now:Date.parse('2026-11-27T23:59:58.000Z')})
 const c=await import('./controlled-package-ci.mjs'),source='529ce28a57120b0eee28b225736a9aeb922b06de',base='08621a1335c56dd8f72a3e4f4864de947da8eee7'
 const files=execFileSync('git',['diff','--name-status','--no-renames',base+'...'+source],{cwd:authorityRoot,encoding:'utf8'}).trim().split('\n').map(line=>{
  const [status,filename]=line.split('\t'),entry=execFileSync('git',['ls-tree',source,'--',filename],{cwd:authorityRoot,encoding:'utf8'}).trim()
  return {filename,status:status==='A'?'added':'modified',sha:entry.split(' ')[2].split('\t')[0]}
 })
 const p={...pr(),number:1099,changed_files:files.length,base:{...pr().base,sha:base},head:{...pr().head,ref:c.ASSISTANT_QUALITY_SG2_STAGE1_REVIEW.branches[1],sha:source}}
 let reads=0;const request=async endpoint=>({data:endpoint.includes('/files?')?files:(reads++,p)})
 const result=await c.resolveCandidateAdmission({...context(),controlSha:base},'1099',source,request,authorityRoot)
 assert.equal(reads,2);assert.equal(result.sha,source);assert.equal(result.admission.kind,'QUALITY_STAGE1_SG2');assert.deepEqual(result.admission.files,files)
 const changed={...p,head:{...p.head,sha:'f'.repeat(40)}}
 await assert.rejects(()=>c.resolveCandidateAdmission({...context(),controlSha:base},'1099',source,async endpoint=>({data:endpoint.includes('/files?')?files:changed}),authorityRoot))
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'quality-source-')),root=path.join(dir,'source');let created=false
 try{
  execFileSync('git',['worktree','add','--detach',root,source],{cwd:authorityRoot,stdio:'pipe'});created=true
  c.assertArchitectureCheckout(root,source,result.admission,authorityRoot)
  for(const change of [{branch:'sg2/foreign'},{files:files.slice(1)},{baseSha:'1'.repeat(40)}])rejection(()=>c.assertArchitectureCheckout(root,source,{...result.admission,...change},authorityRoot))
  const target=path.join(root,'apps/sg-runtime/lib/assistant/quality-response.ts');fs.appendFileSync(target,'\n');rejection(()=>c.assertArchitectureCheckout(root,source,result.admission,authorityRoot))
 }finally{if(created)execFileSync('git',['worktree','remove','--force',root],{cwd:authorityRoot,stdio:'pipe'});fs.rmSync(dir,{recursive:true,force:true})}
})
// The closed Calendar fixture authenticates its71 exact reviewed blobs.
// Its3-file regression commit is not a complete physical candidate tree.
// Exact bounded successor for the existing Calendar review. No candidate code
// runs while its source, modes, routes, receipts and history are authenticated.
test('Calendar complete CI repair keeps original reviews and authenticates the fixed combined owner inputs as data',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.ECR_COMPLETE_FUNCTIONAL_CI_REPAIR;
 assert.equal(Object.keys(r.entries).length,75);
 for(const[p,e]of Object.entries(c.ECR_COMPLETE_FUNCTIONAL_REVIEW.entries))if(p!==c.ECR_COMPLETE_FUNCTIONAL_PROVENANCE.helper)assert.deepEqual(['apps/architecture-lab/market-calendar-source.mjs','scripts/governance/platform-source-hub-foundation.test.mjs'].includes(p)?{...r.entries[p],sha:r.previous[p].blob}:r.entries[p],e);
 assert.equal(r.entries['apps/architecture-lab/market-calendar-source.mjs'].sha,'c764168fa7d99e0320d1365cd813c01949f58623');
 for(const[p,e]of Object.entries(c.ECR_COMPLETE_FUNCTIONAL_CONSUMER_REVIEW.entries))assert.deepEqual(r.entries[p],e);
 const current=p=>execFileSync('git',(r.entries[p]?['cat-file','blob',r.entries[p].sha]:['show',r.sourceSha+':'+p]),{cwd:authorityRoot,stdio:['ignore','pipe','pipe']});
 const historical=(sha,p)=>execFileSync('git',['show',sha+':'+p],{cwd:authorityRoot,stdio:['ignore','pipe','pipe']});
 const before=c.completeFunctionalTrustedPredecessor(current,historical);
 const sdk='packages/platform-source-hub-contracts/package.json';
 assert.deepEqual(before(sdk),historical(c.ECR_COMPLETE_FUNCTIONAL_REVIEW.baseSha,sdk));
 const files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status}));
 const pr={number:r.prNumber,head:{ref:r.branch},base:{sha:r.baseSha},changed_files:files.length};
 c.assertArchitectureFiles(pr,files,authorityRoot);
 assert.throws(()=>c.assertArchitectureFiles({...pr,changed_files:files.length+1},[...files,{filename:'apps/srm/src/extra.ts',sha:'a'.repeat(40),status:'added'}],authorityRoot));
});
test('Calendar complete CI repair refuses any changed physical input, inaccessible file or substituted predecessor',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.ECR_COMPLETE_FUNCTIONAL_CI_REPAIR,cache=new Map();
 const current=p=>{if(!cache.has(p))cache.set(p,execFileSync('git',(r.entries[p]?['cat-file','blob',r.entries[p].sha]:['show',r.sourceSha+':'+p]),{cwd:authorityRoot,stdio:['ignore','pipe','pipe']}));return cache.get(p)};
 const historical=(sha,p)=>execFileSync('git',['show',sha+':'+p],{cwd:authorityRoot,stdio:['ignore','pipe','pipe']});
 for(const p of Object.keys(r.entries))assert.throws(()=>c.completeFunctionalTrustedPredecessor(f=>f===p?Buffer.concat([current(f),Buffer.from(' drift')]):current(f),historical),p);
 const denied=Object.assign(Error('access denied'),{code:'EACCES'});
 assert.throws(()=>c.completeFunctionalTrustedPredecessor(p=>p===r.markerPath?(()=>{throw denied})():current(p),historical),e=>e===denied);
 const first=Object.keys(r.previous).find(p=>!r.previous[p].absent);
 assert.throws(()=>c.completeFunctionalTrustedPredecessor(current,(sha,p)=>p===first?Buffer.concat([historical(sha,p),Buffer.from(' drift')]):historical(sha,p))(first));
});

// Owner-authorized protected policy admission must use only the reviewed PR
// identity and four exact Git blobs, with routed ownership. No source ledger.
test('protected manifest successor admission binds PR1102 to four exact files and source SHA',()=>{
 const r=MANIFEST_SUCCESSOR_1102_REVIEW
 const files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status}))
 const proposal={...pr(),number:r.prNumber,changed_files:files.length,base:{...pr().base,sha},head:{...pr().head,ref:r.branch,sha:r.sourceSha}}
 assert.equal(files.length,4)
 assert.deepEqual(files.map(x=>x.filename).sort(),[
  'Canon/registries/governance-manifest-successors-v1.json',
  'apps/architecture-lab/market-calendar-source.mjs',
  'apps/architecture-lab/test/manifest-successor-continuity.test.mjs',
  'scripts/governance/controlled-package-ci.mjs'
 ].sort())
 assertArchitectureFiles(proposal,files)
 assert.equal(selectCandidate(context(),proposal,r.sourceSha,{files}),r.sourceSha)
 for(const altered of [
  {...proposal,number:r.prNumber+1},
  {...proposal,head:{...proposal.head,ref:'architecture/unreviewed'}},
  {...proposal,head:{...proposal.head,sha:other}},
  {...proposal,user:{login:'attacker'}},
  {...proposal,base:{...proposal.base,ref:'staging'}},
  {...proposal,head:{...proposal.head,repo:{full_name:'attacker/fork'}}},
  {...proposal,state:'closed'},
 ]) rejection(()=>selectCandidate(context(),altered,r.sourceSha,{files}))
 for(const mutated of [
  files.slice(1),
  [...files,{filename:'scripts/governance/unrelated.mjs',sha:other,status:'added'}],
  files.map((x,i)=>i?x:{...x,sha:other}),
  files.map((x,i)=>i?x:{...x,status:'removed'}),
  files.map((x,i)=>i?x:{...x,previous_filename:'old-script.mjs'}),
  files.map((x,i)=>i?x:{...x,filename:'Canon/registries/controlled-source-admissions-v1.json'}),
 ]){
  const p={...proposal,changed_files:mutated.length}
  rejection(()=>selectCandidate(context(),p,r.sourceSha,{files:mutated}))
 }
})

test('protected manifest successor review is exact and independent of live GitHub refs',()=>{
 const r=MANIFEST_SUCCESSOR_1102_REVIEW, entries=Object.entries(r.entries)
 assert.equal(r.sourceSha,'133251a4215b2fc1560fd3dea3c1ac095acf0ef7')
 assert.equal(r.prNumber,1102)
 assert.equal(entries.length,4)
 assert.equal(new Set(entries.map(([filename])=>filename)).size,4)
 assert.equal(new Set(entries.map(([,e])=>e.sha)).size,4)
 for(const [,e] of entries){
  assert.match(e.sha,/^[a-f0-9]{40}$/)
  assert.equal(e.mode,'100644')
  assert(['added','modified'].includes(e.status))
 }
})


test('exact PR1102 source validation reaches the real candidate guard without claiming historical product acceptance',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.MANIFEST_SUCCESSOR_1102_REVIEW;
 const directory=fs.mkdtempSync(path.join(os.tmpdir(),'pi-manifest-proof-')),root=path.join(directory,'candidate'),control=path.join(directory,'control');
 const files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status}));
 const baseSha='4ac4cbab24931a0662bd5244abb6c4b0761cd7fa';
 const git=(cwd,...args)=>execFileSync('git',args,{cwd,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
 try{
  // SYNTHETIC_ONLY: the real current trusted controller runs over the exact
  // dependency context in which this immutable historical source was reviewed.
  // New SDK metadata has separate current-source tests and is never relaxed.
  git(authorityRoot,'clone','--quiet','--shared','--no-checkout',authorityRoot,control);
  git(control,'checkout','--quiet','--detach',baseSha);
  git(control,'remote','set-url','origin','https://github.com/profitia/SG-dev');
  for(const file of CONTROL_POLICY_FILES){const target=path.join(control,file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(path.join(authorityRoot,file),target);}
  for(const file of CONTROL_POLICY_FILES)assert.deepEqual(fs.readFileSync(path.join(control,file)),fs.readFileSync(path.join(authorityRoot,file)));
  git(control,'add','--',...CONTROL_POLICY_FILES);
  git(control,'-c','user.name=Isolated fixture','-c','user.email=fixture@example.invalid','commit','--quiet','--allow-empty','-m','SYNTHETIC_ONLY current controller and immutable historical dependency context');
  const controlSha=git(control,'rev-parse','HEAD');
  const state={sha:r.sourceSha,controlSha,runId:'12345',admission:{kind:'ARCHITECTURE',baseSha,files}};
  execFileSync('git',['worktree','add','--detach',root,r.sourceSha],{cwd:authorityRoot,stdio:'pipe'});
  // A historical positive never grants an old source access to a newer SDK.
  const packageFile='packages/platform-source-hub-contracts/package.json';
  const actualVersion=JSON.parse(fs.readFileSync(path.join(authorityRoot,packageFile),'utf8')).version;
  const historicalVersion=JSON.parse(fs.readFileSync(path.join(control,packageFile),'utf8')).version;
  if(actualVersion!==historicalVersion)assert.throws(()=>c.checkAdmittedPackages(root,authorityRoot),/LOCAL_PACKAGE_VERSION_MISMATCH|LOCAL_DEPENDENCY_REJECTED/);
  const metadata=c.assertManifestSuccessorSourceValidation(root,state,control);
  assert.deepEqual(metadata,{protectedSourceReviewId:c.MANIFEST_SUCCESSOR_SOURCE_REVIEW_ID,
   protectedSourceReviewDigest:c.manifestSuccessorSourceReviewDigest(),originalSourceSha:r.sourceSha});
  fs.writeFileSync(path.join(directory,'controlled-package-resolution.json'),JSON.stringify(state));
  const env={...process.env,GH_TOKEN:'',GITHUB_TOKEN:'',NPM_TOKEN:'',NODE_AUTH_TOKEN:'',SG2_PACKAGES_READ_TOKEN:'',
   GITHUB_REPOSITORY:'profitia/SG-dev',GITHUB_REF:'refs/heads/main',
   GITHUB_WORKFLOW_REF:'profitia/SG-dev/.github/workflows/platform-contracts-ci.yml@refs/heads/main',
   GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_ACTOR:'profitia',GITHUB_TRIGGERING_ACTOR:'profitia',
   GITHUB_SHA:controlSha,GITHUB_RUN_ID:state.runId,RUNNER_TEMP:directory,CANDIDATE_ROOT:root};
  // Invoke actual check-candidate; no candidate JavaScript or credential runs.
  const result=spawnSync(process.execPath,['scripts/governance/controlled-package-ci.mjs','check-candidate'],
   {cwd:control,env,encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
  for(const changed of [{...state,sha:other},{...state,admission:{...state.admission,baseSha:r.sourceSha}},
   {...state,admission:{...state.admission,kind:'TRUSTED_RECORD'}},
   {...state,admission:{...state.admission,files:files.slice(1)}},
   {...state,admission:{...state.admission,files:files.map((f,i)=>i?f:{...f,sha:other})}}])
   assert.throws(()=>c.assertManifestSuccessorSourceValidation(root,changed,control));
  const target=path.join(root,'apps/architecture-lab/market-calendar-source.mjs'),original=fs.readFileSync(target);
  fs.appendFileSync(target,'\nUNREVIEWED');
  assert.throws(()=>c.assertManifestSuccessorSourceValidation(root,state,control));
  fs.writeFileSync(target,original);
  assert.deepEqual(c.assertManifestSuccessorSourceValidation(root,state,control),metadata);
  assert.equal(git(control,'status','--porcelain','--untracked-files=all'),'');
 }finally{
  if(fs.existsSync(root))execFileSync('git',['worktree','remove','--force',root],{cwd:authorityRoot,stdio:'pipe'});
  fs.rmSync(directory,{recursive:true,force:true});
 }
});

test('protected source proof binds the accepted review and real execution evidence, never authority-main or legacy contract claims',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.MANIFEST_SUCCESSOR_1102_REVIEW;
 const run={id:12345,head_sha:'1'.repeat(40),head_branch:'main',event:'workflow_dispatch',
  workflow_id:6789,repository:{full_name:'profitia/SG-dev'},actor:{login:'profitia'},conclusion:'success'};
 const proof={schemaVersion:'2.0',repository:'profitia/SG-dev',workflow:'.github/workflows/platform-contracts-ci.yml',
  targetEnvironment:'development',scope:'EXACT_PROTECTED_SOURCE_VALIDATION',candidateSha:r.sourceSha,
  controlSha:run.head_sha,runId:run.id,controlPolicyDigest:'c'.repeat(64),
  protectedSourceReviewId:c.MANIFEST_SUCCESSOR_SOURCE_REVIEW_ID,
  protectedSourceReviewDigest:c.manifestSuccessorSourceReviewDigest(),originalSourceSha:r.sourceSha,
  executionWorkspace:'ISOLATED_GIT_CHECKOUT',executionCheckoutSha:r.sourceSha,
  sourceInputVerifiedBeforeExecution:true,sourceInputVerifiedAfterExecution:true,
  install:'CLEAN_REGISTRY_IGNORE_SCRIPTS',credentialRemovedBeforeCandidateExecution:true,
  privatePackageArtifactsPublished:false,tests:'PASS',typecheck:'PASS',build:'PASS',
  productDeploymentPerformed:false,customerIdentityAdapterVerified:false};
 const options={expectedControlDigest:proof.controlPolicyDigest};
 assert.equal(c.assertProof(proof,run,r.sourceSha,run.workflow_id,options),proof);
 assert.equal(proof.contract,undefined);
 for(const patch of [
  {protectedSourceReviewId:'UNREVIEWED'},{protectedSourceReviewDigest:'a'.repeat(64)},
  {originalSourceSha:other},{candidateSha:other},{controlSha:other},{runId:54321},
  {scope:'AUTHORITY_MAIN_VALIDATION'},{scope:'EXACT_SOURCE_VALIDATION'},
  {targetEnvironment:'production'},{sourceAdmissionId:'candidate-owned'},
  {sourceAdmissionDigest:'a'.repeat(64)},{controlPolicyDigest:'a'.repeat(64)},
  {executionWorkspace:'SHARED'},{executionCheckoutSha:other},
  {sourceInputVerifiedBeforeExecution:false},{sourceInputVerifiedAfterExecution:false},
  {credentialRemovedBeforeCandidateExecution:false},{privatePackageArtifactsPublished:true},
  {tests:'FAIL'},{typecheck:'FAIL'},{build:'FAIL'},
  {productDeploymentPerformed:true},{customerIdentityAdapterVerified:true},
 ])assert.throws(()=>c.assertProof({...proof,...patch},run,r.sourceSha,run.workflow_id,options),JSON.stringify(patch));
 for(const patch of [{conclusion:'failure'},{head_branch:'candidate'},{head_sha:other},
  {actor:{login:'attacker'}},{repository:{full_name:'attacker/fork'}},{event:'pull_request'}])
  assert.throws(()=>c.assertProof(proof,{...run,...patch},r.sourceSha,run.workflow_id,options));
 assert.throws(()=>c.assertProof(proof,run,other,run.workflow_id,options));
});

import {editorialTrustedPredecessor as editorialSourceProjection,EDITORIAL_CANON_SOURCE_REVIEW as editorialSourceReview,assistantNotificationsTrustedPredecessor as priorNotificationProjection} from './controlled-package-ci.mjs'
import editorialTest from 'node:test'
import editorialAssert from 'node:assert/strict'
import {execFileSync as editorialGit} from 'node:child_process'
const editorialTestRoot=new URL('../../',import.meta.url),editorialHistoryCache=new Map()
const editorialHistory=(sha,p)=>{const key=sha+':'+p;if(!editorialHistoryCache.has(key))editorialHistoryCache.set(key,editorialGit('git',['show',key],{cwd:editorialTestRoot,stdio:['ignore','pipe','pipe'],maxBuffer:8*1024*1024}));return Buffer.from(editorialHistoryCache.get(key))}
const editorialFixture=p=>editorialHistory(editorialSourceReview.sourceSha,p)
editorialTest('exact editorial source bytes precede unchanged trusted notification history',()=>{
 const view=editorialSourceProjection(editorialFixture,editorialHistory);editorialAssert(view)
 editorialAssert(priorNotificationProjection(view.previousBytes,editorialHistory))
 for(const p of editorialSourceReview.projection){
  if(editorialSourceReview.entries[p].status==='added')editorialAssert.throws(()=>view.previousBytes(p),e=>e.code==='ENOENT')
  else editorialAssert.deepEqual(view.previousBytes(p),editorialHistory(editorialSourceReview.baseSha,p))
 }
 editorialAssert.equal(editorialSourceProjection(view.previousBytes,editorialHistory),null)
})
editorialTest('editorial trusted projection rejects every altered source and historical receipt',()=>{
 for(const p of [...Object.keys(editorialSourceReview.entries),...Object.keys(editorialSourceReview.preservedReceipts)]){
  editorialAssert.throws(()=>editorialSourceProjection(f=>f===p?Buffer.concat([editorialFixture(f),Buffer.from('tamper')]):editorialFixture(f),editorialHistory),p)
  if(editorialSourceReview.preservedReceipts[p]||editorialSourceReview.projection.includes(p)&&editorialSourceReview.entries[p]?.status==='modified')editorialAssert.throws(()=>editorialSourceProjection(editorialFixture,(sha,f)=>f===p?Buffer.concat([editorialHistory(sha,f),Buffer.from('history tamper')]):editorialHistory(sha,f)),p)
 }
})
editorialTest('editorial projection rejects rebound candidate authority and remains narrowly optional',()=>{
 const a=JSON.parse(editorialFixture(editorialSourceReview.recordPath));a.automaticPublication=true
 editorialAssert.throws(()=>editorialSourceProjection(p=>p===editorialSourceReview.recordPath?Buffer.from(JSON.stringify(a)):editorialFixture(p),editorialHistory))
 editorialAssert.equal(editorialSourceProjection(()=>{throw Object.assign(Error('absent'),{code:'ENOENT'})},editorialHistory),null)
 for(const e of [Object.assign(Error('denied'),{code:'EACCES'}),Object.assign(Error('foreign Git failure'),{status:128,stderr:"path 'other-file' does not exist in 'source'"})])editorialAssert.throws(()=>editorialSourceProjection(()=>{throw e},editorialHistory),x=>x===e)
 editorialAssert.throws(()=>editorialSourceProjection(editorialFixture,()=>{throw Error('historical source unavailable')}))
})

// Independent immutable public host fixture; never import its JavaScript.
import {qualityTrustedPredecessor as trustedQualityPredecessor,QUALITY_HOST_PATHS as trustedQualityHostPaths,QUALITY_HOST_PRESERVED as trustedQualityPreserved} from './controlled-package-ci.mjs'
test('trusted quality source composition verifies both exact closures and every preserved receipt before historical projection',()=>{
 const source='a23c9124f39590c740c418cd320e72b549f54770',cache=new Map(),root=new URL('../../',import.meta.url)
 const historical=(sha,p)=>{const key=sha+':'+p;if(!cache.has(key))cache.set(key,execFileSync('git',['cat-file','blob',key],{cwd:root,stdio:['ignore','pipe','pipe']}));return Buffer.from(cache.get(key))}
 const current=p=>historical(source,p),view=trustedQualityPredecessor(current,historical)
 assert(view)
 assert.deepEqual(view.previousBytes('apps/sg-runtime/package.json'),historical('765e995ca9b1eacef83a562b46e9c23876992e9b','apps/sg-runtime/package.json'))
 for(const p of [...Object.keys(JSON.parse(current('apps/sg-runtime/assistant-quality-host-integration.json')).sourceDigests),...trustedQualityPreserved])assert.throws(()=>trustedQualityPredecessor(f=>f===p?Buffer.concat([current(f),Buffer.from('UNREVIEWED')]):current(f),historical),p)
 const receipt='apps/sg-runtime/assistant-quality-host-integration.json'
 for(const mutate of [a=>a.privateQaActivated=true,a=>a.pilotStarted=true,a=>a.cicPublication.sourceSha='0'.repeat(40),a=>a.sourceDigests['apps/srm/foreign.ts']='0'.repeat(64)]){
  const changed=JSON.parse(current(receipt));mutate(changed)
  assert.throws(()=>trustedQualityPredecessor(p=>p===receipt?Buffer.from(JSON.stringify(changed)):current(p),historical))
 }
 assert.equal(trustedQualityPredecessor(()=>{throw Object.assign(Error('ABSENT'),{code:'ENOENT'})},historical),null)
 assert.throws(()=>trustedQualityPredecessor(()=>{throw Object.assign(Error('DENIED'),{code:'EACCES'})},historical),{code:'EACCES'})
})

// A historical unit input cannot establish adoption of the current SDK.
test('actual ACG reservation source remains authenticated separately from the legacy fixture',async()=>{
 assert.equal(legacyRecurringFixture.sourceRoot,authorityRoot)
 assert(legacyRecurringFixture.projected)
 assert.notEqual(legacyRecurringFixture.root,authorityRoot)
 assert.equal(legacyRecurringFixture.sourceRecord.scope,'EXACT_ASSISTANT_TOKEN_RESERVATION_SOURCE')
const legacyControl=await import(pathToFileURL(path.join(legacyRecurringFixture.acceptedRoot,'scripts/governance/controlled-package-ci.mjs')).href)
assert.throws(()=>legacyControl.assertPrivateRecurringProvenance(legacyRecurringFixture.acceptedRoot),/PI_LIVE_ACCEPTANCE_SOURCE_REJECTED|EDITORIAL_SOURCE_BYTES_REJECTED|FINDER_MONITOR_SOURCE_BYTES_REJECTED/)
const legacySdk=await import(pathToFileURL(path.join(legacyRecurringFixture.acceptedRoot,'packages/platform-contracts/src/operation-context.mjs')).href)
assert.equal(await legacySdk.operationSourceDigest(),legacyRecurringFixture.sourceRecord.sdkDigests.operationSourceDigest)
const sdk=await import('../../packages/platform-contracts/src/operation-context.mjs')
const currentContext=currentSdkProofContext(authorityRoot)
const currentKnowledge=currentContext?null:currentKnowledgeForPolicyTests()
if(currentContext){
  assertPrivateRecurringProvenance(authorityRoot)
  assert.equal(await sdk.operationSourceDigest(),currentContext.metadata.sdkDigests.operationSourceDigest)
}else if(currentKnowledge){
  assert(assertPrivateRecurringProvenance(authorityRoot))
  assert.equal(await sdk.operationSourceDigest(),currentKnowledge.manifest.sdkDigests.operationSourceDigest)
}else{
  assert.throws(()=>assertPrivateRecurringProvenance(authorityRoot),/PI_LIVE_ACCEPTANCE_SOURCE_REJECTED|EDITORIAL_SOURCE_BYTES_REJECTED|FINDER_MONITOR_SOURCE_BYTES_REJECTED/)
  assert.equal(await sdk.operationSourceDigest(),legacyRecurringFixture.sourceRecord.sdkDigests.operationSourceDigest)
}
 const legacyReceipt=JSON.parse(fs.readFileSync(path.join(legacyRecurringFixture.root,'apps/sg-runtime/operation-integration.json'),'utf8'))
 assert.notEqual(await sdk.operationSourceDigest(),currentProofContract(legacyRecurringFixture.root,legacyReceipt).sourceDigest)
})

test('quality recurring compatibility authenticates the new common dispatch and retains all old guards',async()=>{
 const c=await import('./controlled-package-ci.mjs'),root=new URL('../../',import.meta.url),source='acbc3fec33578f0ab053573a0f59ee41149112da',cache=new Map()
 const historical=(sha,p)=>{const key=sha+':'+p;if(!cache.has(key))cache.set(key,execFileSync('git',['cat-file','blob',key],{cwd:root,stdio:['ignore','pipe','pipe']}));return Buffer.from(cache.get(key))}
 const current=p=>historical(source,p),common='apps/architecture-lab/private-recurring-source.mjs'
 const view=c.qualityTrustedPredecessor(current,historical);assert(view)
 assert.deepEqual(view.previousBytes(common),historical(c.QUALITY_HOST_BASE,common))
 const receipt=c.QUALITY_HOST_RECEIPT
 for(const change of [s=>s.replace('if(quality)return recurringSourcePredecessor','if(false)return recurringSourcePredecessor'),s=>s+'\n// unreviewed']){
  const altered=Buffer.from(change(current(common).toString())),a=JSON.parse(current(receipt));a.sourceDigests[common]=createHash('sha256').update(altered).digest('hex')
  assert.throws(()=>c.qualityTrustedPredecessor(p=>p===common?altered:p===receipt?Buffer.from(JSON.stringify(a)):current(p),historical))
 }
})


test('trusted shallow control binds only the provider-pinned main snapshot before candidate or package work',async()=>{
 const fs=await import('node:fs'),os=await import('node:os'),path=await import('node:path'),cp=await import('node:child_process')
 const workflow=fs.readFileSync(new URL('../../.github/workflows/platform-contracts-ci.yml',import.meta.url),'utf8')
 const job=workflow.slice(workflow.indexOf('  controlled-sg2:'),workflow.indexOf('  environment-policy-probe:'))
 const marker='      - name: Bind trusted control to the provider-pinned main snapshot'
 const start=job.indexOf(marker);assert(start>job.indexOf('          path: control'))
 assert(start<job.indexOf('      - name: Verify access to exact trusted package artifacts'))
 const block=job.slice(start).split('      - uses:')[0],match=/        run: \|\n((?:          .*\n)+)/.exec(block);assert(match)
 const script=match[1].split('\n').filter(Boolean).map(line=>line.slice(10)).join('\n')
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'aqc-trusted-snapshot-')),control=path.join(root,'control');fs.mkdirSync(control)
 const git=args=>cp.execFileSync('git',args,{cwd:control,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim()
 const bind=(ref,sha)=>cp.spawnSync('bash',['-c',script],{cwd:root,encoding:'utf8',env:{PATH:process.env.PATH,GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null',GITHUB_REF:ref,GITHUB_SHA:sha}})
 try{
  git(['init']);fs.writeFileSync(path.join(control,'fixture.txt'),'first')
  git(['add','fixture.txt']);git(['-c','user.name=Synthetic fixture','-c','user.email=synthetic@example.invalid','commit','-m','first'])
  const first=git(['rev-parse','HEAD']);git(['checkout','--detach',first])
  assert.throws(()=>git(['rev-parse','--verify','refs/remotes/origin/main']))
  assert.equal(bind('refs/heads/main',first).status,0);assert.equal(git(['rev-parse','refs/remotes/origin/main']),first)
  fs.writeFileSync(path.join(control,'fixture.txt'),'second');git(['add','fixture.txt']);git(['-c','user.name=Synthetic fixture','-c','user.email=synthetic@example.invalid','commit','-m','second'])
  const second=git(['rev-parse','HEAD'])
  assert.notEqual(bind('refs/pull/1/merge',second).status,0);assert.equal(git(['rev-parse','refs/remotes/origin/main']),first)
  assert.notEqual(bind('refs/heads/main',first).status,0);assert.equal(git(['rev-parse','refs/remotes/origin/main']),first)
  assert.equal(bind('refs/heads/main',second).status,0);assert.equal(git(['rev-parse','refs/remotes/origin/main']),second)
 }finally{fs.rmSync(root,{recursive:true,force:true})}
})

test('Finder monitor closed review authenticates original bytes and immutable source history without candidate imports',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.FINDER_MONITOR_SOURCE_REVIEW
 const read=(ref,p)=>execFileSync('git',['show',ref+':'+p],{cwd:new URL('../../',import.meta.url),maxBuffer:32*1024*1024,stdio:['ignore','pipe','pipe']})
 const current=p=>read(r.sourceSha,p),historical=(ref,p)=>read(ref,p)
 const view=c.finderMonitorTrustedPredecessor(current,historical);assert(view)
 for(const[p,e]of Object.entries(r.entries)){
  if(e.status==='modified')assert.deepEqual(view.previousBytes(p),historical(r.previousSourceSha,p),p)
  else assert.throws(()=>view.previousBytes(p),{code:'ENOENT'})
  assert.throws(()=>c.finderMonitorTrustedPredecessor(f=>f===p?Buffer.concat([current(f),Buffer.from('TAMPER')]):current(f),historical),p)
 }
 for(const p of Object.keys(r.preservedReceipts)){
  assert.deepEqual(view.previousBytes(p),historical(r.previousSourceSha,p),p)
  assert.throws(()=>c.finderMonitorTrustedPredecessor(f=>f===p?Buffer.concat([current(f),Buffer.from('REWRITE')]):current(f),historical),p)
 }
 assert.throws(()=>c.finderMonitorTrustedPredecessor(current,(ref,p)=>Buffer.concat([historical(ref,p),Buffer.from('FALSE_HISTORY')])))
 const old=c.assistantNotificationsTrustedPredecessor(current,historical);assert(old,'existing notification/editorial assertions remain reachable')
})

test('Finder monitor review rejects changed inventories, identities, source rebinding and foreign source records',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.FINDER_MONITOR_SOURCE_REVIEW
 const files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.blob,status:e.status}))
 const pr={number:1111,state:'open',user:{login:'profitia'},head:{ref:r.branch,sha:r.sourceSha},base:{ref:'main',sha:r.sourceBaseSha}}
 assert.equal(c.assertFinderMonitorSourceIdentity(pr,r.sourceSha,files,r.sourceBaseSha),true)
 for(const changed of [files.slice(1),[...files,{filename:'apps/sg-runtime/unapproved.mjs',sha:'0'.repeat(40),status:'added'}],files.map((f,i)=>i?f:{...f,sha:'0'.repeat(40)}),files.map((f,i)=>i?f:{...f,status:'removed'}),files.map((f,i)=>i?f:{...f,previous_filename:'another.mjs'})])assert.throws(()=>c.assertFinderMonitorSourceFiles(changed))
 for(const mutate of [p=>p.number++,p=>p.state='closed',p=>p.user.login='other',p=>p.head.ref='sg2/unrelated',p=>p.head.sha='0'.repeat(40),p=>p.base.sha='0'.repeat(40),p=>p.base.ref='staging']){
  const p=structuredClone(pr);mutate(p);assert.throws(()=>c.assertFinderMonitorSourceIdentity(p,r.sourceSha,files,r.sourceBaseSha))
 }
})

test('Finder monitor physical checkout and the genuine trusted reader reject modes, symlinks, dirt and wrong lineage',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.FINDER_MONITOR_SOURCE_REVIEW
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'finder-monitor-closed-review-')),root=path.join(tmp,'source')
 const repo=new URL('../../',import.meta.url),git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe'],maxBuffer:32*1024*1024})
 try{
  execFileSync('git',['clone','--shared','--no-checkout','--',String(fileURLToPath(repo)),root],{stdio:['ignore','pipe','pipe']})
  git('checkout','--detach',r.sourceSha);git('update-ref','refs/remotes/origin/main',r.sourceBaseSha)
  const admission={kind:'FINDER_MONITOR_SOURCE',reviewId:'SG2-FINDER-MONITOR-PCI-BINDING-20261117',actor:'profitia',baseSha:r.sourceBaseSha,files:Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.blob,status:e.status}))}
  assert.equal(c.assertFinderMonitorSourceCheckout(root,r.sourceSha,admission),true)
  const reader=c.notificationTrustedCurrent(root)
  assert.deepEqual(reader('apps/sg-runtime/components/procurement-insights/notifications.tsx'),gitBuffer('b6adfbc6b46c13ffe48de37872fdd530f400a615','apps/sg-runtime/components/procurement-insights/notifications.tsx'))
  function gitBuffer(ref,p){return execFileSync('git',['show',ref+':'+p],{cwd:root,stdio:['ignore','pipe','pipe'],maxBuffer:32*1024*1024})}
  const p='apps/sg-runtime/scripts/monitor-benchmark-finder.mjs',target=path.join(root,p),before=fs.readFileSync(target)
  fs.chmodSync(target,0o755);assert.throws(()=>c.assertFinderMonitorSourceCheckout(root,r.sourceSha,admission));fs.chmodSync(target,0o644)
  const alternate=path.join(tmp,'same-bytes.mjs');fs.writeFileSync(alternate,before);fs.unlinkSync(target);fs.symlinkSync(alternate,target)
  assert.throws(()=>c.assertFinderMonitorSourceCheckout(root,r.sourceSha,admission));fs.unlinkSync(target);fs.writeFileSync(target,before,{mode:0o644})
  fs.writeFileSync(path.join(root,'unexpected-source.mjs'),'unreviewed');assert.throws(()=>c.assertFinderMonitorSourceCheckout(root,r.sourceSha,admission));fs.unlinkSync(path.join(root,'unexpected-source.mjs'))
  assert.throws(()=>c.assertFinderMonitorSourceCheckout(root,r.sourceSha,{...admission,baseSha:'0'.repeat(40)}))
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
})

test('Finder monitor resolution fences the exact PR and cannot reuse the ordinary two-file admission',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.FINDER_MONITOR_SOURCE_REVIEW
 const files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.blob,status:e.status}))
 const candidate={number:1111,state:'open',changed_files:files.length,user:{login:'profitia'},head:{ref:r.branch,sha:r.sourceSha,repo:{full_name:REPOSITORY}},base:{ref:'main',sha:r.sourceBaseSha,repo:{full_name:REPOSITORY}}}
 const ctx={...context(),controlSha:r.sourceBaseSha},endpoint='repos/'+REPOSITORY+'/pulls/1111'
 const request=async name=>{if(name===endpoint)return{data:structuredClone(candidate)};if(name===endpoint+'/files?per_page=100&page=1')return{data:files};throw Error('Unexpected fixture endpoint')}
 const before=process.env.SOURCE_ADMISSION_ID
 try{
  delete process.env.SOURCE_ADMISSION_ID
  const resolved=await c.resolveCandidateAdmission(ctx,'1111',r.sourceSha,request)
  assert.equal(resolved.sha,r.sourceSha);assert.equal(resolved.admission.kind,'FINDER_MONITOR_SOURCE')
  assert.equal(resolved.admission.reviewId,'SG2-FINDER-MONITOR-PCI-BINDING-20261117')
  assert.deepEqual(resolved.admission.files,files)
  process.env.SOURCE_ADMISSION_ID='SG2:SG2-FINDER-SENTRY-MONITOR-20261117'
  await assert.rejects(()=>c.resolveCandidateAdmission(ctx,'1111',r.sourceSha,request),/FINDER_MONITOR_PROTECTED_REVIEW_REQUIRED/)
 }finally{if(before===undefined)delete process.env.SOURCE_ADMISSION_ID;else process.env.SOURCE_ADMISSION_ID=before}
})

test('Finder monitor optional absence is exact and cannot swallow malformed, unreadable or unrelated history failures',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.FINDER_MONITOR_SOURCE_REVIEW
 assert.equal(c.finderMonitorTrustedPredecessor(()=>{throw Object.assign(Error('Absent'),{code:'ENOENT'})},()=>Buffer.alloc(0)),null)
 const current=p=>execFileSync('git',['show',r.sourceSha+':'+p],{cwd:new URL('../../',import.meta.url),maxBuffer:32*1024*1024,stdio:['ignore','pipe','pipe']})
 for(const error of [Object.assign(Error('Denied'),{code:'EACCES'}),Object.assign(Error('Git'),{status:128,stderr:"fatal: path 'other.json' does not exist in 'history'"})])assert.throws(()=>c.finderMonitorTrustedPredecessor(()=>{throw error},()=>Buffer.alloc(0)),e=>e===error)
 assert.throws(()=>c.finderMonitorTrustedPredecessor(p=>p===r.recordPath?Buffer.from('{'):current(p),()=>Buffer.alloc(0)))
})

test('legacy CI24 editorial fixture retains exact trusted source verification the complete new host closure without executing candidate code',()=>{
 const source='1c959fb48a55df0a2ac3bef5498ab59ba3914adf',base='f78738e8bfdc286532be863a53a9d2a6018092a9',root=new URL('../../',import.meta.url),cache=new Map()
 const historical=(sha,p)=>{const k=sha+':'+p;if(!cache.has(k))cache.set(k,execFileSync('git',['cat-file','blob',k],{cwd:root,stdio:['ignore','pipe','pipe'],maxBuffer:4194304}));return Buffer.from(cache.get(k))}
 const current=p=>historical(source,p),view=trustedQualityPredecessor(current,historical);assert(view)
 const bound={...view.manifest.sourceDigests,['apps/sg-runtime/assistant-quality-integration.json']:createHash('sha256').update(current('apps/sg-runtime/assistant-quality-integration.json')).digest('hex')}
 const paths=execFileSync('git',['diff','--name-only',base+'...'+source,'--','apps/sg-runtime'],{cwd:root,encoding:'utf8'}).trim().split('\n').filter(Boolean)
 assert.equal(paths.length,23)
 for(const p of paths)assert.equal(bound[p],createHash('sha256').update(current(p)).digest('hex'),p)
 for(const p of Object.keys(JSON.parse(current('apps/sg-runtime/assistant-quality-host-integration.json')).sourceDigests))assert.throws(()=>trustedQualityPredecessor(f=>f===p?Buffer.concat([current(f),Buffer.from('UNREVIEWED')]):current(f),historical),p)
 const hook='apps/sg-runtime/tests/procurement-insights-editorial-integrity.mjs',receipt='apps/sg-runtime/assistant-quality-host-integration.json'
 assert.throws(()=>trustedQualityPredecessor(p=>{if(p===receipt){const a=JSON.parse(current(p));a.sourceDigests[hook]='0'.repeat(64);return Buffer.from(JSON.stringify(a))}return current(p)},historical))
})

test('CI24 trusted source verifies the complete new host closure without executing candidate code',()=>{
 const source='0075f0be7a090926c4608c1da6d080ce4716e95f',base='bafb76d7a9ea1c154e4fea7b221ef350bb3673a1',root=new URL('../../',import.meta.url),cache=new Map()
 const historical=(sha,p)=>{const k=sha+':'+p;if(!cache.has(k))cache.set(k,execFileSync('git',['cat-file','blob',k],{cwd:root,stdio:['ignore','pipe','pipe'],maxBuffer:4194304}));return Buffer.from(cache.get(k))}
 const current=p=>historical(source,p),view=trustedQualityPredecessor(current,historical);assert(view)
 const bound={...view.manifest.sourceDigests,['apps/sg-runtime/assistant-quality-integration.json']:createHash('sha256').update(current('apps/sg-runtime/assistant-quality-integration.json')).digest('hex')}
 const paths=execFileSync('git',['diff','--name-only',base+'...'+source,'--','apps/sg-runtime'],{cwd:root,encoding:'utf8'}).trim().split('\n').filter(Boolean)
 assert.equal(paths.length,23)
 for(const p of paths)assert.equal(bound[p],createHash('sha256').update(current(p)).digest('hex'),p)
 for(const p of Object.keys(JSON.parse(current('apps/sg-runtime/assistant-quality-host-integration.json')).sourceDigests))assert.throws(()=>trustedQualityPredecessor(f=>f===p?Buffer.concat([current(f),Buffer.from('UNREVIEWED')]):current(f),historical),p)
 const hook='apps/sg-runtime/tests/finder-monitor-source-integrity.mjs',receipt='apps/sg-runtime/assistant-quality-host-integration.json'
 assert.throws(()=>trustedQualityPredecessor(p=>{if(p===receipt){const a=JSON.parse(current(p));a.sourceDigests[hook]='0'.repeat(64);return Buffer.from(JSON.stringify(a))}return current(p)},historical))
})

test('CI24 editorial package actual candidate authenticates checkout, branch and every source before private installation',async t=>{
 t.mock.timers.enable({apis:['Date'],now:Date.parse('2026-11-27T23:59:58.000Z')})
 const c=await import('./controlled-package-ci.mjs'),source='ce20210fd3ea4c78529504ecc526709697c183f3',base='d5eb40a061dd24c5ea65f9f373682179458cb589'
 const files=execFileSync('git',['diff','--name-status','--no-renames',base+'...'+source],{cwd:authorityRoot,encoding:'utf8'}).trim().split('\n').map(line=>{
  const [status,filename]=line.split('\t'),entry=execFileSync('git',['ls-tree',source,'--',filename],{cwd:authorityRoot,encoding:'utf8'}).trim()
  return {filename,status:status==='A'?'added':'modified',sha:entry.split(' ')[2].split('\t')[0]}
 })
 const p={...pr(),number:1099,changed_files:files.length,base:{...pr().base,sha:base},head:{...pr().head,ref:c.ASSISTANT_QUALITY_SG2_STAGE1_REVIEW.branches[1],sha:source}}
 let reads=0;const request=async endpoint=>({data:endpoint.includes('/files?')?files:(reads++,p)})
 const result=await c.resolveCandidateAdmission({...context(),controlSha:base},'1099',source,request,authorityRoot)
 assert.equal(reads,2);assert.equal(result.sha,source);assert.equal(result.admission.kind,'QUALITY_STAGE1_SG2');assert.deepEqual(result.admission.files,files)
 const changed={...p,head:{...p.head,sha:'f'.repeat(40)}}
 await assert.rejects(()=>c.resolveCandidateAdmission({...context(),controlSha:base},'1099',source,async endpoint=>({data:endpoint.includes('/files?')?files:changed}),authorityRoot))
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'quality-source-')),root=path.join(dir,'source');let created=false
 try{
  execFileSync('git',['worktree','add','--detach',root,source],{cwd:authorityRoot,stdio:'pipe'});created=true
  c.assertArchitectureCheckout(root,source,result.admission,authorityRoot)
  for(const change of [{branch:'sg2/foreign'},{files:files.slice(1)},{baseSha:'1'.repeat(40)}])rejection(()=>c.assertArchitectureCheckout(root,source,{...result.admission,...change},authorityRoot))
  const target=path.join(root,'apps/sg-runtime/tests/procurement-insights-editorial-package-integrity.mjs');fs.appendFileSync(target,'\n');rejection(()=>c.assertArchitectureCheckout(root,source,result.admission,authorityRoot))
 }finally{if(created)execFileSync('git',['worktree','remove','--force',root],{cwd:authorityRoot,stdio:'pipe'});fs.rmSync(dir,{recursive:true,force:true})}
})

// Immutable version-only package source; no candidate JavaScript is imported.
import {EDITORIAL_PACKAGE_SOURCE_REVIEW as packageSourceReview,editorialTrustedPredecessor as packageSourceProjection,assistantNotificationsTrustedPredecessor as packageNotificationProjection,readNotificationPhysicalSource as packagePhysicalRead} from './controlled-package-ci.mjs'
import packageTest from 'node:test'
import packageAssert from 'node:assert/strict'
import packageFs from 'node:fs'
import packageOs from 'node:os'
import packagePath from 'node:path'
import {execFileSync as packageGit} from 'node:child_process'
const packageTestRoot=new URL('../../',import.meta.url),packageHistoryCache=new Map()
const packageHistory=(sha,p)=>{const key=sha+':'+p;if(!packageHistoryCache.has(key))packageHistoryCache.set(key,packageGit('git',['show',key],{cwd:packageTestRoot,stdio:['ignore','pipe','pipe'],maxBuffer:8*1024*1024}));return Buffer.from(packageHistoryCache.get(key))}
const packageFixture=p=>packageHistory(packageSourceReview.sourceSha,p)
packageTest('editorial package exact nine-file continuation preserves all28 receipts and accepted narrative history',()=>{
 const view=packageSourceProjection(packageFixture,packageHistory);packageAssert(view)
 packageAssert.equal(Object.keys(packageSourceReview.entries).length,9)
 packageAssert.equal(Object.keys(packageSourceReview.preservedReceipts).length,28)
 packageAssert.equal(view.manifest.packageVersionBefore,'1.2.0');packageAssert.equal(view.manifest.packageVersionAfter,'1.2.1')
 for(const p of packageSourceReview.projection){
  if(packageSourceReview.entries[p].status==='added')packageAssert.throws(()=>view.previousBytes(p),e=>e.code==='ENOENT')
  else {const before=packageHistory(packageSourceReview.baseSha,p);packageAssert.deepEqual(view.previousBytes(p),before);const copy=view.previousBytes(p);copy[0]^=1;packageAssert.deepEqual(view.previousBytes(p),before)}
 }
 for(const[p]of Object.entries(packageSourceReview.preservedReceipts))packageAssert.deepEqual(view.previousBytes(p),packageFixture(p))
 const narrative=packageSourceProjection(view.previousBytes,packageHistory);packageAssert(narrative)
 packageAssert.equal(narrative.manifest.scope,'PROCUREMENT_INSIGHTS_EDITORIAL_PROFILE_V1')
 packageAssert(packageNotificationProjection(narrative.previousBytes,packageHistory))
})
packageTest('editorial package refuses every altered current byte, old byte and all28 immutable receipts',()=>{
 for(const p of [...Object.keys(packageSourceReview.entries),...Object.keys(packageSourceReview.preservedReceipts)]){
  packageAssert.throws(()=>packageSourceProjection(f=>f===p?Buffer.concat([packageFixture(f),Buffer.from('unreviewed')]):packageFixture(f),packageHistory),p)
  if(packageSourceReview.preservedReceipts[p]||packageSourceReview.entries[p]?.status==='modified')packageAssert.throws(()=>packageSourceProjection(packageFixture,(sha,f)=>f===p?Buffer.concat([packageHistory(sha,f),Buffer.from('history tamper')]):packageHistory(sha,f)),p)
 }
 packageAssert.equal(packageSourceProjection(()=>{throw Object.assign(Error('absent'),{code:'ENOENT'})},packageHistory),null)
 for(const error of [Object.assign(Error('denied'),{code:'EACCES'}),Object.assign(Error('unrelated git failure'),{status:128,stderr:"path 'foreign' does not exist in 'source'"})])packageAssert.throws(()=>packageSourceProjection(()=>{throw error},packageHistory),e=>e===error)
 packageAssert.throws(()=>packageSourceProjection(packageFixture,()=>{throw Error('unavailable predecessor')}))
})
packageTest('editorial package physical source refuses executable files and links',()=>{
 const root=packageFs.mkdtempSync(packagePath.join(packageOs.tmpdir(),'editorial-package-mode-')),p='apps/sg-runtime/tests/procurement-insights-editorial-package-integrity.mjs',file=packagePath.join(root,p)
 try{packageFs.mkdirSync(packagePath.dirname(file),{recursive:true});const b=packageFixture(p);packageFs.writeFileSync(file,b,{mode:0o644});packageAssert.deepEqual(packagePhysicalRead(root,p),b);packageFs.chmodSync(file,0o755);packageAssert.throws(()=>packagePhysicalRead(root,p),/MODE_REJECTED/);packageFs.chmodSync(file,0o644);packageFs.renameSync(file,file+'.original');packageFs.symlinkSync(file+'.original',file);packageAssert.throws(()=>packagePhysicalRead(root,p));}finally{packageFs.rmSync(root,{recursive:true,force:true})}
})

// Exact package/Finder successor; the older nine-file review remains immutable.
import * as compositionControl from './controlled-package-ci.mjs'
import compositionTest from 'node:test'
import compositionAssert from 'node:assert/strict'
import {execFileSync as compositionGit} from 'node:child_process'
import {fileURLToPath as compositionFileURLToPath} from 'node:url'
const compositionReview=compositionControl.EDITORIAL_PACKAGE_COMPOSITION_REVIEW,compositionRoot=new URL('../../',import.meta.url),compositionCache=new Map()
const compositionHistory=(sha,p)=>{const key=sha+':'+p;if(!compositionCache.has(key))compositionCache.set(key,compositionGit('git',['show',key],{cwd:compositionRoot,stdio:['ignore','pipe','pipe'],maxBuffer:32*1024*1024}));return Buffer.from(compositionCache.get(key))}
const compositionFixture=p=>compositionHistory(compositionReview.sourceSha,p)
compositionTest('editorial composition successor preserves ten exact inputs, all29 receipts and the actual operation contract',()=>{
 const view=compositionControl.editorialPackageCompositionTrustedPredecessor(compositionFixture,compositionHistory);compositionAssert(view)
 compositionAssert.equal(Object.keys(compositionReview.entries).length,10);compositionAssert.equal(Object.keys(compositionReview.preservedReceipts).length,29)
 for(const[p,e]of Object.entries(compositionReview.entries)){
  if(e.status==='added')compositionAssert.throws(()=>view.previousBytes(p),x=>x.code==='ENOENT')
  else {const b=compositionHistory(compositionReview.baseSha,p);compositionAssert.deepEqual(view.previousBytes(p),b);view.previousBytes(p).fill(0);compositionAssert.deepEqual(view.previousBytes(p),b)}
 }
 compositionAssert(compositionControl.assistantNotificationsTrustedPredecessor(compositionFixture,compositionHistory))
 // Bind this historical PI assertion to its actual immutable source, independently of later SDK cohorts.
 const temporary=fs.realpathSync(fs.mkdtempSync(path.join(knowledgePolicyTmpdir(),'editorial-composition-contract-'))),checkout=path.join(temporary,'source')
 try{
  compositionGit('git',['clone','--quiet','--shared','--no-checkout','--',compositionFileURLToPath(compositionRoot),checkout],{stdio:['ignore','pipe','pipe']})
  compositionGit('git',['checkout','--quiet','--detach',compositionReview.sourceSha],{cwd:checkout,stdio:['ignore','pipe','pipe']})
  // Synthetic-only reference to the actual accepted authority; never a provider admission or CI proof.
  compositionGit('git',['update-ref','refs/remotes/origin/main','67b81304e08d400aef5872839e24de39b8af8093'],{cwd:checkout,stdio:['ignore','pipe','pipe']})
  const contract=compositionControl.currentProofContract(checkout,JSON.parse(compositionFixture('apps/sg-runtime/operation-integration.json')))
  compositionAssert.equal(contract.sourceDigest,'1722f1604df42aec084df0ff7610240a25e687caffd58547dbed320a200676ed')
 }finally{fs.rmSync(temporary,{recursive:true,force:true})}
})
compositionTest('editorial composition successor refuses every changed current/history byte and all29 prior receipts',()=>{
 for(const p of [...Object.keys(compositionReview.entries),...Object.keys(compositionReview.preservedReceipts)]){
  compositionAssert.throws(()=>compositionControl.editorialPackageCompositionTrustedPredecessor(f=>f===p?Buffer.concat([compositionFixture(f),Buffer.from('UNREVIEWED')]):compositionFixture(f),compositionHistory),p)
  if(compositionReview.preservedReceipts[p]||compositionReview.entries[p]?.status==='modified')compositionAssert.throws(()=>compositionControl.editorialPackageCompositionTrustedPredecessor(compositionFixture,(sha,f)=>f===p?Buffer.concat([compositionHistory(sha,f),Buffer.from('UNREVIEWED_HISTORY')]):compositionHistory(sha,f)),p)
 }
 compositionAssert.throws(()=>compositionControl.editorialPackageCompositionTrustedPredecessor(compositionFixture,()=>{throw Error('HISTORY_UNAVAILABLE')}))
})
compositionTest('editorial composition successor delegates only the exact old receipt and never unknown, rebound or unreadable input',()=>{
 const old=p=>compositionHistory(compositionControl.EDITORIAL_PACKAGE_SOURCE_REVIEW.sourceSha,p)
 compositionAssert.equal(compositionControl.editorialPackageCompositionTrustedPredecessor(old,compositionHistory),null);compositionAssert(compositionControl.assistantNotificationsTrustedPredecessor(old,compositionHistory))
 const changed=JSON.parse(compositionFixture(compositionReview.recordPath));changed.previousSourceSha=compositionControl.EDITORIAL_PACKAGE_SOURCE_REVIEW.baseSha
 compositionAssert.throws(()=>compositionControl.assistantNotificationsTrustedPredecessor(p=>p===compositionReview.recordPath?Buffer.from(JSON.stringify(changed)):compositionFixture(p),compositionHistory))
 compositionAssert.equal(compositionControl.editorialPackageCompositionTrustedPredecessor(()=>{throw Object.assign(Error('absent'),{code:'ENOENT'})},compositionHistory),null)
 for(const error of [Object.assign(Error('DENIED'),{code:'EACCES'}),Object.assign(Error('FOREIGN_GIT_FAILURE'),{status:128,stderr:"path 'foreign' does not exist in 'source'"})])compositionAssert.throws(()=>compositionControl.editorialPackageCompositionTrustedPredecessor(()=>{throw error},compositionHistory),x=>x===error)
})

test('CI24 editorial composition retains 24 paths and rejects the superseded Finder adapter',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.ASSISTANT_QUALITY_SG2_STAGE1_REVIEW
 assert.equal(r.paths.length,24);assert(r.paths.includes('apps/sg-runtime/tests/procurement-insights-editorial-package-integrity.mjs'));assert(!r.paths.includes('apps/sg-runtime/tests/finder-monitor-source-integrity.mjs'))
 assert.throws(()=>c.assertQualityStage1SourceFiles([{filename:'apps/sg-runtime/tests/finder-monitor-source-integrity.mjs',status:'modified',sha:'a'.repeat(40)}],Date.parse('2026-11-27T23:59:58.000Z')),/QUALITY_STAGE1_SOURCE_SCOPE_REJECTED/)
})
test('CI24 exact CIC and accepted editorial F composition authenticates every source and all29 prior receipts',async()=>{
 const c=await import('./controlled-package-ci.mjs'),source='ce20210fd3ea4c78529504ecc526709697c183f3',cache=new Map()
 const historical=(sha,p)=>{const k=sha+':'+p;if(!cache.has(k))cache.set(k,execFileSync('git',['cat-file','blob',k],{cwd:authorityRoot,stdio:['ignore','pipe','pipe'],maxBuffer:4194304}));return Buffer.from(cache.get(k))}
 const current=p=>historical(source,p),v=c.editorialPackageCompositionTrustedPredecessor(current,historical);assert(v)
 const a=JSON.parse(current('apps/sg-runtime/assistant-quality-host-integration.json')),f=JSON.parse(current('apps/sg-runtime/procurement-insights-editorial-package-integration.json'))
 const paths=new Set([...Object.keys(a.sourceDigests),...Object.keys(f.sourceDigests),...Object.keys(f.preservedReceipts),'apps/sg-runtime/assistant-quality-host-integration.json','apps/sg-runtime/procurement-insights-editorial-package-integration.json'])
 for(const p of paths)assert.throws(()=>c.editorialPackageCompositionTrustedPredecessor(x=>x===p?Buffer.concat([current(x),Buffer.from('UNREVIEWED')]):current(x),historical),p)
 assert.equal(Object.keys(f.preservedReceipts).length,29)
 const legacy=c.qualityTrustedPredecessor(current,historical)
 assert.deepEqual(legacy.previousBytes('apps/sg-runtime/package-lock.json'),historical('6b22adbf7fb19d35a66c9ba637383a02224db136','apps/sg-runtime/package-lock.json'))
})

// Full-source authentication precedes independent main-ledger manifest validation.
test('Calendar BSDC composition preserves accepted helper and authenticates each manifest successor',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.ECR_COMPLETE_FUNCTIONAL_CI_REPAIR,b=c.BSDC_MANIFEST_CONTINUITY,cache=new Map();
 const historical=(sha,p)=>{const k=sha+':'+p;if(!cache.has(k))cache.set(k,execFileSync('git',['cat-file','blob',k],{cwd:authorityRoot,stdio:['ignore','pipe','pipe']}));return Buffer.from(cache.get(k))};
 const current=p=>r.entries[p]?execFileSync('git',['cat-file','blob',r.entries[p].sha],{cwd:authorityRoot,stdio:['ignore','pipe','pipe']}):historical(r.sourceSha,p);
 const prior=c.completeFunctionalTrustedPredecessor(current,historical);
 assert.equal(createHash('sha256').update(prior(b.helperPath)).digest('hex'),b.helperSha256);
 const view=c.bsdcManifestContinuityTrustedCurrent(prior,historical);
 assert.deepEqual(view(b.manifestPath),historical(b.baseSha,b.manifestPath));
 assert.deepEqual(view(b.helperPath),historical(b.baseSha,b.helperPath));
 const changed=p=>p===b.manifestPath?Buffer.concat([current(p),Buffer.from(' ')]):current(p);
 assert.throws(()=>c.bsdcManifestContinuityTrustedCurrent(c.completeFunctionalTrustedPredecessor(changed,historical),historical));
 const broken=(sha,p)=>sha==='59204603e6f41c97e0d27c36ffcc94ca6186d88e'&&p===b.helperPath?Buffer.concat([historical(sha,p),Buffer.from(' drift')]):historical(sha,p);
 assert.throws(()=>c.completeFunctionalTrustedPredecessor(current,broken)(b.helperPath),/ECR_COMPLETE_FUNCTIONAL_BSDC_HISTORY_REJECTED/);
 const target='scripts/governance/platform-source-hub-foundation.test.mjs';
 assert.throws(()=>c.completeFunctionalTrustedPredecessor(p=>p===target?Buffer.concat([current(p),Buffer.from(' drift')]):current(p),historical));
});

// Exact corrected inputs remain a closed review; no additional peer or private pin rule.
test('Knowledge repaired checkout authenticates every current source and refuses partial, changed and nonregular review inputs',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.PLATFORM_KNOWLEDGE_STAGE2_REPAIR_REVIEW;
 const os=await import('node:os'),temporary=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'knowledge-exact-reviewed-checkout-')));
 const env={...process.env,GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null'};
 const git=(cwd,args)=>execFileSync('git',['-c','core.hooksPath=/dev/null',...args],{cwd,env,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
 try{
  git(temporary,['clone','--quiet','--shared','--no-checkout',authorityRoot,'source']);
  const checkoutRoot=path.join(temporary,'source');git(checkoutRoot,['checkout','--quiet','--detach',r.sourceSha]);
  git(checkoutRoot,['merge-base','--is-ancestor',r.baseSha,r.sourceSha]);
  // Synthetic-only accepted-base ledger; actual current-main admission is separate.
  git(checkoutRoot,['update-ref','refs/remotes/origin/main',r.baseSha]);
 const files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status}));
 assert.deepEqual(new Set(Object.values(r.entries).map(e=>e.projectKey)),new Set(['ARCHITECTURE','SG2','SRM']));
 c.assertArchitectureCheckout(checkoutRoot,r.sourceSha,{kind:'ARCHITECTURE',baseSha:r.baseSha,files},authorityRoot);
 assert.throws(()=>c.assertArchitectureCheckout(checkoutRoot,r.sourceSha,{kind:'ARCHITECTURE',baseSha:r.baseSha,files:files.slice(1)},authorityRoot));
 const altered=files.map((f,i)=>i===0?{...f,sha:'0'.repeat(40)}:f);
 assert.throws(()=>c.assertArchitectureCheckout(checkoutRoot,r.sourceSha,{kind:'ARCHITECTURE',baseSha:r.baseSha,files:altered},authorityRoot));
 const file=files.find(f=>f.filename==='apps/architecture-lab/knowledge-source.json');assert(file);
 c.assertKnowledgeStage2Entry(file,'100644 blob '+file.sha+'\t'+file.filename+'\0',r);
 assert.throws(()=>c.assertKnowledgeStage2Entry(file,'100755 blob '+file.sha+'\t'+file.filename+'\0',r));
 assert.throws(()=>c.assertKnowledgeStage2Entry({...file,filename:'apps/sg-runtime/unapproved.ts'},'100644 blob '+file.sha+'\tapps/sg-runtime/unapproved.ts\0',r));
 const cache=new Map(),history=(sha,p)=>{const k=sha+':'+p;if(!cache.has(k))cache.set(k,execFileSync('git',['show',k],{cwd:checkoutRoot,stdio:['ignore','pipe','pipe']}));return cache.get(k)};
 const read=p=>fs.readFileSync(path.join(checkoutRoot,p));assert(c.knowledgeStage2TrustedPredecessor(read,history));
 for(const target of ['packages/platform-contracts/payload-capture/test/public-package.test.mjs','apps/platform-source-hub/test/ci-routing.test.mjs','apps/architecture-lab/test/private-recurring-source.test.mjs','apps/sg-runtime/finder-monitor-source-integration.json'])
  assert.throws(()=>c.knowledgeStage2TrustedPredecessor(p=>p===target?Buffer.concat([read(p),Buffer.from('UNAPPROVED')]):read(p),history),target);
 }finally{fs.rmSync(temporary,{recursive:true,force:true})}
});

// Exact corrected inputs remain a closed review; no additional peer or private pin rule.
test('Knowledge PI composition authenticates the complete accepted package cohort and rejects source or receipt drift',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.PLATFORM_KNOWLEDGE_STAGE2_PI_COMPOSITION_REVIEW;
 const os=await import('node:os'),temporary=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'knowledge-pi-composition-checkout-')));
 const env={...process.env,GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null'};
 const git=(cwd,args)=>execFileSync('git',['-c','core.hooksPath=/dev/null',...args],{cwd,env,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
 try{
  git(temporary,['clone','--quiet','--shared','--no-checkout',authorityRoot,'source']);
  const checkoutRoot=path.join(temporary,'source');git(checkoutRoot,['checkout','--quiet','--detach',r.sourceSha]);
  git(checkoutRoot,['merge-base','--is-ancestor',r.baseSha,r.sourceSha]);
  // Synthetic-only accepted-base ledger; actual current-main admission is separate.
  git(checkoutRoot,['update-ref','refs/remotes/origin/main',r.baseSha]);
 const files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status}));
 assert.deepEqual(new Set(Object.values(r.entries).map(e=>e.projectKey)),new Set(['ARCHITECTURE','SG2','SRM']));
 c.assertArchitectureCheckout(checkoutRoot,r.sourceSha,{kind:'ARCHITECTURE',baseSha:r.baseSha,files},authorityRoot);
 assert.throws(()=>c.assertArchitectureCheckout(checkoutRoot,r.sourceSha,{kind:'ARCHITECTURE',baseSha:r.baseSha,files:files.slice(1)},authorityRoot));
 const altered=files.map((f,i)=>i===0?{...f,sha:'0'.repeat(40)}:f);
 assert.throws(()=>c.assertArchitectureCheckout(checkoutRoot,r.sourceSha,{kind:'ARCHITECTURE',baseSha:r.baseSha,files:altered},authorityRoot));
 const file=files.find(f=>f.filename==='apps/architecture-lab/knowledge-source.json');assert(file);
 c.assertKnowledgeStage2Entry(file,'100644 blob '+file.sha+'\t'+file.filename+'\0',r);
 assert.throws(()=>c.assertKnowledgeStage2Entry(file,'100755 blob '+file.sha+'\t'+file.filename+'\0',r));
 assert.throws(()=>c.assertKnowledgeStage2Entry({...file,filename:'apps/sg-runtime/unapproved.ts'},'100644 blob '+file.sha+'\tapps/sg-runtime/unapproved.ts\0',r));
 const cache=new Map(),history=(sha,p)=>{const k=sha+':'+p;if(!cache.has(k))cache.set(k,execFileSync('git',['show',k],{cwd:checkoutRoot,stdio:['ignore','pipe','pipe']}));return cache.get(k)};
 const read=p=>fs.readFileSync(path.join(checkoutRoot,p));assert(c.knowledgeStage2TrustedPredecessor(read,history));
 for(const target of ['apps/insights-runtime/package.json','apps/insights-runtime/package-lock.json','apps/sg-runtime/package-lock.json','apps/sg-runtime/procurement-insights-editorial-package-integration.json','apps/sg-runtime/tests/procurement-insights-editorial-package-integrity.mjs','apps/sg-runtime/tests/procurement-insights-editorial-package-integrity.test.mjs','packages/platform-contracts/payload-capture/test/public-package.test.mjs','apps/platform-source-hub/test/ci-routing.test.mjs','apps/architecture-lab/test/private-recurring-source.test.mjs','apps/sg-runtime/finder-monitor-source-integration.json'])
  assert.throws(()=>c.knowledgeStage2TrustedPredecessor(p=>p===target?Buffer.concat([read(p),Buffer.from('UNAPPROVED')]):read(p),history),target);
 }finally{fs.rmSync(temporary,{recursive:true,force:true})}
});

// Exact corrected inputs remain a closed review; no additional peer or private pin rule.
test('Knowledge SRM Root correction admits the exact repaired target and rejects partial, substituted or historical source',async()=>{
 const c=await import('./controlled-package-ci.mjs'),r=c.PLATFORM_KNOWLEDGE_STAGE2_SRM_TARGET_REVIEW;
 const os=await import('node:os'),temporary=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'knowledge-srm-root-target-checkout-')));
 const env={...process.env,GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null'};
 const git=(cwd,args)=>execFileSync('git',['-c','core.hooksPath=/dev/null',...args],{cwd,env,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
 try{
  git(temporary,['clone','--quiet','--shared','--no-checkout',authorityRoot,'source']);
  const checkoutRoot=path.join(temporary,'source');git(checkoutRoot,['checkout','--quiet','--detach',r.sourceSha]);
  git(checkoutRoot,['merge-base','--is-ancestor',r.baseSha,r.sourceSha]);
  // Synthetic-only accepted-base ledger; actual current-main admission is separate.
  git(checkoutRoot,['update-ref','refs/remotes/origin/main',r.baseSha]);
 const files=Object.entries(r.entries).map(([filename,e])=>({filename,sha:e.sha,status:e.status}));
 assert.deepEqual(new Set(Object.values(r.entries).map(e=>e.projectKey)),new Set(['ARCHITECTURE','SG2','SRM']));
 c.assertArchitectureCheckout(checkoutRoot,r.sourceSha,{kind:'ARCHITECTURE',baseSha:r.baseSha,files},authorityRoot);
 assert.throws(()=>c.assertArchitectureCheckout(checkoutRoot,r.sourceSha,{kind:'ARCHITECTURE',baseSha:r.baseSha,files:files.slice(1)},authorityRoot));
 const altered=files.map((f,i)=>i===0?{...f,sha:'0'.repeat(40)}:f);
 assert.throws(()=>c.assertArchitectureCheckout(checkoutRoot,r.sourceSha,{kind:'ARCHITECTURE',baseSha:r.baseSha,files:altered},authorityRoot));
 const file=files.find(f=>f.filename==='apps/architecture-lab/knowledge-source.json');assert(file);
 c.assertKnowledgeStage2Entry(file,'100644 blob '+file.sha+'\t'+file.filename+'\0',r);
 assert.throws(()=>c.assertKnowledgeStage2Entry(file,'100755 blob '+file.sha+'\t'+file.filename+'\0',r));
 assert.throws(()=>c.assertKnowledgeStage2Entry({...file,filename:'apps/sg-runtime/unapproved.ts'},'100644 blob '+file.sha+'\tapps/sg-runtime/unapproved.ts\0',r));
 const cache=new Map(),history=(sha,p)=>{const k=sha+':'+p;if(!cache.has(k))cache.set(k,execFileSync('git',['show',k],{cwd:checkoutRoot,stdio:['ignore','pipe','pipe']}));return cache.get(k)};
 const read=p=>fs.readFileSync(path.join(checkoutRoot,p));assert(c.knowledgeStage2TrustedPredecessor(read,history));
 for(const target of ['apps/srm/deployment/root-atomic-claim-targets.json','apps/insights-runtime/package.json','apps/insights-runtime/package-lock.json','apps/sg-runtime/package-lock.json','apps/sg-runtime/procurement-insights-editorial-package-integration.json','apps/sg-runtime/tests/procurement-insights-editorial-package-integrity.mjs','apps/sg-runtime/tests/procurement-insights-editorial-package-integrity.test.mjs','packages/platform-contracts/payload-capture/test/public-package.test.mjs','apps/platform-source-hub/test/ci-routing.test.mjs','apps/architecture-lab/test/private-recurring-source.test.mjs','apps/sg-runtime/finder-monitor-source-integration.json'])
  assert.throws(()=>c.knowledgeStage2TrustedPredecessor(p=>p===target?Buffer.concat([read(p),Buffer.from('UNAPPROVED')]):read(p),history),target);
 }finally{fs.rmSync(temporary,{recursive:true,force:true})}
});


test('GV-01b protected review admits only the exact internal PR source',async()=>{
  const c=context(),r=GV_01B_REVIEW
  const files=Object.entries(r.entries).map(([filename,entry])=>({filename,status:entry.status,sha:entry.sha}))
  const candidate={...pr(),number:910000,draft:true,changed_files:files.length,
    base:{...pr().base,sha:c.controlSha},head:{...pr().head,sha:r.sourceSha,ref:r.branch}}
  const endpoint=`repos/${REPOSITORY}/pulls/${candidate.number}`
  const request=async url=>({data:url===endpoint?candidate:files})
  const result=await resolveCandidateAdmission(c,String(candidate.number),r.sourceSha,request)
  assert.deepEqual(result,{sha:r.sourceSha,admission:{kind:'ARCHITECTURE',baseSha:c.controlSha,files,candidatePr:candidate.number}})

  for(const changed of [
    files.slice(1),
    [...files,{...files[0],filename:'scripts/governance/source-admission/extra.mjs'}],
    [{...files[0],sha:other},...files.slice(1)],
    [{...files[0],status:'modified'},...files.slice(1)],
    [{...files[0],previous_filename:'unexpected.mjs'},...files.slice(1)],
    [files[0],...files.slice(0,-1)],
  ])assert.throws(()=>selectCandidate(c,candidate,r.sourceSha,{files:changed}),/GV_01B_SOURCE_IDENTITY_REJECTED/)
  assert.throws(()=>selectCandidate(c,{...candidate,head:{...candidate.head,sha:other}},r.sourceSha,{files}),/CANDIDATE_SHA_MISMATCH/)
  assert.throws(()=>selectCandidate(c,{...candidate,head:{...candidate.head,ref:'architecture/unrelated'}},r.sourceSha,{files}),/GV_01B_SOURCE_IDENTITY_REJECTED/)
  assert.throws(()=>selectCandidate(c,{...candidate,user:{login:'other'}},r.sourceSha,{files}),/UNTRUSTED_CANDIDATE/)
  assert.throws(()=>selectCandidate(c,{...candidate,base:{...candidate.base,sha:other}},r.sourceSha,{files}),/GV_01B_SOURCE_IDENTITY_REJECTED/)
  await assert.rejects(()=>resolveCandidateAdmission(c,String(candidate.number+1),r.sourceSha,async url=>({data:url.includes('/files?')?files:candidate})),/GV_01B_SOURCE_IDENTITY_REJECTED/)
})

test('GV-01b protected evidence binds original attempt, qualification PR and current authority',async()=>{
  const c=context(),r=GV_01B_REVIEW,candidatePr=910000
  const files=Object.entries(r.entries).map(([filename,entry])=>({filename,status:entry.status,sha:entry.sha}))
  const candidate={...pr(),number:candidatePr,draft:true,changed_files:files.length,
    base:{...pr().base,sha:c.controlSha},head:{...pr().head,sha:r.sourceSha,ref:r.branch}}
  const run={id:101,workflow_id:11,repository:{full_name:REPOSITORY},head_branch:'main',head_sha:c.controlSha,
    event:'workflow_dispatch',conclusion:'success',actor:{login:'profitia'},triggering_actor:{login:'profitia'},run_attempt:2}
  const proof={schemaVersion:'2.0',scope:'EXACT_PROTECTED_SOURCE_VALIDATION',repository:REPOSITORY,workflow:WORKFLOW,
    targetEnvironment:'development',candidateSha:r.sourceSha,originalSourceSha:r.sourceSha,controlSha:c.controlSha,
    runId:run.id,candidatePr,runAttempt:run.run_attempt,controlPolicyDigest:'a'.repeat(64),
    protectedSourceReviewId:GV_01B_REVIEW_ID,protectedSourceReviewDigest:createHash('sha256').update(JSON.stringify(r)).digest('hex'),
    executionWorkspace:'ISOLATED_GIT_CHECKOUT',executionCheckoutSha:r.sourceSha,
    sourceInputVerifiedBeforeExecution:true,sourceInputVerifiedAfterExecution:true,
    install:'CLEAN_REGISTRY_IGNORE_SCRIPTS',credentialRemovedBeforeCandidateExecution:true,privatePackageArtifactsPublished:false,
    tests:'PASS',typecheck:'PASS',build:'PASS',productDeploymentPerformed:false,customerIdentityAdapterVerified:false}
  const options={expectedControlDigest:proof.controlPolicyDigest}
  assert.equal(assertProof(proof,run,r.sourceSha,run.workflow_id,options),proof)
  assert.throws(()=>assertProof({...proof,scope:'EXACT_SOURCE_VALIDATION'},run,r.sourceSha,run.workflow_id,options),/VALIDATION_PROVENANCE_MISMATCH/)
  assert.throws(()=>assertProof({...proof,runAttempt:1},run,r.sourceSha,run.workflow_id,options),/GV_01B_PROOF_IDENTITY_REJECTED/)
  assert.throws(()=>assertProof(proof,{...run,triggering_actor:{login:'other'}},r.sourceSha,run.workflow_id,options),/GV_01B_PROOF_IDENTITY_REJECTED/)
  assert.throws(()=>assertProof({...proof,protectedSourceReviewDigest:'0'.repeat(64)},run,r.sourceSha,run.workflow_id,options),/VALIDATION_PROVENANCE_MISMATCH/)

  const receiver={event:'pull_request',pull_requests:[{number:candidatePr,head:{sha:r.sourceSha},base:{ref:'main'}}]}
  const request=async url=>({data:url.endsWith('/heads/main')?{object:{sha:c.controlSha}}:url.includes('/files?')?files:candidate})
  await verifyGv01bProofTarget(proof,run,receiver,request)
  await assert.rejects(()=>verifyGv01bProofTarget({...proof,candidatePr:candidatePr+1},run,receiver,request),/GV_01B_PROOF_PR_REJECTED/)
  await assert.rejects(()=>verifyGv01bProofTarget(proof,run,receiver,async()=>({data:{object:{sha:other}}})),/SOURCE_AUTHORITY_ADVANCED/)
})

// Real synthetic Git history: provider base -> approved Source; independent
// accepted authority -> exact transport. No product source or hosted CI runs.
function legacyProviderMetadataFixture({recordEdit = () => {}, candidateEdit = () => {}} = {}) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'legacy-provider-metadata-')))
  const root = path.join(dir, 'authority'); fs.mkdirSync(root)
  const git = (args, options = {}) => execFileSync('git', args, {cwd: root, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'],
    env: {...process.env, GIT_AUTHOR_NAME: 'Synthetic CI', GIT_AUTHOR_EMAIL: 'ci@example.invalid', GIT_COMMITTER_NAME: 'Synthetic CI', GIT_COMMITTER_EMAIL: 'ci@example.invalid', ...options.env}, ...options}).trim()
  const write = (p, value) => {fs.mkdirSync(path.dirname(path.join(root, p)), {recursive: true}); fs.writeFileSync(path.join(root, p), value)}
  const file = 'apps/sg-runtime/lib/benchmark/provider-metadata-fixture.mjs'
  const registry = 'Canon/registries/controlled-source-admissions-v1.json'
  for (const p of ['Canon/registries/profitia-projects-v1.json', 'Canon/registries/current-architecture-baseline-v1.json']) write(p, fs.readFileSync(path.join(authorityRoot, p)))
  write(file, 'export const synthetic = "before"\n'); write(registry, '{"schemaVersion":"1.0","records":[]}\n')
  git(['init', '-q']); git(['add', '.']); git(['commit', '-qm', 'synthetic baseline']); const base = git(['rev-parse', 'HEAD'])
  write(file, 'export const synthetic = "approved"\n'); git(['add', '.']); git(['commit', '-qm', 'synthetic approved source'])
  const source = git(['rev-parse', 'HEAD']), blob = git(['rev-parse', source + ':' + file])
  git(['checkout', '-q', '--detach', base])
  const record = {id: 'SG2:synthetic-provider-metadata', status: 'ACTIVE', repository: REPOSITORY, actor: 'profitia', taskId: 'synthetic-provider-metadata',
    approvalRef: 'synthetic-local-test-only', targetEnvironment: 'development', scope: 'SOURCE_VALIDATION_ONLY', sourceSha: source, baseSha: base,
    validFrom: new Date(Date.now() - 60000).toISOString(), validUntil: new Date(Date.now() + 3600000).toISOString(),
    files: [{path: file, blob, mode: '100644', status: 'modified', projectKey: 'SG2', owner: 'SG Runtime', surfaceId: 'SG2-BASE-001'}]}
  recordEdit(record)
  write(registry, JSON.stringify({schemaVersion: '1.0', records: [record]})); write('docs/synthetic-authority.txt', 'already accepted authority change\n')
  git(['add', '.']); git(['commit', '-qm', 'synthetic authority with accepted record']); const control = git(['rev-parse', 'HEAD'])
  const index = path.join(dir, 'candidate.index'), env = {...process.env, GIT_INDEX_FILE: index}
  const indexGit = args => git(args, {env})
  indexGit(['read-tree', control]); indexGit(['update-index', '--add', '--cacheinfo', '100644,' + blob + ',' + file])
  candidateEdit({indexGit, file, blob, hash: bytes => git(['hash-object', '-w', '--stdin'], {input: bytes})})
  const tree = indexGit(['write-tree']), head = git(['commit-tree', tree, '-p', control, '-p', source, '-m', 'synthetic source-preserving transport'])
  fs.unlinkSync(index)
  const files = ref => git(['diff', '--name-status', '--no-renames', ref, head]).split('\n').filter(Boolean).map(line => {
    const [status, filename] = line.split('\t'); return {filename, status: ({A:'added',M:'modified',D:'removed',T:'changed'})[status], sha: status === 'D' ? '0'.repeat(40) : git(['rev-parse', head + ':' + filename])}
  })
  const providerFiles = files(base), physicalFiles = files(control)
  const candidate = {...pr(), id: 7001, number: 1550, changed_files: providerFiles.length, user: {login: 'profitia', id: 7},
    base: {...pr().base, sha: base, repo: {...pr().base.repo, id: 42}}, head: {...pr().head, sha: head, ref: 'sg2/synthetic-provider-metadata', repo: {...pr().head.repo, id: 42}}}
  const ctx = {...context(), controlSha: control}
  const calls = [], counts = new Map()
  const request = async endpoint => {
    calls.push(endpoint); const n = (counts.get(endpoint) ?? 0) + 1; counts.set(endpoint, n)
    if (endpoint === `repos/${REPOSITORY}/git/ref/heads/main`) return {data: {ref: 'refs/heads/main', object: {type: 'commit', sha: control}}}
    if (endpoint === `repos/${REPOSITORY}`) return {data: {id: 42, full_name: REPOSITORY, owner: {login: 'profitia', id: 7}}}
    const page = /\/files\?per_page=100&page=([1-4])$/.exec(endpoint)
    if (page) return {data: structuredClone(providerFiles.slice((+page[1] - 1) * 100, +page[1] * 100))}
    assert.equal(endpoint, `repos/${REPOSITORY}/pulls/1550`)
    return {data: structuredClone(candidate)}
  }
  return {dir, root, base, source, control, tree, head, blob, file, registry, record, candidate, ctx, providerFiles, physicalFiles, calls, counts, request,
    git, close: () => fs.rmSync(dir, {recursive: true, force: true})}
}
async function withLegacyProviderFixture(options, run) {
  const f = legacyProviderMetadataFixture(options), previous = process.env.SOURCE_ADMISSION_ID
  process.env.SOURCE_ADMISSION_ID = f.record.id
  try {return await run(f)} finally {if (previous === undefined) delete process.env.SOURCE_ADMISSION_ID; else process.env.SOURCE_ADMISSION_ID = previous; f.close()}
}

test('legacy provider metadata: exact Git reconciliation accounts for every accepted-authority-only path', async () => {
  await withLegacyProviderFixture({}, async f => {
    const answer = await resolveCandidateAdmission(f.ctx, '1550', f.head, f.request, f.root)
    assert.equal(answer.admission.kind, 'TRUSTED_RECORD'); assert.deepEqual(answer.admission.files, f.physicalFiles)
    assert.equal(answer.admission.providerMetadata.providerBaseSha, f.base)
    assert.equal(answer.admission.providerMetadata.effectiveBaseSha, f.control)
    assert.deepEqual(answer.admission.providerMetadata.acceptedAuthorityOnly.map(f => f.filename).sort(), [f.registry, 'docs/synthetic-authority.txt'].sort())
    assert.equal(f.counts.get(`repos/${REPOSITORY}/git/ref/heads/main`), 2)
    assert.equal(f.counts.get(`repos/${REPOSITORY}/pulls/1550`), 3)
    assert.equal(f.counts.get(`repos/${REPOSITORY}/pulls/1550/files?per_page=100&page=1`), 2)
    const candidateRoot = path.join(f.dir, 'candidate')
    f.git(['worktree', 'add', '--quiet', '--detach', candidateRoot, f.head])
    try {
      assertArchitectureCheckout(candidateRoot, f.head, answer.admission, f.root)
      assert.throws(() => assertArchitectureCheckout(candidateRoot, f.head, {...answer.admission, providerMetadata: {...answer.admission.providerMetadata, sourceAdmissionDigest: 'a'.repeat(64)}}, f.root), /SOURCE_ADMISSION_CHANGED_DURING_RESOLUTION/)
    } finally {f.git(['worktree', 'remove', '--force', candidateRoot])}
  })
})

test('legacy provider metadata: current-base LEGACY and NATIVE paths preserve their original resolution contract', async t => {
  for (const native of [false, true]) await t.test(native ? 'native current-base' : 'legacy current-base', () => withLegacyProviderFixture({recordEdit: r => {if (native) r.sdkIdentityBinding = {synthetic: true}}}, async f => {
    f.candidate.base.sha = f.control; f.candidate.changed_files = f.physicalFiles.length
    const request = endpoint => endpoint.includes('/files?') ? Promise.resolve({data: structuredClone(f.physicalFiles)}) : f.request(endpoint)
    const a = await resolveCandidateAdmission(f.ctx, '1550', f.head, request, f.root)
    assert.deepEqual(a.admission, {kind: 'TRUSTED_RECORD', recordId: f.record.id, actor: 'profitia', baseSha: f.control, files: f.physicalFiles})
    assert.equal(f.calls.length, 2, 'existing two PR metadata reads; no reconciliation calls')
  }))
  await t.test('native stale-base retains original denial', () => withLegacyProviderFixture({recordEdit: r => {r.sdkIdentityBinding = {synthetic: true}}}, async f => {
    await assert.rejects(() => resolveCandidateAdmission(f.ctx, '1550', f.head, f.request, f.root), /SOURCE_AUTHORITY_ADVANCED/)
    assert(!f.calls.some(c => c.endsWith('/git/ref/heads/main')))
  }))
})

test('legacy provider metadata: exact main, PR, repository, actor and complete-list fences fail closed', async t => {
  const cases = [
    ['main advanced on first read', (f, e, r, n) => {if (e.endsWith('/git/ref/heads/main')) r.data.object.sha = other}],
    ['main advanced on final read', (f, e, r, n) => {if (e.endsWith('/git/ref/heads/main') && n === 2) r.data.object.sha = other}],
    ['wrong main ref', (f, e, r) => {if (e.endsWith('/git/ref/heads/main')) r.data.ref = 'refs/tags/main'}],
    ['head changes on final PR read', (f, e, r, n) => {if (e.endsWith('/pulls/1550') && n === 3) r.data.head.sha = other}],
    ['PR number mismatch', (f, e, r) => {if (e.endsWith('/pulls/1550')) r.data.number++}],
    ['PR identity changes', (f, e, r, n) => {if (e.endsWith('/pulls/1550') && n === 3) r.data.id++}],
    ['actor changes', (f, e, r, n) => {if (e.endsWith('/pulls/1550') && n === 3) r.data.user.login = 'attacker'}],
    ['foreign repository ID', (f, e, r) => {if (e.endsWith('/pulls/1550')) r.data.head.repo.id++}],
    ['foreign target', (f, e, r) => {if (e.endsWith('/pulls/1550')) r.data.base.ref = 'staging'}],
    ['changed provider base', (f, e, r, n) => {if (e.endsWith('/pulls/1550') && n === 3) r.data.base.sha = f.control}],
    ['truncated provider list', (f, e, r) => {if (e.includes('/files?')) r.data.pop()}],
    ['duplicate provider list', (f, e, r) => {if (e.includes('/files?')) r.data[0] = r.data[1]}],
    ['changed provider list', (f, e, r, n) => {if (e.includes('/files?') && n === 2) r.data[0].sha = other}],
    ['forged accepted-authority extra', (f, e, r) => {if (e.includes('/files?')) r.data.find(x => x.filename === 'docs/synthetic-authority.txt').sha = other}],
    ['unexpected path', (f, e, r) => {if (e.includes('/files?')) r.data[0].filename = 'apps/sg-runtime/unapproved.mjs'}],
    ['rename metadata', (f, e, r) => {if (e.includes('/files?')) r.data[0].previous_filename = 'other.mjs'}],
    ['removed metadata', (f, e, r) => {if (e.includes('/files?')) r.data[0].status = 'removed'}],
    ['source revoked during resolution', (f, e, r, n) => {if (e.endsWith('/git/ref/heads/main') && n === 2) fs.writeFileSync(path.join(f.root, f.registry), JSON.stringify({schemaVersion:'1.0', records:[{...f.record,status:'REVOKED'}]}))}]
  ]
  for (const [name, mutate] of cases) await t.test(name, () => withLegacyProviderFixture({}, async f => {
    const request = async endpoint => {const result = await f.request(endpoint); mutate(f, endpoint, result, f.counts.get(endpoint)); return result}
    await assert.rejects(() => resolveCandidateAdmission(f.ctx, '1550', f.head, request, f.root))
  }))
  await t.test('unavailable independent main read', () => withLegacyProviderFixture({}, f => assert.rejects(() => resolveCandidateAdmission(f.ctx, '1550', f.head, async e => {if (e.endsWith('/git/ref/heads/main')) throw Error('unavailable'); return f.request(e)}, f.root))))
})

test('legacy provider metadata: unapproved physical changes and invalid admission never reconcile', async t => {
  const mutations = [
    ['additional physical path', x => x.indexGit(['update-index','--add','--cacheinfo','100644,'+x.blob+',apps/sg-runtime/unapproved.mjs'])],
    ['changed physical blob', x => x.indexGit(['update-index','--cacheinfo','100644,'+x.hash('unapproved bytes\n')+','+x.file])],
    ['deleted physical source', x => x.indexGit(['update-index','--force-remove',x.file])],
    ['physical mode drift', x => x.indexGit(['update-index','--cacheinfo','100755,'+x.blob+','+x.file])],
    ['physical rename', x => {x.indexGit(['update-index','--force-remove',x.file]); x.indexGit(['update-index','--add','--cacheinfo','100644,'+x.blob+',apps/sg-runtime/renamed.mjs'])}],
    ['accepted-authority extra overwritten', x => x.indexGit(['update-index','--cacheinfo','100644,'+x.blob+',docs/synthetic-authority.txt'])]
  ]
  for (const [name, candidateEdit] of mutations) await t.test(name, () => withLegacyProviderFixture({candidateEdit}, f => assert.rejects(() => resolveCandidateAdmission(f.ctx, '1550', f.head, f.request, f.root))))
  const records = [
    ['expired record', r => r.validUntil = new Date(Date.now()-1000).toISOString()],
    ['revoked record', r => r.status = 'REVOKED'], ['foreign actor', r => r.actor = 'attacker'],
    ['foreign repository', r => r.repository = 'other/repository'], ['foreign environment', r => r.targetEnvironment = 'staging'],
    ['source lineage mismatch', r => r.sourceSha = other], ['routing drift', r => r.files[0].owner = 'Foreign Owner']
  ]
  for (const [name, recordEdit] of records) await t.test(name, () => withLegacyProviderFixture({recordEdit}, f => assert.rejects(() => resolveCandidateAdmission(f.ctx, '1550', f.head, f.request, f.root))))
})

test('legacy provider metadata: current authority ancestry and continued validity are mandatory', async t => {
  await t.test('candidate omits a newer accepted main', () => withLegacyProviderFixture({}, async f => {
    fs.writeFileSync(path.join(f.root, 'docs/later-authority.txt'), 'new independent authority\n')
    f.git(['add', '.']); f.git(['commit', '-qm', 'later synthetic accepted main'])
    f.ctx.controlSha = f.git(['rev-parse', 'HEAD'])
    const request = async e => {const r = await f.request(e); if (e.endsWith('/git/ref/heads/main')) r.data.object.sha = f.ctx.controlSha; return r}
    await assert.rejects(() => resolveCandidateAdmission(f.ctx, '1550', f.head, request, f.root), /SOURCE_BASE_OR_LINEAGE_REJECTED/)
  }))
  await t.test('provider base is not trusted main history', () => withLegacyProviderFixture({}, async f => {
    f.candidate.base.sha = f.source
    await assert.rejects(() => resolveCandidateAdmission(f.ctx, '1550', f.head, f.request, f.root), /SOURCE_BASE_OR_LINEAGE_REJECTED/)
  }))
  await t.test('source symlink mode cannot reconcile', () => withLegacyProviderFixture({candidateEdit: x => x.indexGit(['update-index','--cacheinfo','120000,'+x.blob+','+x.file])}, f => assert.rejects(() => resolveCandidateAdmission(f.ctx, '1550', f.head, f.request, f.root), /SOURCE_GIT_DIFF_REJECTED/)))
  await t.test('source expires between independent reads', async child => {
    const now = Date.now(); child.mock.timers.enable({apis: ['Date'], now})
    await withLegacyProviderFixture({}, async f => {
      const request = async e => {const r = await f.request(e); if (e.endsWith('/git/ref/heads/main') && f.counts.get(e) === 2) child.mock.timers.setTime(now + 3600001); return r}
      await assert.rejects(() => resolveCandidateAdmission(f.ctx, '1550', f.head, request, f.root), /SOURCE_ADMISSION_EXPIRED/)
    })
  })
})

test('legacy provider proof: post-execution refs are independently fenced without credentials', async t => {
  await t.test('fresh public refs match the exact resolved source', () => withLegacyProviderFixture({}, async f => {
    const answer = await resolveCandidateAdmission(f.ctx, '1550', f.head, f.request, f.root)
    f.calls.length = 0; f.counts.clear()
    assert.equal(await verifyReconciledLegacyProofRefs({sha:f.head,controlSha:f.control,admission:answer.admission}, f.record, f.request), true)
    assert.deepEqual(f.calls, [`repos/${REPOSITORY}/git/ref/heads/main`,`repos/${REPOSITORY}/pulls/1550`,`repos/${REPOSITORY}/git/ref/heads/main`])
  }))
  for (const [name, mutate] of [
    ['main moved after tests', (e,r,n) => {if(e.endsWith('/git/ref/heads/main'))r.data.object.sha=other}],
    ['main moved while reading final HEAD', (e,r,n) => {if(e.endsWith('/git/ref/heads/main')&&n===2)r.data.object.sha=other}],
    ['HEAD moved after tests', (e,r) => {if(e.endsWith('/pulls/1550'))r.data.head.sha=other}],
    ['PR replaced after tests', (e,r) => {if(e.endsWith('/pulls/1550'))r.data.id++}],
    ['PR closed after tests', (e,r) => {if(e.endsWith('/pulls/1550'))r.data.state='closed'}],
    ['actor changed after tests', (e,r) => {if(e.endsWith('/pulls/1550'))r.data.user.login='foreign'}],
    ['repository changed after tests', (e,r) => {if(e.endsWith('/pulls/1550'))r.data.head.repo.id++}]
  ]) await t.test(name, () => withLegacyProviderFixture({}, async f => {
    const answer = await resolveCandidateAdmission(f.ctx, '1550', f.head, f.request, f.root);f.counts.clear()
    const request = async e => {const r=await f.request(e);mutate(e,r,f.counts.get(e));return r}
    await assert.rejects(() => verifyReconciledLegacyProofRefs({sha:f.head,controlSha:f.control,admission:answer.admission},f.record,request))
  }))
  await t.test('credential-bearing proof phase performs no public request', () => withLegacyProviderFixture({}, async f => {
    const answer=await resolveCandidateAdmission(f.ctx,'1550',f.head,f.request,f.root),old=process.env.GH_TOKEN
    try{process.env.GH_TOKEN='synthetic-present-not-a-credential';await assert.rejects(()=>verifyReconciledLegacyProofRefs({sha:f.head,controlSha:f.control,admission:answer.admission},f.record,()=>assert.fail('no I/O with credentials')),/CREDENTIAL_PRESENT_IN_EXECUTION_PHASE/)}
    finally{if(old===undefined)delete process.env.GH_TOKEN;else process.env.GH_TOKEN=old}
  }))
  await t.test('unreconciled LEGACY and NATIVE keep their no-public-read path', async () => {
    for(const record of [undefined,{sdkIdentityBinding:{synthetic:true}}])assert.equal(await verifyReconciledLegacyProofRefs({admission:{kind:'TRUSTED_RECORD'}},record,()=>assert.fail('unchanged path must not read')),false)
  })
  await t.test('default public client has fixed endpoints, timeout and no Authorization', async child => withLegacyProviderFixture({}, async f => {
    const answer=await resolveCandidateAdmission(f.ctx,'1550',f.head,f.request,f.root),calls=[]
    child.mock.method(globalThis,'fetch',async(url,options)=>{
      assert(url.startsWith('https://api.github.com/repos/profitia/SG-dev/'));assert.equal(options.redirect,'error');assert(options.signal instanceof AbortSignal)
      assert(!Object.keys(options.headers).some(k=>k.toLowerCase()==='authorization'));assert.equal(options.headers['Cache-Control'],'no-cache');calls.push(url)
      const endpoint=url.slice('https://api.github.com/'.length),r=await f.request(endpoint);return new Response(JSON.stringify(r.data),{status:200})
    })
    assert.equal(await verifyReconciledLegacyProofRefs({sha:f.head,controlSha:f.control,admission:answer.admission},f.record),true);assert.equal(calls.length,3)
  }))
  await t.test('unavailable public ref never falls back to a token', async child => withLegacyProviderFixture({}, async f => {
    const answer=await resolveCandidateAdmission(f.ctx,'1550',f.head,f.request,f.root)
    child.mock.method(globalThis,'fetch',async()=>new Response('{}',{status:403}))
    await assert.rejects(()=>verifyReconciledLegacyProofRefs({sha:f.head,controlSha:f.control,admission:answer.admission},f.record),/SOURCE_PUBLIC_REF_UNAVAILABLE/)
  }))
  await t.test('oversized public response fails closed', async child => withLegacyProviderFixture({}, async f => {
    const answer=await resolveCandidateAdmission(f.ctx,'1550',f.head,f.request,f.root)
    child.mock.method(globalThis,'fetch',async()=>new Response('x'.repeat(512*1024+1),{status:200}))
    await assert.rejects(()=>verifyReconciledLegacyProofRefs({sha:f.head,controlSha:f.control,admission:answer.admission},f.record),/SOURCE_PUBLIC_REF_RESPONSE_REJECTED/)
  }))
  // The actual emitter must await this guard before touching proof.json and
  // repeat immutable source/execution checks after the asynchronous reads.
  const source=fs.readFileSync(path.join(authorityRoot,'scripts/governance/controlled-package-ci.mjs'),'utf8'),body=source.slice(source.indexOf('async function proof() {'))
  const guard=body.indexOf('await verifyReconciledLegacyProofRefs(state, sourceRecord)'),write=body.indexOf("fs.writeFileSync(path.join(directory,'proof.json')")
  assert(guard>0&&guard<write);assert(body.indexOf('const fresh = checkCandidate()',guard)<write)
  assert(body.indexOf('assertPristineSourceInput(candidateRoot(),state.sha)',guard)<write)
  assert(body.indexOf('assertExecutionCheckout(process.env.EXECUTION_ROOT,candidateRoot(),state,process.env.RUNNER_TEMP)',guard)<write)
})
