<script setup>
import { onMounted, ref } from 'vue'
import { Activity, Database, RefreshCw } from '@lucide/vue'
import BrandMark from '../src/BrandMark.vue'

const state = ref('checking')
const database = ref('checking')
async function probe(path, expected) {
  try {
    const response = await fetch(path, {
      cache: 'no-store', credentials: 'same-origin', redirect: 'error', signal: AbortSignal.timeout(10000),
    })
    return response.ok && (await response.json()).status === expected ? 'ok' : 'error'
  } catch {
    return 'error'
  }
}
async function check() {
  state.value = database.value = 'checking'
  const [health, ready] = await Promise.all([probe('/api/health', 'ok'), probe('/api/ready', 'ready')])
  state.value = health
  database.value = ready
}
onMounted(check)
</script>

<template>
  <main>
    <header><BrandMark /><small>STAGING</small></header>
    <section>
      <h1>Status layanan</h1>
      <p>Periksa koneksi sebelum menguji profil pelanggan. Transaksi belum tersedia.</p>
      <div class="row">
        <Activity aria-hidden="true" /> API
        <strong aria-live="polite" :class="state">
          {{ state === 'checking' ? 'Memeriksa…' : state === 'ok' ? 'Terhubung' : 'Tidak terhubung' }}
        </strong>
      </div>
      <div class="row">
        <Database aria-hidden="true" /> Database
        <strong aria-live="polite" :class="database">
          {{ database === 'checking' ? 'Memeriksa…' : database === 'ok' ? 'Siap' : 'Belum siap' }}
        </strong>
      </div>
      <button :disabled="state === 'checking'" @click="check">
        <RefreshCw :size="17" aria-hidden="true" /> Periksa ulang
      </button>
      <a href="/customer/">Buka profil pelanggan uji →</a>
    </section>
  </main>
</template>

<style>
body { margin: 0; background: #eff8f6; font-family: 'Plus Jakarta Sans Variable', sans-serif; color: #142f48 }
main { max-width: 490px; margin: clamp(32px, 15vh, 170px) auto; padding: 0 18px }
header, .brand, .row, button { display: flex; align-items: center; gap: 10px }
header { justify-content: space-between; margin-bottom: 24px }
.brand { font-size: 26px; font-weight: 800; letter-spacing: -1px }
.brand-period, small, svg { color: #08736d }
small { letter-spacing: 2px; font-size: 11px; font-weight: 800 }
section { background: white; padding: clamp(20px, 5vw, 34px); border-radius: 24px; box-shadow: 0 12px 44px #12324b0e }
h1 { margin: 0; font-size: 25px }
p { color: #536678; line-height: 1.65; margin: 10px 0 26px }
.row { padding: 18px 0; border-top: 1px solid #e4ebec; font-weight: 650; font-size: 14px }
strong { margin-left: auto; font-size: 13px; color: #536678; text-align: right }
.ok { color: #08736d }
.error { color: #aa3416 }
section a { display: block; text-align: center; font-size: 14px; font-weight: 700; margin-top: 20px; color: #076e67 }
button { margin-top: 14px; justify-content: center; background: #076e67; color: white; border: none; padding: 14px; font: inherit; font-weight: 700; width: 100%; border-radius: 14px; cursor: pointer }
button svg { color: inherit }
button:hover { background: #055852 }
button:disabled { opacity: .7 }
</style>
