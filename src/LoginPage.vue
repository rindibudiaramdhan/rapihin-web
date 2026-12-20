<script setup>
import { computed, ref } from 'vue'
import CustomerSupport from './customer/CustomerSupport.vue'
import { BadgeCheck, X } from '@lucide/vue'
import BrandMark from './BrandMark.vue'
import LoginForm from './design/LoginForm.vue'
import { roles } from './roles'
import './design/login.css'
import './design/customer-login.css'

const props = defineProps({ role: { type: String, required: true } })
const account = roles[props.role]
const customer = props.role === 'customer'
const form = ref(null)
const policyLink = computed(() => ({
  name: 'customer-policy',
  query: form.value?.step === 'register' ? { from: 'register' }
    : form.value?.method === 'email' ? { from: 'email' } : {},
}))
const info = ref(null)
const help = ref(false)
function showInfo(isHelp) {
  help.value = isHelp
  info.value.showModal()
}
</script>

<template>
  <div class="portal">
    <main class="login-layout">
      <aside class="intro-panel">
        <div v-if="customer" class="customer-brand">
          <img src="./design/customer-iron.svg" alt="" width="64" height="64" />
          <div><strong>RAPIH.IN</strong>Home Care &amp; Services</div>
        </div>
        <BrandMark v-else />
        <div class="intro-message">
          <h2>{{ account.headline }}</h2>
          <p>{{ account.intro }}</p>
        </div>
        <div class="service-photo">
          <img src="./design/layanan.jpg" alt="Ruang layanan setrika dengan deretan pakaian yang sudah rapi" />
          <span><BadgeCheck :size="18" aria-hidden="true" /> {{ customer ? 'Dipercaya 1.200+ Pelanggan' : 'Setrika Service & Care' }}</span>
        </div>
        <ul class="benefits">
          <li v-for="[icon, title, detail] in account.benefits" :key="title">
            <component :is="icon" :size="20" aria-hidden="true" />
            <div><strong>{{ title }}</strong><p>{{ detail }}</p></div>
          </li>
        </ul>
      </aside>
      <section class="login-panel" aria-labelledby="login-title">
        <div class="login-content">
          <span class="mitra-badge"><component :is="account.icon" :size="15" aria-hidden="true" /> Portal {{ account.label }} · Demo</span>
          <LoginForm ref="form" :role="role" />
        </div>
      </section>
    </main>
    <footer>
      <span>{{ customer ? '© 2026 Rapih.in. All rights reserved.' : '© 2026 rapih.in' }}</span>
      <RouterLink v-if="customer" :to="policyLink">Syarat &amp; Kebijakan</RouterLink>
      <button v-else type="button" @click="showInfo(false)">Privasi demo</button>
      <button type="button" @click="showInfo(true)">{{ customer ? 'Hubungi Customer Support' : 'Bantuan masuk' }}</button>
    </footer>
    <dialog ref="info" aria-labelledby="info-title">
      <button type="button" aria-label="Tutup" @click="info.close()"><X /></button>
      <h2 v-if="customer" id="info-title">Hubungi Customer Support</h2>
      <h2 v-else id="info-title">{{ help ? 'Bantuan masuk' : 'Privasi demo' }}</h2>
      <template v-if="customer">
        <CustomerSupport />
        <h3>Bantuan masuk</h3>
      </template>
      <p v-if="help">Pilih “Gunakan akun demo” lalu tekan “Masuk sebagai {{ account.label }}”.
        <template v-if="account.publicLogin">Untuk WhatsApp, coba nomor 81234567890. Salin kode yang muncul di layar.</template>
        Untuk mengganti peran, keluar dahulu atau buka tab terpisah.</p>
      <p v-else>Gunakan data fiktif. Tidak ada pesan yang dikirim. Akun baru dan perubahan kata sandi hilang saat halaman dimuat ulang. Sesi berlaku di tab ini. Pesanan dan profil simulasi untuk verifikasi HR tersimpan di browser dan dapat terlihat di tab lain.</p>
    </dialog>
  </div>
</template>
