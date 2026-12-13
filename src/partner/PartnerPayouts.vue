<script setup>
import { computed, onMounted, ref } from 'vue'
import { ArrowLeft, CalendarCheck, ChevronDown, ChevronRight, History, Landmark, ReceiptText, Wallet } from '@lucide/vue'
import { formatDate, money } from '../orders'
import { earnings, commissionPercent } from './workflow'
import { exampleTransfers, payoutFriday } from './payouts'

const props = defineProps({
  summary: { type: Object, required: true },
  now: { type: Date, required: true },
  warning: String,
})
defineEmits(['back', 'detail'])
const heading = ref(null)
const filter = ref('Semua')
const friday = computed(() => formatDate(payoutFriday(props.now)))
const history = computed(() => exampleTransfers.filter(item =>
  filter.value === 'Semua' || item.success === (filter.value === 'Berhasil')))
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
          <p>Contoh transaksi periode lalu. Nilainya terpisah dari saldo saat ini.</p>
          <div class="filters" role="group" aria-label="Filter status pencairan">
            <button v-for="status in ['Semua', 'Berhasil', 'Gagal']" :key="status"
              :aria-pressed="filter === status" @click="filter = status">{{ status }}</button>
          </div>
          <details v-for="item in history" :key="item.id">
            <summary>
              <span><strong>{{ formatDate(item.day) }}</strong>{{ item.time }} WIB</span>
              <span><strong>{{ money(item.net) }}</strong>
                <span class="badge" :class="{ failed: !item.success }">{{ item.success ? 'Berhasil' : 'Gagal' }}</span>
              </span>
              <ChevronDown :size="18" />
            </summary>
            <div class="receipt">
              <strong>{{ item.id }}</strong>
              <p>{{ account }}</p>
              <dl>
                <div><dt>Jasa setrika</dt><dd>{{ money(item.service) }}</dd></div>
                <div><dt>Komisi platform</dt><dd>−{{ money(item.commission) }}</dd></div>
                <div><dt>Dana terkirim</dt><dd>{{ money(item.success ? item.net : 0) }}</dd></div>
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
.filters { margin: 14px 0; gap: 4px; }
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
