import { reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { activeRole, normalizePhone } from '../auth'
import { roles } from '../roles'

function initialProfile() {
  return { name: roles.customer.name, email: roles.customer.email, phone: '+62 81200000000', avatar: '' }
}

export const customer = reactive(initialProfile())

export function commitProfile({ name, phone, email, avatar }) {
  Object.assign(customer, { name: name.trim(), phone, email: email.trim(), avatar })
}

function initialBook() {
  return {
    primaryId: 'R1',
    addresses: [
      { id: 'R1', type: 'Rumah', label: 'Rumah', name: 'Rani Contoh', phone: '81200000001', city: 'Cilandak', postal: '12110', street: 'Jl. Contoh 1', note: 'Pagar putih' },
      { id: 'K1', type: 'Kantor', label: 'Kantor', name: 'Kiki Contoh', phone: '81200000002', city: 'Tebet', postal: '', street: 'Jl. Contoh 2', note: '' },
    ],
  }
}

export const book = reactive(initialBook())
let nextId = 3
export function addAddress(address, primary) {
  const id = 'A' + nextId++
  book.addresses.push({ ...address, id })
  if (primary) book.primaryId = id
}

watch(activeRole, role => {
  if (role !== 'customer') {
    Object.assign(customer, initialProfile())
    Object.assign(book, initialBook())
  }
}, { flush: 'sync' })

export function validPhone(phone) {
  return /^8\d{8,11}$/.test(normalizePhone(phone))
}

export function useDemoFailure(action) {
  const pending = ref(useRoute().query.gagal === action)
  return () => {
    if (!pending.value) return false
    pending.value = false
    return true
  }
}

export function focusError(form) {
  form.querySelector('[aria-invalid="true"]')?.focus()
}
