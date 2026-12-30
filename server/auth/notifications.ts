import type { LocalBindings } from '../db/local'

// Deterministic fixtures only run against the isolated test database.
export const testDelivery = (env: LocalBindings) =>
  env.APP_ENV === 'test' && !env.NOTIFICATIONS && !env.NOTIFICATION_TOKEN

export type NotificationBindings = Pick<LocalBindings, 'NOTIFICATIONS' | 'NOTIFICATION_TOKEN'>

export async function sendOtp(env: NotificationBindings, value: string, code: string, channel: 'phone' | 'email' = 'phone') {
  if (!env.NOTIFICATIONS || !env.NOTIFICATION_TOKEN) return false
  try {
    const response = await env.NOTIFICATIONS.fetch(new Request('https://notification.internal/v1/otp', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + env.NOTIFICATION_TOKEN, 'Content-Type': 'application/json' },
      body: JSON.stringify({ [channel]: value, code }),
      signal: AbortSignal.timeout(8000),
    }))
    return response.status === 202
  } catch {
    return false
  }
}
