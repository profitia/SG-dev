import assert from 'node:assert/strict'
import { test } from 'node:test'
import { appShellPreviewRoute, readAppShellPreview, readPreviewAccount } from '../lib/platform/appshell-preview'

const now = Date.parse('2026-12-02T10:00:00.000Z')
const origin = 'https://dedicated-space-3001.app.github.dev'
const env = {
  APP_ENV: 'development', TASK_ENVIRONMENT: 'development', TARGET_ENVIRONMENT: 'development',
  NODE_ENV: 'development', CODESPACES: 'true', CODESPACE_NAME: 'dedicated-space',
  PROFITIA_APPSHELL_PREVIEW_ENABLED: 'true', PROFITIA_APPSHELL_PREVIEW_PUBLISHABLE_KEY: 'pk_test_fixture',
}
const account = { authenticated: true, userId: '12345678-1111-2222-3333-123456789012', expiresAt: new Date(now + 60000).toISOString() }
const authorization = 'Bearer header.payload.signature'

test('Preview is opt-in and limited to the local Development Codespace', () => {
  assert.equal(readAppShellPreview({}), null)
  assert.equal(readAppShellPreview(env)?.origin, origin)
  for (const change of [{ TARGET_ENVIRONMENT: 'staging' }, { NODE_ENV: 'production' }, { CODESPACES: 'false' },
    { RENDER_SERVICE_ID: 'not-local' }, { CODESPACE_NAME: '../../other' }]) {
    assert.throws(() => readAppShellPreview({ ...env, ...change }))
  }
})

test('only the existing AppShell routes and account read are available in Preview', () => {
  for (const route of ['/pl', '/en/dashboard', '/api/account']) assert.ok(appShellPreviewRoute(route, 'GET'))
  for (const [route, method] of [['/api/account', 'POST'], ['/pl/register', 'GET'],
    ['/api/account/organisation-access', 'POST'], ['/pl/dashboard/benchmark-finder', 'GET'],
    ['/appshell-preview.page/pl', 'GET'], ['/_next/image', 'GET'], ['/_next/static/../../api/account', 'GET']]) {
    assert.equal(appShellPreviewRoute(route, method), null)
  }
})

test('the local account read sends the bearer only to the pinned Identity endpoint', async () => {
  const calls: [RequestInfo | URL, RequestInit | undefined][] = []
  const transport: typeof fetch = async (target, options) => {
    calls.push([target, options])
    return Response.json(account)
  }
  const request = new Request('http://localhost:3001/api/account', { headers: { Host: new URL(origin).host, Authorization: authorization } })
  const response = await readPreviewAccount(request, readAppShellPreview(env)!, { transport, now: () => now })
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { ...account, assistantAvatar: null, salutation: null })
  assert.equal(String(calls[0][0]), 'https://identity-runtime-development.onrender.com/v1/previews/appshell/account')
  assert.deepEqual(calls[0][1]?.headers, { authorization })
  assert.equal(calls[0][1]?.redirect, 'error')
  assert.equal(calls[0][1]?.credentials, 'omit')
})

test('foreign origins, cookies, missing bearer and writes are refused before transport', async () => {
  const transport: typeof fetch = async () => assert.fail('transport was invoked')
  for (const [request, expected] of [
    [new Request('https://other.example.test/api/account', { headers: { Authorization: authorization } }), 403],
    [new Request(origin + '/api/account', { headers: { Authorization: authorization, Cookie: 'session=x' } }), 403],
    [new Request(origin + '/api/account'), 401],
    [new Request(origin + '/api/account', { method: 'POST', headers: { Authorization: authorization } }), 405],
  ] as const) {
    assert.equal((await readPreviewAccount(request, readAppShellPreview(env)!, { transport })).status, expected)
  }
})
