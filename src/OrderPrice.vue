<script setup>
import { computed } from 'vue'
import { deliveryFee, money, amountOf, unitOf } from './orders'

const props = defineProps({
  order: { type: Object, required: true },
  weight: Number,
  total: Number,
})
const difference = computed(() => props.total - props.order.estimate)
</script>

<template>
  <div class="price-review" aria-live="polite">
    <div>Estimasi ({{ amountOf(order) }} {{ unitOf(order) }}) <span>{{ money(order.estimate) }}</span></div>
    <div v-if="total != null">Harga final ({{ weight }} {{ unitOf(order) }}) <strong>{{ money(total) }}</strong></div>
    <div v-if="total != null" class="difference">
      {{ difference === 0 ? 'Harga tetap' : difference > 0 ? 'Kenaikan harga' : 'Penurunan harga' }}
      <strong>{{ money(Math.abs(difference)) }}</strong>
    </div>
    <small>Termasuk antar-jemput {{ money(deliveryFee) }}. <template v-if="unitOf(order)==='kg'">Biaya setrika minimal 1 kg.</template></small>
  </div>
</template>

<style scoped>
.price-review { margin-block: 12px; padding: 14px; border: 1px solid #c6e6e4; border-radius: 12px; background: #f2fcfb; font-size: .9rem; color: #23354a; }
.price-review div { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; flex-wrap: wrap; line-height: 1.5; }
.price-review div + div { margin-top: 6px; }
.difference { border-top: 1px solid #c6e6e4; padding-top: 8px; color: #00665d; font-weight: 650; }
small { display: block; margin-top: 8px; color: #49596c; line-height: 1.5; }
</style>
