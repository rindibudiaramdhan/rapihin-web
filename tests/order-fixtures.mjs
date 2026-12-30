import { quote, perfumes, slots, isoDay } from '../src/orders.js'

export function sampleOrders() {
  const base = {
    serviceId: 'daily', weight: 3, actual: 4, estimate: quote(7000, 3), total: quote(7000, 4),
    perfume: perfumes[1], address: 'Jl. Melati No. 14, Cilandak, Jakarta Selatan', slot: slots[0],
    photo: '', method: '',
  }
  // Shared fixtures keep the customer, partner and operations views in sync.
  function sample(number, customer, status, kg, offset = 0) {
    const day = isoDay(offset)
    const order = { ...base, id: 'RPH-' + number, customer, status, day, weight: kg, estimate: quote(7000, kg) }
    if (status === 'requested') order.activity = [{ label: 'Pesanan dibuat', at: new Date().toISOString() }]
    if (['requested', 'accepted', 'pickup'].includes(status)) {
      return { ...order, actual: null, total: null }
    }
    return {
      ...order, actual: kg, total: order.estimate, method: status === 'review' ? '' : 'QRIS',
      ...(status === 'delivered' && { ironedDay: day, deliveredDay: day }),
    }
  }
  return [
    { ...sample(1048, 'Rina Putri', 'review', 4), weight: 3, estimate: base.estimate },
    { ...sample(1047, 'Ratna Sari', 'requested', 3, 1), slot: slots[1] },
    sample(1046, 'Wulandari', 'requested', 5, 1),
    sample(1045, 'Suryo', 'requested', 2, 1),
    sample(1041, 'Indah Sari', 'pickup', 3),
    sample(1044, 'Budi Santoso', 'paid', 5),
    sample(1043, 'Naya Putri', 'ironing', 2),
    sample(1042, 'Laras Ayu', 'delivered', 4),
    { ...sample(1040, 'Dian Lestari', 'returning', 6), ironedDay: isoDay(-1), day: isoDay(-1) },
    { ...sample(1035, 'Arif Wijaya', 'delivered', 2, -2), serviceId: 'linen', estimate: quote(10000, 2), total: quote(10000, 2), method: 'Virtual Account' },
    sample(1027, 'Ayu Pratiwi', 'delivered', 3, -4),
  ]
}
