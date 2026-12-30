import test from 'node:test'
import assert from 'node:assert/strict'
import { sampleOrders } from './order-fixtures.mjs'
import { payoutFriday, payoutSummary } from '../src/partner/payouts.js'

test('SAL-01 • jadwal Jumat berdasarkan WIB', () => {
  for (const date of ['2026-12-13T12:00', '2026-12-17T23:59', '2026-12-18T00:01', '2026-12-18T10:00', '2026-12-18T15:59']) {
    assert.equal(payoutFriday(new Date(date + ':00+07:00')), '2026-12-18')
  }
  assert.equal(payoutFriday(new Date('2026-12-18T16:00:00+07:00')), '2026-12-25')
  assert.equal(payoutFriday(new Date('2026-12-31T18:00:00Z')), '2027-01-01')
})

test('SAL-02 • saldo, pengecualian transaksi dan komisi per pesanan', () => {
  assert.deepEqual(payoutSummary([]), { orders: [], service: 0, commission: 0, net: 0 })
  const orders = sampleOrders().filter(o => o.status === 'delivered')
  assert.deepEqual(payoutSummary(orders), { orders, service: 69000, commission: 8280, net: 60720 })
  orders.find(o => o.id === 'RPH-1042').payoutId = 'TEST'
  assert.equal(payoutSummary(orders).net, 36080)
  assert.equal(payoutSummary([{ total: 38004 }, { total: 38004 }]).commission, 6720)
})
