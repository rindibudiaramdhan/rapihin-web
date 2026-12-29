import { createHmac } from 'node:crypto'

// Local substitute for an out-of-band delivery service. Never return it via HTTP.
export function localCode(key, challengeId) {
  const bytes = createHmac('sha256', key).update('otp:' + challengeId).digest()
  return String(bytes.readUInt32BE(0) % 1000000).padStart(6, '0')
}
