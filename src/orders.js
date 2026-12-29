export const services = [
  { id: 'daily', name: 'Setrika Reguler', rate: 7000, info: 'Pakaian harian dilipat rapi & wangi tahan lama' },
  { id: 'hanger', name: 'Setrika + Hanger', rate: 8000, info: 'Kemeja, jas, dan gaun digantung rapi dengan plastik pelindung.' },
  { id: 'sensitive', name: 'Perawatan Bahan Sensitif', rate: 15000, unit: 'pcs', info: 'Khusus untuk sutra, batik tulis, wol, dan pakaian berpayet.' },
  { id: 'linen', name: 'Kain rumah tangga', rate: 10000 },
]

export const perfumes = ['Tanpa parfum', 'Lavender racik', 'Fresh sachet', 'Parfum sendiri']
export const slots = ['09.00–12.00', '12.00–15.00', '15.00–18.00']
export const deliveryFee = 10000
export const serviceArea = 'Cilandak, Jakarta Selatan'

export const unitOf = order => order.unit === 'pcs' ? 'pcs' : 'kg'
export const amountOf = order => unitOf(order) === 'pcs' ? order.quantity : order.weight
export const validAmount = (unit, value) => Number.isFinite(value) && (unit === 'pcs'
  ? Number.isSafeInteger(value) && value > 0
  : value >= .5 && value <= 30 && Number.isInteger(value * 10))
export const canCancel = order => !!order && ['requested', 'accepted'].includes(order.status) && !order.declined && !order.method
export const isPaid = order => ['paid', 'ironing', 'ready', 'returning', 'delivered'].includes(order?.status)
export const isActive = order => !['delivered', 'cancelled'].includes(order.status)
export function nextOrderId(orders) {
  const numbers = orders.filter(o => /^RPH-\d+$/.test(o.id)).map(o => Number(o.id.slice(4)))
  return 'RPH-' + (Math.max(1048, ...numbers) + 1)
}
export const orderPath = (id, page) => '/customer/pesanan/' + encodeURIComponent(id) + (page ? '/' + page : '')
export const formatWib = value => new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short',
}).format(new Date(value)) + ' WIB'

export const orderStates = {
  cancelled: { label: 'Dibatalkan', action: 'Lihat detail', progress: 0, message: 'Pesanan ini telah dibatalkan.' },
  requested: { label: 'Jemput dijadwalkan', action: 'Lihat detail', progress: 0, message: 'Pantau jadwal penjemputan pakaianmu.' },
  accepted: { label: 'Tugas diterima mitra', action: 'Lihat detail', progress: 0, message: 'Mitra sudah menerima tugas penjemputan.' },
  pickup: { label: 'Mitra menuju lokasi', action: 'Lihat detail', progress: 0, message: 'Siapkan pakaian untuk diserahkan ke mitra.' },
  review: { label: 'Tinjau harga final', action: 'Tinjau harga', progress: 1, message: 'Pakaian sudah ditimbang. Cek berat aktual dan setujui harga final.' },
  disputed: { label: 'Harga sedang ditinjau', action: 'Lihat detail', progress: 1, message: 'Permintaan peninjauan harga sudah dicatat.' },
  payment: { label: 'Menunggu pembayaran', action: 'Bayar sekarang', progress: 2, message: 'Harga final sudah disetujui. Lanjutkan ke pembayaran.' },
  paid: { label: 'Pembayaran diterima', action: 'Lihat detail', progress: 2, message: 'Pembayaran diterima. Mitra bisa mulai menyetrika.' },
  ironing: { label: 'Sedang disetrika', action: 'Lihat detail', progress: 2, message: 'Pembayaran diterima dan pakaian sedang dikerjakan.' },
  ready: { label: 'Selesai disetrika', action: 'Lihat detail', progress: 2, message: 'Pakaian sudah rapi dan sedang disiapkan untuk diantar.' },
  returning: { label: 'Dalam pengantaran', action: 'Lihat detail', progress: 3, message: 'Pakaian sedang diantar kembali ke alamat pesanan.' },
  delivered: { label: 'Selesai', action: 'Lihat detail', progress: 3, message: 'Pakaian sudah diterima.' },
}

export const progressLabels = ['Dipesan', 'Dijemput', 'Dikerjakan', 'Diantar']
const timeZone = 'Asia/Jakarta'
const currency = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })
const dateLabel = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone })
const dateInput = new Intl.DateTimeFormat('sv-SE', { timeZone })

export const money = (amount) => currency.format(amount)
export const formatDate = (date) => Number.isFinite(Date.parse(date + 'T12:00:00+07:00')) ? dateLabel.format(new Date(date + 'T12:00:00+07:00')) : '—'
export const isoDay = (offset = 0) => dateInput.format(Date.now() + offset * 86_400_000)
export function createdDay(order) {
  if (order.demoCreatedDay) return order.demoCreatedDay
  const event = order.activity?.find(item => item.label === 'Pesanan dibuat' &&
    typeof item.at === 'string' && Number.isFinite(Date.parse(item.at)))
  return event && dateInput.format(Date.parse(event.at))
}
export const quote = (rate, weight) => Math.round(rate * Math.max(1, Number(weight) || 0)) + deliveryFee

export function blankOrder() {
  return { serviceId: services[0].id, weight: 3, perfume: perfumes[0], address: '', day: isoDay(1), slot: slots[0] }
}

export function demoOrders() {
  const base = {
    serviceId: 'daily', weight: 3, actual: 4, estimate: quote(7000, 3), total: quote(7000, 4),
    perfume: perfumes[1], address: 'Jl. Melati No. 14, Cilandak, Jakarta Selatan', slot: slots[0],
    photo: '', method: '',
  }
  // Shared fixtures keep the customer, partner and operations views in sync.
  function sample(number, customer, status, kg, offset = 0) {
    const day = isoDay(offset)
    const order = { ...base, id: 'RPH-' + number, customer, status, day, weight: kg, estimate: quote(7000, kg) }
    if (status === 'requested') order.demoCreatedDay = isoDay()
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

export function serviceName(order) {
  return services.find((service) => service.id === order.serviceId)?.name || 'Layanan setrika'
}

export function appendOrderEvent(order, actor, label, note = '') {
  order.activity = [...(order.activity ?? []), { actor, label, note, at: new Date().toISOString() }]
}
