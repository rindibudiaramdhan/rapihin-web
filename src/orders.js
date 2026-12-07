export const services = [
  { id: 'daily', name: 'Pakaian sehari-hari', rate: 7000 },
  { id: 'linen', name: 'Kain rumah tangga', rate: 10000 },
]

export const perfumes = ['Tanpa parfum', 'Lavender racik', 'Fresh sachet', 'Parfum sendiri']
export const slots = ['09.00–12.00', '12.00–15.00', '15.00–18.00']
export const deliveryFee = 10000
export const serviceArea = 'Cilandak, Jakarta Selatan'

export const orderStates = {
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
export const formatDate = (date) => dateLabel.format(new Date(date + 'T12:00:00+07:00'))
export const isoDay = (offset = 0) => dateInput.format(Date.now() + offset * 86_400_000)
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
  return [
    { ...base, id: 'RPH-1048', status: 'review', day: isoDay() },
    { ...base, id: 'RPH-1047', status: 'requested', day: isoDay(1), actual: null, total: null, slot: slots[1] },
    { ...base, id: 'RPH-1042', status: 'delivered', day: isoDay(-7), method: 'QRIS' },
    { ...base, id: 'RPH-1035', status: 'delivered', day: isoDay(-15), serviceId: 'linen', weight: 2, actual: 2, estimate: quote(10000, 2), total: quote(10000, 2), method: 'Virtual Account' },
    { ...base, id: 'RPH-1027', status: 'delivered', day: isoDay(-24), actual: 3, total: quote(7000, 3), method: 'QRIS' },
  ]
}

export function serviceName(order) {
  return services.find((service) => service.id === order.serviceId)?.name || 'Layanan setrika'
}

export function appendOrderEvent(order, actor, label, note = '') {
  order.activity = [...(order.activity ?? []), { actor, label, note, at: new Date().toISOString() }]
}
