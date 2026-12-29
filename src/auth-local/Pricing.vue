<script setup>
import { computed, ref } from 'vue'
import { pricing } from '../api/auth'

const props = defineProps({ item: Object, partner: Boolean, busy: Boolean })
const emit = defineEmits(['refresh'])
const actual = ref('')
const reason = ref('')
const revising = ref(false)
const saving = ref(false)
const error = ref('')
const disabled = computed(() => props.busy || saving.value)
const kg = computed(() => props.item.unit === 'kg')
const latest = computed(() => props.item.quotes.at(-1))
const money = value => 'Rp' + BigInt(value).toLocaleString('id-ID')
const quantity = value => kg.value ? (value / 1000).toLocaleString('id-ID') + ' kg' : value + ' potong'
const labels = { pending: 'Menunggu persetujuan', disputed: 'Diminta tinjauan ulang', approved: 'Disetujui' }

async function send(path, extra = {}) {
  if (disabled.value) return
  saving.value = true
  error.value = ''
  try {
    await pricing(path, { code: props.item.code, version: props.item.version, ...extra })
    emit('refresh')
  } catch (e) {
    if (e.status === 409) {
      error.value = 'Status berubah. Periksa revisi terbaru.'
      emit('refresh')
    } else {
      error.value = e.status === 400 ? 'Periksa jumlah dan isian Anda.' : 'Perbarui status untuk memastikan hasil sebelum mencoba lagi.'
    }
  } finally {
    saving.value = false
  }
}

function decide(decision) {
  send('decide', { decision, revision: latest.value.revision, ...(decision === 'dispute' && { reason: reason.value }) })
}
</script>

<template>
  <section class="pricing">
    <p v-if="error" role="alert">{{ error }}</p>
    <template v-if="latest">
      <strong>Revisi {{ latest.revision }} · {{ quantity(latest.amount) }}</strong>
      <p>Jasa {{ money(latest.subtotal) }} · Antar jemput {{ money(latest.delivery) }}</p>
      <strong>Total {{ money(latest.total) }}</strong>
      <p>{{ labels[latest.decision] }}</p>
      <p v-if="latest.reason">Catatan customer — {{ latest.reason }}</p>
      <details v-if="item.quotes.length > 1">
        <summary>Riwayat harga sebelumnya</summary>
        <div v-for="q in item.quotes.slice(0, -1)" :key="q.revision">
          <p>Revisi {{ q.revision }} · {{ quantity(q.amount) }} · {{ money(q.total) }}</p>
          <p>{{ labels[q.decision] }} · {{ q.reason }}</p>
        </div>
      </details>
    </template>
    <p v-if="item.status === 'payment'">Harga disetujui. Pembayaran belum diterima.</p>
    <p v-else-if="item.status === 'paid'">Pembayaran simulasi diterima.</p>
    <template v-else-if="partner">
      <button v-if="item.status === 'accepted'" :disabled="disabled" @click="send('pickup')">Mulai penjemputan</button>
      <form v-if="['pickup','disputed'].includes(item.status)"
        @submit.prevent="send('measure', { amount: kg ? actual * 1000 : actual })">
        <p>{{ item.status === 'pickup' ? 'Catat hasil setelah menerima pakaian.' : 'Periksa kembali jumlah aktual.' }}</p>
        <label>{{ kg ? 'Berat aktual (kg)' : 'Jumlah aktual (potong)' }}
          <input v-model.number="actual" type="number" required :step="kg ? 0.1 : 1"
            :min="kg ? 0.5 : 1" :max="kg ? 30 : 2147483647" />
        </label>
        <button :disabled="disabled || !actual">Kirim hasil pengukuran</button>
      </form>
    </template>
    <template v-else-if="item.status === 'review'">
      <form v-if="revising" @submit.prevent="decide('dispute')">
        <label>Alasan tinjauan ulang<textarea v-model.trim="reason" maxlength="300" required /></label>
        <button :disabled="disabled || !reason">Kirim permintaan</button>
        <button class="secondary" type="button" :disabled="disabled" @click="revising = false">Kembali</button>
      </form>
      <template v-else>
        <button :disabled="disabled" @click="decide('approve')">Setujui {{ money(latest.total) }}</button>
        <button class="secondary" :disabled="disabled" @click="revising = true">Minta tinjauan ulang</button>
      </template>
    </template>
  </section>
</template>

<style scoped>
.pricing, form, label { display:grid; min-width:0; gap:9px; }
.pricing { border-top:1px solid var(--line); padding-top:12px; }
button, input, textarea { width:100%; min-width:0; padding:10px; border:1px solid var(--role-strong);
  border-radius:10px; font:inherit; background:white; color:inherit; }
button { min-height:44px; color:white; background:var(--role-strong); cursor:pointer; font-weight:600; }
.secondary { background:white; color:var(--role-strong); }
summary { cursor:pointer; color:var(--role-strong); font-weight:600; }
button:disabled { opacity:.55; }
[role=alert] { color:#a32828; }
</style>
