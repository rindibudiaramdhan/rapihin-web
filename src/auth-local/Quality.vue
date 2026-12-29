<script setup>
import { ref } from 'vue'
import { quality } from '../api/auth'
import { categories } from './quality'
import ProofPhoto from './ProofPhoto.vue'

const photo = ref()
const processing = ref(false)

const props = defineProps({ item:Object, disabled:Boolean })
const emit = defineEmits(['refresh'])
const score = ref(0)
const category = ref('quality')
const detail = ref('')
const busy = ref(false)
const error = ref('')
async function send(path,fields) {
  if (busy.value || props.disabled || processing.value) return
  busy.value = true
  error.value = ''
  try {
    await quality(path,{ code:props.item.code,...fields })
  } catch {
    error.value = 'Periksa status pesanan sebelum mengirim ulang.'
  } finally {
    emit('refresh')
    busy.value = false
  }
}
</script>

<template>
  <section class="feedback">
    <b v-if="item.score">Penilaian Anda · {{ item.score }}/5</b>
    <form v-else @submit.prevent="send('rate',{ score })">
      <label>Nilai layanan
        <select v-model="score">
          <option disabled :value="0">Pilih nilai</option>
          <option v-for="n in 5" :key="n" :value="n">{{ n }} dari 5</option>
        </select>
      </label>
      <button :disabled="busy || disabled || processing || !score">Kirim penilaian</button>
    </form>
    <template v-if="item.complaint">
      <b>{{ item.complaint.status==='open' ? 'Menunggu penanganan admin' : 'Komplain selesai' }}</b>
      <p>{{ categories[item.complaint.category] }} · {{ item.complaint.detail }}</p>
      <ProofPhoto v-if="item.complaint.photo" :code="item.code" />
      <p v-if="item.complaint.resolution">Penyelesaian · {{ item.complaint.resolution }}</p>
    </template>
    <details v-else>
      <summary>Ajukan komplain</summary>
      <form @submit.prevent="send('report',{ category,detail,photo })">
        <label>Kategori masalah
          <select v-model="category">
            <option v-for="(label,key) in categories" :key="key" :value="key">{{ label }}</option>
          </select>
        </label>
        <label>Detail masalah<textarea v-model.trim="detail" required maxlength="500" /></label>
        <small>Satu komplain per pesanan. Hindari data pribadi.</small>
        <ProofPhoto :disabled="busy || disabled" @change="photo=$event" @processing="processing=$event" />
        <button :disabled="busy || disabled || processing || !detail">Kirim komplain</button>
      </form>
    </details>
    <p v-if="error" role="alert">{{ error }}</p>
  </section>
</template>

<style scoped src="./quality.css"></style>
