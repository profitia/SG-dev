import {createHistoricalGitReader} from '../../architecture-lab/test/immutable-git-reader.mjs'
import {recurringSourcePredecessor} from '../../architecture-lab/private-recurring-source.mjs'
import {acceptedSdkSource,sdkContinuationPredecessor} from '../../../packages/platform-contracts/test/organisation-sdk-compatibility.mjs'
import {createM2AcceptedSourceReader} from './assistant-m2-source-view.mjs'
import {assistantM2Predecessor} from './assistant-m2-integrity.mjs'
import {assistantEcrPredecessor,ECR_ADDITIONS} from './assistant-ecr-integrity.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import test from 'node:test'
import {posix} from 'node:path'
import { OPERATION_CONTRACT, operationSourceDigest } from '@profitia/platform-contracts/operation-context'
import { operationSourceDigest as sourceDigest } from '../../../packages/platform-contracts/src/operation-context.mjs'
const receipt = JSON.parse(fs.readFileSync(new URL('../operation-integration.json', import.meta.url)))
const sdkContinuationRoot=new URL('../../../',import.meta.url),sdkContinuationCurrent=p=>fs.readFileSync(new URL(p,sdkContinuationRoot)),sdkContinuationHistory=createHistoricalGitReader(sdkContinuationRoot, {readAuthority: true})
const organisationSourceView=sdkContinuationPredecessor(JSON.parse(sdkContinuationCurrent('apps/sg-runtime/operation-integration.json')),sdkContinuationCurrent,sdkContinuationHistory)
const recurring=recurringSourcePredecessor(organisationSourceView?.previousBytes??sdkContinuationCurrent,sdkContinuationHistory)
const currentRecurring=organisationSourceView?.currentSdkContext?recurringSourcePredecessor(sdkContinuationCurrent,sdkContinuationHistory):recurring
const reservation=recurringSourcePredecessor(sdkContinuationCurrent,sdkContinuationHistory)?.reservation?.manifest
test('explicit consumer binds exact implemented contract and installed/source digest without enabling live deployment', async () => {
  const current=receipt.oilAutonomousReportCompatibility??receipt.assistantM1SourceCompatibility,contract=receipt.oilAutonomousReportCompatibility?receipt.contract:current.rootContract,producer=receipt.oilAutonomousReportCompatibility?current.producer:current.rootProducer
  assert.equal(receipt.projectKey, 'SG2')
  assert.equal(receipt.scope, 'ISOLATED_OPERATION_INTEGRATION_ONLY')
  assert.equal(contract.id, OPERATION_CONTRACT.id)
  assert.equal(contract.version, OPERATION_CONTRACT.version)
  assert.equal(contract.implementation, OPERATION_CONTRACT.implementation)
  assert.equal(acceptedSdkSource().sdkDigests.operationSourceDigest, await operationSourceDigest())
  assert.equal(await operationSourceDigest(), await sourceDigest())
  assert.equal(receipt.liveRouteUsesContract, false)
  assert.equal(receipt.automaticProductDeployment, false)
  assert.equal(producer.projectKey, 'ARCHITECTURE')
  assert.match(producer.sourceSha, /^[a-f0-9]{40}$/)
  const source = createHash('sha256')
  for (const file of ['src/operation-context.mjs','src/operation-context.d.mts','src/request-operations.mjs','src/request-operations.d.mts','migrations/access/017-additional-request-operations.sql','src/supplier-location.mjs','src/supplier-location.d.mts','migrations/access/019-supplier-location-operations.sql','src/assistant-usage.mjs','src/assistant-usage.d.mts']) source.update(execFileSync('git', ['show', producer.sourceSha + ':packages/platform-contracts/' + file]))
  assert.equal(source.digest('hex'), contract.sourceDigest, 'Recorded producer SHA must contain the exact accepted implementation')
})


test('candidate16 acceptance preserves the exact previous receipts and has no runtime grants or paid effect', async () => {
  const accepted=receipt.supplierLocationSourceCompatibility,current=receipt.platform125SourceCompatibility
  assert.equal(accepted.platformVersion,'1.24.0');assert.equal(accepted.rootImplementation,'1.0.0-candidate.16')
  assert.equal(current.previousRootAcceptance.producer.sourceSha,'88c3337d943fa3893f2f357bb11b78c565e50047')
  assert.equal(current.previousRootAcceptance.contract.sourceDigest,'9fe1ee707bb5510e66cbe9470ba970de177f8a6fe4533470f771af88d68bf728')
  const before=JSON.parse(execFileSync('git',['show',accepted.previousReceiptSourceSha+':apps/sg-runtime/operation-integration.json'],{encoding:'utf8'}))
  assert.deepEqual(accepted.previousRootAcceptance,{contract:before.contract,producer:before.producer})
  for(const[key,value]of Object.entries(before))assert.deepEqual(['contract','producer'].includes(key)?accepted.previousRootAcceptance[key]:receipt[key],value,key)
  assert.deepEqual(accepted.supportedOperations,{'supplier.location.read':'READ','supplier.location.write':'WRITE','supplier.location.sync':'REQUEST_COMPUTE','supplier.location.geocode':'REQUEST_EXTERNAL'})
  assert.equal(accepted.feature,'supplier_report');assert.equal(accepted.product,'SUPPLIER_INTELLIGENCE')
  assert.equal(accepted.defaultPaidGeocodingAllowance,0);assert.equal(accepted.organisationOwnsLocations,true);assert.equal(accepted.userAttributionDoesNotGrantOwnership,true)
  for(const flag of ['sql019Installed','defaultOperationGrantsAdded','supplierLocationRoutesActivated','organisationLocationPersistenceAdopted','paidGeocodingEnabled','runtimeRoleOrGrantChanged','productDeploymentPerformed'])assert.equal(accepted[flag],false,flag)
  assert.deepEqual(receipt.operations,before.operations,'Contract recognition never adds a runtime operation grant')
  const root=new URL('../../../packages/platform-contracts/',import.meta.url)
  for(const[path,digest]of Object.entries(accepted.sourceDigests)){
    assert.equal(createHash('sha256').update(execFileSync('git',['show',current.previousRootAcceptance.producer.sourceSha+':packages/platform-contracts/'+path])).digest('hex'),digest,path)
    assert.equal(createHash('sha256').update(execFileSync('git',['show',current.previousRootAcceptance.producer.sourceSha+':packages/platform-contracts/'+path])).digest('hex'),digest,path)
  }
  for(const[path,digest]of Object.entries(accepted.applicationSourceDigests))assert.equal(createHash('sha256').update(execFileSync('git',['show',current.previousReceiptSourceSha+':apps/sg-runtime/'+path])).digest('hex'),digest,path)
  for(const record of ['categoryShellAdoption','categoryIngressAdoption'])for(const[path,digest]of Object.entries(receipt[record].sourceDigests)){
    const previousBytes=execFileSync('git',['show',accepted.previousReceiptSourceSha+':apps/sg-runtime/'+path])
    assert.equal(createHash('sha256').update(previousBytes).digest('hex'),digest,record+':'+path)
  }
  const sdkModules={'operation-context':['operationSourceDigest'],'private-operation-host':['privateOperationHostSourceDigest'],'request-ledger':['requestLedgerSourceDigest','externalRequestSchemaDigest'],'delegated-job':['delegatedJobSourceDigest'],'request-continuation':['requestContinuationSourceDigest'],'request-inspection':['requestInspectionSourceDigest'],'request-work':['requestWorkSourceDigest'],'request-operations':['requestOperationsSourceDigest','additionalRequestSchemaDigest'],'external-call':['externalCallSourceDigest','publicWebTransportSchemaDigest'],'supplier-location':['supplierLocationSchemaDigest']}
  for(const[module,names]of Object.entries(sdkModules)){const sdk=await import('@profitia/platform-contracts/'+module);for(const name of names)assert.equal(await sdk[name](),(acceptedSdkSource().sdkDigests[name]??receipt.oilAutonomousReportCompatibility?.sdkDigests[name]??receipt.assistantM1SourceCompatibility?.sdkDigests[name]??receipt.sourceHubMarketSymbolCompatibility?.sdkDigests[name]??receipt.sourceHubApiPathCompatibility?.sdkDigests[name]??receipt.freshPostfetchCompatibility?.sdkDigests[name]??receipt.sourceLeaseClockCompatibility?.sdkDigests[name]??receipt.settledExternalFailureCompatibility?.sdkDigests[name]??receipt.diagnosticTelemetryAdoption.sdkDigests[name]),name)}
  assert.equal(accepted.sdkDigests.supplierLocationSchemaDigest,'34ec633dbf38dfffd6b3954ae79b0ef6f771d75ad8f0443882be71ca78b084e5')
})


test('P1B accepts exact1.25 source while preserving all1.24 history and legacy defaults',async()=>{
 const accepted=receipt.platform125SourceCompatibility
 assert.equal(accepted.platformVersion,'1.25.0');assert.equal(accepted.rootImplementation,OPERATION_CONTRACT.implementation);assert.equal(accepted.defaultHostVersion,'1.11.0')
 assert.equal(receipt.accountRecheckSourceCompatibility.previousRootAcceptance.producer.sourceSha,'f35c82b6d9d39720c04b4df2c6f0042f5379982a')
 const previousBytes=execFileSync('git',['show',accepted.previousReceiptSourceSha+':apps/sg-runtime/operation-integration.json'])
 assert.equal(createHash('sha256').update(previousBytes).digest('hex'),accepted.previousReceiptSha256)
 const previous=JSON.parse(previousBytes)
 for(const[key,value]of Object.entries(previous))assert.deepEqual(['contract','producer'].includes(key)?accepted.previousRootAcceptance[key]:receipt[key],value,key)
 const root=new URL('../../../packages/platform-contracts/',import.meta.url)
 assert.equal(JSON.parse(fs.readFileSync(new URL('package.json',root))).version,acceptedSdkSource().platformVersion??recurring?.manifest.platformVersion??(receipt.oilAutonomousReportCompatibility??receipt.sourceHubMarketSymbolCompatibility??receipt.sourceHubApiPathCompatibility??receipt.freshPostfetchCompatibility??receipt.sourceLeaseClockCompatibility??receipt.settledExternalFailureCompatibility??receipt.freshPerformanceRecovery).platformVersion)
 const host=await import('@profitia/platform-contracts/private-operation-host')
 assert.equal(host.PRIVATE_OPERATION_HOST_CONTRACT.version,'1.11.0');assert.equal(host.SUPPLIER_LOCATION_HOST_CONTRACT.version,'1.12.0')
 for(const[path,digest]of Object.entries(receipt.accountRecheckSourceCompatibility.sourceDigests))assert.equal(createHash('sha256').update(execFileSync('git',['show',receipt.accountRecheckSourceCompatibility.producer.sourceSha+':packages/platform-contracts/'+path])).digest('hex'),digest,'historical producer '+path)
 let acceptedSourceReader
 const readAcceptedSource = input => (acceptedSourceReader ??= createM2AcceptedSourceReader())(input)
 for(const[path,digest]of Object.entries({...receipt.accountRecheckSourceCompatibility.sourceDigests,...receipt.krsSoapSourceCompatibility.sourceDigests,...receipt.unmeteredSourceCompatibility.sourceDigests,...receipt.formReportSourceCompatibility.sourceDigests,...receipt.requestQuotaSourceCompatibility.sourceDigests,...receipt.nativeSqlRoundtripAdoption.sourceDigests,...receipt.diagnosticTelemetryAdoption.sourceDigests,...(receipt.xrayPlatform130CiClosureCompatibility??receipt.xrayPlatform130SourceCompatibility).sourceDigests,...receipt.appshellXraySourceCompatibility.sourceDigests,...receipt.freshPerformanceRecovery.sourceDigests,...receipt.settledExternalFailureCompatibility?.sourceDigests,...receipt.sourceLeaseClockCompatibility?.sourceDigests,...receipt.freshPostfetchCompatibility?.sourceDigests,...receipt.sourceHubApiPathCompatibility?.sourceDigests,...receipt.sourceHubMarketSymbolCompatibility?.sourceDigests,...receipt.assistantM1SourceCompatibility?.sourceDigests,...receipt.oilAutonomousReportCompatibility?.sourceDigests,...receipt.oilAutonomousReportCompatibility?.testSourceDigests}))assert.equal(createHash('sha256').update(readAcceptedSource(new URL(path,root))).digest('hex'),digest,path)
 for(const[path,digest]of Object.entries(receipt.accountRecheckSourceCompatibility.applicationSourceDigests))assert.equal(createHash('sha256').update(execFileSync('git',['show',receipt.krsSoapSourceCompatibility.previousReceiptSourceSha+':'+posix.normalize('apps/sg-runtime/'+path)])).digest('hex'),digest,'historical receiver '+path)
 for(const[path,digest]of Object.entries({...receipt.accountRecheckSourceCompatibility.applicationSourceDigests,...receipt.krsSoapSourceCompatibility.applicationSourceDigests,...receipt.assistantAvatarSourceCompatibility.applicationSourceDigests,...receipt.unmeteredSourceCompatibility.applicationSourceDigests,...receipt.formReportSourceCompatibility.applicationSourceDigests,...receipt.requestQuotaSourceCompatibility.applicationSourceDigests,...receipt.benchmarkPresentationSourceCompatibility.applicationSourceDigests,...receipt.nativeSqlRoundtripAdoption.applicationSourceDigests,...receipt.diagnosticTelemetryAdoption.applicationSourceDigests,...receipt.appShellSourceCompatibility.applicationSourceDigests,...receipt.assistantWidgetSourceCompatibility.applicationSourceDigests,...receipt.adpPresentationSourceCompatibility.applicationSourceDigests,...receipt.integratedBuyerJourneySourceCompatibility.applicationSourceDigests,...receipt.xrayPlatform130CiClosureCompatibility.applicationSourceDigests,...receipt.appshellXraySourceCompatibility.applicationSourceDigests,...receipt.freshPerformanceRecovery.applicationSourceDigests,...(receipt.xrayPlatform130CiClosureCompatibility??receipt.xrayPlatform130SourceCompatibility).applicationSourceDigests,...receipt.appshellXraySourceCompatibility.applicationSourceDigests,...receipt.freshPerformanceRecovery.applicationSourceDigests,...receipt.xraySearchBoundaryConsolidation?.applicationSourceDigests,...receipt.settledExternalFailureCompatibility?.applicationSourceDigests,...receipt.sourceLeaseClockCompatibility?.applicationSourceDigests,...receipt.freshPostfetchCompatibility?.applicationSourceDigests,...receipt.pciLiveAcceptanceStabilization?.applicationSourceDigests,...receipt.pciMain800IntegrityCompatibility?.applicationSourceDigests,...receipt.bqlPciFirstSourceCompatibility?.applicationSourceDigests,...receipt.bqlLiveAcceptanceCompatibility?.applicationSourceDigests,...receipt.pciSmartPreparationCompatibility?.applicationSourceDigests,...receipt.pciSmartResultingMainScopeCompatibility?.applicationSourceDigests,...receipt.fullUiParityAdoption?.applicationSourceDigests,...receipt.pciSmartInputCorrective?.applicationSourceDigests,...receipt.xrayStyleIsolationContinuation?.applicationSourceDigests,...receipt.sentryObservabilityCompatibility?.applicationSourceDigests,...receipt.marketHistoryIngestionCompatibility?.applicationSourceDigests,...receipt.productAnalyticsMainCompatibility?.applicationSourceDigests,...receipt.xrayAppShellPresentation?.applicationSourceDigests,...receipt.appShellFourCardCascade?.applicationSourceDigests,...receipt.d1AuditReaderPreparation?.applicationSourceDigests,...receipt.productAnalyticsStageOneCompatibility?.applicationSourceDigests,...receipt.productAnalyticsStageOnePrivacyCompatibility?.applicationSourceDigests,...receipt.productAnalyticsMonitoringCompatibility?.applicationSourceDigests,...receipt.appShellAssistantOwnership?.applicationSourceDigests,...receipt.sourceHubApiPathCompatibility?.applicationSourceDigests,...receipt.finderMetadataSingleFlight?.applicationSourceDigests,...receipt.finderMetadataDictionaryLookups?.applicationSourceDigests,...receipt.finderMetadataRequestPacing?.applicationSourceDigests,...receipt.sourceHubMarketSymbolCompatibility?.applicationSourceDigests,...receipt.assistantM1SourceCompatibility?.applicationSourceDigests,...receipt.assistantM1RuntimeSourceCompatibility?.applicationSourceDigests,...receipt.assistantM1ChartContextCorrective?.applicationSourceDigests,...receipt.oilAutonomousReportCompatibility?.applicationSourceDigests}))assert.equal(createHash('sha256').update(readAcceptedSource(new URL('../'+path,import.meta.url))).digest('hex'),digest,path)
 for(const flag of['supplierLocationBusinessAdopted','locationAdmissionOptedIn','sql020Installed','liveGrantsChanged','productDeploymentPerformed'])assert.equal(accepted[flag],false,flag)
})


test('account revalidation compatibility preserves the complete historical receipt and leaves SG2 opt-in closed',async()=>{
 const a=receipt.accountRecheckSourceCompatibility,bytes=execFileSync('git',['show',a.previousReceiptSourceSha+':apps/sg-runtime/operation-integration.json']);assert.equal(createHash('sha256').update(bytes).digest('hex'),a.previousReceiptSha256)
 for(const [key,value] of Object.entries(JSON.parse(bytes)))assert.deepEqual(['contract','producer'].includes(key)?a.previousRootAcceptance[key]:receipt[key],value,key)
 assert.equal(a.accountRevalidationOptedIn,false);assert.equal(a.liveGrantsChanged,false);assert.equal(a.productDeploymentPerformed,false)
 const host=await import('@profitia/platform-contracts/private-operation-host');assert.equal(host.PRIVATE_OPERATION_HOST_CONTRACT.version,'1.11.0');assert.equal(host.NATIVE_ACCOUNT_RECHECK_HOST_CONTRACT.version,'1.13.0')
})


test('optional SOAP source compatibility preserves all prior acceptance and activates no SG2 feature',()=>{
 const c=receipt.krsSoapSourceCompatibility,bytes=execFileSync('git',['show',c.previousReceiptSourceSha+':apps/sg-runtime/operation-integration.json'])
 assert.equal(createHash('sha256').update(bytes).digest('hex'),c.previousReceiptSha256)
 for(const[k,v]of Object.entries(JSON.parse(bytes)))assert.deepEqual(['contract','producer'].includes(k)?receipt.unmeteredSourceCompatibility.previousRootAcceptance[k]:receipt[k],v,k)
 for(const[file,digest]of Object.entries(c.sourceDigests))assert.equal(createHash('sha256').update(execFileSync('git',['show',c.producerSourceSha+':packages/platform-contracts/'+file])).digest('hex'),digest,file)
 for(const key of ['soapTransportAdopted','sql021Installed','krsOrGusAdopted','liveGrantsChanged','productDeploymentPerformed'])assert.equal(c[key],false,key)
})


test('explicit1.27 source compatibility preserves complete history and activates no SG2 unmetered provider',async()=>{
 const a=receipt.unmeteredSourceCompatibility,bytes=execFileSync('git',['show',a.previousReceiptSourceSha+':apps/sg-runtime/operation-integration.json'])
 assert.equal(createHash('sha256').update(bytes).digest('hex'),a.previousReceiptSha256)
 for(const[k,v]of Object.entries(JSON.parse(bytes)))assert.deepEqual(['contract','producer'].includes(k)?a.previousRootAcceptance[k]:receipt[k],v,k)
 assert.equal(a.platformVersion,'1.27.0');assert.equal(a.unmeteredSourceOptedIn,false);assert.equal(a.sql024Installed,false);assert.equal(a.liveGrantsChanged,false);assert.equal(a.productDeploymentPerformed,false)
 for(const[file,digest]of Object.entries(a.sourceDigests))assert.equal(createHash('sha256').update(execFileSync('git',['show',a.producer.sourceSha+':packages/platform-contracts/'+file])).digest('hex'),digest,file)
 const m=await import('@profitia/platform-contracts/platform-ingestion');assert.equal(await m.unmeteredSourceSchemaDigest(),a.sdkDigests.unmeteredSourceSchemaDigest)
})


test('optional report-admission source recognition leaves SG2 human authorization and runtimes unchanged',async()=>{
 const a=receipt.formReportSourceCompatibility,bytes=execFileSync('git',['show',a.previousReceiptSourceSha+':apps/sg-runtime/operation-integration.json']);
 assert.equal(createHash('sha256').update(bytes).digest('hex'),a.previousReceiptSha256);
 for(const[k,v]of Object.entries(JSON.parse(bytes)))assert.deepEqual(['contract','producer'].includes(k)?a.previousRootAcceptance[k]:receipt[k],v,k);
 for(const[file,digest]of Object.entries(a.sourceDigests))assert.equal(createHash('sha256').update(execFileSync('git',['show',receipt.requestQuotaSourceCompatibility.previousReceiptSourceSha+':packages/platform-contracts/'+file])).digest('hex'),digest,file);
 for(const key of['reportAdmissionOptedIn','sql025Installed','liveGrantsChanged','productDeploymentPerformed'])assert.equal(a[key],false,key);
 assert.equal(a.defaultHumanReauthorizationPreserved,true);
});

test('SRM request-quota source extension preserves all SG2 history and keeps forecast and discovery opt-in closed',async()=>{
 const a=receipt.requestQuotaSourceCompatibility,bytes=execFileSync('git',['show',a.previousReceiptSourceSha+':apps/sg-runtime/operation-integration.json'])
 assert.equal(createHash('sha256').update(bytes).digest('hex'),a.previousReceiptDigest)
 for(const[k,v]of Object.entries(JSON.parse(bytes)))assert.deepEqual(['contract','producer'].includes(k)?a.previousRootAcceptance[k]:receipt[k],v,k)
 for(const flag of ['requestQuotaOptIn','forecastQuotaChanged','sql027Installed','liveGrantsChanged','productDeploymentPerformed'])assert.equal(a[flag],false,flag)
 for(const[path,digest]of Object.entries(a.sourceDigests))assert.equal(createHash('sha256').update(execFileSync('git',['show',a.producer.sourceSha+':packages/platform-contracts/'+path])).digest('hex'),digest,path)
 const ledger=await import('@profitia/platform-contracts/request-ledger')
 assert.throws(()=>ledger.createRequestLedger({binding:{},schemaDigest:'a'.repeat(64),operation:'forecast.request',quotaSchemaDigest:a.sdkDigests.requestQuotaSchemaDigest}),TypeError)
 assert.throws(()=>ledger.createRequestLedger({binding:{},schemaDigest:'a'.repeat(64),operation:'benchmark.discovery.request',externalSchemaDigest:'a'.repeat(64),operationSchemaDigest:'b'.repeat(64),quotaSchemaDigest:a.sdkDigests.requestQuotaSchemaDigest}),TypeError)
})


test('Benchmark presentation renews the current receiver closure without rewriting acceptance or changing backend sources', () => {
  const current = receipt.benchmarkPresentationSourceCompatibility
  const beforeBytes = execFileSync('git', ['show', current.previousReceiptSourceSha + ':apps/sg-runtime/operation-integration.json'])
  assert.equal(createHash('sha256').update(beforeBytes).digest('hex'), current.previousReceiptSha256)
  for (const [key, value] of Object.entries(JSON.parse(beforeBytes))) assert.deepEqual(['contract','producer'].includes(key)?receipt.oilAutonomousReportCompatibility.previousRootAcceptance[key]:receipt[key], value, key)
  assert.equal(current.taskId, 'SG2-BENCHMARK-MAGICPATH-1TO1-20261025')
  assert.equal(current.scope, 'PRESENTATION_ONLY')
  assert.equal(current.targetEnvironment, 'development')
  for (const flag of ['apiContractChanged', 'providerRequestsChanged', 'forecastMathematicsChanged', 'operationGrantsChanged', 'schemaChanged', 'productDeploymentPerformed']) assert.equal(current[flag], false, flag)
  assert.equal(current.oilRestrictionPreserved, true)
  assert.equal(current.design.finderRevision, '463982323726172160')
  assert.equal(current.design.canonRevision, '464039002702499840')
  let acceptedSourceReader
  const readAcceptedSource = input => (acceptedSourceReader ??= createM2AcceptedSourceReader())(input)
  for (const [path, digest] of Object.entries(current.applicationSourceDigests)) {
    const bytes=receipt.nativeSqlRoundtripAdoption.applicationSourceDigests[path]
      ?execFileSync('git',['show',receipt.nativeSqlRoundtripAdoption.previousReceiptSourceSha+':apps/sg-runtime/'+path])
      :receipt.integratedBuyerJourneySourceCompatibility.changedApplicationFiles.includes(path)
      ?execFileSync('git',['show',receipt.integratedBuyerJourneySourceCompatibility.previousReceiptSourceSha+':'+posix.normalize('apps/sg-runtime/'+path)])
      :receipt.appshellXraySourceCompatibility.changedApplicationFiles.includes(path)
      ?execFileSync('git',['show',receipt.appshellXraySourceCompatibility.previousReceiptSourceSha+':'+posix.normalize('apps/sg-runtime/'+path)])
      :receipt.productAnalyticsMainCompatibility?.applicationSourceDigests[path]
      ?execFileSync('git',['show',receipt.productAnalyticsMainCompatibility.sharedBaselineSourceSha+':'+posix.normalize('apps/sg-runtime/'+path)])
      :receipt.marketHistoryIngestionCompatibility?.applicationSourceDigests[path]
      ?execFileSync('git',['show',receipt.marketHistoryIngestionCompatibility.previousReceiptSourceSha+':'+posix.normalize('apps/sg-runtime/'+path)])
      :receipt.sentryObservabilityCompatibility?.applicationSourceDigests[path]
      ?execFileSync('git',['show',receipt.sentryObservabilityCompatibility.previousReceiptSourceSha+':'+posix.normalize('apps/sg-runtime/'+path)])
      :receipt.xrayStyleIsolationContinuation?.applicationSourceDigests[path]
      ?execFileSync('git',['show',receipt.xrayStyleIsolationContinuation.previousReceiptSourceSha+':'+posix.normalize('apps/sg-runtime/'+path)])
      :receipt.assistantM1ChartContextCorrective?.sourceDigests[posix.normalize('apps/sg-runtime/'+path)]
      ?execFileSync('git',['show',receipt.assistantM1ChartContextCorrective.previousReceiptSourceSha+':'+posix.normalize('apps/sg-runtime/'+path)])
      :receipt.assistantM1RuntimeSourceCompatibility?.consumerSourceDigests[posix.normalize('apps/sg-runtime/'+path)]
      ?execFileSync('git',['show',receipt.assistantM1RuntimeSourceCompatibility.previousReceiptSourceSha+':'+posix.normalize('apps/sg-runtime/'+path)])
      :readAcceptedSource(new URL('../'+path,import.meta.url))
    const observed = createHash('sha256').update(bytes).digest('hex')
    assert.equal(observed, digest, path)
    assert.notEqual(createHash('sha256').update('changed-content').digest('hex'), digest, path)
  }
  const repository = new URL('../../../', import.meta.url)
  const readCurrent=file=>fs.readFileSync(new URL(file,repository)),historical=(sha,file)=>execFileSync('git',['show',sha+':'+file],{cwd:repository})
  const ecr=assistantEcrPredecessor(readCurrent,historical)
  const ecrAddedBoundaryFiles=ecr?ECR_ADDITIONS:[]
  for(const file of ecrAddedBoundaryFiles)assert(Object.hasOwn(ecr.manifest.sourceDigests,file))
  const m2=assistantM2Predecessor(readCurrent,historical)
  assert(m2,'Exact M2 source closure is required before extending the historical inventory')
  const m2AddedBoundaryFiles=['apps/sg-runtime/deployment/assistant-m2-targets.json']
  for(const file of m2AddedBoundaryFiles)assert(Object.hasOwn(m2.manifest.sourceDigests,file))
  for (const path of current.unchangedSourceBoundaries) {
    const paths = execFileSync('git', ['ls-tree', '-r', '--name-only', current.previousReceiptSourceSha, '--', path], { encoding: 'utf8', cwd: repository }).trim().split('\n').filter(Boolean)
    assert(paths.length > 0, path)
    const currentPaths = [...new Set([...execFileSync('git', ['ls-files', '--', path], { encoding: 'utf8', cwd: repository }).trim().split('\n').filter(Boolean),...execFileSync('git',['ls-files','--others','--exclude-standard','--',path],{encoding:'utf8',cwd:repository}).trim().split('\n').filter(Boolean)])].sort()
    const additions=[...(receipt.assistantM1ChartContextCorrective?.addedBoundaryFiles??[]),...(receipt.assistantM1RuntimeSourceCompatibility?.addedBoundaryFiles??[]),...(receipt.appShellFourCardCascade?.addedBoundaryFiles??[]),...Object.keys(receipt.productAnalyticsMainCompatibility?.sourceDigests??{}).filter(file=>{try{execFileSync('git',['cat-file','-e',receipt.productAnalyticsMainCompatibility.sharedBaselineSourceSha+':'+file],{stdio:'pipe'});return false}catch{return true}}),...Object.keys(receipt.bqlPciFirstSourceCompatibility?.sourceDigests??{}).filter(file=>{try{execFileSync('git',['cat-file','-e',receipt.bqlPciFirstSourceCompatibility.previousReceiptSourceSha+':'+file],{stdio:'pipe'});return false}catch{return true}}),...receipt.appShellSourceCompatibility.addedBoundaryFiles,...receipt.integratedBuyerJourneySourceCompatibility.addedBoundaryFiles,...receipt.appshellXraySourceCompatibility.addedBoundaryFiles].filter(file=>file.startsWith(path+'/'))
    const historicalExpectedPaths=[...paths,...additions,...m2AddedBoundaryFiles.filter(file=>file.startsWith(path+'/')),...ecrAddedBoundaryFiles.filter(file=>file.startsWith(path+'/')),...(currentRecurring?.currentManifest?.addedPaths??currentRecurring?.manifest.addedPaths??[]).filter(file=>file.startsWith(path+'/'))]
    // Only separately authenticated current SDK inputs may extend this frozen
    // historical inventory. Unlisted on-disk files still fail the comparison.
    const reviewedCurrentPaths=(currentRecurring?.currentSdkContext?['apps/sg-runtime/lib/benchmark/discovery-continuity.ts']:[]).filter(file=>file.startsWith(path+'/')&&!historicalExpectedPaths.includes(file))
    for(const file of reviewedCurrentPaths){
      assert(Object.hasOwn(currentRecurring.currentSdkContext.currentSourceDigests,file),'declared current continuity input')
      assert.equal(execFileSync('git',['ls-tree',current.previousReceiptSourceSha,'--',file],{encoding:'utf8',cwd:repository}).trim(),'','continuity input absent from frozen predecessor')
      assert.equal(createHash('sha256').update(readCurrent(file)).digest('hex'),currentRecurring.currentSdkContext.currentSourceDigests[file],'authenticated current boundary '+file)
    }
    const finderPaths=finderDiscoveryBoundaryFiles.filter(file=>file.startsWith(path+'/'))
    if (finderPaths.length > 0) {
      const finderInputs=assertFinderDiscoveryApplicationInputs(readCurrent,organisationSourceView?.currentSdkContext?.currentSourceDigests)
      for (const file of finderPaths) {
        assert(Object.hasOwn(finderInputs,file),'declared current Finder input')
        assert.equal(execFileSync('git',['ls-tree',current.previousReceiptSourceSha,'--',file],{encoding:'utf8',cwd:repository}).trim(),'','Finder addition absent from frozen predecessor')
      }
    }
    // Keep the historical inventory closed and verify the Brent additions in
    // the independently materialized current SDK source view.
    const brentBoundary='apps/sg-runtime/lib/forecast/brent-scheduled-cycle.ts'
    const durableBrentPaths=['apps/sg-runtime/lib/forecast/brent-durable-cycle.ts','apps/sg-runtime/lib/forecast/brent-durable-runtime.ts']
    const currentBrentDigests=organisationSourceView?.currentSdkContext?.currentSourceDigests??{}
    const pilotBoundary='apps/sg-runtime/lib/forecast/brent-pilot-poller.ts'
    const brentPaths=[brentBoundary,...durableBrentPaths,pilotBoundary].filter(file=>file.startsWith(path+'/')&&Object.hasOwn(currentBrentDigests,file))
    for (const file of brentPaths) {
      const brentDigest=currentBrentDigests[file]
      if(file===brentBoundary)assert.equal(brentDigest,'1ba8c2b6fad7f41bf2754cb848fe2d2e604e70ecec874269b65c9284a82a8bbf','exact reviewed Brent coordinator input')
      assert.equal(execFileSync('git',['ls-tree',current.previousReceiptSourceSha,'--',file],{encoding:'utf8',cwd:repository}).trim(),'','Brent addition absent from frozen predecessor')
      assert.equal(createHash('sha256').update(readCurrent(file)).digest('hex'),brentDigest,'authenticated current Brent boundary '+file)
    }
    if(brentPaths.includes(pilotBoundary)){
      // Verify current pilot consumers separately; historical receipts remain unchanged.
      for(const file of ['apps/sg-runtime/lib/forecast/dispatch-runtime.ts','apps/sg-runtime/scripts/run-forecast-preparation-worker.ts']){
        assert.match(currentBrentDigests[file]??'',/^[a-f0-9]{64}$/,'authenticated current pilot consumer required')
        assert.equal(createHash('sha256').update(readCurrent(file)).digest('hex'),currentBrentDigests[file],'authenticated current pilot consumer '+file)
      }
    }
    const brentDelivery='apps/sg-runtime/lib/forecast/source-delivery.ts'
    const reviewedBrentDelivery=durableBrentPaths.every(file=>brentPaths.includes(file))
    if(reviewedBrentDelivery){
      assert.match(currentBrentDigests[brentDelivery]??'',/^[a-f0-9]{64}$/,'authenticated delivery input required')
      assert.equal(createHash('sha256').update(readCurrent(brentDelivery)).digest('hex'),currentBrentDigests[brentDelivery],'authenticated current Brent delivery')
    }
    assert.deepEqual(currentPaths, [...historicalExpectedPaths,...reviewedCurrentPaths,...finderPaths,...brentPaths].sort(), 'Boundary inventory with explicit AppShell release record: ' + path)
    for(const file of additions)assert.equal(createHash('sha256').update(readAcceptedSource(new URL(file,repository))).digest('hex'),receipt.assistantM1ChartContextCorrective?.sourceDigests[file]??receipt.assistantM1RuntimeSourceCompatibility?.consumerSourceDigests[file]??receipt.d1AuditReaderPreparation?.sourceDigests[file]??receipt.appShellFourCardCascade?.sourceDigests[file]??receipt.xrayAppShellPresentation?.sourceDigests[file]??receipt.productAnalyticsMainCompatibility?.sourceDigests[file]??receipt.marketHistoryIngestionCompatibility?.sourceDigests[file]??receipt.bqlLiveAcceptanceCompatibility?.sourceDigests[file]??receipt.bqlPciFirstSourceCompatibility?.sourceDigests[file]??receipt.appshellXraySourceCompatibility.applicationSourceDigests[file.replace('apps/sg-runtime/','')]??receipt.integratedBuyerJourneySourceCompatibility.applicationSourceDigests[file.replace('apps/sg-runtime/','')]??receipt.appShellSourceCompatibility.applicationSourceDigests[file.replace('apps/sg-runtime/','')],file)
    for (const file of paths) {
      // The later source-compatibility task adds only its CI test command.
      // The presentation acceptance still pins its complete prior package.
      const pacing=receipt.finderMetadataRequestPacing
      const actualCurrentBytes=readAcceptedSource(new URL(file,repository))
      const oil=receipt.oilAutonomousReportCompatibility
      if(oil?.consumerSourceDigests[file])assert.equal(createHash('sha256').update(actualCurrentBytes).digest('hex'),oil.consumerSourceDigests[file],'exact current Oil receiver '+file)
      const beforeOilBytes=oil?.consumerSourceDigests[file]?execFileSync('git',['show',oil.previousReceiptSourceSha+':'+file]):actualCurrentBytes
      const corrective=receipt.assistantM1ChartContextCorrective
      if(corrective?.sourceDigests[file])assert.equal(createHash('sha256').update(beforeOilBytes).digest('hex'),corrective.sourceDigests[file],'exact chart corrective '+file)
      const acceptedM1Bytes=corrective?.sourceDigests[file]?execFileSync('git',['show',corrective.previousReceiptSourceSha+':'+file]):beforeOilBytes
      const m1=receipt.assistantM1RuntimeSourceCompatibility
      if(m1?.consumerSourceDigests[file])assert.equal(createHash('sha256').update(acceptedM1Bytes).digest('hex'),m1.consumerSourceDigests[file],'exact accepted assistant '+file)
      const currentBytes=m1?.consumerSourceDigests[file]?execFileSync('git',['show',m1.previousReceiptSourceSha+':'+file]):acceptedM1Bytes
      if(pacing?.sourceDigests[file])assert.equal(createHash('sha256').update(currentBytes).digest('hex'),pacing.sourceDigests[file],'exact current metadata pacing '+file)
      const dictionary=receipt.finderMetadataDictionaryLookups
      const dictionaryBytes=pacing?.sourceDigests[file]?execFileSync('git',['show',pacing.previousReceiptSourceSha+':'+file]):currentBytes
      if(dictionary?.sourceDigests[file])assert.equal(createHash('sha256').update(dictionaryBytes).digest('hex'),dictionary.sourceDigests[file],'exact accepted dictionary corrective '+file)
      const observed=reviewedBrentDelivery&&file===brentDelivery
        // The pre-Brent delivery must still match the original presentation receipt.
        ?historical('bc60f981dd761f7fed7234c1317d670a7166c665',file)
        :dictionary?.sourceDigests[file]
        ?execFileSync('git',['show',dictionary.previousReceiptSourceSha+':'+file])
        :['apps/sg-runtime/package.json','apps/sg-runtime/package-lock.json','apps/dashboard-preview/package-lock.json'].includes(file)
        ?execFileSync('git',['show',receipt.nativeSqlRoundtripAdoption.previousReceiptSourceSha+':'+file])
        :receipt.integratedBuyerJourneySourceCompatibility.changedApplicationFiles.includes(file.replace('apps/sg-runtime/',''))
        ?execFileSync('git',['show',receipt.integratedBuyerJourneySourceCompatibility.previousReceiptSourceSha+':'+file])
        :receipt.appshellXraySourceCompatibility.changedApplicationFiles.includes(file.replace('apps/sg-runtime/',''))
        ?execFileSync('git',['show',receipt.appshellXraySourceCompatibility.previousReceiptSourceSha+':'+file])
        :receipt.bqlPciFirstSourceCompatibility?.sourceDigests[file]?execFileSync('git',['show',receipt.bqlPciFirstSourceCompatibility.previousReceiptSourceSha+':'+file]):receipt.xrayAppShellPresentation?.sourceDigests[file]?execFileSync('git',['show',receipt.xrayAppShellPresentation.previousReceiptSourceSha+':'+file]):receipt.productAnalyticsMainCompatibility?.sourceDigests[file]?execFileSync('git',['show',receipt.productAnalyticsMainCompatibility.sharedBaselineSourceSha+':'+file]):receipt.marketHistoryIngestionCompatibility?.sourceDigests[file]?execFileSync('git',['show',receipt.marketHistoryIngestionCompatibility.previousReceiptSourceSha+':'+file]):corrective?.sourceDigests[file]?acceptedM1Bytes:readAcceptedSource(new URL(file,repository))
      assert.deepEqual(observed,execFileSync('git',['show',current.previousReceiptSourceSha+':'+file]),'Unchanged protected source: '+file)
    }
  }
})

import {assertAppShellAssistantOwnership,assertFinderDiscoveryApplicationInputs,finderDiscoveryBoundaryFiles} from './pci-smart-integrity.mjs'
test('current AppShell assistant sources are verified before historical receiver acceptance',async()=>{
 const fs=await import('node:fs'),{execFileSync}=await import('node:child_process')
 const receipt=JSON.parse(fs.readFileSync(new URL('../operation-integration.json',import.meta.url),'utf8'))
 assertAppShellAssistantOwnership(receipt,f=>fs.readFileSync(new URL('../../../'+f,import.meta.url)),(sha,f)=>execFileSync('git',['show',sha+':'+f]))
})


test('Oil autonomous report source adoption preserves the entire previous receipt and pins each new producer byte',async()=>{
 const a=receipt.oilAutonomousReportCompatibility;
 const bytes=execFileSync('git',['show',a.previousReceiptSourceSha+':apps/sg-runtime/operation-integration.json']);
 assert.equal(createHash('sha256').update(bytes).digest('hex'),a.previousReceiptSha256);
 for(const[k,v]of Object.entries(JSON.parse(bytes)))assert.deepEqual(['contract','producer'].includes(k)?a.previousRootAcceptance[k]:receipt[k],v,k);
 assert.deepEqual(a.supportedOperations,{'insights.report.start':'WRITE','insights.report.status':'READ','insights.report.list':'READ','insights.report.download':'EXPORT'});
 assert.equal(a.producer.pullRequest,923);assert.equal(a.producer.sourceSha,receipt.producer.sourceSha);
 for(const[file,sha]of Object.entries(a.sourceDigests))assert.equal(createHash('sha256').update(execFileSync('git',['show',a.producer.sourceSha+':packages/platform-contracts/'+file])).digest('hex'),sha,file);
 for(const flag of ['runtimeGrantsActivated','sourceTemplatesInstalled','privateArchiveInstalled','deploymentPerformed','paidCallsPerformed'])assert.equal(a[flag],false,flag);
 assert.equal(a.humanReviewRequired,true);assert.equal(a.recurringScheduleEnabled,false);
});

test('installed SG2 operation payload digest binds organisation and nested request fields', async () => {
  const { operationPayloadDigest } = await import('@profitia/platform-contracts/operation-context')
  const organisation = '11111111-1111-4111-8111-111111111111'
  const otherOrganisation = '22222222-2222-4222-8222-222222222222'
  const payload = { organisationId: organisation, request: { kind: 'read', revision: 1 } }
  assert.equal(operationPayloadDigest(payload), operationPayloadDigest({ request: { revision: 1, kind: 'read' }, organisationId: organisation }))
  assert.notEqual(operationPayloadDigest(payload), operationPayloadDigest({ ...payload, organisationId: otherOrganisation }))
  assert.notEqual(operationPayloadDigest(payload), operationPayloadDigest({ ...payload, request: { kind: 'read', revision: 2 } }))
  assert.throws(() => operationPayloadDigest({ ...payload, request: { kind: 'read', revision: NaN } }), /finite JSON payloads/)
})
