import { incomeBreakdown, splitServiceFee } from './workflow.js'

// M-27: show the next scheduled window, without promising a cutoff or holiday policy.
export function payoutFriday(now) {
  const date = new Date(now.getTime() + 7 * 3600000)
  const days = (5 - date.getUTCDay() + 7) % 7
  date.setUTCDate(date.getUTCDate() + (days === 0 && date.getUTCHours() >= 16 ? 7 : days))
  return date.toISOString().slice(0, 10)
}

export function payoutSummary(completed) {
  const orders = completed.filter(order => !order.payoutId)
  let service = 0
  let commission = 0
  for (const order of orders) {
    const line = incomeBreakdown(order.total)
    service += line.service
    commission += line.commission
  }
  return { orders, service, commission, net: service - commission }
}

// Independent examples from earlier periods, never deducted from the current demo balance.
export const exampleTransfers = [
  { id: 'TRF-1204-02', day: '2026-12-04', time: '14.15', service: 350000, success: true, note: 'Transfer ulang berhasil setelah percobaan TRF-1204-01.' },
  { id: 'TRF-1204-01', day: '2026-12-04', time: '10.30', service: 350000, success: false, note: 'Bank tujuan tidak merespons. Dana dikirim ulang melalui TRF-1204-02.' },
  { id: 'TRF-1127-01', day: '2026-11-27', time: '11.20', service: 280000, success: true, note: 'Dana diterima di rekening tujuan.' },
].map(transfer => ({ ...transfer, ...splitServiceFee(transfer.service) }))
