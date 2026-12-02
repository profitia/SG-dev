import assert from 'node:assert/strict'
import { test } from 'node:test'
import { appShellPreviewHeader } from '../dist/src/appshell-preview.js'
import { createSessionBoundary } from '../dist/src/session-boundary.js'
import { createHttpHandler } from '../dist/src/http-handler.js'
import { fixture, ids } from './fixtures.mjs'

const origin = 'https://dedicated-space-3001.app.github.dev'
const previewEnvironment = {
  RENDER_SERVICE_ID: 'srv-dbcse6jrjlhs73eib3sg',
  IDENTITY_APPSHELL_PREVIEW_BINDING: JSON.stringify({ origin, userId: ids.a }),
}
const headers = { [appShellPreviewHeader]: '1', Authorization: 'Bearer header.payload.signature' }

function prepare(env = previewEnvironment) {
  const f = fixture({ party: origin })
  const boundary = createSessionBoundary({
    configuration: f.config, client: f.client, authority: f.authority, now: () => f.now, previewEnvironment: env,
  })
  return { f, boundary, handle: createHttpHandler(boundary) }
}

test('existing session endpoint verifies one exact private origin and one existing account', async () => {
  const { f, handle } = prepare()
  const check = () => handle(f.request('/v1/session', 'GET', undefined, headers))
  const ok = await check()
  assert.equal(ok.status, 200)
  assert.deepEqual(await ok.json(), { authenticated: true })
  assert.equal(ok.headers.get('cache-control'), 'private, no-store')
  f.user = 'b'
  assert.equal((await check()).status, 401)
  f.user = 'a'
  f.party = 'https://other.example.test'
  assert.equal((await check()).status, 401)
})

test('normal sessions keep their own origin and the opt-in can be revoked', async () => {
  for (const env of [{}, { ...previewEnvironment, RENDER_SERVICE_ID: 'another-service' },
    { ...previewEnvironment, IDENTITY_APPSHELL_PREVIEW_BINDING: JSON.stringify({ origin: 'https://*.app.github.dev', userId: ids.a }) }]) {
    const { f, handle } = prepare(env)
    assert.equal((await handle(f.request('/v1/session', 'GET', undefined, headers))).status, 401)
    const calls = f.calls.length
    f.party = f.config.origin
    assert.equal((await handle(f.request())).status, 200)
    assert.ok(f.calls.length > calls)
  }
})

test('Preview does not admit cookie, cross-origin or write requests', async () => {
  const { f, handle } = prepare()
  assert.equal((await handle(f.request('/v1/session','GET',undefined,{...headers,Cookie:'session=example'}))).status, 401)
  assert.equal((await handle(f.request('/v1/session','GET',undefined,{...headers,Origin:origin}))).status, 403)
  assert.equal((await handle(f.request('/v1/session','POST',{},headers))).status, 405)
  assert.equal((await handle(f.request('/v1/flows','POST',{targetId:'sg2',routeKey:'home',flow:'login'},headers))).status, 401)
  assert.equal(f.calls.length, 0)
})

test('the same pairing honors expiration, fresh proofs and provider revocation', async () => {
  const { f, handle } = prepare()
  const check = () => handle(f.request('/v1/session','GET',undefined,headers))
  f.bindingExpired = true
  assert.equal((await check()).status, 401)
  f.bindingExpired = false
  f.now += 60000
  assert.equal((await check()).status, 200)
  f.sessionStatus = 'revoked'
  assert.equal((await check()).status, 401)
})
