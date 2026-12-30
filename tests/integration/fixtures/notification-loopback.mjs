import { env } from 'cloudflare:workers'
import notification from '../../../services/notification/worker.mjs'

// Only this test Worker intercepts the outbound Saga request. Never fall back to the network.
const send = globalThis.fetch
globalThis.fetch = (url, options) => {
  if (url !== 'https://api.saga-gateway.id/whatsapp/send' || options?.redirect !== 'manual' ||
      !/^\d{1,5}$/.test(env.MOCK_PORT)) throw new Error('Unexpected Saga request')
  return send('http://127.0.0.1:' + env.MOCK_PORT + '/whatsapp/send', options)
}

export default notification
