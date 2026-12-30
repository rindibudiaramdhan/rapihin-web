import test from 'node:test'
import assert from 'node:assert/strict'
import { smtp } from '../../services/notification/smtp.mjs'

const env = { MAIL_USERNAME: 'qa@example.test', MAIL_PASSWORD: 'fixture', MAIL_FROM_ADDRESS: 'qa@example.test' }
const message = { email: 'demo@example.test', code: '012345' }

test('SMTP requires STARTTLS, sends one message and never retries an ambiguous result', async () => {
  for (const mode of ['ok', 'no-tls', 'rejected', 'disconnected']) {
    const steps = []
    let sent = 0
    function socket(secure) {
      let input
      const reply = text => input.enqueue(new TextEncoder().encode(text + '\r\n'))
      return {
        readable: new ReadableStream({ start(controller) {
          input = controller
          if (!secure) reply('220 ready')
        } }),
        writable: new WritableStream({ write(bytes) {
          const text = new TextDecoder().decode(bytes)
          const action = text.split(/[ :\r]/)[0]
          steps.push(action)
          if (action === 'EHLO') return reply('250-test\r\n250 OK')
          if (action === 'STARTTLS') return reply(mode === 'no-tls' ? '454 unavailable' : '220 ready')
          assert.ok(secure)
          if (action === 'AUTH') return reply(mode === 'rejected' ? '535 denied' : '235 OK')
          if (action === 'DATA') return reply('354 OK')
          if (action === 'From') {
            sent++
            assert.ok(text.includes(message.email) && text.includes(message.code) && text.endsWith('\r\n.\r\n'))
            if (mode === 'disconnected') return input.close()
          }
          reply('250 OK')
        } }),
        startTls: () => socket(true), close: async () => {},
      }
    }
    assert.equal(await smtp(() => socket(false), env, message), mode === 'ok')
    assert.equal(sent, ['ok','disconnected'].includes(mode) ? 1 : 0)
    if (mode === 'no-tls') assert.deepEqual(steps, ['EHLO', 'STARTTLS'])
  }
})
