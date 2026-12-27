<script setup>
import { computed, ref } from 'vue'
import { ArrowRight, CheckCircle2, Clock, CircleAlert, Truck } from '@lucide/vue'
import BrandMark from '../BrandMark.vue'
import BrandPreview from './BrandPreview.vue'
import LoginMethod from './LoginMethod.vue'

const method = ref('whatsapp')
const phone = computed(() => method.value === 'whatsapp')
const state = ref('Normal')
const palette = [
  ['Teal', 'brand'], ['Aqua', 'aqua'], ['Lagoon', 'lagoon'], ['Kuning', 'sun'],
  ['Aksi', 'role-strong'], ['Teks', 'ink'], ['Latar', 'role-background'], ['Galat', 'danger'],
]
const theme = getComputedStyle(document.documentElement)
const colors = palette.map(([name, key]) => ({ name, hex: theme.getPropertyValue('--' + key).trim().toUpperCase() }))
</script>

<template>
  <main class="guide">
    <header>
      <BrandMark />
      <RouterLink to="/mitra/login">Buka portal <ArrowRight :size="16" aria-hidden="true" /></RouterLink>
    </header>
    <h1>Sistem desain Mitra</h1>
    <BrandPreview />
    <div class="examples">
      <div class="mitra-hero">
        <img src="./layanan.jpg" alt="" />
        <div>
          <h2>Kelola pesanan setrika lebih mudah</h2>
          <p>Pantau jadwal, status pekerjaan, dan pendapatan di satu tempat.</p>
          <strong><Truck :size="20" aria-hidden="true" /> Pesanan terjadwal</strong>
        </div>
      </div>
      <section class="mitra-card sample">
        <h2>Masuk ke akun Mitra</h2>
        <LoginMethod v-model="method" />
        <div class="field">
          <label for="sample">{{ phone ? 'Nomor WhatsApp' : 'Email' }}</label>
          <input id="sample" :key="method" :type="phone ? 'tel' : 'email'" autocomplete="off"
            :placeholder="phone ? '+62 812 3456 7890' : 'mitra@contoh.id'"
            :aria-invalid="state === 'Galat'" :disabled="state === 'Nonaktif'" aria-describedby="hint" />
          <p id="hint" role="status" :class="{ error: state === 'Galat' }">
            {{ state === 'Galat' ? (phone ? 'Periksa kembali nomor WhatsApp.' : 'Masukkan alamat email yang lengkap.') : 'Pratinjau saja. Data tidak dikirim.' }}
          </p>
        </div>
        <button class="button primary" type="button" :disabled="state === 'Nonaktif'" @click="state = 'Galat'">
          Uji pesan galat <ArrowRight :size="18" aria-hidden="true" />
        </button>
        <div class="states" role="group" aria-label="Kondisi contoh">
          <button v-for="option in ['Normal', 'Galat', 'Nonaktif']" :key="option" type="button"
            :aria-pressed="state === option" @click="state = option">{{ option }}</button>
        </div>
      </section>
    </div>
    <section class="mitra-card">
      <h2>Palet warna</h2>
      <div class="palette">
        <div v-for="color in colors" :key="color.name">
          <div class="swatch" :style="{ background: color.hex }"></div>
          <b>{{ color.name }}</b>
          <code>{{ color.hex }}</code>
        </div>
      </div>
    </section>
    <div class="examples">
      <section class="mitra-card">
        <h2>Plus Jakarta Sans</h2>
        <div class="spec"><b>Pesanan masuk</b> 24 / 700</div>
        <div class="spec"><span>Jadwal penjemputan</span> 16 / 400</div>
        <div class="spec"><label>Nomor pesanan</label> 14 / 600</div>
      </section>
      <section class="mitra-card">
        <h2>Status pesanan</h2>
        <div class="states">
          <span class="mitra-badge"><CheckCircle2 :size="16" aria-hidden="true" /> Selesai</span>
          <span class="mitra-badge waiting"><Clock :size="16" aria-hidden="true" /> Menunggu</span>
          <span class="mitra-badge failed"><CircleAlert :size="16" aria-hidden="true" /> Gagal</span>
        </div>
        <h3>Jarak dalam piksel</h3>
        <div class="states">
          <div v-for="n in [1,2,3,4,6,8,10]" :key="n" class="unit">
            <i :style="{ width: 'var(--space-' + n + ')' }"></i>{{ n * 4 }}
          </div>
        </div>
      </section>
    </div>
  </main>
</template>

<style scoped>
.guide { width: min(1120px, 100% - 32px); margin: 24px auto 48px; display: grid; gap: var(--space-6); line-height: 1.5; }
header, a, .spec, .states, strong { display: flex; align-items: center; gap: var(--space-2); flex-wrap: wrap; }
header, .spec { justify-content: space-between; }
a { color: var(--role-strong); font-size: var(--label); font-weight: 700; text-decoration: none; min-height: 44px; }
h1, h2 { margin: 0; color: inherit; font-weight: 700; letter-spacing: -.035em; line-height: 1.25; }
h1, .mitra-hero h2 { font-size: var(--display); }
h2 { font-size: var(--title); }
h3 { font-size: var(--body); margin: 20px 0 8px; }
.examples { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-6); }
.mitra-hero { display: flex; flex-direction: column; overflow: hidden; border-radius: var(--radius-panel); }
.mitra-hero img { width: 100%; height: 176px; object-fit: cover; }
.mitra-hero div { display: grid; margin-block: auto; gap: 16px; padding: clamp(20px, 3vw, 32px); }
strong { font-size: var(--label); }
strong svg { background: var(--sun); color: var(--ink); padding: 6px; width: 32px; height: 32px; border-radius: 8px; }
.sample { display: grid; gap: 16px; align-content: center; }
#hint, code, .unit { font-size: var(--caption); }
#hint:not(.error), code, .unit { color: var(--muted); }
.states button { border: 0; background: transparent; min-height: 44px; color: var(--muted); font-size: var(--label); border-radius: 8px; padding: 0 10px; }
.states button[aria-pressed="true"] { background: var(--role-soft); color: var(--role-mid); font-weight: 700; }
.palette { display: grid; gap: 16px; grid-template-columns: repeat(8, 1fr); }
h2 + .palette, h2 + .states, .spec { margin-top: 20px; }
.swatch { height: 64px; border-radius: 8px; border: 1px solid #001d3112; margin-bottom: 8px; }
.palette b, code { display: block; }
.palette b, .spec label { font-size: var(--label); font-weight: 600; }
.spec { font-size: var(--caption); color: var(--muted); }
.spec > * { color: var(--ink); }
.spec b { font-size: var(--title); }
.spec span { font-size: var(--body); }
.unit { text-align: center; }
.unit i { display: block; margin: 4px auto; height: 8px; background: var(--brand); }
@media (max-width: 880px) {
  .palette { grid-template-columns: repeat(4, 1fr); }
  .examples { grid-template-columns: minmax(0, 1fr); }
  .sample { order: -1; }
}
@media (max-width: 460px) {
  .palette { grid-template-columns: repeat(2, 1fr); }
  .guide { gap: 16px; }
}
</style>
