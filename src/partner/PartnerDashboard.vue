<script setup>
import { computed, nextTick, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PartnerPayouts from './PartnerPayouts.vue'
import { usePayouts } from './usePayouts'
import { ironedKg } from './daily'
import {
  Banknote, Bell, CalendarCheck, CalendarDays, Headset, Inbox, LogOut, MessageSquareText, Motorbike, Weight, X,
} from '@lucide/vue'
import { formatDate, money, serviceArea } from '../orders'
import { earnings, tasks } from './workflow'

const props = defineProps({
  name: String, available: Boolean, offers: Array, active: Array, completed: Array,
  message: String, warning: String, trackedId: String, incoming: Map,
})
defineEmits(['toggle', 'logout', 'accept', 'detail', 'task'])

const timeZone = 'Asia/Jakarta'
const now = ref(new Date())
const timer = setInterval(() => { now.value = new Date() }, 60000)
onUnmounted(() => clearInterval(timer))
const greeting = computed(() => {
  const hour = Number(now.value.toLocaleString('en-GB', { timeZone, hour: '2-digit' }))
  if (hour < 4 || hour >= 18) return 'Malam'
  if (hour < 11) return 'Pagi'
  return hour < 15 ? 'Siang' : 'Sore'
})
const date = computed(() => now.value.toLocaleDateString('id-ID', { timeZone, weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }))
const dayKey = computed(() => now.value.toLocaleDateString('sv-SE', { timeZone }))
const delivered = order => order.deliveredDay ?? order.day
const sum = orders => orders.reduce((total, order) => total + earnings(order.total), 0)
const income = computed(() => sum(props.completed.filter(order => delivered(order) === dayKey.value)))
const { summary: payout, transfers, latest, error: payoutError, busy, update } = usePayouts(
  computed(() => props.completed), () => Boolean(props.warning))
const route = useRoute()
const router = useRouter()
const viewingResult = computed(() => 'selesaiSetrika' in route.query)
const viewingBalance = computed(() => route.query.panel === 'pencairan')
const balanceButton = ref(null)
let dashboardY = null
function openBalance() {
  dashboardY = window.scrollY
  router.push({ query: { ...route.query, panel: 'pencairan' } })
}
function closeBalance() {
  if (dashboardY !== null) router.back()
  else router.replace({ query: { ...route.query, panel: undefined } })
}
watch(viewingBalance, async visible => {
  if (visible) return
  await nextTick()
  balanceButton.value?.focus({ preventScroll: true })
  window.scrollTo(0, dashboardY ?? 0)
})
const days = computed(() => {
  const orders = [...props.active, ...props.completed]
  const today = new Date(dayKey.value + 'T12:00:00+07:00')
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(today.getTime() + (i - 6) * 86400000)
    const key = day.toLocaleDateString('sv-SE', { timeZone })
    const kg = ironedKg(orders, key)
    return { key, label: i === 6 ? 'Hari ini' : day.toLocaleDateString('id-ID', { weekday: 'short', timeZone }), kg }
  })
})
const peak = computed(() => Math.max(1, ...days.value.map(d => d.kg)))
const kgText = n => n.toLocaleString('id-ID', { maximumFractionDigits: 1 })
const average = computed(() => kgText(days.value.reduce((n, d) => n + d.kg, 0) / 7))
const expanded = ref({})
const groups = computed(() => [
  { key: 'offers', title: 'Pesanan Terbaru', orders: props.offers, hint: 'Terima pesanan untuk melihat alamat lengkap.',
    empty: props.available ? 'Belum ada tawaran baru.' : 'Penerimaan pesanan baru dijeda.' },
  { key: 'working', title: 'Pesanan Sedang Berjalan',
    orders: [...props.active].sort((a, b) => priority(b) - priority(a)),
    hint: 'Perbarui status agar pelanggan bisa mengikuti prosesnya.', empty: 'Belum ada pesanan berjalan.' },
  { key: 'history', title: 'Riwayat Pesanan', orders: props.completed,
    hint: 'Pendapatan bersih Mitra setelah serah terima.', empty: 'Belum ada pesanan selesai.' },
])
const panel = ref(null)
function priority(order) {
  if (order.id === props.trackedId) return 2
  return tasks[order.status].action ? 1 : 0
}
const panelTitle = ref('')
function show(title) {
  panelTitle.value = title
  panel.value.showModal()
}
</script>

<template>
  <div class="board">
    <header>
      <div class="top" :class="{ resultTop: viewingResult }">
        <div v-if="!viewingResult" class="wordmark">Rapih<span>.in</span> Mitra</div>
        <nav v-if="viewingResult || 'setrika' in route.query">
          <RouterLink to="/mitra">Beranda</RouterLink>
          <RouterLink to="/mitra" class="current">Manajemen Pesanan</RouterLink>
          <button @click="show('Bantuan Mitra')">Bantuan</button>
        </nav>
        <button v-if="!viewingResult" class="bell" aria-label="Notifikasi" @click="show('Notifikasi')">
          <Bell :size="21" /><i v-if="offers.length"></i>
        </button>
        <button class="avatar" aria-label="Profil Mitra" @click="show('Profil Mitra')">{{ name.slice(0, 1).toUpperCase() }}</button>
      </div>
    </header>
    <slot v-if="viewingResult" name="result" :show="show" />
    <slot v-else-if="'setrika' in route.query" name="ironing" />
    <slot v-else-if="'penjemputan' in route.query" name="pickup" />
    <PartnerPayouts v-else-if="viewingBalance" :summary="payout" :now="now" :warning="payoutError || warning"
      :transfers="transfers" :busy="busy || !!payoutError || !!warning" @simulate="update"
      @back="closeBalance" @detail="$emit('detail', $event)" />
    <main v-else>
      <section class="hello row">
        <div>
          <h1>Selamat {{ greeting }}, {{ name }}</h1>
          <p><CalendarDays :size="16" /> {{ date }}</p>
        </div>
        <button role="switch" :aria-checked="available" aria-label="Terima pesanan baru" @click="$emit('toggle')">
          {{ available ? 'Aktif Terima Pesanan' : 'Penerimaan Dijeda' }} <i></i>
        </button>
      </section>
      <p v-if="message" class="partner-notice" role="status">{{ message }}</p>
      <p v-if="warning || payoutError" class="partner-notice warning" role="status">{{ warning || payoutError }}</p>
      <div class="partner-grid" :class="{ idle: !active.length }">
        <div class="summary">
          <section class="income">
            <div class="row">
              <div>Pendapatan Bersih Hari Ini<strong>{{ money(income) }}</strong></div>
              <p><CalendarCheck :size="17" /> Jadwal simulasi<br>Jumat · 10–16 WIB</p>
              <Banknote class="tile" :size="48" />
            </div>
            <div class="row">
              <div>Saldo simulasi<strong>{{ money(payout.net) }}</strong></div>
              <div class="payout-actions">
                <button ref="balanceButton" class="action" @click="openBalance">Rincian Pencairan</button>
                <RouterLink id="withdraw-link" :to="{ query: { ...route.query, panel: 'withdraw' } }">Demo tarik saldo terpisah</RouterLink>
              </div>
            </div>
            <p v-if="latest" class="partner-notice" :class="{ warning: latest.status === 'Gagal' }" role="status">
              Pencairan {{ money(latest.net) }} · {{ latest.status }}
            </p>
          </section>
          <div class="daily">
            <section>
              <h2><Inbox :size="20" aria-hidden="true" />Pesanan Masuk Hari Ini</h2>
              <strong>{{ incoming.get(dayKey)?.size ?? 0 }} pesanan</strong>
              <p>Dibuat hari ini · WIB</p>
            </section>
            <section>
              <h2><Weight :size="20" aria-hidden="true" />Total Berat Setrika</h2>
              <strong>{{ kgText(days.at(-1).kg) }} kg</strong>
              <p>Selesai disetrika hari ini · WIB</p>
            </section>
          </div>
        </div>
        <section v-for="group in groups" :key="group.key" :class="group.key">
          <h2>{{ group.title }}<template v-if="group.key !== 'history'"> ({{ group.orders.length }})</template></h2>
          <p class="hint">{{ group.hint }}</p>
          <p v-if="!group.orders.length" class="empty">{{ group.empty }}</p>
          <article v-for="order in group.orders.slice(0, expanded[group.key] ? undefined : 3)" :key="order.id"
            :aria-label="order.id" :id="'task-' + order.id" tabindex="-1">
            <template v-if="group.key === 'offers'">
              <Motorbike class="tile" :size="44" />
              <div class="who">
                <div class="line"><h3>{{ order.customer || 'Pelanggan' }}</h3><span class="chip">{{ order.slot }} WIB</span></div>
                <div class="code">#{{ order.id }}</div>
                <div>{{ order.area || serviceArea }}</div>
                <small>Jemput {{ formatDate(order.day) }} · Menunggu Mitra</small>
              </div>
              <div class="actions">
                <button class="action" @click="$emit('accept', order)">Terima Pesanan</button>
                <button class="action grey" @click="$emit('detail', order)">Lihat Detail</button>
              </div>
            </template>
            <template v-else>
              <div class="row">
                <span class="chip">{{ group.key === 'history' ? money(earnings(order.total)) :
                  order.unit==='pcs' ? (order.actual ?? order.quantity)+' pcs' : (order.actual == null ? 'Estimasi berat ' : 'Berat pakaian ') + (order.actual ?? order.weight) + ' kg' }}</span>
                <span class="code">#{{ order.id }}</span>
              </div>
              <h3>{{ order.customer || 'Pelanggan' }}</h3>
              <div v-if="group.key === 'history'" class="row foot">
                <p>{{ formatDate(delivered(order)) }} {{ order.deliveredAt ? new Date(order.deliveredAt).toLocaleTimeString('id-ID', { timeZone, hour: '2-digit', minute: '2-digit' }) + ' WIB' : '' }}</p>
                <button class="action" @click="$emit('detail', order)">Detail Pesanan</button>
              </div>
              <div v-else class="row foot">
                <div>
                  <p>{{ order.total == null ? 'Estimasi' : 'Harga' }} {{ money(order.total ?? order.estimate) }}</p>
                  <small>{{ tasks[order.status].label }}</small>
                </div>
                <div class="actions">
                  <button class="detail" @click="$emit('detail', order)">Detail</button>
                  <button v-if="tasks[order.status].action" class="action"
                    @click="$emit('task', order)">{{ order.unit==='pcs' && tasks[order.status].form==='weight' ? 'Catat jumlah aktual' : tasks[order.status].action }}</button>
                  <button v-if="!tasks[order.status].action || tasks[order.status].form === 'weight'" class="action" disabled>Mulai setrika</button>
                </div>
              </div>
            </template>
          </article>
          <button v-if="group.orders.length > 3" class="more" :aria-expanded="!!expanded[group.key]"
            @click="expanded[group.key] = !expanded[group.key]">{{ expanded[group.key] ? 'Tampilkan Lebih Sedikit' : 'Lihat Semua' }}</button>
        </section>
      </div>
      <div class="bottom">
        <section class="chart">
          <div class="row">
            <div><h2>Performa Pesanan 7 Hari Terakhir</h2><p>Berat selesai disetrika per hari (kg)</p></div>
            <span class="chip">Rata-rata {{ average }} kg/hari</span>
          </div>
          <div class="bars">
            <div v-for="day in days" :key="day.key">
              <strong>{{ kgText(day.kg) }}</strong>
              <i :style="{ height: day.kg / peak * 110 + 'px' }"></i>
              <span>{{ day.label }}</span>
            </div>
          </div>
        </section>
        <section class="help">
          <Headset class="tile" :size="48" />
          <h2>Bantuan Mitra</h2>
          <p>Butuh bantuan terkait kurir, pencairan dana, atau kendala aplikasi? Hubungi tim CS Mitra.</p>
          <button class="action" @click="show('Bantuan Mitra')"><MessageSquareText :size="19" /> WhatsApp CS Mitra</button>
        </section>
      </div>
    </main>
    <dialog ref="panel" class="partner-dialog" aria-labelledby="panel-title">
      <div class="partner-dialog-header">
        <h2 id="panel-title">{{ panelTitle }}</h2>
        <button class="partner-close" aria-label="Tutup" @click="panel.close()"><X :size="20" /></button>
      </div>
      <div class="partner-dialog-body">
        <template v-if="panelTitle === 'Profil Mitra'">
          <h3>{{ name }}</h3><p>{{ serviceArea }} · Akun demo</p>
          <button class="action" @click="$emit('logout')"><LogOut :size="17" /> Keluar</button>
        </template>
        <p v-else-if="panelTitle === 'Notifikasi'">{{ offers.length }} tawaran baru dan {{ active.length }} pesanan berjalan. {{ message }}</p>
        <p v-else-if="panelTitle === 'Syarat &amp; Ketentuan'">Simulasi lokal. Penerimaan pesanan tidak membuat transaksi atau penugasan nyata.</p>
        <p v-else>WhatsApp belum terhubung dalam demo. Siapkan nomor pesanan saat meminta bantuan.</p>
      </div>
    </dialog>
  </div>
</template>

<style scoped>
.board {
  --ink: #151f39;
  --teal: #007f74;
  --blue: #006294;
  --line: #d6ddeb;
  background: #faf8ff;
  color: var(--ink);
  font-size: .875rem;
  line-height: 1.5;
  font-weight: 500;
  overflow-wrap: anywhere;
}
header { background: white; border-bottom: 1px solid #edf0f6; }
.top, main { width: min(1216px, 100% - 64px); margin: auto; }
.top, .row, .line, .actions, button, .hello p, .income p { display: flex; align-items: center; gap: 12px; }
.top { min-height: 63px; }
nav { display:flex; align-items:center; gap:28px; margin-right:auto }
nav a { color:inherit; text-decoration:none; font-weight:600 }
nav .current { color:var(--teal); border-bottom:2px solid }
@media(max-width:900px){nav {display:none}}
.resultTop nav { display:flex; margin:auto; font-size:16px }
.resultTop::before { content:''; width:44px }
@media(max-width:600px){
  .resultTop::before { display:none }
  .resultTop nav { gap:10px; font-size:12px }
}
.wordmark { color: var(--teal); font-size: 1.25rem; font-weight: 750; letter-spacing: -.04em; margin-right: auto; }
.wordmark span { color: #e9a72b; }
button { border: none; background: none; min-height: 44px; justify-content: center; padding: 0; color: var(--teal); font-weight: 650; border-radius: 9px; }
button:hover:not(:disabled) { text-decoration: underline; }
.bell, .avatar { width: 44px; flex: none; color: var(--ink); position: relative; }
.bell i { position: absolute; top: 7px; right: 9px; background: #bf1616; width: 7px; height: 7px; border-radius: 50%; }
.avatar { border-radius: 50%; border: 2px solid white; box-shadow: inset 0 0 0 1px #bfc7d2; background: #f2f3ff; font-size: 1.125rem; }
.board button:focus-visible { outline: 3px solid #006294; outline-offset: 2px; }
main { padding: 24px 0 72px; display: grid; gap: 24px; grid-template-columns: minmax(0, 1fr); }
section { background: white; border: 1px solid var(--line); border-radius: 12px; padding: 24px; box-shadow: 0 3px 12px #152d5409; min-width: 0; }
h1, h2, h3 { color: var(--ink); font-weight: 700; letter-spacing: -.03em; line-height: 1.4; }
h1 { font-size: 1.5rem; }
h2 { font-size: 1.25rem; }
h3 { font-size: 1.125rem; font-weight: 650; }
p { color: #424c5e; }
.row { justify-content: space-between; flex-wrap: wrap; }
.hello { min-height: 110px; padding-block: 22px; }
.hello p { gap: 8px; margin-top: 6px; font-size: .94rem; }
[role=switch] { font-size: 1rem; color: #11623d; }
[role=switch] i { width: 70px; flex: none; height: 32px; border-radius: 24px; background: #737f90; padding: 4px; box-shadow: inset 0 2px 6px #0002; }
[role=switch] i::before { content: ""; display: block; background: white; width: 24px; height: 24px; border-radius: 50%; box-shadow: 0 1px 5px #0003; }
[aria-checked=true] i { background: #289e4a; }
[aria-checked=true] i::before { margin-left: auto; }
.partner-grid, .bottom { display: grid; gap: 24px; grid-template-columns: minmax(0, 699fr) minmax(0, 493fr); align-items: stretch; margin: 0; }
.summary, .daily { display: grid; gap: 24px; grid-template-columns: minmax(0, 1fr); }
.summary { grid-column: 2; grid-row: 1; align-self: start; }
.income { padding: 20px; font-weight: 600; color: #424c5e; }
.daily section { padding: 18px; display: flex; flex-direction: column; }
.daily h2 { display: flex; align-items: center; gap: 8px; font-size: .875rem; letter-spacing: normal; }
.daily svg { color: var(--teal); flex: none; }
.daily strong { margin-top: auto; padding-top: 14px; font-size: 1.5rem; }
.daily p { font-size: .8125rem; }
@media (min-width: 1200px), (min-width: 600px) and (max-width: 1023px) {
  .daily { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
.income strong { display: block; font-size: 1.25rem; color: var(--teal); margin-top: 4px; }
.income .row:first-child strong { font-size: 1.6rem; color: var(--ink); }
.income .row + .row, .foot { padding-top: 14px; border-top: 1px solid var(--line); margin-top: 14px; }
.income p, .hint, .foot p { font-size: .8125rem; font-weight: 500; }
.income p { gap: 6px; }
.income p svg { color: var(--teal); }
.payout-actions { display:grid; gap:4px; text-align:center }
#withdraw-link { color:#00695e; font-size:12px; text-decoration:underline }
.tile { padding: 10px; background: #cbe6ff; color: var(--blue); border-radius: 12px; flex: none; }
.income .tile { background: #9bf9d3; color: #006749; align-self: start; }
.hint { margin: 2px 0 18px; }
article { padding: 16px; border: 1px solid var(--line); border-radius: 12px; }
article + article { margin-top: 14px; }
article:focus { outline: 2px solid var(--teal); outline-offset: 2px; }
.offers article { display: flex; align-items: center; gap: 12px; background: #f6fefd; }
.offers .tile { align-self: start; background: #e2fef2; color: #006749; }
.who { flex: 1; min-width: 0; display: grid; gap: 3px; }
.who > *, .line h3 { min-width: 0; }
@media (min-width: 1200px) {
  .offers { min-height: 583px; }
  .offers article { min-height: 127px; }
  .working, .history { min-height: 658px; }
  .working article, .history article { min-height: 151px; }
}
.line { flex-wrap: wrap; gap: 6px; }
.chip { display: inline-block; padding: 3px 10px; border-radius: 24px; color: #006749; background: #e2fef2; font-size: .75rem; font-weight: 600; }
small, .code { color: var(--blue); }
small { font-size: .75rem; font-weight: 650; }
.actions { flex-wrap: wrap; }
.working .actions { margin-left: auto; }
.action { padding: 10px 16px; background: var(--teal); color: white; }
.action:hover:not(:disabled) { filter: brightness(.92); text-decoration: none; }
.action:disabled { background: #e3e8ef; color: #505c70; cursor: not-allowed; }
.grey { background: #555f70; }
.detail { min-width: 44px; }
.more { margin: 10px auto -10px; padding-inline: 12px; }
article > h3 { margin-top: 8px; }
.foot { padding-top: 9px; margin-top: 12px; }
.empty { background: #f4f7fc; padding: 16px; border-radius: 10px; }
.bottom { grid-template-columns: minmax(0, 803fr) minmax(0, 389fr); }
@media (min-width: 1200px) {
  .income { min-height: 193px; padding-block: 16px; }
  .bottom section { min-height: 358px; }
  .chart { display: flex; flex-direction: column; }
  .bars { flex: 1; }
}
.bars { display: flex; margin-top: 40px; }
.bars > div { display: flex; flex: 1; min-width: 0; align-items: center; flex-direction: column; justify-content: end; gap: 5px; font-size: .78rem; text-align: center; }
.bars > div:last-child { color: var(--blue); font-weight: 750; }
.bars i { width: min(46px, 55%); border-radius: 6px 6px 0 0; background: #8be0d6; min-height: 2px; }
.bars > div:last-child i { background: var(--teal); }
.bars span { width: 100%; border-top: 1px solid var(--line); padding-top: 12px; }
.help { background: #e2fef2; border-color: #cce5ff; display: flex; flex-direction: column; gap: 16px; }
.help svg.tile { background: var(--teal); color: white; }
.help p { font-size: .94rem; max-width: 30ch; }
.help button { margin-top: auto; min-height: 52px; font-size: 1rem; }
.partner-dialog-body { display: grid; gap: 16px; }
@media (min-width: 1024px) and (max-width: 1199px) {
  section { padding: 18px; }
  .offers article { flex-wrap: wrap; }
  .offers .actions { width: 100%; justify-content: end; }
  .income .tile { display: none; }
}
@media (max-width: 1023px) {
  .partner-grid, .bottom { grid-template-columns: minmax(0, 1fr); }
  .summary { grid-column: 1; }
  .partner-grid:not(.idle) .working { grid-row: 2; }
}
@media (max-width: 767px) {
  .top, main { width: calc(100% - 32px); }
  .top { min-height: 64px; gap: 4px; }
  main, .partner-grid, .bottom, .summary, .daily { gap: 16px; }
  main { padding: 16px 0 40px; }
  section, .income { padding: 16px; }
  h1 { font-size: 1.3rem; }
  h2 { font-size: 1.1rem; }
  h3, [role=switch] { font-size: 1rem; }
  [role=switch] { width: 100%; justify-content: space-between; }
  .income .tile { display: none; }
  .income .row:first-child strong { font-size: 1.25rem; }
  .income strong { font-size: 1.1rem; }
  .income .row { gap: 8px; }
  .income p { font-size: .75rem; }
  .income .action { padding-inline: 10px; flex: 1 0 auto; }
  .offers article { flex-wrap: wrap; }
  .offers .tile { width: 36px; height: 36px; padding: 7px; }
  article { padding: 12px; }
  .actions { width: 100%; gap: 8px; }
  .actions button, .foot button { flex: 1 0 auto; padding-inline: 10px; max-width: 100%; }
  .working .actions .detail { flex: none; }
  .bars > div { font-size: .7rem; }
  .bars span { min-height: 48px; }
  .bars strong { max-width: 100%; }
}
</style>
