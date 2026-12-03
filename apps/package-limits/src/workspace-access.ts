import {createHash,createHmac} from 'node:crypto'
import fs from 'node:fs'
import type {Pool} from 'pg'
import {createPeerOperationVerifier,type PeerOperationConfiguration} from '@profitia/platform-contracts/peer-operation'
import type {WithIdentity} from './auth.js'
import {Fault} from './domain.js'
export const workspaceAccessDigest=createHash('sha256').update(fs.readFileSync(new URL('../migrations/005-workspace-access.sql',import.meta.url))).digest('hex')
export const workspaceIdentityDigest=createHash('sha256').update(fs.readFileSync(new URL('../migrations/006-workspace-identity-read.sql',import.meta.url))).digest('hex')
export const workspaceEntitlementsDigest=createHash('sha256').update(fs.readFileSync(new URL('../migrations/007-workspace-entitlements.sql',import.meta.url))).digest('hex')
const developmentPackagePath='/v1/organisation-development-package'
export const developmentPackageDigest=createHash('sha256').update(fs.readFileSync(new URL('../migrations/009-development-onboarding-package.sql',import.meta.url))).digest('hex')
export const onboardingCreationDigest=createHash('sha256').update(fs.readFileSync(new URL('../migrations/008-onboarding-identity-read.sql',import.meta.url))).digest('hex')
export type WorkspaceConfiguration=Readonly<{peer:PeerOperationConfiguration;commandKey:Uint8Array;entitlements?:true;endUserOrigin?:string;developmentPackages?:true}>
export interface WorkspaceAccessSurface{ready():Promise<void>;read(request:Request):Promise<unknown>;entitlements?(request:Request):Promise<unknown>;provision?(request:Request):Promise<unknown>}
export function readWorkspaceConfiguration(env:Readonly<Record<string,string|undefined>>,targetOrigin:string):WorkspaceConfiguration|undefined{
 const enabled=env.LIMITS_WORKSPACE_ACCESS_ENABLED,extended=env.LIMITS_WORKSPACE_ENTITLEMENTS_ENABLED
 const developmentPackages=env.LIMITS_DEVELOPMENT_ONBOARDING_PACKAGE_ENABLED
 if(developmentPackages!==undefined&&!['true','false'].includes(developmentPackages)
  ||developmentPackages==='true'&&(enabled!=='true'||extended!=='true'||env.LIMITS_DEVELOPMENT_ONBOARDING_PACKAGE_DIGEST!==developmentPackageDigest
  ||env.LIMITS_ONBOARDING_IDENTITY_DIGEST!==onboardingCreationDigest))throw Error('DEVELOPMENT_PACKAGE_CONFIGURATION_REQUIRED')
 if(extended!==undefined&&!['true','false'].includes(extended))throw Error('WORKSPACE_ENTITLEMENTS_CONFIGURATION_REQUIRED')
 if(enabled===undefined||enabled==='false'){
  if(extended==='true')throw Error('WORKSPACE_ENTITLEMENTS_CONFIGURATION_REQUIRED')
  return undefined
 }
 if(enabled!=='true'||env.TARGET_ENVIRONMENT!=='development'||env.LIMITS_WORKSPACE_SCHEMA_DIGEST!==workspaceAccessDigest
  ||env.LIMITS_WORKSPACE_IDENTITY_SCHEMA_DIGEST!==workspaceIdentityDigest
  ||!/^[a-f0-9]{64}$/.test(env.LIMITS_WORKSPACE_PEER_KEY??'')||!/^[a-f0-9]{64}$/.test(env.LIMITS_WORKSPACE_COMMAND_KEY??'')
  ||!/^https:\/\/[a-z0-9.-]+$/.test(env.LIMITS_WORKSPACE_SOURCE_ORIGIN??'')
  ||!/^[-a-z0-9]{2,64}$/.test(env.LIMITS_WORKSPACE_KEY_ID??''))throw Error('WORKSPACE_ACCESS_CONFIGURATION_REQUIRED')
 if(extended==='true'&&env.LIMITS_WORKSPACE_ENTITLEMENTS_SCHEMA_DIGEST!==workspaceEntitlementsDigest)throw Error('WORKSPACE_ENTITLEMENTS_CONFIGURATION_REQUIRED')
 const endUserOrigin=env.LIMITS_WORKSPACE_END_USER_ORIGIN
 if(endUserOrigin!==undefined){const u=new URL(endUserOrigin);if(extended!=='true'||u.origin!==endUserOrigin||u.protocol!=='https:'||u.username||u.password||endUserOrigin===targetOrigin||endUserOrigin===env.LIMITS_WORKSPACE_SOURCE_ORIGIN)throw Error('WORKSPACE_END_USER_ORIGIN_REQUIRED')}
 const routes:PeerOperationConfiguration['routes']=[{method:'GET',path:'/v1/organisation-access',maximumRequestBytes:0,requireIdempotencyKey:false},
  ...(extended==='true'?[{method:'GET' as const,path:'/v1/organisation-entitlements',maximumRequestBytes:0,requireIdempotencyKey:false}]:[]),
  ...(developmentPackages==='true'?[{method:'POST' as const,path:developmentPackagePath,maximumRequestBytes:256,requireIdempotencyKey:true}]:[])]
 const peer:PeerOperationConfiguration={environment:'development',callerApplicationId:'identity-runtime-development',receiverApplicationId:'package-limits-development',
  sourceOrigin:env.LIMITS_WORKSPACE_SOURCE_ORIGIN!,targetOrigin,keyId:env.LIMITS_WORKSPACE_KEY_ID!,key:Buffer.from(env.LIMITS_WORKSPACE_PEER_KEY!,'hex'),routes,internalOrigins:[]}
 createPeerOperationVerifier(peer)
 return Object.freeze({peer,commandKey:Buffer.from(env.LIMITS_WORKSPACE_COMMAND_KEY!,'hex'),...(extended==='true'?{entitlements:true as const}:{}),...(endUserOrigin?{endUserOrigin}:{}),...(developmentPackages==='true'?{developmentPackages:true as const}:{})})
}
export function workspaceSignature(key:Uint8Array,actor:string,organisation:string,application:string,until:number,tx:string,projectionRef:string){
 return createHmac('sha256',key).update(['workspace-access-v1','profitia_limits_runtime',actor,organisation,application,until,tx,projectionRef].join('\u001f')).digest('hex')
}
export function workspaceEntitlementsSignature(key:Uint8Array,actor:string,organisation:string,application:string,until:number,tx:string){
 return createHmac('sha256',key).update(['workspace-entitlements-v1','profitia_limits_runtime',actor,organisation,application,until,tx].join('\u001f')).digest('hex')
}
/** Fixed workspace operations, including development provisioning on its own signed route. */
export function createWorkspaceAccess(options:{configuration:WorkspaceConfiguration;limits:Pool;identity:Pool;withIdentity:WithIdentity;now?:()=>number}):WorkspaceAccessSurface{
 const verify=createPeerOperationVerifier(options.configuration.peer),now=options.now??Date.now,key=Buffer.from(options.configuration.commandKey)
 if(key.length!==32)throw Error('WORKSPACE_ACCESS_CONFIGURATION_REQUIRED')
 const ready=async()=>{
  const [l,i]=await Promise.all([options.limits.query('SELECT profitia_limits.workspace_access_descriptor() AS d'),options.identity.query('SELECT profitia_limits_identity_read.workspace_descriptor() AS d')])
  if(l.rows.length!==1||i.rows.length!==1||l.rows[0].d?.schemaDigest!==workspaceAccessDigest
   ||l.rows[0].d?.commandKeyFingerprint!==createHash('sha256').update(key).digest('hex')||i.rows[0].d?.schemaDigest!==workspaceIdentityDigest)
   throw Error('WORKSPACE_ACCESS_INSTALLATION_REQUIRED')
  if(options.configuration.entitlements){
   const e=(await options.limits.query('SELECT profitia_limits.workspace_entitlements_descriptor() AS d')).rows
   if(e.length!==1||e[0].d?.entitlementsSchemaDigest!==workspaceEntitlementsDigest)throw Error('WORKSPACE_ENTITLEMENTS_INSTALLATION_REQUIRED')
  }
  if(options.configuration.developmentPackages){
   const [owner,creator]=await Promise.all([
    options.limits.query('SELECT profitia_limits.development_onboarding_package_descriptor() AS digest'),
    options.identity.query('SELECT profitia_limits_identity_read.onboarding_creation_descriptor() AS digest')])
   if(owner.rows[0]?.digest!==developmentPackageDigest||creator.rows[0]?.digest!==onboardingCreationDigest)throw Error('DEVELOPMENT_PACKAGE_INSTALLATION_REQUIRED')
  }
 }
 const provision=async(request:Request)=>{
  if(!await verify(request)||request.method!=='POST'||new URL(request.url).pathname!==developmentPackagePath)throw new Fault(401,'PEER_AUTHENTICATION_REQUIRED')
  const input=await request.json().catch(()=>null)
  if(!input||Object.keys(input).join(',')!=='organisationId'||typeof input.organisationId!=='string')throw new Fault(400,'INVALID_ORGANISATION_INPUT')
  return options.withIdentity(request,async scope=>{
   const current=await scope.workspaceContext?.()
   if(!scope.onboardingCreation||!current||current.userId!==scope.actor.userId||current.applicationId!=='spendguru'||current.organisationId!==input.organisationId)
    throw new Fault(403,'DEVELOPMENT_PACKAGE_SCOPE_MISMATCH')
   const creation=await scope.onboardingCreation(current.organisationId)
   if(!creation)return {organisationId:current.organisationId,status:'NOT_ELIGIBLE'}
   const client=await options.limits.connect();let committed=false
   try{
    await client.query("BEGIN; SET LOCAL statement_timeout='4000ms'; SET LOCAL lock_timeout='2000ms'; SET LOCAL idle_in_transaction_session_timeout='5000ms'")
    const tx=(await client.query('SELECT pg_current_xact_id()::text AS tx')).rows[0].tx as string
    const until=Math.min(Date.parse(scope.actor.expiresAt),now()+4500)
    if(!Number.isFinite(until)||until<=now())throw new Fault(403,'DEVELOPMENT_PACKAGE_SCOPE_EXPIRED')
    const proof=createHmac('sha256',key).update(['workspace-development-package-v1','profitia_limits_runtime',current.userId,
      current.organisationId,creation.commandId,creation.createdAt,creation.organisationVersion,until,tx].join('\u001f')).digest('hex')
    const status=(await client.query('SELECT profitia_limits.ensure_development_onboarding_package($1::uuid,$2::uuid,$3::uuid,$4,$5::bigint,$6::bigint,$7,$8) AS status',
     [current.userId,current.organisationId,creation.commandId,creation.createdAt,creation.organisationVersion,until,tx,proof])).rows[0]?.status
    if(!['ENSURED','EXISTING','NOT_ELIGIBLE'].includes(status)||until<=now())throw new Fault(503,'DEVELOPMENT_PACKAGE_UNAVAILABLE')
    await client.query('COMMIT');committed=true;return {organisationId:current.organisationId,status}
   }finally{if(!committed)await client.query('ROLLBACK').catch(()=>{});client.release()}
  })
 }
 const scoped=async(request:Request,entitlements:boolean)=>{
  if(!await verify(request))throw new Fault(401,'PEER_AUTHENTICATION_REQUIRED')
  const path=new URL(request.url).pathname
  if(path!==(entitlements?'/v1/organisation-entitlements':'/v1/organisation-access'))throw new Fault(403,'WORKSPACE_PURPOSE_MISMATCH')
  return options.withIdentity(request,async scope=>{
   if(!scope.workspaceContext)throw new Fault(503,'WORKSPACE_IDENTITY_UNAVAILABLE')
   const current=await scope.workspaceContext()
   if(!current||current.userId!==scope.actor.userId||current.applicationId!=='spendguru')throw new Fault(503,'WORKSPACE_IDENTITY_UNAVAILABLE')
   const until=Math.min(Date.parse(scope.actor.expiresAt),now()+4500)
   if(!Number.isFinite(until)||until<=now())throw new Fault(503,'WORKSPACE_IDENTITY_UNAVAILABLE')
   const c=await options.limits.connect();let committed=false
   try{
    await c.query("BEGIN; SET LOCAL statement_timeout='4000ms'; SET LOCAL lock_timeout='2000ms'; SET LOCAL idle_in_transaction_session_timeout='5000ms'")
    const tx=(await c.query('SELECT pg_current_xact_id()::text AS tx')).rows[0].tx as string
    const result=entitlements
     ?(await c.query('SELECT profitia_limits.workspace_entitlements($1::uuid,$2::uuid,$3,$4::bigint,$5,$6) AS data',
       [scope.actor.userId,current.organisationId,'spendguru',until,tx,workspaceEntitlementsSignature(key,scope.actor.userId!,current.organisationId,'spendguru',until,tx)])).rows[0]?.data
     :(await c.query('SELECT profitia_limits.workspace_access($1::uuid,$2::uuid,$3,$4::bigint,$5,$6,$7) AS data',
       [scope.actor.userId,current.organisationId,'spendguru',until,tx,current.projectionRef,workspaceSignature(key,scope.actor.userId!,current.organisationId,'spendguru',until,tx,current.projectionRef)])).rows[0]?.data
    if(!result||result.userId!==scope.actor.userId||result.organisationId!==current.organisationId||result.applicationId!=='spendguru'
     ||!['ACTIVE','INACTIVE', 'READY','PENDING_PACKAGE'].filter(v=>entitlements?['ACTIVE','INACTIVE'].includes(v):['READY','PENDING_PACKAGE'].includes(v)).includes(result.status)
     ||!Number.isFinite(Date.parse(result.expiresAt))||Date.parse(result.expiresAt)>until||Date.parse(result.expiresAt)<=now())throw new Fault(503,'WORKSPACE_ACCESS_UNAVAILABLE')
    if(entitlements){
     if(Object.keys(result).sort().join(',')!=='applicationId,assignmentRef,assignmentUntil,capabilities,expiresAt,organisationId,status,userId'
      ||!Array.isArray(result.capabilities)||result.capabilities.length>32||new Set(result.capabilities).size!==result.capabilities.length
      ||result.capabilities.some((v:unknown)=>typeof v!=='string'||!['SEATS','BENCHMARK','FORECAST','REPORTS','OPENAI_ASSISTANCE','SUPPLIER_INTELLIGENCE','EXPORTS'].includes(v))
      ||(result.status==='INACTIVE'?(result.assignmentRef!==null||result.assignmentUntil!==null||result.capabilities.length!==0)
       :(!/^package-assignment:[a-f0-9-]{36}:[1-9][0-9]*$/.test(result.assignmentRef??'')||!result.capabilities.length
        ||(result.assignmentUntil!=='infinity'||!options.configuration.developmentPackages)&&(!Number.isFinite(Date.parse(result.assignmentUntil))||Date.parse(result.assignmentUntil)<=now()))))throw new Fault(503,'WORKSPACE_ENTITLEMENTS_UNAVAILABLE')
    }
    await c.query('COMMIT');committed=true;return result
   }finally{if(!committed)await c.query('ROLLBACK').catch(()=>{});c.release()}
  })
 }
 return Object.freeze({ready,read:(request:Request)=>scoped(request,false),
  ...(options.configuration.entitlements?{entitlements:(request:Request)=>scoped(request,true)}:{}),...(options.configuration.developmentPackages?{provision}:{})})
}
