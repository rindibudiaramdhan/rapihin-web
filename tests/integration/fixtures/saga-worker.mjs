import { queueOtp } from '../../../services/notification/saga'

// Keep the native workerd fetch implementation, but only contact the loopback fixture.
const nativeFetch = globalThis.fetch
export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname
    globalThis.fetch = (url, options) => {
      if (url !== 'https://api.saga-gateway.id/whatsapp/send') throw new Error('Unexpected endpoint')
      return nativeFetch(env.STUB + path, options)
    }
    try {
      const queued = await queueOtp('test-only', '+628000000000', '000000')
      return Response.json({ queued })
    } finally {
      globalThis.fetch = nativeFetch
    }
  },
}
