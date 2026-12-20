import { reactive } from 'vue'
import { customerAccount, normalizePhone, registerCustomer } from '../auth'

function initial() {
  return {
    data: { name: '', phone: '', address: '', password: '', consent: false },
    errors: {}, locationFailed: false, locationNotice: '', result: '', failOnce: false, supportFailed: false,
  }
}

// Only retain the draft in this tab while visiting the registration documents.
const state = reactive(initial())

export function resetRegistration() {
  Object.assign(state, initial())
}

export function useCustomerRegister() {
  function detectLocation() {
    if (state.locationFailed) {
      state.locationNotice = 'Lokasi tidak ditemukan. Masukkan alamat secara manual.'
      return
    }
    state.data.address = 'Jl. Contoh No. 12, Cilandak, Jakarta Selatan'
    state.errors.address = ''
    state.locationNotice = 'Alamat contoh terisi. Anda dapat mengubahnya.'
  }

  function validate() {
    const { name, phone, address, password, consent } = state.data
    state.errors = {
      name: name.trim() ? '' : 'Isi nama lengkap Anda.',
      phone: !/^8\d{8,11}$/.test(normalizePhone(phone)) ? 'Masukkan nomor WhatsApp yang valid, misalnya 81234567890.'
        : customerAccount(phone) ? 'Nomor sudah terdaftar. Silakan masuk.' : '',
      address: address.trim() ? '' : 'Isi alamat utama Anda.',
      password: password.length >= 6 ? '' : 'Gunakan minimal 6 karakter.',
      consent: consent ? '' : 'Setujui syarat dan kebijakan untuk melanjutkan.',
    }
    return !Object.values(state.errors).some(Boolean)
  }

  function sendRegistration() {
    if (state.result || !validate()) return false
    if (state.failOnce) {
      state.failOnce = false
      state.result = 'failed'
      return true
    }
    if (!registerCustomer(state.data.phone)) return false
    state.data.password = ''
    state.result = 'success'
    return true
  }

  return { state, detectLocation, sendRegistration }
}
