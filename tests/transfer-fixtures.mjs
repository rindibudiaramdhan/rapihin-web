import { payoutSummary, scheduledDay } from '../src/partner/payouts.js'

const wib = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})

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
