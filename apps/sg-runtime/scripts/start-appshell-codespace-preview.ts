import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import next from 'next'
import { appShellPreviewRoute, readAppShellPreview, readPreviewAccount } from '../lib/platform/appshell-preview'

async function start() {
  const preview = readAppShellPreview()
  if (!preview) throw Error('APPSHELL_PREVIEW_CONFIGURATION_REQUIRED')
  const host = new URL(preview.origin).host
  const bind = 'localhost'
  const port = 3001
  const loopback = `http://${bind}:${port}`
  const allowedHosts = new Set([host, `${bind}:${port}`, `127.0.0.1:${port}`, `[::1]:${port}`])
  const dir = fileURLToPath(new URL('../', import.meta.url))
  const app = next({ dev: true, dir, hostname: bind, port, customServer: true })
  const handle = app.getRequestHandler()
  const upgrade = app.getUpgradeHandler()
  await app.prepare()
  const server = createServer(async (request, response) => {
    response.setHeader('Cache-Control', 'private, no-store')
    const method = request.method ?? ''
    const raw = request.url ?? ''
    if (!allowedHosts.has(request.headers.host ?? '') || !raw.startsWith('/') || raw.startsWith('//')) {
      response.writeHead(403).end()
      return
    }
    const url = new URL(loopback + raw)
    const target = appShellPreviewRoute(url.pathname, method)
    if (!target || url.pathname !== raw.split('?')[0]) {
      response.writeHead(403).end()
      return
    }
    if (target === '/') {
      response.writeHead(307, { Location: '/pl/dashboard' }).end()
      return
    }
    try {
      if (target === '/api/account') {
        const headers = new Headers()
        // Cookies stop at the private port. The account read only uses its bearer.
        for (const name of ['host', 'authorization', 'origin', 'sec-fetch-site']) {
          const value = request.headers[name]
          if (typeof value === 'string') headers.set(name, value)
        }
        const controller = new AbortController()
        response.on('close', () => controller.abort())
        const result = await readPreviewAccount(new Request(url, { method, headers, signal: controller.signal }), preview)
        response.writeHead(result.status, Object.fromEntries(result.headers)).end(await result.text())
        return
      }
      request.url = target + url.search
      await handle(request, response)
    } catch {
      if (!response.headersSent) response.writeHead(503)
      response.end()
    }
  })
  server.on('upgrade', (request, socket, head) => {
    if (!allowedHosts.has(request.headers.host ?? '') || request.url?.split('?')[0] !== '/_next/webpack-hmr') {
      socket.destroy()
      return
    }
    void upgrade(request, socket, head).catch(() => socket.destroy())
  })
  server.listen(port, bind, () => console.log(`AppShell Preview listening on ${loopback}`))
}

void start().catch(() => {
  console.error('AppShell Preview startup failed')
  process.exitCode = 1
})
