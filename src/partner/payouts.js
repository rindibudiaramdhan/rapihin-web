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
