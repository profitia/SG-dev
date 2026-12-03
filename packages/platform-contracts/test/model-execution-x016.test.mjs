import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { composeX016SourceHost } from '../src/assemble-x016-model-source.mjs'
import {
 assertModelDescriptor,assertModelRequest,captureModelExecution,standardModelCostMicroUsd,
} from '../src/model-execution-x016.mjs'

const baseline={schemaDigest:'a'.repeat(64),profileId:'existing-report',model:'gpt-6.1-sol',
 maximumInputTokens:15000,maximumOutputTokens:16000,maximumBodyBytes:65536,reservationMicroUsd:250000,timeoutMs:600000}
const x016={...baseline,profileId:'oil-x016-private-1',model:'gpt-6.2-astra',reservationMicroUsd:950000}
const request=model=>JSON.stringify({input:[{role:'user',content:'Fixture'}],max_output_tokens:16000,model,
 reasoning:{effort:'high'},service_tier:'default',store:false,text:{format:{type:'json_schema',strict:true}}})

test('X016 is the only accepted alternative model and execution profile',()=>{
 assert.deepEqual(captureModelExecution(baseline),baseline)
 assert.deepEqual(captureModelExecution(x016),x016)
 for(const change of [{model:'gpt-6-astra'},{model:'gpt-6.1-sol'},{profileId:'existing-report'},
  {maximumInputTokens:14000},{maximumOutputTokens:15000},{maximumBodyBytes:65535},{reservationMicroUsd:940000},
  {timeoutMs:120000}]){
  assert.throws(()=>captureModelExecution({...x016,...change}),/Explicit operation-scoped model policy required/)
 }
})

test('existing requests are accepted and altered X016 bodies are rejected',()=>{
 assert.equal(assertModelRequest(baseline,request(baseline.model)).model,baseline.model)
 assert.throws(()=>assertModelRequest(x016,request(x016.model)),/Explicit operation-scoped model policy required/)
})

test('X016 binding requires its exact descriptor and one attempt',()=>{
 const d={modelSchemaVersion:'1.0.0',modelSchemaDigest:x016.schemaDigest,modelPolicyVersion:'1',
  modelProfileId:x016.profileId,model:x016.model,modelMaximumInputTokens:15000,modelMaximumOutputTokens:16000,
  modelMaximumBodyBytes:65536,modelReservationMicroUsd:950000,timeoutMs:600000,modelMaximumAttempts:1,
  modelExpiresAt:'2026-12-03T22:00:00Z',modelRequestIdHeader:'x-request-id',modelClientRequestIdHeader:'x-client-request-id'}
 assert.doesNotThrow(()=>assertModelDescriptor(x016,d))
 assert.throws(()=>assertModelDescriptor(x016,{...d,model:'gpt-6.1-sol'}))
 assert.throws(()=>assertModelDescriptor(x016,{...d,modelMaximumAttempts:2}))
})

test('rates preserve legacy settlement and bound Astra including cached input and reasoning',()=>{
 const full={input_tokens:15000,output_tokens:16000}
 const mixed={input_tokens:1000,output_tokens:500,input_tokens_details:{cached_tokens:250},output_tokens_details:{reasoning_tokens:300}}
 assert.equal(standardModelCostMicroUsd(full),197500)
 assert.equal(standardModelCostMicroUsd(full,x016.model),940000)
 assert.equal(standardModelCostMicroUsd(mixed,x016.model),35100)
 assert.equal(standardModelCostMicroUsd({...mixed,input_tokens_details:{cached_tokens:1001}},x016.model),null)
 assert.equal(standardModelCostMicroUsd(full,'gpt-6-astra'),null)
})

test('private composition changes exactly one import on the accepted Source host',()=>{
 const source=readFileSync(new URL('../src/external-call.mjs',import.meta.url),'utf8')
 const composed=composeX016SourceHost(source)
 assert.equal(composed.replace("from './model-execution-x016.mjs'","from './model-execution.mjs'"),source)
 assert.throws(()=>composeX016SourceHost(source+'\n'),/Exact accepted Source host required/)
})
