// Saga accepts one text message per request. Never retry an ambiguous send.
export async function queueOtp(apiKey: string, phone: string, code: string) {
  try {
    const response = await fetch('https://api.saga-gateway.id/whatsapp/send', {
      method: 'POST',
      // workerd supports manual redirects. Reject 3xx below without forwarding the bearer token.
      redirect: 'manual',
      signal: AbortSignal.timeout(6000),
      headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'text', to: phone.slice(1),
        text: `Kode OTP rapih.in Anda adalah ${code}. Berlaku 5 menit. Jangan bagikan kode ini kepada siapa pun.`,
      }),
    })
    if (response.status !== 200) return false
    const result = await response.json() as { message?: string }
    return result?.message === 'Message sent successfully'
  } catch {
    // Upstream bodies and exceptions may contain credentials or message text.
    return false
  }
}
