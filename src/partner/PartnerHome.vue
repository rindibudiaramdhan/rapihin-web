<script setup>
import {
  CalendarDays, Check, CircleHelp, ClipboardList, Clock3, GraduationCap, Inbox,
  LogOut, MapPin, PackageCheck, Scale, Wallet, X,
} from '@lucide/vue'
import { computed, nextTick, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useApplicants } from '../applicants'
import { activeApplicant, signOut } from '../auth'
import BrandMark from '../BrandMark.vue'
import OrderProgress from '../customer/OrderProgress.vue'
import { formatDate, isoDay, money, orderStates, quote, serviceArea, serviceName, services } from '../orders'
import { roles } from '../roles'
import { useOrders } from '../useOrders'
import { earnings, onboarding, tasks, trainingTopics } from './workflow'
import './partner.css'

const route = useRoute()
const router = useRouter()
const { orders, warning, transition } = useOrders()
const { applicants, warning: applicantWarning, change: changeApplicant } = useApplicants()
const partner = roles.mitra
const availabilityKey = 'rapih.in.mitra.available'
const available = ref(loadAvailability())
const message = ref('')
const dialog = ref(null)
const selectedId = ref('')
const selected = computed(() => orders.value.find((order) => order.id === selectedId.value))
const initialStatus = ref('')
const dialogMode = ref('')
const actualWeight = ref(0)
const handover = ref('')
const experience = ref('')
const checkedTopics = ref([])
const selectedApplicant = computed(() => applicants.value.find((item) => item.id === (activeApplicant.value || route.query.calon)))
const applicantState = computed(() => {
  if (selectedApplicant.value) {
    const status = selectedApplicant.value.status
    return status === 'aktif' && !route.query.calon ? '' : status
  }
  if (activeApplicant.value) return 'missing'
  return typeof route.query.demo === 'string' && Object.hasOwn(onboarding, route.query.demo) ? route.query.demo : ''
})
const applicant = computed(() => ({
  ...onboarding,
  missing: { label: 'Profil tidak ditemukan', detail: 'Data demo tidak tersedia di browser ini. Keluar dan daftar kembali.' },
  aktif: { label: 'Training selesai', detail: 'Akun calon mitra ini sudah aktif dalam demo HR.' },
  ditolak: { label: 'Pendaftaran ditolak', detail: 'Baca catatan HR mengenai hasil verifikasi.' },
})[applicantState.value])
const offers = computed(() => available.value ? orders.value.filter((order) => order.status === 'requested' && !order.declined) : [])
const activeOrders = computed(() => orders.value.filter((order) => Object.hasOwn(tasks, order.status)))
const completed = computed(() => orders.value.filter((order) => order.status === 'delivered').sort((a, b) => deliveryDay(b).localeCompare(deliveryDay(a))))
const balance = computed(() => completed.value.reduce((total, order) => total + earnings(order.total), 0))
const monthIncome = computed(() => {
  const month = isoDay().slice(0, 7)
  return completed.value.filter((order) => deliveryDay(order).startsWith(month)).reduce((total, order) => total + earnings(order.total), 0)
})
const weightQuote = computed(() => selected.value
  ? quote(services.find((service) => service.id === selected.value.serviceId).rate, actualWeight.value)
  : 0)

function deliveryDay(order) {
  return order.deliveredDay ?? order.day
}

function loadAvailability() {
  try {
    return localStorage.getItem(availabilityKey) !== 'false'
  } catch {
    return true
  }
}

function toggleAvailability() {
  available.value = !available.value
  try {
    localStorage.setItem(availabilityKey, String(available.value))
  } catch {
    // Availability still applies in this tab.
  }
}

function respond(order, accept) {
  if (!available.value) return
  const changed = transition(order.id, 'requested', accept ? { status: 'accepted' } : { declined: true }, 'Mitra')
  message.value = changed
    ? order.id + (accept ? ' diterima. Alamat dan jadwal tersedia di tugas berjalan.' : ' ditolak.')
    : 'Tawaran sudah berubah.'
}

function advance(order, status, fields = {}, expected = order.status) {
  const changed = transition(order.id, expected, { ...fields, status }, 'Mitra')
  message.value = changed ? order.id + ' · ' + orderStates[status].label : 'Status tugas sudah berubah. Cek kembali detailnya.'
}

async function openOrder(order, mode = 'detail') {
  selectedId.value = order.id
  initialStatus.value = order.status
  dialogMode.value = mode
  actualWeight.value = order.actual ?? order.weight
  handover.value = ''
  await nextTick()
  dialog.value.showModal()
}

function runTask(order) {
  const task = tasks[order.status]
  if (task.form) {
    openOrder(order, task.form)
    return
  }
  advance(order, task.next)
}

function saveWeight() {
  const weight = Number(actualWeight.value)
  if (!Number.isFinite(weight) || weight < 0.5 || weight > 30) return
  advance(selected.value, 'review', { actual: weight, total: weightQuote.value }, initialStatus.value)
  dialog.value.close()
}

function saveHandover() {
  if (!handover.value.trim()) return
  advance(selected.value, 'delivered', { handover: handover.value.trim(), deliveredDay: isoDay() }, initialStatus.value)
  dialog.value.close()
}

async function submitRevision() {
  if (!experience.value.trim()) return
  if (selectedApplicant.value) {
    const saved = changeApplicant(selectedApplicant.value.id, 'revisi', 'verifikasi',
      { experience: experience.value.trim(), note: '' }, 'Mitra')
    message.value = saved ? 'Revisi dikirim kembali ke HR.' : 'Status pengajuan sudah berubah.'
    return
  }
  experience.value = ''
  await router.replace({ query: { demo: 'verifikasi' } })
  message.value = 'Revisi profil dikirim untuk verifikasi dalam demo.'
}

async function finishTraining() {
  if (checkedTopics.value.length !== trainingTopics.length) return
  if (selectedApplicant.value) {
    const saved = changeApplicant(selectedApplicant.value.id, 'training', 'aktif', { note: '' }, 'Mitra')
    message.value = saved ? 'Training selesai. HR bisa melihat status aktif.' : 'Status pengajuan sudah berubah.'
    return
  }
  await router.replace('/mitra')
  message.value = 'Training selesai. Dashboard Mitra aktif siap digunakan.'
}

async function logout() {
  signOut()
  await router.replace('/mitra/login')
}
</script>

<template>
  <div class="partner-home">
    <header class="partner-header">
      <div class="partner-header-inner">
        <BrandMark />
        <span class="partner-area"><MapPin :size="16" aria-hidden="true" /> {{ serviceArea }}</span>
        <button class="button secondary partner-logout" type="button" @click="logout"><LogOut :size="17" aria-hidden="true" /> Keluar</button>
      </div>
    </header>

    <main class="partner-content">
      <div class="partner-intro" :class="{ 'applicant-intro': applicant }">
        <div>
          <h1>{{ applicant ? 'Onboarding Mitra' : 'Halo, ' + (selectedApplicant?.name || partner.name) }}</h1>
          <p>{{ applicant ? 'Pantau status dan selesaikan langkah berikutnya.' : 'Kelola penjemputan, pengerjaan, dan serah terima pakaian.' }}</p>
        </div>
        <div v-if="!applicant" class="availability">
          <span class="availability-copy"><strong>{{ available ? 'Tersedia' : 'Tidak tersedia' }}</strong><small>{{ available ? 'Tawaran tugas ditampilkan' : 'Tawaran tugas dijeda' }}</small></span>
          <button class="availability-switch" type="button" role="switch" :aria-checked="available" aria-label="Tersedia menerima tugas" @click="toggleAvailability"><span></span></button>
        </div>
      </div>

      <p v-if="message" class="partner-notice" role="status"><Check :size="17" aria-hidden="true" /> {{ message }}</p>
      <p v-if="warning" class="partner-notice warning" role="status">{{ warning }}</p>
      <p v-if="applicantWarning && applicant" class="partner-notice warning" role="status">{{ applicantWarning }}</p>

      <section v-if="applicant" class="partner-panel applicant-panel" aria-labelledby="applicant-title">
        <span class="partner-icon"><GraduationCap :size="22" aria-hidden="true" /></span>
        <h2 id="applicant-title">{{ applicant.label }}</h2>
        <p v-if="selectedApplicant" class="partner-muted">{{ selectedApplicant.name }} · {{ selectedApplicant.area }}</p>
        <p class="partner-muted">{{ applicant.detail }}</p>
        <p v-if="selectedApplicant?.note" class="partner-muted"><strong>Catatan HR:</strong> {{ selectedApplicant.note }}</p>
        <button v-if="applicantState === 'aktif'" class="button primary" type="button" @click="router.replace('/mitra')">
          Buka dashboard demo Mitra
        </button>
        <form v-if="applicantState === 'revisi'" class="partner-form" @submit.prevent="submitRevision">
          <label>Pengalaman menyetrika<textarea v-model.trim="experience" required rows="3" maxlength="240" placeholder="Ceritakan pengalamanmu"></textarea></label>
          <button class="button primary">Kirim revisi</button>
        </form>
        <form v-if="applicantState === 'training'" class="partner-form" @submit.prevent="finishTraining">
          <label v-for="topic in trainingTopics" :key="topic" class="training-item"><input v-model="checkedTopics" type="checkbox" :value="topic" /> {{ topic }}</label>
          <button class="button primary" :disabled="checkedTopics.length !== trainingTopics.length">Selesaikan training</button>
        </form>
      </section>

      <div v-else class="partner-grid">
        <div class="partner-work">
          <section aria-labelledby="offers-title">
            <div class="partner-section-heading"><h2 id="offers-title">Tawaran tugas</h2><span v-if="offers.length" class="partner-count">{{ offers.length }}</span></div>
            <div v-if="!offers.length" class="partner-panel partner-empty">
              <span class="partner-icon"><Inbox :size="22" aria-hidden="true" /></span>
              <p>{{ available ? 'Belum ada tawaran baru.' : 'Aktifkan ketersediaan untuk melihat tawaran.' }}</p>
            </div>
            <article v-for="order in offers" :key="order.id" class="partner-panel offer-card" :aria-label="'Tawaran ' + order.id">
              <div class="partner-task-top">
                <span class="partner-icon"><Inbox :size="22" aria-hidden="true" /></span>
                <div class="partner-order-title"><h3>{{ serviceName(order) }}</h3><span>{{ order.id }}</span></div>
                <div class="offer-earning"><small>Estimasi pendapatan</small><strong>{{ money(earnings(order.estimate)) }}</strong></div>
              </div>
              <dl class="offer-facts">
                <div><dt><MapPin :size="16" aria-hidden="true" /> Area jemput</dt><dd>{{ order.area ?? serviceArea }}</dd></div>
                <div><dt><CalendarDays :size="16" aria-hidden="true" /> Jadwal</dt><dd>{{ formatDate(order.day) }} · {{ order.slot }} WIB</dd></div>
                <div><dt><Scale :size="16" aria-hidden="true" /> Estimasi berat</dt><dd>{{ order.weight }} kg</dd></div>
              </dl>
              <div class="partner-actions"><button class="button primary" type="button" @click="respond(order, true)">Terima tugas</button><button class="button secondary" type="button" @click="respond(order, false)">Tolak</button></div>
            </article>
          </section>

          <section aria-labelledby="working-title">
            <div class="partner-section-heading"><h2 id="working-title">Tugas berjalan</h2><span v-if="activeOrders.length" class="partner-count">{{ activeOrders.length }}</span></div>
            <div v-if="!activeOrders.length" class="partner-panel partner-empty">
              <span class="partner-icon"><ClipboardList :size="22" aria-hidden="true" /></span><p>Belum ada tugas berjalan.</p>
            </div>
            <article v-for="order in activeOrders" :key="order.id" class="partner-panel working-card" :aria-label="'Tugas ' + order.id">
              <div class="partner-task-top">
                <span class="partner-icon"><ClipboardList :size="22" aria-hidden="true" /></span>
                <div class="partner-order-title"><h3>{{ serviceName(order) }}</h3><span>{{ order.id }}</span></div>
                <span class="partner-status" :class="{ waiting: !tasks[order.status].action }">{{ tasks[order.status].label }}</span>
              </div>
              <ul class="task-facts">
                <li><CalendarDays :size="16" aria-hidden="true" /> {{ formatDate(order.day) }} · {{ order.slot }} WIB</li>
                <li><MapPin :size="16" aria-hidden="true" /> {{ order.address }}</li>
                <li v-if="order.actual !== null"><Scale :size="16" aria-hidden="true" /> {{ order.actual }} kg · Harga final {{ money(order.total) }}</li>
              </ul>
              <OrderProgress :current="orderStates[order.status].progress" />
              <div class="task-next">
                <p>{{ tasks[order.status].detail }}</p>
                <div class="partner-actions">
                  <button v-if="tasks[order.status].action" class="button primary" type="button" @click="runTask(order)">{{ tasks[order.status].action }}</button>
                  <button class="button secondary" type="button" @click="openOrder(order)">Lihat detail</button>
                </div>
              </div>
            </article>
          </section>
        </div>

        <aside class="partner-summary" aria-label="Pendapatan dan riwayat">
          <section class="partner-panel earnings-card" aria-labelledby="earnings-title">
            <div class="partner-section-heading"><span class="partner-icon"><Wallet :size="22" aria-hidden="true" /></span><h2 id="earnings-title">Pendapatan</h2></div>
            <dl>
              <div><dt>Saldo bisa dicairkan</dt><dd>{{ money(balance) }}</dd></div>
              <div><dt>Pendapatan bulan ini</dt><dd>{{ money(monthIncome) }}</dd></div>
            </dl>
            <p class="partner-muted">Nilai simulasi. Saldo bertambah setelah serah terima.</p>
            <a class="earnings-link" href="#riwayat-mitra">Lihat riwayat tugas</a>
          </section>
          <section id="riwayat-mitra" class="partner-panel completed-card" aria-labelledby="completed-title">
            <div class="partner-section-heading"><span class="partner-icon"><PackageCheck :size="22" aria-hidden="true" /></span><h2 id="completed-title">Riwayat tugas</h2></div>
            <p v-if="!completed.length" class="partner-muted">Tugas yang selesai akan muncul di sini.</p>
            <ul v-else class="partner-history">
              <li v-for="order in completed" :key="order.id">
                <button type="button" @click="openOrder(order)" :aria-label="'Lihat riwayat ' + order.id">
                  <span><strong>{{ order.id }}</strong><small>{{ formatDate(deliveryDay(order)) }}</small></span>
                  <strong>{{ money(earnings(order.total)) }}</strong>
                </button>
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </main>

    <dialog ref="dialog" class="partner-dialog" aria-labelledby="partner-dialog-title">
      <header class="partner-dialog-header">
        <h2 id="partner-dialog-title">{{ { weight: 'Catat berat aktual', handover: 'Catat serah terima', detail: 'Detail tugas' }[dialogMode] }}</h2>
        <button class="partner-close" type="button" aria-label="Tutup dialog" @click="dialog.close()"><X :size="20" aria-hidden="true" /></button>
      </header>
      <div v-if="selected" class="partner-dialog-body">
        <div class="partner-order-title"><h3>{{ serviceName(selected) }}</h3><span>{{ selected.id }}</span></div>
        <form v-if="dialogMode === 'weight'" class="partner-form" @submit.prevent="saveWeight">
          <label>Berat aktual (kg)<input v-model.number="actualWeight" type="number" min="0.5" max="30" step="0.1" required /></label>
          <p class="partner-form-note">Harga final <strong>{{ money(weightQuote) }}</strong>. Customer akan diminta meninjau harga.</p>
          <button class="button primary">Simpan berat</button>
        </form>
        <form v-else-if="dialogMode === 'handover'" class="partner-form" @submit.prevent="saveHandover">
          <label>Catatan penerima<textarea v-model.trim="handover" rows="2" maxlength="180" required placeholder="Contoh: Diterima langsung oleh customer"></textarea></label>
          <button class="button primary">Selesaikan tugas</button>
        </form>
        <dl v-else class="task-details">
          <div><dt><MapPin :size="16" aria-hidden="true" /> Alamat</dt><dd>{{ selected.address }}</dd></div>
          <div><dt><Clock3 :size="16" aria-hidden="true" /> Penjemputan</dt><dd>{{ formatDate(selected.day) }} · {{ selected.slot }} WIB</dd></div>
          <div><dt>Parfum</dt><dd>{{ selected.perfume }}</dd></div>
          <div><dt>Estimasi berat</dt><dd>{{ selected.weight }} kg</dd></div>
          <div v-if="selected.actual !== null"><dt>Berat aktual</dt><dd>{{ selected.actual }} kg</dd></div>
          <div v-if="selected.status === 'delivered'"><dt>Tanggal serah terima</dt><dd>{{ formatDate(deliveryDay(selected)) }}</dd></div>
          <div v-if="selected.handover"><dt>Catatan penerima</dt><dd>{{ selected.handover }}</dd></div>
          <div v-if="selected.status === 'delivered'"><dt>Pendapatan</dt><dd>{{ money(earnings(selected.total)) }}</dd></div>
        </dl>
        <img v-if="dialogMode === 'detail' && selected.photo" class="partner-photo" :src="selected.photo" alt="Foto pakaian pesanan" />
      </div>
      <p v-else class="partner-dialog-body partner-muted"><CircleHelp :size="17" aria-hidden="true" /> Tugas ini tidak tersedia.</p>
    </dialog>
  </div>
</template>
