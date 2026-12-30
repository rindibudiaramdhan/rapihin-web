import { connect } from 'cloudflare:sockets'
import { smtp } from '../../../services/notification/smtp.mjs'

export default {
  async fetch(request, env) {
    if (request.headers.get('Authorization') !== 'Bearer ' + env.CHECK_TOKEN) return new Response(null, { status: 403 })
    return new Response(null, { status: await smtp(connect, env) ? 204 : 503 })
  },
}
