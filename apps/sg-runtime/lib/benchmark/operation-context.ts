import { type NextRequest, type NextResponse } from 'next/server'
import type { Prisma } from '@prisma/client'
import { OPERATION_CONTRACT, OperationDenied, isOperationDenied, type OperationExecutor, type OperationInput } from '@profitia/platform-contracts/operation-context'
import { cognitionError, cognitionOk } from '@/lib/api/middleware'
import type { BenchmarkCandidate } from './contracts'
import { BenchmarkAppError } from './errors'
import { BenchmarkSelectionBodySchema, createBenchmarkSelectionHandlers } from './selection-handlers'
import { createFinderSelectionSourceWrite, type SelectionSourceAdmission } from './selection-source-write'

/** Source must admit the original HUMAN request for the expected organisation and candidate. */
export type AdmitBenchmarkSelectionSource = (
  request: Request,
  candidate: BenchmarkCandidate,
  organisationId: string,
) => Promise<SelectionSourceAdmission | null>

/** Host adapter. A dedicated deployment may provide its server-owned default;
 * explicit caller selection is still checked by the common membership/profile. */
export function createOperationBenchmarkSelectionHandlers(executor: OperationExecutor<Prisma.TransactionClient>, options: {
  defaultOrganisationId?: string
  admitSource?: AdmitBenchmarkSelectionSource
} = {}) {
  const { defaultOrganisationId, admitSource } = options
  if (defaultOrganisationId !== undefined && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(defaultOrganisationId)) {
    throw new TypeError('Valid server-owned default organisation required')
  }
  return createBenchmarkSelectionHandlers((handler, operation) => async (request: NextRequest): Promise<NextResponse> => {
    const expectedMethod = operation === 'benchmark.selection.read' ? 'GET' : 'POST'
    if (request.method !== expectedMethod) {
      const response = cognitionError('METHOD_NOT_ALLOWED', 'Method not allowed', 405)
      response.headers.set('Allow', expectedMethod)
      return response
    }
    const parameters = new URL(request.url).searchParams
    if (parameters.getAll('organisationId').length > 1) return cognitionError('OPERATION_DENIED', 'Operation unavailable', 400)
    const organisationId = parameters.get('organisationId') ?? defaultOrganisationId ?? null
    let payload: OperationInput['payload'] = null
    try { if (request.method === 'POST') payload = await request.clone().json() }
    catch { return cognitionError('VALIDATION_ERROR', 'Invalid JSON body', 400) }
    try {
      const input = { contractId: OPERATION_CONTRACT.id, contractVersion: OPERATION_CONTRACT.version,
        request, operation,
        organisationId, resourceId: `benchmark-selections:${organisationId ?? ''}`, payload,
      }
      if (admitSource && operation === 'benchmark.selection.write') {
        if (!defaultOrganisationId || organisationId !== defaultOrganisationId) throw new OperationDenied('ACCESS_BASIS_INVALID')
        const parsed = BenchmarkSelectionBodySchema.safeParse(payload)
        if (!parsed.success) throw new OperationDenied('CONTEXT_INVALID')
        const select = createFinderSelectionSourceWrite({
          admit: async (original, candidate) => {
            const admission = await admitSource(original, candidate, organisationId)
            return admission?.organisationId === organisationId ? admission : null
          },
          withCurrentWrite: async (original, write) => {
            const result = await executor.execute({ ...input, request: original }, async (context, transaction) => {
              if (context.actorKind !== 'HUMAN') throw new OperationDenied('ACCESS_BASIS_INVALID')
              const saved = await write({
                actorId: context.subjectUserId ?? context.actorId,
                organisationId: context.organisationId ?? '',
              }, transaction)
              return cognitionOk(saved, 201)
            })
            return result.value
          },
        })
        return await select(request, parsed.data.candidate)
      }
      const result = await executor.execute(input, async (context, transaction) => {
        const response = await handler({ orgId: context.organisationId!, userId: context.subjectUserId ?? context.actorId, requestId: context.correlationId, transaction }, request)
        if (!response.ok) throw new OperationDenied(response.status === 400 ? 'CONTEXT_INVALID' : 'POLICY_UNAVAILABLE')
        return response
      })
      return result.value
    } catch (error) {
      if (error instanceof BenchmarkAppError) {
        if (error.code === 'OPERATION_DENIED') return cognitionError('OPERATION_DENIED', 'Operation unavailable', 403)
        const response = cognitionError(error.status === 429 ? 'RATE_LIMITED' : 'OPERATION_DENIED', 'Benchmark metadata unavailable', error.status === 429 ? 429 : 503)
        if (error.status === 429 && error.retryAfter) response.headers.set('Retry-After', error.retryAfter)
        return response
      }
      const code = isOperationDenied(error) ? error.reasonCode : 'POLICY_UNAVAILABLE'
      const status = code === 'UNVERIFIED_IDENTITY' ? 401 : ['AUDIT_UNAVAILABLE', 'POLICY_UNAVAILABLE'].includes(code) ? 503 : code === 'CONTEXT_INVALID' ? 400 : 403
      return cognitionError('OPERATION_DENIED', 'Operation unavailable', status)
    }
  })
}
