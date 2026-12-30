<script setup>
import { computed } from 'vue'
import { CircleCheck, Clock3, Truck } from '@lucide/vue'
import { orderStates } from '../orders'

const props = defineProps({ order: Object, label: String })
defineEmits(['open', 'create'])
const status = computed(() => props.order?.status)
const caption = computed(() => ({
  accepted: 'Mitra Menerima', pickup: 'Dalam Penjemputan', review: 'Menunggu Persetujuan',
  disputed: 'Harga Ditinjau', ready: 'Siap Diantar', returning: 'Dalam Pengantaran',
}[status.value] ?? props.label))
const action = computed(() => ({
  review: 'Tinjau Harga', payment: 'Bayar Sekarang', pickup: 'Lacak', ready: 'Lacak', returning: 'Lacak',
}[status.value] ?? 'Lihat Pesanan'))
const progress = computed(() => {
  if (status.value === 'ironing') return 2
  if (['ready', 'returning'].includes(status.value)) return 3
  return props.order.actual == null ? 0 : 1
})
</script>

<template>
  <section class="customer-summary" aria-label="Pesanan aktif saat ini">
    <div class="summary-heading">
      <h2>Pesanan aktif saat ini</h2>
      <span v-if="order" class="customer-badge" role="status">{{ caption }}</span>
    </div>
    <template v-if="order">
      <div class="summary-facts">
        <strong>#{{ order.id }}</strong>
        <span>{{ order.unit==='pcs' ? 'Jumlah' : order.actual == null ? 'Estimasi berat' : 'Berat' }}: {{ order.actual ?? order.quantity ?? order.weight }} {{order.unit || "kg"}}</span>
      </div>
      <p><Clock3 :size="16" aria-hidden="true" />
        <template v-if="order.timing">{{ order.timing }}</template>
        <template v-else-if="status === 'ironing'">Estimasi selesai hari ini 17:00 WIB</template>
        <template v-else-if="['ready', 'returning'].includes(status)">{{ orderStates[status].message }}</template>
        <template v-else>Estimasi selesai menunggu konfirmasi</template>
      </p>
      <div class="summary-steps">
        <ol>
          <li :class="{ reached: progress >= 1 }"><CircleCheck :size="16" /> Ditimbang</li>
          <li :class="{ reached: progress >= 2 }"><img src="../design/customer-iron.svg" width="16" height="16" alt="" /> Disetrika</li>
          <li :class="{ reached: progress === 3 }"><Truck :size="16" /> Selesai</li>
        </ol>
        <progress :value="progress" max="3" aria-label="Progres setrika"></progress>
      </div>
      <button type="button" class="customer-action" @click="$emit('open')">{{ action }}</button>
    </template>
    <template v-else>
      <h3>Belum ada pesanan aktif</h3>
      <p>Setelah membuat pesanan, Anda bisa memantau progresnya di sini.</p>
      <button type="button" class="customer-action" @click="$emit('create')">Buat Pesanan</button>
    </template>
  </section>
</template>

<style scoped>
.customer-summary {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 358px;
  padding: 32px;
  border: 1px solid #0061944d;
  border-radius: 12px;
  background: white;
  box-shadow: 0 3px 8px #001d310a;
}
.summary-heading, .summary-facts, ol { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; }
.summary-heading h2 { font-size: 12px; line-height: 24px; letter-spacing: .04em; color: var(--customer-muted); text-transform: uppercase; }
.customer-badge { min-height: 24px; }
.summary-facts, h3 { margin-top: 20px; font-size: 14px; }
.summary-facts strong { font-size: 24px; line-height: 32px; }
p, li { display: flex; align-items: center; gap: 8px; }
p { margin-top: 4px; font-size: 14px; line-height: 20px; color: var(--customer-muted); }
.summary-steps { margin: 22px 0; padding: 16px; border-radius: 8px; background: #f2f3ff; }
ol { margin: 0 0 12px; padding: 0; font-size: 12px; line-height: 16px; color: var(--customer-muted); }
li { gap: 4px; }
.reached { color: #006b62; font-weight: 600; }
progress { width: 100%; height: 8px; display: block; appearance: none; border: 0; border-radius: 4px; background: #dae2fd; overflow: hidden; }
progress::-webkit-progress-bar { background: #dae2fd; }
progress::-webkit-progress-value { background: var(--customer-accent); border-radius: 4px; }
progress::-moz-progress-bar { background: var(--customer-accent); }
button { margin-top: auto; }
@media (max-width: 540px) {
  .customer-summary { padding: 20px; min-height: 300px; }
  .summary-steps { padding: 12px 8px; }
  li { flex-direction: column; font-size: 11px; }
}
</style>
