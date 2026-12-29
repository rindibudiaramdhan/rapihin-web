<script setup>
import { computed, onMounted, ref } from 'vue'
import { quality } from '../api/auth'

const counts = ref([])
const busy = ref(false)
const error = ref(false)
const total = computed(() => counts.value.reduce((sum,r) => sum+r.total,0))
const average = computed(() => {
  const sum = counts.value.reduce((s,r) => s+r.score*r.total,0)
  return (sum/total.value).toLocaleString('id-ID',{ minimumFractionDigits:1,maximumFractionDigits:2 })
})
async function refresh() {
  busy.value = true
  error.value = false
  try { counts.value = await quality('stats') }
  catch { error.value = true }
  finally { busy.value = false }
}
onMounted(refresh)
</script>

<template>
  <section class="feedback" aria-label="Penilaian pelanggan">
    <h2>Penilaian pelanggan</h2>
    <p v-if="error" role="alert">Penilaian belum dapat dimuat.</p>
    <template v-else-if="total">
      <b>{{ average }} / 5 · {{ total }} penilaian</b>
      <div v-for="n in 5" :key="n" class="distribution">
        <span>{{ 6-n }} ★</span>
        <progress :aria-label="(6-n)+' bintang'" :max="total" :value="counts.find(r=>r.score===6-n)?.total || 0" />
        <span>{{ counts.find(r=>r.score===6-n)?.total || 0 }}</span>
      </div>
    </template>
    <p v-else-if="!busy">Belum ada penilaian yang ditampilkan.</p>
    <button :disabled="busy" @click="refresh">Perbarui penilaian</button>
  </section>
</template>

<style scoped src="./quality.css"></style>
<style scoped>
h2 { font-size:1.15rem; }
.distribution { display:grid; grid-template-columns:3em 1fr auto; align-items:center; gap:10px; }
progress { width:100%; min-width:0; accent-color:var(--role-strong); }
</style>
