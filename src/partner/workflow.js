import { deliveryFee } from '../orders.js'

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
