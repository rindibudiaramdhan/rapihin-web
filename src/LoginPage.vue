<script setup>
import { computed, ref, useSlots } from 'vue'
import CustomerSupport from './customer/CustomerSupport.vue'
import { BadgeCheck, X, Truck, Banknote, Headset, ShieldCheck } from '@lucide/vue'
import BrandMark from './BrandMark.vue'
import LoginForm from './design/LoginForm.vue'
import { roles } from './roles'
import './design/login.css'
import './design/mitra-login.css'
import './design/customer-login.css'

const props = defineProps({ role: { type: String, required: true } })
const account = roles[props.role]
const customer = props.role === 'customer'
const mitra = props.role === 'mitra'
const localPortal = Boolean(useSlots().default)
const intro = mitra ? {
  headline: 'Kelola Pesanan Setrika Lebih Mudah & Teratur',
  intro: 'Platform jasa setrika yang menghubungkan pelanggan dengan mitra setrika lokal terpercaya, memberikan solusi praktis untuk kebutuhan rumah tangga sekaligus membuka peluang penghasilan bagi masyarakat.',
  benefits: [
    [Truck, 'Pesanan Terjadwal', 'Mitra datang dan lakukan pesanan setrika pakaian pelanggan tepat waktu.'],
    localPortal
      ? [Banknote, 'Pendapatan simulasi', 'Setelah serah terima, coba pencairan di dompet simulasi.']
      : [Banknote, 'Pembayaran Transparan & Otomatis', 'Pendapatan tercatat otomatis dan cair langsung ke rekening Anda.'],
    [Headset, 'Dukungan Mitra 24/7', 'Tim bantuan khusus siap mendampingi kendala operasional via WhatsApp.'],
  ],
} : account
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
  <div class="portal" :class="{ 'api-portal': !!$slots.default }">
    <p v-if="mitra && !$slots.default" class="demo-notice">Demo · Gunakan data fiktif. Tidak ada pesan yang dikirim.</p>
    <main class="login-layout">
      <aside class="intro-panel">
        <div v-if="customer || mitra" class="customer-brand">
          <img src="./design/customer-iron.svg" alt="" width="64" height="64" />
          <div><strong>RAPIH.IN</strong>Home Care &amp; Services</div>
        </div>
        <BrandMark v-else />
        <div class="intro-message">
          <h2>{{ intro.headline }}</h2>
          <p>{{ intro.intro }}</p>
        </div>
        <div class="service-photo">
          <img src="./design/layanan.jpg" alt="Ruang layanan setrika dengan deretan pakaian yang sudah rapi" />
          <span><BadgeCheck :size="18" aria-hidden="true" /> {{ customer ? 'Dipercaya 1.200+ Pelanggan' : mitra ? 'Dipercaya 1.200+ Mitra Aktif' : 'Setrika Service & Care' }}</span>
        </div>
        <ul class="benefits">
          <li v-for="[icon, title, detail] in intro.benefits" :key="title">
            <component :is="icon" :size="20" aria-hidden="true" />
            <div><strong>{{ title }}</strong><p>{{ detail }}</p></div>
          </li>
        </ul>
      </aside>
      <section class="login-panel" aria-labelledby="login-title">
        <div class="login-content">
          <slot>
            <span v-if="mitra" class="partner-label"><ShieldCheck :size="15" /> Portal Mitra Resmi Rapih.in</span>
            <span v-else-if="!customer" class="mitra-badge"><component :is="account.icon" :size="15" aria-hidden="true" /> Portal {{ account.label }} · Demo</span>
            <LoginForm ref="form" :role="role" />
          </slot>
        </div>
      </section>
    </main>
    <footer v-if="$slots.default">
      <span>© 2026 Rapih.in</span>
      <span>Pengembangan lokal · Gunakan email atau WhatsApp milik Anda</span>
    </footer>
    <footer v-else>
      <span>{{ customer || mitra ? '© 2026 Rapih.in. All rights reserved.' : '© 2026 rapih.in' }}</span>
      <RouterLink v-if="customer" :to="policyLink">Syarat &amp; Kebijakan</RouterLink>
      <button v-else type="button" @click="showInfo(false)">{{ mitra ? 'Syarat & Kebijakan' : 'Privasi demo' }}</button>
      <button type="button" @click="showInfo(true)">{{ customer || mitra ? 'Hubungi Customer Support' : 'Bantuan masuk' }}</button>
    </footer>
    <dialog v-if="!$slots.default" ref="info" aria-labelledby="info-title">
      <button type="button" aria-label="Tutup" @click="info.close()"><X /></button>
      <h2 v-if="customer" id="info-title">Hubungi Customer Support</h2>
      <h2 v-else-if="mitra" id="info-title">{{ help ? 'Hubungi Customer Support' : 'Syarat & Kebijakan' }}</h2>
      <h2 v-else id="info-title">{{ help ? 'Bantuan masuk' : 'Privasi demo' }}</h2>
      <CustomerSupport v-if="customer" />
      <template v-else-if="mitra && help">
        <p>Bantuan demo Mitra. Coba nomor 81234567890 dan salin kode yang muncul di layar. Untuk Email, gunakan akun demo lalu pilih Masuk sebagai Mitra. CS tidak terhubung ke layanan nyata.</p>
        <div v-if="form?.step === 'login'" class="partner-tools">
          <button type="button" class="button primary" @click="info.close(); form.fillDemoAccount()">Gunakan akun demo</button>
          <button type="button" class="text-action" @click="info.close(); form.demoRegistration()">Coba demo verifikasi HR</button>
        </div>
      </template>
      <p v-else-if="help">Pilih “Gunakan akun demo” lalu tekan “Masuk sebagai {{ account.label }}”.
        <template v-if="account.publicLogin">Untuk WhatsApp, coba nomor 81234567890. Salin kode yang muncul di layar.</template>
        Untuk mengganti peran, keluar dahulu atau buka tab terpisah.</p>
      <p v-else>Gunakan data fiktif. Tidak ada pesan yang dikirim. Akun baru dan perubahan kata sandi hilang saat halaman dimuat ulang. Sesi berlaku di tab ini. Pesanan dan profil simulasi untuk verifikasi HR tersimpan di browser dan dapat terlihat di tab lain.</p>
    </dialog>
  </div>
</template>

<style scoped>
@media (min-width: 881px) {
  .portal.api-portal .intro-panel {
    background: linear-gradient(125deg, #006f63, #006465);
    padding: 28px;
    gap: 18px;
  }
  .portal.api-portal .intro-message h2 { font-size: 1.75rem; line-height: 1.25; }
  .portal.api-portal .service-photo img { height: 160px; }
  .portal.api-portal .benefits { gap: 10px; }
  .portal.api-portal .benefits li { padding: 10px 14px; }
}
</style>
