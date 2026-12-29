import { onMounted, onUnmounted, ref } from 'vue'
import { canCancel, appendOrderEvent, demoOrders, money, orderStates, unitOf } from './orders'

const ordersKey = 'rapih.in.customer.orders'
const temporary = new Map()
const storageWarning = 'Penyimpanan browser tidak tersedia. Perubahan hanya berlaku di tab ini sampai dimuat ulang.'

function readOrders(key, fallback) {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (Array.isArray(saved)) return saved
    // Keep the original demo dates across midnight, even before the first action.
    if (saved === null && fallback.length) localStorage.setItem(key, JSON.stringify(fallback))
  } catch {
    // A blocked or invalid storage entry may still be used in memory.
  }
  return fallback
}

export function useOrders(empty = false) {
  const key = empty ? ordersKey + '.empty' : ordersKey
  const defaults = empty ? [] : demoOrders()
  const sampleOffer = defaults.find((order) => order.status === 'requested')
  const orders = ref(load(defaults))
  const warning = ref(temporary.has(key) ? storageWarning : '')

  function load(fallback) {
    const current = temporary.get(key) ?? readOrders(key, fallback)
    if (sampleOffer && !current.some((order) => order.id === sampleOffer.id)) {
      return [...current, { ...sampleOffer }]
    }
    return current
  }

  function refresh(event) {
    if (event.key === key || event.key === null) {
      temporary.delete(key)
      warning.value = ''
      orders.value = load(empty ? [] : demoOrders())
    }
  }

  onMounted(() => window.addEventListener('storage', refresh))
  onUnmounted(() => window.removeEventListener('storage', refresh))

  function update(change) {
    const current = load(orders.value)
    const result = change(current)
    orders.value = current
    if (result === false) return false
    try {
      localStorage.setItem(key, JSON.stringify(current))
      temporary.delete(key)
      warning.value = ''
    } catch {
      temporary.set(key, orders.value)
      warning.value = storageWarning
    }
    return result
  }

  function transition(id, expected, fields, actor) {
    return update((current) => {
      const order = current.find((item) => item.id === id)
      if (order?.status !== expected || (expected === 'requested' && order.declined)) return false
      if(fields.status==='cancelled'&&!canCancel(order))return false
      Object.assign(order, fields)
      const note = fields.actual != null ? order.actual + ' ' + unitOf(order) + ' · ' + money(order.total) : ''
      appendOrderEvent(order, actor, fields.declined ? 'Tawaran ditolak' : orderStates[order.status].label, note)
      return true
    })
  }

  return { orders, warning, update, transition }
}
