import test from 'node:test'
import assert from 'node:assert/strict'
import { isPreparedForecastPilotVisible as visible } from '../components/benchmark-finder/forecast-pilot-presentation.ts'
const development='https://dev-sg2.spendguru.app'
const exact='https://improved-zebra-r4jj9q55w56jcx9wx-3671.app.github.dev'
test('existing Development and precisely enabled private Brent shelf only',()=>{
  assert.equal(visible('clerk',false,development,false),true)
  assert.equal(visible('clerk',false,exact,true),true)
  assert.equal(visible('clerk',false,exact,false),false)
  for(const origin of [exact.replace('3671','3672'), exact.replace('improved-zebra','other'), 'https://staging-sg2.spendguru.app','http://localhost:3671'])assert.equal(visible('clerk',false,origin,true),false)
  for(const mode of ['legacy_demo','unavailable'])assert.equal(visible(mode,false,exact,true),false)
  assert.equal(visible('clerk',true,exact,true),false)
})
