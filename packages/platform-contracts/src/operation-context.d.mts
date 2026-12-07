import type { RequestPolicy, RequestReservation, RequestReceipt } from './request-ledger.mjs'
export {BENCHMARK_OPENING_CONTRACT,BENCHMARK_OPENING_OPERATION,BENCHMARK_OPENING_PROJECTION,readBenchmarkOpening,benchmarkOpeningResourceId,assertBenchmarkOpeningReceipt,assertBenchmarkOpeningPublication,benchmarkOpeningSourceDigest} from './benchmark-opening.mjs'
export type {BenchmarkOpening,BenchmarkOpeningReceipt,BenchmarkOpeningAdoption} from './benchmark-opening.mjs'
export type OrganisationLifecycleOperation = 'organisation.onboarding.read'|'organisation.company.lookup'|'organisation.slug.check'|'organisation.procurement.write'|'organisation.invitation.create'|'organisation.invitation.accept'|'organisation.activation.read'|'organisation.access.synchronise'
export type OperationId = import('./knowledge-operations.mjs').KnowledgeOperation | OrganisationLifecycleOperation | 'benchmark.history.open' | 'organisation.create' | import('./recurring-job.mjs').RecurringJobOperation | 'insights.report.start' | 'insights.report.status' | 'insights.report.list' | 'insights.report.download' | import('./supplier-location.mjs').SupplierLocationOperation | 'assistant.converse' | 'assistant.history.read' | 'assistant.history.write' | 'account.settings.read' | 'account.settings.write' | 'knowledge.read' | 'benchmark.selection.read' | 'benchmark.selection.write' | 'category.read' | 'category.write' | 'supplier.assignment.read' | 'supplier.assignment.write' | 'forecast.read' | 'forecast.request' | 'supplier.report.refresh' | 'job.execute' | 'knowledge.ingest' | 'personal.list.read' | 'personal.list.write' | 'supplier.report.read' | 'supplier.report.project' | 'supplier.report.export' | 'supplier.private.read' | 'supplier.private.reveal' | 'supplier.private.export' | 'supplier.private.refresh' | 'benchmark.discovery.request' | 'benchmark.discovery.read'
export type OperationOutcome = 'SUCCEEDED' | 'NO_DATA' | 'SELECTION_UNAVAILABLE'
export type Environment = 'development' | 'staging' | 'production'
export type Json = null | boolean | number | string | Json[] | { [key: string]: Json }
export interface Actor {
  kind: 'HUMAN' | 'SERVICE'; actorId: string; userId?: string; serviceId?: string
  proofRef: string; issuer: string; audience: string; environment: Environment; expiresAt: string
}
export interface Application {
  appId: string; profileId: 'PORR_SUITE' | 'SPENDGURU_SAAS' | 'SUPPLIER_INTELLIGENCE_STANDALONE' | 'PLATFORM_INTERNAL'
  deploymentId: string; configurationVersion: string; environment: Environment; identityIssuer: string
  organisationId: string | null; operations: OperationId[]; features: string[]
}
export interface Permission { operation: string; feature: string; resourceId: string | null }
export interface AccessBasis {
  type: 'MEMBERSHIP' | 'SERVICE_GRANT' | 'DELEGATED_USER' | 'ACCOUNT_SELF' | 'BOOTSTRAP'; actorId: string
  organisationId: string | null; status: string; version: string; sourceRef: string; expiresAt: string
  permissions: Permission[]; denies: Permission[]
}
export interface Resource {
  id: string; type: string; dataClass: string; environment: Environment
  ownerOrganisationId: string | null; ownerUserId: string | null; version: string; projectionVersion: string
  approvedSharedProjection?: boolean; contentRequirements?: Array<{ product: string; feature: string }>
  /** Native server-selected private snapshot; version equals snapshotId. */
  supplierLocation?: Readonly<import('./supplier-location.mjs').SupplierLocationEvidence>
  privateSupplier?: Readonly<{ nip: string; entityType: 'COMPANY' | 'JDG'; snapshotId: string; retentionUntil: string }>
}
export interface ProductGrant {
  product: string; features: string[]; organisationId: string; environment: Environment; applicationId: string
  status: string; version: string; sourceRef: string; source: 'CONTRACT' | 'VERIFIED_BILLING' | 'EXPLICIT_OFFER'; expiresAt: string
}
export interface OperationState {
  bootstrapPolicy?:Readonly<OrganisationBootstrapPolicy>
  lifecyclePolicy?:Readonly<OrganisationLifecyclePolicy>
  policyVersion: string; applicationId: string; environment: Environment; transactionId?:string
  access: AccessBasis; resource: Resource; products: ProductGrant[]; usagePolicy: 'NOT_APPLICABLE' | 'PRODUCT_POLICY' | 'PLATFORM_BUDGET' | 'ONBOARDING_POLICY'; requestPolicy?: Readonly<RequestPolicy>; inputs?: Resource[]
  requestContinuation?: Readonly<import('./request-continuation.mjs').RequestContinuationEvidence>
  requestInspection?: Readonly<import('./request-inspection.mjs').RequestInspectionEvidence>
  requestWork?: Readonly<import('./request-work.mjs').RequestWorkEvidence>
  knowledge?:Readonly<import('./knowledge-operations.mjs').KnowledgeOperationEvidence>
  ingestion?: Readonly<IngestionPolicy>
  recurringDelegation?: Readonly<import('./recurring-job.mjs').RecurringDelegation>
  delegation?: Readonly<DelegatedJob>
  dispatchAdmission?: import('./delegated-job.mjs').DispatchAdmission
}
export interface IngestionPolicy {
  sourceId:string;effectKind:'STORED_SQL_TRANSACTION';sourceVersion:string;sourceRef:string;payloadSchema:string
  qualityVersion:string;classificationVersion:string;expiresAt:string;policyId:string;policyVersion:string
  unit:'SOURCE_TRANSACTION';quotaMode?:'METERED'|'UNMETERED';unmeteredSchemaDigest?:string
  capacity:number|null;used:number;windowStart:string|null;windowEnd:string|null;policySourceRef:string
}
export interface DelegatedJob {
  delegationId: string; jobId: string; requestId: string; sourceId: string; deliveryKey: string
  status: 'PENDING' | 'READY' | 'CONFIRMED' | 'UNCERTAIN'; payloadDigest: string
  subjectUserId: string; organisationId: string; executorApplicationId: string
  sourceBinding:Pick<import('./platform-ingestion.mjs').PlatformSourceBinding,'projectId'|'branchId'|'databaseName'|'applicationId'|'schemaDigest'|'payloadSchema'|'qualityVersion'|'classificationVersion'>
  bindingId: string; bindingVersion: string; expiresAt: string
  identityKey: Readonly<import('./identity-provider.mjs').ExternalIdentityKey>
  /** Null only for the explicitly admitted-report mode; never a renewed Clerk observation. */
  externalAccountObservation: Readonly<import('./identity-provider.mjs').ExternalAccountObservation>|null
  reportAdmission?:Readonly<import('./report-admission.mjs').ReportAdmissionEvidence>
  admittedReportObservation?:Readonly<Record<string,unknown>>
  target: { application: Pick<Application,'appId'|'environment'|'profileId'|'configurationVersion'|'organisationId'|'features'|'operations'>
    operation: import('./request-operations.mjs').RequestOperation; resourceId: string; policyVersion: string; access: AccessBasis; resource: Resource; products: ProductGrant[]
    module: {id:'benchmark'|'supplier_report';bindingId:string;version:string;sourceRef:string;expiresAt:string} }
}
/** Trusted module binding provenance; carries no credential or permission. */
export interface ModuleEvidence {
  moduleId: 'benchmark' | 'category' | 'supplier_report'; moduleBindingId: string
  version: string; sourceRef: string; expiresAt: string; transactionId: string
  moduleSchemaDigest: string; auditSchemaDigest: string
}
export interface OperationContext {
  decisionId: string; contractId: string; contractVersion: string; implementationVersion: string; applicationId: string
  applicationProfile: string; occurredAt: string; operationStartedAt: string
  deploymentId: string; configurationVersion: string; environment: Environment; operation: OperationId
  actorId: string; actorKind: 'HUMAN' | 'SERVICE'; actor: Readonly<Actor>; subjectUserId: string | null
  organisationId: string | null; mode: 'ORGANISATION' | 'ACCOUNT' | 'PLATFORM' | 'KNOWLEDGE_SERVICE' | 'BOOTSTRAP'; policyVersion: string; accessVersion: string
  accessSourceRef: string; accessBasisType: AccessBasis['type']; feature: string; effect: 'CREATE' | 'READ' | 'WRITE' | 'EXPORT' | 'REQUEST_COMPUTE' | 'REQUEST_EXTERNAL' | 'REQUEST_MODEL' | 'EXECUTE_BOUND_OPERATION'; resourceId: string; resource: Readonly<Resource>
  knowledgeEvidence?:Readonly<import('./knowledge-operations.mjs').KnowledgeOperationEvidence>
  knowledgeAdministration?:boolean
  assistantReservation?:Readonly<import('./assistant-usage.mjs').AssistantUsageAdmission>
  productEvidence: ReadonlyArray<Pick<ProductGrant, 'product' | 'version' | 'sourceRef' | 'source' | 'expiresAt'> & { feature: string }>; usagePolicy: 'NOT_APPLICABLE' | 'PRODUCT_POLICY' | 'PLATFORM_BUDGET' | 'ONBOARDING_POLICY'
  platformReservation?:Readonly<{effectId:string;replay:boolean;policyId:string;policyVersion:string}>
  sourceId?:string;sourceVersion?:string;qualityVersion?:string;classificationVersion?:string;payloadSchema?:string
  budgetPolicyId?:string;budgetPolicyVersion?:string;budgetUnit?:'SOURCE_TRANSACTION'
  requestReservation?: Readonly<{requestId:string;replay:boolean;policyId:string;policyVersion:string}>
  requestContinuation?: Readonly<import('./request-continuation.mjs').RequestContinuationEvidence>
  requestInspection?: Readonly<import('./request-inspection.mjs').RequestInspectionEvidence>
  requestWork?: Readonly<import('./request-work.mjs').RequestWorkEvidence>
  moduleEvidence?: Readonly<ModuleEvidence>
  recurringDelegation?: Readonly<import('./recurring-job.mjs').RecurringDelegation>
  delegation?: Readonly<DelegatedJob>
  dispatchAdmission?: import('./delegated-job.mjs').DispatchAdmission
  payload: Json; payloadDigest: string; correlationId: string
}
export interface AuditEvent {
  decisionId: string; occurredAt: string; operationStartedAt: string; applicationId: string; environment: Environment; operation: string | null
  actorId: string | null; actorKind: string | null; subjectUserId: string | null; organisationId: string | null
  phase: 'INTENT' | 'OUTCOME' | 'DECISION' | 'FAILURE'; decision: 'ALLOW' | 'DENY'; reasonCode: string
  moduleEvidence?: Readonly<ModuleEvidence>
  [key: string]: unknown
}
export interface OperationInput {
  contractId: string; contractVersion: string; operation: string; organisationId: string | null
  resourceId: string; payload: Json; request: unknown; idempotencyKey?: string
}
export interface BoundRequest {
  operation: OperationId; resourceId: string; organisationId: string | null; payload: Json; payloadDigest: string; idempotencyKey?: string
}
export interface OperationSession<Transaction> {
  assertKnowledgeBudget?(context:Readonly<OperationContext>):Promise<void>
  reserveAssistantUsage?(context:Readonly<OperationContext>):Promise<import('./assistant-usage.mjs').AssistantUsageAdmission>
  state: OperationState; transaction: Transaction; transactionalEffects: true; outputBoundaryVersion: string
  /** Trusted host only: fresh provider proof for the admission subject, before
   * final authorization. No authority, clock, expiry or delegation replacement. */
  revalidateExternalAccount?(): Promise<Readonly<import('./identity-provider.mjs').ExternalAccountObservation> | null>
  recordOutcome(event: AuditEvent): Promise<void>
  /** Required for bounded AM20/AM23; same private transaction, no external execution. */
  reserveUsage?(context: Readonly<OperationContext>): Promise<RequestReservation>
  completeRequest?(context: Readonly<OperationContext>, value: RequestReceipt): Promise<void>
  /** Private dispatch only; source delivery is a separate transaction/authority. */
  admitDispatch?(context: Readonly<OperationContext>): Promise<import('./delegated-job.mjs').DispatchAdmission>
  /** Native work/inspection bind their canonical INTENT in the same physical SQL transaction. */
  recordWorkIntent?(event:AuditEvent):Promise<void>
  bindWork?(context:Readonly<OperationContext>):Promise<void>
  verifyWork?(context:Readonly<OperationContext>):Promise<void>
  recordInspectionIntent?(event:AuditEvent):Promise<void>
  bindInspection?(context:Readonly<OperationContext>):Promise<void>
  verifyInspection?(context:Readonly<OperationContext>):Promise<void>
  reservePrivatePhase?(context:Readonly<OperationContext>):Promise<Readonly<import('./request-continuation.mjs').DelegatedPhaseReservation>>
  completePrivatePhase?(context:Readonly<OperationContext>,value:RequestReceipt):Promise<void>
  reserveIngestion?(context:Readonly<OperationContext>):Promise<{status:'NEW'|'REPLAY';effectId:string;policyId:string;policyVersion:string;receipt?:{effectId:string;status:'COMMITTED'}}>
  completeIngestion?(context:Readonly<OperationContext>,receipt:{effectId:string;status:'COMMITTED'}):Promise<void>
  moduleEvidence?: Readonly<ModuleEvidence>
  projectOutput(value: unknown, context: Readonly<OperationContext>): unknown | Promise<unknown>
  /** Export only: separately authorised/audited local SQL preparation in this transaction. No external effects. */
  prepareInputs?(context: Readonly<OperationContext>): void | Promise<void>
  /** Server-owned interpretation after output validation; never an HTTP-supplied decision. */
  describeOutcome?(value: unknown, context: Readonly<OperationContext>): OperationOutcome | Promise<OperationOutcome>
}
export interface OperationExecutor<Transaction = unknown> {
  contract: Readonly<{ id: string; version: string; implementation: string }>
  execute<T>(input: OperationInput, action: (context: Readonly<OperationContext>, transaction: Transaction) => T | Promise<T>): Promise<Readonly<{ decision: 'ALLOW'; decisionId: string; contractId: string; contractVersion: string; value: T }>>
}
export declare const BENCHMARK_OPENING_ROOT_CONTRACT:Readonly<{id:'profitia.operation-context';version:'1.0.0';implementation:'1.0.0-candidate.26'}>
export declare const OPERATION_CONTRACT: Readonly<{ id: 'profitia.operation-context'; version: '1.0.0'; implementation: '1.0.0-candidate.16' }>
export declare const IMPLEMENTED_OPERATIONS: readonly OperationId[]
export declare const RECURRING_ROOT_CONTRACT:Readonly<{id:'profitia.operation-context';version:'1.0.0';implementation:'1.0.0-candidate.22'}>
export declare const ASSISTANT_ROOT_CONTRACT:Readonly<{id:'profitia.operation-context';version:'1.0.0';implementation:'1.0.0-candidate.20'}>
export declare class OperationDenied extends Error { reasonCode: string; decisionId: string; constructor(reasonCode: string, decisionId?: string) }
export declare function isOperationDenied(error: unknown): error is OperationDenied
export declare function operationPayloadDigest(payload: Json): string
export declare function operationSourceDigest(): Promise<string>
export declare function normalizeModuleEvidence(value: unknown, options?: { now?: () => number; allowExpired?: boolean }): Readonly<ModuleEvidence>
export declare function createOperationExecutor<Transaction>(options: {
  benchmarkOpening?:import('./benchmark-opening.mjs').BenchmarkOpeningAdoption
  application: Application; now?: () => number; knowledgeSchemaDigest?:string; organisationLifecycleSchemaDigest?:string
  organisationBootstrapSchemaDigest?:string; recurringSchemaDigest?:string; locationAdmissionSchemaDigest?:string; reportAdmissionSchemaDigest?:string; requestQuotaSchemaDigest?:string; requestBenchmarkQuotaSchemaDigest?:string; assistantSchemaDigest?:string
  authenticate(request: unknown): Promise<Actor | null>
  /** Locks authoritative state and commits effects + OUTCOME atomically; rollback on throw. */
  withTransaction<T>(binding: { actor: Readonly<Actor>; request: Readonly<BoundRequest> }, action: (session: OperationSession<Transaction>) => Promise<T>): Promise<T>
  /** Independent durable append: ordinary INTENT before effect, DENY/FAILURE after rollback. Inspection requires its same-transaction intent port. */
  recordAudit(event: AuditEvent): Promise<void>
}): OperationExecutor<Transaction>

export declare const SUPPLIER_LOCATION_ROOT_CONTRACT:Readonly<{id:'profitia.operation-context';version:'1.0.0';implementation:'1.0.0-candidate.17'}>
export declare const REPORT_ADMISSION_ROOT_CONTRACT:Readonly<{id:'profitia.operation-context';version:'1.0.0';implementation:'1.0.0-candidate.18'}>

export declare const REQUEST_QUOTA_ROOT_CONTRACT:Readonly<{id:'profitia.operation-context';version:'1.0.0';implementation:'1.0.0-candidate.19'}>

export declare const KNOWLEDGE_ROOT_CONTRACT:Readonly<{id:"profitia.operation-context";version:"1.0.0";implementation:"1.0.0-candidate.23"}>
export interface OrganisationBootstrapPolicy {actorId:string;applicationId:string;commandId:string;environment:Environment;expiresAt:string;operation:'organisation.create';policyId:string;policyVersion:string;resourceId:'current-organisation-onboarding';schemaDigest:string;sourceRef:string;transactionId:string}
export declare const ORGANISATION_BOOTSTRAP_ROOT_CONTRACT:Readonly<{id:'profitia.operation-context';version:'1.0.0';implementation:'1.0.0-candidate.21'}>
export declare const ORGANISATION_BOOTSTRAP_OPERATIONS:readonly ['organisation.create']

export declare const ORGANISATION_LIFECYCLE_ROOT_CONTRACT:Readonly<{id:'profitia.operation-context';version:'1.0.0';implementation:'1.0.0-candidate.24'}>
export declare const ORGANISATION_LIFECYCLE_OPERATIONS:readonly OrganisationLifecycleOperation[]
export interface OrganisationLifecyclePolicy{actorId:string;applicationId:string;environment:Environment;expiresAt:string;operation:OrganisationLifecycleOperation;organisationId:string|null;payloadDigest:string;policyId:string;policyVersion:string;resourceId:string;schemaDigest:string;sourceRef:string;transactionId:string}
export declare const BENCHMARK_QUOTA_ROOT_CONTRACT:Readonly<{id:'profitia.operation-context';version:'1.0.0';implementation:'1.0.0-candidate.25'}>
