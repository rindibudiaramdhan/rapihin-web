import { deliveryFee } from '../orders.js'

export const tasks = {
  accepted: { label: 'Siap dijemput', action: 'Mulai penjemputan', next: 'pickup', detail: 'Cek jadwal dan alamat sebelum berangkat.' },
  pickup: { label: 'Menuju lokasi', action: 'Catat berat aktual', next: 'review', form: 'weight', detail: 'Timbang pakaian saat sudah diserahkan customer.' },
  review: { label: 'Menunggu persetujuan harga', detail: 'Customer sedang meninjau berat aktual dan harga final.' },
  disputed: { label: 'Harga perlu ditinjau', action: 'Perbarui berat aktual', next: 'review', form: 'weight', detail: 'Customer meminta peninjauan. Periksa kembali hasil timbang.' },
  payment: { label: 'Menunggu pembayaran', detail: 'Tugas bisa dilanjutkan setelah customer membayar.' },
  paid: { label: 'Pembayaran diterima', action: 'Mulai setrika', next: 'ironing', detail: 'Harga final sudah dibayar oleh customer.' },
  ironing: { label: 'Sedang disetrika', action: 'Tandai selesai disetrika', next: 'ready', detail: 'Kemas pakaian sebelum memulai antar balik.' },
  ready: { label: 'Siap diantar', action: 'Mulai antar balik', next: 'returning', detail: 'Pakaian sudah rapi dan siap dikembalikan.' },
  returning: { label: 'Dalam pengantaran', action: 'Catat serah terima', next: 'delivered', form: 'handover', detail: 'Catat penerima setelah pakaian diserahkan.' },
}

export const onboarding = {
  verifikasi: { label: 'Menunggu verifikasi HR', detail: 'HR sedang meninjau informasi area layanan dan pengalamanmu.' },
  revisi: { label: 'Profil perlu dilengkapi', detail: 'HR meminta informasi tambahan tentang pengalaman menyetrika.' },
  training: { label: 'Training siap diikuti', detail: 'Selesaikan materi berikut untuk mengaktifkan akun mitra demo.' },
}

export const trainingTopics = [
  'Timbang pakaian setelah penjemputan.',
  'Periksa label perawatan sebelum menyetrika.',
  'Catat penerima saat mengembalikan pakaian.',
]

// M-06: provisional demo basis. Round the commission once per order.
export const commissionPercent = 12

export function incomeBreakdown(total) {
  return splitServiceFee(Math.max(0, total - deliveryFee))
}

export function splitServiceFee(service) {
  const commission = Math.round(service * commissionPercent / 100)
  return { service, commission, net: service - commission }
}

export function earnings(total) {
  return incomeBreakdown(total).net
}
