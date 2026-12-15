import { type NextRequest, type NextResponse } from 'next/server'
import type { Prisma } from '@prisma/client'
import type { CognitionAuthContext } from '@/lib/api/middleware'
import { z } from 'zod'

import { getSavedBenchmarks, selectBenchmark } from '@/lib/benchmark/service'
import { BenchmarkAppError } from '@/lib/benchmark/errors'
import { withCognitionAuth, parseJsonBody, cognitionError, cognitionOk } from '@/lib/api/middleware'

export interface BenchmarkSelectionAuth extends CognitionAuthContext { transaction?: Prisma.TransactionClient }
type SelectionHandler = (auth: BenchmarkSelectionAuth, request: NextRequest) => Promise<NextResponse>
type SelectionAuthWrapper = (handler: SelectionHandler, operation: 'benchmark.selection.read' | 'benchmark.selection.write') => (request: NextRequest) => Promise<NextResponse>

const CandidateSchema = z.object({
  candidateId: z.string().min(1),
  displayName: z.string().min(1),
  description: z.string().nullable(),
  provider: z.object({
    providerCode: z.literal('MACROBOND'),
    displayName: z.string().min(1),
  }),
  providerSeries: z.object({
    provider: z.object({
      providerCode: z.literal('MACROBOND'),
      displayName: z.string().min(1),
    }),
    providerSeriesId: z.string().min(1),
    providerSeriesKey: z.string().nullable().optional(),
  }),
  frequency: z.string().nullable(),
  currency: z.string().nullable(),
  unit: z.string().nullable(),
  source: z.string().nullable(),
  region: z.string().nullable(),
})

export const BenchmarkSelectionBodySchema = z.object({
  candidate: CandidateSchema,
})

const peerProvider = CandidateSchema.shape.provider.strict()
const PeerSelectionBody = BenchmarkSelectionBodySchema.extend({
  candidate: CandidateSchema.extend({
    provider: peerProvider,
    providerSeries: CandidateSchema.shape.providerSeries.extend({ provider: peerProvider }).strict(),
  }).strict(),
}).strict()

export function readPeerBenchmarkSelection(input: unknown) {
  return PeerSelectionBody.parse(input)
}

export function createBenchmarkSelectionHandlers(withAuth: SelectionAuthWrapper = withCognitionAuth) {
  const GET = withAuth(async (auth) => {
    try {
      const items = await getSavedBenchmarks(auth.orgId, auth.transaction)
      return cognitionOk({ items })
    } catch (error) {
      if (error instanceof BenchmarkAppError) {
        return cognitionError(error.code, error.message, error.status, auth.requestId)
      }
      return cognitionError('INTERNAL_ERROR', 'Loading saved benchmarks failed.', 500, auth.requestId)
    }
  }, 'benchmark.selection.read')

  const POST = withAuth(async (auth, request: NextRequest) => {
    const parsed = await parseJsonBody(request, BenchmarkSelectionBodySchema)
    if (!parsed.ok) {
      return cognitionError('VALIDATION_ERROR', parsed.message, 400, auth.requestId)
    }

    try {
      const saved = await selectBenchmark({
        organizationId: auth.orgId,
        userId: auth.userId,
        candidate: parsed.data.candidate,
      }, auth.transaction)
      return cognitionOk(saved, 201)
    } catch (error) {
      if (error instanceof BenchmarkAppError) {
        return cognitionError(error.code, error.message, error.status, auth.requestId)
      }
      return cognitionError('INTERNAL_ERROR', 'Saving benchmark selection failed.', 500, auth.requestId)
    }
  }, 'benchmark.selection.write')
  return { GET, POST }
}
