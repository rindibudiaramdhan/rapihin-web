<script setup>
import { onMounted, ref } from 'vue'
import {
  BadgeCheck, BellRing, Check, CircleAlert, CircleCheck, ClipboardCheck, Clock,
  Headset, LogIn, PencilLine, RefreshCw, Store, WifiOff, X,
} from '@lucide/vue'

const { failed } = defineProps({ failed: Boolean, failure: String, busy: Boolean, summary: { type: Object, required: true } })
defineEmits(['edit', 'retry', 'help'])
const heading = ref(null)
onMounted(() => heading.value.focus({ preventScroll: true }))
const stages = [
  [Check, 'Pendaftaran diterima', 'Selesai'],
  [Clock, 'Ditinjau tim verifikasi', 'Sedang berlangsung'],
  [Store, 'Akun aktif & siap menerima pesanan', 'Menunggu persetujuan'],
]
</script>

<template>
  <main class="reg-result" :class="{ failed }">
    <div class="result-progress">
      <div><span><Check /></span><div><small>Langkah 1 &amp; 2</small>Data Mitra</div></div>
      <i></i>
      <div><span><component :is="failed ? X : BadgeCheck" /></span>
        <div><small>{{ failed ? 'Gagal dikirim' : 'Sedang ditinjau' }}</small>{{ failed ? 'Pengiriman data' : 'Verifikasi Mitra' }}</div>
      </div>
    </div>
    <article>
      <div class="outcome">
        <span><component :is="failed ? CircleAlert : CircleCheck" :size="40" /></span>
        <h1 ref="heading" tabindex="-1">{{ failed ? 'Pendaftaran Mitra Gagal Diproses' : 'Pendaftaran Mitra Berhasil Dikirim!' }}</h1>
        <p v-if="failure === 'duplicate'" role="alert">Email atau nomor WhatsApp sudah terdaftar. Periksa kembali data akun Anda.</p>
        <p v-else-if="failure === 'storage'" role="alert">Profil belum tersimpan. Periksa izin penyimpanan browser, lalu coba kirim ulang.</p>
        <p v-else-if="failed" role="alert">Data pendaftaran Anda belum terkirim. Periksa kembali isian Anda atau coba kirim ulang.</p>
        <p v-else>Terima kasih telah mendaftar sebagai Mitra Rapih.in. Tim kami akan meninjau data Anda sebelum akun dapat diaktifkan.</p>
      </div>

      <section v-if="failure === 'storage'">
        <h2>Penyimpanan profil demo</h2>
        <p>Pastikan browser mengizinkan penyimpanan data situs dan masih memiliki ruang kosong. Tetap di halaman ini agar isian tidak hilang.</p>
      </section>
      <section v-else-if="failed && !failure">
        <h2>Kemungkinan Penyebab &amp; Solusi</h2>
        <div class="causes">
          <div><ClipboardCheck /><div><strong>Periksa kembali data</strong><p>Pastikan nomor WhatsApp aktif dan data sudah terisi dengan benar.</p></div></div>
          <div><WifiOff /><div><strong>Gangguan koneksi atau server</strong><p>Periksa koneksi internet Anda dan coba kirim ulang beberapa saat lagi.</p></div></div>
        </div>
      </section>
      <section v-else-if="!failed" class="stages">
        <h2>Status &amp; Tahapan Verifikasi</h2>
        <ol>
          <li v-for="([icon, label, note], index) in stages" :key="label" :aria-current="index === 1 ? 'step' : undefined">
            <span><component :is="icon" :size="21" /></span>
            <div><strong>{{ label }}</strong><p>{{ note }}</p></div>
          </li>
        </ol>
      </section>

      <section class="summary">
        <h2>{{ failed ? 'Ringkasan Data Terakhir' : 'Ringkasan Pendaftaran' }}</h2>
        <dl>
          <div v-for="(value, label) in summary" :key="label">
            <dt>{{ label }}</dt><dd>{{ value }}</dd>
          </div>
        </dl>
        <p v-if="!failed" class="notice"><BellRing :size="20" /> Masuk dengan email dan kata sandi yang baru didaftarkan untuk memantau keputusan HR. Gunakan tab ini tanpa memuat ulang halaman.</p>
      </section>

      <div class="result-actions">
        <template v-if="failed">
          <button class="button edit" :disabled="busy" @click="$emit('edit')"><PencilLine :size="18" /> Periksa &amp; Edit Data Pendaftaran</button>
          <button v-if="failure !== 'duplicate'" class="button secondary" :disabled="busy" aria-live="polite" @click="$emit('retry')">
            <RefreshCw :size="18" /> {{ busy ? 'Mengirim…' : 'Coba Kirim Ulang' }}
          </button>
        </template>
        <RouterLink v-else class="button edit" to="/mitra/login?method=email"><LogIn :size="18" /> Kembali ke Halaman Login</RouterLink>
        <button class="button primary" @click="$emit('help')"><Headset :size="18" /> Hubungi Tim CS Mitra via WhatsApp</button>
      </div>
      <p class="demo">{{ failed ? 'Akun belum dibuat. Isian masih tersedia untuk diperbaiki.' : 'Demo · Profil masuk ke antrean HR di browser ini. Tidak ada pesan yang dikirim.' }}</p>
    </article>
  </main>
</template>

<style scoped>
.registration .reg-result {
  width: min(848px, 100% - 32px);
  margin: 40px auto;
  --accent: var(--role-strong);
  --tint: #b6faef;
}
.reg-result.failed { --accent: var(--danger); --tint: #ffddd9; }
.reg-result svg { flex: none; }
.result-progress, .result-progress > div, .result-progress span, .outcome span, li span {
  display: flex;
  align-items: center;
  justify-content: center;
}
.result-progress { align-items: start; margin: 0 auto 28px; gap: 12px; font-size: var(--label); font-weight: 650; }
.result-progress > div { gap: 8px; flex-direction: column; text-align: center; flex: 1; }
.result-progress span, li span {
  flex: none;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--role-strong);
  color: white;
}
.result-progress i { margin-top: 19px; height: 2px; background: var(--accent); flex: .5; }
.failed .result-progress > div:last-child span { color: var(--danger); background: var(--danger-bg); border: 1px solid; }
.failed .result-progress > div:last-child small { color: var(--danger); }
article, .stages, .summary, .causes > div { border: 1px solid var(--line); border-radius: var(--radius-card); padding: 16px; }
article { background: white; box-shadow: var(--shadow); display: grid; grid-template-columns: minmax(0,1fr); gap: 24px; }
.outcome { text-align: center; }
.outcome span { background: var(--tint); color: var(--accent); width: 80px; height: 80px; border-radius: 50%; margin: 0 auto 20px; }
.registration .outcome h1 { font-size: 1.5rem; margin-bottom: 12px; }
.outcome p { max-width: 650px; margin: auto; }
.registration article h2 { font-size: 1.125rem; margin-bottom: 20px; letter-spacing: -.015em; }
.stages, .causes > div, .failed .summary, dl > div { background: var(--field); }
ol, .causes, dl, .result-actions { display: grid; gap: 12px; margin: 0; padding: 0; }
ol { list-style: none; gap: 24px; }
li, .causes > div, .notice { display: flex; align-items: start; gap: 12px; font-size: var(--label); }
li { position: relative; }
li p { font-size: var(--caption); margin-top: 2px; }
li:not(:last-child)::after { content: ''; position: absolute; top: 44px; bottom: -20px; left: 19px; background: var(--brand); width: 2px; }
li:nth-child(2)::after { background: #b8c2d1; }
li:last-child span { background: #dae2fd; color: var(--muted); }
.causes svg { color: var(--role-strong); padding: 7px; background: var(--role-soft); border-radius: 8px; width: 36px; height: 36px; }
.causes p { margin-top: 6px; }
dl > div { padding: 14px; border-radius: var(--radius-control); }
dl > div:last-child { grid-column: 1 / -1; }
dt { font-size: var(--caption); color: var(--role-strong); }
dd { margin-top: 4px; font-weight: 600; white-space: pre-line; }
.failed dl { gap: 0; }
.failed dl > div { border-top: 1px solid var(--line); padding: 12px 8px 12px 0; border-radius: 0; }
.registration .notice { margin-top: 16px; padding: 14px; color: #064970; background: #eaf5ff; font-size: var(--caption); border-radius: 8px; }
.registration .result-actions .button { min-height: 52px; margin: 0; text-align: center; }
.result-actions a.button { padding: 12px 16px; text-decoration: none; }
@media (max-width: 359px) {
  .registration .result-actions a.button { font-size: var(--label); }
}
.registration .result-actions .edit { background: #e1e6ee; color: var(--ink); }
.registration .result-actions .edit:hover { background: #ced8e4; }
.failed .primary { grid-column: 1 / -1; }
.demo { font-size: var(--caption); text-align: center; margin-top: -8px; }
@media (min-width: 768px) {
  article { padding: 40px; gap: 32px; }
  .result-progress { max-width: 680px; align-items: center; }
  .result-progress > div { flex-direction: row; text-align: left; flex: none; }
  .failed .result-progress { max-width: 576px; align-items: start; margin-bottom: 32px; }
  .failed .result-progress > div { flex-direction: column; text-align: center; gap: 4px; }
  .reg-result:not(.failed) .result-progress i { margin-top: 0; }
  .result-progress i { flex: 1; margin: 0 12px; }
  .summary, .stages { padding: 24px; }
  .causes, dl, .result-actions { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .result-actions { grid-template-columns: auto auto; justify-content: center; }
  .result-actions a.button { padding-inline: 28px; }
  .failed .result-actions { grid-template-columns: 1fr 1fr; }
  ol { grid-template-columns: repeat(3, 1fr); }
  li { flex-direction: column; }
  li:not(:last-child)::after { left: 52px; top: 19px; height: 2px; width: calc(100% - 40px); }
}
</style>
