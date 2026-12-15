import {createHttpHandler} from '../dist/src/http-handler.js'
import {createPeerOperationSigner} from '../../../packages/platform-contracts/src/peer-operation.mjs'
import {createOrganisationInvitationDelivery} from '../dist/src/organisation-invitation-delivery.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {randomBytes,randomUUID} from 'node:crypto'
import {configuration} from './fixtures.mjs'
import {createOrganisationStore,createOrganisationRecipientLookup,readOrganisationAcceptanceCohort} from '../dist/src/organisation-store.js'
import {createOrganisationHttpSurface} from '../dist/src/organisation-http.js'
import {accountTransactions} from '../dist/src/account-provisioning.js'
import {postgresFixture,clerkFixture} from '../../../packages/platform-contracts/test/fixtures/identity-profile-postgres.mjs'
import {createIdentityProvisioner} from '../../../packages/platform-contracts/src/identity-provisioning.mjs'
import {createOrganisationOnboardingDraftBackend,organisationOnboardingSchemaDigest} from '../../../packages/platform-contracts/src/organisation-profile.mjs'
import {organisationInvitationTokenHash} from '../../../packages/platform-contracts/src/organisation-invitations.mjs'
import {organisationBootstrapSchemaDigest} from '../../../packages/platform-contracts/src/organisation-bootstrap.mjs'
import {organisationLifecycleSchemaDigest,organisationAccessProjectionSchemaDigest,organisationInvitationManagementSchemaDigest,organisationMembershipRevocationSchemaDigest,organisationEmailKey,openOrganisationInvitation,createOrganisationLifecycleBackend} from '../../../packages/platform-contracts/src/organisation-lifecycle.mjs'
import {organisationInstallationSources,organisationRuntimeFunctionGrants} from '../scripts/install-organisation-lifecycle.mjs'
import {ORGANISATION_LIFECYCLE_OPERATIONS} from '../../../packages/platform-contracts/src/operation-context.mjs'
import {emailSchemaDigest} from '../dist/src/email-store.js'
import {languageSchemaDigest} from '../dist/src/communication-language.js'

test('recipient lookup refuses partial/unverified hits, ambiguity and truncated provider responses',async()=>{
 const user=(id,email,status='verified')=>({id,primaryEmailAddressId:'primary',emailAddresses:[{id:'primary',emailAddress:email,verification:{status}}]})
 for(const page of [{data:[user('a','xa@example.test')],totalCount:1},{data:[user('a','a@example.test','unverified')],totalCount:1}]){
  const find=createOrganisationRecipientLookup({users:{getUserList:async()=>page}});assert.equal((await find(['a@example.test'])).get('a@example.test'),null)
 }
 for(const page of [{data:[],totalCount:101},{data:[user('a','a@example.test'),user('b','a@example.test')],totalCount:2},{data:[],totalCount:1}]){
  const find=createOrganisationRecipientLookup({users:{getUserList:async()=>page}});await assert.rejects(find(['a@example.test']))
 }
 const find=createOrganisationRecipientLookup({users:{getUserList:async input=>{assert.deepEqual(input.emailAddress,['a@example.test']);return {data:[user('a','A@EXAMPLE.TEST')],totalCount:1}}}})
 assert.equal((await find(['a@example.test','A@EXAMPLE.TEST'])).get('a@example.test'),'a')
 assert.throws(()=>createOrganisationRecipientLookup({users:{}}))
})

test('native organisation store commits real scoped categories and idempotent invitations with provider fixtures',{timeout:60000},async t=>{
 const db=await postgresFixture();t.after(()=>db.close())
 for(const name of ['007-organisation-onboarding.sql','008-organisation-create.sql','009-organisation-lifecycle.sql','010-organisation-access-projection.sql'])await db.admin.query(fs.readFileSync(new URL('../../../packages/platform-contracts/migrations/profile/'+name,import.meta.url),'utf8'))
 await db.admin.query("INSERT INTO profitia_profile.organisation_onboarding_installation VALUES(true,'1.0.0',$1)",[organisationOnboardingSchemaDigest()])
 await db.admin.query("INSERT INTO profitia_profile.organisation_onboarding_policies VALUES('identity_b1_runtime',true)")
 await db.admin.query("INSERT INTO profitia_profile.organisation_bootstrap_installation VALUES(true,'1.0.0',$1)",[organisationBootstrapSchemaDigest()])
 const permissions=[{operation:'organisation.access.synchronise',feature:'organisation_admin'},{operation:'organisation.procurement.write',feature:'organisation_admin'},{operation:'organisation.activation.read',feature:'organisation_admin'},{operation:'organisation.invitation.create',feature:'organisation_admin'}]
 await db.admin.query("INSERT INTO profitia_profile.organisation_bootstrap_policies(login_role,enabled,policy_id,source_ref,expires_at,membership_expires_at,initial_permissions) VALUES('identity_b1_runtime',true,$1,'test-store-bootstrap',clock_timestamp()+interval '1 hour',clock_timestamp()+interval '1 day',$2::jsonb)",[randomUUID(),JSON.stringify(permissions)])
 await db.admin.query("INSERT INTO profitia_profile.organisation_lifecycle_installation VALUES(true,'1.0.0',$1)",[organisationLifecycleSchemaDigest()])
 await db.admin.query("INSERT INTO profitia_profile.organisation_lifecycle_policies(login_role,enabled,policy_id,source_ref,expires_at,membership_expires_at,operations,member_permissions,source_policy_ref) VALUES('identity_b1_runtime',true,$1,'test-store-lifecycle',clock_timestamp()+interval '1 hour',clock_timestamp()+interval '1 day',$2::jsonb,$3::jsonb,'test-source-policy')",[randomUUID(),JSON.stringify(ORGANISATION_LIFECYCLE_OPERATIONS),JSON.stringify(permissions.filter(p=>p.operation!=='organisation.invitation.create'))])
 await db.admin.query("INSERT INTO profitia_access.applications VALUES('spendguru','ACTIVE',NULL)")
 await db.admin.query("INSERT INTO profitia_profile.organisation_access_installation VALUES(true,$1)",[organisationAccessProjectionSchemaDigest()])
 await db.admin.query("INSERT INTO profitia_profile.organisation_access_policies VALUES('identity_b1_runtime',true,$1,1,'synthetic-native-projection',clock_timestamp()+interval '1 hour',$2::jsonb)",[randomUUID(),JSON.stringify([{capabilityId:'BENCHMARK',applicationId:'spendguru',product:'SPENDGURU',feature:'benchmark',operations:['benchmark.selection.read']}])])
 const functions=(await db.admin.query("SELECT p.oid::regprocedure::text AS signature FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='profitia_profile' AND(p.proname LIKE 'organisation_lifecycle_%' OR p.proname LIKE 'organisation_bootstrap_%' OR p.proname LIKE 'organisation_onboarding_%' OR p.proname='organisation_access_descriptor')")).rows
 for(const {signature}of functions)await db.admin.query('GRANT EXECUTE ON FUNCTION '+signature+' TO identity_b1_runtime')
 const ids=['owner','member','suspended','other','new'],actors={},userIds={}
 for(const id of ids){
  const a=clerkFixture('user_store_'+id),raw=a.client.users.getUser;a.email=id+'@example.test'
  a.client.users.getUser=async subject=>({...await raw(subject),primaryEmailAddressId:'primary',emailAddresses:[{id:'primary',emailAddress:a.email,verification:{status:'verified'}}]})
  const originalRequest=a.request.bind(a);a.request=method=>{const request=originalRequest(method);if(method==='POST')request.headers.set('content-type','application/json');return request}
  actors[id]=a;const receipt=await createIdentityProvisioner(db.options(a)).ensureAccount(a.request('POST'));userIds[id]=receipt.userId
 }
 const key=randomBytes(32),cfg=configuration({applicationId:db.binding.applicationId,targets:{sg2:{applicationId:'spendguru',origin:'https://sg2.example.test',routes:{dashboard:'/pl/dashboard'}}}})
 let acquisitions=0,packageReady=false
 const company={entityType:'COMPANY',country:'PL',nip:'1234563218',krs:'0000123456',regon:'123456789',legalName:'Synthetic native store S.A.',address:'ul. Testowa 1, Warszawa',postalCode:'00-001'}
 const companySource={ready:async()=>{},acquire:async(_request,{nip,context})=>{
  acquisitions++;assert.equal(context.mode,'BOOTSTRAP');assert.equal(context.organisationId,null);assert.equal(nip,company.nip)
  const timestamp=Date.now();return {company,sourceRef:'synthetic-registry',version:'snapshot-1',sourcePolicyRef:'test-source-policy',retrievedAt:new Date(timestamp).toISOString(),validUntil:new Date(timestamp+60000).toISOString()}
 }}
 const subjects=new Map(ids.map(id=>[actors[id].email,'user_store_'+id]))
 const common={configuration:cfg,binding:db.binding,schemaDigest:db.options(actors.owner).schemaDigest,lifecycleSchemaDigest:organisationLifecycleSchemaDigest(),
  proofKey:db.options(actors.owner).proofKey,encryptionKey:key,keyId:'test-key-1',transact:accountTransactions(db.pool),independentQuery:db.options(actors.owner).independentQuery,
  deploymentId:'test-store',configurationVersion:'test-store-1',companySource,workspaceAccess:{ready:async()=>{},resolve:async()=>({status:packageReady?'READY':'PENDING_PACKAGE'})},
  workspaceTargetId:'sg2',workspaceRouteKey:'dashboard',findRecipients:async emails=>new Map(emails.map(email=>[email,subjects.get(email)??null]))}
 const stores=Object.fromEntries(ids.map(id=>[id,createOrganisationStore({...common,client:actors[id].client})]))
 const owner=stores.owner,post=()=>actors.owner.request('POST'),get=()=>actors.owner.request('GET')
 const expiry=Date.now()+60000
 const settings={expiresAt:new Date(expiry).toISOString(),organisations:[{nip:company.nip,ownerId:userIds.owner,
  members:[{userId:userIds.new,clerkSubject:actors.new.subject}]}]}
 const scoped=(id,now=Date.now,verifiedCohortInvitations=false)=>createOrganisationStore({...common,client:actors[id].client,verifiedCohortInvitations,
  acceptanceCohort:readOrganisationAcceptanceCohort(JSON.stringify(settings),now)})
 const cohortOwner=scoped('owner')
 const denied=error=>error.status===403&&error.code==='ONBOARDING_ACCESS_DENIED'
 await owner.ready()
 const degraded=createOrganisationStore({...common,client:actors.owner.client,
  companySource:{...companySource,ready:async()=>{throw Error('synthetic registry unavailable')}},
  workspaceAccess:{...common.workspaceAccess,ready:async()=>{throw Error('synthetic package unavailable')}}})
 await degraded.ready() // Peer outages do not take down otherwise valid central account authentication.
 const draft=createOrganisationOnboardingDraftBackend(db.options(actors.owner))
 await draft.saveCurrentDraft(post(),{expectedVersion:'0',patch:{nip:company.nip}})
 await t.test('enrolment uses the verified actor and exact NIP before any provider lookup',async()=>{
  for(const raw of [undefined,'{bad JSON',JSON.stringify({...settings,organisations:[]})])
   assert.throws(()=>readOrganisationAcceptanceCohort(raw),/ORGANISATION_COHORT_CONFIGURATION_REQUIRED/)
  const command={nip:company.nip,draftVersion:'1'}
  await assert.rejects(scoped('other').lookupCompany(actors.other.request('POST'),command),denied)
  await assert.rejects(cohortOwner.lookupCompany(post(),{...command,nip:'5260250274'}),denied)
  await assert.rejects(scoped('owner',()=>expiry).lookupCompany(post(),command),denied)
  assert.equal(acquisitions,0)
 })
 await t.test('NIP lookup writes only a governed basic snapshot and restores the same company',async()=>{
  const found=await cohortOwner.lookupCompany(post(),{nip:company.nip,draftVersion:'1'});assert.equal(found.company.legalName,company.legalName);assert.equal(acquisitions,1)
  const again=await owner.lookupCompany(post(),{nip:company.nip,draftVersion:'1'});assert.deepEqual(again,found);assert.equal(acquisitions,1)
  const snapshot=await owner.snapshot(get());assert.equal(snapshot.organisation,null);assert.equal(snapshot.company.company.nip,company.nip)
  const sourceReceiver=createOrganisationLifecycleBackend({...db.options(actors.owner),application:{...db.options(actors.owner).application,features:['organisation_admin'],operations:['organisation.company.lookup']}})
  const envelope=await sourceReceiver.execute(post(),'organisation.company.lookup',{nip:company.nip,draftVersion:'1'},async unit=>
   (await unit.query('SELECT profitia_profile.organisation_lifecycle_company_envelope($1,$2::uuid) AS value',[company.nip,unit.context.decisionId])).rows[0].value)
  assert.deepEqual(Object.keys(envelope).sort(),['company','retrievedAt','sourcePolicyRef','sourceRef','validUntil','version'])
  assert.equal(envelope.company.nip,company.nip);assert.equal(envelope.sourcePolicyRef,'test-source-policy')
  await assert.rejects(db.pool.query('SELECT profitia_profile.organisation_lifecycle_company_envelope($1,gen_random_uuid())',[company.nip]))

 })
 const finalDraft=await draft.saveCurrentDraft(post(),{expectedVersion:'1',patch:{companySelection:{sourceRef:'synthetic-registry',version:'snapshot-1'},slug:'test-store-company',
  industry:{id:'construction'},categories:[{catalogueId:'construction.asphalt'}],teamRange:'1-5'}})
 const bootstrap=createOrganisationHttpSurface({...db.options(actors.owner),client:actors.owner.client,configuration:cfg,
  bootstrapSchemaDigest:organisationBootstrapSchemaDigest(),transact:accountTransactions(db.pool),deploymentId:'test-store',configurationVersion:'test-store-1',
  readVerifiedCompany:cohortOwner.readStoredCompany,conversation:cohortOwner})
 const created=await bootstrap.complete(post(),{commandId:randomUUID(),draftVersion:finalDraft.version});assert.equal(created.status,'CREATED')
 const oid=created.organisationId
 await t.test('an administrator cannot enqueue an invitation outside the cohort',async()=>{
  await assert.rejects(cohortOwner.sendInvitations(post(),{commandId:randomUUID(),emails:['other@example.test']}),denied)
  assert.equal((await db.admin.query('SELECT count(*) FROM profitia_profile.organisation_invitation_outbox')).rows[0].count,'0')
 })
 await t.test('organisation and personal profile persist while workspace waits for a real package',async()=>{
  const snapshot=await owner.snapshot(get());assert.equal(snapshot.organisation.organisationId,oid);assert.equal(snapshot.categoriesRequired,false);assert.equal(snapshot.procurementVersion,'1')
  assert.deepEqual(await owner.activation(get()),{status:'PENDING_PACKAGE'})
  packageReady=true;assert.deepEqual(await owner.activation(get()),{status:'READY',workspaceUrl:'https://sg2.example.test/pl/dashboard?organisation=test-store-company'});packageReady=false
 })
 await t.test('explicit enabled native projection binds the real Root, tenant and package snapshot before activation',async()=>{
  const ref='package-assignment:'+randomUUID()+':1';let active=true,reads=0,provisions=0
  const extendedOptions={...common,client:actors.owner.client,accessProjectionSchemaDigest:organisationAccessProjectionSchemaDigest(),
   workspaceAccess:{...common.workspaceAccess,ensureDevelopmentPackage:async(_request,input)=>{
    provisions++;assert.equal(input.userId,userIds.owner);assert.equal(input.organisationId,oid)
   },entitlements:async(_request,input)=>{
    await db.admin.query("BEGIN;SET LOCAL lock_timeout='200ms'");try{await db.admin.query('SELECT revision FROM profitia_access.installation WHERE singleton FOR UPDATE')}finally{await db.admin.query('ROLLBACK')}
    reads++;assert.equal(input.userId,userIds.owner);assert.equal(input.organisationId,oid);assert.equal(input.applicationId,'spendguru')
    return {userId:userIds.owner,organisationId:oid,applicationId:'spendguru',status:active?'ACTIVE':'INACTIVE',assignmentRef:active?ref:null,
     capabilities:active?['BENCHMARK']:[],expiresAt:new Date(Date.now()+4000).toISOString(),assignmentUntil:active?new Date(Date.now()+60000).toISOString():null}
   }}}
  const extended=createOrganisationStore(extendedOptions)
  await extended.ready();assert.equal((await extended.snapshot(get())).accessProjectionRequired,true)
  await extended.provisionNewOrganisation(post(),oid);assert.equal(provisions,1)
  await assert.rejects(extended.provisionNewOrganisation(post(),randomUUID()),denied);assert.equal(provisions,1)
  assert.equal((await extended.synchroniseAccess(post(),{})).status,'SYNCHRONISED');assert.equal(reads,1)
  const grant=(await db.admin.query("SELECT source_ref,expires_at FROM profitia_access.product_grants WHERE application_id='spendguru' AND organisation_id=$1",[oid])).rows[0]
  assert.equal(grant.source_ref,ref);assert(grant.expires_at.getTime()<=Date.now()+30000)
  await assert.rejects(extended.synchroniseAccess(post(),{organisationId:randomUUID()}));assert.equal(reads,1)
  const peerCfg={...cfg,origin:'https://identity.example.test'},peerStore=createOrganisationStore({...extendedOptions,configuration:peerCfg})
  const peer={environment:'development',callerApplicationId:'spendguru',receiverApplicationId:cfg.applicationId,sourceOrigin:cfg.targets.sg2.origin,targetOrigin:peerCfg.origin,keyId:'sg2-identity-test-v1',key:randomBytes(32),internalOrigins:[],routes:[{method:'GET',path:'/v1/account/organisation-onboarding/snapshot',maximumRequestBytes:0,requireIdempotencyKey:false},{method:'POST',path:'/v1/account/organisation-onboarding/access',maximumRequestBytes:2,requireIdempotencyKey:false}]}
  const surface=createOrganisationHttpSurface({...db.options(actors.owner),client:actors.owner.client,configuration:peerCfg,bootstrapSchemaDigest:organisationBootstrapSchemaDigest(),transact:accountTransactions(db.pool),deploymentId:'test-store',configurationVersion:'test-store-1',readVerifiedCompany:owner.readStoredCompany,conversation:peerStore,workspacePeer:peer})
  const handler=createHttpHandler({configuration:peerCfg},{},null,null,null,null,null,null,null,{},surface),sign=createPeerOperationSigner(peer)
  const request=(method,path)=>new Request(peerCfg.origin+'/v1/account/organisation-onboarding/'+path,{method,headers:{authorization:'Bearer synthetic-original-session',...(method==='POST'?{'content-type':'application/json'}:{})},...(method==='POST'?{body:'{}'}:{})})
  const previousOrigin=actors.owner.origin;actors.owner.origin=peer.sourceOrigin
  try{
   assert.equal((await handler(request('GET','snapshot'))).status,401)
   const result=await handler(await sign(request('GET','snapshot')));assert.equal(result.status,200);assert.equal((await result.json()).organisation.organisationId,oid)
   const signed=await sign(request('POST','access')),damaged=new Request(signed,{headers:{...Object.fromEntries(signed.headers),authorization:'Bearer forged-other-session'}})
   assert.equal((await handler(damaged)).status,403)
   const projected=await handler(await sign(request('POST','access')));assert.equal(projected.status,200);assert.equal((await projected.json()).organisationId,oid)
   const foreign=new Request(peerCfg.origin+'/v1/account/organisation-onboarding/invitations',{method:'POST',headers:{origin:cfg.origin,'content-type':'application/json',authorization:'Bearer synthetic-original-session','x-profitia-peer-operation':signed.headers.get('x-profitia-peer-operation')},body:'{}'})
   assert.equal((await handler(foreign)).status,403)
  }finally{actors.owner.origin=previousOrigin}
  active=false;assert.equal((await extended.synchroniseAccess(post(),{})).status,'PENDING_PACKAGE')
  assert.equal((await db.admin.query("SELECT status FROM profitia_access.product_grants WHERE application_id='spendguru' AND organisation_id=$1",[oid])).rows[0].status,'REVOKED')
 })
 await t.test('personal category CAS is scoped to its user and organisation',async()=>{
  assert.deepEqual(await owner.savePersonalCategories(post(),{expectedVersion:'1',categories:[{customName:'Synthetic steel'}]}),{version:'2'})
  await assert.rejects(owner.savePersonalCategories(post(),{expectedVersion:'1',categories:[{customName:'Stale'}]}),e=>e.status===409)
  assert.equal((await owner.snapshot(get())).draft.answers.categories[0].label,'Synthetic steel')
 })
 for(const id of ['member','suspended'])await db.admin.query("INSERT INTO profitia_access.memberships(organisation_id,user_id,status,source_ref,expires_at) VALUES($1,$2,$3,'test-existing-member',clock_timestamp()+interval '1 day')",[oid,userIds[id],id==='suspended'?'SUSPENDED':'ACTIVE'])
 let batch,proofs
 const commandId=randomUUID(),emails=['owner@example.test','member@example.test','suspended@example.test','other@example.test','new@example.test','new@example.test','bad']
 await t.test('same-org active, suspended, self, duplicates and invalid emails enqueue no extra deliveries',async()=>{
  batch=await owner.sendInvitations(post(),{commandId,emails})
  assert.deepEqual(batch.items.map(i=>i.status),['SELF','ALREADY_MEMBER','MEMBERSHIP_REQUIRES_REVIEW','ENQUEUED','ENQUEUED','DUPLICATE','INVALID_EMAIL'])
  assert.equal((await db.admin.query('SELECT count(*) FROM profitia_profile.organisation_invitation_outbox')).rows[0].count,'2')
  const rows=(await db.admin.query('SELECT invitation_id,encrypted_payload FROM profitia_profile.organisation_invitation_outbox')).rows
  proofs=Object.fromEntries(rows.map(r=>{const payload=openOrganisationInvitation(r.encrypted_payload,{key,keyId:'test-key-1',invitationId:r.invitation_id});return[payload.recipient,payload.email.token]}))
  assert.equal(Object.keys(proofs).length,2)
 })
 await t.test('command replay and already-pending invitation cannot duplicate delivery',async()=>{
  assert.deepEqual(await owner.sendInvitations(post(),{commandId,emails}),batch)
  const pending=await owner.sendInvitations(post(),{commandId:randomUUID(),emails:['new@example.test']});assert.equal(pending.items[0].status,'ALREADY_INVITED')
  await assert.rejects(owner.sendInvitations(post(),{commandId,emails:['other@example.test']}),e=>e.status===409)
  assert.equal((await db.admin.query('SELECT count(*) FROM profitia_profile.organisation_invitation_outbox')).rows[0].count,'2')
 })

 await t.test('real durable queue makes one provider attempt per invitation and never retries UNKNOWN',async()=>{
  let calls=0
  const worker=createOrganisationInvitationDelivery({...common,query:common.independentQuery,issuer:cfg.issuer,client:actors.owner.client,identityOrigin:cfg.origin,allowedIdentityOrigins:[cfg.origin],autoStart:false,
   prepare:async email=>{assert.equal(email.organisationName,company.legalName);assert.equal(email.inviterEmail,actors.owner.email);return {subject:'Synthetic invitation',html:'<p>Synthetic invitation</p>',text:'Synthetic invitation',
    template:{name:'identity-organisation-invitation-pl-neutral',version:'v-'+'a'.repeat(24),variables:{}}}},
   mailgun:{environment:'development',region:'eu',domain:'notify.example.test',apiKey:'synthetic_private_mailgun_key_12345',authorizedRecipients:[],from:'account@notify.example.test',senderName:'SpendGuru'},
   fetch:async(url,request)=>{calls++;assert.equal(url,'https://api.eu.mailgun.net/v3/notify.example.test/messages');assert.equal(request.body.get('o:tag'),'organisation-invitation-development');assert.equal(request.body.get('o:tracking'),'no');assert.equal(request.body.get('template'),null);assert.equal(request.body.get('html'),'<p>Synthetic invitation</p>');if(calls===1)throw Error('synthetic ambiguous provider response');return Response.json({id:'<synthetic-success@notify.example.test>'})}})
  try{
   await worker.ready();await Promise.all([worker.tick(),worker.tick()]);assert.equal(calls,1)
   await worker.tick();assert.equal(calls,2);await worker.tick();assert.equal(calls,2)
   const rows=(await db.admin.query('SELECT status,encrypted_payload FROM profitia_profile.organisation_invitation_outbox ORDER BY status')).rows
   assert.deepEqual(rows.map(r=>r.status),['ACCEPTED','UNKNOWN']);for(const row of rows)assert.deepEqual(row.encrypted_payload,{})
  }finally{await worker.stop()}
 })
 await t.test('corrupt encrypted delivery is cancelled permanently instead of poisoning the queue',async()=>{
  await owner.sendInvitations(post(),{commandId:randomUUID(),emails:['corrupt@example.test']})
  const row=(await db.admin.query("SELECT invitation_id,encrypted_payload FROM profitia_profile.organisation_invitation_outbox WHERE status='PENDING'")).rows[0]
  row.encrypted_payload.tag='0'.repeat(32)
  await db.admin.query('UPDATE profitia_profile.organisation_invitation_outbox SET encrypted_payload=$1::jsonb WHERE invitation_id=$2',[JSON.stringify(row.encrypted_payload),row.invitation_id])
  let called=0
  const worker=createOrganisationInvitationDelivery({...common,query:common.independentQuery,issuer:cfg.issuer,client:actors.owner.client,identityOrigin:cfg.origin,allowedIdentityOrigins:[cfg.origin],autoStart:false,
   prepare:async()=>{called++;throw Error('must never render corrupt payload')},
   mailgun:{environment:'development',region:'eu',domain:'notify.example.test',apiKey:'synthetic_private_mailgun_key_12345',authorizedRecipients:[],from:'account@notify.example.test',senderName:'SpendGuru'},
   fetch:async()=>{called++;throw Error('must never send corrupt payload')}})
  try{await worker.tick();await worker.tick();assert.equal(called,0)
   const persisted=(await db.admin.query('SELECT status,encrypted_payload FROM profitia_profile.organisation_invitation_outbox WHERE invitation_id=$1',[row.invitation_id])).rows[0]
   assert.equal(persisted.status,'CANCELLED');assert.deepEqual(persisted.encrypted_payload,{})
  }finally{await worker.stop()}
 })
 await t.test('GET and a different verified account cannot consume an invitation',async()=>{
  await assert.rejects(owner.acceptInvitation(get(),{commandId:randomUUID(),proof:proofs['new@example.test']}))
  assert.deepEqual(await owner.acceptInvitation(post(),{commandId:randomUUID(),proof:proofs['new@example.test']}),{status:'INVITATION_UNAVAILABLE'})
  assert.equal((await db.admin.query("SELECT count(*) FROM profitia_profile.organisation_invitations WHERE status='PENDING'")).rows[0].count,'2')
 })
 await t.test('a verified cohort account cannot accept a foreign invitation or change membership there',async()=>{
  const foreign=randomUUID(),foreignNip='5260250274'
  await db.admin.query("INSERT INTO profitia_access.organisations(organisation_id,status) VALUES($1,'ACTIVE')",[foreign])
  await db.admin.query("INSERT INTO profitia_profile.organisation_profiles (organisation_id,country,nip,slug,company,registry_ref,registry_version,industry,team_range,created_by) SELECT $1,country,$2,'test-foreign-cohort',company||jsonb_build_object('nip',$2::text),registry_ref,registry_version,industry,team_range,$4 FROM profitia_profile.organisation_profiles WHERE organisation_id=$3",[foreign,foreignNip,oid,userIds.suspended])
  await db.admin.query("INSERT INTO profitia_access.memberships(organisation_id,user_id,status,source_ref,expires_at) VALUES($1,$2,'ACTIVE','test-foreign-owner',clock_timestamp()+interval '1 day')",[foreign,userIds.suspended])
  await db.admin.query("INSERT INTO profitia_access.permission_grants(grant_id,application_id,organisation_id,user_id,effect,operation,feature) SELECT gen_random_uuid(),application_id,$1,$4,effect,operation,feature FROM profitia_access.permission_grants WHERE organisation_id=$2 AND user_id=$3 AND operation='organisation.invitation.create'",[foreign,oid,userIds.owner,userIds.suspended])
  const invitation=(await db.admin.query('SELECT invitation_id FROM profitia_profile.organisation_invitations WHERE token_hash=$1',[organisationInvitationTokenHash(proofs['new@example.test'])])).rows[0].invitation_id
  await db.admin.query('UPDATE profitia_profile.organisation_invitations SET organisation_id=$1,inviter_user_id=$3 WHERE invitation_id=$2',[foreign,invitation,userIds.suspended])
  try{
   await assert.rejects(scoped('new',Date.now,true).acceptInvitation(actors.new.request('POST'),{commandId:randomUUID(),proof:proofs['new@example.test']}),denied)
   assert.equal((await db.admin.query('SELECT count(*) FROM profitia_access.memberships WHERE organisation_id=$1 AND user_id=$2',[foreign,userIds.new])).rows[0].count,'0')
   assert.equal((await db.admin.query('SELECT count(*) FROM profitia_profile.organisation_user_context WHERE user_id=$1',[userIds.new])).rows[0].count,'0')
   assert.equal((await db.admin.query('SELECT status FROM profitia_profile.organisation_invitations WHERE invitation_id=$1',[invitation])).rows[0].status,'PENDING')
  }finally{await db.admin.query('UPDATE profitia_profile.organisation_invitations SET organisation_id=$1,inviter_user_id=$3 WHERE invitation_id=$2',[oid,invitation,userIds.owner])}
 })
 await t.test('verified acceptance creates one membership and requires only personal categories',async()=>{
  const productGrantsBefore=(await db.admin.query('SELECT * FROM profitia_access.product_grants ORDER BY application_id,organisation_id,product')).rows
  const a=actors.new,store=scoped('new'),input={commandId:randomUUID(),proof:proofs['new@example.test']}
  assert.deepEqual(await store.acceptInvitation(a.request('POST'),input),{status:'ACCEPTED'})
  assert.deepEqual(await store.acceptInvitation(a.request('POST'),input),{status:'ACCEPTED'})
  const snapshot=await store.snapshot(a.request('GET'));assert.equal(snapshot.organisation.organisationId,oid);assert.equal(snapshot.categoriesRequired,true);assert.equal(snapshot.procurementVersion,'0')
  assert.equal((await db.admin.query('SELECT count(*) FROM profitia_access.memberships WHERE organisation_id=$1 AND user_id=$2',[oid,userIds.new])).rows[0].count,'1')
  assert.deepEqual((await db.admin.query('SELECT * FROM profitia_access.product_grants ORDER BY application_id,organisation_id,product')).rows,productGrantsBefore)
  const results=await Promise.allSettled([store.savePersonalCategories(a.request('POST'),{expectedVersion:'0',categories:[{customName:'Personal A'}]}),store.savePersonalCategories(a.request('POST'),{expectedVersion:'0',categories:[{customName:'Personal B'}]})])
  assert.equal(results.filter(r=>r.status==='fulfilled').length,1);assert.equal(results.filter(r=>r.status==='rejected'&&r.reason.status===409).length,1)
  assert.equal((await owner.snapshot(get())).draft.answers.categories[0].label,'Synthetic steel')
 })
 await t.test('an account already in a different organisation keeps that membership when accepting a new invitation',async()=>{
  const elsewhere=randomUUID()
  await db.admin.query("INSERT INTO profitia_access.organisations(organisation_id,status) VALUES($1,'ACTIVE')",[elsewhere])
  await db.admin.query("INSERT INTO profitia_access.memberships(organisation_id,user_id,status,source_ref,expires_at) VALUES($1,$2,'ACTIVE','test-other-membership',clock_timestamp()+interval '1 day')",[elsewhere,userIds.other])
  const result=await stores.other.acceptInvitation(actors.other.request('POST'),{commandId:randomUUID(),proof:proofs['other@example.test']})
  assert.equal(result.status,'ACCEPTED')
  const memberships=(await db.admin.query('SELECT organisation_id,status FROM profitia_access.memberships WHERE user_id=$1 ORDER BY organisation_id',[userIds.other])).rows
  assert.equal(memberships.length,2);assert(memberships.every(m=>m.status==='ACTIVE'));assert(memberships.some(m=>m.organisation_id===elsewhere))
  assert.equal((await stores.other.snapshot(actors.other.request('GET'))).organisation.organisationId,oid)
 })
 await t.test('only the authorized founder can revoke a membership created by an accepted invitation',async()=>{
  const digest=organisationMembershipRevocationSchemaDigest()
  await db.admin.query(fs.readFileSync(new URL('../../../packages/platform-contracts/migrations/profile/018-organisation-membership-revocation.sql',import.meta.url),'utf8'))
  await db.admin.query('INSERT INTO profitia_profile.organisation_membership_revocation_installation VALUES(true,$1)',[digest])
  await db.admin.query("UPDATE profitia_profile.organisation_lifecycle_policies SET operations=operations||jsonb_build_array('organisation.membership.revoke'::text) WHERE login_role='identity_b1_runtime'")
  await db.admin.query('GRANT EXECUTE ON FUNCTION profitia_profile.organisation_membership_revocation_descriptor(),profitia_profile.organisation_lifecycle_revoke_membership(text,bigint,text,uuid) TO identity_b1_runtime')
  for(const id of ['owner','new'])await db.admin.query(
   "INSERT INTO profitia_access.permission_grants(grant_id,application_id,organisation_id,user_id,effect,operation,feature) VALUES($1,$2,$3,$4,'ALLOW','organisation.membership.revoke','organisation_admin')",
   [randomUUID(),cfg.applicationId,oid,userIds[id]])
  const makeStore=id=>createOrganisationStore({...common,client:actors[id].client,membershipRevocationSchemaDigest:digest})
  const founder=makeStore('owner')
  await founder.ready()
  await db.admin.query(
   'INSERT INTO profitia_profile.organisation_user_context(user_id,organisation_id) VALUES($1,$2) ON CONFLICT(user_id) DO UPDATE SET organisation_id=excluded.organisation_id',
   [userIds.owner,oid])
  assert.equal((await founder.snapshot(get())).organisation?.organisationId,oid)
  const revoke=(id,conversation,input)=>{
   const handler=createHttpHandler({configuration:cfg},{},null,null,null,null,null,null,null,{},{conversation})
   return handler(new Request(cfg.origin+'/v1/account/organisation-onboarding/membership-revocation',{
    method:'POST',headers:actors[id].request('POST').headers,body:JSON.stringify(input),
   }))
  }
  const email='membership-revocation-target@example.test'
  const batch=await founder.sendInvitations(post(),{commandId:randomUUID(),emails:[email]})
  assert.equal(batch.items[0].status,'ENQUEUED')
  const delivery=(await db.admin.query(
   "SELECT invitation_id,encrypted_payload FROM profitia_profile.organisation_invitation_outbox JOIN profitia_profile.organisation_invitations USING(invitation_id) WHERE organisation_id=$1 AND recipient_key=$2 AND organisation_invitation_outbox.status='PENDING'",
   [oid,organisationEmailKey(email,common.proofKey)])).rows[0]
  const accepted=delivery.invitation_id
  const proof=openOrganisationInvitation(delivery.encrypted_payload,{key,keyId:'test-key-1',invitationId:accepted}).email.token
  const recipient=clerkFixture('user_revocationTarget'),readRecipient=recipient.client.users.getUser
  recipient.client.users.getUser=async subject=>({...await readRecipient(subject),primaryEmailAddressId:'primary',
   emailAddresses:[{id:'primary',emailAddress:email,verification:{status:'verified'}}]})
  const recipientRequest=method=>{
   const request=recipient.request(method)
   if(method==='POST')request.headers.set('content-type','application/json')
   return request
  }
  const {userId:recipientId}=await createIdentityProvisioner(db.options(recipient)).ensureAccount(recipientRequest('POST'))
  const recipientStore=createOrganisationStore({...common,client:recipient.client})
  const secondOrganisation=randomUUID()
  await db.admin.query("INSERT INTO profitia_access.organisations(organisation_id,status) VALUES($1,'ACTIVE')",[secondOrganisation])
  await db.admin.query("INSERT INTO profitia_access.memberships(organisation_id,user_id,status,source_ref,expires_at) VALUES($1,$2,'ACTIVE','test-revocation-other',clock_timestamp()+interval '1 day')",[secondOrganisation,recipientId])
  assert.deepEqual(await recipientStore.acceptInvitation(recipientRequest('POST'),{commandId:randomUUID(),proof}),{status:'ACCEPTED'})
  const command={commandId:randomUUID(),invitationId:accepted}
  assert.equal((await revoke('owner',owner,command)).status,503)
  assert.equal((await revoke('new',makeStore('new'),command)).status,403)
  const foreignOrganisation=(await db.admin.query("SELECT organisation_id FROM profitia_profile.organisation_profiles WHERE slug='test-foreign-cohort'")).rows[0].organisation_id
  const foreignInvitation=randomUUID()
  await db.admin.query(
   "INSERT INTO profitia_profile.organisation_invitations(invitation_id,organisation_id,inviter_user_id,recipient_key,token_hash,status,created_at,expires_at,accepted_by,accepted_at) SELECT $1,$2,$3,$4,$5,'ACCEPTED',t,t+interval '7 days',$6,t FROM (SELECT clock_timestamp() AS t) instant",
   [foreignInvitation,foreignOrganisation,userIds.suspended,randomBytes(32).toString('hex'),randomBytes(32).toString('hex'),recipientId])
  assert.deepEqual(await (await revoke('owner',founder,{commandId:randomUUID(),invitationId:foreignInvitation})).json(),{status:'MEMBERSHIP_UNAVAILABLE'})
  const membership=()=>db.admin.query('SELECT organisation_id,status FROM profitia_access.memberships WHERE user_id=$1 ORDER BY organisation_id',[recipientId]).then(r=>r.rows)
  const before=await membership()
  assert.equal(before.length,2)
  assert(before.every(row=>row.status==='ACTIVE'))
  const beforeGrants=(await db.admin.query('SELECT * FROM profitia_access.product_grants ORDER BY application_id,organisation_id,product')).rows
  const response=await revoke('owner',founder,command)
  assert.equal(response.status,200)
  assert.deepEqual(await response.json(),{status:'MEMBERSHIP_REVOKED'})
  assert.deepEqual(await (await revoke('owner',founder,command)).json(),{status:'MEMBERSHIP_REVOKED'})
  assert.deepEqual(await (await revoke('owner',founder,{...command,invitationId:foreignInvitation})).json(),{status:'COMMAND_CONFLICT'})
  assert.deepEqual(await membership(),before.map(row=>row.organisation_id===oid?{...row,status:'SUSPENDED'}:row))
  assert.deepEqual((await db.admin.query('SELECT * FROM profitia_access.product_grants ORDER BY application_id,organisation_id,product')).rows,beforeGrants)
  assert.deepEqual(await recipientStore.acceptInvitation(recipientRequest('POST'),{commandId:randomUUID(),proof}),{status:'MEMBERSHIP_REQUIRES_REVIEW'})
  assert.notEqual((await recipientStore.snapshot(recipientRequest('GET'))).organisation?.organisationId,oid)
  await assert.rejects(recipientStore.activation(recipientRequest('GET')),denied)
 })
 await t.test('the enrolled founder can invite an unregistered address and only its subsequently verified account can join',async()=>{
  const email='join-after-otp@example.test'
  assert.equal(subjects.has(email),false)
  const activeCohort=()=>Date.now()
  const founder=scoped('owner',activeCohort,true),command={commandId:randomUUID(),emails:[email]}
  assert.equal((await founder.sendInvitations(post(),command)).items[0].status,'ENQUEUED')
  assert.deepEqual(await founder.sendInvitations(post(),command),{items:[{index:0,status:'ENQUEUED'}]})
  const pending=(await db.admin.query("SELECT o.* FROM profitia_profile.organisation_invitation_outbox o JOIN profitia_profile.organisation_invitations i USING(invitation_id) WHERE o.status='PENDING' ORDER BY i.created_at DESC LIMIT 1")).rows[0]
  const delivery=openOrganisationInvitation(pending.encrypted_payload,{key,keyId:'test-key-1',invitationId:pending.invitation_id})
  assert.equal(delivery.recipient,email)
  const proof=delivery.email.token
  assert.deepEqual(await scoped('suspended',activeCohort,true).acceptInvitation(actors.suspended.request('POST'),{commandId:randomUUID(),proof}),{status:'INVITATION_UNAVAILABLE'})
  const account=clerkFixture('user_store_late_invitation'),getUser=account.client.users.getUser
  account.client.users.getUser=async subject=>({...await getUser(subject),primaryEmailAddressId:'primary',emailAddresses:[{id:'primary',emailAddress:email,verification:{status:'verified'}}]})
  const request=method=>{const r=account.request(method);if(method==='POST')r.headers.set('content-type','application/json');return r}
  const registered=await createIdentityProvisioner(db.options(account)).ensureAccount(request('POST'))
  const attendee=createOrganisationStore({...common,client:account.client,verifiedCohortInvitations:true,acceptanceCohort:readOrganisationAcceptanceCohort(JSON.stringify(settings))})
  await assert.rejects(attendee.snapshot(request('GET')),denied)
  const accept={commandId:randomUUID(),proof}
  assert.deepEqual(await attendee.acceptInvitation(request('POST'),accept),{status:'ACCEPTED'})
  assert.deepEqual(await attendee.acceptInvitation(request('POST'),accept),{status:'ACCEPTED'})
  assert.equal((await attendee.snapshot(request('GET'))).organisation.organisationId,oid)
  assert.equal((await db.admin.query('SELECT count(*) FROM profitia_access.memberships WHERE user_id=$1',[registered.userId])).rows[0].count,'1')
  await assert.rejects(attendee.sendInvitations(request('POST'),{commandId:randomUUID(),emails:['new-peer@example.test']}),denied)
 })
 await t.test('explicit management rotates only the original inviter’s current token and refuses an uncertain delivery',async()=>{
  await db.admin.query(organisationInstallationSources['014-organisation-invitation-management.sql'].sql)
  const digest=organisationInvitationManagementSchemaDigest()
  await db.admin.query('INSERT INTO profitia_profile.organisation_invitation_management_installation VALUES(true,$1)',[digest])
  await db.admin.query(organisationRuntimeFunctionGrants('identity_b1_runtime','INVITATION_MANAGEMENT'))
  const managed=createOrganisationStore({...common,client:actors.owner.client,invitationManagementSchemaDigest:digest})
  await managed.ready()
  const email='managed@example.test',create={commandId:randomUUID(),emails:[email]}
  const first=await managed.sendInvitations(post(),create)
  const expectedInvitationId=first.items[0].invitationId
  assert(expectedInvitationId);assert.deepEqual(await managed.sendInvitations(post(),create),first)
  const resumed=await managed.sendInvitations(post(),{commandId:randomUUID(),emails:[email]})
  assert.deepEqual(resumed.items,[{index:0,status:'ALREADY_INVITED',invitationId:expectedInvitationId}])
  const oldPayload=(await db.admin.query('SELECT encrypted_payload FROM profitia_profile.organisation_invitation_outbox WHERE invitation_id=$1',[expectedInvitationId])).rows[0].encrypted_payload
  const previous=openOrganisationInvitation(oldPayload,{key,keyId:'test-key-1',invitationId:expectedInvitationId})
  const secondInviter=createOrganisationStore({...common,client:actors.new.client,invitationManagementSchemaDigest:digest})
  await db.admin.query(
   "INSERT INTO profitia_access.permission_grants(grant_id,application_id,organisation_id,user_id,effect,operation,feature) VALUES($1,$2,$3,$4,'ALLOW','organisation.invitation.create','organisation_admin')",
   [randomUUID(),cfg.applicationId,oid,userIds.new])
  const otherRequest=()=>actors.new.request('POST')
  assert.deepEqual((await secondInviter.sendInvitations(otherRequest(),{commandId:randomUUID(),emails:[email]})).items,
   [{index:0,status:'ALREADY_INVITED'}])
  assert.equal((await secondInviter.sendInvitations(otherRequest(),{commandId:randomUUID(),action:'REVOKE',email,expectedInvitationId})).items[0].status,
   'INVITATION_UNAVAILABLE')

  const resend={commandId:randomUUID(),action:'RESEND',email,expectedInvitationId}
  await assert.rejects(owner.sendInvitations(post(),resend),e=>e.status===503)
  const results=await Promise.all([
   managed.sendInvitations(post(),resend),
   managed.sendInvitations(post(),{...resend,commandId:randomUUID()})
  ])
  assert.deepEqual(results.map(r=>r.items[0].status).sort(),['ENQUEUED','INVITATION_UNAVAILABLE'])
  const rotated=results.find(r=>r.items[0].status==='ENQUEUED').items[0].invitationId
  assert(rotated);assert.notEqual(rotated,expectedInvitationId)
  const invalidated=(await db.admin.query('SELECT i.status,o.encrypted_payload FROM profitia_profile.organisation_invitations i JOIN profitia_profile.organisation_invitation_outbox o USING(invitation_id) WHERE i.invitation_id=$1',[expectedInvitationId])).rows[0]
  assert.deepEqual(invalidated,{status:'CANCELLED',encrypted_payload:{}})
  actors.member.email=email
  assert.deepEqual(await stores.member.acceptInvitation(actors.member.request('POST'),{commandId:randomUUID(),proof:previous.email.token}),{status:'INVITATION_UNAVAILABLE'})

  await db.admin.query("UPDATE profitia_profile.organisation_invitation_outbox SET status='UNKNOWN',encrypted_payload='{}'::jsonb WHERE invitation_id=$1",[rotated])
  const again={commandId:randomUUID(),action:'RESEND',email,expectedInvitationId:rotated}
  assert.equal((await managed.sendInvitations(post(),again)).items[0].status,'DELIVERY_UNCERTAIN')
  const revoke={...again,commandId:randomUUID(),action:'REVOKE'}
  const cancelled=await managed.sendInvitations(post(),revoke)
  assert.equal(cancelled.items[0].status,'REVOKED')
  assert.deepEqual(await managed.sendInvitations(post(),revoke),cancelled)
  assert.equal((await db.admin.query('SELECT status FROM profitia_profile.organisation_invitation_outbox WHERE invitation_id=$1',[rotated])).rows[0].status,'UNKNOWN')
  await assert.rejects(db.pool.query("SELECT profitia_profile.organisation_lifecycle_manage_invitation('{}',0,'',gen_random_uuid())"))
 })
 await t.test('inviter revocation prevents acceptance without granting or restoring a membership',async()=>{
  await owner.sendInvitations(post(),{commandId:randomUUID(),emails:['revoked-recipient@example.test']})
  const r=(await db.admin.query("SELECT invitation_id,encrypted_payload FROM profitia_profile.organisation_invitation_outbox WHERE status='PENDING'")).rows[0]
  const revoked=openOrganisationInvitation(r.encrypted_payload,{key,keyId:'test-key-1',invitationId:r.invitation_id})
  actors.member.email='revoked-recipient@example.test'
  await db.admin.query("UPDATE profitia_access.memberships SET status='SUSPENDED' WHERE organisation_id=$1 AND user_id=$2",[oid,userIds.owner])
  const result=await stores.member.acceptInvitation(actors.member.request('POST'),{commandId:randomUUID(),proof:revoked.email.token});assert.equal(result.status,'INVITATION_UNAVAILABLE')
  assert.equal((await db.admin.query('SELECT count(*) FROM profitia_access.memberships WHERE organisation_id=$1 AND user_id=$2',[oid,userIds.member])).rows[0].count,'1')
  assert.equal((await db.admin.query('SELECT status FROM profitia_profile.organisation_invitations WHERE invitation_id=$1',[r.invitation_id])).rows[0].status,'PENDING')
 })
 await t.test('a finished unassigned registration can found one company without a cohort entry',async()=>{
  const migration=name=>fs.readFileSync(new URL('../../../packages/platform-contracts/migrations/profile/'+name+'.sql',import.meta.url),'utf8')
  await db.admin.query('BEGIN')
  await db.admin.query(migration('003-email-delivery'))
  await db.admin.query('INSERT INTO profitia_profile.email_installation VALUES(true,$1)',[emailSchemaDigest()])
  await db.admin.query(migration('004-communication-language'))
  await db.admin.query('INSERT INTO profitia_profile.language_installation VALUES(true,$1)',[languageSchemaDigest()])
  await db.admin.query(migration('005-registration'))
  await db.admin.query(migration('016-development-organisation-self-service'))
  const applicant=clerkFixture('user_selfservice123'),lookupUser=applicant.client.users.getUser
  await db.admin.query(`INSERT INTO profitia_profile.email_policies(login_role,issuer,instance_id,service_id,enabled,proof_key)
    VALUES('identity_b1_runtime',$1,'ins_selfservice123','identity-email-self-service',true,$2)`,[applicant.issuer,randomBytes(32)])
  await db.admin.query('COMMIT')
  applicant.client.users.getUser=async subject=>({...await lookupUser(subject),primaryEmailAddressId:'primary',
   emailAddresses:[{id:'primary',emailAddress:'founder@example.test',verification:{status:'verified'}}]})
  const request=method=>{
   const r=applicant.request(method)
   if(method==='POST')r.headers.set('content-type','application/json')
   return r
  }
  const {userId}=await createIdentityProvisioner(db.options(applicant)).ensureAccount(request('POST'))
  const ownCompany={...company,nip:'1234563224',krs:'0000123457',legalName:'Synthetic self-service company S.A.'}
  const now=new Date().toISOString()
  let lookups=0
  const selfServiceOptions={...common,verifiedCohortInvitations:true,
   acceptanceCohort:readOrganisationAcceptanceCohort(JSON.stringify({...settings,expiresAt:new Date(Date.now()+60000).toISOString()})),
   selfServiceFrom:now,accessProjectionSchemaDigest:organisationAccessProjectionSchemaDigest(),
   workspaceAccess:{...common.workspaceAccess,ensureDevelopmentPackage:async()=>{},entitlements:async()=>{throw Error('not called')}},
   companySource:{...companySource,acquire:async(_req,{nip})=>{
    lookups++;assert.equal(nip,ownCompany.nip)
    return {company:ownCompany,sourceRef:'fixture-native-source',version:'self-service-snapshot',sourcePolicyRef:'test-source-policy',
     retrievedAt:now,validUntil:new Date(Date.now()+60000).toISOString()}
   }}}
  const store=createOrganisationStore({...selfServiceOptions,client:applicant.client})
  await store.ready()
  assert.equal((await db.pool.query("SELECT profitia_profile.organisation_self_service_allowed($1::uuid,$2) AS allowed",[oid,now])).rows[0].allowed,false)
  await assert.rejects(store.snapshot(request('GET')),denied)
  assert.equal(lookups,0)
  await db.admin.query(`INSERT INTO profitia_profile.registrations(id,instance_id,email_key,provider_subject,registration_status,user_id)
    VALUES(gen_random_uuid(),'ins_selfservice123',$1,$2,'Finished',$3)`,[randomBytes(32).toString('hex'),applicant.subject,userId])
  const first=await store.snapshot(request('GET'))
  assert.equal(first.organisation,null)
  assert.equal(first.company,null)
  const draft=createOrganisationOnboardingDraftBackend(db.options(applicant))
  const withNip=await draft.saveCurrentDraft(request('POST'),{expectedVersion:first.draft.version,patch:{nip:ownCompany.nip}})
  const lookup=await store.lookupCompany(request('POST'),{nip:ownCompany.nip,draftVersion:withNip.version})
  assert.equal(lookup.company.nip,ownCompany.nip)
  assert.equal(lookups,1)
  const complete=await draft.saveCurrentDraft(request('POST'),{expectedVersion:withNip.version,patch:{
   companySelection:lookup.selection,slug:'self-service-company',industry:{id:'construction'},
   categories:[{catalogueId:'construction.asphalt'}],teamRange:'1-5'}})
  const surface=createOrganisationHttpSurface({...db.options(applicant),client:applicant.client,configuration:cfg,
   bootstrapSchemaDigest:organisationBootstrapSchemaDigest(),transact:accountTransactions(db.pool),deploymentId:'test-store',
   configurationVersion:'test-store-1',readVerifiedCompany:store.readStoredCompany,conversation:store})
  const command={commandId:randomUUID(),draftVersion:complete.version}
  const outcome=await surface.complete(request('POST'),command)
  assert.equal(outcome.status,'CREATED')
  assert.deepEqual(await surface.complete(request('POST'),command),outcome)
  assert.equal((await store.snapshot(request('GET'))).organisation.organisationId,outcome.organisationId)
  await assert.rejects(surface.complete(request('POST'),{...command,commandId:randomUUID()}),denied)
  const invitation=await store.sendInvitations(request('POST'),{commandId:randomUUID(),emails:['new-self-service@example.test']})
  assert.equal(invitation.items[0].status,'ENQUEUED')
  const delivery=(await db.admin.query(
   'SELECT invitation_id,encrypted_payload FROM profitia_profile.organisation_invitation_outbox JOIN profitia_profile.organisation_invitations USING(invitation_id) WHERE organisation_id=$1',
   [outcome.organisationId])).rows[0]
  const proof=openOrganisationInvitation(delivery.encrypted_payload,{key,keyId:'test-key-1',invitationId:delivery.invitation_id}).email.token
  const recipient=clerkFixture('user_selfserviceRecipient'),getRecipient=recipient.client.users.getUser
  let recipientAddress='different@example.test'
  recipient.client.users.getUser=async subject=>({...await getRecipient(subject),primaryEmailAddressId:'primary',
   emailAddresses:[{id:'primary',emailAddress:recipientAddress,verification:{status:'verified'}}]})
  const recipientRequest=method=>{
   const r=recipient.request(method)
   if(method==='POST')r.headers.set('content-type','application/json')
   return r
  }
  await createIdentityProvisioner(db.options(recipient)).ensureAccount(recipientRequest('POST'))
  const recipientStore=createOrganisationStore({...selfServiceOptions,client:recipient.client})
  const join=()=>recipientStore.acceptInvitation(recipientRequest('POST'),{commandId:randomUUID(),proof})
  assert.deepEqual(await join(),{status:'INVITATION_UNAVAILABLE'})
  recipientAddress='new-self-service@example.test'
  assert.equal((await join()).status,'ACCEPTED')
  assert.equal((await recipientStore.snapshot(recipientRequest('GET'))).organisation.organisationId,outcome.organisationId)
  assert.equal(lookups,1)
 })


})

import {createOrganisationServiceConnections} from '../dist/src/organisation-store.js'
import {createPeerOperationVerifier} from '../../../packages/platform-contracts/src/peer-operation.mjs'
test('native registry and package peers bind original bearer, exact path, intent, result scope and no retry',async()=>{
 const sourceOrigin='https://identity.example.test',key=randomBytes(32),uid=randomUUID(),oid=randomUUID()
 const make=(receiverApplicationId,targetOrigin,method,path,maximumRequestBytes,requireIdempotencyKey)=>({environment:'development',callerApplicationId:'identity-runtime-development',receiverApplicationId,sourceOrigin,targetOrigin,keyId:'registration-peers-v1',key,
  routes:[{method,path,maximumRequestBytes,requireIdempotencyKey}],internalOrigins:[]})
 const registryPeer=make('srm-onboarding-development','https://registry.example.test','POST','/api/organisation-onboarding/company',1024,true)
 const workspacePeer=make('package-limits-development','https://limits.example.test','GET','/v1/organisation-access',0,false)
 const company={entityType:'COMPANY',country:'PL',nip:'1234563218',krs:'0000123456',regon:'123456789',legalName:'Synthetic peer company S.A.',address:'ul. Testowa 1, Warszawa',postalCode:'00-001'}
 let calls=0,wrongScope=false,fail=false,intents=[]
 const registryVerify=createPeerOperationVerifier(registryPeer),workspaceVerify=createPeerOperationVerifier(workspacePeer)
 const connections=createOrganisationServiceConnections({registryPeer,workspacePeer,sourcePolicyRef:'test-source-policy',intentKey:randomBytes(32),transport:async request=>{
  calls++;assert(request instanceof Request);assert.equal(request.credentials,'omit');assert.equal(request.redirect,'error');assert.equal(request.headers.get('authorization'),'Bearer synthetic-original-bearer');assert(!request.headers.has('cookie'));assert(!request.headers.has('origin'))
  if(fail)throw Error('synthetic network uncertainty')
  if(new URL(request.url).origin===registryPeer.targetOrigin){
   assert.equal(await registryVerify(request),true);intents.push(request.headers.get('idempotency-key'));assert.deepEqual(await request.json(),{nip:company.nip,draftVersion:'1'})
   return Response.json({company,sourceRef:'test-mgbi-basic',version:'snapshot-1',sourcePolicyRef:'test-source-policy',retrievedAt:new Date().toISOString(),validUntil:new Date(Date.now()+60000).toISOString()})
  }
  assert.equal(await workspaceVerify(request),true)
  return Response.json({status:'READY',userId:uid,organisationId:wrongScope?randomUUID():oid,applicationId:'spendguru',expiresAt:new Date(Date.now()+5000).toISOString()})
 }})
 const request=new Request(sourceOrigin+'/v1/account/organisation-onboarding/company',{method:'POST',headers:{authorization:'Bearer synthetic-original-bearer',cookie:'must-not-forward=1'}})
 const input={nip:company.nip,draftVersion:'1',context:{operation:'organisation.company.lookup',mode:'BOOTSTRAP',organisationId:null,actorKind:'HUMAN',actorId:uid}}
 assert.equal((await connections.companySource.acquire(request,input)).company.nip,company.nip)
 await connections.companySource.acquire(request,input);assert.equal(intents[0],intents[1])
 assert.deepEqual(await connections.workspaceAccess.resolve(request,{userId:uid,organisationId:oid,applicationId:'spendguru'}),{status:'READY'})
 wrongScope=true;await assert.rejects(connections.workspaceAccess.resolve(request,{userId:uid,organisationId:oid,applicationId:'spendguru'}))
 const before=calls;fail=true;await assert.rejects(connections.companySource.acquire(request,input));assert.equal(calls,before+1)
 await assert.rejects(connections.companySource.acquire(request,{...input,context:{...input.context,organisationId:oid}}));assert.equal(calls,before+1)
})
