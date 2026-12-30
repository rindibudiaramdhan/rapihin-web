import test from 'node:test'
import assert from 'node:assert/strict'
import { sampleOrders } from './order-fixtures.mjs'
import { isoDay } from '../src/orders.js'
import { incomingByDay, ironedKg } from '../src/partner/daily.js'

const event = at => ({ label: 'Pesanan dibuat', at })

test('U01 three offers survive status changes, duplicate events and WIB boundary', () => {
  const orders = sampleOrders()
  const today = isoDay()
  assert.equal(incomingByDay(orders).get(today).size, 3)
  const offers = orders.filter(o => o.status === 'requested')
  offers[0].status = 'accepted'
  offers[1].declined = true
  offers[2].status = 'cancelled'
  assert.equal(incomingByDay([...orders, offers[0]]).get(today).size, 3)
  const previous = event('2026-12-28T16:59:59Z')
  const current = event('2026-12-28T17:00:00Z')
  const counts = incomingByDay([
    { id: 'a', day: '2026-12-29', activity: [previous, current] },
    { id: 'b', day: '2026-12-30', activity: [current, current] },
  ])
  assert.deepEqual([...counts.get('2026-12-29')], ['b'])
})

test('U02 kg 4 → 5.5 through delivery, excluding pieces and estimates', () => {
  const today = isoDay()
  const orders = [...sampleOrders(), { unit: 'pcs', actual: 3, ironedDay: today }, { weight: 5 }]
  assert.equal(ironedKg(orders, today), 4)
  const order = { actual: 1.5, ironedDay: today }
  orders.push(order)
  for (const status of ['ready', 'returning', 'delivered']) {
    order.status = status
    assert.equal(ironedKg(orders, today), 5.5)
  }
})

test('U03 invalid dates, invalid weights and empty input yield zero', () => {
  const bad = [null, undefined, '5', NaN, -1, Infinity].map(actual =>
    ({ id: 'a', activity: [event('invalid')], actual, ironedDay: isoDay() }))
  for (const orders of [bad, []]) {
    assert.equal(incomingByDay(orders).size, 0)
    assert.equal(ironedKg(orders, isoDay()), 0)
  }
})
