import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { createServer } from 'node:http'

export async function startSagaInbox(recipient) {
  const apiKey = randomUUID()
  let deliveries = 0
  let otp
  const server = createServer(async (req, res) => {
    if (req.method !== 'POST' || req.url !== '/whatsapp/send' ||
        req.headers.authorization !== 'Bearer ' + apiKey ||
        req.headers['content-type'] !== 'application/json') {
      res.writeHead(403).end()
      return
    }
    try {
      let body = ''
      for await (const chunk of req) {
        body += chunk
        if (body.length > 2048) throw new Error('Payload terlalu besar')
      }
      const message = JSON.parse(body)
      const codes = typeof message.text === 'string' && message.text.match(/\b\d{6}\b/g)
      if (message.type !== 'text' || message.to !== recipient || codes?.length !== 1) {
        res.writeHead(400).end()
        return
      }
      deliveries++
      otp = codes[0]
      res.writeHead(200, { 'Content-Type': 'application/json' })
        .end(JSON.stringify({ message: 'Message sent successfully' }))
    } catch {
      res.writeHead(400).end()
    }
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  return {
    provider: { port: server.address().port, apiKey },
    takeCode() {
      assert.equal(deliveries, 1, 'Harus ada tepat satu pesan WhatsApp')
      assert.ok(otp, 'Pesan belum diterima atau sudah dibaca')
      const code = otp
      otp = undefined
      return code
    },
    get deliveries() { return deliveries },
    async stop() {
      server.close()
      server.closeAllConnections()
      await once(server, 'close')
    },
  }
}
