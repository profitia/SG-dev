import { getSg2SelectionRuntime } from '@/lib/platform/private-runtime'

const unavailable = (status: number) => Response.json({ error: 'Finder operation unavailable.' }, {
  status, headers: { 'Cache-Control': 'private, no-store', Vary: 'Authorization' },
})

export async function receiveFinderDiscovery(request: Request) {
  try {
    const runtime = getSg2SelectionRuntime()
    if (runtime.provider !== 'clerk' || !runtime.finderDiscoveryPeer) return unavailable(404)
    // The verified peer receipt is tied to this exact request object.
    return await runtime.finderDiscoveryPeer(request)
  } catch { return unavailable(503) }
}
