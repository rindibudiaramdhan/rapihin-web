<script setup>
import { ref } from 'vue'
import { chat } from '../api/auth'

const props = defineProps({ code:String,thread:String })
const open = ref(false)
const busy = ref(false)
const error = ref('')
const rows = ref([])
const draft = ref('')
let pending
async function sync(send=false) {
  if (busy.value || (send && !draft.value.trim())) return
  busy.value = true
  error.value = ''
  if (send && pending?.message!==draft.value.trim()) {
    pending = { message:draft.value.trim(),key:crypto.randomUUID() }
  }
  try {
    rows.value = await chat({ code:props.code,thread:props.thread,...(send ? pending : {}) })
    if (send) {
      pending = null
      draft.value = ''
    }
  } catch (e) {
    if (e.status===409) rows.value = []
    error.value = 'Periksa status percakapan dan koneksi sebelum mencoba lagi.'
  } finally { busy.value = false }
}
function toggle() {
  open.value = !open.value
  if (open.value) sync()
}
</script>

<template>
  <section class="conversation">
    <button type="button" :aria-expanded="open" @click="toggle">
      {{ thread==='support' ? 'Pesan dukungan' : 'Pesan penugasan' }}
    </button>
    <div v-if="open" class="feedback">
      <small>50 pesan terakhir dalam 30 hari. Hindari data pribadi.</small>
      <p v-if="error" role="alert">{{ error }}</p>
      <p v-else-if="!busy && !rows.length">Belum ada pesan.</p>
      <div class="messages" aria-live="polite">
        <p v-for="row in rows" :key="row.id">
          <small>{{ row.author }} · {{ new Date(row.sent).toLocaleString('id-ID',{ timeZone:'Asia/Jakarta' }) }} WIB</small>
          <span>{{ row.message }}</span>
        </p>
      </div>
      <button type="button" :disabled="busy" @click="sync()">Perbarui pesan</button>
      <label>Isi pesan<textarea v-model="draft" :disabled="busy" maxlength="500" /></label>
      <button type="button" :disabled="busy || !draft.trim()" @click="sync(true)">Kirim pesan</button>
    </div>
  </section>
</template>
<style scoped src="./quality.css"></style>
<style scoped>
.conversation { min-width:0; }
.messages { max-height:280px; overflow:auto; }
.messages p { padding:10px; background:white; border-radius:10px; margin-bottom:6px; }
.messages span { display:block; white-space:pre-wrap; }
</style>
