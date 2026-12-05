import { readForecastFinderPreview } from '@/lib/platform/forecast-finder-preview-transport'
import type { NextRequest } from 'next/server'
import { createRuntimeForecastCurrentHandler } from '@/lib/forecast/current-operation-handlers'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const nativeGet = createRuntimeForecastCurrentHandler()
export const GET = (request: NextRequest) => readForecastFinderPreview(request) ?? nativeGet(request)
