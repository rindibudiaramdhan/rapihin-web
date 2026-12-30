import { onUnmounted, reactive, ref } from 'vue'
import { normalizePhone } from '../auth'
import { issue, verify } from '../api/auth'

function initial() {
  return {
    data: { name: '', phone: '', address: '', password: '', consent: false },
    errors: {}, result: '', message: '',
  }
}

// Only retain the draft in this tab while visiting the registration documents.
const state = reactive(initial())

export function resetRegistration() {
  Object.assign(state, initial())
}

async function lookupStreet(coords, signal) {
  const params = new URLSearchParams({
    lat: coords.latitude.toFixed(5), lon: coords.longitude.toFixed(5), limit: '5',
  })
  const response = await fetch('https://photon.komoot.io/reverse?' + params, {
    signal, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store',
  })
  if (!response.ok) throw new Error('Address lookup failed')
  const { features } = await response.json()
  for (const { properties: place } of features) {
    const street = place.street || (place.type === 'street' && place.name)
    if (!street) continue
    const line = place.housenumber ? street + ' No. ' + place.housenumber : street
    return [...new Set([line, place.district, place.city || place.county, place.postcode].filter(Boolean))].join(', ')
  }
  return ''
}

export function useCustomerRegister() {
  const locating = ref(false)
  const locationNotice = ref('')
  let request

  function cancelLocation() {
    request?.abort()
    locating.value = false
    locationNotice.value = ''
  }
  onUnmounted(cancelLocation)

  async function detectLocation() {
    if (locating.value) return
    if (!window.isSecureContext || !navigator.geolocation) {
      locationNotice.value = 'Lokasi tidak tersedia. Gunakan HTTPS atau localhost, atau ketik alamat Anda.'
      return
    }
    if (!window.confirm('Izinkan rapih.in mengirim koordinat perangkat ke Photon (Komoot) untuk mencari alamat terdekat? Hasilnya akan menggantikan isian alamat.')) return

    request = new AbortController()
    const { signal } = request
    locating.value = true
    locationNotice.value = 'Mencari lokasi perangkat…'
    const timeout = setTimeout(() => {
      if (signal.aborted) return
      cancelLocation()
      locationNotice.value = 'Waktu pencarian habis. Coba lagi atau ketik alamat Anda.'
    }, 25000)
    try {
      const { coords } = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 15000 })
      })
      if (signal.aborted) return
      locationNotice.value = 'Mencari alamat terdekat…'
      const address = await lookupStreet(coords, signal)
      if (signal.aborted) return
      if (!address) {
        locationNotice.value = 'Nama jalan tidak ditemukan. Ketik alamat Anda secara manual.'
        return
      }
      state.data.address = address
      state.errors.address = ''
      locationNotice.value = 'Periksa kembali alamat dan lengkapi nomor rumah atau patokan.'
    } catch (error) {
      if (signal.aborted) return
      locationNotice.value = ({
        1: 'Izin lokasi ditolak. Izinkan lokasi di browser atau ketik alamat Anda.',
        2: 'Lokasi tidak tersedia. Aktifkan lokasi perangkat atau ketik alamat Anda.',
        3: 'Waktu pencarian habis. Coba lagi atau ketik alamat Anda.',
      })[error.code] || 'Alamat tidak dapat dicari. Periksa koneksi atau ketik alamat Anda.'
    } finally {
      clearTimeout(timeout)
      if (!signal.aborted) locating.value = false
    }
  }

  const busy = ref(false)
  const challenge = ref('')
  const existingAccount = ref(false)
  const whatsapp = ref(false)
  let disposed = false
  onUnmounted(() => { disposed = true })

  function validate() {
    const { name, phone, address, password, consent } = state.data
    state.errors = {
      name: name.trim() ? '' : 'Isi nama lengkap Anda.',
      phone: /^8\d{8,11}$/.test(normalizePhone(phone)) ? '' : 'Masukkan nomor WhatsApp yang valid, misalnya 81234567890.',
      address: address.trim() ? '' : 'Isi alamat utama Anda.',
      password: password.length >= 6 ? '' : 'Gunakan minimal 6 karakter.',
      consent: consent ? '' : 'Setujui syarat dan kebijakan untuk melanjutkan.',
    }
    return !Object.values(state.errors).some(Boolean)
  }

  async function sendRegistration(code) {
    if (busy.value || existingAccount.value || state.result || !validate()) return false
    cancelLocation()
    busy.value = true
    state.message = ''
    const { phone, name, address, password, consent } = state.data
    const identifier = '+62' + normalizePhone(phone)
    try {
      if (!challenge.value) {
        const result = await issue(true, identifier, 'customer')
        if (!result?.challengeId) throw new Error()
        whatsapp.value = result.delivery === 'whatsapp'
        challenge.value = result.challengeId
      } else {
        const result = await verify(identifier, challenge.value, code, name.trim(), {
          street: address.trim(), password, consent,
        })
        if (!result?.authenticated) throw new Error()
        if (!disposed) {
          state.data.password = ''
          state.result = 'success'
        }
      }
    } catch (error) {
      if (disposed) return false
      if (challenge.value && error.status === 409) {
        existingAccount.value = true
        state.data.password = ''
        return true
      }
      state.message = ({
        400: 'Periksa kembali data dan kode enam digit Anda.',
        401: 'Kode salah, sudah digunakan, atau kedaluwarsa. Periksa kode atau minta kode baru.',
        429: 'Terlalu banyak permintaan. Coba lagi dalam 10 menit.',
        503: 'Permintaan OTP belum berhasil. Tunggu sebentar sebelum mencoba lagi.',
      })[error.status] || 'Layanan belum dapat dihubungi. Periksa koneksi dan coba lagi.'
      if (!challenge.value) state.result = 'failed'
    } finally {
      busy.value = false
    }
    return true
  }

  return { state, locating, locationNotice, cancelLocation, detectLocation,
    busy, challenge, whatsapp, existingAccount, sendRegistration }
}
