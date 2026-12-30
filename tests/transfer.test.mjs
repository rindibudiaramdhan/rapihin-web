import test from 'node:test'
import assert from 'node:assert/strict'
import { sampleOrders } from './order-fixtures.mjs'
import { startTransfer, settleTransfer } from './transfer-fixtures.mjs'
import { payoutSummary } from '../src/partner/payouts.js'

const orders = sampleOrders().filter(order => order.status === 'delivered')
const friday = new Date('2026-12-18T10:00:00+07:00')
const later = new Date(friday.getTime() + 5000)
const extra = { id: 'NEW', total: 38000 }

test('PC-01 • jadwal otomatis dan batas waktu', () => {
  const auto = { automatic: true }
  for (const time of ['09:59', '16:00']) {
    assert.equal(startTransfer(orders, [], new Date('2026-12-18T' + time + ':00+07:00'), auto), null)
  }
  assert.equal(startTransfer([], [], friday, auto), null)
  const settled = settleTransfer(startTransfer(orders, [], friday, auto), later)
  assert.equal(settled.status, 'Berhasil')
  assert.equal(startTransfer([extra], [settled], later, auto), null)
  assert.equal(startTransfer([extra], [settled], new Date('2026-12-25T10:00:00+07:00'), auto).net, 24640)
})

test('PC-02 • saldo ditahan, gagal, coba ulang, tanpa duplikasi', () => {
  const pending = startTransfer(orders, [], friday, { fail: true })
  assert.equal(settleTransfer(pending, friday).status, 'Diproses')
  assert.equal(payoutSummary(orders, [pending]).net, 0)
  assert.equal(startTransfer(orders, [pending], friday), null)
  const failed = settleTransfer(pending, later)
  assert.equal(failed.status, 'Gagal')
  assert.equal(payoutSummary(orders, [failed]).net, 60720)
  const retry = startTransfer([...orders, extra], [failed], later, { retryId: failed.id })
  assert.equal(retry.net, 60720)
  const done = settleTransfer(retry, new Date(retry.finishAt))
  assert.equal(done.status, 'Berhasil')
  assert.equal(settleTransfer(done, later), done)
  assert.equal(payoutSummary([...orders, extra], [done, failed]).net, 24640)
  assert.equal(startTransfer(orders, [done, failed], later), null)
  assert.equal(startTransfer(orders, [done, failed], later, { retryId: failed.id }), null)
})
