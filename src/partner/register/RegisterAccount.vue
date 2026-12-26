<script setup>
import { nextTick, reactive, ref } from 'vue'
import { ArrowRight, IdCard, Landmark, LockKeyhole, Mail, MessageSquareText, Motorbike, UserRound } from '@lucide/vue'
import { demoAccount, normalizePhone, phoneAccount } from '../../auth'
import RegisterField from './RegisterField.vue'
import RegisterUpload from './RegisterUpload.vue'

const emit = defineEmits(['complete'])
const { data } = defineProps({ data: { type: Object, required: true } })
const errors = reactive({})
const form = ref(null)

async function validate() {
  const phone = normalizePhone(data.phone)
  errors.name = data.name.trim() ? '' : 'Isi nama lengkap Anda.'
  errors.phone = !/^8\d{8,11}$/.test(phone) ? 'Masukkan nomor WhatsApp, misalnya 81234567890.'
    : phoneAccount(phone) ? 'Nomor WhatsApp sudah terdaftar. Silakan masuk.' : ''
  errors.email = !form.value.elements.email.validity.valid || data.email.length > 120 ? 'Masukkan alamat email yang valid (maksimal 120 karakter).'
    : demoAccount('mitra', data.email) ? 'Email sudah terdaftar. Silakan masuk.' : ''
  errors.password = data.password.length >= 8 ? '' : 'Gunakan minimal 8 karakter.'
  for (const key of ['identity', 'selfie']) {
    if (!data[key] && !errors[key]) errors[key] = 'Pilih berkas contoh terlebih dahulu.'
  }
  if (!Object.values(errors).some(Boolean)) return emit('complete')
  await nextTick()
  form.value.querySelector('[aria-invalid="true"]')?.focus()
}
</script>

<template>
  <form ref="form" novalidate @submit.prevent="validate">
    <div class="requirements" role="group" aria-labelledby="requirements-title">
      <strong id="requirements-title">Syarat menjadi Mitra</strong>
      <ul>
        <li><IdCard :size="19" aria-hidden="true" />Pemilik atau penanggung jawab berusia minimal 21 tahun dan memiliki KTP yang masih berlaku.</li>
        <li><Motorbike :size="19" aria-hidden="true" />Memiliki kendaraan yang aman dan berfungsi baik.</li>
        <li><Landmark :size="19" aria-hidden="true" />Memiliki rekening bank atas nama pemilik atau Mitra untuk pencairan dana.</li>
      </ul>
    </div>
    <section>
      <h2><span>01</span> Data Akun Mitra</h2>
      <RegisterField v-model="data.name" id="name" label="Nama Lengkap" :icon="UserRound"
        placeholder="Contoh: Ibu Siti Aminah" autocomplete="name" :error="errors.name" @input="errors.name = ''" />
      <div class="reg-contact">
        <RegisterField v-model="data.phone" id="phone" label="Nomor WhatsApp Aktif" type="tel"
          placeholder="812-3456-7890" autocomplete="tel-national" :error="errors.phone" @input="errors.phone = ''">
          <MessageSquareText :size="14" /> Untuk notifikasi pesanan dan verifikasi akun
        </RegisterField>
        <RegisterField v-model="data.email" id="email" label="Alamat Email" type="email" :icon="Mail"
          placeholder="nama@email.com" autocomplete="email" :error="errors.email" @input="errors.email = ''" />
      </div>
      <RegisterField v-model="data.password" id="password" label="Buat password baru" type="password"
        :icon="LockKeyhole" placeholder="Minimal 8 karakter" autocomplete="new-password"
        :error="errors.password" @input="errors.password = ''">
        Buat password demo minimal 8 karakter. Hindari password akun asli.
      </RegisterField>
    </section>
    <section>
      <h2><span>02</span> Dokumen Kelengkapan Mitra</h2>
      <p class="reg-note">Gunakan data fiktif dan berkas contoh untuk demo. Jangan unggah KTP asli. Nama dan profil kerja disimpan di browser untuk demo HR. Berkas hanya ditampilkan di tab ini.</p>
      <RegisterUpload v-model="data.identity" v-model:error="errors.identity" id="identity" label="KTP yang masih berlaku" />
      <RegisterUpload v-model="data.selfie" v-model:error="errors.selfie" id="selfie" label="Foto Selfie" camera />
    </section>
    <button class="button primary" type="submit">Selanjutnya <ArrowRight :size="18" aria-hidden="true" /></button>
  </form>
</template>

<style scoped>
.requirements {
  margin-top: 20px;
  padding: 16px;
  border: 1px solid #bcece6;
  border-radius: 12px;
  background: #edfcfa;
}
ul { display: grid; gap: 10px; padding: 0; margin: 12px 0 0; }
li { display: flex; gap: 10px; font-size: var(--label); }
svg { flex: none; color: var(--role-strong); margin-top: 2px; }
</style>
