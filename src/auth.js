import { clearChats } from './customer/useDemoChat'
import { clearAttempts } from './customer/paymentAttempt'
import { ref } from 'vue'
import { roles } from './roles'
import { createDemoApplicant } from './applicants'

const sessionKey = 'rapih.in.login-demo'
const applicantKey = 'rapih.in.current-applicant'
const phones = new Map()
const customerPhones = new Map()

export function resetCustomerAccounts() {
  customerPhones.clear()
}

export function customerAccount(phone) {
  return customerPhones.get(normalizePhone(phone))
}

export function registerCustomer(phone) {
  if (customerAccount(phone)) return false
  customerPhones.set(normalizePhone(phone), { path: '/customer', pending: true })
  return true
}
const accounts = new Map(Object.entries(roles).map(([role, { email }]) =>
  [role + ':' + email, { password: 'Rapih.in123', path: '/' + role }]))

export function demoAccount(role, email = roles[role].email) {
  return accounts.get(role + ':' + email.trim().toLowerCase())
}

export function normalizePhone(phone) {
  return phone.replace(/[\s()-]/g, '').replace(/^(\+?62|0)/, '')
}

export function phoneAccount(phone) {
  return phones.get(normalizePhone(phone))
}

export function registerDemo(role, email, password, profile) {
  if (!roles[role].publicLogin || demoAccount(role, email)) return false
  const account = { password, path: '/' + role }
  if (role === 'mitra') {
    if (profile && phoneAccount(profile.phone)) return false
    const id = createDemoApplicant(profile)
    if (!id && profile) return false
    account.applicantId = id
    account.path += id ? '?calon=' + id : '?demo=verifikasi'
    if (profile) phones.set(normalizePhone(profile.phone), account)
  }
  accounts.set(role + ':' + email.trim().toLowerCase(), account)
  return true
}

function readSession(key) {
  try {
    return sessionStorage.getItem(key)
  } catch {
    return null
  }
}

const savedRole = readSession(sessionKey)
export const activeRole = ref(Object.hasOwn(roles, savedRole) ? savedRole : null)
export const activeApplicant = ref(activeRole.value === 'mitra' ? readSession(applicantKey) : null)

export function startDemoSession(role, applicantId = null) {
  activeRole.value = role
  activeApplicant.value = applicantId
  try {
    if (applicantId) sessionStorage.setItem(applicantKey, applicantId)
    else sessionStorage.removeItem(applicantKey)
    sessionStorage.setItem(sessionKey, role)
  } catch {
    // The in-memory session can still be used until the tab is reloaded.
  }
}

export function signOut() {
  clearChats()
  clearAttempts()
  activeRole.value = null
  activeApplicant.value = null
  try {
    sessionStorage.removeItem(sessionKey)
    sessionStorage.removeItem(applicantKey)
  } catch {
    // Storage may be disabled in the browser.
  }
}
