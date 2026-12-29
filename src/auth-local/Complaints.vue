<script setup>
import { onMounted, ref } from 'vue'
import { quality } from '../api/auth'
import ProofPhoto from './ProofPhoto.vue'
import { categories } from './quality'

const queue = ref([])
const notes = ref({})
const busy = ref(false)
const error = ref('')
async function refresh(code) {
  busy.value = true
  error.value = ''
  try {
    if (code) await quality('resolve',{ code,resolution:notes.value[code] })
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
    <form v-for="item in queue" :key="item.code" @submit.prevent="refresh(item.code)">
      <b>{{ categories[item.category] }} · {{ item.code }}</b>
      <p>{{ item.detail }}</p>
      <ProofPhoto v-if="item.photo" :code="item.code" />
      <small>{{ ['paid','reserved'].includes(item.earning)
        ? 'Pencairan sudah diajukan. Periksa secara manual.'
        : 'Menutup komplain akan membuka penahanan atas pesanan ini.' }}</small>
      <label>Catatan penyelesaian<textarea v-model.trim="notes[item.code]" maxlength="500" required /></label>
      <small>Catatan akan terlihat oleh pelanggan.</small>
      <button :disabled="busy || !notes[item.code]">Selesaikan komplain</button>
    </form>
  </section>
</template>
<style scoped src="./quality.css"></style>
