<script setup>
import { computed, ref, onMounted, nextTick } from 'vue'
import { Banknote, CircleCheck, Scale, Timer, Truck } from '@lucide/vue'
import { amountOf, money, serviceArea, serviceName, unitOf } from '../orders'
const props = defineProps({ order: Object, offers: Array, available: Boolean, dashboard: Object, warning: String, message: String })
const emit = defineEmits(['accept', 'back', 'show'])
const queue = ref(null)
const back = ref(null)
const accepting = ref(false)
async function accept(offer, index) {
  if (accepting.value) return
  accepting.value = true
  emit('accept', offer)
  await nextTick()
  accepting.value = false
  const buttons = queue.value?.querySelectorAll('button')
  const target = buttons?.[index] || buttons?.[buttons.length - 1] || back.value
  target?.focus()
}
const heading = ref(null)
onMounted(() => heading.value?.focus({ preventScroll: true }))
const duration = computed(() => {
  const s = props.order?.ironingSeconds
  if (!Number.isInteger(s) || s < 0) return '—'
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
    .map(n => String(n).padStart(2, '0')).join(':')
})
</script>

<template>
  <div class="ironing-result">
    <main>
      <nav><RouterLink :to="dashboard">Manajemen Pesanan</RouterLink>
        <template v-if="order"> › Pesanan #{{ order.id }} › <b>Selesai Setrika</b></template>
      </nav>
      <p v-if="warning" role="alert">{{ warning }}</p>
      <section v-if="!order" role="status">Pesanan tidak ditemukan atau status sudah berubah.
        <RouterLink :to="dashboard">Kembali ke Beranda</RouterLink>
      </section>
      <div v-else class="panels">
        <section class="summary">
          <div class="success"><CircleCheck :size="40" fill="#006d51" color="#c5fae5"/></div>
          <span><Truck :size="14"/> Siap Antar</span>
          <h1 ref="heading" tabindex="-1">Setrika Pesanan #{{ order.id }} Selesai!</h1>
          <p>Pakaian telah rapi, terkemas plastik pelindung, dan siap diserahkan kembali ke pelanggan.</p>
          <dl>
            <div><dt><Timer/>Durasi Pengerjaan</dt><dd>{{ duration }}</dd></div>
            <div><dt><Scale/>{{ unitOf(order) === 'kg' ? 'Berat' : 'Jumlah' }} Aktual</dt>
              <dd>{{ order.actual?.toLocaleString('id-ID') ?? '—' }} {{ unitOf(order) }}</dd></div>
            <div><dt><Banknote/>Total Biaya</dt><dd>{{ money(order.total) }}</dd></div>
          </dl>
          <button ref="back" class="back" @click="emit('back')">Kembali ke Beranda</button>
        </section>
        <section ref="queue" class="queue">
          <h2>Antrean Pesanan Berikutnya</h2>
          <p v-if="message" role="status">{{ message }}</p>
          <p v-if="!offers.length">{{ available ? 'Belum ada tawaran baru.' : 'Anda sedang tidak tersedia.' }}</p>
          <article v-for="(offer, index) in offers.slice(0, 3)" :key="offer.id">
            <h3>#{{ offer.id }}</h3>
            <p>{{ offer.customer || 'Pelanggan' }} – <strong>{{ amountOf(offer) }} {{ unitOf(offer) }}</strong></p>
            <p>{{ offer.area || serviceArea }}</p>
            <div>{{ serviceName(offer) }}<button @click="accept(offer, index)">Terima Pesanan</button></div>
          </article>
        </section>
      </div>
    </main>
    <footer><div>© 2026 Rapih.in. All Right Reserved
      <RouterLink :to="dashboard">Beranda</RouterLink>
      <RouterLink :to="dashboard">Manajemen Pesanan</RouterLink>
      <button @click="emit('show', 'Bantuan Mitra')">Bantuan</button>
      <button @click="emit('show', 'Syarat &amp; Ketentuan')">Syarat &amp; Ketentuan</button>
    </div></footer>
  </div>
</template>

<style scoped>
.ironing-result { min-height:calc(100dvh - 64px); display:flex; flex-direction:column; color:#374151 }
main,footer div { width:min(1216px,100% - 64px); margin:0 auto }
main { padding:32px 0 48px }
nav,footer div { display:flex; align-items:center; gap:14px; flex-wrap:wrap; font-size:13px }
nav { margin-bottom:24px }
a { color:inherit; text-decoration:none }
b,h3,footer a+a { color:#00796e }
.panels { display:grid; grid-template-columns:699fr 493fr; gap:24px }
section { background:white; border:1px solid #dfe3eb; box-shadow:0 2px 3px #151f3908; border-radius:12px; padding:32px; min-width:0 }
.summary { text-align:center }
.success,.summary span,.back,article div,dl div { display:flex; align-items:center; justify-content:center }
.success { margin:auto; background:#c5fae5; width:80px; height:80px; border-radius:50% }
.summary span { margin:20px auto 12px; gap:6px; width:109px; height:26px; border-radius:16px; background:#6cf8bb; color:#005440; font-size:12px; font-weight:650 }
h1,h2,h3,dd,strong { color:#151e34 }
h1 { font-size:24px; letter-spacing:-.03em; line-height:32px; outline:none }
.summary p { font-size:16px; max-width:460px; margin:8px auto 27px }
dl { display:grid; grid-template-columns:repeat(3,1fr); gap:16px; margin-bottom:52px }
dl div,article { background:#e5fffc; border-radius:12px }
dl div { flex-direction:column; min-height:110px; border:1px solid #cbe9e8 }
dt { font-size:12px; font-weight:600 }
dt svg { display:block; margin:0 auto 6px; color:#009b8a }
dd { font-size:18px; font-weight:700 }
.back, article button { background:#16b8a6; color:#062d31; font-weight:700; border:0 }
.back { width:min(309px,100%); min-height:52px; border-radius:12px; font-size:16px }
.queue { padding-bottom:20px }
.ironing-result .queue h2 { font-size:18px; line-height:27px; margin:0 0 23px; letter-spacing:normal }
.ironing-result .summary h1:focus { outline:none !important }
.ironing-result .queue h3 { color:#00796e; line-height:24px }
article { min-height:165px; padding:16px 16px 12px; font-size:15px }
article+article { margin-top:8px }
h3 { font-size:16px; margin:0; color:#00796e }
article p { margin-top:5px }
article div { border-top:1px solid #cde5e4; margin-top:8px; padding-top:12px; justify-content:space-between; gap:8px; font-size:13px }
article button { min-height:36px; min-width:138px; border-radius:8px; font-size:14px }
footer button { padding:0; background:none; color:inherit; border:0 }
button:hover, a:hover { text-decoration:underline }
.queue [role=status] { margin-bottom:12px; color:#006d51 }
footer { margin-top:auto; border-top:1px solid #bfc7d2; background:#f2f3ff }
footer div { min-height:66px; gap:24px }
footer a:first-child { margin-left:auto }
@media(max-width:1050px){
  section { padding:20px }
  dl { gap:6px }
  dd { font-size:15px }
  article div { flex-wrap:wrap }
}
@media(max-width:767px){
  main,footer div { width:calc(100% - 32px) }
  .panels { grid-template-columns:1fr }
  h1 { font-size:21px }
  dl { grid-template-columns:1fr; margin-bottom:24px }
  dl div { min-height:74px }
  dt svg { display:inline-block; vertical-align:middle; margin:0 6px 0 0 }
  footer div { padding:16px 0; gap:12px }
  footer a:first-child { margin:0 }
  article button { min-height:44px }
}
</style>
