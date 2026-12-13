<script setup>
import { nextTick, onMounted, reactive, ref } from 'vue'
import { BadgeCheck, X } from '@lucide/vue'
import RegisterAccount from './RegisterAccount.vue'
import RegisterAdditional from './RegisterAdditional.vue'
import RegisterBenefits from './RegisterBenefits.vue'
import './register.css'

const step = ref(1)
const progress = ref(null)
const account = reactive({ name: '', phone: '', email: '', password: '', identity: null, selfie: null })
const additional = reactive({ vehicle: '', area: '', address: '', capacity: '30–70 kg/hari', experience: '', accepted: false })

async function goTo(number) {
  step.value = number
  await nextTick()
  progress.value.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}

const dialog = ref(null)
const info = ref('')
const messages = {
  help: ['Bantuan pendaftaran', 'Gunakan nomor WhatsApp aktif dan berkas contoh maksimal 5 MB. Dalam demo ini, layanan WhatsApp belum terhubung dan tidak ada pesan yang dikirim.'],
  privacy: ['Syarat & kebijakan demo', 'Gunakan data fiktif dan berkas contoh. Formulir ini tidak mengirim data ke server. Isian hilang saat Anda meninggalkan atau memuat ulang halaman.'],
  terms: ['Syarat kemitraan · Demo', 'Mitra menjaga kebersihan pakaian, mengikuti petunjuk perawatan, dan menyelesaikan pesanan sesuai jadwal. Persetujuan ini hanya untuk simulasi.'],
  ready: ['Data pendaftaran lengkap', 'Kedua langkah sudah lengkap. Dalam demo ini, data belum dikirim dan akun belum dibuat.'],
}
function show(key) {
  info.value = key
  dialog.value.showModal()
}
onMounted(() => window.scrollTo(0, 0))
</script>

<template>
  <div class="registration">
    <main>
      <header>
        <div class="reg-progress">
          <span aria-hidden="true" :class="{ active: step === 1 }">1</span><i></i>
          <span aria-hidden="true" :class="{ active: step === 2 }">2</span>
          <div ref="progress" tabindex="-1" aria-current="step">
            <small>Langkah {{ step }} dari 2</small>
            <strong>{{ step === 1 ? 'Data Mitra' : 'Data Tambahan Mitra' }}</strong>
          </div>
        </div>
        <div class="reg-free"><BadgeCheck :size="18" /> Gratis Biaya Pendaftaran</div>
      </header>
      <div class="reg-layout">
        <div class="reg-form">
          <h1>Daftar Jadi Mitra Rapih.in</h1>
          <p>Bergabunglah dengan jaringan jasa setrika profesional dan dapatkan pesanan pelanggan setiap hari.</p>
          <RegisterAccount v-if="step === 1" :data="account" @complete="goTo(2)" />
          <RegisterAdditional v-else :data="additional" @back="goTo(1)" @terms="show('terms')" @complete="show('ready')" />
          <div class="reg-login">Sudah terdaftar sebagai Mitra? <RouterLink to="/mitra/login">Masuk di sini</RouterLink></div>
        </div>
        <RegisterBenefits @help="show('help')" />
      </div>
    </main>
    <footer>
      <span>© 2026 Rapih.in. All rights reserved.</span>
      <button @click="show('privacy')">Syarat &amp; Kebijakan</button>
      <button @click="show('help')">Hubungi Customer Support</button>
    </footer>
    <dialog ref="dialog" aria-labelledby="reg-info">
      <button aria-label="Tutup" @click="dialog.close()"><X /></button>
      <h2 id="reg-info">{{ messages[info]?.[0] }}</h2>
      <p>{{ messages[info]?.[1] }}</p>
    </dialog>
  </div>
</template>
