<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { ArrowLeft, CalendarCheck, ChevronDown, ChevronRight, History, Landmark, ReceiptText, Wallet } from '@lucide/vue'
import { formatDate, money } from '../orders'
import { earnings, commissionPercent } from './workflow'
import { exampleTransfers, payoutFriday } from './payouts'

const props = defineProps({
  summary: { type: Object, required: true },
  now: { type: Date, required: true },
  warning: String,
  transfers: { type: Array, required: true },
  busy: Boolean,
})
defineEmits(['back', 'detail', 'simulate'])
const heading = ref(null)
const filter = ref('Semua')
const latest = computed(() => props.transfers[0])
const pending = computed(() => latest.value?.status === 'Diproses')
const friday = computed(() => {
  const day = payoutFriday(props.now)
  return formatDate(latest.value?.day === day ? payoutFriday(new Date(day + 'T16:00:00+07:00')) : day)
})
const history = computed(() => [...props.transfers, ...exampleTransfers].filter(item =>
  filter.value === 'Semua' || item.status === filter.value))
watch(() => latest.value?.id, () => { filter.value = 'Semua' })
const account = 'Bank Demo · •••• 4821'
onMounted(() => {
  window.scrollTo(0, 0)
  heading.value.focus({ preventScroll: true })
})
</script>

<template>
  <div class="payout-page">
    <main>
      <button class="back" @click="$emit('back')"><ArrowLeft :size="18" /> Kembali ke Dashboard</button>
      <div class="title">
        <h1 ref="heading" tabindex="-1">Rincian Pencairan</h1>
        <span class="badge">Simulasi</span>
      </div>
      <p>Saldo dari pesanan yang sudah diserahterimakan. Demo ini tidak mengirim uang.</p>
      <p v-if="warning" class="partner-notice warning" role="status">{{ warning }}</p>
      <div class="layout">
        <section class="balance">
          <h2><Wallet :size="21" /> Saldo tersedia</h2>
          <strong class="amount">{{ money(summary.net) }}</strong>
          <p v-if="pending" class="held">Sedang diproses <strong>{{ money(latest.net) }}</strong></p>
          <div class="info">
            <CalendarCheck :size="21" />
            <div>Jadwal otomatis berikutnya<strong>Jumat, {{ friday }}</strong>10.00–16.00 WIB</div>
          </div>
          <div class="info">
            <Landmark :size="21" />
            <div>Rekening tujuan contoh<strong>{{ account }}</strong></div>
          </div>
        </section>
        <section class="calculation">
          <h2><ReceiptText :size="21" /> Perhitungan saldo</h2>
          <dl>
            <div><dt>Jasa setrika</dt><dd>{{ money(summary.service) }}</dd></div>
            <div><dt>Komisi platform ({{ commissionPercent }}%)</dt><dd>{{ summary.commission ? '−' : '' }}{{ money(summary.commission) }}</dd></div>
            <div><dt>Biaya admin transfer</dt><dd>{{ money(0) }}</dd></div>
            <div class="net"><dt>Bersih Mitra</dt><dd>{{ money(summary.net) }}</dd></div>
          </dl>
          <p>Komisi dihitung per pesanan dari biaya jasa, di luar ongkos antar-jemput.</p>
        </section>
        <section class="simulation">
          <div>
            <h2>Simulasi jadwal Jumat</h2>
            <p>Jadwal berjalan saat dashboard aktif terbuka. Untuk mencoba sekarang, pilih hasil transfer demo.</p>
          </div>
          <div class="controls" v-if="!pending">
            <button v-if="latest?.status === 'Gagal'" :disabled="busy || !summary.net"
              @click="$emit('simulate', { retryId: latest.id })">Coba ulang {{ money(latest.net) }}</button>
            <button :disabled="busy || !summary.net" @click="$emit('simulate', {})">Simulasikan berhasil</button>
            <button class="fail" :disabled="busy || !summary.net" @click="$emit('simulate', { fail: true })">Simulasikan gagal</button>
          </div>
          <div v-if="latest" class="result" :class="{ failed: latest.status === 'Gagal' }" role="status">
            <strong>{{ latest.status }} · {{ money(latest.net) }}</strong>
            <p v-if="pending">Dana untuk {{ latest.orderIds.length }} pesanan dipisahkan dari saldo tersedia selama simulasi berlangsung.</p>
            <p v-else-if="latest.status === 'Gagal'">Dana kembali ke saldo. Coba ulang hanya memproses pesanan yang gagal.</p>
            <p v-else>Transfer demo selesai. Lihat rinciannya di riwayat pencairan.</p>
          </div>
        </section>
        <section class="orders">
          <h2>Pesanan dalam saldo ({{ summary.orders.length }})</h2>
          <p v-if="!summary.orders.length" class="empty">Belum ada pesanan selesai yang menunggu pencairan.</p>
          <template v-else>
            <p>Pilih pesanan untuk melihat rincian pendapatan bersih.</p>
            <button v-for="order in summary.orders" :key="order.id" class="order" @click="$emit('detail', order)">
              <span><strong>{{ order.customer || 'Pelanggan' }}</strong>#{{ order.id }} · {{ formatDate(order.deliveredDay ?? order.day) }}</span>
              <strong>{{ money(earnings(order.total)) }}</strong>
              <ChevronRight :size="18" />
            </button>
          </template>
        </section>
        <section class="transfers">
          <h2><History :size="21" /> Riwayat pencairan</h2>
          <p>Transaksi SIM berasal dari demo ini. Riwayat TRF adalah contoh terpisah.</p>
          <div class="filters" role="group" aria-label="Filter status pencairan">
            <button v-for="status in ['Semua', 'Diproses', 'Berhasil', 'Gagal']" :key="status"
              :aria-pressed="filter === status" @click="filter = status">{{ status }}</button>
          </div>
          <p v-if="!history.length" class="empty">Tidak ada pencairan dengan status ini.</p>
          <details v-for="item in history" :key="item.id" :data-transfer="item.id">
            <summary>
              <span><strong>{{ formatDate(item.day) }}</strong>{{ item.time }} WIB</span>
              <span><strong>{{ money(item.net) }}</strong>
                <span class="badge" :class="{ failed: item.status === 'Gagal', pending: item.status === 'Diproses' }">{{ item.status }}</span>
              </span>
              <ChevronDown :size="18" />
            </summary>
            <div class="receipt">
              <strong>{{ item.id }}</strong>
              <p v-if="item.orderIds">{{ item.automatic ? 'Jadwal otomatis' : 'Simulasi' }} · {{ item.orderIds.join(', ') }}</p>
              <p v-if="item.retryId">Percobaan ulang dari {{ item.retryId }}</p>
              <p>{{ account }}</p>
              <dl>
                <div><dt>Jasa setrika</dt><dd>{{ money(item.service) }}</dd></div>
                <div><dt>Komisi platform</dt><dd>−{{ money(item.commission) }}</dd></div>
                <div><dt>Biaya admin</dt><dd>{{ money(0) }}</dd></div>
                <div><dt>Dana terkirim</dt><dd>{{ money(item.status === 'Berhasil' ? item.net : 0) }}</dd></div>
              </dl>
              <p>{{ item.note }}</p>
            </div>
          </details>
        </section>
      </div>
    </main>
  </div>
</template>

<style scoped>
main { width: min(1100px, 100% - 64px); margin: auto; padding: 16px 0 64px; }
button, summary, .title, h2, .info, dl div, .filters { display: flex; align-items: center; gap: 10px; }
button, summary { cursor: pointer; background: transparent; color: var(--role-strong); border: 0; min-height: 44px; padding: 0; text-align: left; }
button { font-weight: 650; }
.back:hover { text-decoration: underline; }
.title { flex-wrap: wrap; margin: 14px 0 6px; }
h1, .payout-page h2 { color: var(--ink); letter-spacing: -.03em; line-height: 1.35; }
h1 { font-size: 1.75rem; }
h1:focus { outline: none; }
.payout-page h2 { font-size: 1.16rem; }
svg { flex: none; color: var(--teal); }
p, .info, .order span, summary { color: var(--muted); font-weight: 500; }
strong, dd { color: var(--ink); font-weight: 700; display: block; font-variant-numeric: tabular-nums; }
.badge { display: inline-block; background: #d6f7ee; color: #00654f; padding: 3px 10px; border-radius: 20px; font-size: .78rem; font-weight: 700; }
.simulation { grid-column: 1 / -1; display: flex; flex-wrap: wrap; align-items: center; gap: 14px; }
.simulation > div:first-child { flex: 1 1 310px; }
.simulation h2 { margin-bottom: 6px; }
.controls { display: flex; flex-wrap: wrap; gap: 8px; }
.controls button { background: #00776b; color: white; border-radius: 8px; padding: 10px 14px; justify-content: center; }
.controls .fail { background: #fff; color: #9b283d; border: 1px solid #e1adb7; }
.controls button:disabled { background: #edf0f6; color: #596477; cursor: not-allowed; border: none; }
.result { flex-basis: 100%; padding: 12px; background: #e4fbf7; border-radius: 8px; }
.held { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 14px; }
.pending { background: #fff0cc; color: #754f0a; }
.failed { background: #ffeded; color: #9b283d; }
.layout { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 24px; margin-top: 24px; }
section { padding: 24px; background: white; border: 1px solid var(--line); border-radius: 12px; box-shadow: 0 3px 12px #152d5409; }
section > p { margin-top: 8px; }
.balance { background: linear-gradient(120deg, #e4fbf7, #f5fffd); border-color: #bce6de; }
.amount { color: var(--role-strong); font-size: 2.15rem; margin: 6px 0 16px; letter-spacing: -.03em; }
.info { align-items: start; gap: 12px; border-top: 1px solid #bce6de; padding-top: 14px; }
.info + .info { margin-top: 14px; }
.info strong { font-size: 1rem; }
dl { display: grid; gap: 14px; margin: 22px 0 16px; }
dl div { justify-content: space-between; flex-wrap: wrap; gap: 4px 8px; }
dd { margin-left: auto; }
.net { border-top: 1px dashed var(--line); padding-top: 16px; font-size: 1.06rem; font-weight: 700; }
.net, .net dd { color: var(--role-strong); }
.orders, .transfers { align-self: start; }
.order, summary { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; padding: 16px 0; width: 100%; border-top: 1px solid var(--line); font-size: .83rem; }
.order:first-of-type { margin-top: 18px; }
.order strong, summary strong { font-size: .95rem; margin-bottom: 3px; }
.order > strong { color: var(--role-strong); }
.order:hover, summary:hover { background: #f5fbfb; }
.empty { padding: 20px 0; }
.filters { margin: 14px 0; gap: 4px; flex-wrap: wrap; }
.filters button { padding: 0 14px; border-radius: 8px; }
[aria-pressed=true] { background: #d6f7ee; }
summary { list-style: none; }
summary::-webkit-details-marker { display: none; }
summary > span:nth-child(2) { text-align: right; }
details[open] summary svg { transform: rotate(180deg); }
.receipt { padding: 14px; background: #f5f7fc; margin-bottom: 12px; border-radius: 8px; }
.receipt dl { gap: 6px; margin: 12px 0; }
@media (max-width: 900px) {
  main { max-width: 640px; }
  .layout { grid-template-columns: minmax(0, 1fr); gap: 16px; }
}
@media (max-width: 600px) {
  .controls { width: 100%; }
  .controls button { width: 100%; }
  .filters { display: grid; grid-template-columns: repeat(2, 1fr); }
  main { width: calc(100% - 32px); padding-top: 8px; }
  .title { margin-top: 8px; }
  h1 { font-size: 1.35rem; }
  section { padding: 16px; }
  .amount { font-size: 1.8rem; }
  .order, summary { gap: 6px; }
  .order strong, summary strong { font-size: .875rem; }
  .filters button { flex: 1; padding: 0 6px; justify-content: center; }
}
</style>
