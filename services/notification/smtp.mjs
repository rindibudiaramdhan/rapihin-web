import { mailbox } from '../../packages/contracts/mailbox.mjs'

const encoder = new TextEncoder()
const base64 = text => btoa(String.fromCharCode(...encoder.encode(text)))
// Single SMTP transaction. Never log provider responses, credentials or message data.
export async function smtp(connect, env, message) {
  const { MAIL_USERNAME: user, MAIL_PASSWORD: password, MAIL_FROM_ADDRESS: from } = env
  if (!mailbox(user) || !mailbox(from) || !password ||
      (message && (!mailbox(message.email) || !/^\d{6}$/.test(message.code)))) return false
  let socket, reader, writer, timer
  const decoder = new TextDecoder()
  async function expect(status, command) {
    if (command) await writer.write(encoder.encode(command + '\r\n'))
    let buffer = ''
    while (buffer.length < 16384) {
      const { value, done } = await reader.read()
      if (done) throw new Error('SMTP closed')
      buffer += decoder.decode(value, { stream: true })
      if (!buffer.endsWith('\r\n')) continue
      const lines = buffer.slice(0, -2).split('\r\n')
      if (lines.some(line => !line.startsWith(status + '-') && !line.startsWith(status + ' '))) {
        throw new Error('SMTP rejected')
      }
      if (lines.at(-1).startsWith(status + ' ')) return
    }
    throw new Error('SMTP response too long')
  }
  async function exchange() {
    socket = connect({ hostname: 'smtp.gmail.com', port: 587 }, { secureTransport: 'starttls' })
    reader = socket.readable.getReader()
    writer = socket.writable.getWriter()
    await expect(220)
    await expect(250, 'EHLO rapih.in')
    await expect(220, 'STARTTLS')
    reader.releaseLock()
    writer.releaseLock()
    socket = socket.startTls()
    reader = socket.readable.getReader()
    writer = socket.writable.getWriter()
    await expect(250, 'EHLO rapih.in')
    await expect(235, 'AUTH PLAIN ' + base64('\0' + user + '\0' + password))
    if (!message) return true
    await expect(250, 'MAIL FROM:<' + from + '>')
    await expect(250, 'RCPT TO:<' + message.email + '>')
    await expect(354, 'DATA')
    await expect(250, [
      'From: rapih.in <' + from + '>', 'To: <' + message.email + '>',
      'Subject: Kode verifikasi rapih.in', 'Date: ' + new Date().toUTCString(),
      'Message-ID: <' + crypto.randomUUID() + '@rapih.in>', 'Content-Type: text/plain; charset=UTF-8', '',
      'Kode OTP rapih.in Anda adalah ' + message.code + '. Berlaku 5 menit.',
      'Jangan bagikan kode ini kepada siapa pun.', '.',
    ].join('\r\n'))
    return true
  }
  try {
    return await Promise.race([exchange(), new Promise(resolve => {
      timer = setTimeout(() => resolve(false), 7500)
    })])
  } catch {
    return false
  } finally {
    clearTimeout(timer)
    if (socket) void socket.close().catch(() => {})
  }
}
