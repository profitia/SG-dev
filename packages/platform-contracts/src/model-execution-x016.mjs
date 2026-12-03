import { createHash } from 'node:crypto'
import * as standard from './model-execution.mjs'

const x016 = Object.freeze({
 model:'gpt-6.2-astra',profileId:'oil-x016-private-1',
 requestSha256:'18068a33ed0710e628dbad8c70c68fdaa7236394ca843a75888f1834ba364379',
 maximumInputTokens:15000,maximumOutputTokens:16000,maximumBodyBytes:65536,
 reservationMicroUsd:950000,timeoutMs:600000,
})
const legacyModel='gpt-6.1-sol'
const invalid=()=>{throw new TypeError('Explicit operation-scoped model policy required')}
export const {assertModelDescriptor}=standard

export function captureModelExecution(value){
 if(value?.model!==x016.model){
  if(value?.profileId===x016.profileId)invalid()
  return standard.captureModelExecution(value)
 }
 if(Object.getPrototypeOf(value)!==Object.prototype
  ||Object.values(Object.getOwnPropertyDescriptors(value)).some(d=>!('value'in d))
  ||Reflect.ownKeys(value).length!==Object.keys(value).length)invalid()
 for(const key of ['profileId','maximumInputTokens','maximumOutputTokens','maximumBodyBytes','reservationMicroUsd','timeoutMs']){
  if(value[key]!==x016[key])invalid()
 }
 // Reuse every validation of the original policy shape. The returned model
 // identity remains Astra so Source checks it against the real descriptor.
 const validated=standard.captureModelExecution({...value,model:legacyModel})
 return Object.freeze({...validated,model:x016.model})
}

export function assertModelRequest(policy,body){
 if(policy.model!==x016.model)return standard.assertModelRequest(policy,body)
 if(typeof body!=='string'||createHash('sha256').update(body).digest('hex')!==x016.requestSha256)invalid()
 const request=JSON.parse(body)
 if(request.model!==x016.model)invalid()
 // The projection is local to the structural validator. Source dispatches
 // the original immutable bytes and the admitted code checks their digest.
 standard.assertModelRequest({...policy,model:legacyModel},JSON.stringify({...request,model:legacyModel}))
 return request
}

export function standardModelCostMicroUsd(usage,model=legacyModel){
 if(model===legacyModel)return standard.standardModelCostMicroUsd(usage)
 if(model!==x016.model||standard.standardModelCostMicroUsd(usage)===null)return null
 const cached=usage.input_tokens_details?.cached_tokens??0
 // openai-gpt-6.2-astra-standard-20261203. USD per million tokens,
 // expressed here as tenths of a micro-dollar per token. Use the maximum
 // Standard short-context cache-write rate for unknown uncached input.
 // Reasoning is included in output tokens.
 const units=(usage.input_tokens-cached)*200+cached*4+usage.output_tokens*400
 return Number.isSafeInteger(units)?Math.ceil(units/10):null
}
