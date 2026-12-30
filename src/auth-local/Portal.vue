<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowRight, CheckCircle2, Copy, LogOut, ShieldCheck } from '@lucide/vue'
import LoginPage from '../LoginPage.vue'
import Profile from './Profile.vue'
import CustomerDashboard from './CustomerDashboard.vue'
import Complaints from './Complaints.vue'
import RatingModeration from './RatingModeration.vue'
import RegularTariffs from './RegularTariffs.vue'
import { roles } from '../roles'
import { issue, loginAdmin, logout, session, verify } from '../api/auth'

// App.vue keys routed components by path, so each portal starts with fresh state.
const route = useRoute()
const router = useRouter()
const role = route.meta.role
const accountPath = route.meta.backend ? '/customer/beranda' : '/' + role
const loginPath = route.meta.backend ? '/customer/akun/masuk' : '/' + role + '/login'
const label = roles[role].label
const registering = Boolean(route.meta.register)
const home = !registering && !route.meta.login
const user = ref(null)
const identifier = ref('')
const usePassword = ref(false)
const username = ref('')
const password = ref('')
const displayName = ref('')
const challenge = ref('')
const whatsapp = ref(false)
const code = ref('')
const otpField = ref(null)
const busy = ref(false)
const error = ref('')
const phase = ref('loading')
const copyStatus = ref('')
const command = computed(() => 'npm run auth:otp -- ' + challenge.value)
let disposed = false
let timer

async function refresh() {
  if (busy.value || disposed) return
  busy.value = true
  error.value = ''
  try {
    const current = await session()
    if (disposed) return
    if (!current) {
      if (home) return await router.replace(loginPath)
      phase.value = 'form'
      return
    }
    const selected = current.roles.includes(role) ? role : current.roles.find(r => Object.hasOwn(roles, r))
    if (!selected) throw new Error('Unknown role')
    if (!home || selected !== role) return await router.replace(selected === role ? accountPath : '/' + selected)
    user.value = current
    phase.value = 'account'
  } catch {
    user.value = null
    phase.value = 'offline'
  } finally {
    busy.value = false
  }
}

function onVisible() {
  if (!document.hidden) refresh()
}
onMounted(() => {
  refresh()
  document.addEventListener('visibilitychange', onVisible)
  if (home) timer = setInterval(onVisible, 60000)
})
onUnmounted(() => {
  disposed = true
  clearInterval(timer)
  document.removeEventListener('visibilitychange', onVisible)
})

function reset() {
  challenge.value = code.value = error.value = copyStatus.value = ''
}

async function submit() {
  if (busy.value) return
  busy.value = true
  error.value = ''
  try {
    if (usePassword.value) {
      await loginAdmin(username.value, password.value)
      if (!disposed) await router.replace(accountPath)
    } else if (!challenge.value) {
      const result = await issue(registering, identifier.value, role)
      whatsapp.value = result.delivery === 'whatsapp'
      challenge.value = result.challengeId
    } else {
      await verify(identifier.value, challenge.value, code.value, displayName.value)
      if (!disposed) await router.replace(accountPath)
    }
  } catch (e) {
    code.value = ''
    error.value = ({
      400: usePassword.value ? 'Periksa format username dan kata sandi.' : 'Periksa format email atau nomor HP Indonesia.',
      401: usePassword.value ? 'Username atau kata sandi salah.' : 'Verifikasi gagal. Periksa kode, akun, dan peran Anda atau minta kode baru.',
      403: 'Akses ditolak. Pastikan Anda membuka portal lokal di port 5173.',
      429: 'Batas permintaan tercapai. Coba lagi dalam 10 menit.',
      503: 'Layanan belum tersedia. Tunggu sebentar sebelum mencoba lagi.',
    })[e.status] || 'Layanan tidak dapat dihubungi. Periksa koneksi dan coba lagi.'
  } finally {
    password.value = ''
    busy.value = false
    await nextTick()
    otpField.value?.focus()
  }
}

async function signOut() {
  busy.value = true
  try {
    await logout()
    if (!disposed) await router.replace(loginPath)
  } catch {
    error.value = 'Sesi belum berhasil ditutup. Coba keluar lagi.'
  } finally {
    busy.value = false
  }
}

async function copy() {
  try {
    await navigator.clipboard.writeText(command.value)
    copyStatus.value = 'Perintah disalin'
  } catch {
    copyStatus.value = 'Salin teks perintah secara manual.'
  }
}
</script>

<template>
  <CustomerDashboard v-if="phase === 'account' && role === 'customer'" :key="user.id"
    :name="user.displayName" :busy="busy" :error="error" @logout="signOut" />
  <LoginPage v-else :role="role">
    <div class="local-auth">
      <span class="mitra-badge"><ShieldCheck :size="16" /> {{ label }} · Lokal</span>
      <h1 v-if="phase === 'loading'" id="login-title">Memeriksa sesi…</h1>
      <template v-else-if="phase === 'offline'">
        <h1 id="login-title">Sesi belum dapat diperiksa</h1>
        <p class="description" role="alert">Pastikan API dan database lokal berjalan.</p>
        <button class="button primary" :disabled="busy" @click="refresh">Coba lagi</button>
      </template>
      <template v-else-if="phase === 'account'">
        <h1 id="login-title">Halo, {{ user.displayName }}!</h1>
        <p class="signed"><CheckCircle2 :size="18" /> Anda masuk sebagai {{ label }}.</p>
        <Profile v-if="role !== 'admin'" :key="user.id" :role="role" />
        <template v-else>
          <RegularTariffs :key="'tariffs-'+user.id" />
          <Complaints :key="user.id" />
          <RatingModeration :key="'ratings-'+user.id" />
        </template>
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <button class="button primary" :disabled="busy" @click="signOut"><LogOut :size="18" /> Keluar</button>
      </template>
      <template v-else>
        <h1 id="login-title">{{ challenge ? 'Verifikasi kode OTP' : (registering ? 'Daftar sebagai ' : 'Masuk sebagai ') + label }}</h1>
        <div v-if="role === 'admin' && !challenge" class="admin-method" role="group" aria-label="Metode masuk">
          <button type="button" :disabled="busy" :aria-pressed="!usePassword" @click="usePassword = false; password = ''; reset()">Kode OTP</button>
          <button type="button" :disabled="busy" :aria-pressed="usePassword" @click="usePassword = true; reset()">Kata sandi</button>
        </div>
        <p v-if="!usePassword" class="description">{{ challenge ? 'Masukkan kode 6 digit untuk ' + identifier + '. Kode berlaku 5 menit.' : 'Gunakan email atau nomor HP Anda.' }}</p>
        <form class="login-form" @submit.prevent="submit">
          <template v-if="usePassword">
            <div class="field">
              <label for="username">Username</label>
              <input id="username" v-model.trim="username" autocomplete="username" autocapitalize="none" required maxlength="64" :disabled="busy" />
            </div>
            <div class="field">
              <label for="password">Kata sandi</label>
              <input id="password" v-model="password" type="password" autocomplete="current-password" required maxlength="128" :disabled="busy" />
            </div>
          </template>
          <template v-else-if="!challenge">
            <div v-if="registering" class="field">
              <label for="display-name">Nama lengkap</label>
              <input id="display-name" v-model.trim="displayName" autocomplete="name" maxlength="100" placeholder="Nama Anda" :disabled="busy" pattern=".*\S.*" required />
            </div>
            <div class="field">
              <label for="identifier">Email atau nomor HP</label>
              <input id="identifier" v-model.trim="identifier" autocomplete="username" maxlength="254" placeholder="nama@contoh.id atau 0812…" autocapitalize="none" :disabled="busy" required />
            </div>
          </template>
          <template v-else>
            <p v-if="whatsapp">Periksa WhatsApp Anda. Kode sedang dalam antrean pengiriman.</p>
            <div v-else class="terminal">
              <strong>Jalankan di terminal proyek</strong>
              <code>{{ command }}</code>
              <button class="text-action" type="button" @click="copy"><Copy :size="15" /> {{ copyStatus || 'Salin perintah' }}</button>
            </div>
            <div class="field">
              <label for="otp">Kode OTP</label>
              <input id="otp" ref="otpField" v-model="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required :disabled="busy" />
            </div>
          </template>
          <p v-if="error" class="error" role="alert">{{ error }}</p>
          <button class="button primary" :disabled="busy">
            {{ busy ? 'Memproses…' : usePassword ? 'Masuk' : challenge ? 'Verifikasi' : 'Minta kode OTP' }} <ArrowRight :size="18" />
          </button>
          <button v-if="challenge" type="button" class="text-action" :disabled="busy" @click="reset">Ubah data atau minta kode baru</button>
        </form>
        <div v-if="roles[role].publicLogin && !challenge && !busy" class="join">
          {{ registering ? 'Sudah punya akun?' : 'Belum punya akun?' }}
          <RouterLink class="text-action" :to="'/' + role + (registering ? '/login' : '/register')">{{ registering ? 'Masuk' : 'Daftar' }}</RouterLink>
          <RouterLink v-if="role === 'customer' && !registering && !route.meta.backend" class="text-action" to="/customer/register/email">Daftar via email</RouterLink>
        </div>
        <nav v-if="!challenge && !busy" aria-label="Portal lain">
          <RouterLink v-for="other in Object.keys(roles).filter(r => r !== role)" :key="other" :to="'/' + other + '/login'">{{ roles[other].label }}</RouterLink>
        </nav>
      </template>
    </div>
  </LoginPage>
</template>

<style scoped>
.local-auth { overflow-wrap: anywhere; }
.admin-method { display: flex; gap: 4px; margin: 20px 0 12px; padding: 4px; background: var(--field); border-radius: 12px; }
.admin-method button { flex: 1; min-height: 44px; border: none; border-radius: 9px; background: transparent; color: var(--muted); font-weight: 600; }
.admin-method [aria-pressed=true] { background: white; color: var(--role-strong); box-shadow: 0 1px 5px #001d311a; }
.local-auth > .button { width: 100%; margin-top: 24px; }
.portal .login-content .local-auth .button.primary { background: var(--role-strong); color: white; }
.local-auth .button.primary:hover { background: var(--role-mid); }
.local-auth .button:disabled { opacity: .65; }
.terminal { padding: 14px 16px 2px; border-radius: 12px; background: var(--field); font-size: var(--label); }
.terminal code { display: block; margin-top: 8px; user-select: all; }
.terminal button, .signed, nav, nav a { display: flex; align-items: center; gap: 8px; }
.signed { color: var(--role-strong); margin-top: 16px; font-weight: 600; }
.signed + p { margin-bottom: 12px; }
nav { justify-content: center; gap: 24px; margin-top: 20px; border-top: 1px solid var(--line); padding-top: 8px; }
nav a { color: var(--muted); min-height: 44px; font-size: var(--label); font-weight: 600; }
</style>
