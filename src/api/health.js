export async function getApiHealth() {
  const response = await fetch('/api/health', { cache: 'no-store' })
  if (!response.ok) throw new Error('API tidak tersedia')
  return response.json()
}
