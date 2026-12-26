<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import { Clock, House, MapPinned, MapPin, MessageSquareText, StickyNote } from '@lucide/vue'
import { amountOf, formatDate, formatWib, serviceName, unitOf } from '../orders'

const props = defineProps({ order: Object, dashboard: Object })
defineEmits(['arrive'])
const title = ref()
const chat = ref()
const draft = ref('')
const messages = ref([])
const conversation = ref()
const failOnce = ref(false)
const failed = ref(false)
async function send() {
  if (!draft.value.trim()) return
  failed.value = failOnce.value
  failOnce.value = false
  if (failed.value) return
  messages.value.push(draft.value.trim())
  draft.value = ''
  await nextTick()
  conversation.value.scrollTop = conversation.value.scrollHeight
}
onMounted(() => {
  window.scrollTo(0, 0)
  title.value.focus({ preventScroll: true })
})
const created = computed(() => {
  const at = props.order?.activity?.find(event => event.label === 'Pesanan dibuat')?.at
  return Number.isFinite(Date.parse(at)) ? formatWib(at) : '—'
})
</script>

<template>
  <main class="pickup">
    <nav aria-label="Jejak halaman">
      <RouterLink :to="dashboard"><House :size="16"/> Beranda</RouterLink> ›
      <RouterLink :to="dashboard">Manajemen Pesanan</RouterLink>
      <strong v-if="order">› Detail Penjemputan #{{ order.id }}</strong>
    </nav>
    <section class="summary">
      <div>
        <h1 ref="title" tabindex="-1">{{ order ? 'Detail Penjemputan Pesanan #' + order.id : 'Penjemputan tidak tersedia' }}</h1>
        <p v-if="order"><Clock :size="17"/> Tanggal Pesan: {{ created }}</p>
        <p v-else role="alert">Pesanan tidak ditemukan atau statusnya sudah berubah.</p>
      </div>
      <strong v-if="order">Pesanan Diterima – Menuju Lokasi</strong>
      <RouterLink v-else :to="dashboard">Kembali ke daftar</RouterLink>
    </section>
    <div v-if="order" class="columns">
      <section class="location">
        <h2><MapPinned/> Peta Penjemputan</h2>
        <div class="map" role="img" :aria-label="'Simulasi perjalanan menuju #' + order.id">
          <svg viewBox="0 0 600 400" preserveAspectRatio="none" aria-hidden="true">
            <path fill="#cae9d8" d="M0 0H172L137 84L0 65ZM600 280L470 264L420 400H600Z"/>
            <path stroke="#add8f3" stroke-width="19" fill="none" d="M380 -10Q260 140 360 240T350 420"/>
            <g fill="none" stroke="white" stroke-width="13">
              <path d="M0 64L610 150M-5 284L615 370M442 0L313 410M200 0L67 410M0 172L600 258"/>
              <path stroke="#2571bb" stroke-width="7" stroke-linejoin="round" d="M120 280L152 194L398 229L430 126L480 133"/>
            </g>
          </svg>
          <span class="start">Posisi Anda</span>
          <span class="end"><MapPin :size="16"/> #{{ order.id }}</span>
          <small>Simulasi</small>
        </div>
      </section>
      <section class="info">
        <div>Pelanggan<h2>{{ order.customer || 'Pelanggan' }}</h2></div>
        <button @click="chat.showModal()"><MessageSquareText :size="18"/> Chat Pelanggan</button>
        <dialog ref="chat" class="partner-dialog" aria-labelledby="chat-title">
          <form class="partner-dialog-body" @submit.prevent="send">
            <h2 id="chat-title">Chat Pelanggan · {{ order.customer }}</h2>
            <small class="hint">Simulasi lokal · Percakapan hilang saat halaman dimuat ulang atau ditinggalkan.</small>
            <div ref="conversation" role="log">
              <div v-for="(message,i) in messages" :key="i">
                <p>Anda: {{ message }}</p>
                <p>Pelanggan: Baik, saya tunggu di lokasi.</p>
              </div>
            </div>
            <label>Pesan<input v-model="draft" autofocus maxlength="500" /></label>
            <label><input v-model="failOnce" type="checkbox"/> Simulasikan gagal sekali</label>
            <p v-if="failed" role="alert">Pesan gagal dikirim. Draf tetap tersedia.</p>
            <div class="controls">
              <button type="button" @click="chat.close()">Tutup</button>
              <button class="arrive" :disabled="!draft.trim()">{{ failed ? 'Coba lagi' : 'Kirim' }}</button>
            </div>
          </form>
        </dialog>
        <div>Alamat Pelanggan
          <div class="block"><b>{{ order.customer || 'Pelanggan' }}</b>{{ order.phone || 'Nomor belum tersedia' }}<span>{{ order.address || 'Alamat belum tersedia' }}</span></div>
        </div>
        <div class="block note"><StickyNote :size="18"/><div>Catatan Pelanggan<p>{{ order.note || 'Tidak ada catatan' }}</p></div></div>
        <div>Ringkasan Layanan
          <div class="block"><b>{{ serviceName(order) }} (Perkiraan {{ amountOf(order) }} {{ unitOf(order) }})</b>
            Jadwal: {{ formatDate(order.day) }}, {{ order.slot }} WIB
          </div>
        </div>
        <button class="arrive" @click="$emit('arrive', order)">
          Tiba di Lokasi &amp; {{ unitOf(order) === 'pcs' ? 'Catat Jumlah' : 'Timbang Pakaian' }}
        </button>
      </section>
    </div>
    <footer>© Rapih.in Mitra <RouterLink :to="dashboard">Kembali ke Manajemen Pesanan</RouterLink></footer>
  </main>
</template>

<style scoped>
.pickup { width:min(1216px, 100% - 64px); margin:auto; padding-top:28px; display:grid; gap:24px; grid-template-columns:minmax(0,1fr) }
nav, a, .summary, p, h2, button, footer, .end { display:flex; align-items:center; gap:10px }
nav, footer, .summary { flex-wrap:wrap }
nav { min-height:24px }
a { color:var(--teal); font-weight:700 }
:focus-visible:not(h1) { outline:3px solid var(--blue); outline-offset:3px }
section { background:white; padding:32px; border:1px solid var(--line); border-radius:12px; box-shadow:0 3px 12px #152d5409; min-width:0 }
.summary, footer { justify-content:space-between }
.summary { min-height:130px }
h1,h2,p { margin:0 }
h1 { font-size:24px; outline:none }
p { font-size:15px; margin-top:6px }
.summary strong, .location h2 svg { background:#e5fffc; color:#00685d; border-radius:18px; padding:5px 15px }
.columns { display:grid; grid-template-columns:minmax(0,699fr) minmax(0,493fr); gap:24px; align-items:start }
h2 { font-size:19px; padding-bottom:10px; border-bottom:1px solid var(--line) }
.location h2 svg { width:40px; height:40px; padding:9px; border-radius:8px }
.map { position:relative; height:420px; margin:24px 0 54px; border-radius:10px; overflow:hidden; background:repeating-linear-gradient(16deg,transparent 0 44px,white 45px 48px),repeating-linear-gradient(106deg,#e5ebf1 0 72px,white 73px 76px) }
.map > svg { width:100%; height:100% }
.map span, .map small { position:absolute; background:white; padding:5px 9px; border-radius:8px; box-shadow:0 2px 8px #17385429; font-weight:700 }
.start { bottom:30%; left:10%; color:#185b9d }
.end { bottom:66%; right:6%; color:var(--teal); max-width:80% }
.map small { bottom:12px; left:12px }
.partner-dialog-body { display:grid; gap:14px; grid-template-columns:minmax(0,1fr) }
.controls button:first-child { flex:none }
.controls { display:flex; gap:12px }
.hint { position:static; box-shadow:none; font-size:13px; padding:0 }
[role=log] { max-height:30vh; overflow:auto; overflow-wrap:anywhere }
[role=log] p { display:block; padding:10px; border-radius:10px; background:#f2f3ff }
[role=log] p:first-child { background:#e5fffc }
input:not([type=checkbox]) { display:block; width:100%; border:1px solid var(--line); border-radius:8px; padding:12px; font-size:16px }
.info { display:grid; gap:24px; font-size:13px; padding-bottom:64px }
.block, button { background:#f2f3ff; border-radius:10px; font-size:15px }
.block { margin-top:8px; padding:16px; display:grid; gap:4px }
.note { grid-template-columns:auto 1fr; margin:0; gap:12px; font-size:13px }
button { min-height:44px; border:1px solid var(--line); padding:8px 14px; justify-content:center; width:fit-content; font-weight:700; color:var(--ink) }
.arrive { background:#007f74; color:white; width:100%; min-height:52px; border:none }
footer { border-top:1px solid var(--line); padding:24px 0; margin-top:110px }
@media(max-width:899px) {
  .pickup { width:calc(100% - 32px); gap:16px; padding-top:16px }
  section { padding:18px }
  .columns { grid-template-columns:minmax(0,1fr); gap:16px }
  .map { height:clamp(200px,60vw,360px); margin:16px 0 0 }
  h1 { font-size:20px }
  .info { padding-bottom:20px; gap:16px; grid-template-columns:minmax(0,1fr) }
  footer { margin-top:10px }
}
</style>
