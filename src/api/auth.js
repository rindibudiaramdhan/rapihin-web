async function request(path, body) {
  const response = await fetch('/api/auth/' + path, {
    method: body ? 'POST' : 'GET',
    credentials: 'same-origin',
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
    ...(body && {
      headers: { 'Content-Type': 'application/json', 'X-Rapihin-Request': '1' },
      body: JSON.stringify(body),
    }),
  })
  if (path === 'me' && response.status === 401) return null
  if (!response.ok) throw Object.assign(new Error('Auth request failed'), { status: response.status })
  return response.status === 204 ? null : response.json()
}

export const chat = data => request('chat/sync',data)
export const quality = (path, data) => request('quality/' + path, data)
export const wallet = (path, data) => request('wallet/' + path, data)
export const payment = (path, data) => request('payments/' + path, data)
export const pricing = (path, data) => request('quotes/' + path, data)
export const dispatch = (path, data = {}) => request('dispatch/' + path, data)
export const order = (path, data) => request('orders/' + path, data)
export const tariffs = data => request('admin/tariffs', data)
export const profile = (role, data) => request('profiles/' + role, data)
export const session = () => request('me')
export const logout = () => request('logout', {})
export const loginAdmin = (username, password) => request('admin/login/password', { username, password })
export function issue(register, identifier, role) {
  if (!register && role === 'admin') return request('admin/login', { identifier })
  return request(register ? 'register' : 'login', { identifier, role })
}
export const verify = (identifier, challengeId, code, displayName, address) =>
  request('verify-otp', { identifier, challengeId, code, displayName, ...address })
