<script setup>
import { BadgeCheck, Truck, Banknote, Headset } from '@lucide/vue'
import BrandMark from './BrandMark.vue'
import { roles } from './roles'
import './design/login.css'
import './design/mitra-login.css'
import './design/customer-login.css'

const props = defineProps({ role: { type: String, required: true } })
const account = roles[props.role]
const customer = props.role === 'customer'
const mitra = props.role === 'mitra'
const intro = mitra ? {
  headline: 'Kelola Pesanan Setrika Lebih Mudah & Teratur',
  intro: 'Platform jasa setrika yang menghubungkan pelanggan dengan mitra setrika lokal terpercaya, memberikan solusi praktis untuk kebutuhan rumah tangga sekaligus membuka peluang penghasilan bagi masyarakat.',
  benefits: [
    [Truck, 'Pesanan Terjadwal', 'Mitra datang dan lakukan pesanan setrika pakaian pelanggan tepat waktu.'],
    [Banknote, 'Pendapatan', 'Pantau pendapatan dari tugas yang selesai.'],
    [Headset, 'Dukungan Mitra 24/7', 'Tim bantuan khusus siap mendampingi kendala operasional via WhatsApp.'],
  ],
} : account
</script>

<template>
  <div class="portal api-portal">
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
          <slot />
        </div>
      </section>
    </main>
    <footer>
      <span>© 2026 Rapih.in</span>
      <span>Pengembangan lokal · Gunakan email atau WhatsApp milik Anda</span>
    </footer>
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
