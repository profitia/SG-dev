// Technical package and checkout integrity only. No Source Admission, task registry,
// owner decision, receipt authority or merge operation is read or produced here.
import assert from 'node:assert/strict'
import {execFileSync, spawnSync} from 'node:child_process'
import {readFileSync, writeFileSync, mkdirSync, rmSync, realpathSync, lstatSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {assertPristineSourceInput, assertExecutionCheckout, createExecutionCheckout,
  checkAdmittedPackages, PRIVATE_PACKAGES, trustedPackageProbeSpec,
  assertTrustedPackageRegistryMetadata, assertTrustedPackedArtifact} from './controlled-package-ci.mjs'
import {credentialFree, classifyPackageFailure} from './development-execution.mjs'

const oid = /^[0-9a-f]{40}$/
const repository = 'profitia/SG-dev'
const repoId = 1247665550
const git = (root, ...args) => execFileSync('git', ['--no-replace-objects', ...args], {cwd:root, encoding:'utf8', stdio:['ignore','pipe','pipe']}).trim()
const json = file => JSON.parse(readFileSync(file, 'utf8'))

// The workflow validates GitHub's integration commit, rather than a manually
// selected/admitted head. This identity is not a permission or a publication grant.
export function nativeIntegrationIdentity(event, env, root) {
  assert.equal(env.GITHUB_REPOSITORY, repository)
  assert.equal(Number(env.GITHUB_REPOSITORY_ID), repoId)
  assert.equal(Number(event.repository?.id), repoId)
  assert(oid.test(env.GITHUB_SHA ?? ''), 'invalid GitHub event commit')
  // One-off diagnostic branch only; this helper revision must never be merged.
  // Use real diagnostic push identity and exact pinned existing main source;
  // no status publication and no authorization or qualification semantics.
  if (env.GITHUB_EVENT_NAME === 'push' && env.GITHUB_REF === 'refs/heads/architecture/gsl-native-sg2-diagnostic-20261220') {
    assert.equal(event.ref, env.GITHUB_REF)
    assert.equal(event.after, env.GITHUB_SHA)
    const candidate = '5b6c195bf3440151e5c7096d623ab8d1c710fe41'
    assert.equal(env.DIAGNOSTIC_SOURCE_SHA, candidate)
    assertPristineSourceInput(root, candidate)
    return {base:candidate,candidate,tree:git(root,'rev-parse','HEAD^{tree}'),head:candidate,pr:null}
  }
  const fromWorkflow = env.GITHUB_EVENT_NAME === 'workflow_run'
  const trustedTarget = env.GITHUB_EVENT_NAME === 'pull_request_target' || fromWorkflow
  const candidate = trustedTarget ? env.NATIVE_TEST_MERGE_SHA : env.GITHUB_SHA
  assert(oid.test(candidate ?? ''), 'invalid integration commit')
  assertPristineSourceInput(root, candidate)
  const tree = git(root, 'rev-parse', 'HEAD^{tree}')
  if (env.GITHUB_EVENT_NAME === 'pull_request' || trustedTarget) {
    const run = event.workflow_run
    if(fromWorkflow) {
      assert.equal(run?.event,'pull_request')
      assert.equal(run?.head_repository?.id,repoId)
      assert.equal(run?.pull_requests?.length,1)
      assert.equal(run.pull_requests[0].head.sha,run.head_sha)
    }
    const pr = fromWorkflow ? run.pull_requests[0] : event.pull_request
    const number = fromWorkflow ? pr.number : event.number
    assert.equal(pr?.base.repo.id, repoId)
    assert.equal(pr?.head.repo.id, repoId, 'private package installation is not available to fork PRs')
    assert.equal(pr?.base.ref, 'main')
    assert.equal(env.GITHUB_REF, trustedTarget ? 'refs/heads/main' : `refs/pull/${number}/merge`)
    assert(Number.isSafeInteger(number) && number > 0)
    // workflow_run and pull_request_target run trusted default-branch code. The merge SHA is resolved
    // by the trusted workflow from live GitHub PR metadata, never a PR input.
    // Bind both actual parents again before any private dependency access.
    const base = trustedTarget ? env.GITHUB_SHA : pr.base.sha
    assert(oid.test(base) && oid.test(pr.head.sha))
    assert.equal(git(root, 'rev-list', '--parents', '-1', candidate), `${candidate} ${base} ${pr.head.sha}`,
      'integration commit does not bind both GitHub parents')
    return {base, candidate, tree, head:pr.head.sha, pr:number}
  }
  assert(['push','workflow_dispatch'].includes(env.GITHUB_EVENT_NAME) && env.GITHUB_REF === 'refs/heads/main',
    'only native PR or main integration events may install private dependencies')
  return {base:candidate, candidate, tree, head:candidate, pr:null}
}

export function assertRegularDelta(root, base, candidate) {
  if (base === candidate) return
  const lines = git(root, 'diff-tree', '--no-commit-id', '-r', '--raw', '--no-renames', base, candidate).split('\n').filter(Boolean)
  for (const line of lines) {
    const [modeFrom, modeTo] = line.split(' ')
    assert(/^:(000000|100644|100755)$/.test(modeFrom) && /^(000000|100644|100755)$/.test(modeTo),
      'non-regular changed Git source is not safe for a credential phase')
  }
}

// Prisma regenerates the two checked-in generated clients during lifecycle and
// build. The generated declaration has trailing-space differences; the generated
// JS embeds its absolute output/schema paths. Compare normalized actual output
// against the candidate's Git blob. All authored files, modes and staged changes
// remain exact. This is build-output integrity, not a source acceptance record.
export function assertExecutionSourceAfter(root) {
  const generated = 'apps/sg-runtime/generated/market-data-client/'
  const normalize = (name, bytes) => {
    const source = bytes.toString('utf8')
    if (name === generated + 'index.d.ts') return source.replace(/[ \t]+$/gm, '')
    assert.equal(name, generated + 'index.js')
    // The pinned Prisma generator has two verified host-native variants:
    // macOS ARM64 (committed output) and the Linux CI image. The corresponding
    // engine references must agree with the native target, not arbitrary text.
    const platform = source.match(/"value": "(darwin-arm64|debian-openssl-3\.0\.x)",\s+"native": true/)?.[1]
    assert(platform, 'unknown generated native Prisma target')
    const engine = platform === 'darwin-arm64' ? 'libquery_engine-darwin-arm64.dylib.node' : 'libquery_engine-debian-openssl-3.0.x.so.node'
    const localEngine = `path.join(__dirname, "${engine}");`
    const cwdEngine = `path.join(process.cwd(), "generated/market-data-client/${engine}")`
    assert(source.includes(localEngine) && source.includes(cwdEngine), 'generated native Prisma engine references disagree')
    return source
      .replace(/("value": ")[^"\n]*?\/apps\/sg-runtime\/generated\/market-data-client(")/, '$1<checkout>/apps/sg-runtime/generated/market-data-client$2')
      .replace(/("sourceFilePath": ")[^"\n]*?\/apps\/sg-runtime\/prisma-market-data\/schema\.prisma(")/, '$1<checkout>/apps/sg-runtime/prisma-market-data/schema.prisma$2')
      .replace(/("value": ")(darwin-arm64|debian-openssl-3\.0\.x)(",\s+"native": true)/, '$1<native>$3')
      .replace(localEngine, 'path.join(__dirname, "<native-engine>");')
      .replace(cwdEngine, 'path.join(process.cwd(), "generated/market-data-client/<native-engine>")')
  }
  const status = execFileSync('git', ['--no-replace-objects','status','--porcelain=v1','-z','--untracked-files=no'], {cwd:root,encoding:'utf8'}).split('\0').filter(Boolean)
  for (const entry of status) {
    const name=entry.slice(3)
    assert(entry.startsWith(' M ') && [generated+'index.js',generated+'index.d.ts'].includes(name), 'candidate changed authored tracked test inputs')
    const file=path.join(root,name)
    assert(lstatSync(file).isFile() && realpathSync(file)===file,'generated output is not a regular file')
    const raw=git(root,'diff','--raw','--no-abbrev','HEAD','--',name)
    assert(/^:100644 100644 /.test(raw),'generated file mode changed')
    const committed=execFileSync('git',['--no-replace-objects','show','HEAD:'+name],{cwd:root,maxBuffer:16*1024*1024})
    const actual=normalize(name,readFileSync(file)),expected=normalize(name,committed)
    if(actual!==expected){
      // Diagnostic-only fixed structural metadata; never publish arbitrary generated bytes.
      const report=spawnSync('python3',['-c',String.raw`
import sys,json,difflib,re,hashlib
r=json.load(sys.stdin); a=r['actual'].splitlines(); b=r['expected'].splitlines()
allowed={'name','provider','value','fromEnvVar','config','engineType','binaryTargets','native','previewFeatures','sourceFilePath','isCustomOutput','relativeEnvPaths','rootEnvPath','schemaEnvPath','relativePath','clientVersion','engineVersion','datasourceNames','activeProvider','postinstall','inlineDatasources','url','inlineSchema','inlineSchemaHash','copyEngine'}
print('Generated normalized lines actual/expected:',len(a),len(b))
for op,i,j,k,l in difflib.SequenceMatcher(None,b,a,autojunk=False).get_opcodes():
 if op=='equal':continue
 print('Generated structural delta:',op,'expected lines',i+1,j,'actual lines',k+1,l)
 for side,lines,start in [('expected',b[i:j],i),('actual',a[k:l],k)]:
  for offset,line in enumerate(lines[:12]):
   m=re.match(r'\s*"([a-zA-Z]+)":\s*(.*)',line); field=m.group(1) if m and m.group(1) in allowed else 'unclassified'
   val=m.group(2).rstrip(',') if m and field!='unclassified' else ''
   # No path or arbitrary output: only fixed literal types and known relative schema locations.
   known=val if val in ['null','true','false','"../../.env"','"../../prisma-market-data/.env"','"../../prisma-market-data"','"../.env"','"<checkout>/apps/sg-runtime/generated/market-data-client"','"<checkout>/apps/sg-runtime/prisma-market-data/schema.prisma"','"<native>"'] else 'redacted'
   print(side,'line',start+offset+1,'field',field,'length',len(line),'value',known,'sha256',hashlib.sha256(line.encode()).hexdigest())
`],{input:JSON.stringify({actual,expected}),encoding:'utf8',maxBuffer:1024*1024})
      if(report.status===0)console.log(report.stdout)
    }
    assert(actual===expected,'generated client does not reproduce the candidate schema output: '+name)
  }
}

function statePath(env) { return path.join(env.RUNNER_TEMP, 'native-sg2-execution.json') }
export function prepareNativeExecution({event, env, source, authority}) {
  assert(credentialFree(env), 'credential present in preparation phase')
  const identity = nativeIntegrationIdentity(event, env, source)
  assertPristineSourceInput(authority, identity.base)
  assertRegularDelta(source, identity.base, identity.candidate)
  const execution = createExecutionCheckout(source, identity.candidate, identity.base, env.RUNNER_TEMP)
  const state = {...identity, ...execution, runId:env.GITHUB_RUN_ID, attempt:env.GITHUB_RUN_ATTEMPT}
  checkNativePackageInputs(execution.executionRoot)
  writeFileSync(statePath(env), JSON.stringify(state)+'\n', {mode:0o600, flag:'wx'})
  return state
}

function verifiedExecution(env, source, authority) {
  const s = json(statePath(env))
  assert.equal(s.runId, env.GITHUB_RUN_ID)
  assert.equal(s.attempt, env.GITHUB_RUN_ATTEMPT)
  const identity = nativeIntegrationIdentity(json(env.GITHUB_EVENT_PATH), env, source)
  for (const key of ['base','candidate','tree','head','pr']) assert.equal(s[key], identity[key])
  assertPristineSourceInput(authority, s.base)
  const root = assertExecutionCheckout(env.EXECUTION_ROOT, source, s, env.RUNNER_TEMP)
  assert.equal(s.executionTreeSha, s.tree)
  return {s, root}
}

// Reuse the mature technical dependency-layout and registry restrictions,
// but compare the candidate's actual manifest and lock, not an earlier
// GSL-approved artifact or source revision. Private artifacts are authenticated
// by their live registry metadata and locked sha512 below.
export function checkNativePackageInputs(root) {
  return checkAdmittedPackages(root, root)
}

function nativeCacheRoot(env) { return path.join(realpathSync(env.RUNNER_TEMP),'native-npm-cache') }
export function fetchNativePrivatePackages(env, source, authority) {
  const {s, root} = verifiedExecution(env, source, authority)
  assertPristineSourceInput(root,s.candidate)
  const app = checkNativePackageInputs(root)
  const lock = json(path.join(app,'package-lock.json'))
  assert(env.NPM_TOKEN && !env.NODE_AUTH_TOKEN && !env.SG2_PACKAGES_READ_TOKEN, 'automatic package credential required')
  const directory = nativeCacheRoot(env)
  mkdirSync(directory,{mode:0o700})
  const npmrc = path.join(directory,'.npmrc')
  const artifacts=path.join(directory,'artifacts')
  mkdirSync(artifacts,{mode:0o700})
  const home = path.join(directory,'home')
  mkdirSync(home,{mode:0o700})
  try {
    writeFileSync(npmrc,readFileSync(path.join(authority,'apps/sg-runtime/.npmrc')),{mode:0o600})
    const isolated={PATH:env.PATH,HOME:home,NPM_TOKEN:env.NPM_TOKEN,NPM_CONFIG_USERCONFIG:npmrc,
      NPM_CONFIG_GLOBALCONFIG:'/dev/null',NPM_CONFIG_CACHE:path.join(directory,'credentialed-cache')}
    const npm = args => {
      // Candidate directories, manifests, npm scripts and executable code are
      // NEVER passed to the credentialed npm process.
      const r=spawnSync('npm',args,{cwd:directory,env:isolated,encoding:'utf8',timeout:600000,maxBuffer:32*1024*1024})
      if(r.status!==0)throw new Error(classifyPackageFailure((r.stderr??'')+(r.stdout??'')))
      return r.stdout
    }
    for(const name of PRIVATE_PACKAGES){
      const pin=lock.packages?.['node_modules/'+name],spec=trustedPackageProbeSpec(name,pin)
      const flags=['--registry=https://npm.pkg.github.com','--ignore-scripts','--no-audit','--no-fund']
      const metadata=JSON.parse(npm(['view',spec,'dist','--json',...flags]))
      assertTrustedPackageRegistryMetadata(name,pin,metadata)
      const report=JSON.parse(npm(['pack',spec,'--json','--pack-destination',artifacts,...flags]))
      assert(Array.isArray(report)&&report.length===1)
      assertTrustedPackedArtifact(artifacts,report[0],name,pin)
      // Some existing lock entries omit resolved. Supply only the actual
      // authenticated registry URL in the temporary offline installation lock.
      // The exact committed lock remains untouched for all candidate tests.
      pin.resolved ??= metadata.tarball
    }
  } finally {
    rmSync(npmrc,{force:true})
    rmSync(home,{recursive:true,force:true})
    // npm log files may contain registry request diagnostics: never expose them
    // to the candidate or upload the cache as an Actions artifact.
    rmSync(path.join(directory,'credentialed-cache'),{recursive:true,force:true})
  }
  assertPristineSourceInput(root,s.candidate)
  assertPristineSourceInput(source,s.candidate)
  writeFileSync(path.join(directory,'offline-lock.json'),JSON.stringify(lock)+'\n',{flag:'wx',mode:0o600})
  console.log('Exact candidate private artifacts verified by registry and lock integrity; no candidate install or scripts used the credential.')
}

if (process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  try {
    const env=process.env, command=process.argv[2]
    const source=path.resolve(env.CANDIDATE_ROOT), authority=path.resolve(env.AUTHORITY_ROOT)
    if(command==='prepare') {
      const state=prepareNativeExecution({event:json(env.GITHUB_EVENT_PATH),env,source,authority})
      writeFileSync(env.GITHUB_OUTPUT,`execution_root=${state.executionRoot}\n`,{flag:'a'})
    } else if(command==='fetch-private') fetchNativePrivatePackages(env,source,authority)
    else if(command==='verify-after') {
      assert(credentialFree(env), 'credential present during candidate validation')
      const {s,root}=verifiedExecution(env,source,authority)
      assert.equal(git(root,'rev-parse','HEAD^{tree}'),s.tree)
      assertExecutionSourceAfter(root)
      console.log('GitHub integration input remains verified; execution checkout is isolated.')
    } else throw new Error('Use prepare, fetch-private or verify-after')
  } catch(e) {console.error(e.message);process.exitCode=1}
}
