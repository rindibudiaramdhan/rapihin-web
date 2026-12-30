<script setup>
import { onMounted, ref } from 'vue'
import { tariffs } from '../api/auth'
import { money } from '../orders'

const rows = ref([])
const busy = ref(false)
const error = ref('')
const message = ref('')

async function update(row) {
  if (busy.value) return
  busy.value = true
  error.value = message.value = ''
  try {
    if (row) {
      await tariffs({ id: row.id, previous: row.rate, rate: row.draft })
      row.rate = String(row.draft)
      message.value = row.name + ' kini ' + money(row.rate) + '/kg.'
    } else {
      rows.value = (await tariffs()).map(item => ({ ...item, draft: Number(item.rate) }))
    }
  } catch (e) {
    error.value = e.status === 409 ? 'Tarif sudah berubah. Muat ulang sebelum mengedit.'
      : 'Tarif belum dapat dipastikan. Muat ulang untuk memeriksa harga.'
  } finally {
    busy.value = false
  }
}
onMounted(() => update())
</script>

<template>
  <section class="tariffs" :aria-busy="busy">
    <h2>Tarif Setrika Reguler</h2>
    <p>Harga per kilogram berlaku untuk pesanan baru.</p>
    <form v-for="row in rows" :key="row.id" @submit.prevent="update(row)">
      <label>{{ row.name }} (Rp/kg)
        <input v-model.number="row.draft" type="number" min="1" step="1" required :disabled="busy" />
      </label>
      <button :disabled="busy || String(row.draft) === row.rate">Simpan</button>
    </form>
    <p v-if="message" role="status">{{ message }}</p>
    <template v-if="error">
      <p role="alert">{{ error }}</p>
      <button :disabled="busy" @click="update()">Muat ulang tarif</button>
    </template>
    <p v-else-if="!busy && !rows.length">Belum ada tarif aktif.</p>
  </section>
</template>

<style scoped>
.tariffs, label { display: grid; gap: 8px; min-width: 0; }
.tariffs { margin-block: 20px; padding-block: 18px; border-block: 1px solid var(--line); }
h2 { font-size: 1.15rem; }
form { display: grid; grid-template-columns: 1fr auto; align-items: end; gap: 10px; margin-top: 8px; }
label { font-weight: 600; }
input, button { font: inherit; padding: 10px; min-height: 44px; border: 1px solid var(--line); border-radius: 10px; }
input { width: 100%; min-width: 0; background: var(--field); }
button { background: var(--role-strong); color: white; font-weight: 600; }
button:disabled { opacity: .55; }
[role=alert] { color: #a32828; }
</style>
