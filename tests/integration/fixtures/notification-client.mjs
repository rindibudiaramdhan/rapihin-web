import { sendOtp } from '../../../server/auth/notifications'

export default {
  async fetch(request, env) {
    const sent = await sendOtp(env, '+628000000000', '000000')
    return Response.json({ sent })
  },
}
