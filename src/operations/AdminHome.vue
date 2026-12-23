<script setup>
import {isActive} from '../orders'
import { CircleAlert, ClipboardList, PackageCheck, ReceiptText, X } from '@lucide/vue'
import { computed, nextTick, ref } from 'vue'
import { appendOrderEvent, formatDate, money, orderStates, serviceArea, serviceName } from '../orders'
import { roles } from '../roles'
import { useOrders } from '../useOrders'
import OpsLayout from './OpsLayout.vue'

const { orders, warning, update } = useOrders()
const query = ref('')
const filter = ref('')
const selectedId = ref('')
const selected = computed(() => orders.value.find((order) => order.id === selectedId.value))
const note = ref('')
const feedback = ref('')
const formError = ref('')
const dialog = ref(null)
const eventTime = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })
const paid = (order) => Boolean(order.method)
const needsAttention = (order) => (order.status === 'requested' && order.declined) || order.status === 'disputed'
const filters = [
  { id: 'attention', label: 'Perlu tindak lanjut', icon: CircleAlert, test: needsAttention },
  { id: 'active', label: 'Pesanan aktif', icon: ClipboardList, test: isActive },
  { id: 'paid', label: 'Sudah dibayar', icon: ReceiptText, test: paid },
  { id: 'finished', label: 'Selesai', icon: PackageCheck, test: (order) => order.status === 'delivered' },
]
const list = computed(() => {
  const search = query.value.trim().toLowerCase()
  const matchGroup = filters.find((item) => item.id === filter.value)?.test
  return orders.value.filter((order) => (!matchGroup || matchGroup(order)) &&
    [order.id, serviceName(order), order.area ?? serviceArea, roles.customer.name].join(' ').toLowerCase().includes(search))
})
const totalPaid = computed(() => orders.value.filter(paid).reduce((total, order) => total + (order.total ?? 0), 0))

function statusLabel(order) {
  return order.status === 'requested' && order.declined ? 'Tawaran ditolak mitra' : orderStates[order.status].label
}

async function openOrder(order) {
  selectedId.value = order.id
  note.value = ''
  formError.value = ''
  feedback.value = ''
  await nextTick()
  dialog.value.showModal()
}

function save(action) {
  const content = note.value.trim()
  if (!content) {
    formError.value = 'Isi catatan operasional sebelum menyimpan.'
    return
  }
  const success = update((current) => {
    const order = current.find((item) => item.id === selectedId.value)
    if (!order) return false
    if (action === 'reoffer' && (!order.declined || order.status !== 'requested')) return false
    if (action === 'review' && order.status !== 'disputed') return false
    if (action === 'reoffer') order.declined = false
    if (action === 'review') order.status = 'review'
    const label = { note: 'Catatan operasional', reoffer: 'Tawaran dibuka kembali', review: 'Konfirmasi harga diminta ulang' }[action]
    appendOrderEvent(order, 'Admin', label, content)
    return true
  })
  if (!success) {
    formError.value = 'Status pesanan sudah berubah. Periksa detail terbaru.'
    return
  }
  note.value = ''
  formError.value = ''
  feedback.value = 'Perubahan ' + selectedId.value + ' tersimpan.'
  dialog.value.close()
}
</script>

<template>
  <OpsLayout role="admin" title="Dashboard Admin" description="Pantau pesanan, cek pembayaran, dan tangani pesanan yang perlu ditindaklanjuti.">
    <div class="ops-summary" aria-label="Ringkasan operasional">
      <button v-for="item in filters" :key="item.id" type="button" class="ops-metric" :aria-pressed="filter === item.id"
        @click="filter = filter === item.id ? '' : item.id">
        <span class="ops-metric-icon"><component :is="item.icon" :size="21" aria-hidden="true" /></span>
        <span><span>{{ item.label }}</span><strong>{{ orders.filter(item.test).length }}</strong></span>
      </button>
    </div>
    <p v-if="feedback" class="ops-note" role="status">{{ feedback }}</p>
    <p v-if="warning" class="ops-note" role="status">{{ warning }}</p>
    <section class="ops-section" aria-labelledby="admin-orders-title">
      <header class="ops-section-header">
        <div>
          <h2 id="admin-orders-title">Daftar pesanan</h2>
          <p class="admin-paid-total">Total pembayaran tercatat <strong>{{ money(totalPaid) }}</strong></p>
        </div>
        <div class="ops-filters">
          <label class="ops-field">Cari pesanan<input v-model="query" type="search" placeholder="Nomor, layanan, atau area" /></label>
          <label class="ops-field">Filter pesanan<select v-model="filter"><option value="">Semua pesanan</option><option v-for="item in filters" :key="item.id" :value="item.id">{{ item.label }}</option></select></label>
        </div>
      </header>
      <table v-if="list.length" class="ops-table" aria-labelledby="admin-orders-title">
        <thead><tr><th scope="col">Pesanan</th><th scope="col">Jadwal jemput</th><th scope="col">Status</th><th scope="col">Total</th><th scope="col">Tindakan</th></tr></thead>
        <tbody>
          <tr v-for="order in list" :key="order.id">
            <td><strong>{{ order.id }}</strong><small>{{ serviceName(order) }}</small></td>
            <td data-label="Jadwal jemput">{{ formatDate(order.day) }}<small>{{ order.slot }} WIB</small></td>
            <td data-label="Status"><span class="ops-tag" :class="{ attention: needsAttention(order), good: order.status === 'delivered' }">{{ statusLabel(order) }}</span></td>
            <td data-label="Total"><strong>{{ money(order.total ?? order.estimate) }}</strong><small>{{ paid(order) ? 'Dibayar' : order.total == null ? 'Estimasi' : 'Belum dibayar' }}</small></td>
            <td><button class="button secondary" type="button" :aria-label="'Detail pesanan ' + order.id" @click="openOrder(order)">Detail</button></td>
          </tr>
        </tbody>
      </table>
      <p v-else class="ops-empty">Tidak ada pesanan yang cocok dengan filter.</p>
    </section>
    <dialog ref="dialog" class="ops-dialog" aria-labelledby="admin-dialog-title">
      <header class="ops-dialog-header"><h2 id="admin-dialog-title">Detail pesanan {{ selectedId }}</h2><button class="ops-close" aria-label="Tutup dialog" type="button" @click="dialog.close()"><X :size="20" aria-hidden="true" /></button></header>
      <div v-if="selected" class="ops-dialog-body">
        <h3>{{ serviceName(selected) }}</h3>
        <dl class="ops-detail">
          <div><dt>Status</dt><dd>{{ statusLabel(selected) }}</dd></div>
          <div><dt>Customer</dt><dd>{{ roles.customer.name }}</dd></div>
          <div><dt>Mitra</dt><dd>{{ selected.status === 'requested' ? 'Belum menerima tugas' : roles.mitra.name }}</dd></div>
          <div><dt>Alamat jemput</dt><dd>{{ selected.address }}</dd></div>
          <div><dt>Jadwal jemput</dt><dd>{{ formatDate(selected.day) }} · {{ selected.slot }} WIB</dd></div>
          <div><dt>Estimasi ({{ selected.quantity ?? selected.weight }} {{selected.unit || "kg"}})</dt><dd>{{ money(selected.estimate) }}</dd></div>
          <div v-if="selected.actual !== null"><dt>Harga final ({{ selected.actual }} {{selected.unit || "kg"}})</dt><dd>{{ money(selected.total) }}</dd></div>
          <div><dt>Pembayaran</dt><dd>{{ paid(selected) ? selected.method + ' · Simulasi dibayar' : 'Belum dibayar' }}</dd></div>
          <div v-if="selected.handover"><dt>Serah terima</dt><dd>{{ selected.handover }}</dd></div>
        </dl>
        <img v-if="selected.photo" class="ops-photo" :src="selected.photo" alt="Foto pakaian pesanan" />
        <form class="ops-dialog-block" @submit.prevent="save('note')" @input="formError = ''">
          <label class="ops-field">Catatan operasional<textarea v-model="note" rows="2" maxlength="280" required placeholder="Catat hasil pemeriksaan atau alasan tindak lanjut"></textarea></label>
          <p v-if="formError" class="ops-note" role="alert">{{ formError }}</p>
          <div class="ops-actions">
            <button class="button" :class="needsAttention(selected) ? 'secondary' : 'primary'">Simpan catatan</button>
            <button v-if="selected.status === 'requested' && selected.declined" class="button primary" type="button" @click="save('reoffer')">Buka ulang tawaran</button>
            <button v-if="selected.status === 'disputed'" class="button primary" type="button" @click="save('review')">Minta konfirmasi ulang</button>
          </div>
        </form>
        <section class="ops-dialog-block" aria-label="Riwayat aktivitas">
          <h3>Riwayat aktivitas</h3>
          <ol v-if="selected.activity?.length" class="ops-history">
            <li v-for="event in [...selected.activity].reverse()" :key="event.at + event.label"><strong>{{ event.label }}</strong> · {{ event.actor }} · {{ eventTime.format(new Date(event.at)) }}<template v-if="event.note"> · {{ event.note }}</template></li>
          </ol>
          <p v-else class="ops-history">Belum ada aktivitas yang tercatat untuk pesanan contoh ini.</p>
        </section>
      </div>
      <p v-else class="ops-dialog-body">Pesanan ini tidak tersedia.</p>
    </dialog>
  </OpsLayout>
</template>
