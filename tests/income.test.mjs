import assert from 'node:assert/strict'
import test from 'node:test'
import { quote } from '../src/orders.js'
import { earnings, incomeBreakdown } from '../src/partner/workflow.js'

test('FIN-01 • 12% dari biaya jasa, komisi dibulatkan sekali per pesanan', () => {
  assert.deepEqual(incomeBreakdown(38000), { service: 28000, commission: 3360, net: 24640 })
  assert.deepEqual(incomeBreakdown(10000), { service: 0, commission: 0, net: 0 })
  assert.equal(incomeBreakdown(38004).commission, 3360)
  assert.equal(incomeBreakdown(38005).commission, 3361)
})

test('FIN-02 • dua tarif, minimum 1 kg, pecahan dan rekonsiliasi', () => {
  assert.equal(earnings(quote(7000, 4)), 24640)
  assert.equal(earnings(quote(10000, 2)), 17600)
  assert.equal(earnings(quote(7000, 0.5)), 6160)
  assert.equal(earnings(quote(7000, 1.5)), 9240)
  for (const rate of [7000, 10000]) {
    for (let tenth = 5; tenth <= 300; tenth++) {
      const total = quote(rate, tenth / 10)
      const { commission, net } = incomeBreakdown(total)
      assert.equal(net + commission + 10000, total)
      assert.equal(net, Math.round((total - 10000) * 0.88))
    }
  }
})
