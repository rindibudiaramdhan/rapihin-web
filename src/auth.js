import { ref } from 'vue'
import { roles } from './roles'
import { createDemoApplicant } from './applicants'

const sessionKey = 'rapih.in.login-demo'
const accounts = new Map(Object.entries(roles).map(([role, { email }]) =>
  [role + ':' + email, { password: 'Rapih.in123', path: '/' + role }]))

export function demoAccount(role, email = roles[role].email) {
  return accounts.get(role + ':' + email.trim().toLowerCase())
}

export function registerDemo(role, email, password) {
  if (!roles[role].publicLogin || demoAccount(role, email)) return false
  let path = '/' + role
  if (role === 'mitra') {
    const id = createDemoApplicant()
    path += id ? '?calon=' + id : '?demo=verifikasi'
  }
  accounts.set(role + ':' + email.trim().toLowerCase(), { password, path })
  return true
}

function readRole() {
  try {
    const savedRole = sessionStorage.getItem(sessionKey)
    return Object.hasOwn(roles, savedRole) ? savedRole : null
  } catch {
    return null
  }
}

export const activeRole = ref(readRole())

export function startDemoSession(role) {
  activeRole.value = role
  try {
    sessionStorage.setItem(sessionKey, role)
  } catch {
    // The in-memory session can still be used until the tab is reloaded.
  }
}

export function signOut() {
  activeRole.value = null
  try {
    sessionStorage.removeItem(sessionKey)
  } catch {
    // Storage may be disabled in the browser.
  }
}
