import { getSg2SelectionRuntime } from '@/lib/platform/private-runtime'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const unavailable = (status: number) => Response.json({ error: 'Finder operation unavailable.' }, {
  status, headers: { 'Cache-Control': 'private, no-store', Vary: 'Authorization' },
})

export async function POST(request: Request) {
  try {
    const runtime = getSg2SelectionRuntime()
    if (runtime.provider !== 'clerk' || !runtime.finderDiscoveryPeer) return unavailable(404)
    // The verified peer receipt is tied to this exact request object.
    return await runtime.finderDiscoveryPeer(request)
  } catch { return unavailable(503) }
}
