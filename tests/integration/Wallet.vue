<script setup>
import { computed, ref, watch } from 'vue'
import { wallet } from '../../src/api/auth'

const props = defineProps({ revision: String })
const emit = defineEmits(['refresh'])
const data = ref(null)
const busy = ref(false)
const error = ref('')
const active = computed(() => data.value?.transfers.find(t => ['pending','unknown'].includes(t.status)))
const money = n => 'Rp' + BigInt(n).toLocaleString('id-ID')
const status = { pending:'Diproses',unknown:'Perlu konfirmasi',failed:'Gagal',paid:'Berhasil' }
const kind = { earned:'Jasa selesai',release:'Dana tersedia',reserve:'Pengajuan',failed:'Dana kembali',paid:'Dana terkirim' }
let request, revision = 0

async function update(path, body, background = false) {
  if (busy.value) return
  // A dispatch refresh must not disable a button between pointer down and click.
  const current = ++revision
  if (!background) busy.value = true
  error.value = ''
  try {
    if (path) await wallet(path,body)
    const summary = await wallet('summary')
    if (current !== revision) return
    data.value = summary
    request = null
  } catch {
    if (current !== revision) return
    data.value = null
    error.value = 'Periksa saldo dan status terakhir sebelum mencoba lagi.'
  } finally {
    if (!background) {
      busy.value = false
      emit('refresh')
    }
  }
}
function withdraw() {
  request ??= { key:crypto.randomUUID(),amount:data.value.available }
  update('withdraw',request)
}
function settle(outcome) {
  update('simulate',{ id:active.value.id,outcome })
}
watch(() => props.revision,() => update(undefined,undefined,true),{ immediate:true })
</script>

<template>
  <section class="wallet" aria-label="Dompet simulasi" :aria-busy="busy">
    <h2>Dompet simulasi</h2>
    <p>Hanya untuk latihan lokal. Tidak ada uang yang dikirim.</p>
    <p v-if="error" role="alert">{{ error }}</p>
    <template v-if="data">
      <div class="balances" aria-live="polite">
        <span>Tersedia <strong>{{ money(data.available) }}</strong></span>
        <span>Tertahan <strong>{{ money(data.held) }}</strong></span>
      </div>
      <p v-if="data.disputed !== '0'">Ditahan selama komplain terbuka · {{ money(data.disputed) }}</p>
      <p v-if="!data.consistent" role="alert">Saldo dan rincian berbeda. Pencairan dihentikan.</p>
      <template v-else>
        <button v-if="data.unreleased !== '0'" :disabled="busy" @click="update('release',{})">
          Lepas dana {{ money(data.unreleased) }}
        </button>
        <template v-if="active">
          <strong>{{ status[active.status] }} · {{ money(active.amount) }}</strong>
          <p v-if="active.status === 'unknown'">Dana tetap tertahan sampai hasil transfer dipastikan.</p>
          <p>Simulasikan hasil transfer ke {{ active.destination }}</p>
          <button v-if="active.status === 'pending'" :disabled="busy" @click="settle('unknown')">Hasil belum pasti</button>
          <div class="actions">
            <button :disabled="busy" @click="settle('failed')">Transfer gagal</button>
            <button class="primary" :disabled="busy" @click="settle('paid')">Transfer berhasil</button>
          </div>
        </template>
        <button v-else-if="data.available !== '0'" class="primary" :disabled="busy" @click="withdraw">
          Cairkan {{ money(data.available) }} ke SIM-LOCAL
        </button>
      </template>
      <div v-for="t in data.transfers" :key="t.id" class="row">
        <b>{{ status[t.status] }} · {{ money(t.amount) }} ke {{ t.destination }}</b>
        <small>{{ t.reference }}</small>
      </div>
      <details>
        <summary>Mutasi terbaru ({{ data.history.length }})</summary>
        <div v-for="entry in data.history" :key="entry.id" class="row">
          <b>{{ kind[entry.kind] }}</b>
          <small>{{ new Date(entry.time).toLocaleString('id-ID',{ timeZone:'Asia/Jakarta' }) }} WIB · {{ entry.reference }}</small>
          <span>Tersedia {{ money(entry.available) }} · Tertahan {{ money(entry.held) }}</span>
        </div>
      </details>
    </template>
    <button :disabled="busy" @click="update()">Perbarui dompet</button>
  </section>
</template>

<style scoped>
.wallet, .row { display:grid; min-width:0; gap:10px; overflow-wrap:anywhere; }
.wallet { padding:16px; background:var(--field); border-radius:14px; }
h2 { font-size:1.15rem; }
.balances, .actions { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
.balances span { background:white; padding:12px; border-radius:10px; font-size:.85rem; }
strong { display:block; font-size:1.1rem; color:var(--role-strong); }
.row { border-top:1px solid var(--line); padding-top:10px; gap:4px; font-size:.9rem; }
details .row { margin-top:10px; }
button, summary { cursor:pointer; font-weight:600; color:var(--role-strong); padding:10px 0; }
button { min-height:44px; border:1px solid currentColor; border-radius:10px; background:white; padding:8px; }
.primary { color:white; background:var(--role-strong); }
button:disabled { opacity:.6; }
[role=alert] { color:#a32828; }
</style>
