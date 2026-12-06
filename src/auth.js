import { ref } from 'vue'
import { roles } from './roles'

const sessionKey = 'rapih.in.login-demo'
export const demoPassword = 'Rapih.in123'

function readRole() {
  try {
    const savedRole = sessionStorage.getItem(sessionKey)
    return Object.hasOwn(roles, savedRole) ? savedRole : null
  } catch {
    return null
  }
}

export const activeRole = ref(readRole())

export function signIn(role, email, password) {
  if (email.trim().toLowerCase() !== roles[role].email || password !== demoPassword) {
    return false
  }

  activeRole.value = role
  try {
    sessionStorage.setItem(sessionKey, role)
  } catch {
    // The in-memory session can still be used until the tab is reloaded.
  }
  return true
}

export function signOut() {
  activeRole.value = null
  try {
    sessionStorage.removeItem(sessionKey)
  } catch {
    // Storage may be disabled in the browser.
  }
}
