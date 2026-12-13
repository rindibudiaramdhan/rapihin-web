import { onMounted, onUnmounted, ref } from 'vue'
import { roles } from './roles'

const storageKey = 'rapih.in.applicants'
export const applicantLabels = {
  verifikasi: 'Menunggu verifikasi',
  revisi: 'Perlu revisi',
  training: 'Training',
  aktif: 'Aktif',
  ditolak: 'Ditolak',
}

function seed() {
  return [
    { id: 'ayu', name: 'Ayu Lestari', area: 'Cilandak', experience: 'Dua tahun setrika kiloan.', vehicle: 'Motor', status: 'verifikasi', note: '', history: [] },
    { id: 'dian', name: 'Dian Pratama', area: 'Cilandak', experience: 'Satu tahun di laundry.', vehicle: 'Motor', status: 'training', note: 'Profil sudah diverifikasi.', history: [] },
    { id: 'ramadhani', name: roles.mitra.name, area: 'Cilandak', experience: 'Tiga tahun di laundry.', vehicle: 'Motor', status: 'aktif', note: '', history: [] },
  ]
}

function load(fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey))
    if (Array.isArray(value)) return value
  } catch {
    // Keep the in-memory version when browser storage is unavailable.
  }
  return fallback
}

// Only the demo profile fields below cross tabs.
export function createDemoApplicant(profile = {}) {
  const applicants = load(seed())
  const id = 'demo-' + Date.now() + '-' + crypto.getRandomValues(new Uint32Array(1))[0]
  applicants.unshift({
    id, name: profile.name || 'Mitra Demo ' + id.slice(-5),
    area: profile.area || 'Cilandak', vehicle: profile.vehicle || 'Motor',
    experience: profile.experience || 'Satu tahun di laundry.', capacity: profile.capacity,
    status: 'verifikasi', note: '', history: [],
  })
  try {
    localStorage.setItem(storageKey, JSON.stringify(applicants))
    return id
  } catch {
    return null
  }
}

export function useApplicants() {
  const applicants = ref(load(seed()))
  const warning = ref('')

  function refresh(event) {
    if (event.key === storageKey || event.key === null) applicants.value = load(seed())
  }

  onMounted(() => window.addEventListener('storage', refresh))
  onUnmounted(() => window.removeEventListener('storage', refresh))

  function change(id, expected, status, fields, actor) {
    const current = load(applicants.value)
    const applicant = current.find((item) => item.id === id)
    applicants.value = current
    if (applicant?.status !== expected) return false
    const event = { status, actor, note: fields.note || '', at: new Date().toISOString() }
    Object.assign(applicant, fields, { status, history: [...applicant.history, event] })
    try {
      localStorage.setItem(storageKey, JSON.stringify(current))
      warning.value = ''
    } catch {
      warning.value = 'Penyimpanan browser tidak tersedia. Perubahan hanya berlaku di tab ini.'
    }
    return true
  }

  return { applicants, warning, change }
}
