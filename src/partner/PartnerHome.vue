<script setup>
import {
  Check, CircleHelp, Clock3, GraduationCap, LogOut, MapPin, X,
} from '@lucide/vue'
import { computed, nextTick, ref, watch } from 'vue'
import PartnerWithdraw from './PartnerWithdraw.vue'
import { useRoute, useRouter } from 'vue-router'
import { useApplicants } from '../applicants'
import { activeApplicant, signOut } from '../auth'
import BrandMark from '../BrandMark.vue'
import OrderPrice from '../OrderPrice.vue'
import OrderActivity from '../OrderActivity.vue'
import OrderProgress from '../customer/OrderProgress.vue'
import PartnerDashboard from './PartnerDashboard.vue'
import PartnerIroningResult from './PartnerIroningResult.vue'
import PartnerIroning from './PartnerIroning.vue'
import PartnerPickup from './PartnerPickup.vue'
import PartnerIncome from './PartnerIncome.vue'
import { formatDate, isoDay, validAmount, unitOf, amountOf, money, orderStates, quote, serviceArea, serviceName, services } from '../orders'
import { roles } from '../roles'
import { useOrders } from '../useOrders'
import { incomingByDay } from './daily'
import { earnings, onboarding, tasks, trainingTopics } from './workflow'
import './partner.css'

const route = useRoute()
const router = useRouter()
const withdrawing = computed(() => route.query.panel === 'withdraw' &&
  !['penjemputan', 'setrika', 'selesaiSetrika'].some(key => key in route.query))
watch(withdrawing, visible => {
  if (!visible) document.getElementById('withdraw-link')?.focus()
}, { flush: 'post' })
const { orders, warning, transition } = useOrders()
const incoming = computed(() => incomingByDay(orders.value))
const pickup = computed(() => orders.value.find(order =>
  order.id === route.query.penjemputan && order.status === 'pickup'))
const ironing = computed(() => orders.value.find(order =>
  order.id === route.query.setrika && order.status === 'ironing'))
const finished = computed(() => orders.value.find(order =>
  order.id === route.query.selesaiSetrika && order.status === 'ready'))
const dashboard = computed(() => ({ path: '/mitra', query: { ...route.query, penjemputan: undefined, setrika: undefined, selesaiSetrika: undefined } }))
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
const trackedId = ref('')
const pieces = computed(()=>selected.value?.unit==='pcs')
const validWeight = computed(()=>validAmount(pieces.value?'pcs':'kg',actualWeight.value))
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
const completed = computed(() => orders.value.filter(order => order.status === 'delivered')
  .sort((a, b) => (b.deliveredAt ?? deliveryDay(b)).localeCompare(a.deliveredAt ?? deliveryDay(a))))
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

async function followOrder(id) {
  trackedId.value = id
  await nextTick()
  const card = document.getElementById('task-' + id)
  card?.focus({ preventScroll: true })
  card?.scrollIntoView({ block: 'nearest' })
}

function respond(order, accept) {
  if (!available.value) return
  const changed = transition(order.id, 'requested', accept ? { status: 'accepted', partnerName:'Mitra Demo', plate:'DEMO-01' } : { declined: true }, 'Mitra')
  if (changed && accept && !finished.value) followOrder(order.id)
  message.value = changed
    ? order.id + (accept ? ' diterima. Alamat dan jadwal tersedia di tugas berjalan.' : ' ditolak.')
    : 'Tawaran sudah berubah.'
}

async function backToTask() {
  const id = finished.value?.id
  await router.push(dashboard.value)
  if (id) await followOrder(id)
}

function advance(order, status, fields = {}, expected = order.status) {
  const changed = transition(order.id, expected, { ...fields, status }, 'Mitra')
  if (changed && status === 'ready' && expected === 'ironing') {
    message.value = ''
    return router.replace({ query: { ...dashboard.value.query, selesaiSetrika: order.id } })
  }
  if (changed && ('penjemputan' in route.query || 'setrika' in route.query)) {
    router.replace(dashboard.value).then(() => followOrder(order.id))
  } else if (changed) followOrder(order.id)
  message.value = changed ? order.id + ' · ' + orderStates[status].label : 'Status tugas sudah berubah. Cek kembali detailnya.'
}

async function openOrder(order, mode = 'detail') {
  if (mode === 'detail' && order.status === 'ready') {
    message.value = ''
    return router.push({ query: { ...dashboard.value.query, selesaiSetrika: order.id } })
  }
  if (mode === 'detail' && order.status === 'ironing') {
    return router.push({ query: { ...dashboard.value.query, setrika: order.id } })
  }
  if (mode === 'detail' && order.status === 'pickup') {
    return router.push({ query: { ...route.query, penjemputan: order.id } })
  }
  selectedId.value = order.id
  initialStatus.value = order.status
  dialogMode.value = mode
  actualWeight.value = order.actual ?? amountOf(order)
  handover.value = ''
  await nextTick()
  dialog.value.showModal()
}

function runTask(order) {
  if (order.status === 'ironing') return openOrder(order)
  const task = tasks[order.status]
  if (!task?.action) return
  if (task.form) {
    openOrder(order, task.form)
    return
  }
  advance(order, task.next, task.next === 'ready' ? { ironedDay: isoDay() } : {})
}

function saveWeight() {
  if (!validWeight.value) return
  const weight = actualWeight.value
  advance(selected.value, 'review', { actual: weight, total: weightQuote.value }, initialStatus.value)
  dialog.value.close()
}

function saveHandover() {
  if (!handover.value.trim()) return
  advance(selected.value, 'delivered', { handover: handover.value.trim(), deliveredDay: isoDay(), deliveredAt: new Date().toISOString() }, initialStatus.value)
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
    <header v-if="applicant" class="partner-header">
      <div class="partner-header-inner">
        <BrandMark />
        <span class="partner-area"><MapPin :size="16" aria-hidden="true" /> {{ serviceArea }}</span>
        <button class="button secondary partner-logout" type="button" @click="logout"><LogOut :size="17" aria-hidden="true" /> Keluar</button>
      </div>
    </header>

    <main v-if="applicant" class="partner-content">
      <div class="partner-intro applicant-intro">
        <div>
          <h1>Onboarding Mitra</h1>
          <p>Pantau status dan selesaikan langkah berikutnya.</p>
        </div>
      </div>
      <p v-if="message" class="partner-notice" role="status"><Check :size="17" aria-hidden="true" /> {{ message }}</p>
      <p v-if="warning" class="partner-notice warning" role="status">{{ warning }}</p>
      <p v-if="applicantWarning && applicant" class="partner-notice warning" role="status">{{ applicantWarning }}</p>

      <section class="partner-panel applicant-panel" aria-labelledby="applicant-title">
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

    </main>
    <PartnerWithdraw v-else-if="withdrawing" />
    <PartnerDashboard v-else :name="selectedApplicant?.name || partner.name" :available="available"
      :incoming="incoming"
      :offers="offers" :active="activeOrders" :completed="completed" :message="message" :warning="warning" :tracked-id="trackedId"
      @toggle="toggleAvailability" @logout="logout" @accept="respond($event, true)"
      @detail="openOrder" @task="runTask">
      <template #ironing>
        <PartnerIroning :key="ironing?.id" :order="ironing" :dashboard="dashboard" :warning="warning"
          @finish="(order, ironingSeconds) => advance(order, 'ready', { ironedDay: isoDay(), ironingSeconds }, 'ironing')" />
      </template>
      <template #result="{ show }">
        <PartnerIroningResult :order="finished" :offers="offers" :available="available"
          :dashboard="dashboard" :warning="warning" :message="message"
          @accept="respond($event, true)" @back="backToTask" @show="show" />
      </template>
      <template #pickup>
        <PartnerPickup :key="pickup?.id" :order="pickup" :dashboard="dashboard" @arrive="runTask" />
      </template>
    </PartnerDashboard>

    <dialog ref="dialog" class="partner-dialog" aria-labelledby="partner-dialog-title">
      <header class="partner-dialog-header">
        <h2 id="partner-dialog-title">{{ { weight: pieces ? 'Catat jumlah aktual' : 'Catat berat aktual', handover: 'Catat serah terima', detail: 'Detail tugas' }[dialogMode] }}</h2>
        <button class="partner-close" type="button" aria-label="Tutup dialog" @click="dialog.close()"><X :size="20" aria-hidden="true" /></button>
      </header>
      <div v-if="selected" class="partner-dialog-body">
        <div class="partner-order-title"><h3>{{ selected.customer || 'Pelanggan' }}</h3><span>{{ selected.id }} · {{ serviceName(selected) }}</span></div>
        <p v-if="dialogMode !== 'detail' && selected.status !== initialStatus" class="partner-notice warning" role="alert">
          Status pesanan telah berubah. Tutup dan periksa detail terbaru.
        </p>
        <form v-else-if="dialogMode === 'weight'" class="partner-form" @submit.prevent="saveWeight">
          <p v-if="selected.status === 'disputed'" class="partner-notice warning">Pelanggan meminta timbang ulang. Hasil sebelumnya {{ selected.actual }} {{unitOf(selected)}}, {{ money(selected.total) }}.</p>
          <label>{{pieces?'Jumlah aktual (pcs)':'Berat aktual (kg)'}}<input v-model.number="actualWeight" type="number" inputmode="decimal" :min="pieces?1:0.5" :max="pieces?undefined:30" :step="pieces?1:0.1" required
            aria-describedby="weight-rule" :aria-invalid="!validWeight" /></label>
          <p id="weight-rule" class="partner-form-note" :class="{ invalid: !validWeight }">{{pieces?'Masukkan jumlah potong bulat positif.':'Masukkan 0,5–30 kg dengan maksimal satu angka desimal.'}}</p>
          <OrderPrice :order="selected" :weight="validWeight ? actualWeight : undefined" :total="validWeight ? weightQuote : undefined" />
          <p class="partner-form-note">Pelanggan perlu menyetujui harga dan membayar sebelum Anda mulai menyetrika.</p>
          <button class="button primary" :disabled="!validWeight">{{pieces?'Simpan jumlah':'Simpan berat'}}</button>
        </form>
        <form v-else-if="dialogMode === 'handover'" class="partner-form" @submit.prevent="saveHandover">
          <label>Catatan penerima<textarea v-model.trim="handover" rows="2" maxlength="180" required placeholder="Contoh: Diterima langsung oleh customer"></textarea></label>
          <PartnerIncome :order="selected" />
          <p class="partner-form-note">Pastikan pakaian sudah diterima. Pendapatan dicatat setelah Anda menyelesaikan tugas.</p>
          <button class="button primary" :disabled="!handover.trim()">Selesaikan tugas</button>
        </form>
        <dl v-else class="task-details">
          <div v-if="selected.status === 'requested'"><dt>Area jemput</dt><dd>{{ selected.area || serviceArea }}</dd></div>
          <div v-else><dt><MapPin :size="16" aria-hidden="true" /> Alamat</dt><dd>{{ selected.address }}</dd></div>
          <div><dt><Clock3 :size="16" aria-hidden="true" /> Jadwal jemput</dt><dd>{{ formatDate(selected.day) }} · {{ selected.slot }} WIB</dd></div>
          <div v-if="selected.note && selected.status!=='requested'"><dt>Catatan</dt><dd>{{selected.note}}</dd></div>
          <div><dt>Parfum</dt><dd>{{ selected.perfume }}</dd></div>
          <div v-if="selected.status === 'requested'"><dt>Estimasi bersih Mitra</dt><dd>{{ money(earnings(selected.estimate)) }}</dd></div>
          <div v-if="selected.status === 'delivered'"><dt>Tanggal serah terima</dt><dd>{{ formatDate(deliveryDay(selected)) }}</dd></div>
          <div v-if="selected.handover"><dt>Catatan penerima</dt><dd>{{ selected.handover }}</dd></div>
        </dl>
        <PartnerIncome v-if="dialogMode === 'detail' && selected.status === 'delivered'" :order="selected" />
        <OrderPrice v-else-if="dialogMode === 'detail'" :order="selected" :weight="selected.actual" :total="selected.total" />
        <template v-if="dialogMode === 'detail' && tasks[selected.status]">
          <OrderProgress :current="orderStates[selected.status].progress" />
          <strong>{{ tasks[selected.status].label }}</strong>
          <p class="partner-muted">{{ tasks[selected.status].detail }}</p>
          <div class="partner-actions">
            <button v-if="tasks[selected.status].action" class="button primary" @click="dialog.close(); runTask(selected)">{{ pieces && tasks[selected.status].form==='weight' ? 'Catat jumlah aktual' : tasks[selected.status].action }}</button>
            <a v-else class="button secondary" href="/customer/login" target="_blank" rel="noopener">Buka demo pelanggan di tab baru</a>
          </div>
        </template>
        <div v-if="selected.status === 'requested' && available && !selected.declined" class="partner-actions">
          <button class="button primary" @click="respond(selected, true); dialog.close()">Terima Pesanan</button>
          <button class="button secondary" @click="respond(selected, false); dialog.close()">Tolak</button>
        </div>
        <img v-if="dialogMode === 'detail' && selected.status !== 'requested' && selected.photo" class="partner-photo" :src="selected.photo" alt="Foto pakaian pesanan" />
        <OrderActivity v-if="dialogMode === 'detail'" :events="selected.activity" />
      </div>
      <p v-else class="partner-dialog-body partner-muted"><CircleHelp :size="17" aria-hidden="true" /> Tugas ini tidak tersedia.</p>
    </dialog>
  </div>
</template>
