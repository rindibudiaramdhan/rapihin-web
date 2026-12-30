export function normalizePhone(phone) {
  return phone.replace(/[\s()-]/g, '').replace(/^(\+?62|0)/, '')
}
