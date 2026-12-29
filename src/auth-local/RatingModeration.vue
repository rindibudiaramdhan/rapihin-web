<script setup>
import { onMounted, ref } from 'vue'
import { quality } from '../api/auth'

const items = ref([])
const reasons = ref({})
const page = ref(0)
const more = ref(false)
const busy = ref(false)
const error = ref('')

async function load(index, item) {
  busy.value = true
  error.value = ''
  try {
    if (item) {
      await quality('moderate',{ code:item.code,version:item.version,hidden:!item.hidden,reason:reasons.value[item.code] })
      delete reasons.value[item.code]
    }
    const data = await quality('ratings?page='+index)
    page.value = index
    items.value = data.items
    more.value = data.more
  } catch {
    error.value = 'Perbarui daftar rating untuk memeriksa keputusan terakhir.'
  } finally {
    busy.value = false
  }
}
onMounted(() => load(0))
</script>

<template>
  <section class="feedback" aria-label="Moderasi rating">
    <h2>Moderasi rating</h2>
    <p>Rating yang disembunyikan tidak masuk statistik mitra. Nilai asli tetap tersimpan.</p>
    <button :disabled="busy" @click="load(0)">Perbarui daftar rating</button>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-else-if="!busy && !items.length">Belum ada rating untuk ditinjau.</p>
    <form v-for="item in items" :key="item.code" @submit.prevent="load(page,item)">
      <b>{{ item.partner }} · {{ item.score }}/5</b>
      <small>{{ item.code }} · {{ new Date(item.created).toLocaleString('id-ID',{ timeZone:'Asia/Jakarta' }) }} WIB</small>
      <strong>{{ item.hidden ? 'Disembunyikan' : 'Ditampilkan' }}</strong>
      <p v-if="item.reason">Alasan terakhir · {{ item.reason }}</p>
      <label>Alasan moderasi
        <textarea v-model.trim="reasons[item.code]" required maxlength="300" />
      </label>
      <button :disabled="busy || !reasons[item.code]">{{ item.hidden ? 'Pulihkan rating' : 'Sembunyikan rating' }}</button>
    </form>
    <button v-if="page" :disabled="busy" @click="load(page-1)">Sebelumnya</button>
    <button v-if="more" :disabled="busy" @click="load(page+1)">Berikutnya</button>
  </section>
</template>
<style scoped src="./quality.css"></style>
