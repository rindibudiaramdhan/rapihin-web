import { createServer } from 'vite'
import { pathToFileURL } from 'node:url'
import { startApi } from './dev-api.mjs'

export async function startAuth(options) {
  const worker = await startApi(options)
  let vite
  async function stop() {
    try { await vite?.close() } finally { await worker.stop() }
  }
  try {
    vite = await createServer({
      mode: 'auth',
      server: { host: '127.0.0.1', port: 5173, strictPort: true },
    })
    await vite.listen()
    return { stop }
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
