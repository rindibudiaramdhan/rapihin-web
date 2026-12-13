<script setup>
import { nextTick, reactive, ref } from 'vue'
import { ArrowRight, LockKeyhole, Mail, MessageSquareText, UserRound } from '@lucide/vue'
import { demoAccount } from '../../auth'
import RegisterField from './RegisterField.vue'
import RegisterUpload from './RegisterUpload.vue'

const emit = defineEmits(['complete'])
const data = reactive({ name: '', phone: '', email: '', password: '', identity: null, selfie: null })
const errors = reactive({})
const form = ref(null)

async function validate() {
  const phone = data.phone.replace(/[\s()-]/g, '').replace(/^(\+?62|0)/, '')
  errors.name = data.name.trim() ? '' : 'Isi nama lengkap Anda.'
  errors.phone = /^8\d{8,11}$/.test(phone) ? '' : 'Masukkan nomor WhatsApp, misalnya 81234567890.'
  errors.email = !form.value.elements.email.validity.valid ? 'Masukkan alamat email yang valid.'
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
  <form ref="form" class="reg-form" novalidate @submit.prevent="validate">
    <h1>Daftar Jadi Mitra Rapih.in</h1>
    <p>Bergabunglah dengan jaringan jasa setrika profesional dan dapatkan pesanan pelanggan setiap hari.</p>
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
        :error="errors.password" @input="errors.password = ''" />
    </section>
    <section>
      <h2><span>02</span> Dokumen Kelengkapan Mitra</h2>
      <p class="reg-note">Demo · Gunakan data fiktif dan berkas contoh saja.</p>
      <RegisterUpload v-model="data.identity" v-model:error="errors.identity" id="identity" label="Dokumen Identitas" />
      <RegisterUpload v-model="data.selfie" v-model:error="errors.selfie" id="selfie" label="Foto Selfie" camera />
    </section>
    <button class="button primary" type="submit">Selanjutnya <ArrowRight :size="18" /></button>
    <div class="reg-login">Sudah terdaftar sebagai Mitra? <RouterLink to="/mitra/login">Masuk di sini</RouterLink></div>
  </form>
</template>
