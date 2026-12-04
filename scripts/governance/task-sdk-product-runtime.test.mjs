import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import test from 'node:test'
import {isBoundProductSdkReader} from './task-sdk-product-runtime.mjs'

const digest = value => createHash('sha256').update(value).digest('hex')
const reader = 'apps/architecture-lab/private-recurring-source.mjs'
const knowledge = 'apps/architecture-lab/knowledge-source.mjs'
const untrusted = 'apps/sg-runtime/lib/candidate.mjs'
const source = 'verified Git bytes'
const inputs = {[reader]: digest(source), [knowledge]: digest(source), [untrusted]: digest(source)}
const frozen = {changes: [], record: {inputs}}

test('canonical source readers use the task view only with unchanged, verified bytes', () => {
  assert(isBoundProductSdkReader(reader, frozen, () => source))
  assert(isBoundProductSdkReader(knowledge, frozen, () => source))
  assert(!isBoundProductSdkReader(reader, frozen, () => 'different working-tree bytes'))
  assert(!isBoundProductSdkReader(reader, {...frozen, changes: [{path: reader}]}, () => source))
  assert(!isBoundProductSdkReader(untrusted, frozen, () => source))
})
