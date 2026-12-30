<script setup>
import { defineAsyncComponent, onMounted, ref } from 'vue'
import { quality } from '../api/auth'
import ProofPhoto from './ProofPhoto.vue'
import CaseHistory from './CaseHistory.vue'
import Conversation from './Conversation.vue'
import { categories } from './quality'

const Refund = import.meta.env.DEV && import.meta.env.MODE === 'test'
  ? defineAsyncComponent(() => import('../../tests/integration/Refund.vue')) : null
const queue = ref([])
const notes = ref({})
const busy = ref(false)
const error = ref('')
const money = amount => 'Rp'+BigInt(amount).toLocaleString('id-ID')
async function refresh(item,action='resolve', key) {
  busy.value = true
  error.value = ''
  try {
    if (item) {
      await quality(action,{ code:item.code,version:item.events.at(-1).version,
        ...(action==='refund' ? { key,amount:item.charged } : {}),
        [action==='resolve'?'resolution':'note']:notes.value[item.code] })
      delete notes.value[item.code]
    }
    queue.value = await quality('queue')
  } catch {
    error.value = 'Perbarui daftar untuk memeriksa status terakhir.'
  } finally {
    busy.value = false
  }
}
onMounted(() => refresh())
</script>

<template>
  <section class="feedback">
    <h2>Komplain terbuka</h2>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-else-if="!busy && !queue.length">Tidak ada komplain terbuka.</p>
    <button :disabled="busy" @click="refresh()">Perbarui daftar</button>
    <form v-for="item in queue" :key="item.code" @submit.prevent="refresh(item)">
      <b>{{ categories[item.category] }} · {{ item.code }}</b>
      <p>{{ item.detail }}</p>
      <ProofPhoto v-if="item.photo" :code="item.code" />
      <CaseHistory :events="item.events" />
      <Conversation :code="item.code" thread="support" />
      <b v-if="item.events.at(-1).action==='escalate'">Menunggu tindak lanjut eskalasi</b>
      <small v-if="item.refunded">Refund simulasi tercatat · {{ money(item.refunded) }}</small>
      <small v-else-if="item.earning==='reserved'">Pencairan belum pasti. Tunggu hasil transfer sebelum refund.</small>
      <small v-else-if="item.earning==='paid'">Mitra sudah dibayar.</small>
      <small v-else>Menutup komplain akan membuka penahanan atas pesanan ini.</small>
      <label>Catatan penyelesaian<textarea v-model.trim="notes[item.code]" maxlength="500" required /></label>
      <small>Catatan akan terlihat oleh pelanggan.</small>
      <button type="button" v-if="item.events.at(-1).action!=='escalate'" :disabled="busy || !notes[item.code]"
        @click="refresh(item,'escalate')">Eskalasi komplain</button>
      <Refund v-if="Refund && item.earning==='paid' && item.charged && !item.refunded"
        :item="item" :busy="busy" :note="notes[item.code]" @confirm="refresh(item, 'refund', $event)" />
      <button :disabled="busy || !notes[item.code]">Selesaikan komplain</button>
    </form>
  </section>
</template>
<style scoped src="./quality.css"></style>
