import { isForecastFinderPreviewEnabled } from '@/lib/platform/forecast-finder-preview-transport'
import type { NextRequest } from 'next/server'
import { createRuntimeForecastRequestHandler } from '@/lib/forecast/request-operation-handlers'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
const nativePost = createRuntimeForecastRequestHandler()
export function POST(request: NextRequest) {
  if (isForecastFinderPreviewEnabled()) {
    return Response.json({ error: 'Forecast Finder preview is read only.' },
      { status: 405, headers: { 'cache-control': 'private, no-store' } })
  }
  return nativePost(request)
}
