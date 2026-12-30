import { connect } from 'cloudflare:sockets'
import notification from './index'
import { smtp } from './smtp.mjs'

export default {
  fetch(request, env) {
    return notification.fetch(request, env, message => smtp(connect, env, message))
  },
}
