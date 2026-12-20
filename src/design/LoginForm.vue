<script setup>
import { computed, nextTick, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowRight, Eye, EyeOff, KeyRound, MessageCircle } from '@lucide/vue'
import { demoAccount, normalizePhone, phoneAccount, registerDemo, startDemoSession } from '../auth'
import { roles } from '../roles'
import LoginMethod from './LoginMethod.vue'

const props = defineProps({ role: { type: String, required: true } })
const role = props.role
const account = roles[role]
const router = useRouter()
const query = useRoute().query
const registering = role === 'customer' && query.step === 'register'
const method = ref(account.publicLogin && !registering && query.method !== 'email' ? 'whatsapp' : 'email')
const step = ref(registering ? 'register' : 'login')
defineExpose({ step, method })
const phone = ref('')
const email = ref('')
const password = ref('')
const visible = ref(false)
const error = ref('')
const note = ref('')
const busy = ref(false)
const otp = ref('')
const code = ref('')
const remaining = ref(0)
const heading = ref(null)
let deadline, timer, purpose

const whatsapp = computed(() => step.value === 'login' && method.value === 'whatsapp')
const showPassword = computed(() => !whatsapp.value && ['login', 'register', 'reset'].includes(step.value))
const title = computed(() => ({
  login: 'Masuk ke akun ' + account.label, register: 'Daftar sebagai ' + account.label,
  recover: 'Lupa kata sandi?', verify: 'Verifikasi kode OTP', reset: 'Buat kata sandi baru',
})[step.value])
const action = computed(() => ({
  login: whatsapp.value ? 'Masuk dengan OTP WhatsApp' : 'Masuk sebagai ' + account.label,
  register: 'Daftar dan verifikasi', recover: 'Minta kode pemulihan',
  verify: 'Verifikasi kode', reset: 'Simpan kata sandi',
})[step.value])
const number = computed(() => normalizePhone(phone.value))

function go(to) {
  clearInterval(timer)
  otp.value = code.value = error.value = note.value = ''
  visible.value = false
  if (to !== 'verify') password.value = ''
  step.value = to
  nextTick(() => heading.value?.focus())
}

function changeMethod(value) {
  method.value = value
  error.value = note.value = password.value = ''
  visible.value = false
}

function fillDemoAccount() {
  changeMethod('email')
  email.value = account.email
  password.value = demoAccount(role).password
}

function issueCode() {
  if (step.value !== 'verify') purpose = whatsapp.value ? 'phone' : step.value
  go('verify')
  code.value = String(Math.floor(100000 + Math.random() * 900000))
  deadline = Date.now() + 120000
  remaining.value = 120
  timer = setInterval(() => {
    remaining.value = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
    if (!remaining.value) clearInterval(timer)
  }, 1000)
}

onUnmounted(() => clearInterval(timer))

async function enter(profile) {
  busy.value = true
  startDemoSession(role, profile.applicantId)
  await router.replace(profile.path)
}

function submit() {
  if (busy.value) return
  error.value = note.value = ''
  const profile = demoAccount(role, email.value)
  if (whatsapp.value) {
    if (!/^8\d{8,11}$/.test(number.value)) {
      error.value = 'Gunakan nomor Indonesia, misalnya 81234567890.'
      return
    }
    return issueCode()
  }
  switch (step.value) {
    case 'login':
      if (!profile || profile.password !== password.value) {
        error.value = 'Email atau kata sandi tidak sesuai untuk akun ' + account.label + '.'
        return
      }
      return enter(profile)
    case 'register':
      if (profile) {
        error.value = 'Email ini sudah terdaftar. Silakan masuk.'
        return
      }
      return issueCode()
    case 'recover':
      if (!profile) {
        error.value = 'Akun tidak ditemukan. Coba ' + account.email + '.'
        return
      }
      return issueCode()
    case 'verify':
      if (Date.now() >= deadline || otp.value !== code.value) {
        error.value = Date.now() >= deadline ? 'Kode kedaluwarsa. Minta kode baru.' : 'Kode salah. Periksa enam angka di layar.'
        return
      }
      clearInterval(timer)
      if (purpose === 'phone') return enter((role === 'mitra' && phoneAccount(phone.value)) || demoAccount(role))
      if (purpose === 'recover') return go('reset')
      if (!registerDemo(role, email.value, password.value)) {
        go('login')
        error.value = 'Pendaftaran gagal. Coba masuk dengan email ini.'
        return
      }
      return enter(demoAccount(role, email.value))
    case 'reset':
      profile.password = password.value
      go('login')
      note.value = 'Kata sandi demo diperbarui. Silakan masuk.'
  }
}
</script>

<template>
  <h1 id="login-title" ref="heading" tabindex="-1">{{ title }}</h1>
  <p class="description" v-if="step === 'login'">{{ account.description }}</p>
  <p class="description" v-else-if="step === 'verify'">Kode untuk {{ purpose === 'phone' ? '+62 ' + number : email }} hanya tampil di sini.</p>
  <p class="description" v-else-if="step === 'register'">{{ role === 'mitra' ? 'Profil fiktif akan masuk ke antrean verifikasi HR.' : 'Gunakan profil Customer dan pesanan contoh.' }} Akun berlaku sampai halaman dimuat ulang.</p>
  <p class="description" v-else-if="step === 'recover'">Masukkan email akun {{ account.label }} untuk melihat kode demo.</p>
  <p class="description" v-else>Perubahan hanya berlaku sampai halaman dimuat ulang.</p>

  <form class="login-form" @submit.prevent="submit" @input="error = note = ''">
    <LoginMethod v-if="step === 'login' && account.publicLogin" :model-value="method" @update:model-value="changeMethod" />
    <div v-if="whatsapp" class="field">
      <label for="phone">Nomor WhatsApp</label>
      <div class="phone-field">
        <span>+62</span>
        <input id="phone" v-model="phone" type="tel" inputmode="tel" autocomplete="off" required maxlength="22"
          placeholder="812 3456 7890" :aria-invalid="!!error" aria-describedby="phone-hint login-error" />
      </div>
      <small id="phone-hint">OTP demo hanya muncul di layar.</small>
    </div>
    <div v-else-if="step === 'verify'" class="field">
      <label for="otp">Kode OTP 6 digit</label>
      <input id="otp" v-model="otp" type="text" inputmode="numeric" required maxlength="6" pattern="[0-9]{6}"
        autocomplete="off" placeholder="000000" :aria-invalid="!!error" aria-describedby="code-hint login-error" />
      <p id="code-hint" class="code-hint">
        <template v-if="remaining">Kode demo <b>{{ code }}</b> · {{ remaining }} detik</template>
        <template v-else>Kode kedaluwarsa.</template>
      </p>
      <button class="text-action" type="button" :disabled="remaining > 90" @click="issueCode">
        Minta kode baru {{ remaining > 90 ? '(' + (remaining - 90) + ' dtk)' : '' }}
      </button>
    </div>
    <div v-else-if="step !== 'reset'" class="field">
      <label for="email">Email</label>
      <input id="email" v-model.trim="email" type="email" required autocomplete="off" maxlength="120"
        :placeholder="step === 'register' ? 'nama@contoh.test' : account.email" :aria-invalid="!!error" aria-describedby="login-error" />
    </div>
    <div v-if="showPassword" class="field">
      <div class="label-row">
        <label for="password">{{ step === 'reset' ? 'Kata sandi baru' : 'Kata sandi' }}</label>
        <button v-if="step === 'login'" class="text-action" type="button" @click="go('recover')">Lupa kata sandi?</button>
      </div>
      <div class="password-field">
        <input id="password" v-model="password" :type="visible ? 'text' : 'password'" required
          :minlength="step === 'login' ? 1 : 8" :placeholder="step === 'login' ? 'Masukkan kata sandi' : 'Minimal 8 karakter'"
          :autocomplete="step === 'login' ? 'current-password' : 'new-password'" :aria-invalid="!!error" aria-describedby="login-error" />
        <button class="visibility" type="button" :aria-label="visible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'" @click="visible = !visible">
          <component :is="visible ? EyeOff : Eye" :size="20" aria-hidden="true" />
        </button>
      </div>
    </div>
    <p id="login-error" v-show="error" class="error" role="alert">{{ error }}</p>
    <p v-if="note" role="status">{{ note }}</p>
    <button class="button primary" :disabled="busy || (step === 'verify' && !remaining)" type="submit">
      <MessageCircle v-if="whatsapp" :size="18" aria-hidden="true" />
      {{ busy ? 'Memproses…' : action }}
      <ArrowRight v-if="!whatsapp" :size="18" aria-hidden="true" />
    </button>
    <button v-if="step === 'login'" class="button secondary" type="button" @click="fillDemoAccount">
      <KeyRound :size="17" aria-hidden="true" /> Gunakan akun demo
    </button>
    <button v-else class="text-action" type="button" @click="go(step === 'verify' && purpose !== 'phone' ? purpose : 'login')">
      {{ step === 'verify' ? 'Ubah data' : 'Kembali ke halaman masuk' }}
    </button>
  </form>
  <div v-if="step === 'login' && account.publicLogin" class="join">
    Belum punya akun?
    <RouterLink v-if="role === 'mitra'" class="text-action" to="/mitra/register">Daftar Mitra</RouterLink>
    <button v-else type="button" class="text-action" @click="changeMethod('email'); go('register')">Daftar {{ account.label }}</button>
  </div>
  <p class="demo-hint">Prototipe · Gunakan data fiktif
    <button v-if="role === 'mitra' && step === 'login'" type="button" class="text-action"
      @click="changeMethod('email'); go('register')">Coba demo verifikasi HR</button>
  </p>
</template>
