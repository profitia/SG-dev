// Test/source integrity only. This module grants no runtime permission,
// installation, release, provider access or source-admission authority.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
export const CURRENT_SDK_SOURCE_RECORD='apps/architecture-lab/current-sdk-source.json'
const sdkManifest='packages/platform-contracts/package.json'
const sha256=/^[a-f0-9]{64}$/,gitSha=/^[a-f0-9]{40}$/
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
const plain=v=>v!==null&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype
const sourcePath=p=>typeof p==='string'&&p.length<=1024&&/^[A-Za-z0-9_.@/\[\]-]+$/.test(p)
 &&!p.startsWith('/')&&p.split('/').every(x=>x&&x!=='.'&&x!=='..'&&!['.git','node_modules','.pmos','.context','.env','.env.local'].includes(x))
// Only the frozen invitation lifecycle is admitted here, independently of
// the existing Forecasts application view. Runtime policy is outside this verifier.
const invitationSourceSha='3d2033c8bc66d332daaf9f9d95ab54f58c871964'
const invitationMigration='packages/platform-contracts/migrations/profile/014-organisation-invitation-management.sql'
const invitationInputs=Object.freeze({
 "apps/identity-runtime/scripts/install-organisation-lifecycle.mjs": "8d80b39e0076ced88a8b09993835a73166eb452b12bb15e48a82123d771ab4da",
 "apps/identity-runtime/src/main.ts": "4fe3b4dc7352d88a331a120a05ff3ebb765b6f16d9adbd9be9ddd81ef6484627",
 "apps/identity-runtime/src/organisation-onboarding.ts": "0dd030b0bebafc822606c0d35e93bb1de058bb24b5a58f163c27f7aafd0bf590",
 "apps/identity-runtime/src/organisation-store.ts": "ff4dcacb96751bbb8c055ea6a98361a9f5d7b5616f0d9347b271a3b80af9c95a",
 "apps/identity-runtime/test/organisation-installation-plan.test.mjs": "1f0c7ef500d69a6691edb660b2c511af35cd694973a14a6d7e60782cf7d1d6a8",
 "apps/identity-runtime/test/organisation-onboarding.test.mjs": "decdab29f6efe3d781fd5a4c70d436a5c122d197c290dac90a348c790a81ec4b",
 "apps/identity-runtime/test/organisation-store.test.mjs": "42d441a29390c3b55b0b1d45dc9154d45afd2ee026adc9847462595ef2ff459c",
 "packages/platform-contracts/migrations/profile/014-organisation-invitation-management.sql": "79d2ce9196732b849847bb4758cd4ca7f14d1f39e1bfbf67566812377d9fba84",
 "packages/platform-contracts/src/organisation-lifecycle.d.mts": "09f56fcec0ec8116ba50eaed52a4d2104ce3d3dd785629236ae716ed57ccc23f",
 "packages/platform-contracts/src/organisation-lifecycle.mjs": "d645fba343c2d3e61328f59cd23f1ccb4b1a0ed539099f44f7902a7ca1388a8a"
})

function selectInvitationView(record,current,historical){
 if(!Object.hasOwn(record,'invitationInputContinuation'))return false
 const next=record.invitationInputContinuation
 assert(plain(next)&&Object.keys(next).sort().join(',')==='inputs,sourceSnapshotSha'
  &&next.sourceSnapshotSha===invitationSourceSha&&plain(next.inputs)
  &&Object.keys(next.inputs).length===Object.keys(invitationInputs).length
  &&Object.entries(invitationInputs).every(([p,digest])=>next.inputs[p]===digest),
 'only the exact reviewed invitation lifecycle input view')
 assert(!Object.hasOwn(record.inputs,invitationMigration)
  &&Object.keys(invitationInputs).every(p=>p===invitationMigration||Object.hasOwn(record.inputs,p)),
 'complete invitation lifecycle predecessor coverage')
 let migration
 try{migration=current(invitationMigration)}catch(error){if(sdkSourcePathAbsent(error,invitationMigration,historical))return false;throw error}
 assert.equal(hash(migration),invitationInputs[invitationMigration],'current SDK source '+invitationMigration)
 record.inputs={...record.inputs,...invitationInputs}
 record.sourceSnapshotSha=invitationSourceSha
 return true
}
export function sdkSourcePathAbsent(error,p,historical){
 if(error?.code==='ENOENT')return true
 if(error?.status!==128||typeof historical!=='function')return false
 const message=String(error.stderr??'').trim()
 const prefix=["fatal: path '"+p+"' does not exist in '","fatal: path '"+p+"' exists on disk, but not in '"].find(value=>message.startsWith(value))
 if(!prefix)return false
 const match=/^([a-f0-9]{40})'$/.exec(message.slice(prefix.length))
 if(!match)return false
 try{return Buffer.from(historical(match[1],'AGENTS.md')).toString('utf8').trim().length>0}catch{return false}
}
const freeze=v=>{if(v&&typeof v==='object'){for(const x of Object.values(v))freeze(x);Object.freeze(v)}return v}
export function sourceDigestPaths(value,result=new Set()){
 if(plain(value))for(const [key,item]of Object.entries(value)){
  if((key.includes('/')||/^(?:\.[A-Za-z][A-Za-z0-9_.-]*|[A-Za-z0-9_.-]+\.[A-Za-z][A-Za-z0-9_-]*|Dockerfile|Makefile|LICENSE|NOTICE|Procfile)$/.test(key))&&sourcePath(key)&&typeof item==='string'&&sha256.test(item))result.add(key)
  else if(item&&typeof item==='object')sourceDigestPaths(item,result)
 }
 else if(Array.isArray(value))for(const item of value)sourceDigestPaths(item,result)
 return result
}
/** Verify all current physical inputs first. Historical evidence is then read
 * directly from immutable Git objects, with no per-task code/path projection.
 * CI admission remains the separate decision made by trusted authority main. */
export function sdkSourceContext(current,historical,{recordPath=CURRENT_SDK_SOURCE_RECORD}={}){
 assert.equal(typeof current,'function');assert.equal(typeof historical,'function');assert(sourcePath(recordPath))
 let bytes
 try{bytes=Buffer.from(current(recordPath))}catch(error){if(sdkSourcePathAbsent(error,recordPath,historical))return null;throw error}
 assert(bytes.length<=2*1024*1024,'bounded current SDK source metadata')
 const r=JSON.parse(bytes.toString('utf8'))
 assert(plain(r)&&r.schemaVersion==='1.0'&&r.scope==='CURRENT_SDK_SOURCE_INTEGRITY_ONLY','source integrity scope only')
 assert(/^\d+\.\d+\.\d+$/.test(r.platformVersion))
 for(const flag of ['runtimeActivated','permissionsChanged','providerCallsPerformed','deploymentPerformed'])assert.equal(r[flag],false,flag)
 // An independently checked older source view keeps its original verifier.
 // This record never makes an older view pass or changes its bytes.
 if(JSON.parse(current(sdkManifest)).version!==r.platformVersion)return null
 assert(plain(r.inputs)&&Object.keys(r.inputs).length>0&&Object.keys(r.inputs).length<=2000)
 assert(sha256.test(r.inputs[sdkManifest]??''),'SDK manifest belongs to current input closure')
 const validateInputs=inputs=>{
  assert(plain(inputs)&&Object.keys(inputs).length>0&&Object.keys(inputs).length<=2000,'bounded complete physical source input view')
  assert(sha256.test(inputs[sdkManifest]??''),'SDK manifest belongs to every physical input view')
  for(const [p,digest]of Object.entries(inputs))assert(sourcePath(p)&&p!==recordPath&&sha256.test(digest),'safe complete physical source input')
 }
 validateInputs(r.inputs)
 if(Object.hasOwn(r,'reviewedSdkInputContinuation'))assert(Object.hasOwn(r,'applicationInputContinuation'),'reviewed SDK continuation requires its complete successor view')
 const invitationView=selectInvitationView(r,current,historical)
 if(invitationView)validateInputs(r.inputs)
 if(!invitationView&&Object.hasOwn(r,'applicationInputContinuation')){
  // Trusted source metadata may describe one complete application successor
  // while authority main still contains the qualified base. Neither view can
  // shrink its closure or alter the SDK, receipts or historical Git evidence.
  // Source admission and release authority remain separate controller gates.
  const next=r.applicationInputContinuation
  assert(plain(next)&&Object.keys(next).sort().join(',')==='baseAbsences,inputs,sourceSnapshotSha'
   &&gitSha.test(r.sourceSnapshotSha??'')&&gitSha.test(next.sourceSnapshotSha??'')
   &&next.sourceSnapshotSha!==r.sourceSnapshotSha,'one closed application successor')
  assert(plain(next.inputs),'closed application input changes')
  const changed=Object.keys(next.inputs)
  assert(changed.length>0&&changed.length<=32&&changed.some(p=>Object.hasOwn(r.inputs,p)),'bounded non-overlapping application successor')
  // One closed Identity source qualification only. The unchanged trusted
  // controller still binds this descriptor and the separate six-blob Source
  // admission. This is not a general SDK continuation or runtime authority.
  const identityInputs={
  "apps/identity-runtime/src/account-page.ts": "dd46ea898fb75c40e7a33535dcdcd865dc68b2e0b821435ed6040a019ff5a806",
  "apps/identity-runtime/src/account-provisioning.ts": "79e168641afd506f55bbdf258fc5dbb18bb379bd0aea5a387e153787391f70c2",
  "apps/identity-runtime/test/account-page.test.mjs": "28cef9f172c2324ccf6948a4eec53d3e865cac788d18bb83a9357e821f9d1bbc",
  "apps/identity-runtime/test/account-provisioning.test.mjs": "af16bb64ea0886f10aacde6e8ba8a4cdf70ce077157a96ef98115a4344ce5798",
  "packages/platform-contracts/src/identity-provisioning.mjs": "fd8e498a492acd7418fe72a8e3d483c0be10c4a0feaedfafb1612eb4165d0085",
  "packages/platform-contracts/src/identity-renewal.mjs": "ba6148b1a0daefc6a3a8270b214ab7b87a9e7a6cd0970f39ba4b9083e5de6a51"
}
  const reviewed=r.reviewedSdkInputContinuation
  const exactIdentity=plain(reviewed)
   &&Object.keys(reviewed).sort().join(',')==='baseSha,recordId,scope,sourceSha,taskId'
   &&reviewed.recordId==='identity-existing-account-policy-denial-20261122'&&reviewed.taskId==='ARCH-REGISTRATION-AUTH-REPAIR-20261118'
   &&reviewed.scope==='SOURCE_VALIDATION_ONLY'
   &&reviewed.sourceSha==='e8a99f5e0498c5699eeef411037c90e7426ebc06'&&reviewed.baseSha==='f75c6a5a170dd4b6597f67ab9790722657a1ef35'
   &&next.sourceSnapshotSha===reviewed.sourceSha
   &&Array.isArray(next.baseAbsences)&&next.baseAbsences.length===0
   &&Object.keys(next.inputs).length===6
   &&Object.entries(identityInputs).every(([p,digest])=>Object.hasOwn(r.inputs,p)&&next.inputs[p]===digest)
  if(Object.hasOwn(r,'reviewedSdkInputContinuation'))assert(exactIdentity,'only the exact reviewed six-file Identity source continuation')
  // The reviewed C03 UI batch uses one pinned PCI package component. Keep
  // all other package paths on the existing restricted branch.
  const pci='packages/sg2-price-change-index-ui/src/SmartPreparationFields.tsx'
  const chart='apps/dashboard-preview/components/raw-data-view/magicpath/CanonChartTimePresets.tsx'
  const exactC03Batch=changed.length===2
   &&Array.isArray(next.baseAbsences)&&next.baseAbsences.length===0
   &&r.inputs[pci]==='f29a5efc75ae30c75a2dc5bae06c8cac078187598f0fc2e2c988b5d38169abf8'
   &&r.inputs[chart]==='08c1cd3de61e98e6e85a2b812aa35cba6b73bd1707c1cfbf3b1ef4d19b1666e6'
   &&next.inputs[pci]==='d421b650c6d946c9b45adeef326c1cdac2a8902b5111ff5846dc9b60bcd297f5'
   &&next.inputs[chart]==='395758e09b64ee8841c7d04dd106c0c93f012206b6c440e9d2ef1d72f465f4bb'
  // One independently approved Finder recovery source. This only selects
  // exact physical source views; admission, rights and release remain separate.
  const finderInputs={
  "apps/sg-runtime/deployment/benchmark-discovery-targets.json": "55ff9b745e756a47d5f0333a5d4025a78b0c2b2bf2d112f70a20c6925c94e757",
  "apps/sg-runtime/lib/benchmark/discovery-api.ts": "bea336ac70c169af32dfaed30ec24e7a615a6b3784144bb09351929b861b22bd",
  "apps/sg-runtime/lib/benchmark/discovery-continuity.ts": "e779d35debc48a99f8d7dd660e484b78df9121bb1ecb0cc28e6fe6395b268101",
  "apps/sg-runtime/lib/benchmark/discovery-host.ts": "8e56ec65ab911a5480ecd54e43d4161d6714180a7c8c2b10833f371f6b018693",
  "apps/sg-runtime/lib/benchmark/discovery-runtime.ts": "6f999c91e375ad51ff4364557a6f6e864f9f7279b996fefe085fe59817e81cb5",
  "apps/sg-runtime/lib/benchmark/discovery-source.ts": "7f408695ef3c1dd6b61af61adf9abded82fab8899925124dbfaaf0aff292a916",
  "apps/sg-runtime/lib/benchmark/errors.ts": "ccb0d070645a88bf4a54cf45a3ba11acdc9703fccab636eb40fd9aec4c3ec572",
  "apps/sg-runtime/lib/benchmark/macrobond.ts": "69dbf8da906ac8239141ae8ec2ab159c3a2616b5832ab2fac10b1467848efb80",
  "apps/sg-runtime/scripts/verify-finder-development-bindings.mjs": "e3abfb57f09b1522420822c36e93337a7f857a13bde0f01d9671557be737df2f",
  "apps/sg-runtime/tests/finder-development-bindings.test.mjs": "316708116db3b3bff8db0aa5bcb28bad6e80745c0f8786efaeb378c68c78da32",
  "apps/sg-runtime/instrumentation.ts": "86f26418c8c513faa1a65e1cd671295847e2dec7c121d26a807e47b08c27f444",
  "apps/sg-runtime/package.json": "b3df9cefb13e4f5bc45ff6e7cbd3573dfd26bf8224584e3c53021d034fdade9c",
  "apps/sg-runtime/tests/registration-finder-hold.test.mjs": "83e305ffbae49d54b16c1409aa148dd2c1e35a4f66c23f329672073d6579a934",
  "apps/sg-runtime/tests/market-history.integration.test.mjs": "b691e16a2c4b4f579837adc691a6606def92e529c273e7c4963c6e63d12dc36b",
  "apps/sg-runtime/tests/benchmark-discovery-unmetered.integration.test.mjs": "8b4bda42a6caa04e13b58d858fc832992a6ce00168fcc75c506af6a8f29ade91"
}
  const exactFinder=next.sourceSnapshotSha==='a1e77c116a388e1eb978a36ddd0fc65a6a73a98b'
   &&Array.isArray(next.baseAbsences)&&next.baseAbsences.length===0
   &&changed.length===Object.keys(finderInputs).length
   &&Object.entries(finderInputs).every(([p,digest])=>next.inputs[p]===digest)
  for(const p of changed)assert(((p.startsWith('apps/')&&(/\.(?:mjs|tsx?)$/.test(p)||p==='apps/sg-runtime/package.json'))
    ||exactIdentity&&["packages/platform-contracts/src/identity-provisioning.mjs", "packages/platform-contracts/src/identity-renewal.mjs"].includes(p)
    ||exactC03Batch&&p===pci
    ||exactFinder&&p==='apps/sg-runtime/deployment/benchmark-discovery-targets.json')
   &&!p.split('/').some(part=>part.startsWith('.env')||part.startsWith('.npmrc'))
   &&r.inputs[p]!==next.inputs[p],'application successor cannot change SDK, evidence or governance inputs')
  const baseInputs=r.inputs,baseSnapshot=r.sourceSnapshotSha,nextInputs={...baseInputs,...next.inputs}
  validateInputs(nextInputs)
  const added=changed.filter(p=>!Object.hasOwn(baseInputs,p)).sort()
  assert(Array.isArray(next.baseAbsences)&&next.baseAbsences.length<=32
   &&next.baseAbsences.every(p=>sourcePath(p))
   &&JSON.stringify([...next.baseAbsences].sort())===JSON.stringify(added),'complete exact base absence constraints')
  const actual=new Map()
  const read=p=>{
   if(!actual.has(p)){
    try{const bytes=Buffer.from(current(p));actual.set(p,{bytes,digest:hash(bytes)})}
    catch(error){if(error?.code!=='ENOENT')throw error;actual.set(p,null)}
   }
   return actual.get(p)
  }
  // Shared immutable inputs keep the original read/error contract. Only the
  // closed application alternatives may participate in complete-view selection.
  for(const [p,digest]of Object.entries(baseInputs))if(!Object.hasOwn(next.inputs,p)){
   const bytes=Buffer.from(current(p)),actualDigest=hash(bytes)
   assert.equal(actualDigest,digest,'current SDK source '+p)
   actual.set(p,{bytes,digest:actualDigest})
  }
  const matches=inputs=>Object.entries(inputs).every(([p,digest])=>read(p)?.digest===digest)
  if(!(matches(baseInputs)&&next.baseAbsences.every(p=>read(p)===null))){
   assert(matches(nextInputs),'current SDK source matches no complete trusted application input view')
   const hostManifest='apps/sg-runtime/package.json'
   if(Object.hasOwn(next.inputs,hostManifest)){
    const original=Buffer.from(historical(baseSnapshot,hostManifest))
    assert.equal(hash(original),baseInputs[hostManifest],'immutable base host manifest')
    const before=JSON.parse(original.toString('utf8')),after=JSON.parse(read(hostManifest).bytes.toString('utf8'))
    const script=before.scripts?.['test:operation-context']
    const expected=exactFinder?script?.replace('tests/benchmark-discovery-source.integration.test.mjs','tests/benchmark-discovery-source.integration.test.mjs tests/benchmark-discovery-unmetered.integration.test.mjs tests/benchmark-discovery-unmetered-private.integration.test.mjs'):script+' && npm run test:runtime-build-contract'
    assert(typeof script==='string'&&after.scripts?.['test:operation-context']===expected,'only the exact approved native regressions may be appended')
    after.scripts['test:operation-context']=script
    assert.deepEqual(after,before,'host dependencies, lifecycle hooks and every other field stay unchanged')
   }
   r.inputs=nextInputs;r.sourceSnapshotSha=next.sourceSnapshotSha
  }
 }else for(const [p,digest]of Object.entries(r.inputs))assert.equal(hash(current(p)),digest,'current SDK source '+p)
 assert(plain(r.baselines)&&Object.keys(r.baselines).length>0&&Object.keys(r.baselines).length<=8)
 for(const [alias,b]of Object.entries(r.baselines))assert(/^[a-z][a-z0-9-]{0,63}$/.test(alias)&&plain(b)&&gitSha.test(b.sha),'immutable historical baseline')
 const cache=new Map()
 const baseline=alias=>{
  assert(Object.hasOwn(r.baselines,alias),'declared historical baseline')
  const sha=r.baselines[alias].sha
  return p=>{
   assert(sourcePath(p),'historical path stays inside the repository')
   const key=sha+':'+p
   if(!cache.has(key)){
    try{cache.set(key,Buffer.from(historical(sha,p)))}catch(error){
     // A full Git view retains real absence; older filesystem-reader contracts
     // receive ENOENT, while invalid objects or other Git failures stay errors.
     if(sdkSourcePathAbsent(error,p,historical))throw Object.assign(Error('Historical source path absent: '+p),{code:'ENOENT'})
     throw error
    }
   }
   return Buffer.from(cache.get(key))
  }
 }
 assert(Array.isArray(r.coverageRecords)&&r.coverageRecords.length>0&&r.coverageRecords.length<=16)
 for(const ref of r.coverageRecords){
  assert(plain(ref)&&sourcePath(ref.path)&&sha256.test(ref.sha256),'closed predecessor coverage')
  const previous=baseline(ref.baseline)(ref.path)
  assert.equal(hash(previous),ref.sha256,'immutable predecessor source record '+ref.path)
  for(const p of sourceDigestPaths(JSON.parse(previous.toString('utf8'))))assert(sha256.test(r.inputs[p]??''),'retained physical source coverage '+p)
 }
 assert(plain(r.retainedReceipts),'explicit retained historical evidence')
 for(const [p,e]of Object.entries(r.retainedReceipts)){
  assert(sourcePath(p)&&plain(e)&&sha256.test(e.sha256),'closed historical receipt')
  assert.equal(hash(current(p)),e.sha256,'unchanged current historical receipt '+p)
  assert.equal(hash(baseline(e.baseline)(p)),e.sha256,'immutable historical receipt '+p)
 }
 assert(plain(r.metadata)&&plain(r.metadata.sdkDigests)&&plain(r.metadata.optionalPackageDigests),'explicit current fingerprint metadata')
 return Object.freeze({record:freeze(r),metadata:freeze(structuredClone(r.metadata)),
  currentSourceDigests:Object.freeze({...r.inputs}),baseline,recordSha256:hash(bytes)})
}
const root=new URL('../../../',import.meta.url)
export function currentSdkSourceContext(){
 return sdkSourceContext(p=>fs.readFileSync(new URL(p,root)),(sha,p)=>execFileSync('git',['show',sha+':'+p],
  {cwd:fileURLToPath(root),maxBuffer:16*1024*1024,stdio:['ignore','pipe','pipe']}))
}
