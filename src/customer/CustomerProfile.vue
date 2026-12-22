<script setup>
import AccountLayout from './AccountLayout.vue'
import AddressList from './AddressList.vue'
import { nextTick, reactive, ref } from 'vue'
import { LockKeyhole, Mail, Phone, UserRound } from '@lucide/vue'
import CustomerAvatar from './CustomerAvatar.vue'
import ProfilePhotoPicker from './ProfilePhotoPicker.vue'
import { useProfilePhoto } from './useProfilePhoto'
import AccountField from './AccountField.vue'
import { commitProfile, customer, focusError, useDemoFailure, validPhone } from './useCustomerProfile'

const draft = reactive({ ...customer })
const errors = ref({})
const message = ref('')
const failed = ref(false)
const photo = useProfilePhoto(draft)
const { busy, error: photoError } = photo

const security = ref(false)
const fail = useDemoFailure('profil')
const fields = [
  { key: 'name', label: 'Nama Lengkap', type: 'text', icon: UserRound },
  { key: 'phone', label: 'Nomor WhatsApp / Telepon', type: 'tel', icon: Phone },
  { key: 'email', label: 'Email', type: 'email', icon: Mail },
]

function undoPhoto() {
  photo.cancel()
  draft.avatar = customer.avatar
  message.value = ''
}

async function save(event) {
  if (busy.value) return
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
  failed.value = fail()
  if (failed.value) {
    message.value = 'Profil gagal disimpan. Silakan coba lagi.'
    return
  }
  commitProfile(draft)
  photo.cancel()
  message.value = 'Profil berhasil disimpan.'
}
</script>

<template>
  <AccountLayout description="Kelola informasi akun, data diri, dan daftar alamat Anda.">
    <div class="account-grid">
      <section class="identity">
        <form class="account-card identity-form" novalidate @submit.prevent="save" @input="message = ''">
          <div class="identity-top">
            <CustomerAvatar :name="customer.name" :photo="draft.avatar" />
            <div>
              <h2>{{ customer.name }}</h2>
              <ProfilePhotoPicker @select="message = ''; photo.select($event)" />
            </div>
          </div>
          <div v-if="busy || photoError || draft.avatar !== customer.avatar" class="photo-feedback">
            <p v-if="busy" role="status">Memproses foto…</p>
            <p v-else-if="photoError" role="alert">{{ photoError }}</p>
            <p v-else role="status">Foto belum disimpan</p>
            <button v-if="busy || draft.avatar !== customer.avatar" type="button" @click="undoPhoto">Batalkan perubahan foto</button>
          </div>
          <AccountField v-for="f in fields" :key="f.key" :icon="f.icon" :label="f.label" required :error="errors[f.key]">
            <input v-model="draft[f.key]" :name="f.key" :type="f.type" required :aria-invalid="!!errors[f.key]" />
          </AccountField>
          <button class="account-primary" :disabled="busy">Simpan Perubahan</button>
          <p v-if="message" class="profile-result" :class="{ failed }" role="status">{{ message }}</p>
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
