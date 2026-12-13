<script setup>
import { onMounted, ref } from 'vue'
import { BadgeCheck, X } from '@lucide/vue'
import RegisterAccount from './RegisterAccount.vue'
import RegisterBenefits from './RegisterBenefits.vue'
import './register.css'

const dialog = ref(null)
const info = ref('')
const messages = {
  help: ['Bantuan pendaftaran', 'Gunakan nomor WhatsApp aktif dan berkas contoh maksimal 5 MB. Dalam demo ini, layanan WhatsApp belum terhubung dan tidak ada pesan yang dikirim.'],
  privacy: ['Syarat & kebijakan demo', 'Gunakan data fiktif dan berkas contoh. Formulir ini tidak mengirim data ke server. Isian hilang saat Anda meninggalkan atau memuat ulang halaman.'],
  ready: ['Data langkah pertama lengkap', 'Berikutnya Anda akan mengisi area layanan, kapasitas harian, dan pengalaman. Prototipe ini baru mencakup langkah pertama. Pendaftaran belum dikirim.'],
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
          <span aria-hidden="true">1</span><i></i><span aria-hidden="true">2</span>
          <div aria-current="step"><small>Langkah 1 dari 2</small><strong>Data Mitra</strong></div>
        </div>
        <div class="reg-free"><BadgeCheck :size="18" /> Gratis Biaya Pendaftaran</div>
      </header>
      <div class="reg-layout">
        <RegisterAccount @complete="show('ready')" />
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
