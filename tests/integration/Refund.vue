<script setup>
import { ref } from 'vue'
defineProps({ item: Object, busy: Boolean, note: String })
const emit = defineEmits(['confirm'])
const confirming = ref(null)
function confirmRefund(code) {
  confirming.value = { code,key:crypto.randomUUID() }
}
const money = amount => 'Rp'+BigInt(amount).toLocaleString('id-ID')
</script>

<template>
  <template v-if="confirming?.code===item.code">
    <p>Kembalikan seluruh pembayaran termasuk ongkir dan tutup komplain? Tidak ada uang nyata yang dikirim.</p>
    <button type="button" :disabled="busy || !note" @click="emit('confirm', confirming.key)">
      Konfirmasi refund {{ money(item.charged) }}
    </button>
    <button type="button" :disabled="busy" @click="confirming=null">Batal refund</button>
  </template>
  <button v-else type="button" :disabled="busy || !note"
    @click="confirmRefund(item.code)">Simulasikan refund penuh</button>
</template>
