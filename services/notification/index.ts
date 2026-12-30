import { queueOtp } from './saga'

type Bindings = { SAGA_API_KEY?: string, NOTIFICATION_TOKEN?: string }

export default {
  async fetch(request: Request, env: Bindings) {
    const reply = (status: number) => new Response(null, { status })
    if (!env.NOTIFICATION_TOKEN || request.headers.get('Authorization') !== 'Bearer ' + env.NOTIFICATION_TOKEN) {
      return reply(403)
    }
    if (new URL(request.url).pathname !== '/v1/otp') return reply(404)
    if (request.method !== 'POST') return reply(405)
    if (request.headers.get('Content-Type') !== 'application/json') return reply(415)
    const body = await request.json().catch(() => null) as { phone?: unknown, code?: unknown } | null
    if (typeof body?.phone !== 'string' || !/^\+628\d{7,12}$/.test(body.phone) ||
        typeof body.code !== 'string' || !/^\d{6}$/.test(body.code)) return reply(400)

    const key = env.SAGA_API_KEY
    if (!key || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(key)) return reply(503)
    return reply(await queueOtp(key, body.phone, body.code) ? 202 : 503)
  },
}
