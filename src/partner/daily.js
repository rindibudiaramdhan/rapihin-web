import { createdDay } from '../orders.js'

export function incomingByDay(orders) {
  const byDay = new Map()
  for (const order of orders) {
    const day = createdDay(order)
    if (!day || !order.id) continue
    if (!byDay.has(day)) byDay.set(day, new Set())
    byDay.get(day).add(order.id)
  }
  return byDay
}

export function ironedKg(orders, day) {
  return orders.reduce((kg, order) => {
    if (order.unit === 'pcs' || order.ironedDay !== day ||
        !Number.isFinite(order.actual) || order.actual <= 0) return kg
    return kg + order.actual
  }, 0)
}
