<script setup>
import { nextTick, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Building2, ChevronDown, Mailbox, NotebookText, StickyNote, UserRound } from '@lucide/vue'
import AccountLayout from './AccountLayout.vue'
import AccountField from './AccountField.vue'
import { normalizePhone } from '../auth'
import { addAddress, book, focusError, useDemoFailure, validPhone } from './useCustomerProfile'

const route = useRoute()
const router = useRouter()
const back = { path: '/customer/profil', query: { demo: route.query.demo } }
const fail = useDemoFailure('alamat')
const id = route.params.id
const current = book.addresses.find(item => item.id === id)
const locked = book.primaryId === id
const draft = reactive(current ? { ...current } : {
  type: 'Rumah', label: 'Rumah', name: '', phone: '', city: '', postal: '', street: '', note: '',
})
const primary = ref(locked)
const errors = ref({})
const message = ref('')
const saving = ref(false)

function displayPhone(phone) {
  const digits = normalizePhone(phone)
  return id && validPhone(phone) ? digits.replace(/^(\d{3})(\d{4})(\d+)$/, '$1-$2-$3') : digits
}
if (current) draft.phone = displayPhone(draft.phone)

async function submit(event) {
  if (saving.value) return
  const form = event.currentTarget
  const data = Object.fromEntries(Object.entries(draft).map(([key,value]) => [key, value.trim()]))
  message.value = ''
  errors.value = {
    label: data.label ? '' : 'Isi label alamat.',
    name: data.name ? '' : 'Isi nama penerima.',
    phone: validPhone(data.phone) ? '' : 'Masukkan nomor WhatsApp yang valid.',
    city: data.city ? '' : 'Pilih kota atau kecamatan.',
    postal: !data.postal || /^\d{5}$/.test(data.postal) ? '' : 'Gunakan lima angka.',
    street: data.street ? '' : 'Isi alamat lengkap.',
  }
  if (Object.values(errors.value).some(Boolean)) {
    await nextTick()
    return focusError(form)
  }
  if (fail()) {
    message.value = 'Alamat gagal disimpan. Silakan coba lagi.'
    return
  }
  saving.value = true
  data.phone = normalizePhone(data.phone)
  if (current) {
    Object.assign(current, data)
    if (primary.value) book.primaryId = id
  } else {
    addAddress(data, primary.value)
  }
  await router.replace(back)
}
</script>

<template>
  <AccountLayout :class="{ 'edit-address-page': id }"
    :description="id ? 'Ubah lokasi penjemputan pakaian baru untuk memudahkan pemesanan Anda.'
    : 'Tambahkan lokasi penjemputan pakaian baru untuk memudahkan pemesanan Anda.'">
    <section v-if="id && !current" class="account-card address-form">
      <p role="alert">Alamat tidak ditemukan.</p>
      <RouterLink :to="back" class="account-primary" replace>Kembali ke daftar alamat</RouterLink>
    </section>
    <form v-else class="account-card address-form" novalidate @submit.prevent="submit">
      <div class="address-label">
        <span id="address-label">Label Alamat</span>
        <div role="group" aria-labelledby="address-label" class="label-options">
          <button v-for="type in ['Rumah','Kantor','Apartemen','Lainnya']" :key="type" type="button"
            :aria-pressed="draft.type === type" @click="draft.type = type; draft.label = type">{{ type }}</button>
        </div>
        <label class="account-control">
          <input v-model="draft.label" name="label" aria-labelledby="address-label" :aria-invalid="!!errors.label" required />
        </label>
        <small v-if="errors.label" role="alert">{{ errors.label }}</small>
      </div>
      <div class="address-pair">
        <AccountField label="Nama Pengguna" :icon="UserRound" :error="errors.name" required>
          <input v-model="draft.name" name="name" placeholder="Contoh: Budi Santoso" :aria-invalid="!!errors.name" required />
        </AccountField>
        <AccountField label="Nomor WhatsApp / Telepon" prefix="+62" :error="errors.phone" required>
          <input v-model="draft.phone" name="phone" type="tel" placeholder="812-3456-7890" :aria-invalid="!!errors.phone"
            required @blur="draft.phone = displayPhone(draft.phone)" />
        </AccountField>
      </div>
      <div class="address-pair">
        <AccountField label="Kota / Kecamatan" :icon="Building2" :error="errors.city" required>
          <select v-model="draft.city" name="city" :aria-invalid="!!errors.city" required>
            <option disabled value="">Pilih Kota / Kecamatan</option>
            <option>Cilandak</option><option>Tebet</option>
          </select>
          <ChevronDown v-if="id" class="city-chevron" :size="18" aria-hidden="true" />
        </AccountField>
        <AccountField label="Kode Pos" :icon="Mailbox" :error="errors.postal">
          <input v-model="draft.postal" name="postal" inputmode="numeric" placeholder="Contoh: 12110" :aria-invalid="!!errors.postal" />
        </AccountField>
      </div>
      <AccountField label="Alamat Lengkap" :error="errors.street" required>
        <textarea v-model="draft.street" name="street" placeholder="Nama jalan, nomor rumah, gedung/apartemen, RT/RW"
          :aria-invalid="!!errors.street" required></textarea>
      </AccountField>
      <AccountField label="Catatan untuk Kurir (Opsional)" :icon="id ? StickyNote : NotebookText">
        <input v-model="draft.note" name="note" placeholder="Rumah pagar putih, bel di sebelah kiri" />
      </AccountField>
      <label class="primary-choice">
        <input v-model="primary" type="checkbox" :disabled="locked" /> Jadikan sebagai Alamat Utama
      </label>
      <p v-if="message" role="alert">{{ message }}</p>
      <div class="form-actions">
        <RouterLink class="account-outline" :to="back" replace>Batal</RouterLink>
        <button class="account-primary" :disabled="saving">Simpan Alamat</button>
      </div>
    </form>
  </AccountLayout>
</template>
