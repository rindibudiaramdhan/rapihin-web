const storageKey = 'rapih.in.paymentAttempts'
let fallback

function read() {
  if (fallback) return fallback
  try {
    return JSON.parse(sessionStorage.getItem(storageKey)) || {}
  } catch {
    return {}
  }
}

function save(attempts) {
  try {
    if (Object.keys(attempts).length) sessionStorage.setItem(storageKey, JSON.stringify(attempts))
    else sessionStorage.removeItem(storageKey)
    fallback = undefined
  } catch {
    fallback = attempts
  }
}

export function saveAttempt(key, attempt) {
  save({ ...read(), [key]: attempt })
}

export function readAttempt(key) {
  return { attempt: read()[key], temporary: Boolean(fallback) }
}

export function clearAttempts(key) {
  const attempts = read()
  if (key) delete attempts[key]
  save(key ? attempts : {})
}
