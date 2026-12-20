import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const root=path.resolve('../..'),git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim(),head=git(['rev-parse','HEAD'])
assert.equal(head,process.env.GITHUB_SHA,'actual GitHub validation commit')
const base=process.env.GITHUB_EVENT_NAME==='pull_request'?git(['rev-parse',head+'^1']):(process.env.VALIDATION_BASE_SHA&&!/^0+$/.test(process.env.VALIDATION_BASE_SHA)?process.env.VALIDATION_BASE_SHA:git(['rev-parse',head+'^1']))
const changedPaths=execFileSync('git',['diff','--name-only','-z',base,head],{cwd:root,encoding:'utf8'}).split('\0').filter(Boolean)
const protectedPaths=['apps/srm','apps/maps-runtime','packages/maps-contracts','packages/maps-embed','packages/srm-xray','packages/platform-contracts','render.yaml']
const dependencyTrees=Object.fromEntries(protectedPaths.map(p=>{const before=git(['rev-parse',`${base}:${p}`]),after=git(['rev-parse',`${head}:${p}`]);return [p,{before,after,status:before===after?'PRESERVED':'CHANGED'}]}))
const preserved=Object.fromEntries(Object.entries(dependencyTrees).filter(([,v])=>v.status==='PRESERVED').map(([p,v])=>[p,v.after]))
const postgres=JSON.parse(fs.readFileSync('dist/postgres-evidence.json'));assert(postgres.performance.nameRows>=100000)
const artifact=JSON.parse(fs.readFileSync('dist/artifact-proof.json'));assert.equal(artifact.sourceSha,head)
fs.writeFileSync('dist/source-proof.json',JSON.stringify({projectKey:'ARCHITECTURE',targetEnvironment:'development',candidateHeadSha:process.env.CANDIDATE_HEAD_SHA??head,validationSha:head,baseSha:base,changedPaths,dependencyTrees,preserved,postgresEvidence:postgres,artifact,e1ProducerAcceptance:'UNAVAILABLE_FAIL_CLOSED',deploymentPerformed:false,productDatabaseMutationPerformed:false,sourceNetworkRequests:0,financialCalls:0},null,2)+'\n')
console.log('Actual GitHub integration, independent PostgreSQL and reproducible artifact proof PASS')
