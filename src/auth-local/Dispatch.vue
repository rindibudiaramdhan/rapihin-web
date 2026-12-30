<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { dispatch } from '../api/auth'
import Pricing from './Pricing.vue'
import { defineAsyncComponent } from 'vue'
import Conversation from './Conversation.vue'
import RatingStats from './RatingStats.vue'

const earnings = { held:'tertahan',available:'tersedia',reserved:'dalam pencairan',paid:'sudah dicairkan' }

const Wallet = import.meta.env.DEV && import.meta.env.MODE === 'test'
  ? defineAsyncComponent(() => import('../../tests/integration/Wallet.vue')) : null

const props = defineProps({ version: Number })
const emit = defineEmits(['assigned'])
const offers = ref([])
const task = ref(null)
const completed = ref([])
const recipient = ref('')
const note = ref('')
const stages = {
  paid: { label:'Pembayaran diterima', action:'Mulai menyetrika', next:'ironing' },
  ironing: { label:'Sedang disetrika', action:'Selesai menyetrika', next:'ready' },
  ready: { label:'Siap diantar', action:'Mulai pengantaran', next:'returning' },
}
const money = value => 'Rp' + BigInt(value).toLocaleString('id-ID')
const busy = ref(false)
const message = ref('')
const error = ref('')
const now = ref(Date.now())
const clock = value => new Date(value).toLocaleTimeString('id-ID', {
  hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta',
})
const schedule = item => new Date(item.start).toLocaleDateString('id-ID', {
  dateStyle: 'medium', timeZone: 'Asia/Jakarta',
}) + ' · ' + clock(item.start) + '–' + clock(item.end) + ' WIB'
const amount = item => (item.unit === 'kg' ? item.amount / 1000 : item.amount) + ' ' + item.unit
const seconds = offer => Math.max(0, Math.ceil((Date.parse(offer.expires) - now.value) / 1000))
let timer, tick, pending = false

async function sync(offer, decision, progress) {
  if (busy.value) {
    if (!offer && !progress) pending = true
    return
  }
  busy.value = true
  error.value = ''
  if (offer || progress) message.value = ''
  try {
    if (progress) {
      try {
        await dispatch('progress',progress)
        if (progress.next === 'delivered') message.value = 'Serah terima tercatat. Tugas selesai.'
      } catch (e) {
        if (e.status !== 409) throw e
        message.value = 'Status tugas berubah. Periksa tahap terbaru.'
      }
    }
    if (offer) {
      try {
        await dispatch('respond', { id: offer.id, decision })
        if (decision === 'decline') message.value = 'Tawaran ditolak.'
      } catch (e) {
        if (e.status !== 409) throw e
        message.value = 'Tawaran sudah tidak tersedia. Daftar diperbarui.'
      }
    }
    const data = await dispatch('sync')
    offers.value = data.offers
    completed.value = data.completed
    if (task.value?.code !== data.task?.code) recipient.value = note.value = ''
    task.value = data.task
    emit('assigned', Boolean(data.task))
    now.value = Date.now()
  } catch {
    offers.value = []
    completed.value = []
    task.value = null
    error.value = 'Status tugas belum dapat dipastikan. Periksa koneksi dan perbarui daftar.'
  } finally {
    busy.value = false
    if (pending) {
      pending = false
      sync()
    }
  }
}

function advance(next) {
  const { code, version } = task.value
  const details = next === 'delivered' ? { recipient:recipient.value, note:note.value } : {}
  sync(null,null,{ code,version,next,...details })
}

watch(() => props.version, () => sync())
onMounted(() => {
  sync()
  timer = setInterval(() => { if (!document.hidden) sync() }, 15000)
  tick = setInterval(() => { now.value = Date.now() }, 1000)
})
onUnmounted(() => {
  clearInterval(timer)
  clearInterval(tick)
})
</script>

<template>
  <section class="dispatch" :aria-busy="busy">
    <h2>{{ task ? 'Tugas aktif' : 'Tawaran pesanan' }}</h2>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="message" role="status">{{ message }}</p>
    <article v-if="task">
      <strong>{{ task.name }} · {{ amount(task) }}</strong>
      <p>{{ task.code }}</p>
      <p>{{ schedule(task) }}</p>
      <p>{{ task.address.recipient }} · {{ task.address.phone }}</p>
      <p>{{ task.address.street }}, {{ task.area }}</p>
      <p v-if="task.address.note">{{ task.address.note }}</p>
      <Conversation v-if="task.assignment" :key="task.assignment" :code="task.code" :thread="task.assignment" />
      <Pricing :key="task.code + task.version" :item="task" partner :busy="busy" @refresh="sync()" />
      <template v-if="stages[task.status]">
        <strong>{{ stages[task.status].label }}</strong>
        <button class="accept" :disabled="busy" @click="advance(stages[task.status].next)">{{ stages[task.status].action }}</button>
      </template>
      <form v-if="task.status === 'returning'" @submit.prevent="advance('delivered')">
        <strong>Dalam pengantaran</strong>
        <p>Isi setelah pakaian diserahkan kepada penerima.</p>
        <label>Nama penerima<input v-model.trim="recipient" required maxlength="100" /></label>
        <label>Catatan serah terima (opsional)<textarea v-model.trim="note" maxlength="180" /></label>
        <button class="accept" :disabled="busy || !recipient">Konfirmasi serah terima</button>
      </form>
    </article>
    <p v-else-if="!offers.length && !error && !busy">Belum ada tawaran yang sesuai.</p>
    <article v-for="offer in offers" :key="offer.id">
      <strong>{{ offer.name }} · {{ amount(offer) }}</strong>
      <p>{{ offer.code }} · {{ offer.area }}</p>
      <p>{{ schedule(offer) }}</p>
      <p>{{ seconds(offer) ? 'Sisa waktu ' + seconds(offer) + ' detik' : 'Tawaran berakhir' }}</p>
      <div>
        <button :disabled="busy || !seconds(offer)" @click="sync(offer, 'decline')">Tolak</button>
        <button class="accept" :disabled="busy || !seconds(offer)" @click="sync(offer, 'accept')">Terima tugas</button>
      </div>
    </article>
    <button :disabled="busy" @click="sync()">Perbarui tugas</button>
    <template v-if="completed.length">
      <Wallet v-if="Wallet" :revision="completed.map(i => i.code + i.status + i.disputed).join()" @refresh="sync()" />
      <h2>Tugas selesai terbaru</h2>
      <article v-for="item in completed" :key="item.code">
        <strong>{{ item.name }} · {{ item.code }}</strong>
        <p>{{ new Date(item.delivered).toLocaleString('id-ID',{ timeZone:'Asia/Jakarta' }) }} WIB</p>
        <p>Pendapatan {{ item.disputed && ['held','available'].includes(item.status) ? 'ditahan untuk komplain' : earnings[item.status] }} {{ money(item.net) }}</p>
      </article>
    </template>
    <RatingStats />
  </section>
</template>

<style scoped>
.dispatch, article { display:grid; gap:8px; min-width:0; }
form, label { display:grid; gap:8px; min-width:0; }
input, textarea { border:1px solid var(--line); padding:10px; background:white; border-radius:10px;
  width:100%; min-width:0; font:inherit; color:inherit; }
.dispatch { padding-top:16px; border-top:1px solid var(--line); }
h2 { font-size:1.15rem; }
article { background:var(--field); padding:14px; border-radius:12px; }
article div { display:flex; gap:10px; }
button { min-height:44px; padding:8px 12px; color:var(--role-strong); background:white;
  border:1px solid var(--role-strong); border-radius:10px; font-weight:600; }
.accept { background:var(--role-strong); color:white; flex:1; }
button:disabled { opacity:.55; }
[role=alert] { color:#a32828; }
</style>
