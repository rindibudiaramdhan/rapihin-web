<script setup>
import { useRoute, useRouter } from 'vue-router'
import RegisterTerms from './RegisterTerms.vue'
import { computed, watch, nextTick, onMounted, onUnmounted, reactive, ref } from 'vue'
import { BadgeCheck, X } from '@lucide/vue'
import { demoAccount, normalizePhone, phoneAccount, registerDemo } from '../../auth'
import RegisterAccount from './RegisterAccount.vue'
import RegisterAdditional from './RegisterAdditional.vue'
import RegisterBenefits from './RegisterBenefits.vue'
import RegisterResult from './RegisterResult.vue'
import './register.css'

const route = useRoute()
const router = useRouter()
const reading = computed(() => route.query.dokumen === 'syarat')
let trigger
let savedY = 0

function openTerms(button) {
  trigger = button
  savedY = window.scrollY
  router.push({ query: { ...route.query, dokumen: 'syarat' } })
}

function returnToForm() {
  if (trigger?.isConnected) router.back()
  else router.replace({ query: { ...route.query, dokumen: undefined } })
}

watch(reading, async visible => {
  if (visible) return
  // Wait until v-show has made the form focusable again.
  await nextTick()
  const target = trigger?.isConnected ? trigger : progress.value
  target?.focus({ preventScroll: true })
  window.scrollTo(0, target === trigger ? savedY : 0)
})

const step = ref(1)
const progress = ref(null)
const account = reactive({ name: '', phone: '', email: '', password: '', identity: null, selfie: null })
const additional = reactive({ vehicle: '', area: '', address: '', capacity: '30–70 kg/hari', experience: '', accepted: false })

const busy = ref(false)
const failOnce = ref(false)
const summary = ref(null)
const failure = ref('')
let timer

function submit() {
  if (busy.value) return
  busy.value = true
  timer = setTimeout(() => {
    const simulated = failOnce.value
    const failed = simulated || !registerDemo('mitra', account.email, account.password, {
      name: account.name.trim(), phone: account.phone, area: additional.area,
      vehicle: additional.vehicle, experience: additional.experience, capacity: additional.capacity,
    })
    failure.value = ''
    if (failed && !simulated) {
      failure.value = demoAccount('mitra', account.email) || phoneAccount(account.phone)
        ? 'duplicate' : 'storage'
    }
    failOnce.value = false
    busy.value = false
    summary.value = {
      'Nama Mitra': account.name.trim(),
      'Nomor WhatsApp': '+62 ' + normalizePhone(account.phone),
      'Email Mitra': account.email.trim(),
      'Kapasitas per hari': additional.capacity,
      'Alamat Mitra': additional.address.trim(),
    }
    if (!failed) {
      account.password = ''
      account.identity = account.selfie = null
    }
    goTo(failed ? 'failed' : 'success')
  }, 650)
}
onUnmounted(() => clearTimeout(timer))

async function goTo(destination) {
  step.value = destination
  await nextTick()
  progress.value?.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}

const dialog = ref(null)
const info = ref('')
const messages = {
  help: ['Bantuan pendaftaran', 'Gunakan nomor WhatsApp aktif dan berkas contoh maksimal 5 MB. Dalam demo ini, layanan WhatsApp belum terhubung dan tidak ada pesan yang dikirim.'],
  privacy: ['Syarat & kebijakan demo', 'Gunakan data fiktif. Nama, area, kendaraan, pengalaman dan kapasitas tersimpan di browser untuk demo HR. Kontak dan kata sandi hanya berlaku di tab ini hingga dimuat ulang. Alamat lengkap dan dokumen tidak disimpan ke penyimpanan browser.'],
}
function show(key) {
  info.value = key
  dialog.value.showModal()
}
onMounted(() => window.scrollTo(0, 0))
</script>

<template>
  <RegisterTerms v-if="reading" @back="returnToForm" @help="show('help')" />
  <div class="registration">
    <RegisterResult v-if="step === 'success' || step === 'failed'" v-show="!reading" :key="step" :failed="step === 'failed'"
      :summary="summary" :busy="busy" :failure="failure" @edit="goTo(1)" @retry="submit" @help="show('help')" />
    <main v-else v-show="!reading">
      <header>
        <div class="reg-progress" role="group" aria-label="Progres pendaftaran Mitra">
          <span aria-hidden="true" :class="{ active: step === 1 }">1</span><i></i>
          <span aria-hidden="true" :class="{ active: step === 2 }">2</span>
          <div ref="progress" tabindex="-1" aria-current="step">
            <small>Langkah {{ step }} dari 2</small>
            <strong>{{ step === 1 ? 'Data Mitra' : 'Data Tambahan Mitra' }}</strong>
          </div>
        </div>
        <div class="reg-free"><BadgeCheck :size="18" /> Gratis Biaya Pendaftaran</div>
      </header>
      <div class="reg-layout">
        <div class="reg-form">
          <h1>Daftar Jadi Mitra Rapih.in</h1>
          <p>Bergabunglah dengan jaringan jasa setrika profesional dan dapatkan pesanan pelanggan setiap hari.</p>
          <RegisterAccount v-if="step === 1" :data="account" @complete="goTo(2)" />
          <RegisterAdditional v-else v-model:fail-once="failOnce" :busy="busy" :data="additional"
            @back="goTo(1)" @terms="openTerms" @complete="submit" />
          <div class="reg-login">Sudah terdaftar sebagai Mitra? <RouterLink to="/mitra/login">Masuk di sini</RouterLink></div>
        </div>
        <RegisterBenefits @help="show('help')" />
      </div>
    </main>
    <footer>
      <span>© 2026 Rapih.in. All rights reserved.</span>
      <button @click="show('privacy')">Kebijakan Data Demo</button>
      <button @click="show('help')">Hubungi Customer Support</button>
    </footer>
    <dialog ref="dialog" aria-labelledby="reg-info">
      <button aria-label="Tutup" @click="dialog.close()"><X /></button>
      <h2 id="reg-info">{{ messages[info]?.[0] }}</h2>
      <p>{{ messages[info]?.[1] }}</p>
    </dialog>
  </div>
</template>
