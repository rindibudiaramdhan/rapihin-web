<script setup>
import { ref } from 'vue'
import { BadgeCheck, X } from '@lucide/vue'
import BrandMark from './BrandMark.vue'
import LoginForm from './design/LoginForm.vue'
import { roles } from './roles'
import './design/login.css'

const props = defineProps({ role: { type: String, required: true } })
const account = roles[props.role]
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
        <BrandMark />
        <div class="intro-message">
          <h2>{{ account.headline }}</h2>
          <p>{{ account.intro }}</p>
        </div>
        <div class="service-photo">
          <img src="./design/layanan.jpg" alt="Ruang layanan setrika dengan deretan pakaian yang sudah rapi" />
          <span><BadgeCheck :size="18" aria-hidden="true" /> Setrika Service &amp; Care</span>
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
          <LoginForm :role="role" />
        </div>
      </section>
    </main>
    <footer>
      <span>© 2026 rapih.in</span>
      <button type="button" @click="showInfo(false)">Privasi demo</button>
      <button type="button" @click="showInfo(true)">Bantuan masuk</button>
    </footer>
    <dialog ref="info" aria-labelledby="info-title">
      <button type="button" aria-label="Tutup" @click="info.close()"><X /></button>
      <h2 id="info-title">{{ help ? 'Bantuan masuk' : 'Privasi demo' }}</h2>
      <p v-if="help">Pilih “Gunakan akun demo” lalu tekan “Masuk sebagai {{ account.label }}”.
        <template v-if="account.publicLogin">Untuk WhatsApp, coba nomor 81234567890. Salin kode yang muncul di layar.</template>
        Untuk mengganti peran, keluar dahulu atau buka tab terpisah.</p>
      <p v-else>Gunakan data fiktif. Tidak ada pesan yang dikirim. Akun baru dan perubahan kata sandi hilang saat halaman dimuat ulang. Sesi berlaku di tab ini. Pesanan dan profil simulasi untuk verifikasi HR tersimpan di browser dan dapat terlihat di tab lain.</p>
    </dialog>
  </div>
</template>
