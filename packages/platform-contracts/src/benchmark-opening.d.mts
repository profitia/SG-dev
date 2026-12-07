import type {OperationContext} from './operation-context.mjs'
export declare const BENCHMARK_OPENING_CONTRACT:Readonly<{id:'profitia.benchmark-history-opening';version:'1.0.0'}>
export declare const BENCHMARK_OPENING_OPERATION:'benchmark.history.open'
export declare const BENCHMARK_OPENING_PROJECTION:'benchmark-opening-receipt-v1'
export interface BenchmarkOpening {readonly openingId:string;readonly seriesId:string;readonly range:'1M'|'3M'|'6M'|'1Y'|'3Y'|'5Y'|'ALL'}
export interface BenchmarkOpeningReceipt {readonly actorId:string;readonly organisationId:string;readonly seriesId:string;readonly openingId:string;readonly runId:string}
export interface BenchmarkOpeningAdoption {readonly contractVersion:'1.0.0'}
export declare function readBenchmarkOpening(value:unknown):Readonly<BenchmarkOpening>
export declare function benchmarkOpeningResourceId(value:BenchmarkOpening):string
export declare function assertBenchmarkOpeningReceipt(value:unknown,context:Readonly<OperationContext>):BenchmarkOpeningReceipt
/** Data lineage validation only, within a separately executed fresh native read. */
export declare function assertBenchmarkOpeningPublication(value:{receipt:BenchmarkOpeningReceipt;context:Readonly<OperationContext>;verifiedVersion:string|null;storedVersion:string|null}):void
export declare function benchmarkOpeningSourceDigest():Promise<string>
