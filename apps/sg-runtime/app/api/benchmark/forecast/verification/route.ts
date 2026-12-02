import { readForecastFinderPreview } from '@/lib/platform/forecast-finder-preview-transport'
import type { NextRequest } from 'next/server'
import { createRuntimeForecastVerificationHandler } from '@/lib/forecast/verification-operation-handlers'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const nativeGet = createRuntimeForecastVerificationHandler()
export const GET = (request: NextRequest) => readForecastFinderPreview(request) ?? nativeGet(request)
