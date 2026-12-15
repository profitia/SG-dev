import type { Prisma } from '@prisma/client'
import type { BenchmarkCandidate, SavedBenchmark } from './contracts'
import { BenchmarkAppError } from './errors'
import { fetchMacrobondEntityMetadata } from './macrobond'
import { runWithBenchmarkProviderScope, type BenchmarkProviderPorts } from './provider-scope'
import { saveBenchmarkSelection } from './repository'

type CurrentSelectionAccess = Readonly<{ actorId: string; organisationId: string }>
export type SelectionSourceAdmission = CurrentSelectionAccess & Readonly<{ seriesId: string; providerPorts: BenchmarkProviderPorts }>

function denied(): never {
  throw new BenchmarkAppError('OPERATION_DENIED', 'Benchmark selection unavailable.', 403)
}

/** Use the admitted Source outside the write transaction. The write host must
 * then return the current access context in the native transaction it opened. */
export function createFinderSelectionSourceWrite<Result>(options: {
  admit: (request: Request, candidate: BenchmarkCandidate) => Promise<SelectionSourceAdmission | null>
  withCurrentWrite: (request: Request, write: (access: CurrentSelectionAccess, transaction: Prisma.TransactionClient) => Promise<SavedBenchmark>) => Promise<Result>
  persist?: typeof saveBenchmarkSelection
}) {
  const persist = options.persist ?? saveBenchmarkSelection
  return async (request: Request, input: BenchmarkCandidate) => {
    const candidate = structuredClone(input)
    const seriesId = candidate.providerSeries.providerSeriesId
    const admission = await options.admit(request, candidate)
    if (!admission?.actorId || !admission.organisationId || admission.seriesId !== seriesId
      || candidate.provider.providerCode !== 'MACROBOND' || candidate.providerSeries.provider.providerCode !== 'MACROBOND') denied()
    const { actorId, organisationId, providerPorts } = admission
    const metadata = await runWithBenchmarkProviderScope(providerPorts, () => fetchMacrobondEntityMetadata(seriesId))
    return options.withCurrentWrite(request, (access, transaction) => {
      if (access.actorId !== actorId || access.organisationId !== organisationId) denied()
      return persist({ userId: actorId, organizationId: organisationId, candidate, metadata }, transaction)
    })
  }
}
