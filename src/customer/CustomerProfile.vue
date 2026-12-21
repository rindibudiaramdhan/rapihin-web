<script setup>
import AccountLayout from './AccountLayout.vue'
import AddressList from './AddressList.vue'
import { nextTick, reactive, ref } from 'vue'
import { Camera, LockKeyhole, Mail, Phone, Smile, UserRound } from '@lucide/vue'
import AccountField from './AccountField.vue'
import { customer, focusError, useDemoFailure, validPhone } from './useCustomerProfile'

const draft = reactive({ ...customer })
const errors = ref({})
const message = ref('')
const security = ref(false)
const fail = useDemoFailure('profil')
const fields = [
  { key: 'name', label: 'Nama Lengkap', type: 'text', icon: UserRound },
  { key: 'phone', label: 'Nomor WhatsApp / Telepon', type: 'tel', icon: Phone },
  { key: 'email', label: 'Email', type: 'email', icon: Mail },
]

async function save(event) {
  const form = event.currentTarget
  message.value = ''
  errors.value = {
    name: draft.name.trim() ? '' : 'Isi nama lengkap.',
    phone: validPhone(draft.phone) ? '' : 'Masukkan nomor WhatsApp yang valid.',
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim()) ? '' : 'Masukkan email yang valid.',
  }
  if (Object.values(errors.value).some(Boolean)) {
    await nextTick()
    return focusError(form)
  }
  if (fail()) {
    message.value = 'Profil gagal disimpan. Silakan coba lagi.'
    return
  }
  Object.assign(customer, draft, { name: draft.name.trim(), email: draft.email.trim() })
  message.value = 'Profil berhasil disimpan.'
}
</script>

<template>
  <AccountLayout description="Kelola informasi akun, data diri, dan daftar alamat Anda.">
    <div class="account-grid">
      <section class="identity">
        <form class="account-card identity-form" novalidate @submit.prevent="save" @input="message = ''">
          <div class="identity-top">
            <span class="customer-avatar" :class="{ alternate: draft.avatar }">
              <Smile v-if="draft.avatar" :size="46" />
              <template v-else>{{ customer.name.split(/\s+/).slice(0,2).map(s => s[0]).join('').toUpperCase() }}</template>
            </span>
            <div>
              <h2>{{ customer.name }}</h2>
              <button type="button" class="change-photo" @click="draft.avatar = !draft.avatar; message = ''">
                <Camera :size="16" /> Ubah Foto
              </button>
            </div>
          </div>
          <AccountField v-for="f in fields" :key="f.key" :icon="f.icon" :label="f.label" required :error="errors[f.key]">
            <input v-model="draft[f.key]" :name="f.key" :type="f.type" required :aria-invalid="!!errors[f.key]" />
          </AccountField>
          <button class="account-primary">Simpan Perubahan</button>
          <p v-if="message" role="status">{{ message }}</p>
        </form>
        <section class="account-card security-card">
          <span class="account-icon"><LockKeyhole :size="20" /></span>
          <div><h3>Keamanan Akun</h3><p>Perbarui kata sandi secara berkala</p></div>
          <button class="account-outline" :aria-expanded="security" @click="security = !security">Ubah Kata Sandi</button>
          <p v-if="security" role="status">Mode demo. Perubahan kata sandi tidak tersedia.</p>
        </section>
      </section>
      <AddressList />
    </div>
  </AccountLayout>
</template>
