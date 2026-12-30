<script setup>
import { computed, ref } from 'vue'
import { payment } from '../../src/api/auth'

const props = defineProps({ item: Object, busy: Boolean })
const emit = defineEmits(['refresh'])
const submitting = ref(false)
const error = ref('')
const disabled = computed(() => props.busy || submitting.value)
const pending = computed(() => props.item.payments.find(p => p.status === 'pending'))
const receipt = computed(() => props.item.payments.find(p => p.receipt)?.receipt)
const labels = { pending:'Menunggu', failed:'Gagal', expired:'Kedaluwarsa', paid:'Lunas', reconcile:'Perlu rekonsiliasi' }
const method = name => name === 'VA' ? 'Virtual Account' : 'QRIS'
const money = value => 'Rp' + BigInt(value).toLocaleString('id-ID')
const date = value => new Date(value).toLocaleString('id-ID', {
  timeZone:'Asia/Jakarta',dateStyle:'medium',timeStyle:'medium',
}) + ' WIB'

async function submit(path, data) {
  if (disabled.value) return
  submitting.value = true
  error.value = ''
  try {
    await payment(path,data)
  } catch (e) {
    error.value = e.status === 409 ? 'Status tagihan berubah. Periksa riwayat pembayaran.'
      : 'Periksa koneksi dan perbarui pesanan sebelum mencoba lagi.'
  } finally {
    submitting.value = false
    emit('refresh')
  }
}
</script>

<template>
  <section class="payment" :aria-busy="submitting">
    <strong>Simulasi lokal · Tanpa uang nyata</strong>
    <p v-if="error" role="alert">{{ error }}</p>
    <div v-if="receipt" class="receipt">
      <strong>Kuitansi simulasi</strong>
      <p>{{ receipt.number }}</p>
      <p>{{ date(receipt.issued) }}</p>
      <p>{{ receipt.details.service }} · Revisi {{ receipt.details.revision }}</p>
      <p>{{ method(receipt.details.method) }} · Lunas {{ money(receipt.details.total) }}</p>
    </div>
    <template v-else-if="pending">
      <p>{{ method(pending.method) }} · {{ money(pending.amount) }}</p>
      <p>Referensi simulasi {{ pending.reference.slice(0, 8).toUpperCase() }}</p>
      <p>Berlaku sampai {{ date(pending.expires) }}</p>
      <button :disabled="disabled" @click="submit('simulate',{ reference: pending.reference, kind:'paid' })">Simulasikan berhasil</button>
      <button class="secondary" :disabled="disabled" @click="submit('simulate',{ reference: pending.reference, kind:'failed' })">Simulasikan gagal</button>
    </template>
    <template v-else-if="item.status === 'payment'">
      <p v-if="item.payments.length">Tagihan sebelumnya {{ labels[item.payments[0].status].toLowerCase() }}.</p>
      <button v-for="m in ['QRIS','VA']" :key="m" :disabled="disabled"
        @click="submit('issue',{ code:item.code, method:m })">Buat tagihan {{ method(m) }}</button>
    </template>
    <details v-if="item.payments.length">
      <summary>Riwayat pembayaran</summary>
      <p v-for="p in item.payments" :key="p.reference">
        {{ date(p.created) }} · {{ method(p.method) }} · {{ money(p.amount) }} · {{ labels[p.status] }}
      </p>
    </details>
  </section>
</template>

<style scoped>
.payment, .receipt { display:grid; gap:10px; min-width:0; }
.payment { border-top:1px solid var(--line); padding-top:14px; }
.receipt { border-radius:10px; background:white; padding:14px; }
button { color:white; background:var(--role-strong); min-height:44px; padding:10px; font:inherit;
  font-weight:600; cursor:pointer; border:1px solid var(--role-strong); border-radius:10px; }
button:disabled { opacity:.55; }
.secondary { color:var(--role-strong); background:white; }
summary { color:var(--role-strong); font-weight:600; cursor:pointer; }
[role=alert] { color:#a32828; }
</style>
