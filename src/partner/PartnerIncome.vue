<script setup>
import { computed } from 'vue'
import { ReceiptText } from '@lucide/vue'
import { deliveryFee, money, quote, services } from '../orders'
import { commissionPercent, incomeBreakdown } from './workflow'

const props = defineProps({ order: { type: Object, required: true } })
const payout = computed(() => incomeBreakdown(props.order.total))
const kg = value => value.toLocaleString('id-ID') + (props.order.unit==='pcs'?' pcs':' kg')
const serviceLabel = computed(() => {
  const { serviceId, actual, total } = props.order
  const rate = services.find(service => service.id === serviceId)?.rate
  // Keep the recorded amount authoritative for older demo orders.
  if (actual == null || !rate || quote(rate, actual) !== total) return 'Biaya setrika'
  return kg(Math.max(1, actual)) + ' × ' + money(rate)
})
</script>

<template>
  <section class="income-detail" aria-label="Rincian pendapatan">
    <h3><ReceiptText :size="19" aria-hidden="true" /> Rincian pendapatan</h3>
    <p v-if="order.actual != null">
      {{order.unit==='pcs'?'Jumlah aktual':'Berat aktual'}} {{ kg(order.actual) }}<template v-if="order.actual < 1"> · Minimum tagihan 1 kg</template>
    </p>
    <dl>
      <div><dt>Setrika · {{ serviceLabel }}</dt><dd>{{ money(payout.service) }}</dd></div>
      <div><dt>Antar-jemput</dt><dd>{{ money(deliveryFee) }}</dd></div>
      <div class="total"><dt>Total bayar pelanggan</dt><dd>{{ money(order.total) }}</dd></div>
      <div><dt>Komisi platform ({{ commissionPercent }}%)</dt><dd>−{{ money(payout.commission) }}</dd></div>
      <div class="net"><dt>Bersih Mitra</dt><dd>{{ money(payout.net) }}</dd></div>
    </dl>
    <small>Simulasi. Komisi dihitung dari biaya setrika. Ongkos antar-jemput tidak masuk pendapatan Mitra.</small>
  </section>
</template>

<style scoped>
.income-detail { margin-top: 16px; padding: 16px; border: 1px solid #bce6de; border-radius: 12px; background: #f3fcfb; color: #28384a; font-size: .9rem; line-height: 1.5; }
.partner-form .income-detail { margin: 0; }
h3 { display: flex; align-items: center; gap: 8px; }
svg { flex: none; color: #006c61; }
p, small { display: block; margin-top: 8px; font-size: .82rem; color: #49596c; }
dl { display: grid; gap: 8px; margin-top: 14px; }
dl div { display: flex; flex-wrap: wrap; gap: 2px 12px; justify-content: space-between; }
dd { margin-left: auto; font-variant-numeric: tabular-nums; white-space: nowrap; }
.total { padding: 8px 0; border-block: 1px dashed #b3d3cf; font-weight: 650; }
.net { padding: 10px 12px; color: #00574e; background: #d6f6ef; font-size: 1rem; font-weight: 750; border-radius: 8px; }
@media (max-width: 420px) {
  .income-detail { padding: 12px; font-size: .85rem; }
  .net { font-size: .94rem; }
  dd { overflow-wrap: anywhere; white-space: normal; }
}
</style>
