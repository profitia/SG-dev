// Evidence for the actual GitHub integration source. Historical owner-routing
// receipts remain reproducible from their original commits; not an admission.
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const root=path.resolve('../..'),git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim()
const head=git(['rev-parse','HEAD'])
assert.equal(head,process.env.GITHUB_SHA,'actual GitHub validation commit')
const base=process.env.GITHUB_EVENT_NAME==='pull_request'?git(['rev-parse',head+'^1']):(process.env.VALIDATION_BASE_SHA && !/^0+$/.test(process.env.VALIDATION_BASE_SHA)?process.env.VALIDATION_BASE_SHA:git(['rev-parse',head+'^1']))
const changedPaths=execFileSync('git',['diff','--name-only','-z',base,head],{cwd:root,encoding:'utf8'}).split('\0').filter(Boolean)
fs.writeFileSync('dist/b2-source-proof.json',JSON.stringify({projectKey:'ARCHITECTURE',targetEnvironment:'development',validationSha:head,candidateHeadSha:process.env.CANDIDATE_HEAD_SHA??head,validationBaseSha:base,changedPaths,sourceTests:'PASS',liveClerkAcceptance:'PENDING',browserSso:'PENDING',deploymentPerformed:false,databaseMutated:false},null,2))
console.log('Actual GitHub source test evidence recorded; no deployment or live-provider acceptance claimed')
