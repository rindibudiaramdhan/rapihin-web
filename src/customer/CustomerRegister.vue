<script setup>
import { ref, nextTick } from 'vue'
import { BadgeCheck, CircleCheck, Crosshair, Eye, EyeOff, Gift, LockKeyhole, MapPin, MessageSquareText, ShieldCheck, UserRound } from '@lucide/vue'
import { useCustomerRegister } from './useCustomerRegister'
import { normalizePhone } from '../auth'
import CustomerRegisterResult from './CustomerRegisterResult.vue'
import './register.css'

const { state, locating, locationNotice, cancelLocation, detectLocation,
  busy, challenge, whatsapp, existingAccount, sendRegistration } = useCustomerRegister()
const code = ref('')
const otp = ref(null)
const local = import.meta.env.DEV
const loginPath = import.meta.env.MODE === 'auth' ? '/customer/login' : '/customer/akun/masuk'
const visible = ref(false)
const form = ref(null)

function onInput(id) {
  state.errors[id] = ''
  if (id === 'address') cancelLocation()
}

async function retry() {
  existingAccount.value = false
  visible.value = false
  challenge.value = code.value = state.result = state.message = ''
  await nextTick()
  form.value.querySelector('#name').focus()
  window.scrollTo(0, 0)
}

async function submit() {
  if (busy.value) return
  if (challenge.value && !/^\d{6}$/.test(code.value)) {
    state.message = 'Masukkan kode enam digit.'
    otp.value.focus()
    return
  }
  if (!await sendRegistration(code.value)) {
    await nextTick()
    form.value?.querySelector('[aria-invalid="true"]')?.focus()
    return
  }
  code.value = ''
  await nextTick()
  if (existingAccount.value) form.value?.querySelector('a')?.focus()
  else otp.value?.focus()
  window.scrollTo(0, 0)
}

const fields = [
  { id: 'name', label: 'Nama Lengkap', icon: UserRound, placeholder: 'Contoh: Budi Santoso' },
  { id: 'phone', label: 'Nomor WhatsApp Aktif', type: 'tel', placeholder: '812 3456 7890' },
  { id: 'address', label: 'Alamat Utama', icon: MapPin, placeholder: 'Jalan, nomor, patokan', hint: 'Nama jalan, nomor rumah, atau patokan' },
  { id: 'password', label: 'Kata Sandi', type: 'password', icon: LockKeyhole, placeholder: 'Minimal 6 karakter' },
]
const benefits = [
  [ShieldCheck, 'Jaminan Keamanan Data', 'Verifikasi nomor WhatsApp Anda dengan kode sekali pakai. Jangan bagikan kode tersebut kepada siapa pun.'],
  [CircleCheck, 'Standar Kualitas Tinggi', 'Pakaian wangi, bebas kusut, dan siap pakai dengan penanganan khusus tiap jenis kain.'],
]
</script>

<template>
  <main class="signup">
    <CustomerRegisterResult v-if="state.result" :state="state" @retry="retry" />
    <form v-else-if="existingAccount" ref="form" class="signup-otp" @submit.prevent>
      <h1>Nomor sudah terdaftar</h1>
      <p>Kode Anda benar. Nomor ini sudah terhubung ke akun Customer aktif. Data akun Anda tetap sama.</p>
      <RouterLink class="signup-login" :to="loginPath" replace>Masuk dengan OTP baru</RouterLink>
      <button type="button" @click="retry">Gunakan nomor lain</button>
    </form>
    <form v-else-if="challenge" class="signup-otp" @submit.prevent="submit">
      <h1>Verifikasi nomor WhatsApp</h1>
      <p>Masukkan kode enam digit untuk +62 {{ normalizePhone(state.data.phone) }}. Kode berlaku 5 menit.</p>
      <p v-if="whatsapp">Periksa WhatsApp Anda. Kode sedang dalam antrean pengiriman.</p>
      <p v-else-if="local" class="terminal">Jalankan di terminal proyek
        <code>npm run auth:otp -- {{ challenge }}</code>
      </p>
      <div class="signup-field">
        <label for="otp">Kode OTP</label>
        <div class="signup-control">
          <input id="otp" ref="otp" v-model="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" :disabled="busy" />
        </div>
      </div>
      <small v-if="state.message" role="alert">{{ state.message }}</small>
      <button type="submit" :disabled="busy">{{ busy ? 'Memverifikasi…' : 'Verifikasi' }}</button>
      <button type="button" :disabled="busy" @click="retry">Ubah data atau minta kode baru</button>
    </form>
    <div v-else class="signup-grid">
      <aside>
        <span class="signup-badge"><BadgeCheck :size="16" /> Gratis Biaya Pendaftaran</span>
        <h2>Pakaian Rapi Tanpa Repot</h2>
        <p>Daftar dalam 1 menit dan langsung jadwalkan perawatan pakaian dari rumah Anda.</p>
        <article v-for="[icon, title, copy] in benefits" :key="title">
          <span><component :is="icon" :size="20" /></span>
          <div><strong>{{ title }}</strong><p>{{ copy }}</p></div>
        </article>
      </aside>
      <form ref="form" novalidate @submit.prevent="submit">
        <h1>Buat Akun Anda</h1>
        <p>Lengkapi data singkat di bawah ini untuk mulai memesan.</p>
        <div v-for="field in fields" :key="field.id" class="signup-field">
          <label :for="field.id">{{ field.label }} <b aria-hidden="true">*</b></label>
          <div class="signup-control">
            <component v-if="field.icon" :is="field.icon" :size="22" aria-hidden="true" />
            <span v-else>+62</span>
            <input :id="field.id" v-model="state.data[field.id]" :placeholder="field.placeholder"
              :type="field.id === 'password' && visible ? 'text' : field.type || 'text'" :disabled="busy"
              :maxlength="{ name: 100, phone: 30, address: 300, password: 128 }[field.id]"
              :aria-invalid="!!state.errors[field.id]" @input="onInput(field.id)"
              :aria-describedby="state.errors[field.id] ? field.id + '-error' : field.hint ? field.id + '-hint' : undefined"
              required autocomplete="off" />
            <button v-if="field.id === 'address'" type="button" :disabled="busy || locating" @click="detectLocation">
              <Crosshair :size="16" /> {{ locating ? 'Mencari…' : 'Deteksi Lokasi' }}
            </button>
            <button v-if="field.id === 'password'" type="button" @click="visible = !visible"
              :aria-label="visible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'">
              <component :is="visible ? EyeOff : Eye" :size="22" />
            </button>
          </div>
          <small v-if="field.hint" :id="field.id + '-hint'">{{ field.hint }}</small>
          <small v-if="field.id === 'address' && locationNotice" role="status">{{ locationNotice }}</small>
          <small v-if="state.errors[field.id]" :id="field.id + '-error'" role="alert">{{ state.errors[field.id] }}</small>
          <small v-if="field.id === 'phone'"><MessageSquareText :size="14" /> Notifikasi status via WhatsApp.</small>
        </div>
        <div class="signup-consent">
          <input id="consent" :disabled="busy" v-model="state.data.consent" type="checkbox" required aria-labelledby="consent-copy"
            :aria-invalid="!!state.errors.consent" :aria-describedby="state.errors.consent ? 'consent-error' : undefined"
            @change="state.errors.consent = ''" />
          <span id="consent-copy"><label for="consent">Saya menyetujui </label>
            <RouterLink to="/customer/syarat-kebijakan?from=register&doc=terms">Syarat &amp; Ketentuan</RouterLink> serta
            <RouterLink to="/customer/syarat-kebijakan?from=register&doc=privacy">Kebijakan Privasi</RouterLink> layanan&nbsp;rapih.in.
          </span>
        </div>
        <small v-if="state.errors.consent" id="consent-error" role="alert">{{ state.errors.consent }}</small>
        <button type="submit" :disabled="busy">{{ busy ? 'Memproses…' : 'Daftar & Buat Akun' }}</button>
        <footer>
          <span><ShieldCheck :size="16" /> Data Aman &amp; Terenkripsi</span>
          <span><Gift :size="16" /> Gratis Biaya Pendaftaran</span>
        </footer>
      </form>
    </div>
  </main>
</template>
