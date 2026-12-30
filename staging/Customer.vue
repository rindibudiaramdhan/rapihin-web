<script setup>
import { ref, onMounted } from 'vue'
import { ShieldCheck, LogOut, ArrowRight, Check } from '@lucide/vue'
import BrandMark from '../src/BrandMark.vue'

const busy = ref(true)
const saved = ref('')
const name = ref('')
const message = ref('')
const error = ref(false)
async function request(action) {
  busy.value = true
  message.value = ''
  error.value = false
  try {
    const response = await fetch('/customer/api/' + action, {
      method: action === 'me' ? 'GET' : 'POST',
      credentials: 'same-origin', cache: 'no-store', redirect: 'error',
      signal: AbortSignal.timeout(12000),
      headers: { 'Content-Type': 'application/json', 'X-Rapihin-Request': '1' },
      body: action === 'me' ? undefined : JSON.stringify(action === 'profile' ? { name: name.value.trim() } : {}),
    })
    if (response.status === 401 || response.status === 204) {
      saved.value = name.value = ''
      if (response.status === 204) message.value = 'Anda sudah keluar dari profil. Sesi Cloudflare Access dapat tetap aktif.'
      else if (action !== 'me') throw new Error('login')
      return
    }
    if (!response.ok) throw new Error(String(response.status))
    const data = await response.json()
    if (!data.name) throw new Error()
    saved.value = name.value = data.name
    if (action === 'profile') message.value = 'Nama panggilan tersimpan.'
  } catch (e) {
    error.value = true
    message.value = e.message === '429' ? 'Batas masuk tercapai. Coba lagi dalam 10 menit.'
      : e.message === '400' ? 'Periksa kembali nama panggilan Anda.'
      : 'Permintaan gagal. Muat ulang untuk memeriksa akses dan mencoba lagi.'
  } finally {
    busy.value = false
  }
}
onMounted(() => request('me'))
</script>

<template>
  <main>
    <header><BrandMark /><small>STAGING</small></header>
    <section>
      <template v-if="saved">
        <div class="identity"><span>{{ saved.slice(0,1).toUpperCase() }}</span><small>PELANGGAN UJI</small></div>
        <h1>Profil saya</h1>
        <p>Gunakan nama fiktif. Profil ini hanya untuk pengujian.</p>
        <form @submit.prevent="request('profile')">
          <label for="name">Nama panggilan</label>
          <input id="name" v-model="name" required maxlength="60" autocomplete="off" :disabled="busy">
          <button :disabled="busy || !name.trim() || saved === name.trim()"><Check :size="18" /> Simpan perubahan</button>
        </form>
        <button class="leave" :disabled="busy" @click="request('logout')"><LogOut :size="17" /> Keluar dari profil</button>
      </template>
      <template v-else>
        <ShieldCheck class="shield" :size="32" />
        <h1>Profil pelanggan uji</h1>
        <p>Gunakan akses email yang disetujui. Saat pertama masuk, kami membuat profil uji dengan nama fiktif.</p>
        <button :disabled="busy" @click="request('session')">
          {{ busy ? 'Memeriksa…' : 'Masuk sebagai pelanggan' }} <ArrowRight :size="18" />
        </button>
      </template>
      <div role="status" class="feedback" :class="{ error }">{{ message }}</div>
      <a href="/status">Kembali ke status layanan</a>
    </section>
  </main>
</template>

<style scoped>
.shield, .identity { margin-bottom: 20px }
.identity { display: flex; gap: 12px; align-items: center }
.identity span { background: #daf5ec; color: #076e67; border-radius: 50%; padding: 12px; width: 26px; text-align: center; font-size: 20px; font-weight: 800 }
label { font-size: 14px; font-weight: 700 }
input { box-sizing: border-box; font: inherit; color: inherit; border: 1px solid #a0b1b9; border-radius: 12px; margin-top: 8px; width: 100%; padding: 12px }
input:focus { outline: 2px solid #08736d }
.leave { color: #284760; background: #f1f6f8 }
.feedback:not(:empty) { margin-top: 16px; font-size: 14px; line-height: 1.6; text-align: center }
.feedback:not(.error) { color: #076e67 }
</style>
