import { incomeBreakdown, splitServiceFee } from './workflow.js'

// M-27: show the next scheduled window, without promising a cutoff or holiday policy.
export function payoutFriday(now) {
  const date = new Date(now.getTime() + 7 * 3600000)
  const days = (5 - date.getUTCDay() + 7) % 7
  date.setUTCDate(date.getUTCDate() + (days === 0 && date.getUTCHours() >= 16 ? 7 : days))
  return date.toISOString().slice(0, 10)
}

export function payoutSummary(completed, transfers = []) {
  const reserved = new Set(transfers.filter(t => t.status !== 'Gagal').flatMap(t => t.orderIds))
  const orders = completed.filter(order => !order.payoutId && !reserved.has(order.id))
  let service = 0
  let commission = 0
  for (const order of orders) {
    const line = incomeBreakdown(order.total)
    service += line.service
    commission += line.commission
  }
  return { orders, service, commission, net: service - commission }
}

const wib = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})

export function scheduledDay(now) {
  const [day, time] = wib.format(now).split(' ')
  return day === payoutFriday(now) && time >= '10:00' && time < '16:00' ? day : null
}

export function startTransfer(completed, transfers, now, { automatic = false, fail = false, retryId } = {}) {
  if (transfers.some(t => t.status === 'Diproses')) return null
  const [day, clock] = wib.format(now).split(' ')
  if (automatic && (!scheduledDay(now) || transfers.some(t => t.day === day))) return null
  const previous = transfers[0]
  if (retryId && (previous?.id !== retryId || previous.status !== 'Gagal')) return null
  const eligible = retryId ? completed.filter(o => previous.orderIds.includes(o.id)) : completed
  const { orders, service, commission, net } = payoutSummary(eligible, transfers)
  if (!net || (retryId && orders.length !== previous.orderIds.length)) return null
  return {
    id: 'SIM-' + day.replaceAll('-', '') + '-' + (transfers.length + 1),
    day, time: clock.replace(':', '.'), status: 'Diproses',
    orderIds: orders.map(o => o.id), service, commission, net,
    automatic, retryId, fail, finishAt: now.getTime() + 5000,
  }
}

export function settleTransfer(item, now) {
  if (item?.status !== 'Diproses' || now.getTime() < item.finishAt) return item
  return {
    ...item, status: item.fail ? 'Gagal' : 'Berhasil',
    note: item.fail ? 'Simulasi bank gagal. Dana dikembalikan ke saldo.' : 'Simulasi transfer selesai.',
  }
}

// Independent examples from earlier periods, never deducted from the current demo balance.
export const exampleTransfers = [
  { id: 'TRF-1204-02', day: '2026-12-04', time: '14.15', service: 350000, success: true, note: 'Transfer ulang berhasil setelah percobaan TRF-1204-01.' },
  { id: 'TRF-1204-01', day: '2026-12-04', time: '10.30', service: 350000, success: false, note: 'Bank tujuan tidak merespons. Dana dikirim ulang melalui TRF-1204-02.' },
  { id: 'TRF-1127-01', day: '2026-11-27', time: '11.20', service: 280000, success: true, note: 'Dana diterima di rekening tujuan.' },
].map(transfer => ({ ...transfer, ...splitServiceFee(transfer.service), status: transfer.success ? 'Berhasil' : 'Gagal' }))
