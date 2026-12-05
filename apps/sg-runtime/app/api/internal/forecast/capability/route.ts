import { readForecastFinderPreview } from '@/lib/platform/forecast-finder-preview-transport'
import type { NextRequest } from 'next/server'
import { createRuntimeForecastReadinessHandler } from '@/lib/forecast/readiness-operation-handlers'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const nativeGet = createRuntimeForecastReadinessHandler('capability')
export const GET = (request: NextRequest) => readForecastFinderPreview(request) ?? nativeGet(request)
