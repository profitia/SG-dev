import {createHistoricalGitReader} from '../../architecture-lab/test/immutable-git-reader.mjs'
import {acceptedSdkCurrentSourceDigests} from '../../../packages/platform-contracts/test/organisation-sdk-compatibility.mjs'
import {recurringSourcePredecessor} from '../../architecture-lab/private-recurring-source.mjs'
import {acceptedSdkSource,sdkContinuationPredecessor} from '../../../packages/platform-contracts/test/organisation-sdk-compatibility.mjs'
// Verify the current SDK separately from immutable historical source maps.
const sdkSourceAcceptance=acceptedSdkSource()
const sdkCurrentSourceDigests=Object.fromEntries(Object.entries({...sdkSourceAcceptance.sourceDigests,...sdkSourceAcceptance.compatibilityTestSourceDigests,...acceptedSdkCurrentSourceDigests()}).map(([p,h])=>[p.replace(/^packages\/platform-contracts\//,''),h]))
import './source-hub-market-symbol-compatibility.test.mjs'
import {assertSourceHubApiPathCompatibility,assertOilReportSourceCompatibility} from './source-hub-sdk-compatibility.mjs'
import {assertAppShellFourCardCascade} from '../../sg-runtime/tests/pci-smart-integrity.mjs'
import {assertStyleConsumerAcceptance,assertSentryHostContinuation,assertMarketHistoryHostContinuation,marketHistoryHostSourceView,assertProductAnalyticsHostContinuation,assertProductAnalyticsRootClaimContinuation,assertProductAnalyticsMainHostContinuation} from './xray-style-acceptance.mjs'
import {readonlyMissReportSourceDigest,READONLY_MISS_REPORT_CONTRACT} from '@profitia/platform-readonly-miss-report'
import {READY_REPORT_PROBE_STATEMENTS} from '../src/server/ready-report-read.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {posix} from 'node:path'
import {currentHumanReadSourceDigest,CURRENT_HUMAN_READ_CONTRACT} from '@profitia/platform-contracts/current-human-read'
import {currentFreshReportSourceDigest,CURRENT_FRESH_REPORT_CONTRACT} from '@profitia/platform-current-fresh-report'
import {PREPARED_REPORT_RULES} from '../src/server/ready-report.ts'
import './fresh-report-release.test.mjs'
import './fresh-postfetch-release.test.mjs'
const sdkContinuationRoot=new URL('../../../',import.meta.url),sdkContinuationCurrent=p=>fs.readFileSync(new URL(p,sdkContinuationRoot)),sdkContinuationHistory=createHistoricalGitReader(sdkContinuationRoot, {readAuthority: true})
const organisationSourceView=sdkContinuationPredecessor(JSON.parse(sdkContinuationCurrent('apps/srm/operation-integration.json')),sdkContinuationCurrent,sdkContinuationHistory,{projectKey:'SRM'})
const recurring=recurringSourcePredecessor(organisationSourceView?.previousBytes??sdkContinuationCurrent,sdkContinuationHistory)?.manifest
const recurringSdkFiles=Object.fromEntries(Object.entries({...recurring?.sourceDigests,...organisationSourceView?.record.sourceDigests,...organisationSourceView?.record.compatibilityTestSourceDigests,...organisationSourceView?.currentSourceDigests}).filter(([p])=>p.startsWith('packages/platform-contracts/')).map(([p,h])=>[p.slice('packages/platform-contracts/'.length),h]))
const currentRecurring=recurringSourcePredecessor(sdkContinuationCurrent,sdkContinuationHistory)
const reservation=currentRecurring?.reservation?.manifest
const knowledge=currentRecurring?.knowledge?.manifest

const hash=value=>createHash('sha256').update(value).digest('hex')
// Only immutable full-SHA Git blobs are cached; actual candidate reads remain
// live. Return independent buffers so negative tests cannot poison the cache.
const historicalBlobs=new Map()
const historicalBlob=spec=>{
 const authority=spec.match(/^refs\/remotes\/origin\/main:(Canon\/registries\/governance-manifest-(?:v2|successors-v1)\.json)$/)
 if(authority)spec=execFileSync('git',['rev-parse','--verify','refs/remotes/origin/main^{commit}'],{encoding:'utf8'}).trim()+':'+authority[1]
 assert.match(spec,/^[a-f0-9]{40}:.+$/)
 if(!historicalBlobs.has(spec))historicalBlobs.set(spec,execFileSync('git',['show',spec]))
 return Buffer.from(historicalBlobs.get(spec))
}

// Verify all amended AppShell/test bytes before exposing the immutable predecessor
// to the existing SRM acceptance checks. No historical assertion is removed.
const actualAppShellSource=file=>fs.readFileSync(new URL('../../../'+file,import.meta.url))
const appShellReceipt=JSON.parse(actualAppShellSource('apps/sg-runtime/operation-integration.json'))
const acceptedAppShellSource=appShellReceipt.appShellFourCardCascade
 ?assertAppShellFourCardCascade(appShellReceipt,actualAppShellSource,(sha,file)=>historicalBlob(sha+':'+file)).previousBytes
 :actualAppShellSource
const actualReceipt=JSON.parse(actualAppShellSource('apps/srm/operation-integration.json'))
const marketSdk=actualReceipt.sourceHubMarketSymbolCompatibility
// SDK1.34 binds implementation/SQL bytes; unchanged SDK1.33 test artefacts
// retain their already accepted fingerprints in the earlier additive receipt.
const precedingApiPath=marketSdk?{...marketSdk,...actualReceipt.assistantM1SourceCompatibility,sourceDigests:{...actualReceipt.sourceHubApiPathCompatibility.sourceDigests,...marketSdk.sourceDigests,...actualReceipt.assistantM1SourceCompatibility?.sourceDigests}}:actualReceipt.sourceHubApiPathCompatibility
const reportSdk=actualReceipt.oilAutonomousReportCompatibility
const apiPath=reportSdk?{...precedingApiPath,platformVersion:sdkSourceAcceptance.platformVersion??recurring?.platformVersion??reportSdk.platformVersion,sourceDigests:{...precedingApiPath.sourceDigests,...reportSdk.sourceDigests,...reportSdk.testSourceDigests,...recurringSdkFiles},sdkDigests:{...precedingApiPath.sdkDigests,...reportSdk.sdkDigests,...recurring?.sdkDigests,...reservation?.sdkDigests,...knowledge?.sdkDigests,...sdkSourceAcceptance.sdkDigests},optionalPackageDigests:{...precedingApiPath.optionalPackageDigests,...reportSdk.optionalPackageDigests,...recurring?.optionalPackageDigests,...reservation?.optionalPackageDigests,...knowledge?.optionalPackageDigests,...sdkSourceAcceptance.optionalPackageDigests},producerMetadataDigests:{...precedingApiPath.producerMetadataDigests,...recurring?.sourceDigests,...reservation?.sourceDigests,...knowledge?.sourceDigests,...acceptedSdkCurrentSourceDigests()}}:precedingApiPath
if(apiPath)assertSourceHubApiPathCompatibility(actualReceipt,actualAppShellSource,(sha,file)=>historicalBlob(sha+':'+file))
// The host view validates both current API_PATH closures and the later AppShell
// amendments before exposing the presentation predecessor used by these guards.
const read=file=>acceptedAppShellSource(posix.normalize('apps/srm/'+file))
const refinement=JSON.parse(read('operation-integration.json')).freshRuntimeRefinement
const settled=JSON.parse(read('operation-integration.json')).settledExternalFailureRecovery
const clock=JSON.parse(read('operation-integration.json')).sourceLeaseClockRecovery
const postfetch=JSON.parse(read('operation-integration.json')).freshPostfetchRecovery
const preparedEvidence=JSON.parse(read('operation-integration.json')).freshPreparedEvidenceRecovery
const msrEligibility=JSON.parse(read('operation-integration.json')).freshMsrEligibilityRecovery
const projectionCpu=JSON.parse(read('operation-integration.json')).freshProjectionCpuRecovery
const persisted=JSON.parse(read('operation-integration.json')).freshPersistedResultRecovery
const pciCurrent=JSON.parse(read('operation-integration.json')).pciCurrentIntegrationCompatibility
const pciOriginal=JSON.parse(read('operation-integration.json')).pciReceiptIntegrityCompatibility
const documentReuse=JSON.parse(read('operation-integration.json')).freshDocumentWriteReuseRecovery
const recordBound=JSON.parse(read('operation-integration.json')).mgbiRecordResponseBoundRecovery
const liveBql=JSON.parse(read('operation-integration.json')).bqlLiveAcceptanceIntegrityContinuation
const dataCopy=JSON.parse(read('operation-integration.json')).freshDataCopyRecovery
const documentPolicy=JSON.parse(read('operation-integration.json')).freshDocumentPolicyRecovery
const readonlyMiss=JSON.parse(read('operation-integration.json')).readonlyMissReportAdoption
const smartPreparation=JSON.parse(read('operation-integration.json')).pciSmartPreparationIntegrityContinuation
const resultingMain=JSON.parse(read('operation-integration.json')).pciSmartResultingMainIntegrityContinuation
const beforeSmartPreparation=file=>smartPreparation?.applicationSourceDigests[file]||smartPreparation?.consumerSourceDigests[file]?historicalBlob(smartPreparation.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):beforeFullUi(file)
const beforeReadonlyMiss=file=>readonlyMiss?.applicationSourceDigests[file]?historicalBlob(readonlyMiss.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):beforeSmartPreparation(file)
const runtimePreparation=JSON.parse(read('operation-integration.json')).runtimePreparationRecovery
const beforeRuntimePreparation=file=>runtimePreparation?.applicationSourceDigests[file]?historicalBlob(runtimePreparation.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):beforeReadonlyMiss(file)
const locationCache=JSON.parse(read('operation-integration.json')).supplierLocationCacheAdoption
const beforeLocationCache=file=>locationCache?.applicationSourceDigests[file]?historicalBlob(locationCache.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):beforeRuntimePreparation(file)
const inventoryReuse=JSON.parse(read('operation-integration.json')).freshInventoryReuseRecovery
const rootClaimAcceptance=JSON.parse(read('operation-integration.json')).rootAtomicClaimAdoption
const beforeRootClaim=file=>rootClaimAcceptance?.applicationSourceDigests[file]?historicalBlob(rootClaimAcceptance.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):acceptedReceiverBytes(file)
const responseEnvelope=JSON.parse(read('operation-integration.json')).mgbiResponseEnvelopeRecovery
const beforeResponseEnvelope=file=>responseEnvelope?.applicationSourceDigests[file]?historicalBlob(responseEnvelope.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):beforeRootClaim(file)
const freshPreparation=JSON.parse(read('operation-integration.json')).freshPreparationRecovery
const beforeFreshPreparation=file=>freshPreparation?.applicationSourceDigests[file]?historicalBlob(freshPreparation.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):beforeResponseEnvelope(file)
const fullUi=JSON.parse(read('operation-integration.json')).fullUiParityAdoption
const inputCorrective=JSON.parse(read('operation-integration.json')).pciSmartInputIntegrityContinuation
const beforeFullUi=file=>inputCorrective?.applicationSourceDigests[file]||inputCorrective?.consumerSourceDigests[file]?historicalBlob(inputCorrective.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):fullUi?.applicationSourceDigests[file]?historicalBlob(fullUi.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):hostUiDigests[file]?historicalBlob(hostReceipt.fullUiParityAdoption.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):beforeFreshPreparation(file)
const styleAcceptance=JSON.parse(read('operation-integration.json')).xrayStyleIsolationConsumerAcceptance
const sentryAcceptance=JSON.parse(read('operation-integration.json')).sentryHostIntegrityContinuation
const beforeStyle=file=>styleAcceptance?.applicationSourceDigests[file]||styleAcceptance?.consumerSourceDigests[file]?historicalBlob(styleAcceptance.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):rootClaimAcceptance?.applicationSourceDigests[file]?historicalBlob(rootClaimAcceptance.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):read(file)
const hostReceipt=JSON.parse(beforeStyle('../sg-runtime/operation-integration.json'))
const hostUiDigests=Object.fromEntries(Object.entries(hostReceipt.fullUiParityAdoption?.applicationSourceDigests??{}).map(([file,digest])=>[posix.relative('apps/srm',posix.normalize('apps/sg-runtime/'+file)),digest]))
const marketHistoryActualView=marketHistoryHostSourceView(acceptedAppShellSource,(sha,file)=>historicalBlob(sha+':'+file))
const acceptedReceiverBytes=file=>{if(file==='../sg-runtime/operation-integration.json'&&hostReceipt.fullUiParityAdoption){const a=hostReceipt.fullUiParityAdoption,bytes=historicalBlob(a.previousReceiptSourceSha+':apps/sg-runtime/operation-integration.json');assert.equal(hash(bytes),a.previousReceiptDigest);const {fullUiParityAdoption,pciSmartInputCorrective,...preserved}=hostReceipt;assert.deepEqual(preserved,JSON.parse(bytes));return bytes}return read(file)}
const beforeInventoryReuse=file=>inventoryReuse?.applicationSourceDigests[file]?historicalBlob(inventoryReuse.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):beforeLocationCache(file)
const payloadCapture=JSON.parse(read('operation-integration.json')).freshPayloadCaptureAdoption
const beforePayloadCapture=file=>payloadCapture?.applicationSourceDigests[file]?historicalBlob(payloadCapture.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):beforeInventoryReuse(file)
const beforeDocumentPolicy=file=>documentPolicy?.applicationSourceDigests[file]?historicalBlob(documentPolicy.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):beforePayloadCapture(file)
const beforeDataCopy=file=>dataCopy?.applicationSourceDigests[file]?historicalBlob(dataCopy.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):beforeDocumentPolicy(file)
const freshBoundary=JSON.parse(read('operation-integration.json')).freshCurrentBoundaryAdoption
const beforeFreshBoundary=file=>freshBoundary?.applicationSourceDigests[file]?historicalBlob(freshBoundary.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):beforeDataCopy(file)
const beforeLiveBql=file=>liveBql?.applicationSourceDigests[file]||liveBql?.consumerSourceDigests[file]?historicalBlob(liveBql.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):beforeFreshBoundary(file)
const resultCapture=JSON.parse(read('operation-integration.json')).freshResultCaptureRecovery
const beforeResultCapture=file=>resultCapture?.applicationSourceDigests[file]?historicalBlob(resultCapture.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):beforeLiveBql(file)
const bql=JSON.parse(read('operation-integration.json')).bqlPciIntegrityContinuation
const beforeBql=file=>bql?.applicationSourceDigests[file]||bql?.consumerSourceDigests[file]?historicalBlob(bql.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):beforeResultCapture(file)
const beforeRecordBound=file=>recordBound?.applicationSourceDigests[file]?historicalBlob(recordBound.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):beforeBql(file)
const beforeDocumentReuse=file=>documentReuse?.applicationSourceDigests[file]?historicalBlob(documentReuse.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):beforeRecordBound(file)
const beforeCurrentPci=file=>pciCurrent?.applicationSourceDigests[file]||pciOriginal?.consumerSourceDigests[file]?historicalBlob(pciCurrent.mainSourceSha+':'+posix.normalize('apps/srm/'+file)):beforeDocumentReuse(file)
const beforePersisted=file=>persisted?.applicationSourceDigests[file]?historicalBlob(persisted.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):beforeCurrentPci(file)
const beforeProjectionCpu=file=>projectionCpu?.applicationSourceDigests[file]?historicalBlob(projectionCpu.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):beforePersisted(file)
const beforeMsrEligibility=file=>msrEligibility?.applicationSourceDigests[file]?historicalBlob(msrEligibility.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):beforeProjectionCpu(file)
const beforePreparedEvidence=file=>preparedEvidence?.applicationSourceDigests[file]?historicalBlob(preparedEvidence.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):beforeMsrEligibility(file)
const beforePostfetch=file=>postfetch?.applicationSourceDigests[file]?historicalBlob(postfetch.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):beforePreparedEvidence(file)
const beforeClock=file=>clock?.applicationSourceDigests[file]?historicalBlob(clock.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):beforePostfetch(file)
const beforeSettled=file=>settled?.applicationSourceDigests[file]?historicalBlob(settled.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):beforeClock(file)
const beforeRefinement=file=>refinement?.applicationSourceDigests[file]?historicalBlob(refinement.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):beforeSettled(file)
test('complete X-Ray architecture adopts the exact producer and consumer closure without rewriting history or claiming deployment',async()=>{
 const receipt=JSON.parse(read('operation-integration.json')),a=receipt.xrayPerformanceRecoveryV2,xray=receipt.appshellXraySourceCompatibility,rural=receipt.ruralLocationAddressRecovery,peer=receipt.appshellReadyPeerRecovery,fresh=receipt.freshPerformanceRecovery
 const before=historicalBlob(a.previousReceiptSourceSha+':apps/srm/operation-integration.json')
 assert.equal(hash(before),a.previousReceiptDigest)
 for(const[key,value]of Object.entries(JSON.parse(before)))assert.deepEqual(receipt.oilAutonomousReportCompatibility?.previousRootAcceptance?.[key]??receipt[key],value,key)
 assert.equal(a.taskId,'SRM-XRAY-PERFORMANCE-RECOVERY-V2-IMPLEMENT-20261028');assert.equal(a.platformVersion,'1.30.0')
 assert.equal(a.producer.projectKey,'ARCHITECTURE');assert.equal(a.producer.pullRequest,772)
 assert.deepEqual(a.currentHumanReadContract,{id:CURRENT_HUMAN_READ_CONTRACT.id,version:'1.0.0'});assert.deepEqual(fresh.currentHumanReadContract,CURRENT_HUMAN_READ_CONTRACT)
 assert.equal(await currentHumanReadSourceDigest(),acceptedSdkSource().sdkDigests.currentHumanReadSourceDigest??actualReceipt.oilAutonomousReportCompatibility?.sdkDigests.currentHumanReadSourceDigest??(apiPath?.sdkDigests.currentHumanReadSourceDigest??postfetch?.sdkDigests.currentHumanReadSourceDigest??clock?.sdkDigests.currentHumanReadSourceDigest??fresh.sdkDigests.currentHumanReadSourceDigest))
 const root=new URL('../',import.meta.resolve('@profitia/platform-contracts/current-human-read'))
 for(const[file,digest]of Object.entries(a.sourceDigests)){
  assert.equal(hash(historicalBlob(a.producer.sourceSha+':packages/platform-contracts/'+file)),digest,'producer '+file)
  if(file!=='package-lock.json')assert.equal(hash(fs.readFileSync(new URL(file,root))),sdkCurrentSourceDigests[file]??apiPath?.sourceDigests[file]??receipt.xrayAppShellPresentation?.sourceDigests?.[file]??apiPath?.sourceDigests[file]??receipt.freshPostfetchRecovery?.sourceDigests[file]??apiPath?.sourceDigests[file]??receipt.freshPostfetchRecovery?.sourceDigests[file]??receipt.sourceLeaseClockRecovery?.sourceDigests[file]??receipt.settledExternalFailureRecovery?.sourceDigests[file]??fresh.sourceDigests[file]??xray.sourceDigests[file]??digest,'installed '+file)
 }
 assert(Object.keys(a.applicationSourceDigests).length>=30)
 for(const[file,digest]of Object.entries(a.consumerSourceDigests))assert.equal(hash(historicalBlob(xray.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file))),digest,'historical consumer '+file)
 for(const[file,digest]of Object.entries(a.applicationSourceDigests))assert.equal(hash(Object.hasOwn(xray.applicationSourceDigests,file)?historicalBlob(xray.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):rural?.applicationSourceDigests[file]?historicalBlob(rural.authorityBaseSha+':'+posix.normalize('apps/srm/'+file)):peer?.applicationSourceDigests[file]?historicalBlob(peer.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):fresh.applicationSourceDigests[file]?historicalBlob(fresh.previousReceiptSourceSha+':'+posix.normalize('apps/srm/'+file)):beforeRefinement(file)),digest,'historical '+file)
 for(const[file,digest]of Object.entries({...xray.applicationSourceDigests,...rural?.applicationSourceDigests,...peer?.applicationSourceDigests,...fresh.applicationSourceDigests,...refinement?.applicationSourceDigests,...settled?.applicationSourceDigests,...clock?.applicationSourceDigests,...postfetch?.applicationSourceDigests,...preparedEvidence?.applicationSourceDigests,...msrEligibility?.applicationSourceDigests,...projectionCpu?.applicationSourceDigests,...persisted?.applicationSourceDigests,...pciOriginal?.consumerSourceDigests,...pciCurrent?.applicationSourceDigests,...documentReuse?.applicationSourceDigests,...recordBound?.applicationSourceDigests,...bql?.applicationSourceDigests,...bql?.consumerSourceDigests,...resultCapture?.applicationSourceDigests,...liveBql?.applicationSourceDigests,...liveBql?.consumerSourceDigests,...freshBoundary?.applicationSourceDigests,...dataCopy?.applicationSourceDigests,...documentPolicy?.applicationSourceDigests,...payloadCapture?.applicationSourceDigests,...inventoryReuse?.applicationSourceDigests,...locationCache?.applicationSourceDigests,...runtimePreparation?.applicationSourceDigests,...readonlyMiss?.applicationSourceDigests,...smartPreparation?.applicationSourceDigests,...smartPreparation?.consumerSourceDigests,...resultingMain?.applicationSourceDigests,...resultingMain?.consumerSourceDigests,...fullUi?.applicationSourceDigests,...hostUiDigests,...inputCorrective?.applicationSourceDigests,...Object.fromEntries(Object.entries(inputCorrective?.consumerSourceDigests??{}).filter(([f])=>f!=='../sg-runtime/operation-integration.json')),...freshPreparation?.applicationSourceDigests,...styleAcceptance?.applicationSourceDigests,...Object.fromEntries(Object.entries(styleAcceptance?.consumerSourceDigests??{}).filter(([f])=>f!=='../sg-runtime/operation-integration.json')),...responseEnvelope?.applicationSourceDigests,...sentryAcceptance?.applicationSourceDigests,...rootClaimAcceptance?.applicationSourceDigests,...Object.fromEntries(Object.entries(sentryAcceptance?.consumerSourceDigests??{}).filter(([f])=>f!=='../sg-runtime/operation-integration.json')),...receipt.marketHistoryHostIntegrityContinuation?.applicationSourceDigests,...Object.fromEntries(Object.entries(marketHistoryActualView.consumerDigests).filter(([f])=>f!=='../sg-runtime/operation-integration.json')),...receipt.productAnalyticsRootClaimTestContinuation?.applicationSourceDigests,...Object.fromEntries(Object.entries(receipt.productAnalyticsHostIntegrityContinuation?.consumerSourceDigests??{}).filter(([f])=>f!=='../sg-runtime/operation-integration.json')),...receipt.productAnalyticsMainHostCompatibility?.applicationSourceDigests,...Object.fromEntries(Object.entries(receipt.productAnalyticsMainHostCompatibility?.consumerSourceDigests??{}).filter(([f])=>f!=='../sg-runtime/operation-integration.json')),...receipt.xrayAppShellPresentation?.applicationSourceDigests}))assert.equal(hash(acceptedReceiverBytes(file)),digest,file)
 const config=JSON.parse(read('deployment/ready-report-targets.json'))
 assert.equal(config.schemaDigest,hash(Buffer.concat([read('db/private-store/024-ready-report-history.sql'),read('db/private-store/025-ready-report-history.sql'),
  read('src/server/ready-report-shape.json'),Buffer.from(JSON.stringify(PREPARED_REPORT_RULES))])))
 assert.equal(config.workSchemaDigest,hash(read('db/private-store/026-ready-company-work.sql')))
 assert.equal(a.companyWorkSchemaDigest,config.workSchemaDigest);assert.equal(a.preparedSchemaDigest,config.schemaDigest)
 assert.equal(config.serviceId,'srv-db1vu6gm7kps73d0e3r0');assert.equal(config.enabledByDefault,false)
 assert.equal(a.standardSharedReadRequiresCurrentModule,true);assert.equal(a.readyRetainsQualifiedRadar,true)
 assert.equal(a.noPrivateDocumentsInSharedProjection,true);assert.equal(a.noPositiveAuthorizationCache,true)
 assert.equal(a.freshUsesOriginalFinancialCalculatorOnce,true);assert.equal(a.historyUsesImmutableSourceReferences,true)
 for(const flag of ['runtimeDeploymentPerformed','livePerformanceThresholdsAchieved','stagingOrProductionChanged','paidAcquisitionsPerformed'])assert.equal(a[flag],false,flag)
 const scripts=JSON.parse(read('package.json')).scripts
 const operationSuites=['source','requests','persistence'].map(name=>'test:operation-context:'+name)
 assert.deepEqual(scripts['test:operation-context'].split(' && '),operationSuites.map(name=>'npm run '+name))
 assert(scripts[operationSuites[0]].includes('xray-performance-adoption.test.mjs'))
 assert(scripts[operationSuites[2]].includes('ready-report.integration.test.mjs'))
})

test('FRESH recovery explicitly accepts the peer reader and preserves all prior receipts',async()=>{
 const receipt=JSON.parse(read('operation-integration.json')),a=receipt.freshPerformanceRecovery
 const before=historicalBlob(a.previousReceiptSourceSha+':apps/srm/operation-integration.json')
 assert.equal(hash(before),a.previousReceiptDigest)
 for(const[k,v]of Object.entries(JSON.parse(before)))assert.deepEqual(receipt.oilAutonomousReportCompatibility?.previousRootAcceptance?.[k]??receipt[k],v,k)
 assert.equal(a.producer.projectKey,'ARCHITECTURE');assert.equal(a.producer.pullRequest,784)
 assert.equal(a.platformVersion,'1.32.0');assert.deepEqual(a.currentHumanReadContract,CURRENT_HUMAN_READ_CONTRACT)
 assert.equal(await currentHumanReadSourceDigest(),acceptedSdkSource().sdkDigests.currentHumanReadSourceDigest??actualReceipt.oilAutonomousReportCompatibility?.sdkDigests.currentHumanReadSourceDigest??(apiPath?.sdkDigests.currentHumanReadSourceDigest??postfetch?.sdkDigests.currentHumanReadSourceDigest??clock?.sdkDigests.currentHumanReadSourceDigest??a.sdkDigests.currentHumanReadSourceDigest))
 for(const[file,digest]of Object.entries(a.applicationSourceDigests))assert.equal(hash(beforeRefinement(file)),digest,file)
 assert.equal(a.reusesAuthorizationDecisions,false);assert.equal(a.stagingOrProductionChanged,false)
 assert.equal(a.paidAcquisitionsPerformed,false);assert.equal(a.performanceThresholdsAchieved,false)
})


test('runtime refinement preserves accepted architecture, current security gates and every prior receipt',()=>{
 assert(refinement)
 const previous=historicalBlob(refinement.previousReceiptSourceSha+':apps/srm/operation-integration.json')
 assert.equal(hash(previous),refinement.previousReceiptDigest)
 const receipt=JSON.parse(read('operation-integration.json'))
 for(const[k,v]of Object.entries(JSON.parse(previous)))assert.deepEqual(receipt.oilAutonomousReportCompatibility?.previousRootAcceptance?.[k]??receipt[k],v,k)
 for(const[file,digest]of Object.entries(refinement.applicationSourceDigests))assert.equal(hash(beforeSettled(file)),digest,file)
 assert.equal(refinement.searchRefreshHeadroomMs,20000);assert.equal(refinement.metadataRefreshHeadroomMs,30000)
 for(const key of ['serverAuthorityChecksChanged','sharedContractChanged','providerPolicyChanged','providerRetriesAdded','credentialsPersisted','runtimeDeploymentClaimed','performanceThresholdsClaimed'])assert.equal(refinement[key],false,key)
})

test('settled provider failure adoption pins its producer and never treats Source control failure as identity',async()=>{
 assert(settled)
 const receipt=JSON.parse(read('operation-integration.json'))
 const previous=historicalBlob(settled.previousReceiptSourceSha+':apps/srm/operation-integration.json')
 assert.equal(hash(previous),settled.previousReceiptDigest)
 for(const[k,v]of Object.entries(JSON.parse(previous)))assert.deepEqual(receipt.oilAutonomousReportCompatibility?.previousRootAcceptance?.[k]??receipt[k],v,k)
 assert.equal(settled.producer.projectKey,'ARCHITECTURE');assert.equal(settled.producer.pullRequest,790)
 const sdk=await import('@profitia/platform-contracts/external-call')
 assert.deepEqual(settled.contract,sdk.EXTERNAL_CALL_FAILURE_OBSERVATION)
 assert.equal(await sdk.externalCallSourceDigest(),acceptedSdkSource().sdkDigests.externalCallSourceDigest??actualReceipt.oilAutonomousReportCompatibility?.sdkDigests.externalCallSourceDigest??(apiPath?.sdkDigests.externalCallSourceDigest??postfetch?.sdkDigests.externalCallSourceDigest??clock?.sdkDigests.externalCallSourceDigest??settled.sdkDigests.externalCallSourceDigest))
 const root=new URL('../',import.meta.resolve('@profitia/platform-contracts/external-call'))
 assert.equal(JSON.parse(fs.readFileSync(new URL('package.json',root))).version,acceptedSdkSource().platformVersion)
 for(const[file,digest]of Object.entries(settled.sourceDigests)){
  assert.equal(hash(historicalBlob(settled.producer.sourceSha+':packages/platform-contracts/'+file)),digest,'producer '+file)
  if(!file.startsWith('test/')&&file!=='package-lock.json')assert.equal(hash(fs.readFileSync(new URL(file,root))),sdkCurrentSourceDigests[file]??apiPath?.sourceDigests[file]??receipt.xrayAppShellPresentation?.sourceDigests?.[file]??postfetch?.sourceDigests[file]??clock?.sourceDigests[file]??digest,'installed '+file)
 }
 for(const[file,digest]of Object.entries(settled.applicationSourceDigests))assert.equal(hash(beforeClock(file)),digest,file)
 for(const flag of ['redirectPolicyChanged','providerRetryAdded','sourceFailureBypassed','humanAuthorityChanged','sqlSchemaChanged','runtimeDeploymentClaimed','performanceThresholdsClaimed'])assert.equal(settled[flag],false,flag)
})

test('Source clock adoption preserves complete history and exact producer while retaining 30s bounds',async()=>{
 const receipt=JSON.parse(fs.readFileSync(new URL('../operation-integration.json',import.meta.url))),a=receipt.sourceLeaseClockRecovery
 const previous=historicalBlob(a.previousReceiptSourceSha+':apps/srm/operation-integration.json')
 assert.equal(hash(previous),a.previousReceiptDigest)
 for(const[k,v]of Object.entries(JSON.parse(previous)))assert.deepEqual(receipt.oilAutonomousReportCompatibility?.previousRootAcceptance?.[k]??receipt[k],v,k)
 assert.equal(a.producer.pullRequest,793);assert.equal(a.maximumLeaseMs,30000);assert.equal(a.maximumClockDivergenceMs,1000)
 assert.equal(a.subtractsEntireQueryRoundTrip,true);assert.equal(a.currentSourceChecksPreserved,true)
 assert.equal(a.schemaOrPolicyChanges,false);assert.equal(a.peerWireContractChanged,false)
 const sdk=await import('@profitia/platform-contracts/external-call'),root=new URL('../',import.meta.resolve('@profitia/platform-contracts/external-call'))
 assert.equal(await sdk.externalCallSourceDigest(),acceptedSdkSource().sdkDigests.externalCallSourceDigest??actualReceipt.oilAutonomousReportCompatibility?.sdkDigests.externalCallSourceDigest??apiPath?.sdkDigests.externalCallSourceDigest??postfetch?.sdkDigests.externalCallSourceDigest??a.sdkDigests.externalCallSourceDigest)
 for(const[file,digest]of Object.entries(a.sourceDigests)){
  assert.equal(hash(historicalBlob(a.producer.sourceSha+':packages/platform-contracts/'+file)),digest,'producer '+file)
  if(file!=='package-lock.json')assert.equal(hash(fs.readFileSync(new URL(file,root))),sdkCurrentSourceDigests[file]??apiPath?.sourceDigests[file]??receipt.xrayAppShellPresentation?.sourceDigests?.[file]??postfetch?.sourceDigests[file]??digest,'installed '+file)
 }
 for(const[file,digest]of Object.entries(a.applicationSourceDigests))assert.equal(hash(beforePostfetch(file)),digest,file)
})

test('FRESH postfetch adoption preserves exact history, producer and current security boundaries',async()=>{
 const receipt=JSON.parse(read('operation-integration.json')),a=receipt.freshPostfetchRecovery
 const previous=historicalBlob(a.previousReceiptSourceSha+':apps/srm/operation-integration.json')
 assert.equal(hash(previous),a.previousReceiptDigest)
 for(const[k,v]of Object.entries(JSON.parse(previous)))assert.deepEqual(receipt.oilAutonomousReportCompatibility?.previousRootAcceptance?.[k]??receipt[k],v,k)
 assert.equal(a.producer.projectKey,'ARCHITECTURE');assert.equal(a.producer.pullRequest,797);assert.equal(a.platformVersion,'1.32.3')
 assert.equal(a.currentIdentityReadsParallel,true);assert.equal(a.durableAuthorizationCache,false);assert.equal(a.sourceCurrentChecksPreserved,true)
 for(const flag of ['peerWireContractChanged','runtimeDeploymentClaimed','performanceThresholdsClaimed','uiOrRoutingChanged'])assert.equal(a[flag],false,flag)
 const sdk=await import('@profitia/platform-contracts/identity-provider'),root=new URL('../',import.meta.resolve('@profitia/platform-contracts/identity-provider'))
 assert.equal(await sdk.identitySourceDigest(),sdkSourceAcceptance.sdkDigests.identitySourceDigest??a.sdkDigests.identitySourceDigest)
  const historicalIdentity=createHash('sha256')
  for(const file of ['src/identity-provider.mjs','src/identity-provider.d.mts'])historicalIdentity.update(historicalBlob(a.producer.sourceSha+':packages/platform-contracts/'+file))
  assert.equal(historicalIdentity.digest('hex'),a.sdkDigests.identitySourceDigest,'immutable producer identity aggregate')
 assert.equal(await currentHumanReadSourceDigest(),acceptedSdkSource().sdkDigests.currentHumanReadSourceDigest??actualReceipt.oilAutonomousReportCompatibility?.sdkDigests.currentHumanReadSourceDigest??actualReceipt.assistantM1SourceCompatibility.sdkDigests.currentHumanReadSourceDigest)
 for(const[file,digest]of Object.entries(a.sourceDigests)){
  assert.equal(hash(historicalBlob(a.producer.sourceSha+':packages/platform-contracts/'+file)),digest,'producer '+file)
  if(file!=='package-lock.json')assert.equal(hash(fs.readFileSync(new URL(file,root))),sdkCurrentSourceDigests[file]??apiPath?.sourceDigests[file]??receipt.xrayAppShellPresentation?.sourceDigests?.[file]??digest,'installed '+file)
 }
 for(const[file,digest]of Object.entries(a.applicationSourceDigests))assert.equal(hash(beforePreparedEvidence(file)),digest,file)
})

test('prepared evidence recovery preserves prior acceptance, current SDK authority and protected source provenance',()=>{
 const receipt=JSON.parse(read('operation-integration.json')),a=receipt.freshPreparedEvidenceRecovery;
 const previous=historicalBlob(a.previousReceiptSourceSha+':apps/srm/operation-integration.json');
 assert.equal(hash(previous),a.previousReceiptDigest);
 for(const[k,v]of Object.entries(JSON.parse(previous)))assert.deepEqual(receipt.oilAutonomousReportCompatibility?.previousRootAcceptance?.[k]??receipt[k],v,k);
 assert.equal(a.platformVersion,'1.32.3');assert.equal(a.sourceArchiveLockPreserved,true);
 for(const flag of['serverAuthorityChecksChanged','sourcePoliciesChanged','paidRetriesAdded','uiOrRoutingChanged','runtimeDeploymentClaimed','performanceThresholdsClaimed'])assert.equal(a[flag],false,flag);
 assert(Object.keys(a.applicationSourceDigests).length>=9);
 for(const[file,digest]of Object.entries(a.applicationSourceDigests))assert.equal(hash(beforeMsrEligibility(file)),digest,file);
});


test('MSR eligibility recovery preserves every accepted receipt and uses the original current-filing selection',()=>{
 const receipt=JSON.parse(read('operation-integration.json')),a=receipt.freshMsrEligibilityRecovery;
 const previous=historicalBlob(a.previousReceiptSourceSha+':apps/srm/operation-integration.json');
 assert.equal(hash(previous),a.previousReceiptDigest);
 for(const[k,v]of Object.entries(JSON.parse(previous)))assert.deepEqual(receipt.oilAutonomousReportCompatibility?.previousRootAcceptance?.[k]??receipt[k],v,k);
 assert.equal(a.platformVersion,'1.32.3');
 for(const flag of['sourceArchiveLockPreserved','originalMsrSelectorReused','currentMsrPathPreserved','historicalAndNonFinancialIasRetained'])assert.equal(a[flag],true,flag);
 for(const flag of['serverAuthorityChecksChanged','sourcePoliciesChanged','paidRetriesAdded','uiOrRoutingChanged','runtimeDeploymentClaimed','performanceThresholdsClaimed'])assert.equal(a[flag],false,flag);
 assert(Object.keys(a.applicationSourceDigests).length>=8);
 for(const[file,digest]of Object.entries(a.applicationSourceDigests))assert.equal(hash(beforeProjectionCpu(file)),digest,file);
});


test('financial CPU recovery preserves accepted history, projection version and all authority boundaries',()=>{
 const receipt=JSON.parse(read('operation-integration.json')),a=receipt.freshProjectionCpuRecovery;
 const previous=historicalBlob(a.previousReceiptSourceSha+':apps/srm/operation-integration.json');
 assert.equal(hash(previous),a.previousReceiptDigest);
 for(const[k,v]of Object.entries(JSON.parse(previous)))assert.deepEqual(receipt.oilAutonomousReportCompatibility?.previousRootAcceptance?.[k]??receipt[k],v,k);
 assert.equal(a.platformVersion,'1.32.3');
 assert.equal(a.documentMappingVersionChanged,false);assert.equal(a.invocationOnlyFamilyPreparation,true);
 for(const flag of['serverAuthorityChecksChanged','sourcePoliciesChanged','paidRetriesAdded','uiOrRoutingChanged','runtimeDeploymentClaimed','performanceThresholdsClaimed'])assert.equal(a[flag],false,flag);
 assert(Object.keys(a.applicationSourceDigests).length>=10);
 for(const[file,digest]of Object.entries(a.applicationSourceDigests))assert.equal(hash(beforePersisted(file)),digest,file);
});


test('persisted Source result reuse preserves all prior receipts and current security boundaries',()=>{
 const receipt=JSON.parse(read('operation-integration.json')),a=receipt.freshPersistedResultRecovery;
 const previous=historicalBlob(a.previousReceiptSourceSha+':apps/srm/operation-integration.json');
 assert.equal(hash(previous),a.previousReceiptDigest);
 for(const[k,v]of Object.entries(JSON.parse(previous)))assert.deepEqual(receipt.oilAutonomousReportCompatibility?.previousRootAcceptance?.[k]??receipt[k],v,k);
 assert.equal(a.platformVersion,'1.32.3');
 for(const flag of ['onlyAtomicInsertMayReuse','actualReturningRows','existingHistoryReadPreserved','sourceCommitAndReceiptPreserved','peerBoundaryTiming'])assert.equal(a[flag],true,flag);
 for(const flag of ['serverAuthorityChecksChanged','sourcePoliciesChanged','paidRetriesAdded','uiOrRoutingChanged','runtimeDeploymentClaimed','performanceThresholdsClaimed'])assert.equal(a[flag],false,flag);
 assert(Object.keys(a.applicationSourceDigests).length>=10);
 for(const[file,digest]of Object.entries(a.applicationSourceDigests))assert.equal(hash(beforeCurrentPci(file)),digest,file);
});

test('document writer reuse preserves accepted history, current authority and provider boundaries',()=>{
 const receipt=JSON.parse(read('operation-integration.json')),a=receipt.freshDocumentWriteReuseRecovery;
 const previous=historicalBlob(a.previousReceiptSourceSha+':apps/srm/operation-integration.json');assert.equal(hash(previous),a.previousReceiptDigest);
 for(const[k,v]of Object.entries(JSON.parse(previous)))assert.deepEqual(receipt.oilAutonomousReportCompatibility?.previousRootAcceptance?.[k]??receipt[k],v,k);
 assert.equal(a.platformVersion,'1.32.3');
 for(const flag of ['onceOnlyArchiveRowCapture','actualDocumentRowsReused','betterProjectionFallbackPreserved','boundedProviderResponseObservation'])assert.equal(a[flag],true,flag);
 for(const flag of ['serverAuthorityChecksChanged','sourcePoliciesChanged','paidRetriesAdded','uiOrRoutingChanged','runtimeDeploymentClaimed','performanceThresholdsClaimed'])assert.equal(a[flag],false,flag);
 assert(Object.keys(a.applicationSourceDigests).length>=12);
 for(const[file,digest]of Object.entries(a.applicationSourceDigests))assert.equal(hash(beforeRecordBound(file)),digest,file);
});

// Previous acceptances remain frozen and independently executable.
export function assertPciReceiptIntegrity(receipt, readCurrent, readHistorical) {
 const c=receipt.pciMain801IntegrityCompatibility,a=receipt.pciReceiptIntegrityCompatibility
 assert.equal(c.taskId,'SRM-PCI798-RECEIPT-INTEGRITY-20261030')
 assert.equal(c.scope,'ADDITIVE_TEST_SOURCE_CONTINUITY_ONLY')
 assert.equal(c.targetEnvironment,'development')
 assert.equal(c.previousReceiptSourceSha,'00452a23d42fc3f97e36dd3685913f99d9361222')
 assert.equal(c.previousPciSourceSha,'cb798b405465ae43c09291f94d894f986eaeddfc')
 const main=readHistorical(c.previousReceiptSourceSha,'apps/srm/operation-integration.json')
 const pci=readHistorical(c.previousPciSourceSha,'apps/srm/operation-integration.json')
 assert.equal(hash(main),c.previousReceiptSha256)
 assert.equal(hash(pci),c.previousPciReceiptSha256)
 assert.deepEqual(a,JSON.parse(pci).pciReceiptIntegrityCompatibility,'original approved SRM continuation is immutable')
 const {pciMain801IntegrityCompatibility:continuation,pciReceiptIntegrityCompatibility:original,...preserved}=receipt
 assert.deepEqual(preserved,JSON.parse(main),'all accepted main801/main803 receipts remain unchanged')
 assert.equal(a.previousReceiptSourceSha,'5c87c18192b405c907ca5575adc40a4cbb63d074')
 const older=readHistorical(a.previousReceiptSourceSha,'apps/srm/operation-integration.json')
 assert.equal(hash(older),a.previousReceiptSha256)
 const {pciReceiptIntegrityCompatibility:oldContinuation,...oldPreserved}=JSON.parse(pci)
 assert.deepEqual(oldPreserved,JSON.parse(older),'the previous PCI acceptance did not rewrite history')
 assert.deepEqual(Object.keys(c.applicationSourceDigests).sort(),[
  'scripts/native-execution-adoption.test.mjs','scripts/rural-location-release.test.mjs','scripts/xray-performance-adoption.test.mjs',
  'scripts/xray-workflow-contract.test.ts','src/server/peer-read-boundary.test.ts','src/server/supplier-location-geocoding-runtime.test.ts'
 ])
 for(const record of [a,c])for(const flag of ['runtimeChanged','authorizationChanged','sqlChanged','contractsChanged','businessDataChanged','runtimeDeploymentPerformed','paidAcquisitionsPerformed'])assert.equal(record[flag],false,flag)
 for(const[file,digest]of Object.entries(a.applicationSourceDigests)){
  const bytes=c.applicationSourceDigests[file]?readHistorical(c.previousPciSourceSha,'apps/srm/'+file):readCurrent('apps/srm/'+file)
  assert.equal(hash(bytes),digest,'original PCI SRM '+file)
 }
 for(const[file,digest]of Object.entries(c.applicationSourceDigests))assert.equal(hash(readCurrent('apps/srm/'+file)),digest,'current SRM '+file)
 const consumerBytes=readCurrent('apps/sg-runtime/operation-integration.json')
 assert.equal(hash(consumerBytes),a.currentSg2ReceiptSha256)
 const consumer=JSON.parse(consumerBytes)
 assert.equal(hash(JSON.stringify(consumer.pciLiveAcceptanceStabilization)),'bdb51cd9af2ebb03d508e2610d0a57d9aa28a070487ae5772d1cca03c2d233fb')
 const {pciMain800IntegrityCompatibility:sgContinuation,pciLiveAcceptanceStabilization:originalPci,...preservedConsumer}=consumer
 assert.deepEqual(preservedConsumer,JSON.parse(readHistorical(a.previousReceiptSourceSha,'apps/sg-runtime/operation-integration.json')))
 const expected={ '../sg-runtime/operation-integration.json':a.currentSg2ReceiptSha256 }
 for(const[file,digest]of Object.entries({...originalPci.applicationSourceDigests,...sgContinuation.applicationSourceDigests}))expected['../sg-runtime/'+file]=digest
 assert.deepEqual(a.consumerSourceDigests,expected,'exact accepted SG2 sources remain unchanged')
 for(const[file,digest]of Object.entries(a.consumerSourceDigests))assert.equal(hash(readCurrent(posix.normalize('apps/srm/'+file))),digest,'current consumer '+file)
}

test('PCI main801 continuation preserves both histories and rejects current or historical integrity manipulation',()=>{
 const snapshot='ee358a1f131e03e3a36fefd45d29c79a5770c55f'
 const receipt=JSON.parse(historicalBlob(snapshot+':apps/srm/operation-integration.json'))
 const current=file=>historicalBlob(snapshot+':'+file)
 const historical=(sha,file)=>historicalBlob(sha+':'+file)
 assertPciReceiptIntegrity(receipt,current,historical)
 for(const mutate of [
  r=>r.freshPreparedEvidenceRecovery.sourceArchiveLockPreserved=false,
  r=>r.pciReceiptIntegrityCompatibility.applicationSourceDigests['scripts/xray-workflow-contract.test.ts']='0'.repeat(64),
  r=>r.pciMain801IntegrityCompatibility.applicationSourceDigests['scripts/native-execution-adoption.test.mjs']='0'.repeat(64),
  r=>r.pciReceiptIntegrityCompatibility.consumerSourceDigests['../sg-runtime/operation-integration.json']='0'.repeat(64),
  r=>r.unapprovedReceipt={},
  r=>r.pciMain801IntegrityCompatibility.applicationSourceDigests['src/server/unapproved.ts']='0'.repeat(64)
 ]){const changed=structuredClone(receipt);mutate(changed);assert.throws(()=>assertPciReceiptIntegrity(changed,current,historical))}
 const first='apps/srm/scripts/native-execution-adoption.test.mjs'
 assert.throws(()=>assertPciReceiptIntegrity(receipt,file=>file===first?Buffer.concat([current(file),Buffer.from('\n// deliberate integrity fault')]):current(file),historical))
 assert.throws(()=>assertPciReceiptIntegrity(receipt,current,(sha,file)=>Buffer.concat([historical(sha,file),Buffer.from(' ')])))
})


export function assertFinalPciIntegrity(receipt, readCurrent, readHistorical) {
 const f=receipt.pciFinalIntegrationCompatibility
 assert.equal(f.taskId,'SRM-PCI798-FINAL-INTEGRITY-20261030')
 assert.equal(f.scope,'ADDITIVE_TEST_SOURCE_CONTINUITY_ONLY')
 assert.equal(f.targetEnvironment,'development')
 assert.equal(f.mainSourceSha,'3ba8c572882cd157f4370769772fdca5b785bc53')
 assert.equal(f.pciSourceSha,'ee358a1f131e03e3a36fefd45d29c79a5770c55f')
 const mainBytes=readHistorical(f.mainSourceSha,'apps/srm/operation-integration.json')
 const pciBytes=readHistorical(f.pciSourceSha,'apps/srm/operation-integration.json')
 assert.equal(hash(mainBytes),f.mainReceiptSha256)
 assert.equal(hash(pciBytes),f.pciReceiptSha256)
 const main=JSON.parse(mainBytes),pci=JSON.parse(pciBytes)
 const {pciFinalIntegrationCompatibility:final,pciReceiptIntegrityCompatibility:first,pciMain801IntegrityCompatibility:second,...preserved}=receipt
 assert.deepEqual(preserved,main,'all accepted main receipts, including CPU recovery, are immutable')
 assert.deepEqual(first,pci.pciReceiptIntegrityCompatibility,'first PCI continuation is immutable')
 assert.deepEqual(second,pci.pciMain801IntegrityCompatibility,'second PCI continuation is immutable')
 assert.deepEqual(Object.keys(f.applicationSourceDigests).sort(),[
  'scripts/native-execution-adoption.test.mjs','scripts/rural-location-release.test.mjs','scripts/xray-performance-adoption.test.mjs',
  'scripts/xray-workflow-contract.test.ts','src/server/peer-read-boundary.test.ts','src/server/supplier-location-geocoding-runtime.test.ts'
 ])
 for(const flag of ['runtimeChanged','authorizationChanged','sqlChanged','contractsChanged','businessDataChanged','runtimeDeploymentPerformed','paidAcquisitionsPerformed'])assert.equal(f[flag],false,flag)
 for(const[file,digest]of Object.entries(f.applicationSourceDigests))assert.equal(hash(readCurrent('apps/srm/'+file)),digest,'current approved test '+file)
 const acceptedPciSource=file=>f.applicationSourceDigests[posix.relative('apps/srm',file)]?readHistorical(f.pciSourceSha,file):readCurrent(file)
 assertPciReceiptIntegrity(pci,acceptedPciSource,readHistorical)
 for(const[file,digest]of Object.entries(main.freshProjectionCpuRecovery.applicationSourceDigests)){
  const path=posix.normalize('apps/srm/'+file)
  const bytes=f.applicationSourceDigests[file]?readHistorical(f.mainSourceSha,path):readCurrent(path)
  assert.equal(hash(bytes),digest,'accepted CPU recovery source '+file)
 }
}

test('final PCI integration preserves both accepted histories and rejects unapproved current-source changes',()=>{
 const snapshot='e15a0d8865a8e91812ad5d613c37059ef33b97dd'
 const receipt=JSON.parse(historicalBlob(snapshot+':apps/srm/operation-integration.json'))
 const current=file=>historicalBlob(snapshot+':'+file)
 const historical=(sha,file)=>historicalBlob(sha+':'+file)
 assertFinalPciIntegrity(receipt,current,historical)
 const faults=[
  r=>r.freshProjectionCpuRecovery.invocationOnlyFamilyPreparation=false,
  r=>r.pciReceiptIntegrityCompatibility.currentSg2ReceiptSha256='0'.repeat(64),
  r=>r.pciMain801IntegrityCompatibility.applicationSourceDigests['scripts/native-execution-adoption.test.mjs']='0'.repeat(64),
  r=>r.pciFinalIntegrationCompatibility.applicationSourceDigests['scripts/xray-performance-adoption.test.mjs']='0'.repeat(64),
  r=>r.pciFinalIntegrationCompatibility.applicationSourceDigests['src/server/unapproved.ts']='0'.repeat(64),
  r=>r.pciFinalIntegrationCompatibility.authorizationChanged=true,
  r=>r.pciFinalIntegrationCompatibility.taskId='UNAPPROVED',
  r=>r.unapprovedReceipt={}
 ]
 for(const mutate of faults){const changed=structuredClone(receipt);mutate(changed);assert.throws(()=>assertFinalPciIntegrity(changed,current,historical))}
 for(const path of ['apps/srm/scripts/xray-performance-adoption.test.mjs','apps/srm/src/server/financial-documents.ts','apps/sg-runtime/operation-integration.json']){
  assert.throws(()=>assertFinalPciIntegrity(receipt,file=>file===path?Buffer.concat([current(file),Buffer.from('\n// intentional integrity fault')]):current(file),historical))
 }
 assert.throws(()=>assertFinalPciIntegrity(receipt,current,(sha,file)=>Buffer.concat([historical(sha,file),Buffer.from(' ')])))
})


const PCI_INPUT_INTEGRITY_FILES=["scripts/native-execution-adoption.test.mjs","scripts/rural-location-release.test.mjs","scripts/xray-performance-adoption.test.mjs","scripts/xray-workflow-contract.test.ts","src/server/full-ui-parity-adoption.test.ts","src/server/peer-read-boundary.test.ts","src/server/supplier-location-geocoding-runtime.test.ts"]
export function assertPciInputIntegrity(receipt,readCurrent,readHistorical){
 const a=receipt.pciSmartInputIntegrityContinuation
 assert.equal(a.taskId,'SRM-PCI-SMART-LIVE-400-INTEGRITY-20261101');assert.equal(a.previousReceiptSourceSha,'4040eaf576c6934ede4f9040e52c5c3f9e8bd9fa')
 const bytes=readHistorical(a.previousReceiptSourceSha,'apps/srm/operation-integration.json'),prior=JSON.parse(bytes)
 assert.equal(hash(bytes),a.previousReceiptSha256)
 const {pciSmartInputIntegrityContinuation,...preserved}=receipt
 assert.deepEqual(preserved,prior,'all original SRM receipts and digests remain immutable')
 assert.deepEqual(Object.keys(a.applicationSourceDigests).sort(),PCI_INPUT_INTEGRITY_FILES)
 for(const[file,digest]of Object.entries(a.applicationSourceDigests))assert.equal(hash(readCurrent('apps/srm/'+file)),digest,'exact SRM integrity source '+file)
 const host=JSON.parse(readCurrent('apps/sg-runtime/operation-integration.json'))
 assert.equal(host.pciSmartInputCorrective.taskId,'SG2-PCI-SMART-LIVE-400-CORRECTIVE-20261101')
 assert.deepEqual(Object.keys(a.consumerSourceDigests).sort(),['../sg-runtime/operation-integration.json',...Object.keys(host.pciSmartInputCorrective.applicationSourceDigests).map(f=>'../sg-runtime/'+f)].sort())
 for(const[file,digest]of Object.entries(a.consumerSourceDigests))assert.equal(hash(readCurrent(posix.normalize('apps/srm/'+file))),digest,'exact SG2 corrective consumer '+file)
 for(const flag of ['runtimeChanged','authorizationChanged','sqlChanged','contractsChanged','businessDataChanged','runtimeDeploymentPerformed','paidAcquisitionsPerformed'])assert.equal(a[flag],false,flag)
 return {prior,previousBytes:file=>Object.hasOwn(a.applicationSourceDigests,posix.relative('apps/srm',file))||Object.hasOwn(a.consumerSourceDigests,posix.relative('apps/srm',file))?readHistorical(a.previousReceiptSourceSha,file):readCurrent(file)}
}
export function assertCurrentPciIntegrity(receipt,readCurrent,readHistorical){
 if(receipt.sourceHubApiPathCompatibility){const n=assertSourceHubApiPathCompatibility(receipt,readCurrent,readHistorical);return assertCurrentPciIntegrity(n.prior,n.previousBytes,readHistorical)}
 if(receipt.productAnalyticsMainHostCompatibility){const n=assertProductAnalyticsMainHostContinuation(receipt,readCurrent,readHistorical);return assertCurrentPciIntegrity(n.prior,n.previousBytes,readHistorical)}
 if(receipt.productAnalyticsRootClaimTestContinuation){const n=assertProductAnalyticsRootClaimContinuation(receipt,readCurrent,readHistorical);return assertCurrentPciIntegrity(n.prior,n.previousBytes,readHistorical)}
 if(receipt.productAnalyticsHostIntegrityContinuation){const n=assertProductAnalyticsHostContinuation(receipt,readCurrent,readHistorical);return assertCurrentPciIntegrity(n.prior,n.previousBytes,readHistorical)}
 if(receipt.marketHistoryHostIntegrityContinuation){const n=assertMarketHistoryHostContinuation(receipt,readCurrent,readHistorical);return assertCurrentPciIntegrity(n.prior,n.previousBytes,readHistorical)}
 if(Object.hasOwn(receipt,'rootAtomicClaimAdoption')){
  const a=receipt.rootAtomicClaimAdoption;
  assert.equal(a.taskId,'SRM-XRAY-FRESH-PERFORMANCE-RECOVERY-20261029');assert.equal(a.targetEnvironment,'development');
  assert.equal(a.platformVersion,'1.32.3');assert.equal(a.producerSourceRef,'3a494b5432555935168c060be5950589d550d276');
  assert.equal(a.sourceDigest,'254ba501e76c0b55ce7c6cdba74f0dc441b2959c7c8506d2b3dc380d6e47830f');
  assert.equal(a.schemaDigest,'1c1784b3c92753ccc28f7c34af89e26f1784a632859d5dbe45a9f5f3d08f6c0d');
  assert.equal(a.producerAcceptance.status,'SOURCE_GO');assert.equal(a.producerAcceptance.sourceMergeSha,'35ab64e13a549fdce2876c2ef65f229044c5f2de');
  const bytes=readHistorical(a.previousReceiptSourceSha,'apps/srm/operation-integration.json');assert.equal(hash(bytes),a.previousReceiptSha256);
  const {rootAtomicClaimAdoption,...preserved}=receipt,prior=JSON.parse(bytes.toString());
  assert.deepEqual(preserved,prior,'every accepted receipt remains immutable through Root claim adoption');
  assert.deepEqual(Object.keys(a.applicationSourceDigests).sort(),[
   'src/server/company-classification.ts','src/server/fresh-report.ts','src/server/supplier-api-composition.ts',
   'src/server/supplier-native-runtime.ts','src/server/root-atomic-claim-adoption.test.ts','deployment/root-atomic-claim-targets.json',
   'scripts/ready-report.integration.test.mjs','scripts/xray-workflow-contract.test.ts','scripts/native-execution-adoption.test.mjs','scripts/rural-location-release.test.mjs','scripts/xray-performance-adoption.test.mjs','scripts/location-cache.integration.test.mjs','scripts/root-atomic-claim-release.mjs','scripts/root-atomic-claim-release.test.mjs',
   'src/server/peer-read-boundary.test.ts','src/server/supplier-location-geocoding-runtime.test.ts','src/server/full-ui-parity-adoption.test.ts',
   'package.json','package-lock.json'].sort());
  for(const[file,digest]of Object.entries(a.applicationSourceDigests))assert.equal(hash(readCurrent('apps/srm/'+file)),digest,file);
  for(const key of ['sharedSdkUnchanged','lateWorkAccountChecksPreserved','finalDisclosureCheckPreserved'])assert.equal(a[key],true,key);
  for(const key of ['defaultEnabled','paidPoliciesChanged','historyReset','uiChanged'])assert.equal(a[key],false,key);
  return assertCurrentPciIntegrity(prior,file=>Object.hasOwn(a.applicationSourceDigests,posix.relative('apps/srm',file))?readHistorical(a.previousReceiptSourceSha,file):readCurrent(file),readHistorical);
 }
 if(receipt.sentryHostIntegrityContinuation){const n=assertSentryHostContinuation(receipt,readCurrent,readHistorical);return assertCurrentPciIntegrity(n.prior,n.previousBytes,readHistorical)}
 if(Object.hasOwn(receipt,'mgbiResponseEnvelopeRecovery')){

  const a=receipt.mgbiResponseEnvelopeRecovery,bytes=readHistorical(a.previousReceiptSourceSha,'apps/srm/operation-integration.json');
  assert.equal(a.taskId,'SRM-XRAY-FRESH-PERFORMANCE-RECOVERY-20261029');assert.equal(a.scope,'FINITE_MGBI_RESPONSE_AND_DIAGNOSTIC_CORRELATION');
  assert.equal(a.targetEnvironment,'development');assert.equal(a.platformVersion,'1.32.3');
  assert.equal(a.previousReceiptSourceSha,'7b0ec69b9c5bbc504483c734b09b4f8f242dea8f');assert.equal(hash(bytes),a.previousReceiptDigest);
  assert.equal(a.previousMaximumResponseBytes,2097152);assert.equal(a.maximumResponseBytes,4194304);assert.equal(a.observedFinancialResponseBytes,2815139);
  const {mgbiResponseEnvelopeRecovery,...preserved}=receipt,prior=JSON.parse(bytes.toString());assert.deepEqual(preserved,prior,'Every accepted receipt remains immutable');
  assert.deepEqual(Object.keys(a.applicationSourceDigests).sort(),["db/private-store/034-mgbi-record-envelope-versioned.sql","deployment/mgbi-record-envelope-activation-2026-11-01.json","deployment/mgbi-record-response-bound-2026-11-01.json","scripts/corporate-source.integration.test.mjs","scripts/mgbi-record-envelope-activation.test.mjs","scripts/native-execution-adoption.test.mjs","scripts/request-quota-adoption.test.mjs","scripts/rural-location-release.test.mjs","scripts/xray-performance-adoption.test.mjs","scripts/xray-workflow-contract.test.ts","src/server/company-source-policy.test.ts","src/server/full-ui-parity-adoption.test.ts","src/server/mgbi-response-bound.test.ts","src/server/mgbi-response-bound.ts","src/server/peer-read-boundary.test.ts","src/server/peer-xray.test.ts","src/server/peer-xray.ts","src/server/supplier-location-geocoding-runtime.test.ts"]);
  for(const [file,digest]of Object.entries(a.applicationSourceDigests))assert.equal(hash(readCurrent('apps/srm/'+file)),digest,'Current bounded-response source '+file);
  for(const key of ['currentClerkE1RlsPreserved','sourceHistoryAndCountersPreserved','paidQuotaAndOriginalBudgetUnchanged','oldResponseBoundArtifactPreserved','diagnosticIdsAreNotAuthority','separateCloudApprovalRequired'])assert.equal(a[key],true,key);
  for(const key of ['sdkOrCanonicalSecurityContractChanged','uiOrRoutingChanged','providerRetriesAdded','cloudMutationPerformed','runtimeDeploymentClaimed','performanceThresholdsClaimed','excludedEnvironmentChanges'])assert.equal(a[key],false,key);
  assertCurrentPciIntegrity(prior,file=>Object.hasOwn(a.applicationSourceDigests,posix.relative('apps/srm',file))?readHistorical(a.previousReceiptSourceSha,file):readCurrent(file),readHistorical);return;
 }

 if(receipt.xrayStyleIsolationConsumerAcceptance){const n=assertStyleConsumerAcceptance(receipt,readCurrent,readHistorical);return assertCurrentPciIntegrity(n.prior,n.previousBytes,readHistorical)}
 if(Object.hasOwn(receipt,'freshPreparationRecovery')){
  const a=receipt.freshPreparationRecovery,bytes=readHistorical(a.previousReceiptSourceSha,'apps/srm/operation-integration.json')
  assert.equal(a.taskId,'SRM-XRAY-FRESH-PERFORMANCE-RECOVERY-20261029');assert.equal(a.scope,'FINITE_DATA_COMPANY_TRANSACTION_AND_CLOSED_PRESENTATION_ADMISSION')
  assert.equal(a.targetEnvironment,'development');assert.equal(a.platformVersion,'1.32.3')
  assert.equal(a.previousReceiptSourceSha,'7e20e2c7f4f5fc936d91dc869956aeb71376567f');assert.equal(hash(bytes),a.previousReceiptDigest)
  const {freshPreparationRecovery,...preserved}=receipt,prior=JSON.parse(bytes);assert.deepEqual(preserved,prior,'Every previous receipt remains immutable')
  assert.deepEqual(Object.keys(a.applicationSourceDigests).sort(),["middleware.test.ts","middleware.ts","package.json","scripts/corporate-source.integration.test.mjs","scripts/financial-document-statement.integration.test.mjs","scripts/native-execution-adoption.test.mjs","scripts/organisation-location-grants.integration.test.mjs","scripts/request-quota-adoption.test.mjs","scripts/rural-location-release.test.mjs","scripts/xray-performance-adoption.test.mjs","scripts/xray-workflow-contract.test.ts","src/server/company-source-policy.test.ts","src/server/db-native-work.test.ts","src/server/db.ts","src/server/financial-documents.test.ts","src/server/financial-documents.ts","src/server/financial-revisions.test.ts","src/server/financial-revisions.ts","src/server/full-ui-parity-adoption.test.ts","src/server/mgbi-archive.test.ts","src/server/mgbi-archive.ts","src/server/peer-read-boundary.test.ts","src/server/peer-xray-presentation.test.ts","src/server/supplier-location-geocoding-runtime.test.ts","src/server/supplier-native-work-store.ts","src/server/supplier-payload-capture.test.ts"])
  for(const[file,digest]of Object.entries(a.applicationSourceDigests))assert.equal(hash(readCurrent('apps/srm/'+file)),digest,'Current financial comparison preparation '+file)
  for(const key of ["financialValuesPreserved", "sourceChecksumsPreserved", "historicalContentHashesPreserved", "sameNumericPolishPositionOrder", "currentClerkE1RlsPreserved", "sameReadyAndProviderRouting", "exactCompleteCanonicalSdkDigests", "sameOriginalArchiveBytes", "currentWorkEntryAndOutcomePreserved", "sameClientAndTransaction", "fullPhysicalContextProofBeforeAndAfter", "rowRlsOnEveryStatement", "noReusableAuthorizationDecision", "strictCaptureForUnrecognizedData", "closedPresentationAdmissionOnly", "acceptedFullUiSourcesUnchanged"])assert.equal(a[key],true,key)
  for(const key of ["sharedSdkChanged", "sqlSchemaOrPolicyChanged", "providerRetriesAdded", "paidAcquisitionsPerformed", "runtimeDeploymentClaimed", "performanceThresholdsClaimed", "publicUiOrMapsEngineChanged", "excludedEnvironmentChanges"])assert.equal(a[key],false,key)
  assertCurrentPciIntegrity(prior,file=>Object.hasOwn(a.applicationSourceDigests,posix.relative('apps/srm',file))?readHistorical(a.previousReceiptSourceSha,file):readCurrent(file),readHistorical)
  return
 }


 if(receipt.pciSmartInputIntegrityContinuation){const n=assertPciInputIntegrity(receipt,readCurrent,readHistorical);return assertCurrentPciIntegrity(n.prior,n.previousBytes,readHistorical)}
 if(Object.hasOwn(receipt,'fullUiParityAdoption')){
  const a=receipt.fullUiParityAdoption,bytes=readHistorical(a.previousReceiptSourceSha,'apps/srm/operation-integration.json')
  assert.equal(a.taskId,'SRM-XRAY-FULL-UI-PARITY-B-20261031');assert.equal(a.projectKey,'SRM');assert.equal(a.targetEnvironment,'development');assert.equal(a.publicUi.version,'0.4.0')
  assert.equal(hash(bytes),a.previousReceiptDigest)
  const {fullUiParityAdoption,...preserved}=receipt,prior=JSON.parse(bytes)
  assert.deepEqual(preserved,prior,'All accepted FRESH receipts remain immutable after full UI adoption')
  for(const[file,digest]of Object.entries(a.applicationSourceDigests))assert.equal(hash(readCurrent(posix.normalize('apps/srm/'+file))),digest,'Current full UI '+file)
  for(const[file,digest]of Object.entries(a.unchangedDomainSourceDigests)){assert.equal(hash(readCurrent(file)),digest,file);assert.equal(hash(readHistorical(a.previousReceiptSourceSha,file)),digest,'Unchanged FRESH '+file)}
  for(const flag of ['financialEngineChanged','identityOrE1Changed','providerRoutingChanged','schemaChanged','productDeploymentPerformed'])assert.equal(a[flag],false,flag)
  const host=JSON.parse(readCurrent('apps/sg-runtime/operation-integration.json'));let precedingHost
  if(host.fullUiParityAdoption){
   const h=host.fullUiParityAdoption,previous=readHistorical(h.previousReceiptSourceSha,'apps/sg-runtime/operation-integration.json');assert.equal(hash(previous),h.previousReceiptDigest)
   const {fullUiParityAdoption,...preservedHost}=host;assert.deepEqual(preservedHost,JSON.parse(previous));precedingHost=previous
   for(const[file,digest]of Object.entries(h.applicationSourceDigests))assert.equal(hash(readCurrent(posix.normalize('apps/sg-runtime/'+file))),digest,'Current host '+file)
  }
  assertCurrentPciIntegrity(prior,file=>Object.hasOwn(a.applicationSourceDigests,posix.relative('apps/srm',file))?readHistorical(a.previousReceiptSourceSha,file):host.fullUiParityAdoption&&Object.hasOwn(host.fullUiParityAdoption.applicationSourceDigests,posix.relative('apps/sg-runtime',file))?readHistorical(host.fullUiParityAdoption.previousReceiptSourceSha,file):precedingHost&&file==='apps/sg-runtime/operation-integration.json'?precedingHost:readCurrent(file),readHistorical)
  return
 }

 if(Object.hasOwn(receipt,'pciSmartResultingMainIntegrityContinuation')){
  const a=receipt.pciSmartResultingMainIntegrityContinuation
  assert.equal(a.taskId,'SRM-PCI-SMART-RESULTING-MAIN-INTEGRITY-20261031')
  assert.equal(a.scope,'ADDITIVE_RESULTING_MAIN_TEST_SOURCE_CONTINUITY_ONLY');assert.equal(a.targetEnvironment,'development')
  assert.equal(a.previousReceiptSourceSha,'10efd606f78cb08ae4fccde84b8c2e958bb54d9d');assert.equal(a.previousConsumerSourceSha,a.previousReceiptSourceSha)
  assert.equal(a.consumerSourceSha,'6cceb584fb1d048c89c23a912d935fbcf6cf90c4');assert.equal(a.parentProductPullRequest,825)
  const bytes=readHistorical(a.previousReceiptSourceSha,'apps/srm/operation-integration.json'),prior=JSON.parse(bytes)
  assert.equal(hash(bytes),a.previousReceiptSha256)
  const {pciSmartResultingMainIntegrityContinuation,...preserved}=receipt
  assert.deepEqual(preserved,prior,'every accepted SRM receipt and original digest stays immutable')
  assert.deepEqual(Object.keys(a.applicationSourceDigests).sort(),["scripts/native-execution-adoption.test.mjs", "scripts/rural-location-release.test.mjs", "scripts/xray-performance-adoption.test.mjs", "scripts/xray-workflow-contract.test.ts", "src/server/peer-read-boundary.test.ts", "src/server/supplier-location-geocoding-runtime.test.ts"])
  assert.deepEqual(Object.keys(a.consumerSourceDigests).sort(),["../sg-runtime/components/price-change-index/price-change-index-layer.tsx", "../sg-runtime/operation-integration.json", "../sg-runtime/package.json", "../sg-runtime/tests/adp-appshell-consumer.test.tsx", "../sg-runtime/tests/category-operation.test.ts", "../sg-runtime/tests/diagnostic-telemetry-adoption.test.mjs", "../sg-runtime/tests/identity-runtime.test.ts", "../sg-runtime/tests/integrated-buyer-journey-package.test.mjs", "../sg-runtime/tests/native-sql-roundtrips.test.mjs", "../sg-runtime/tests/operation-context.test.mjs", "../sg-runtime/tests/porr-demo-middleware.test.ts", "../sg-runtime/tests/self-service-account.test.ts", "../sg-runtime/tests/xray-fresh-performance-adoption.test.mjs", "../sg-runtime/tests/xray-gateway.test.ts"])
  for(const[file,digest]of Object.entries({...a.applicationSourceDigests,...a.consumerSourceDigests})){
   const path=posix.normalize('apps/srm/'+file)
   assert.equal(hash(readCurrent(path)),digest,'exact resulting-main integrity source '+file)
   if(Object.hasOwn(a.consumerSourceDigests,file))assert.equal(hash(readHistorical(a.consumerSourceSha,path)),digest,'exact reviewed SG2 correction '+file)
  }
  for(const flag of ['runtimeChanged','authorizationChanged','sqlChanged','contractsChanged','businessDataChanged','runtimeDeploymentPerformed','paidAcquisitionsPerformed'])assert.equal(a[flag],false,flag)
  const original=file=>Object.hasOwn({...a.applicationSourceDigests,...a.consumerSourceDigests},posix.relative('apps/srm',file))?readHistorical(a.previousReceiptSourceSha,file):readCurrent(file)
  assertCurrentPciIntegrity(prior,original,readHistorical)
  return
 }

 if(Object.hasOwn(receipt,'pciSmartPreparationIntegrityContinuation')){
  const a=receipt.pciSmartPreparationIntegrityContinuation
  assert.equal(a.taskId,'SRM-PCI-SMART-PREPARATION-INTEGRITY-20261031')
  assert.equal(a.scope,'ADDITIVE_TEST_SOURCE_CONTINUITY_ONLY');assert.equal(a.targetEnvironment,'development')
  assert.equal(a.previousReceiptSourceSha,'e87e1e9df10ce43ae1c0ee7ca6045f90ae4769f1')
  assert.equal(a.previousConsumerSourceSha,a.previousReceiptSourceSha)
  assert.equal(a.consumerSourceSha,'4a8bede08883264384bcb09300b50e592fd9d43b');assert.equal(a.consumerPullRequest,825)
  const bytes=readHistorical(a.previousReceiptSourceSha,'apps/srm/operation-integration.json'),prior=JSON.parse(bytes)
  assert.equal(hash(bytes),a.previousReceiptSha256)
  const {pciSmartPreparationIntegrityContinuation,...preserved}=receipt
  assert.deepEqual(preserved,prior,'Smart Preparation preserves every prior SRM receipt, including every accepted parallel SRM continuation')
  assert.deepEqual(Object.keys(a.applicationSourceDigests).sort(),["scripts/native-execution-adoption.test.mjs", "scripts/rural-location-release.test.mjs", "scripts/xray-performance-adoption.test.mjs", "scripts/xray-workflow-contract.test.ts", "src/server/peer-read-boundary.test.ts", "src/server/supplier-location-geocoding-runtime.test.ts"])
  assert.deepEqual(Object.keys(a.consumerSourceDigests).sort(),["../sg-runtime/components/price-change-index/price-change-index-layer.tsx", "../sg-runtime/operation-integration.json", "../sg-runtime/package.json", "../sg-runtime/tests/adp-appshell-consumer.test.tsx", "../sg-runtime/tests/category-operation.test.ts", "../sg-runtime/tests/diagnostic-telemetry-adoption.test.mjs", "../sg-runtime/tests/identity-runtime.test.ts", "../sg-runtime/tests/integrated-buyer-journey-package.test.mjs", "../sg-runtime/tests/native-sql-roundtrips.test.mjs", "../sg-runtime/tests/operation-context.test.mjs", "../sg-runtime/tests/porr-demo-middleware.test.ts", "../sg-runtime/tests/self-service-account.test.ts", "../sg-runtime/tests/xray-fresh-performance-adoption.test.mjs", "../sg-runtime/tests/xray-gateway.test.ts"])
  for(const[file,digest]of Object.entries({...a.applicationSourceDigests,...a.consumerSourceDigests})){
   const path=posix.normalize('apps/srm/'+file)
   assert.equal(hash(readCurrent(path)),digest,'Smart Preparation exact current '+file)
   if(Object.hasOwn(a.consumerSourceDigests,file))assert.equal(hash(readHistorical(a.consumerSourceSha,path)),digest,'Reviewed PCI source '+file)
  }
  for(const flag of ['runtimeChanged','authorizationChanged','sqlChanged','contractsChanged','businessDataChanged','runtimeDeploymentPerformed','paidAcquisitionsPerformed','canonActivationPerformed'])assert.equal(a[flag],false,flag)
  const original=file=>Object.hasOwn(a.consumerSourceDigests,posix.relative('apps/srm',file))?readHistorical(a.previousConsumerSourceSha,file):Object.hasOwn(a.applicationSourceDigests,posix.relative('apps/srm',file))?readHistorical(a.previousReceiptSourceSha,file):readCurrent(file)
  assertCurrentPciIntegrity(prior,original,readHistorical)
  return
 }

 if(Object.hasOwn(receipt,'readonlyMissReportAdoption')){
  const a=receipt.readonlyMissReportAdoption,bytes=readHistorical(a.previousReceiptSourceSha,'apps/srm/operation-integration.json')
  assert.equal(a.taskId,'SRM-XRAY-FRESH-PERFORMANCE-RECOVERY-20261029');assert.equal(a.scope,'CURRENT_REPORT_READONLY_MISS_ADOPTION')
  assert.equal(a.targetEnvironment,'development');assert.equal(a.platformVersion,'1.32.3')
  assert.equal(a.previousReceiptSourceSha,'33e8d0227bfe8e2254239b471eab638ba663be90');assert.equal(hash(bytes),a.previousReceiptDigest)
  const {readonlyMissReportAdoption,...preserved}=receipt,prior=JSON.parse(bytes);assert.deepEqual(preserved,prior,'Every previous receipt remains immutable')
  assert.deepEqual(Object.keys(a.applicationSourceDigests).sort(),["package-lock.json","package.json","scripts/corporate-source.integration.test.mjs","scripts/native-execution-adoption.test.mjs","scripts/ready-report.integration.test.mjs","scripts/request-quota-adoption.test.mjs","scripts/rural-location-release.test.mjs","scripts/xray-performance-adoption.test.mjs","scripts/xray-workflow-contract.test.ts","src/server/company-source-policy.test.ts","src/server/fresh-report.ts","src/server/peer-read-boundary.test.ts","src/server/ready-report-read.ts","src/server/supplier-location-geocoding-runtime.test.ts"])
  for(const[file,digest]of Object.entries(a.applicationSourceDigests))assert.equal(hash(readCurrent('apps/srm/'+file)),digest,'Current readonly MISS '+file)
  assert.deepEqual(a.producer,{"projectKey":"ARCHITECTURE","pullRequest":831,"sourceSha":"33e8d0227bfe8e2254239b471eab638ba663be90","reviewedCandidateSha":"b2b52c6a61ab3c3882f60ab5033670046715a5bc","publishedMainSha":"33e8d0227bfe8e2254239b471eab638ba663be90","sourceGo":true,"sourcePhrCommit":"ec7237bff5f4696ba8b99e797cfb83291ac5a926","proofRunId":41223966756,"candidateProofRunId":41222598755,"controlPolicyDigest":"18f0e88395bce3229ea208e8c9721cd94160c67a5b444517263f483526369b28"})
  assert.deepEqual(a.optionalPackage,{name:'@profitia/platform-readonly-miss-report',version:'1.0.0',sourceDigest:'26b77540c4284351d861f4428b6dc60b8e8da111103bc26bb7e5baefdf8c9241'})
  assert.deepEqual(Object.keys(a.producerSourceDigests).sort(),['package.json','src/readonly-miss-report.d.mts','src/readonly-miss-report.mjs'])
  for(const[file,digest]of Object.entries(a.producerSourceDigests)){
   const path='packages/platform-contracts/readonly-miss-report/'+file
   assert.equal(hash(readHistorical(a.producer.publishedMainSha,path)),digest,'Published producer '+file)
   assert.equal(hash(readCurrent(path)),digest,'Current producer '+file)
  }
  for(const key of ["effectFreeReadOnlyProbe", "onlyReviewedSelectStatements", "probeHasNoRawTransactionOrWriter", "readyMetadataBeforeCurrentH2", "missH3BeforeRootCommitAndWork", "finalH4BeforeDisclosure", "existingWorkAndSourceChecksPreserved", "noAuthorizationDecisionCache", "sameCompanyJdgRouting", "sameStandaloneAndPeerBackend", "currentRlsAndOrganisationIsolation"])assert.equal(a[key],true,key)
  for(const key of ["sharedSdkChanged", "databaseChanges", "permissionsExpanded", "providerPolicyChanged", "uiChanged", "providerCallsPerformedByLocalTests", "deploymentClaimed", "performanceThresholdsClaimed"])assert.equal(a[key],false,key)
  assertCurrentPciIntegrity(prior,file=>Object.hasOwn(a.applicationSourceDigests,posix.relative('apps/srm',file))?readHistorical(a.previousReceiptSourceSha,file):readCurrent(file),readHistorical)
  return
 }

 if(Object.hasOwn(receipt,'runtimePreparationRecovery')){
  const a=receipt.runtimePreparationRecovery,bytes=readHistorical(a.previousReceiptSourceSha,'apps/srm/operation-integration.json')
  assert.equal(a.taskId,'SRM-XRAY-FRESH-PERFORMANCE-RECOVERY-20261029');assert.equal(a.scope,'CURRENT_MSR_CLAIM_COMPOSITION_AND_PERSISTED_MARKER_EXPIRY')
  assert.equal(a.targetEnvironment,'development');assert.equal(a.platformVersion,'1.32.3')
  assert.equal(a.previousReceiptSourceSha,'f0f3df2b1b720637cc2241dcf946c0a1b610276e');assert.equal(hash(bytes),a.previousReceiptDigest)
  const {runtimePreparationRecovery,...preserved}=receipt,prior=JSON.parse(bytes);assert.deepEqual(preserved,prior,'Every previous receipt remains immutable')
  assert.deepEqual(Object.keys(a.applicationSourceDigests).sort(),["scripts/corporate-source.integration.test.mjs","scripts/native-execution-adoption.test.mjs","scripts/request-quota-adoption.test.mjs","scripts/rural-location-release.test.mjs","scripts/supplier-delegated-business.integration.test.mjs","scripts/xray-performance-adoption.test.mjs","scripts/xray-workflow-contract.test.ts","src/modules/xray/supplier-location-controller.test.ts","src/modules/xray/supplier-location-controller.ts","src/server/company-source-policy.test.ts","src/server/msr-repository.test.ts","src/server/msr-repository.ts","src/server/peer-read-boundary.test.ts","src/server/supplier-location-geocoding-runtime.test.ts","src/server/supplier-native-work-store.ts"])
  for(const[file,digest]of Object.entries(a.applicationSourceDigests))assert.equal(hash(readCurrent('apps/srm/'+file)),digest,'Current runtime preparation '+file)
  for(const key of ["currentWriteClaimBeforeProvider", "receiveCommitBeforeParser", "concurrentClaimUsesActualReceipt", "currentClerkE1RlsPreserved", "persistedMarkerExpiresInOpenView", "googleTimerBoundedToPlatformLimit", "manualCoordinatesAndOrganisationOwnershipPreserved", "sameReadyAndProviderRouting"])assert.equal(a[key],true,key)
  for(const key of ["sharedSdkChanged", "sqlSchemaOrPolicyChanged", "providerRetriesAdded", "paidAcquisitionsPerformed", "runtimeDeploymentClaimed", "performanceThresholdsClaimed", "excludedEnvironmentChanges"])assert.equal(a[key],false,key)
  assertCurrentPciIntegrity(prior,file=>Object.hasOwn(a.applicationSourceDigests,posix.relative('apps/srm',file))?readHistorical(a.previousReceiptSourceSha,file):readCurrent(file),readHistorical)
  return
 }

 if(Object.hasOwn(receipt,'supplierLocationCacheAdoption')){
  const a=receipt.supplierLocationCacheAdoption,bytes=readHistorical(a.previousReceiptSourceSha,'apps/srm/operation-integration.json')
  assert.equal(a.taskId,'SRM-XRAY-LOCATION-CACHE-20261031');assert.equal(a.scope,'EXISTING_ORGANISATION_LOCATIONS_AND_BOUNDED_GOOGLE_CACHE')
  assert.equal(a.targetEnvironment,'development');assert.equal(a.platformVersion,'1.32.3')
  assert.equal(a.previousReceiptSourceSha,'11e8da473716ea42dadd0f509b68b19cc9549ab3');assert.equal(hash(bytes),a.previousReceiptDigest)
  const {supplierLocationCacheAdoption,...preserved}=receipt,prior=JSON.parse(bytes);assert.deepEqual(preserved,prior,'Every previous receipt remains immutable')
  assert.deepEqual(Object.keys(a.applicationSourceDigests).sort(),["db/private-store/033-location-geocoding-cache.sql","deployment/supplier-location-cache-2026-10-31.json","scripts/corporate-source.integration.test.mjs","scripts/location-cache-maintenance.mjs","scripts/location-cache-maintenance.test.mjs","scripts/location-cache-release.mjs","scripts/location-cache-release.test.mjs","scripts/location-cache.integration.test.mjs","scripts/native-execution-adoption.test.mjs","scripts/request-quota-adoption.test.mjs","scripts/rural-location-release.test.mjs","scripts/supplier-locations.integration.test.mjs","scripts/xray-performance-adoption.test.mjs","scripts/xray-workflow-contract.test.ts","src/server/company-source-policy.test.ts","src/server/peer-read-boundary.test.ts","src/server/private-runtime.ts","src/server/supplier-location-geocoding-runtime.test.ts","src/server/supplier-location-geocoding-runtime.ts","src/server/supplier-location-geocoding.ts","src/server/supplier-location-telemetry.test.ts","src/server/supplier-location-telemetry.ts","src/server/supplier-locations.ts"])
  for(const[file,digest]of Object.entries(a.applicationSourceDigests))assert.equal(hash(readCurrent('apps/srm/'+file)),digest,'Current bounded location cache '+file)
  for(const key of ["existingLocationTableOnly", "organisationOwnershipAndVerifiedCreator", "sameCurrentClerkE1RlsSource", "googleCacheAtMost29Days", "independentPhysicalExpiryRequired", "manualCoordinatesRemainUserInput", "noOpSourceSyncSkipsWrites", "noFinancialCriticalPathDependency"])assert.equal(a[key],true,key)
  for(const key of ["cloudActivationClaimed", "liveMapAcceptanceClaimed", "paidProviderAcquisitionsPerformed", "sharedSdkChanged", "excludedEnvironmentChanges"])assert.equal(a[key],false,key)
  assertCurrentPciIntegrity(prior,file=>Object.hasOwn(a.applicationSourceDigests,posix.relative('apps/srm',file))?readHistorical(a.previousReceiptSourceSha,file):readCurrent(file),readHistorical)
  return
 }

 if(Object.hasOwn(receipt,'freshInventoryReuseRecovery')){
  const a=receipt.freshInventoryReuseRecovery,bytes=readHistorical(a.previousReceiptSourceSha,'apps/srm/operation-integration.json')
  assert.equal(a.taskId,'SRM-XRAY-FRESH-PERFORMANCE-RECOVERY-20261029')
  assert.equal(a.scope,'TRANSACTION_LOCAL_FINANCIAL_INVENTORY_REUSE_ONLY')
  assert.equal(a.targetEnvironment,'development');assert.equal(a.platformVersion,'1.32.3')
  assert.equal(a.previousReceiptSourceSha,'866f6f2588daddbe138e0ce94421455818fe4b23');assert.equal(hash(bytes),a.previousReceiptDigest)
  const {freshInventoryReuseRecovery,...preserved}=receipt,prior=JSON.parse(bytes);assert.deepEqual(preserved,prior,'Every prior receipt remains immutable')
  assert.deepEqual(Object.keys(a.applicationSourceDigests).sort(),["scripts/corporate-source.integration.test.mjs","scripts/native-execution-adoption.test.mjs","scripts/request-quota-adoption.test.mjs","scripts/rural-location-release.test.mjs","scripts/supplier-delegated-business.integration.test.mjs","scripts/xray-performance-adoption.test.mjs","scripts/xray-workflow-contract.test.ts","src/server/company-source-policy.test.ts","src/server/financial-documents.test.ts","src/server/financial-documents.ts","src/server/msr-repository.test.ts","src/server/msr-repository.ts","src/server/peer-read-boundary.test.ts","src/server/supplier-location-geocoding-runtime.test.ts","src/server/supplier-native-work-store.ts"])
  for(const[file,digest]of Object.entries(a.applicationSourceDigests))assert.equal(hash(readCurrent('apps/srm/'+file)),digest,'Current prepared inventory reuse '+file)
  for(const key of ['protectedWriterReceiptOnly','sameArchiveChecksumAndInventory','currentWorkAndClerkChecksPreserved','perActionScopeChecksPreserved','betterQualityFallbackPreserved','sourceAndProviderBoundsPreserved'])assert.equal(a[key],true,key)
  for(const key of ['authorizationChanged','sqlOrPolicyChanged','rolesOrAclChanged','routingOrUiChanged','sdkRuntimeChanged','excludedEnvironmentsChanged','runtimeDeploymentClaimed','livePerformanceThresholdsClaimed','paidAcquisitionsPerformed'])assert.equal(a[key],false,key)
  assertCurrentPciIntegrity(prior,file=>Object.hasOwn(a.applicationSourceDigests,posix.relative('apps/srm',file))?readHistorical(a.previousReceiptSourceSha,file):readCurrent(file),readHistorical)
  return
 }

 if(Object.hasOwn(receipt,'freshPayloadCaptureAdoption')){
  const a=receipt.freshPayloadCaptureAdoption,bytes=readHistorical(a.previousReceiptSourceSha,'apps/srm/operation-integration.json')
  assert.equal(a.taskId,'SRM-XRAY-FRESH-PERFORMANCE-RECOVERY-20261029');assert.equal(a.scope,'FINITE_INPUT_DATA_CAPTURE_ONLY')
  assert.equal(a.targetEnvironment,'development');assert.equal(a.platformVersion,'1.32.3')
  assert.equal(a.previousReceiptSourceSha,'38241dbcf593e0c58b3b1aed69457383fd5cc4f3');assert.equal(hash(bytes),a.previousReceiptDigest)
  assert.deepEqual(a.producer,{projectKey:'ARCHITECTURE',pullRequest:827,sourceSha:'9d44684b968ca3a067d414f7c450b6016ecc8d19',publishedMainSha:'38241dbcf593e0c58b3b1aed69457383fd5cc4f3',sourceGo:true,sourcePhrCommit:'f189d55371a38d1853be78e27aad1f804d66abac'})
  assert.equal(a.packageName,'@profitia/platform-payload-capture');assert.equal(a.packageVersion,'1.0.0');assert.equal(a.sdkPeer,'1.32.3')
  const {freshPayloadCaptureAdoption,...preserved}=receipt,prior=JSON.parse(bytes);assert.deepEqual(preserved,prior,'Every prior receipt is immutable')
  assert.deepEqual(Object.keys(a.applicationSourceDigests).sort(),["package-lock.json","package.json","scripts/corporate-source.integration.test.mjs","scripts/native-execution-adoption.test.mjs","scripts/request-quota-adoption.test.mjs","scripts/rural-location-release.test.mjs","scripts/xray-performance-adoption.test.mjs","scripts/xray-workflow-contract.test.ts","src/server/peer-read-boundary.test.ts","src/server/private-work-json.ts","src/server/supplier-location-geocoding-runtime.test.ts","src/server/supplier-native-work-store.ts","src/server/supplier-payload-capture.test.ts"])
  for(const[file,digest]of Object.entries(a.applicationSourceDigests))assert.equal(hash(readCurrent('apps/srm/'+file)),digest,'Current finite input capture '+file)
  for(const key of ['canonicalSdkDigestPreserved','currentWorkChecksPreserved','noAuthorizationCache','returnCaptureUnchanged','sourceAndProviderBoundsPreserved'])assert.equal(a[key],true,key)
  for(const key of ['sdkRuntimeChanged','sqlOrPolicyChanged','routingOrUiChanged','runtimeDeploymentClaimed','livePerformanceThresholdsClaimed','paidAcquisitionsPerformed','excludedEnvironmentsChanged'])assert.equal(a[key],false,key)
  const pkg=JSON.parse(readCurrent('apps/srm/package.json'))
  assert.equal(pkg.dependencies[a.packageName],'file:../../packages/platform-contracts/payload-capture')
  assert.equal(pkg.dependencies['@profitia/platform-contracts'],'file:../../packages/platform-contracts')
  assertCurrentPciIntegrity(prior,file=>Object.hasOwn(a.applicationSourceDigests,posix.relative('apps/srm',file))?readHistorical(a.previousReceiptSourceSha,file):readCurrent(file),readHistorical)
  return
 }

 if(Object.hasOwn(receipt,'freshDocumentPolicyRecovery')){
  const a=receipt.freshDocumentPolicyRecovery,bytes=readHistorical(a.previousReceiptSourceSha,'apps/srm/operation-integration.json')
  assert.equal(a.taskId,'SRM-XRAY-FRESH-PERFORMANCE-RECOVERY-20261029')
  assert.equal(a.scope,'OPTIONAL_DOCUMENT_POLICY_CANDIDATE_AND_TESTS_ONLY');assert.equal(a.targetEnvironment,'development')
  assert.equal(a.previousReceiptSourceSha,'9c568135948f9057c3ebbcab5da633cceafdec02');assert.equal(hash(bytes),a.previousReceiptDigest)
  const {freshDocumentPolicyRecovery,...preserved}=receipt,prior=JSON.parse(bytes);assert.deepEqual(preserved,prior,'Every prior receipt is immutable')
  assert.deepEqual(Object.keys(a.applicationSourceDigests).sort(),["db/private-store/032-document-statement-guard.sql","deployment/financial-document-statement-2026-10-31.json","scripts/corporate-source.integration.test.mjs","scripts/financial-document-statement-release.mjs","scripts/financial-document-statement-release.test.mjs","scripts/financial-document-statement.integration.test.mjs","scripts/native-execution-adoption.test.mjs","scripts/ready-report.integration.test.mjs","scripts/request-quota-adoption.test.mjs","scripts/rural-location-release.test.mjs","scripts/xray-performance-adoption.test.mjs","scripts/xray-workflow-contract.test.ts","src/server/peer-read-boundary.test.ts","src/server/supplier-location-geocoding-runtime.test.ts"])
  for(const[file,digest]of Object.entries(a.applicationSourceDigests))assert.equal(hash(readCurrent('apps/srm/'+file)),digest,'Current document policy candidate '+file)
  for(const key of ['fullNativeCheckPreserved','perRowOrganizationAndNipPreserved','legacyFallbackPreserved','rollbackTested'])assert.equal(a[key],true,key)
  for(const key of ['cloudActivationAuthorized','cloudActivationClaimed','runtimeChanged','rlsDisabled','rolesOrAclChanged','providerControlsChanged','excludedEnvironmentsChanged','livePerformanceThresholdsClaimed'])assert.equal(a[key],false,key)
  const plan=JSON.parse(readCurrent('apps/srm/deployment/financial-document-statement-2026-10-31.json'))
  assert.equal(plan.status,'PREPARED_NOT_AUTHORIZED_NOT_APPLIED');assert.equal(plan.targetServiceId,'srv-db1vu6gm7kps73d0e3r0');assert.equal(plan.policies.length,5)
  assert.equal(plan.migrationSha256,hash(readCurrent('apps/srm/db/private-store/032-document-statement-guard.sql')))
  assertCurrentPciIntegrity(prior,file=>Object.hasOwn(a.applicationSourceDigests,posix.relative('apps/srm',file))?readHistorical(a.previousReceiptSourceSha,file):readCurrent(file),readHistorical)
  return
 }

 if(Object.hasOwn(receipt,'freshDataCopyRecovery')){
  const a=receipt.freshDataCopyRecovery,bytes=readHistorical(a.previousReceiptSourceSha,'apps/srm/operation-integration.json')
  assert.equal(a.taskId,'SRM-XRAY-FRESH-PERFORMANCE-RECOVERY-20261029')
  assert.equal(a.scope,'IMMUTABLE_CORPORATE_PACKET_AND_CANONICAL_DOCUMENT_WIRE_ONLY')
  assert.equal(a.targetEnvironment,'development');assert.equal(a.platformVersion,'1.32.3')
  assert.equal(a.previousReceiptSourceSha,'a921dfc23d1e72ea10750993515fb6c41f0bd90b')
  assert.equal(hash(bytes),a.previousReceiptDigest)
  const {freshDataCopyRecovery,...preserved}=receipt,prior=JSON.parse(bytes)
  assert.deepEqual(preserved,prior,'Every accepted prior receipt remains unchanged')
  assert.deepEqual(Object.keys(a.applicationSourceDigests).sort(),["scripts/corporate-source.integration.test.mjs","scripts/native-execution-adoption.test.mjs","scripts/request-quota-adoption.test.mjs","scripts/rural-location-release.test.mjs","scripts/xray-performance-adoption.test.mjs","scripts/xray-workflow-contract.test.ts","src/server/corporate-source-store.test.ts","src/server/corporate-source-store.ts","src/server/financial-documents.test.ts","src/server/financial-documents.ts","src/server/peer-read-boundary.test.ts","src/server/supplier-location-geocoding-runtime.test.ts"])
  for(const[file,digest]of Object.entries(a.applicationSourceDigests))assert.equal(hash(readCurrent('apps/srm/'+file)),digest,'Current data-copy recovery '+file)
  for(const key of ['moduleOwnedImmutableDataOnly','canonicalDocumentChecksumVerified','revisionKeysByteCompatible','currentAuthorityAndRollbackPreserved','providerAndRoutingPreserved'])assert.equal(a[key],true,key)
  for(const key of ['authorizationChanged','rlsChanged','schemaChanged','providerPolicyChanged','uiChatMapsChanged','excludedEnvironmentsChanged','runtimeDeploymentClaimed','livePerformanceThresholdsClaimed'])assert.equal(a[key],false,key)
  assertCurrentPciIntegrity(prior,file=>Object.hasOwn(a.applicationSourceDigests,posix.relative('apps/srm',file))?readHistorical(a.previousReceiptSourceSha,file):readCurrent(file),readHistorical)
  return
 }

 if(Object.hasOwn(receipt,'freshCurrentBoundaryAdoption')){
  const a=receipt.freshCurrentBoundaryAdoption,bytes=readHistorical(a.previousReceiptSourceSha,'apps/srm/operation-integration.json')
  assert.equal(a.taskId,'SRM-XRAY-FRESH-PERFORMANCE-RECOVERY-20261029')
  assert.equal(a.scope,'CURRENT_FRESH_HUMAN_BOUNDARY_COMPOSITION_ONLY');assert.equal(a.targetEnvironment,'development')
  assert.equal(a.platformVersion,'1.32.3');assert.equal(a.producer.pullRequest,817);assert.equal(a.producer.projectKey,'ARCHITECTURE')
  assert.equal(a.producer.sourceGo,true,'Producer SOURCE GO is a required adoption gate')
  assert.equal(a.optionalPackage.name,'@profitia/platform-current-fresh-report');assert.equal(a.optionalPackage.version,'1.0.0')
  assert.deepEqual(a.contract,CURRENT_FRESH_REPORT_CONTRACT);assert.equal(hash(bytes),a.previousReceiptDigest)
  const {freshCurrentBoundaryAdoption,...preserved}=receipt,prior=JSON.parse(bytes)
  assert.deepEqual(preserved,prior,'All prior runtime, peer, Source, maps and consumer receipts remain unchanged')
  assert.deepEqual(Object.keys(a.applicationSourceDigests).sort(),['package-lock.json','package.json','scripts/native-execution-adoption.test.mjs','scripts/ready-report.integration.test.mjs','scripts/request-quota-adoption.test.mjs','scripts/rural-location-release.test.mjs','scripts/xray-performance-adoption.test.mjs','scripts/xray-workflow-contract.test.ts','src/server/fresh-report.ts','src/server/peer-read-boundary.test.ts','src/server/ready-report-read.ts','src/server/supplier-acquisition-http.ts','src/server/supplier-api-composition.ts','src/server/supplier-location-geocoding-runtime.test.ts','src/server/supplier-native-runtime.ts','src/server/supplier-request-host.ts'])
  for(const[file,digest]of Object.entries(a.applicationSourceDigests))assert.equal(hash(readCurrent('apps/srm/'+file)),digest,'Current FRESH application '+file)
  assert.deepEqual(Object.keys(a.producerSourceDigests).sort(),['package.json','src/current-fresh-report.d.mts','src/current-fresh-report.mjs'])
  for(const[file,digest]of Object.entries(a.producerSourceDigests)){
   const path='packages/platform-contracts/current-fresh-report/'+file
   assert.equal(hash(readHistorical(a.producer.sourceSha,path)),digest,'Reviewed producer '+file)
   assert.equal(hash(readCurrent(path)),digest,'Installed producer '+file)
  }
  for(const flag of ['samePreparedReader','currentRevocationPreserved','noAuthorizationDecisionCache','originalSourceAndWorkPreserved','ordinaryRlsPreserved','routingPreserved','sharedPrivateSeparationPreserved','immutableClerkIdentityOnlyWithinOpening'])assert.equal(a[flag],true,flag)
  for(const flag of ['sqlChanged','permissionsExpanded','providerPoliciesChanged','uiChatMapsChanged','stagingProductionPilotsChanged','runtimeDeploymentClaimed','livePerformanceThresholdsClaimed'])assert.equal(a[flag],false,flag)
  assert.deepEqual(a.humanCheckpointCounts,{previousFresh:5,currentFresh:4,ready:2,measurement:'LOCAL_ACTUAL_CANONICAL_TRANSACTIONS_NOT_LIVE_LATENCY'})
  assertCurrentPciIntegrity(prior,file=>Object.hasOwn(a.applicationSourceDigests,posix.relative('apps/srm',file))?readHistorical(a.previousReceiptSourceSha,file):readCurrent(file),readHistorical)
  return
 }
 if(Object.hasOwn(receipt,'bqlLiveAcceptanceIntegrityContinuation')){
  const a=receipt.bqlLiveAcceptanceIntegrityContinuation,bytes=readHistorical(a.previousReceiptSourceSha,'apps/srm/operation-integration.json')
  assert.equal(a.taskId,'SRM-BQL-LIVE-ACCEPTANCE-INTEGRITY-20261030');assert.equal(a.scope,'ADDITIVE_TEST_SOURCE_CONTINUITY_ONLY');assert.equal(a.targetEnvironment,'development')
  assert.equal(hash(bytes),a.previousReceiptSha256)
  const {bqlLiveAcceptanceIntegrityContinuation,...preserved}=receipt,prior=JSON.parse(bytes)
  assert.deepEqual(preserved,prior,'live BQL continuation preserves every historical SRM receipt including PR813')
  assert.deepEqual(Object.keys(a.applicationSourceDigests).sort(),['scripts/native-execution-adoption.test.mjs','scripts/rural-location-release.test.mjs','scripts/xray-performance-adoption.test.mjs','scripts/xray-workflow-contract.test.ts','src/server/peer-read-boundary.test.ts','src/server/supplier-location-geocoding-runtime.test.ts'])
  assert.deepEqual(Object.keys(a.consumerSourceDigests).sort(),Object.keys(prior.bqlPciIntegrityContinuation.consumerSourceDigests).sort(),'same exact consumer boundary, no new SRM runtime dependency')
  for(const[file,digest]of Object.entries({...a.applicationSourceDigests,...a.consumerSourceDigests}))assert.equal(hash(readCurrent(posix.normalize('apps/srm/'+file))),digest,'live BQL exact '+file)
  for(const flag of ['runtimeChanged','authorizationChanged','sqlChanged','contractsChanged','businessDataChanged','runtimeDeploymentPerformed','paidAcquisitionsPerformed'])assert.equal(a[flag],false,flag)
  assert.equal(hash(readHistorical(a.previousConsumerSourceSha,'apps/sg-runtime/operation-integration.json')),prior.bqlPciIntegrityContinuation.consumerSourceDigests['../sg-runtime/operation-integration.json'])
  assertCurrentPciIntegrity(prior,file=>Object.hasOwn(a.consumerSourceDigests,posix.relative('apps/srm',file))?readHistorical(a.previousConsumerSourceSha,file):Object.hasOwn(a.applicationSourceDigests,posix.relative('apps/srm',file))?readHistorical(a.previousReceiptSourceSha,file):readCurrent(file),readHistorical)
  return
 }
 if(Object.hasOwn(receipt,'freshResultCaptureRecovery')){
  const a=receipt.freshResultCaptureRecovery
  assert.equal(a.taskId,'SRM-XRAY-FRESH-PERFORMANCE-RECOVERY-20261029')
  assert.equal(a.scope,'REMOVE_UNUSED_RETURN_DATA_DIGESTS_ONLY')
  assert.equal(a.targetEnvironment,'development');assert.equal(a.platformVersion,'1.32.3')
  const bytes=readHistorical(a.previousReceiptSourceSha,'apps/srm/operation-integration.json')
  assert.equal(hash(bytes),a.previousReceiptDigest)
  const {freshResultCaptureRecovery,...preserved}=receipt,prior=JSON.parse(bytes)
  assert.deepEqual(preserved,prior,'Every existing receipt remains unchanged')
  assert.deepEqual(Object.keys(a.applicationSourceDigests).sort(),["scripts/diagnostic-telemetry-adoption.test.mjs","scripts/native-execution-adoption.test.mjs","scripts/rural-location-release.test.mjs","scripts/xray-performance-adoption.test.mjs","scripts/xray-workflow-contract.test.ts","src/server/peer-read-boundary.test.ts","src/server/private-work-json.test.ts","src/server/private-work-json.ts","src/server/supplier-location-geocoding-runtime.test.ts","src/server/supplier-native-work-store.ts"])
  for(const[file,digest]of Object.entries(a.applicationSourceDigests))assert.equal(hash(readCurrent(posix.normalize('apps/srm/'+file))),digest,'Current result capture '+file)
  for(const flag of ['requiredManifestDigestsPreserved','immutableReturnedDataPreserved','currentChecksPreserved'])assert.equal(a[flag],true,flag)
  for(const flag of ['authorizationChanged','contractsChanged','sqlChanged','providerPolicyChanged','runtimeDeploymentClaimed','livePerformanceThresholdsClaimed'])assert.equal(a[flag],false,flag)
  const original=file=>Object.hasOwn(a.applicationSourceDigests,posix.relative('apps/srm',file))?readHistorical(a.previousReceiptSourceSha,file):readCurrent(file)
  assertCurrentPciIntegrity(prior,original,readHistorical)
  return
 }

 if(Object.hasOwn(receipt,'bqlPciIntegrityContinuation')){
  const a=receipt.bqlPciIntegrityContinuation
  assert.equal(a.taskId,'SRM-BQL-PCI-SOURCE-INTEGRITY-20261030')
  assert.equal(a.scope,'ADDITIVE_TEST_SOURCE_CONTINUITY_ONLY')
  assert.equal(a.targetEnvironment,'development')
  const bytes=readHistorical(a.previousReceiptSourceSha,'apps/srm/operation-integration.json')
  assert.equal(hash(bytes),a.previousReceiptSha256)
  const {bqlPciIntegrityContinuation,...preserved}=receipt,prior=JSON.parse(bytes)
  assert.deepEqual(preserved,prior,'BQL continuation preserves all accepted SRM history')
  assert.deepEqual(Object.keys(a.applicationSourceDigests).sort(),['scripts/native-execution-adoption.test.mjs','scripts/rural-location-release.test.mjs','scripts/xray-performance-adoption.test.mjs','scripts/xray-workflow-contract.test.ts','src/server/peer-read-boundary.test.ts','src/server/supplier-location-geocoding-runtime.test.ts'])
  for(const[file,digest]of Object.entries({...a.applicationSourceDigests,...a.consumerSourceDigests}))assert.equal(hash(readCurrent(posix.normalize('apps/srm/'+file))),digest,'BQL exact current '+file)
  for(const flag of ['runtimeChanged','authorizationChanged','sqlChanged','contractsChanged','businessDataChanged','runtimeDeploymentPerformed','paidAcquisitionsPerformed'])assert.equal(a[flag],false,flag)
  assert.equal(hash(readHistorical(a.previousConsumerSourceSha,'apps/sg-runtime/operation-integration.json')),prior.pciReceiptIntegrityCompatibility.currentSg2ReceiptSha256)
  const original=file=>Object.hasOwn(a.consumerSourceDigests,posix.relative('apps/srm',file))?readHistorical(a.previousConsumerSourceSha,file):Object.hasOwn(a.applicationSourceDigests,posix.relative('apps/srm',file))?readHistorical(a.previousReceiptSourceSha,file):readCurrent(file)
  assertCurrentPciIntegrity(prior,original,readHistorical)
  return
 }

 if(Object.hasOwn(receipt,'mgbiRecordResponseBoundRecovery')){
  const a=receipt.mgbiRecordResponseBoundRecovery
  assert.equal(a.previousReceiptSourceSha,'850d9831ed321e25a051b982fbb2a52872e2b050')
  const priorBytes=readHistorical(a.previousReceiptSourceSha,'apps/srm/operation-integration.json')
  assert.equal(hash(priorBytes),a.previousReceiptDigest)
  const {mgbiRecordResponseBoundRecovery:continuation,...preserved}=receipt;const prior=JSON.parse(priorBytes)
  assert.deepEqual(preserved,prior,'all prior SRM and PCI acceptances remain unchanged')
  assert.equal(a.platformVersion,'1.32.3');assert.equal(a.maximumResponseBytes,2097152)
  for(const flag of ['mainMGBIOnly','finiteResponseBound','paidQuotaAndLicensingPreserved','sourceHistoryAndCountersPreserved'])assert.equal(a[flag],true,flag)
  for(const flag of ['serverAuthorityChecksChanged','paidRetriesAdded','uiOrRoutingChanged','runtimeDeploymentClaimed','cloudPolicyActivationClaimed','performanceThresholdsClaimed'])assert.equal(a[flag],false,flag)
  assert.deepEqual(Object.keys(a.applicationSourceDigests).sort(),["db/private-store/030-mgbi-record-response-bound.sql","deployment/mgbi-record-response-bound-2026-10-30.json","scripts/diagnostic-telemetry-adoption.test.mjs","scripts/native-execution-adoption.test.mjs","scripts/provider-source.integration.test.mjs","scripts/rural-location-release.test.mjs","scripts/xray-performance-adoption.test.mjs","scripts/xray-workflow-contract.test.ts","src/server/mgbi-response-bound.test.ts","src/server/mgbi-response-bound.ts","src/server/peer-read-boundary.test.ts","src/server/supplier-location-geocoding-runtime.test.ts","src/server/supplier-native-runtime.ts"])
  for(const[file,digest]of Object.entries(a.applicationSourceDigests))assert.equal(hash(readCurrent('apps/srm/'+file)),digest,'bounded MGBI current source '+file)
  const priorCurrent=file=>Object.hasOwn(a.applicationSourceDigests,file.replace(/^apps\/srm\//,''))?readHistorical(a.previousReceiptSourceSha,file):readCurrent(file)
  assertCurrentPciIntegrity(prior,priorCurrent,readHistorical);return
 }

 if(Object.hasOwn(receipt,'freshDocumentWriteReuseRecovery')){
  const a=receipt.freshDocumentWriteReuseRecovery
  assert.equal(a.previousReceiptSourceSha,'846a46113d7d0c6caf602c06eb214933347a5191')
  const priorBytes=readHistorical(a.previousReceiptSourceSha,'apps/srm/operation-integration.json')
  assert.equal(hash(priorBytes),a.previousReceiptDigest)
  const {freshDocumentWriteReuseRecovery:continuation,...preserved}=receipt
  const prior=JSON.parse(priorBytes)
  assert.deepEqual(preserved,prior,'the document reuse continuation preserves every prior receipt')
  assert.equal(a.platformVersion,'1.32.3')
  for(const flag of ['onceOnlyArchiveRowCapture','actualDocumentRowsReused','betterProjectionFallbackPreserved','boundedProviderResponseObservation'])assert.equal(a[flag],true,flag)
  for(const flag of ['serverAuthorityChecksChanged','sourcePoliciesChanged','paidRetriesAdded','uiOrRoutingChanged','runtimeDeploymentClaimed','performanceThresholdsClaimed'])assert.equal(a[flag],false,flag)
  assert.deepEqual(Object.keys(a.applicationSourceDigests).sort(),["scripts/corporate-source.integration.test.mjs","scripts/diagnostic-telemetry-adoption.test.mjs","scripts/native-execution-adoption.test.mjs","scripts/ready-report.integration.test.mjs","scripts/rural-location-release.test.mjs","scripts/xray-performance-adoption.test.mjs","scripts/xray-workflow-contract.test.ts","src/server/financial-documents.test.ts","src/server/financial-documents.ts","src/server/mgbi-archive.test.ts","src/server/mgbi-archive.ts","src/server/peer-read-boundary.test.ts","src/server/supplier-location-geocoding-runtime.test.ts","src/server/supplier-native-work-store.ts","src/server/supplier-telemetry.test.ts","src/server/supplier-telemetry.ts"])
  for(const[file,digest]of Object.entries(a.applicationSourceDigests))assert.equal(hash(readCurrent('apps/srm/'+file)),digest,'document reuse current source '+file)
  const priorCurrent=file=>Object.hasOwn(a.applicationSourceDigests,file.replace(/^apps\/srm\//,''))?readHistorical(a.previousReceiptSourceSha,file):readCurrent(file)
  assertCurrentPciIntegrity(prior,priorCurrent,readHistorical)
  return
 }

 const c=receipt.pciCurrentIntegrationCompatibility
 assert.equal(c.taskId,'SRM-PCI798-FINAL-SYNC-20261030')
 assert.equal(c.scope,'ADDITIVE_TEST_SOURCE_CONTINUITY_ONLY')
 assert.equal(c.targetEnvironment,'development')
 assert.equal(c.mainSourceSha,'9e0a6914590fc5904dcb084814fcb48e124054df')
 assert.equal(c.pciSourceSha,'e15a0d8865a8e91812ad5d613c37059ef33b97dd')
 const mainBytes=readHistorical(c.mainSourceSha,'apps/srm/operation-integration.json')
 const pciBytes=readHistorical(c.pciSourceSha,'apps/srm/operation-integration.json')
 assert.equal(hash(mainBytes),c.mainReceiptSha256)
 assert.equal(hash(pciBytes),c.pciReceiptSha256)
 const main=JSON.parse(mainBytes),pci=JSON.parse(pciBytes)
 const {pciCurrentIntegrationCompatibility:current,pciFinalIntegrationCompatibility:third,pciReceiptIntegrityCompatibility:first,pciMain801IntegrityCompatibility:second,...preserved}=receipt
 assert.deepEqual(preserved,main,'every accepted main receipt is immutable')
 assert.deepEqual(first,pci.pciReceiptIntegrityCompatibility)
 assert.deepEqual(second,pci.pciMain801IntegrityCompatibility)
 assert.deepEqual(third,pci.pciFinalIntegrationCompatibility)
 assert.deepEqual(Object.keys(c.applicationSourceDigests).sort(),[
  'scripts/native-execution-adoption.test.mjs','scripts/rural-location-release.test.mjs','scripts/xray-performance-adoption.test.mjs',
  'scripts/xray-workflow-contract.test.ts','src/server/peer-read-boundary.test.ts','src/server/supplier-location-geocoding-runtime.test.ts'
 ])
 for(const flag of ['runtimeChanged','authorizationChanged','sqlChanged','contractsChanged','businessDataChanged','runtimeDeploymentPerformed','paidAcquisitionsPerformed'])assert.equal(c[flag],false,flag)
 // Re-run the complete prior acceptance against exact prior bytes, never current replacements.
 assertFinalPciIntegrity(pci,file=>readHistorical(c.pciSourceSha,file),readHistorical)
 const expected={...main.freshProjectionCpuRecovery.applicationSourceDigests,...main.freshPersistedResultRecovery.applicationSourceDigests,...first.consumerSourceDigests,...c.applicationSourceDigests}
 for(const[file,digest]of Object.entries(expected))assert.equal(hash(readCurrent(posix.normalize('apps/srm/'+file))),digest,'exact current source '+file)
}

test('current PCI synchronization preserves all histories and rejects receipt, runtime, consumer and test manipulation',()=>{
 const receipt=JSON.parse(read('operation-integration.json'))
 const current=acceptedAppShellSource
 const historical=(sha,file)=>historicalBlob(sha+':'+file)
 assertCurrentPciIntegrity(receipt,current,historical)
 const faults=[
  r=>r.bqlPciIntegrityContinuation.consumerSourceDigests['../sg-runtime/operation-integration.json']='0'.repeat(64),
  r=>r.bqlPciIntegrityContinuation.applicationSourceDigests['scripts/xray-performance-adoption.test.mjs']='0'.repeat(64),
  r=>r.bqlPciIntegrityContinuation.runtimeChanged=true,
  r=>r.mgbiRecordResponseBoundRecovery.mainMGBIOnly=false,
  r=>r.mgbiRecordResponseBoundRecovery.maximumResponseBytes=33554432,
  r=>r.mgbiRecordResponseBoundRecovery.previousReceiptSourceSha='UNAPPROVED',
  r=>r.mgbiRecordResponseBoundRecovery.applicationSourceDigests['src/server/unapproved.ts']='0'.repeat(64),
  r=>r.freshDocumentWriteReuseRecovery.onceOnlyArchiveRowCapture=false,
  r=>r.freshDocumentWriteReuseRecovery.previousReceiptSourceSha='UNAPPROVED',
  r=>r.freshDocumentWriteReuseRecovery.previousReceiptDigest='0'.repeat(64),
  r=>r.freshDocumentWriteReuseRecovery.applicationSourceDigests['src/server/unapproved.ts']='0'.repeat(64),
  r=>r.freshPersistedResultRecovery.onlyAtomicInsertMayReuse=false,
  r=>r.pciReceiptIntegrityCompatibility.currentSg2ReceiptSha256='0'.repeat(64),
  r=>r.pciMain801IntegrityCompatibility.applicationSourceDigests['scripts/native-execution-adoption.test.mjs']='0'.repeat(64),
  r=>r.pciFinalIntegrationCompatibility.applicationSourceDigests['scripts/native-execution-adoption.test.mjs']='0'.repeat(64),
  r=>r.pciCurrentIntegrationCompatibility.applicationSourceDigests['scripts/xray-performance-adoption.test.mjs']='0'.repeat(64),
  r=>r.pciCurrentIntegrationCompatibility.applicationSourceDigests['src/server/unapproved.ts']='0'.repeat(64),
  r=>r.pciCurrentIntegrationCompatibility.authorizationChanged=true,
  r=>r.pciCurrentIntegrationCompatibility.mainSourceSha='UNAPPROVED',
  r=>r.pciCurrentIntegrationCompatibility.pciSourceSha='UNAPPROVED',
  r=>r.unapprovedReceipt={}
 ]
 for(const mutate of faults){const changed=structuredClone(receipt);mutate(changed);assert.throws(()=>assertCurrentPciIntegrity(changed,current,historical))}
 for(const path of ['apps/srm/scripts/xray-performance-adoption.test.mjs','apps/srm/src/server/corporate-source-store.ts','apps/srm/src/server/financial-documents.ts','apps/sg-runtime/operation-integration.json']){
  assert.throws(()=>assertCurrentPciIntegrity(receipt,file=>file===path?Buffer.concat([current(file),Buffer.from('\n// intentional integrity fault')]):current(file),historical))
 }
 assert.throws(()=>assertCurrentPciIntegrity(receipt,current,(sha,file)=>Buffer.concat([historical(sha,file),Buffer.from(' ')])))
})


test('unused return digest recovery preserves prior history and refuses source or receipt substitution',()=>{
 const receipt=JSON.parse(read('operation-integration.json'))
 const current=acceptedAppShellSource
 const historical=(sha,file)=>historicalBlob(sha+':'+file)
 assertCurrentPciIntegrity(receipt,current,historical)
 for(const mutate of [r=>r.freshResultCaptureRecovery.authorizationChanged=true,r=>r.freshResultCaptureRecovery.requiredManifestDigestsPreserved=false,r=>r.freshResultCaptureRecovery.applicationSourceDigests['src/server/unapproved.ts']='0'.repeat(64),r=>r.freshPerformanceRecovery.platformVersion='0.0.0']){
  const changed=structuredClone(receipt);mutate(changed);assert.throws(()=>assertCurrentPciIntegrity(changed,current,historical))
 }
 assert.throws(()=>assertCurrentPciIntegrity(receipt,file=>file==='apps/srm/src/server/private-work-json.ts'?Buffer.concat([current(file),Buffer.from(' ')]):current(file),historical))
})

test('live BQL integrity rejects changed current consumer, altered evidence and rewritten history',()=>{
 const receipt=JSON.parse(read('operation-integration.json')),current=acceptedAppShellSource,historical=(sha,file)=>historicalBlob(sha+':'+file)
 assertCurrentPciIntegrity(receipt,current,historical)
 const path='apps/sg-runtime/operation-integration.json'
 assert.throws(()=>assertCurrentPciIntegrity(receipt,file=>file===path?Buffer.concat([current(file),Buffer.from('tamper')]):current(file),historical))
 const altered=structuredClone(receipt);altered.bqlLiveAcceptanceIntegrityContinuation.consumerSourceDigests['../sg-runtime/operation-integration.json']='0'.repeat(64)
 assert.throws(()=>assertCurrentPciIntegrity(altered,current,historical))
 const prior=structuredClone(receipt);prior.bqlPciIntegrityContinuation.previousReceiptSha256='0'.repeat(64)
 assert.throws(()=>assertCurrentPciIntegrity(prior,current,historical))
})

test('current FRESH composition requires exact accepted producer, consumer closure and retained history',async()=>{
 const receipt=JSON.parse(read('operation-integration.json')),a=receipt.freshCurrentBoundaryAdoption
 const current=acceptedAppShellSource,historical=(sha,file)=>historicalBlob(sha+':'+file)
 assertCurrentPciIntegrity(receipt,current,historical)
 assert.equal(await currentFreshReportSourceDigest(),acceptedSdkSource().optionalPackageDigests.currentFreshReportSourceDigest??actualReceipt.oilAutonomousReportCompatibility?.optionalPackageDigests.currentFreshReportSourceDigest??apiPath?.optionalPackageDigests.currentFreshReportSourceDigest??a.optionalPackage.sourceDigest)
 for(const mutate of [r=>r.freshCurrentBoundaryAdoption.producer.sourceGo=false,
  r=>r.freshCurrentBoundaryAdoption.noAuthorizationDecisionCache=false,
  r=>r.freshCurrentBoundaryAdoption.applicationSourceDigests['src/server/unapproved.ts']='0'.repeat(64),
  r=>r.freshCurrentBoundaryAdoption.producerSourceDigests['src/current-fresh-report.mjs']='0'.repeat(64),
  r=>r.freshCurrentBoundaryAdoption.permissionsExpanded=true,
  r=>r.freshPerformanceRecovery.platformVersion='0.0.0']){
  const changed=structuredClone(receipt);mutate(changed);assert.throws(()=>assertCurrentPciIntegrity(changed,current,historical))
 }
 for(const path of ['apps/srm/src/server/fresh-report.ts','packages/platform-contracts/current-fresh-report/src/current-fresh-report.mjs'])
  assert.throws(()=>assertCurrentPciIntegrity(receipt,file=>file===path?Buffer.concat([current(file),Buffer.from('\n// integrity fault')]):current(file),historical))
})

test('data-copy recovery refuses altered canonical readers, forged reuse guarantees and rewritten history',()=>{
 const receipt=JSON.parse(read('operation-integration.json'))
 const current=acceptedAppShellSource,historical=(sha,file)=>historicalBlob(sha+':'+file)
 assertCurrentPciIntegrity(receipt,current,historical)
 for(const mutate of [r=>r.freshDataCopyRecovery.canonicalDocumentChecksumVerified=false,
  r=>r.freshDataCopyRecovery.authorizationChanged=true,
  r=>r.freshDataCopyRecovery.applicationSourceDigests['src/server/unapproved.ts']='0'.repeat(64),
  r=>r.freshDataCopyRecovery.previousReceiptDigest='0'.repeat(64),
  r=>r.freshCurrentBoundaryAdoption.producer.sourceGo=false]){
  const altered=structuredClone(receipt);mutate(altered);assert.throws(()=>assertCurrentPciIntegrity(altered,current,historical))
 }
 for(const path of ['apps/srm/src/server/corporate-source-store.ts','apps/srm/src/server/financial-documents.ts'])
  assert.throws(()=>assertCurrentPciIntegrity(receipt,file=>file===path?Buffer.concat([current(file),Buffer.from('tamper')]):current(file),historical))
})


test('optional document statement policy requires exact tested candidate and cannot claim cloud activation',()=>{
 const receipt=JSON.parse(read('operation-integration.json')),current=acceptedAppShellSource,historical=(sha,file)=>historicalBlob(sha+':'+file);
 assertCurrentPciIntegrity(receipt,current,historical);
 for(const mutate of [r=>r.freshDocumentPolicyRecovery.cloudActivationClaimed=true,r=>r.freshDocumentPolicyRecovery.fullNativeCheckPreserved=false,r=>r.freshDocumentPolicyRecovery.applicationSourceDigests['unapproved.sql']='0'.repeat(64),r=>r.freshDocumentPolicyRecovery.previousReceiptDigest='0'.repeat(64),r=>r.freshDataCopyRecovery.canonicalDocumentChecksumVerified=false]){const changed=structuredClone(receipt);mutate(changed);assert.throws(()=>assertCurrentPciIntegrity(changed,current,historical));}
 for(const file of ['apps/srm/db/private-store/032-document-statement-guard.sql','apps/srm/scripts/financial-document-statement-release.mjs'])assert.throws(()=>assertCurrentPciIntegrity(receipt,p=>p===file?Buffer.concat([current(p),Buffer.from('tamper')]):current(p),historical));
});


test('finite Supplier input capture accepts only its exact source and preserves every current and historical security check',async()=>{
 const receipt=JSON.parse(read('operation-integration.json')),a=receipt.freshPayloadCaptureAdoption
 const current=acceptedAppShellSource,historical=(sha,file)=>historicalBlob(sha+':'+file)
 assertCurrentPciIntegrity(receipt,current,historical)
 const root=new URL('../',import.meta.resolve('@profitia/platform-payload-capture'))
 assert.deepEqual(Object.keys(a.producerSourceDigests).sort(),['package.json','src/payload-capture.d.mts','src/payload-capture.mjs'])
 for(const[file,digest]of Object.entries(a.producerSourceDigests)){
  assert.equal(hash(historical(a.producer.sourceSha,'packages/platform-contracts/payload-capture/'+file)),digest,'producer '+file)
  assert.equal(hash(fs.readFileSync(new URL(file,root))),(sdkCurrentSourceDigests['payload-capture/'+file]??(apiPath?.producerMetadataDigests['packages/platform-contracts/payload-capture/'+file]??digest)),'installed '+file)
 }
 const {createRequire}=await import('node:module'),{realpathSync}=await import('node:fs')
 const own=createRequire(import.meta.url),peer=createRequire(new URL('package.json',root))
 assert.equal(realpathSync(own.resolve('@profitia/platform-contracts/operation-context')),realpathSync(peer.resolve('@profitia/platform-contracts/operation-context')))
 assert.equal(JSON.parse(fs.readFileSync(new URL('package.json',new URL('../',import.meta.resolve('@profitia/platform-contracts/operation-context'))))).version,acceptedSdkSource().platformVersion)
 for(const mutate of [r=>r.freshPayloadCaptureAdoption.producer.sourceGo=false,r=>r.freshPayloadCaptureAdoption.platformVersion='1.33.0',r=>r.freshPayloadCaptureAdoption.currentWorkChecksPreserved=false,r=>r.freshPayloadCaptureAdoption.applicationSourceDigests['src/server/unapproved.ts']='0'.repeat(64),r=>r.freshDocumentPolicyRecovery.fullNativeCheckPreserved=false,r=>r.unapprovedReceipt={}]){
  const changed=structuredClone(receipt);mutate(changed);assert.throws(()=>assertCurrentPciIntegrity(changed,current,historical))
 }
 for(const file of ['apps/srm/src/server/supplier-native-work-store.ts','apps/srm/src/server/private-work-json.ts','apps/srm/package-lock.json'])assert.throws(()=>assertCurrentPciIntegrity(receipt,p=>p===file?Buffer.concat([current(p),Buffer.from('tamper')]):current(p),historical))
})


test('transaction-local financial inventory adoption rejects changed guards, prior receipts and source substitution',()=>{
 const receipt=JSON.parse(read('operation-integration.json'))
 const current=acceptedAppShellSource,historical=(sha,file)=>historicalBlob(sha+':'+file)
 assertCurrentPciIntegrity(receipt,current,historical)
 for(const mutate of [r=>r.freshInventoryReuseRecovery.protectedWriterReceiptOnly=false,r=>r.freshInventoryReuseRecovery.currentWorkAndClerkChecksPreserved=false,r=>r.freshInventoryReuseRecovery.sqlOrPolicyChanged=true,r=>r.freshInventoryReuseRecovery.applicationSourceDigests['src/server/unapproved.ts']='0'.repeat(64),r=>r.freshPayloadCaptureAdoption.producer.sourceGo=false,r=>r.unapprovedReceipt={}]){
  const changed=structuredClone(receipt);mutate(changed);assert.throws(()=>assertCurrentPciIntegrity(changed,current,historical))
 }
 for(const file of ['apps/srm/src/server/financial-documents.ts','apps/srm/src/server/msr-repository.ts','apps/srm/src/server/supplier-native-work-store.ts'])assert.throws(()=>assertCurrentPciIntegrity(receipt,p=>p===file?Buffer.concat([current(p),Buffer.from('tamper')]):current(p),historical))
})


test('bounded location cache rejects changed ownership, retention, Source, history and source substitution',()=>{
 const receipt=JSON.parse(read('operation-integration.json'))
 const current=acceptedAppShellSource,historical=(sha,file)=>historicalBlob(sha+':'+file)
 assertCurrentPciIntegrity(receipt,current,historical)
 for(const mutate of [r=>r.supplierLocationCacheAdoption.organisationOwnershipAndVerifiedCreator=false,r=>r.supplierLocationCacheAdoption.googleCacheAtMost29Days=false,r=>r.supplierLocationCacheAdoption.independentPhysicalExpiryRequired=false,r=>r.supplierLocationCacheAdoption.cloudActivationClaimed=true,r=>r.freshInventoryReuseRecovery.protectedWriterReceiptOnly=false,r=>r.supplierLocationCacheAdoption.applicationSourceDigests['src/server/unaccepted.ts']='0'.repeat(64)]){
  const changed=structuredClone(receipt);mutate(changed);assert.throws(()=>assertCurrentPciIntegrity(changed,current,historical))
 }
 for(const file of ['apps/srm/src/server/supplier-location-geocoding.ts','apps/srm/db/private-store/033-location-geocoding-cache.sql','apps/srm/scripts/location-cache-maintenance.mjs'])assert.throws(()=>assertCurrentPciIntegrity(receipt,p=>p===file?Buffer.concat([current(p),Buffer.from('tamper')]):current(p),historical))
})

test('runtime preparation rejects changed purchase barriers, expiry, authority and source substitution',()=>{
 const receipt=JSON.parse(read('operation-integration.json'))
 const current=acceptedAppShellSource,historical=(sha,file)=>historicalBlob(sha+':'+file)
 assertCurrentPciIntegrity(receipt,current,historical)
 for(const mutate of [r=>r.runtimePreparationRecovery.currentWriteClaimBeforeProvider=false,r=>r.runtimePreparationRecovery.receiveCommitBeforeParser=false,r=>r.runtimePreparationRecovery.currentClerkE1RlsPreserved=false,r=>r.runtimePreparationRecovery.persistedMarkerExpiresInOpenView=false,r=>r.runtimePreparationRecovery.performanceThresholdsClaimed=true,r=>r.supplierLocationCacheAdoption.googleCacheAtMost29Days=false,r=>r.runtimePreparationRecovery.applicationSourceDigests['src/server/unaccepted.ts']='0'.repeat(64)]){
  const changed=structuredClone(receipt);mutate(changed);assert.throws(()=>assertCurrentPciIntegrity(changed,current,historical))
 }
 for(const file of ['apps/srm/src/server/msr-repository.ts','apps/srm/src/server/supplier-native-work-store.ts','apps/srm/src/modules/xray/supplier-location-controller.ts'])assert.throws(()=>assertCurrentPciIntegrity(receipt,p=>p===file?Buffer.concat([current(p),Buffer.from('tamper')]):current(p),historical))
})


test('readonly MISS adoption rejects forged GO, source, query port and historical/current file substitution',async()=>{
 const receipt=JSON.parse(read('operation-integration.json')),a=receipt.readonlyMissReportAdoption
 const current=acceptedAppShellSource,historical=(sha,file)=>historicalBlob(sha+':'+file)
 assertCurrentPciIntegrity(receipt,current,historical)
 assert.deepEqual(READONLY_MISS_REPORT_CONTRACT,{id:'profitia.readonly-miss-report',version:'1.0.0'})
 assert.equal(await readonlyMissReportSourceDigest(),acceptedSdkSource().optionalPackageDigests.readonlyMissReportSourceDigest??actualReceipt.oilAutonomousReportCompatibility?.optionalPackageDigests.readonlyMissReportSourceDigest??apiPath?.optionalPackageDigests.readonlyMissReportSourceDigest??a.optionalPackage.sourceDigest)
 assert.equal(Object.isFrozen(READY_REPORT_PROBE_STATEMENTS),true)
 assert.equal(READY_REPORT_PROBE_STATEMENTS.length,2)
 assert(READY_REPORT_PROBE_STATEMENTS.every(s=>/^SELECT\s/.test(s)&&!s.includes(';')&&!s.includes('register_ready_report_read')))
 const packageRoot=new URL('../',import.meta.resolve('@profitia/platform-readonly-miss-report'))
 for(const[file,digest]of Object.entries(a.producerSourceDigests))assert.equal(hash(fs.readFileSync(new URL(file,packageRoot))),(sdkCurrentSourceDigests["readonly-miss-report/"+file]??(apiPath?.producerMetadataDigests['packages/platform-contracts/readonly-miss-report/'+file]??digest)),'Installed producer '+file)
 const {createRequire}=await import('node:module'),{realpathSync}=await import('node:fs')
 const own=createRequire(import.meta.url),peer=createRequire(new URL('package.json',packageRoot))
 assert.equal(realpathSync(own.resolve('@profitia/platform-contracts/operation-context')),realpathSync(peer.resolve('@profitia/platform-contracts/operation-context')))
 for(const mutate of [r=>r.readonlyMissReportAdoption.producer.sourceGo=false,r=>r.readonlyMissReportAdoption.probeHasNoRawTransactionOrWriter=false,r=>r.readonlyMissReportAdoption.missH3BeforeRootCommitAndWork=false,r=>r.readonlyMissReportAdoption.readyMetadataBeforeCurrentH2=false,r=>r.readonlyMissReportAdoption.finalH4BeforeDisclosure=false,r=>r.readonlyMissReportAdoption.permissionsExpanded=true,r=>r.readonlyMissReportAdoption.applicationSourceDigests['src/server/unaccepted.ts']='0'.repeat(64),r=>r.runtimePreparationRecovery.currentClerkE1RlsPreserved=false]){
  const changed=structuredClone(receipt);mutate(changed);assert.throws(()=>assertCurrentPciIntegrity(changed,current,historical))
 }
 for(const path of ['apps/srm/src/server/fresh-report.ts','apps/srm/src/server/ready-report-read.ts','packages/platform-contracts/readonly-miss-report/src/readonly-miss-report.mjs'])assert.throws(()=>assertCurrentPciIntegrity(receipt,p=>p===path?Buffer.concat([current(p),Buffer.from('tamper')]):current(p),historical))
})


test('Smart Preparation integrity preserves history and rejects current-source, receipt and scope tampering',()=>{
 const receipt=JSON.parse(read('operation-integration.json')),current=acceptedAppShellSource,historical=(sha,file)=>historicalBlob(sha+':'+file)
 assertCurrentPciIntegrity(receipt,current,historical)
 const faults=[
  r=>r.pciSmartPreparationIntegrityContinuation.previousReceiptSourceSha='UNAPPROVED',
  r=>r.pciSmartPreparationIntegrityContinuation.previousReceiptSha256='0'.repeat(64),
  r=>r.pciSmartPreparationIntegrityContinuation.previousConsumerSourceSha='UNAPPROVED',
  r=>r.pciSmartPreparationIntegrityContinuation.consumerSourceSha='UNAPPROVED',
  r=>r.pciSmartPreparationIntegrityContinuation.consumerPullRequest=0,
  r=>r.pciSmartPreparationIntegrityContinuation.applicationSourceDigests['src/server/unapproved.ts']='0'.repeat(64),
  r=>r.pciSmartPreparationIntegrityContinuation.consumerSourceDigests['../sg-runtime/unapproved.ts']='0'.repeat(64),
  r=>delete r.pciSmartPreparationIntegrityContinuation.consumerSourceDigests['../sg-runtime/operation-integration.json'],
  r=>r.pciSmartPreparationIntegrityContinuation.consumerSourceDigests['../sg-runtime/operation-integration.json']='0'.repeat(64),
  r=>r.pciSmartPreparationIntegrityContinuation.runtimeChanged=true,
  r=>r.pciSmartPreparationIntegrityContinuation.authorizationChanged=true,
  r=>r.pciSmartPreparationIntegrityContinuation.sqlChanged=true,
  r=>r.pciSmartPreparationIntegrityContinuation.canonActivationPerformed=true,
  r=>r.freshDataCopyRecovery.canonicalDocumentChecksumVerified=false,
  r=>r.freshDocumentPolicyRecovery.cloudActivationClaimed=true,
  r=>r.bqlLiveAcceptanceIntegrityContinuation.previousReceiptSha256='0'.repeat(64),
  r=>r.unapprovedReceipt={}
 ]
 for(const mutate of faults){const altered=structuredClone(receipt);mutate(altered);assert.throws(()=>assertCurrentPciIntegrity(altered,current,historical))}
 const a=receipt.pciSmartPreparationIntegrityContinuation
 for(const file of Object.keys({...a.applicationSourceDigests,...a.consumerSourceDigests})){
  const path=posix.normalize('apps/srm/'+file)
  assert.throws(()=>assertCurrentPciIntegrity(receipt,p=>p===path?Buffer.concat([current(p),Buffer.from('tamper')]):current(p),historical),'Changed source must be refused: '+file)
 }
 assert.throws(()=>assertCurrentPciIntegrity(receipt,current,(sha,file)=>Buffer.concat([historical(sha,file),Buffer.from('tamper')])))
})


test('resulting-main integrity continuation refuses new source, history, scope and runtime manipulation',()=>{
 const receipt=JSON.parse(read('operation-integration.json')),current=acceptedAppShellSource,historical=(sha,file)=>historicalBlob(sha+':'+file)
 assertCurrentPciIntegrity(receipt,current,historical)
 const a=receipt.pciSmartResultingMainIntegrityContinuation
 for(const file of Object.keys({...a.applicationSourceDigests,...a.consumerSourceDigests})){
  const path=posix.normalize('apps/srm/'+file)
  assert.throws(()=>assertCurrentPciIntegrity(receipt,f=>f===path?Buffer.concat([current(f),Buffer.from('tamper')]):current(f),historical))
 }
 for(const mutate of [r=>r.pciSmartResultingMainIntegrityContinuation.previousReceiptSha256='0'.repeat(64),r=>r.pciSmartResultingMainIntegrityContinuation.applicationSourceDigests['src/server/unapproved.ts']='0'.repeat(64),r=>r.pciSmartResultingMainIntegrityContinuation.runtimeChanged=true,r=>r.unapprovedReceipt={}]){
  const changed=structuredClone(receipt);mutate(changed);assert.throws(()=>assertCurrentPciIntegrity(changed,current,historical))
 }
})

test('PCI input corrective rejects source manipulation and rewritten SRM history',()=>{
 const receipt=JSON.parse(read('operation-integration.json')),current=f=>fs.readFileSync(new URL('../../../'+f,import.meta.url)),historical=(sha,f)=>historicalBlob(sha+':'+f)
 assertCurrentPciIntegrity(receipt,current,historical)
 const a=receipt.pciSmartInputIntegrityContinuation
 for(const file of [...Object.keys(a.applicationSourceDigests).map(f=>'apps/srm/'+f),...Object.keys(a.consumerSourceDigests).map(f=>posix.normalize('apps/srm/'+f))])assert.throws(()=>assertCurrentPciIntegrity(receipt,f=>f===file?Buffer.concat([current(f),Buffer.from('tamper')]):current(f),historical))
 for(const mutate of [r=>r.pciSmartInputIntegrityContinuation.previousReceiptSha256='0'.repeat(64),r=>r.pciSmartInputIntegrityContinuation.runtimeChanged=true,r=>r.fullUiParityAdoption.publicUi.version='tampered']){const changed=structuredClone(receipt);mutate(changed);assert.throws(()=>assertCurrentPciIntegrity(changed,current,historical))}
})

test('FRESH preparation rejects changed authority, provenance, history and unaccepted sources',()=>{
 const receipt=JSON.parse(read('operation-integration.json'))
 const current=acceptedAppShellSource,historical=(sha,file)=>historicalBlob(sha+':'+file)
 assertCurrentPciIntegrity(receipt,current,historical)
 for(const mutate of [r=>r.freshPreparationRecovery.financialValuesPreserved=false,r=>r.freshPreparationRecovery.historicalContentHashesPreserved=false,r=>r.freshPreparationRecovery.currentClerkE1RlsPreserved=false,r=>r.freshPreparationRecovery.exactCompleteCanonicalSdkDigests=false,r=>r.freshPreparationRecovery.sameOriginalArchiveBytes=false,r=>r.freshPreparationRecovery.fullPhysicalContextProofBeforeAndAfter=false,r=>r.freshPreparationRecovery.noReusableAuthorizationDecision=false,r=>r.freshPreparationRecovery.performanceThresholdsClaimed=true,r=>r.readonlyMissReportAdoption.finalH4BeforeDisclosure=false,r=>r.freshPreparationRecovery.applicationSourceDigests['src/server/unaccepted.ts']='0'.repeat(64)]){
  const changed=structuredClone(receipt);mutate(changed);assert.throws(()=>assertCurrentPciIntegrity(changed,current,historical))
 }
 for(const file of ['apps/srm/src/server/financial-documents.ts','apps/srm/src/server/financial-revisions.ts','apps/srm/src/server/db.ts','apps/srm/src/server/supplier-native-work-store.ts','apps/srm/src/server/mgbi-archive.ts'])assert.throws(()=>assertCurrentPciIntegrity(receipt,p=>p===file?Buffer.concat([current(p),Buffer.from('tamper')]):current(p),historical))
})


test('style consumer acceptance preserves every history and rejects source, consumer and scope manipulation',()=>{
 const complete=JSON.parse(read('operation-integration.json')),historical=(sha,file)=>historicalBlob(sha+':'+file)
 const actualCurrent=acceptedAppShellSource
 // Validate today's complete closure first, then exercise the unchanged style guard
 // against its immutable accepted receipt and exact pre-envelope source bytes.
 assertCurrentPciIntegrity(complete,actualCurrent,historical)
 const envelope=complete.mgbiResponseEnvelopeRecovery,r=JSON.parse(historical(envelope.previousReceiptSourceSha,'apps/srm/operation-integration.json')),a=r.xrayStyleIsolationConsumerAcceptance
 const beforeSentry=file=>complete.sentryHostIntegrityContinuation&&(Object.hasOwn(complete.sentryHostIntegrityContinuation.applicationSourceDigests,posix.relative('apps/srm',file))||Object.hasOwn(complete.sentryHostIntegrityContinuation.consumerSourceDigests,posix.relative('apps/srm',file)))?historical(complete.sentryHostIntegrityContinuation.previousReceiptSourceSha,file):complete.rootAtomicClaimAdoption?.applicationSourceDigests[posix.relative('apps/srm',file)]?historical(complete.rootAtomicClaimAdoption.previousReceiptSourceSha,file):actualCurrent(file)
 const current=file=>Object.hasOwn(envelope.applicationSourceDigests,posix.relative('apps/srm',file))?historical(envelope.previousReceiptSourceSha,file):beforeSentry(file)
 assertStyleConsumerAcceptance(r,current,historical)
 for(const file of [...Object.keys(a.applicationSourceDigests).map(f=>'apps/srm/'+f),...Object.keys(a.consumerSourceDigests).map(f=>'apps/'+f.slice(3))])assert.throws(()=>assertStyleConsumerAcceptance(r,f=>f===file?Buffer.concat([current(f),Buffer.from('tamper')]):current(f),historical),file)
 for(const mutate of [r=>delete r.xrayStyleIsolationConsumerAcceptance.applicationSourceDigests['scripts/xray-style-acceptance.mjs'],r=>r.xrayStyleIsolationConsumerAcceptance.applicationSourceDigests['src/server/unapproved.ts']='0'.repeat(64),r=>r.xrayStyleIsolationConsumerAcceptance.consumerSourceDigests['../sg-runtime/unapproved.ts']='0'.repeat(64),r=>r.xrayStyleIsolationConsumerAcceptance.previousReceiptSha256='0'.repeat(64),r=>r.xrayStyleIsolationConsumerAcceptance.consumerSourceSha='0'.repeat(40),r=>r.xrayStyleIsolationConsumerAcceptance.authorizationChanged=true,r=>r.freshPreparationRecovery.currentClerkE1RlsPreserved=false,r=>r.unapprovedReceipt={}]){const x=structuredClone(r);mutate(x);assert.throws(()=>assertStyleConsumerAcceptance(x,current,historical))}
 assert.throws(()=>assertStyleConsumerAcceptance(r,current,(sha,file)=>Buffer.concat([historical(sha,file),Buffer.from(' ')])))
})

test('bounded MGBI response continuation rejects history, authority and source manipulation',()=>{
 const receipt=JSON.parse(read('operation-integration.json')),current=acceptedAppShellSource,historical=(sha,file)=>historicalBlob(sha+':'+file);
 assertCurrentPciIntegrity(receipt,current,historical);
 for(const mutate of [r=>r.mgbiResponseEnvelopeRecovery.maximumResponseBytes=8388608,r=>r.mgbiResponseEnvelopeRecovery.currentClerkE1RlsPreserved=false,r=>r.mgbiResponseEnvelopeRecovery.separateCloudApprovalRequired=false,r=>r.mgbiResponseEnvelopeRecovery.providerRetriesAdded=true,r=>r.mgbiResponseEnvelopeRecovery.previousReceiptSourceSha='UNACCEPTED',r=>r.mgbiResponseEnvelopeRecovery.applicationSourceDigests['src/server/unaccepted.ts']='0'.repeat(64),r=>r.freshPreparationRecovery.currentClerkE1RlsPreserved=false]){
  const changed=structuredClone(receipt);mutate(changed);assert.throws(()=>assertCurrentPciIntegrity(changed,current,historical));
 }
 for(const file of ['apps/srm/deployment/mgbi-record-response-bound-2026-11-01.json','apps/srm/src/server/peer-xray.ts'])assert.throws(()=>assertCurrentPciIntegrity(receipt,p=>p===file?Buffer.concat([current(p),Buffer.from('tamper')]):current(p),historical));
});


test('Sentry host continuation rejects source, peer closure and historical receipt manipulation',()=>{
 const r=JSON.parse(read('operation-integration.json')),a=r.sentryHostIntegrityContinuation
 const current=acceptedAppShellSource,historical=(sha,file)=>historicalBlob(sha+':'+file)
 assertCurrentPciIntegrity(r,current,historical)
 for(const file of [...Object.keys(a.applicationSourceDigests).map(f=>'apps/srm/'+f),...Object.keys(a.consumerSourceDigests).map(f=>'apps/'+f.slice(3))])assert.throws(()=>assertCurrentPciIntegrity(r,f=>f===file?Buffer.concat([current(f),Buffer.from('tamper')]):current(f),historical),file)
 for(const mutate of [r=>delete r.sentryHostIntegrityContinuation.applicationSourceDigests['scripts/xray-style-acceptance.mjs'],r=>r.sentryHostIntegrityContinuation.applicationSourceDigests['src/server/unapproved.ts']='0'.repeat(64),r=>r.sentryHostIntegrityContinuation.consumerSourceSha='0'.repeat(40),r=>r.sentryHostIntegrityContinuation.previousReceiptSha256='0'.repeat(64),r=>r.sentryHostIntegrityContinuation.monitoringAddedToSrm=true,r=>r.fullUiParityAdoption.publicUi.sourceDigest='0'.repeat(64),r=>r.unapprovedReceipt={}]){const x=structuredClone(r);mutate(x);assert.throws(()=>assertCurrentPciIntegrity(x,current,historical))}
})


test('market-history host compatibility keeps both exact source states and rejects unbound scope, hashes and authority changes',()=>{
 const complete=JSON.parse(read('operation-integration.json')),actual=f=>fs.readFileSync(new URL('../../../'+f,import.meta.url)),historical=(sha,f)=>historicalBlob(sha+':'+f)
 assertCurrentPciIntegrity(complete,actual,historical)
 const normalized=assertProductAnalyticsRootClaimContinuation(complete,actual,historical),receipt=normalized.prior,current=normalized.previousBytes,a=receipt.marketHistoryHostIntegrityContinuation
 const candidateSet=new Set(Object.keys(a.candidateConsumerSourceDigests).map(f=>'apps/'+f.slice(3)))
 const proposed=f=>candidateSet.has(f)?historical(a.candidateConsumerSourceSha,f):current(f)
 assertCurrentPciIntegrity(receipt,current,historical);assertCurrentPciIntegrity(receipt,proposed,historical)
 for(const f of [...Object.keys(a.applicationSourceDigests).map(f=>'apps/srm/'+f),...candidateSet])assert.throws(()=>assertCurrentPciIntegrity(receipt,p=>p===f?Buffer.concat([proposed(p),Buffer.from('tamper')]):proposed(p),historical),f)
 for(const mutate of [r=>r.marketHistoryHostIntegrityContinuation.candidateConsumerSourceSha='0'.repeat(40),r=>r.marketHistoryHostIntegrityContinuation.previousReceiptSha256='0'.repeat(64),r=>delete r.marketHistoryHostIntegrityContinuation.applicationSourceDigests['scripts/xray-style-acceptance.mjs'],r=>r.marketHistoryHostIntegrityContinuation.candidateConsumerSourceDigests['../sg-runtime/unapproved.ts']='0'.repeat(64),r=>r.marketHistoryHostIntegrityContinuation.runtimeChanged=true,r=>r.marketHistoryHostIntegrityContinuation.unapprovedFlag=true,r=>r.sentryHostIntegrityContinuation.monitoringAddedToSrm=true,r=>r.unapprovedReceipt={}]){const x=structuredClone(receipt);mutate(x);assert.throws(()=>assertCurrentPciIntegrity(x,proposed,historical))}
 assert.throws(()=>assertCurrentPciIntegrity(receipt,proposed,(sha,f)=>Buffer.concat([historical(sha,f),Buffer.from('tamper')])))
})

test('Product Analytics host acceptance binds exact source and rejects scope or history manipulation',()=>{
 const receipt=JSON.parse(read('operation-integration.json')),a=receipt.productAnalyticsHostIntegrityContinuation
 const current=acceptedAppShellSource,historical=(sha,file)=>historicalBlob(sha+':'+file)
 assertCurrentPciIntegrity(receipt,current,historical)
 for(const file of [...Object.keys(a.applicationSourceDigests).map(f=>'apps/srm/'+f),...Object.keys(a.consumerSourceDigests).map(f=>'apps/'+f.slice(3))]){
  assert.throws(()=>assertCurrentPciIntegrity(receipt,f=>f===file?Buffer.concat([current(f),Buffer.from('tamper')]):current(f),historical),file)
 }
 for(const mutate of [
  r=>delete r.productAnalyticsHostIntegrityContinuation.applicationSourceDigests['scripts/xray-style-acceptance.mjs'],
  r=>r.productAnalyticsHostIntegrityContinuation.applicationSourceDigests['src/server/unapproved.ts']='0'.repeat(64),
  r=>delete r.productAnalyticsHostIntegrityContinuation.consumerSourceDigests['../sg-runtime/operation-integration.json'],
  r=>r.productAnalyticsHostIntegrityContinuation.consumerSourceDigests['../sg-runtime/unapproved.ts']='0'.repeat(64),
  r=>r.productAnalyticsHostIntegrityContinuation.consumerSourceSha='0'.repeat(40),
  r=>r.productAnalyticsHostIntegrityContinuation.previousReceiptSourceSha='0'.repeat(40),
  r=>r.productAnalyticsHostIntegrityContinuation.previousReceiptSha256='0'.repeat(64),
  r=>r.productAnalyticsHostIntegrityContinuation.scope='RUNTIME_CHANGE',
  r=>r.productAnalyticsHostIntegrityContinuation.taskId='UNAPPROVED',
  r=>r.productAnalyticsHostIntegrityContinuation.unapprovedField=true,
  r=>r.rootAtomicClaimAdoption.sourceDigest='0'.repeat(64),
  r=>r.sentryHostIntegrityContinuation.consumerSourceSha='0'.repeat(40),
  r=>r.unapprovedReceipt={},
  ...['runtimeChanged','analyticsAddedToSrm','authorizationChanged','financialEngineChanged','schemaOrRlsChanged','sharedContractsChanged','privatePinsChanged','ciPolicyChanged','providerCallsChanged','runtimeDeploymentPerformed','paidAcquisitionsPerformed'].map(flag=>r=>r.productAnalyticsHostIntegrityContinuation[flag]=true),
 ]){const changed=structuredClone(receipt);mutate(changed);assert.throws(()=>assertCurrentPciIntegrity(changed,current,historical))}
 assert.throws(()=>assertCurrentPciIntegrity(receipt,current,(sha,file)=>Buffer.concat([historical(sha,file),Buffer.from(' ')])))
})

test('Root claim analytics continuation preserves both immutable histories and rejects scope or source manipulation',()=>{
 const receipt=JSON.parse(read('operation-integration.json')),a=receipt.productAnalyticsRootClaimTestContinuation
 const current=acceptedAppShellSource,historical=(sha,file)=>historicalBlob(sha+':'+file)
 assertCurrentPciIntegrity(receipt,current,historical)
 for(const file of Object.keys(a.applicationSourceDigests).map(f=>'apps/srm/'+f))assert.throws(()=>assertCurrentPciIntegrity(receipt,f=>f===file?Buffer.concat([current(f),Buffer.from('tamper')]):current(f),historical),file)
 for(const mutate of [
  r=>delete r.productAnalyticsRootClaimTestContinuation.applicationSourceDigests['src/server/root-atomic-claim-adoption.test.ts'],
  r=>r.productAnalyticsRootClaimTestContinuation.applicationSourceDigests['src/server/unapproved.ts']='0'.repeat(64),
  r=>r.productAnalyticsRootClaimTestContinuation.previousReceiptSourceSha='0'.repeat(40),
  r=>r.productAnalyticsRootClaimTestContinuation.previousReceiptSha256='0'.repeat(64),
  r=>r.productAnalyticsRootClaimTestContinuation.productAnalyticsReceiptSourceSha='0'.repeat(40),
  r=>r.productAnalyticsRootClaimTestContinuation.productAnalyticsReceiptSha256='0'.repeat(64),
  r=>r.productAnalyticsRootClaimTestContinuation.targetEnvironment='staging',
  r=>r.productAnalyticsRootClaimTestContinuation.scope='RUNTIME_CHANGE',
  r=>r.productAnalyticsRootClaimTestContinuation.unapprovedField=true,
  r=>r.marketHistoryHostIntegrityContinuation.runtimeChanged=true,
  r=>r.productAnalyticsHostIntegrityContinuation.analyticsAddedToSrm=true,
  r=>r.rootAtomicClaimAdoption.sourceDigest='0'.repeat(64),
  r=>r.unapprovedReceipt={},
  ...['runtimeChanged','analyticsAddedToSrm','authorizationChanged','financialEngineChanged','schemaOrRlsChanged','sharedContractsChanged','privatePinsChanged','ciPolicyChanged','providerCallsChanged','runtimeDeploymentPerformed','paidAcquisitionsPerformed','sdkChanged','businessDataChanged'].map(flag=>r=>r.productAnalyticsRootClaimTestContinuation[flag]=true),
 ]){const changed=structuredClone(receipt);mutate(changed);assert.throws(()=>assertCurrentPciIntegrity(changed,current,historical))}
 for(const sha of [a.previousReceiptSourceSha,a.productAnalyticsReceiptSourceSha])assert.throws(()=>assertCurrentPciIntegrity(receipt,current,(s,file)=>s===sha&&file==='apps/srm/operation-integration.json'?Buffer.concat([historical(s,file),Buffer.from(' ')]):historical(s,file)))
})

test('current main analytics host binds the complete SG2 closure without replacing earlier SRM history',()=>{
 const receipt=JSON.parse(read('operation-integration.json')),a=receipt.productAnalyticsMainHostCompatibility
 const current=acceptedAppShellSource,historical=(sha,file)=>historicalBlob(sha+':'+file)
 assertCurrentPciIntegrity(receipt,current,historical)
 for(const file of [...Object.keys(a.applicationSourceDigests).map(f=>'apps/srm/'+f),...Object.keys(a.consumerSourceDigests).map(f=>'apps/'+f.slice(3))])assert.throws(()=>assertCurrentPciIntegrity(receipt,f=>f===file?Buffer.concat([current(f),Buffer.from('tamper')]):current(f),historical),file)
 for(const mutate of [
  r=>delete r.productAnalyticsMainHostCompatibility.applicationSourceDigests['src/server/root-atomic-claim-adoption.test.ts'],
  r=>r.productAnalyticsMainHostCompatibility.applicationSourceDigests['src/server/unapproved.ts']='0'.repeat(64),
  r=>delete r.productAnalyticsMainHostCompatibility.consumerSourceDigests['../sg-runtime/operation-integration.json'],
  r=>r.productAnalyticsMainHostCompatibility.consumerSourceDigests['../sg-runtime/unapproved.ts']='0'.repeat(64),
  r=>r.productAnalyticsMainHostCompatibility.consumerSourceSha='0'.repeat(40),
  r=>r.productAnalyticsMainHostCompatibility.previousReceiptSourceSha='0'.repeat(40),
  r=>r.productAnalyticsMainHostCompatibility.previousReceiptSha256='0'.repeat(64),
  r=>r.productAnalyticsMainHostCompatibility.previousAnalyticsHostSourceSha='0'.repeat(40),
  r=>r.productAnalyticsMainHostCompatibility.unapprovedField=true,
  r=>r.productAnalyticsRootClaimTestContinuation.sdkChanged=true,
  r=>r.marketHistoryHostIntegrityContinuation.runtimeChanged=true,
  r=>r.productAnalyticsHostIntegrityContinuation.analyticsAddedToSrm=true,
  r=>r.unapprovedReceipt={},
  ...['runtimeChanged','analyticsAddedToSrm','authorizationChanged','financialEngineChanged','schemaOrRlsChanged','sharedContractsChanged','privatePinsChanged','ciPolicyChanged','providerCallsChanged','runtimeDeploymentPerformed','paidAcquisitionsPerformed','sdkChanged','businessDataChanged'].map(flag=>r=>r.productAnalyticsMainHostCompatibility[flag]=true),
 ]){const changed=structuredClone(receipt);mutate(changed);assert.throws(()=>assertCurrentPciIntegrity(changed,current,historical))}
 assert.throws(()=>assertCurrentPciIntegrity(receipt,current,(sha,file)=>Buffer.concat([historical(sha,file),Buffer.from(' ')])))
})

test('Oil current test continuation rejects omitted or forged SDK tests before projecting immutable acceptance',()=>{
 const historical=(sha,file)=>historicalBlob(sha+':'+file);
 assertOilReportSourceCompatibility(actualReceipt,actualAppShellSource,historical);
 for(const edit of [a=>delete a.testSourceDigests['test/private-operation-host.test.mjs'],a=>a.testSourceDigests['src/operation-context.mjs']='0'.repeat(64),a=>a.testSourceDigests['test/private-operation-host.test.mjs']='0'.repeat(64),a=>a.previousReceiptSha256='0'.repeat(64)]){
  const altered=structuredClone(actualReceipt);edit(altered.oilAutonomousReportCompatibility);assert.throws(()=>assertOilReportSourceCompatibility(altered,actualAppShellSource,historical));
 }
 const file='packages/platform-contracts/test/private-operation-host.test.mjs';
 assert.throws(()=>assertOilReportSourceCompatibility(actualReceipt,p=>p===file?Buffer.concat([actualAppShellSource(p),Buffer.from('tamper')]):actualAppShellSource(p),historical));
});
