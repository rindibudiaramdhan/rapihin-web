<script setup>
import {
  ArrowDown, CalendarDays, Check, CircleHelp, ClipboardList, Clock3,
  LogOut, MapPin, Package, Plus, ReceiptText, Shirt, Star, X,
} from '@lucide/vue'
import { computed, nextTick, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { signOut } from '../auth'
import BrandMark from '../BrandMark.vue'
import OrderPrice from '../OrderPrice.vue'
import OrderActivity from '../OrderActivity.vue'
import { roles } from '../roles'
import OrderProgress from './OrderProgress.vue'
import {
  appendOrderEvent, blankOrder, deliveryFee, formatDate, isoDay, money, orderStates,
  perfumes, quote, serviceArea, serviceName, services, slots,
} from '../orders'
import { useOrders } from '../useOrders'
import './customer.css'

const route = useRoute()
const router = useRouter()
const customer = roles.customer
const firstName = customer.name.split(' ')[0]
const demo = useOrders()
const emptyDemo = useOrders(true)
const store = computed(() => route.query.demo === 'kosong' ? emptyDemo : demo)
const orders = computed(() => store.value.orders.value)
const storageWarning = computed(() => store.value.warning.value)
const activeOrders = computed(() => orders.value.filter((order) => order.status !== 'delivered'))
const history = computed(() => orders.value.filter((order) => order.status === 'delivered')
  .sort((a, b) => (b.deliveredAt ?? b.deliveredDay ?? b.day).localeCompare(a.deliveredAt ?? a.deliveredDay ?? a.day)))
const allHistory = ref(false)
const visibleHistory = computed(() => allHistory.value ? history.value : history.value.slice(0, 2))
const dialog = ref(null)
const mode = ref('')
const selectedId = ref('')
const selectedOrder = computed(() => orders.value.find((order) => order.id === selectedId.value))
const form = ref(blankOrder())
const estimate = computed(() => quote(services.find((item) => item.id === form.value.serviceId).rate, form.value.weight))
const payment = ref('QRIS')
const paymentFailed = ref(false)
const rating = ref(0)
const photo = ref('')
const photoError = ref('')
const photoBusy = ref(false)
const message = ref('')
let photoRequest = 0

const dialogTitle = computed(() => {
  if (mode.value === 'create') return 'Pesan setrika'
  if (mode.value === 'help') return 'Bantuan pesanan'
  if (mode.value === 'rating') return 'Beri rating'
  if (!selectedOrder.value) return ''
  if (selectedOrder.value.status === 'review') return 'Tinjau harga final'
  if (selectedOrder.value.status === 'payment') return 'Pembayaran pesanan'
  return 'Detail pesanan'
})

function customerStatus(order) {
  const status = orderStates[order.status]
  if (order.status === 'requested') {
    return order.declined
      ? { label: 'Menunggu penawaran ulang', message: 'Mitra belum bisa mengambil pesanan ini. Tim kami akan menawarkan ulang pesananmu.', attention: true }
      : { label: 'Mencari mitra', message: 'Pesananmu sedang ditawarkan ke mitra untuk penjemputan.' }
  }
  if (order.status === 'accepted') return { ...status, label: 'Mitra menerima pesanan' }
  return status
}

async function openDialog(next, order = null) {
  if (next === 'create') {
    form.value = blankOrder()
    photo.value = ''
    photoError.value = ''
  }
  message.value = ''
  selectedId.value = order?.id ?? ''
  payment.value = 'QRIS'
  paymentFailed.value = false
  rating.value = 0
  mode.value = next
  await nextTick()
  dialog.value.showModal()
}

function resetDialog() {
  mode.value = ''
  selectedId.value = ''
  photoRequest += 1
  photoBusy.value = false
}

async function pickPhoto(event) {
  const file = event.target.files[0]
  const request = ++photoRequest
  photo.value = ''
  photoError.value = ''
  photoBusy.value = false
  if (!file) return
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5_000_000) {
    event.target.value = ''
    photoError.value = 'Pilih foto JPG, PNG, atau WebP hingga 5 MB.'
    return
  }
  photoBusy.value = true
  let bitmap
  try {
    bitmap = await createImageBitmap(file)
    if (request !== photoRequest) return
    const scale = Math.min(1, 480 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    photo.value = canvas.toDataURL('image/jpeg', .76)
  } catch {
    if (request === photoRequest) {
      event.target.value = ''
      photoError.value = 'Foto belum bisa dibaca. Pilih file lain.'
    }
  } finally {
    bitmap?.close()
    if (request === photoRequest) photoBusy.value = false
  }
}

function createOrder() {
  if (photoBusy.value || !form.value.address.trim()) return
  const id = store.value.update((current) => {
    const nextNumber = Math.max(1048, ...current.map((order) => Number(order.id.split('-')[1]))) + 1
    const id = 'RPH-' + nextNumber
    const order = {
      ...form.value, address: form.value.address.trim(), area: serviceArea, id, status: 'requested',
      estimate: estimate.value, total: null, actual: null, photo: photo.value, method: '',
    }
    appendOrderEvent(order, 'Customer', 'Pesanan dibuat')
    current.unshift(order)
    return id
  })
  message.value = 'Pesanan ' + id + ' berhasil dibuat.'
  dialog.value.close()
}

function changeStatus(status, feedback, fields = {}) {
  const { id, status: current } = selectedOrder.value
  const changed = store.value.transition(id, current, { ...fields, status }, 'Customer')
  message.value = changed ? feedback : 'Status pesanan sudah berubah. Cek kembali detailnya.'
  dialog.value.close()
}

function payOrder() {
  changeStatus('paid', 'Pembayaran simulasi berhasil. Mitra bisa mulai menyetrika.', { method: payment.value })
}

async function saveRating() {
  const score = rating.value
  if (!Number.isInteger(score) || score < 1 || score > 5) return

  const { id } = selectedOrder.value
  const saved = store.value.update((current) => {
    const order = current.find((item) => item.id === id)
    if (order?.status !== 'delivered' || order.rating != null) return false
    order.rating = score
    appendOrderEvent(order, 'Customer', 'Rating diberikan', score + ' dari 5 bintang')
    return true
  })

  message.value = saved ? 'Rating pesanan ' + id + ' tersimpan.' : 'Rating belum bisa disimpan. Cek kembali detail pesanan.'
  dialog.value.close()
  await nextTick()
  document.getElementById('history-detail-' + id)?.focus({ preventScroll: true })
}

async function logout() {
  signOut()
  await router.replace('/customer/login')
}
</script>

<template>
  <div class="customer-home">
    <header class="customer-header">
      <div class="customer-header-inner">
        <BrandMark />
        <nav class="customer-nav" aria-label="Navigasi beranda">
          <a href="#pesanan-aktif">Pesanan aktif</a>
          <a href="#riwayat">Riwayat</a>
          <a href="#bantuan">Bantuan</a>
        </nav>
        <button class="button secondary customer-logout" type="button" @click="logout"><LogOut :size="16" aria-hidden="true" /> Keluar</button>
      </div>
    </header>

    <main class="customer-content">
      <section class="customer-hero" aria-labelledby="customer-title">
        <div class="customer-hero-copy">
          <h1 id="customer-title">Halo, {{ firstName }}!</h1>
          <p>Jadwalkan penjemputan, lalu pantau pakaianmu sampai kembali rapi.</p>
          <button class="button order-cta" type="button" @click="openDialog('create')"><Plus :size="20" aria-hidden="true" /> Pesan setrika</button>
        </div>
        <div class="customer-hero-art" aria-hidden="true">
          <span class="hero-ring outer"></span><span class="hero-ring inner"></span>
          <span class="hero-shirt"><Shirt :size="94" :stroke-width="1.2" /></span>
          <span class="hero-spark"></span>
        </div>
      </section>

      <p v-if="message" class="customer-notice" role="status"><Check :size="18" aria-hidden="true" /> {{ message }}</p>
      <p v-if="storageWarning" class="customer-notice warning" role="status">{{ storageWarning }}</p>

      <section id="pesanan-aktif" class="customer-section" aria-labelledby="active-title">
        <div class="customer-section-heading"><h2 id="active-title">Pesanan aktif</h2><span v-if="activeOrders.length" class="active-count">{{ activeOrders.length }}</span></div>
        <div v-if="!activeOrders.length" class="customer-panel customer-empty">
          <span class="order-icon"><Package :size="24" aria-hidden="true" /></span>
          <div><h3>Belum ada pesanan aktif</h3><p>Pesanan berikutnya akan muncul di sini.</p></div>
          <button class="button secondary" type="button" @click="openDialog('create')">Pesan setrika</button>
        </div>
        <article v-for="order in activeOrders" :key="order.id" class="customer-panel active-order">
          <div class="active-header">
            <span class="order-icon"><Package :size="23" aria-hidden="true" /></span>
            <div class="order-title"><h3>{{ serviceName(order) }}</h3><span>{{ order.id }}</span></div>
            <span class="order-status" role="status"
              :class="{ attention: customerStatus(order).attention || ['review', 'payment'].includes(order.status) }">{{ customerStatus(order).label }}</span>
          </div>
          <OrderProgress :current="orderStates[order.status].progress" />
          <div class="active-footer">
            <div>
              <p class="active-message">{{ customerStatus(order).message }}</p>
              <p v-if="order.actual !== null" class="order-fact"><ReceiptText :size="16" aria-hidden="true" /> {{ order.actual }} kg <span aria-hidden="true">·</span> Harga final <strong>{{ money(order.total) }}</strong></p>
              <p v-else class="order-fact"><CalendarDays :size="16" aria-hidden="true" /> {{ formatDate(order.day) }} <span aria-hidden="true">·</span> {{ order.slot }} WIB</p>
            </div>
            <button class="button" :class="['review', 'payment'].includes(order.status) ? 'primary' : 'secondary'"
              type="button" @click="openDialog('order', order)">{{ orderStates[order.status].action }}</button>
          </div>
        </article>
      </section>

      <section id="riwayat" class="customer-section" aria-labelledby="history-title">
        <div class="customer-section-heading">
          <h2 id="history-title">Riwayat pesanan</h2>
          <button v-if="history.length > 2" class="history-toggle" type="button" :aria-expanded="allHistory" aria-controls="history-list"
            @click="allHistory = !allHistory">{{ allHistory ? 'Tampilkan lebih sedikit' : 'Lihat semua pesanan' }} <ArrowDown :size="15" aria-hidden="true" :class="{ rotated: allHistory }" /></button>
        </div>
        <div v-if="!history.length" class="customer-panel customer-empty">
          <span class="order-icon"><ClipboardList :size="24" aria-hidden="true" /></span>
          <div><h3>Belum ada riwayat pesanan</h3><p>Pesanan yang selesai akan muncul di sini.</p></div>
        </div>
        <ul v-else id="history-list" class="customer-panel order-history">
          <li v-for="order in visibleHistory" :key="order.id" class="history-item">
            <span class="order-icon history-icon"><Shirt :size="21" aria-hidden="true" /></span>
            <div class="order-title"><h3>{{ serviceName(order) }}</h3><span>{{ order.id }} · {{ formatDate(order.deliveredDay ?? order.day) }}</span></div>
            <span class="order-status finished">Selesai</span>
            <strong class="history-price">{{ money(order.total) }}</strong>
            <div class="history-actions">
              <span v-if="order.rating != null" class="history-rating" :aria-label="'Rating ' + order.rating + ' dari 5 bintang'">
                <Star :size="16" fill="currentColor" aria-hidden="true" /> {{ order.rating }}/5
              </span>
              <button v-else class="button primary history-detail" type="button" :aria-label="'Beri rating untuk ' + order.id"
                @click="openDialog('rating', order)">Beri rating</button>
              <button :id="'history-detail-' + order.id" class="button secondary history-detail" type="button"
                :aria-label="'Lihat detail ' + order.id" @click="openDialog('order', order)">Detail</button>
            </div>
          </li>
        </ul>
      </section>

      <section id="bantuan" class="support-card" aria-labelledby="help-title">
        <span class="order-icon"><CircleHelp :size="23" aria-hidden="true" /></span>
        <div><h2 id="help-title">Butuh bantuan?</h2><p>Cek panduan untuk penjemputan, pembayaran, atau pakaian.</p></div>
        <button class="button secondary" type="button" @click="openDialog('help')">Buka bantuan</button>
      </section>
    </main>

    <dialog ref="dialog" class="customer-dialog" aria-labelledby="customer-dialog-title" @close="resetDialog">
      <header class="customer-dialog-header">
        <h2 id="customer-dialog-title">{{ dialogTitle }}</h2>
        <button class="dialog-close" type="button" aria-label="Tutup dialog" @click="dialog.close()"><X :size="21" aria-hidden="true" /></button>
      </header>

      <form v-if="mode === 'create'" class="customer-dialog-body customer-form" @submit.prevent="createOrder">
        <label>Jenis layanan<select v-model="form.serviceId"><option v-for="item in services" :key="item.id" :value="item.id">{{ item.name }} · {{ money(item.rate) }}/kg</option></select></label>
        <div class="customer-fields">
          <label>Estimasi berat (kg)<input v-model.number="form.weight" type="number" min="0.5" max="30" step="0.1" required /></label>
          <label>Parfum<select v-model="form.perfume"><option v-for="item in perfumes" :key="item">{{ item }}</option></select></label>
        </div>
        <label>Alamat penjemputan<textarea v-model.trim="form.address" rows="2" required maxlength="200" placeholder="Nama jalan, nomor rumah, dan patokan"></textarea></label>
        <div class="customer-fields">
          <label>Tanggal jemput<input v-model="form.day" type="date" :min="isoDay()" required /></label>
          <label>Jam jemput (WIB)<select v-model="form.slot"><option v-for="slot in slots" :key="slot">{{ slot }}</option></select></label>
        </div>
        <label>Foto pakaian (opsional)<input type="file" accept="image/jpeg,image/png,image/webp" @change="pickPhoto" /></label>
        <p v-if="photoError" class="photo-error" role="alert">{{ photoError }}</p>
        <img v-if="photo" class="customer-photo" :src="photo" alt="Pratinjau foto pakaian" />
        <div class="customer-quote"><div><strong>Estimasi total</strong><small>Min. tagihan 1 kg, termasuk antar-jemput {{ money(deliveryFee) }}.</small></div><strong>{{ money(estimate) }}</strong></div>
        <button class="button primary" :disabled="photoBusy">{{ photoBusy ? 'Memproses foto…' : 'Buat pesanan' }}</button>
      </form>

      <form v-if="mode === 'rating' && selectedOrder" class="customer-dialog-body customer-form" @submit.prevent="saveRating">
        <div class="dialog-order-heading"><div><h3>{{ serviceName(selectedOrder) }}</h3><p>{{ selectedOrder.id }}</p></div></div>
        <fieldset class="rating-options">
          <legend>Pilih 1–5 bintang</legend>
          <div class="rating-stars">
            <label v-for="score in 5" :key="score">
              <input v-model="rating" type="radio" name="rating" :value="score" :aria-label="score + ' bintang'" required />
              <Star :size="24" :fill="score <= rating ? 'currentColor' : 'none'" aria-hidden="true" />
            </label>
          </div>
        </fieldset>
        <button class="button primary" :disabled="!rating">Simpan rating</button>
      </form>

      <div v-if="mode === 'order' && selectedOrder" class="customer-dialog-body">
        <div class="dialog-order-heading">
          <div><h3>{{ serviceName(selectedOrder) }}</h3><p>{{ selectedOrder.id }}</p></div>
          <span class="order-status" role="status" :class="{ attention: customerStatus(selectedOrder).attention }">{{ customerStatus(selectedOrder).label }}</span>
        </div>
        <p v-if="['requested', 'accepted'].includes(selectedOrder.status)" class="dialog-note assignment-note">{{ customerStatus(selectedOrder).message }}</p>
        <dl class="customer-order-details">
          <div><dt><MapPin :size="16" aria-hidden="true" /> Alamat</dt><dd>{{ selectedOrder.address }}</dd></div>
          <div><dt><Clock3 :size="16" aria-hidden="true" /> {{ selectedOrder.status === 'requested' ? 'Jadwal yang diminta' : 'Penjemputan' }}</dt><dd>{{ formatDate(selectedOrder.day) }} · {{ selectedOrder.slot }} WIB</dd></div>
          <div><dt>Parfum</dt><dd>{{ selectedOrder.perfume }}</dd></div>
          <div v-if="selectedOrder.method"><dt>Metode pembayaran</dt><dd>{{ selectedOrder.method }} · Simulasi</dd></div>
          <div v-if="selectedOrder.handover"><dt>Serah terima</dt><dd>{{ selectedOrder.handover }}</dd></div>
          <div v-if="selectedOrder.rating != null"><dt>Rating</dt><dd>{{ selectedOrder.rating }} dari 5 bintang</dd></div>
        </dl>
        <OrderPrice :order="selectedOrder" :weight="selectedOrder.actual" :total="selectedOrder.total" />
        <img v-if="selectedOrder.photo" class="customer-photo" :src="selectedOrder.photo" alt="Foto pakaian pesanan" />
        <p v-if="selectedOrder.status === 'disputed'" class="dialog-note">Permintaan timbang ulang sudah dikirim. Tunggu hasil baru dari Mitra sebelum menyetujui harga.</p>
        <div v-if="selectedOrder.status === 'review'" class="customer-dialog-actions">
          <button class="button primary" type="button" @click="changeStatus('payment', 'Harga final disetujui. Pembayaran bisa dilanjutkan.')">Setujui harga</button>
          <button class="button secondary" type="button" @click="changeStatus('disputed', 'Permintaan tinjau ulang harga dicatat di demo.')">Minta tinjau ulang</button>
        </div>
        <form v-else-if="selectedOrder.status === 'payment'" class="customer-form payment-form" @submit.prevent="payOrder">
          <label>Metode pembayaran<select v-model="payment"><option>QRIS</option><option>Virtual Account</option></select></label>
          <p class="dialog-note">Pembayaran demo ini tidak menagih uang.</p>
          <p v-if="paymentFailed" class="dialog-note" role="alert">Pembayaran simulasi gagal. Pesanan masih menunggu pembayaran. Silakan coba lagi.</p>
          <button class="button primary">{{ paymentFailed ? 'Coba lagi' : 'Simulasikan pembayaran' }}</button>
          <button v-if="!paymentFailed" type="button" class="button secondary" @click="paymentFailed = true">Simulasikan pembayaran gagal</button>
        </form>
        <OrderActivity :events="selectedOrder.activity" />
      </div>

      <div v-if="mode === 'help'" class="customer-dialog-body customer-help">
        <details><summary>Penjemputan</summary><p>Buka detail pesanan aktif untuk melihat alamat dan jadwal jemput. Siapkan pakaian sesuai jenis layanan saat mitra tiba.</p></details>
        <details><summary>Harga dan pembayaran</summary><p>Harga final mengikuti hasil timbang. Pilih <strong>Minta tinjau ulang</strong> saat memeriksa harga jika berat atau totalnya berbeda dari yang kamu harapkan.</p></details>
        <details><summary>Kondisi pakaian</summary><p>Buka detail di riwayat, lalu catat nomor pesanan dan kondisi pakaian. Pelaporan ke tim bantuan belum tersedia di demo.</p></details>
      </div>
    </dialog>
  </div>
</template>
