import {readBenchmarkOpening,benchmarkOpeningResourceId,assertBenchmarkOpeningPublication,type BenchmarkOpening,type BenchmarkOpeningReceipt,type BenchmarkOpeningAdoption,type OperationContext,type OperationId} from '../../src/operation-context.mjs'
import {createPrivateOperationHost} from '../../src/private-operation-host.mjs'
const value:BenchmarkOpening=readBenchmarkOpening({openingId:'finder_aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',seriesId:'bls_wpu101504',range:'ALL'})
const resource:string=benchmarkOpeningResourceId(value)
const operation:OperationId='benchmark.history.open'
const adoption:BenchmarkOpeningAdoption={contractVersion:'1.0.0'}
declare const receipt:BenchmarkOpeningReceipt,context:OperationContext
assertBenchmarkOpeningPublication({receipt,context,verifiedVersion:'revision:2',storedVersion:'revision:2'})
type HostOptions=Parameters<typeof createPrivateOperationHost>[0]
declare const base:Omit<HostOptions,'benchmarkOpening'>
createPrivateOperationHost({...base,benchmarkOpening:adoption})
// @ts-expect-error unknown adoption does not enable another contract
const wrong:BenchmarkOpeningAdoption={contractVersion:'2.0.0'}
// @ts-expect-error no caller ALLOW or actor in the closed opening input
const input:BenchmarkOpening={...value,actorId:'caller'}
void [resource,operation,wrong,input]
