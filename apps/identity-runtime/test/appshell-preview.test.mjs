import assert from 'node:assert/strict'
import { test } from 'node:test'
import { appShellPreviewAccountPath, createAppShellPreviewReader, readAppShellPreviewBinding } from '../dist/src/appshell-preview.js'
import { createHttpHandler } from '../dist/src/http-handler.js'

const now = Date.parse('2026-12-02T10:00:00.000Z')
const identityOrigin = 'https://identity.example.test'
const origin = 'https://dedicated-space-3001.app.github.dev'
const userId = '12345678-1111-2222-3333-123456789012'
const token = { Authorization: 'Bearer header.payload.signature' }
const binding = readAppShellPreviewBinding({ origin, userId })
const liveExpiry = new Date(now + 90000).toISOString()
const request = (init = { headers: token }, url = identityOrigin + appShellPreviewAccountPath) => new Request(url, init)

test('only an exact private Codespace origin and a single explicit user are admitted', () => {
  for (const invalid of ['https://*.app.github.dev', origin + '/other', 'http://localhost:3001', 'https://dedicated-space-3002.app.github.dev']) {
    assert.throws(() => readAppShellPreviewBinding({ ...binding, origin: invalid }))
  }
  assert.throws(() => readAppShellPreviewBinding({ ...binding, userId: 'everyone' }))
  assert.throws(() => readAppShellPreviewBinding({ ...binding, role: 'owner' }))
  assert.throws(() => readAppShellPreviewBinding({ origin }))
})

test('normal Identity exposes no Preview route without explicit binding', async () => {
  assert.equal((await createHttpHandler(null)(request())).status, 404)
})

test('the reader forwards only the bearer proof to exact-origin existing session verification', async () => {
  const calls = []
  const reader = createAppShellPreviewReader(identityOrigin, binding, { session: async proof => {
    calls.push(proof)
    return { status: 'authenticated', actor: { userId, expiresAt: liveExpiry } }
  } }, () => now)
  const response = await reader(request())
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('cache-control'), 'private, no-store')
  assert.deepEqual(await response.json(), { authenticated: true, userId, expiresAt: liveExpiry })
  assert.equal(calls.length, 1)
  assert.equal(calls[0].url, origin + '/v1/account')
  assert.deepEqual([...calls[0].headers], [['authorization', token.Authorization]])
})

test('foreign accounts, writes and cookie requests are rejected', async () => {
  let count = 0
  const session = async () => {
    count++
    return { status: 'authenticated', actor: { userId: '12345678-1111-2222-3333-123456789013', expiresAt: liveExpiry } }
  }
  const reader = createAppShellPreviewReader(identityOrigin, binding, { session }, () => now)
  assert.equal((await reader(request({ method: 'POST', headers: token }))).status, 405)
  assert.equal((await reader(request({ headers: { ...token, Cookie: 'session=x' } }))).status, 403)
  assert.equal((await reader(request({ headers: { ...token, Origin: origin } }))).status, 403)
  assert.equal((await reader(request({}, identityOrigin + appShellPreviewAccountPath + '?user=x'))).status, 404)
  assert.equal((await reader(request({}))).status, 401)
  assert.equal(count, 0)
  assert.equal((await reader(request())).status, 403)
  assert.equal(count, 1)
})

test('current session proofs can refresh under the same pairing, and revoked authority is refused', async () => {
  let clock = now
  let decision = { status: 'authenticated', actor: { userId, expiresAt: liveExpiry } }
  const reader = createAppShellPreviewReader(identityOrigin, binding, { session: async () => decision }, () => clock)

  assert.equal((await reader(request())).status, 200)
  clock = now + 90000
  assert.equal((await reader(request())).status, 403)

  const refreshedExpiry = new Date(clock + 60000).toISOString()
  decision = { status: 'authenticated', actor: { userId, expiresAt: refreshedExpiry } }
  const refreshed = await reader(request())
  assert.equal(refreshed.status, 200)
  assert.equal((await refreshed.json()).expiresAt, refreshedExpiry)

  decision = { status: 'unauthenticated' }
  assert.equal((await reader(request())).status, 401)
})
