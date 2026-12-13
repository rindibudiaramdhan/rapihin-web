import { onMounted, onUnmounted, ref } from 'vue'
import { appendOrderEvent, demoOrders, money, orderStates } from './orders'

const ordersKey = 'rapih.in.customer.orders'

function readOrders(key, fallback) {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (Array.isArray(saved)) return saved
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
  const warning = ref('')

  function load(fallback) {
    const current = readOrders(key, fallback)
    if (sampleOffer && !current.some((order) => order.id === sampleOffer.id)) {
      return [...current, { ...sampleOffer }]
    }
    return current
  }

  function refresh(event) {
    if (event.key === key || event.key === null) {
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
      warning.value = ''
    } catch {
      warning.value = 'Penyimpanan browser tidak tersedia. Perubahan hanya berlaku di tab ini sampai dimuat ulang.'
    }
    return result
  }

  function transition(id, expected, fields, actor) {
    return update((current) => {
      const order = current.find((item) => item.id === id)
      if (order?.status !== expected || (expected === 'requested' && order.declined)) return false
      Object.assign(order, fields)
      const note = fields.actual != null ? order.actual + ' kg · ' + money(order.total) : ''
      appendOrderEvent(order, actor, fields.declined ? 'Tawaran ditolak' : orderStates[order.status].label, note)
      return true
    })
  }

  return { orders, warning, update, transition }
}
