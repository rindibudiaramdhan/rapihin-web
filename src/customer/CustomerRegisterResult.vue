<script setup>
import { computed, onMounted, ref } from 'vue'
import { Check, CircleAlert, CircleCheck, Clock, LogIn, MessageCircle, UserRound, ShoppingBag, PencilLine, WifiOff, RefreshCw } from '@lucide/vue'
import { normalizePhone } from '../auth'
import { useCustomerRegister } from './useCustomerRegister'
import CustomerSupport from './CustomerSupport.vue'

const { state } = useCustomerRegister()
defineEmits(['retry', 'reset'])
const failed = computed(() => state.result === 'failed')
const heading = ref(null)
const help = ref(null)
const phone = computed(() => '+62 ' + normalizePhone(state.data.phone).replace(/^(\d{3})(\d{3,4})(\d+)$/, '$1-$2-$3'))
const steps = [
  [Check, 'Data Diterima', 'Selesai'],
  [Clock, 'Proses Verifikasi Akun', 'Via OTP WhatsApp demo'],
  [ShoppingBag, 'Akun Aktif & Siap Pesan', 'Menunggu'],
]
onMounted(() => heading.value.focus({ preventScroll: true }))
</script>

<template>
  <div class="signup-result">
    <article :class="{ failed }">
      <span class="result-icon"><component :is="failed ? CircleAlert : CircleCheck" :size="40" /></span>
      <span class="result-label">{{ failed ? 'Pendaftaran Belum Berhasil' : 'Menunggu Verifikasi Akun' }}</span>
      <h1 ref="heading" tabindex="-1">{{ failed ? 'Pendaftaran Akun Gagal Diproses' : 'Pendaftaran Akun Berhasil!' }}</h1>
      <template v-if="failed">
        <p role="alert">Maaf, data pendaftaran Anda belum dapat kami kirimkan. Periksa kembali data yang Anda masukkan atau coba beberapa saat lagi.</p>
        <h2>Kemungkinan Penyebab &amp; Solusi</h2>
        <div class="solutions">
          <section>
            <h2><PencilLine /> Periksa Kembali Data Input</h2>
            <p>Pastikan nama lengkap, nomor WhatsApp aktif (+62), alamat, dan kata sandi minimal 6 karakter sudah benar.</p>
          </section>
          <section>
            <h2><WifiOff /> Gangguan Koneksi atau Server</h2>
            <p>Coba lagi saat koneksi stabil. Isian Anda tetap tersedia selama tab ini belum dimuat ulang atau ditutup.</p>
          </section>
        </div>
      </template>
      <p v-else>Terima kasih telah mendaftar di Rapih.in. Masuk dengan nomor WhatsApp Anda dan verifikasi kode demo untuk mengaktifkan akun.</p>
      <ol v-if="!failed" aria-label="Progres pendaftaran">
        <li v-for="([icon, title, detail], i) in steps" :key="title" :aria-current="i === 1 ? 'step' : undefined">
          <span><component :is="icon" :size="20" /></span>
          <strong>{{ title }}</strong>
          <small>{{ detail }}</small>
        </li>
      </ol>
      <section class="signup-summary">
        <h2><UserRound :size="21" /> {{ failed ? 'Ringkasan Data Terakhir yang Diinput' : 'Ringkasan Data Terdaftar' }}</h2>
        <dl>
          <div><dt>Nama Lengkap</dt><dd>{{ state.data.name.trim() }}</dd></div>
          <div><dt>Nomor WhatsApp</dt><dd>{{ phone }}</dd></div>
        </dl>
        <p v-if="!failed"><MessageCircle :size="20" /> Kode aktivasi hanya ditampilkan di halaman login. Tidak ada pesan WhatsApp yang dikirim.</p>
      </section>
      <div class="signup-actions">
        <button v-if="failed" type="button" @click="$emit('retry')"><RefreshCw :size="19" /> Coba Daftar Ulang</button>
        <RouterLink v-else to="/customer/login"><LogIn :size="19" /> Kembali ke Halaman Login</RouterLink>
        <button type="button" @click="help.showModal()"><MessageCircle :size="19" /> Hubungi CS via WhatsApp</button>
      </div>
    </article>
    <footer>
      <span>© 2026 Rapih.in. All rights reserved.</span>
      <RouterLink to="/customer/syarat-kebijakan?from=register&doc=terms">Syarat &amp; Ketentuan</RouterLink>
      <RouterLink to="/customer/syarat-kebijakan?from=register&doc=privacy">Kebijakan Privasi</RouterLink>
      <button type="button" @click="$emit('reset')">Reset demo</button>
    </footer>
    <dialog ref="help" aria-labelledby="support-title">
      <h2 id="support-title">Bantuan pendaftaran</h2>
      <template v-if="state.supportFailed">
        <p role="alert">CS belum tersedia. Silakan coba lagi.</p>
        <button type="button" @click="state.supportFailed = false">Coba lagi</button>
      </template>
      <CustomerSupport v-else />
      <p>Simulasi lokal. Tidak ada pesan yang dikirim.</p>
      <button type="button" @click="help.close()">Tutup</button>
    </dialog>
  </div>
</template>

<style scoped>
.signup-result {
  width: min(672px, 100%);
  min-width: 0;
  text-align: center;
  overflow-wrap: anywhere;
  & article { display: block; padding: 40px; margin: 0; }
  & article > .result-icon {
    width: 80px; height: 80px; border-radius: 50%; margin: 0 auto 20px; background: #c5fce6;
  }
  & article > .result-label {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px; width: auto; height: auto;
    padding: 6px 16px; border-radius: 20px; background: #e2fef2; font-weight: 700; font-size: 13px;
  }
  & .result-label::before { content: ''; width: 8px; height: 8px; border-radius: 50%; background: currentColor; }
  & h1 { margin: 24px 0 12px; font-size: clamp(24px, 4vw, 34px); line-height: 1.2; }
  & article > p { line-height: 24px; font-size: 16px; }
  & h2 { display: flex; align-items: center; gap: 10px; font-size: 18px; margin: 0 0 18px; }
  & ol { display: flex; margin: 36px -8px; padding: 0; list-style: none; }
  & li { width: 33.333%; position: relative; font-size: 14px; padding: 0 4px; }
  & li:not(:last-child)::after { content: ''; position: absolute; height: 2px; background: #16b8a6; top: 19px; left: calc(50% + 20px); width: calc(100% - 40px); }
  & li:nth-child(2)::after { background: #d9dfea; }
  & li span { display: grid; place-items: center; background: #16b8a6; color: white; border-radius: 50%; width: 40px; height: 40px; margin: 0 auto 12px; }
  & li:last-child span { background: #e2e7ff; color: #596470; }
  & li small { justify-content: center; }
  & section { background: #f2f3ff; border: 1px solid #bfc7d266; border-radius: 12px; padding: 24px; text-align: left; }
  & section svg { color: #00714d; }
  & dl, & .signup-actions { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 12px; }
  & dt { color: #3f4850; font-size: 13px; }
  & dd { font-weight: 700; margin-top: 4px; }
  & section p { display: flex; gap: 12px; padding-top: 20px; margin-top: 18px; line-height: 22px; border-top: 1px solid #d9dfea; }
  & .signup-actions { margin-top: 32px; }
  & .signup-actions > *, & dialog button { display: flex; justify-content: center; align-items: center; gap: 8px; padding: 8px; border-radius: 8px; min-height: 52px; color: white; font-size: 15px; background: #6b7280; }
  & .signup-actions button:last-child { background: #16b8a6; }
  & footer { margin-top: 54px; border: 0; gap: 8px 14px; }
  & dialog { width: min(400px, 90vw); padding: 24px; border: 0; border-radius: 12px; text-align: left; }
  & dialog::backdrop { background: #131b2e70; }
  & dialog button { margin-top: 16px; width: 100%; }
}
.signup-result .failed {
  & .result-icon, & .result-label { color: #ba1a1a; background: #ffdad6; }
  & h1 { font-size: 26px; }
  & > h2 { margin: 28px 0 12px; }
  & .signup-actions button:first-child { color: #131b2e; background: white; border: 1px solid #bfc7d2; }
  & .solutions { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 16px; margin-bottom: 24px; }
  & section { padding: 20px; }
  & h2 { font-size: 16px; }
  & .solutions svg { background: #e2fef2; padding: 8px; width: 40px; height: 40px; border-radius: 8px; }
  & .solutions p { padding: 0; border: none; font-size: 15px; }
  & .signup-summary h2 { padding-bottom: 12px; border-bottom: 1px solid #d9dfea; margin-bottom: 12px; }
}
@media (max-width: 620px) {
  .signup-result .failed .solutions { grid-template-columns: 100%; }
  .signup-result {
    & article, & section { padding: 18px 14px; }
    & dl, & .signup-actions { grid-template-columns: 100%; }
    & ol { flex-direction: column; gap: 20px; margin: 24px 0; }
    & li { width: 100%; text-align: left; padding-left: 52px; }
    & li span { position: absolute; left: 0; }
    & li small { justify-content: start; }
    & li:not(:last-child)::after { left: 19px; top: 40px; width: 2px; height: calc(100% - 20px); }
    & footer { margin-top: 16px; }
  }
}
</style>
