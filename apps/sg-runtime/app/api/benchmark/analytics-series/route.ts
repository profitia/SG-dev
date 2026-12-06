import { readForecastFinderPreview } from '@/lib/platform/forecast-finder-preview-transport'
import type { NextRequest } from 'next/server'
import { createRuntimeBenchmarkAnalyticsHandler } from '@/lib/benchmark/analytics-handlers'

export const dynamic = 'force-dynamic'

const nativeGet = createRuntimeBenchmarkAnalyticsHandler()
export const GET = (request: NextRequest) => readForecastFinderPreview(request) ?? nativeGet(request)
