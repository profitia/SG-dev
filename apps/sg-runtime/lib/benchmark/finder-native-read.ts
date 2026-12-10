import type { Prisma } from '@prisma/client'
import { OPERATION_CONTRACT, OperationDenied, isOperationDenied, type OperationExecutor } from '@profitia/platform-contracts/operation-context'
import { cognitionError, cognitionOk, privateApiResponse } from '@/lib/api/middleware'
import { marketAnalyticsResourceId, marketPreviewResourceId } from '../platform/market-preview'
import { BenchmarkAppError } from './errors'
import { getSavedBenchmarks } from './service'
import type { BenchmarkAnalyticsSeriesResult, BenchmarkPreviewResult, BenchmarkRangePreset } from './contracts'
import type { FinderPeerInvocation } from './finder-peer-operation'

type Executor = OperationExecutor<Prisma.TransactionClient>
type MarketSelection = Readonly<{ seriesName: string; range: BenchmarkRangePreset }>
type ReadPort<T> = Readonly<{ executor: Executor; read: (selection: MarketSelection) => Promise<T> }>
type NativeFinderRead = Readonly<{
  selection: Executor
  preview: ReadPort<BenchmarkPreviewResult>
  analytics: ReadPort<BenchmarkAnalyticsSeriesResult>
}>

const failure = (status: number) => privateApiResponse(cognitionError('OPERATION_DENIED', 'Operation unavailable.', status))

/** Reuses the native operation decisions and projections with the original
 * transport Request. No acquisition, persistence or provider port enters here. */
export function createFinderNativeReadExecution(runtime: NativeFinderRead) {
  return async (input: FinderPeerInvocation): Promise<Response> => {
    const { request, organisationId } = input
    const contract = { contractId: OPERATION_CONTRACT.id, contractVersion: OPERATION_CONTRACT.version, organisationId, request }
    try {
      if (input.operation === 'selection-read') {
        const { value } = await runtime.selection.execute({
          ...contract, operation: 'benchmark.selection.read', resourceId: `benchmark-selections:${organisationId}`, payload: null,
        }, async (scope, transaction) => {
          if (scope.organisationId !== organisationId) throw new OperationDenied('RESOURCE_SCOPE_MISMATCH')
          return cognitionOk({ items: await getSavedBenchmarks(scope.organisationId, transaction) })
        })
        return privateApiResponse(value)
      }
      if (input.operation === 'market-preview' || input.operation === 'market-analytics') {
        const rawData = input.operation === 'market-analytics'
        const selected = input.input
        const { executor, read } = rawData ? runtime.analytics : runtime.preview
        const resourceId = rawData ? marketAnalyticsResourceId(selected.seriesName) : marketPreviewResourceId(selected.seriesName)
        const { value } = await executor.execute({
          ...contract, operation: 'knowledge.read', resourceId, payload: selected,
        }, async () => cognitionOk(await read(selected)))
        return privateApiResponse(value)
      }
      return failure(404)
    } catch (error) {
      if (error instanceof BenchmarkAppError) return privateApiResponse(cognitionError(error.code, error.message, error.status))
      const code = isOperationDenied(error) ? error.reasonCode : 'POLICY_UNAVAILABLE'
      return failure(code === 'UNVERIFIED_IDENTITY' ? 401 : ['AUDIT_UNAVAILABLE', 'POLICY_UNAVAILABLE'].includes(code) ? 503 : code === 'CONTEXT_INVALID' ? 400 : 403)
    }
  }
}
