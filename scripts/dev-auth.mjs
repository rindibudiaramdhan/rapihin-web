import { createServer } from 'vite'
import { createServer as createSocket } from 'node:net'
import { once } from 'node:events'
import { pathToFileURL } from 'node:url'
import { startApi } from './dev-api.mjs'

export async function startAuth(options = {}) {
  let port = 5173
  if (options.bindings?.APP_ENV === 'test') {
    const socket = createSocket().listen(0, '127.0.0.1')
    await once(socket, 'listening')
    port = socket.address().port
    socket.close()
    await once(socket, 'close')
    options = { ...options, port: 0, bindings: {
      ...options.bindings, LOCAL_TEST_ORIGIN: 'http://127.0.0.1:' + port,
    } }
  }
  const worker = await startApi(options)
  let vite
  async function stop() {
    try { await vite?.close() } finally { await worker.stop() }
  }
  try {
    vite = await createServer({
      mode: options.bindings?.APP_ENV === 'test' ? 'test' : 'development',
      server: { host: '127.0.0.1', port, strictPort: true,
        proxy: { '^/api(?:/|\\?|$)': 'http://127.0.0.1:' + worker.port } },
    })
    await vite.listen()
    return { stop, origin: new URL(vite.resolvedUrls.local[0]).origin }
  } catch (error) {
    await stop()
    throw error
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { stop } = await startAuth()
  console.log('Autentikasi lokal http://127.0.0.1:5173/customer/login')
  process.once('SIGINT', stop)
  process.once('SIGTERM', stop)
}
