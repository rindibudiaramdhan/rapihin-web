<script setup>
import {
  ArrowRight, Check, Clock3, MapPin, Shirt, Star, Truck, X,
} from '@lucide/vue'
import { computed, nextTick, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { signOut } from '../auth'
import CustomerHeader from './CustomerHeader.vue'
import CustomerHero from './CustomerHero.vue'
import CustomerActiveOrder from './CustomerActiveOrder.vue'
import OrderPrice from '../OrderPrice.vue'
import CancelOrderDialog from './CancelOrderDialog.vue'
import {canCancel} from '../orders'
import OrderActivity from '../OrderActivity.vue'
import { customer } from './useCustomerProfile'
import {validReceipt} from './payment'
import {
  appendOrderEvent, orderPath, formatDate, money, orderStates, serviceName, services, isActive, amountOf, unitOf,
} from '../orders'
import { useOrders } from '../useOrders'
import './customer.css'
import './orders.css'

const route = useRoute()
const router = useRouter()
onMounted(async () => {
  const { aksi, dibuat, lacak, ...query } = route.query
  if(lacak){
    allHistory.value=true
    const order=orders.value.find(o=>o.id===lacak)
    await router.replace({path:'/customer',query,hash:'#pesanan-aktif'})
    if(order)await openDialog('order',order)
  }
  if (dibuat && orders.value.some(o=>o.id===dibuat)) {
    message.value = 'Pesanan '+dibuat+' berhasil dibuat.'
    allHistory.value = true
    await router.replace({path:'/customer', query})
  }
  if (aksi === 'help' || aksi === 'create') {
    await router.replace({ path: '/customer', query })
    await openDialog(aksi)
  }
})
const firstName = computed(() => customer.name.split(' ')[0])
const demo = useOrders()
const emptyDemo = useOrders(true)
const store = computed(() => route.query.demo === 'kosong' ? emptyDemo : demo)
const orders = computed(() => store.value.orders.value)
const storageWarning = computed(() => store.value.warning.value)
const activeOrders = computed(() => orders.value.filter(isActive))
function priority(order) {
  if (['review', 'payment'].includes(order.status)) return 0
  if (['ironing', 'returning', 'ready', 'paid'].includes(order.status)) return 1
  return 2
}
const sortedActive = computed(() => [...activeOrders.value].sort((a,b) =>
  priority(a) - priority(b) || b.id.localeCompare(a.id, 'id', { numeric: true })))
const featured = computed(() => sortedActive.value[0])
const history = computed(() => orders.value.filter(order => !isActive(order))
  .sort((a, b) => (b.deliveredAt ?? b.deliveredDay ?? b.day).localeCompare(a.deliveredAt ?? a.deliveredDay ?? a.day)))
const allHistory = ref(route.hash === '#pesanan-aktif')
const combined = computed(() => [...sortedActive.value, ...history.value])
const visibleHistory = computed(() => allHistory.value ? combined.value : combined.value.slice(0, 3))
const columns = ['ID Pesanan','Tanggal','Layanan','Berat / Jumlah','Total Harga','Status','Aksi']
const action = order => ['pickup','ironing','ready','returning'].includes(order.status) ? 'Lacak' : orderStates[order.status].action
const cancellation=ref()
const dialog = ref(null)
const mode = ref('')
const selectedId = ref('')
const selectedOrder = computed(() => orders.value.find((order) => order.id === selectedId.value))
const rating = ref(0)
const message = ref('')


const dialogTitle = computed(() => {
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
  if(order?.status==='payment')return router.push({path:orderPath(order.id,order.preferredPayment==='Virtual Account'?'pembayaran/transfer-bank':'pembayaran/qris'),query:{demo:route.query.demo}})
  if(order?.status==='pickup')return router.push({path:orderPath(order.id),query:{demo:route.query.demo}})
  if (next === 'create') return router.push({path:'/customer/pesanan/baru', query:{demo:route.query.demo,ulang:order?.id}})
  message.value = ''
  selectedId.value = order?.id ?? ''
  rating.value = 0
  mode.value = next
  await nextTick()
  dialog.value.showModal()
}

function resetDialog() {
  mode.value = ''
  selectedId.value = ''
}

function changeStatus(status, feedback, fields = {}) {
  const { id, status: current } = selectedOrder.value
  const changed = store.value.transition(id, current, { ...fields, status }, 'Customer')
  message.value = changed ? feedback : 'Status pesanan sudah berubah. Cek kembali detailnya.'
  dialog.value.close()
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
    <CustomerHeader @orders="allHistory = true" :name="customer.name" :help-open="mode === 'help'" @help="openDialog('help')" @logout="logout" />

    <main class="customer-content">
      <div class="customer-overview">
        <CustomerHero :first-name="firstName" @create="openDialog('create')" />
        <CustomerActiveOrder :order="featured" :label="featured && customerStatus(featured).label"
          @open="openDialog('order', featured)" @create="openDialog('create')" />
      </div>

      <p v-if="message" class="customer-notice" role="status"><Check :size="18" aria-hidden="true" /> {{ message }}</p>
      <p v-if="storageWarning" class="customer-notice warning" role="status">{{ storageWarning }}</p>

      <section class="home-section">
        <h2>Layanan Setrika &amp; Perawatan Pakaian</h2>
        <p>Pilih perawatan terbaik sesuai jenis pakaian Anda dengan standar kualitas tinggi.</p>
        <div class="care-grid">
          <article><span><img src="../design/customer-iron.svg" width="24" alt="" /></span><h3>Setrika</h3>
            <strong>{{ money(services[0].rate) }} / kg</strong><p>Pakaian harian dilipat rapi &amp; wangi tahan lama dengan plastik pelindung.</p></article>
          <article><span><Shirt /></span><h3>Perawatan Bahan Sensitif</h3><strong>Perawatan Khusus</strong>
            <p>Khusus untuk sutra, batik tulis, wol, dan pakaian berpayet.</p></article>
          <article><span><Truck /></span><h3>Mitra Profesional</h3><strong>Tepat dan Rapi</strong>
            <p>Mitra menjemput tepat waktu langsung ke rumah Anda.</p></article>
        </div>
      </section>
      <section id="pesanan-aktif" class="home-section">
        <div class="orders-heading">
          <div><h2>Riwayat Pesanan Anda</h2><p>Semua pesanan layanan Anda terekap di sini</p></div>
          <button v-if="combined.length>3" class="history-toggle" :aria-expanded="allHistory" aria-controls="history-list"
            @click="allHistory=!allHistory">{{ allHistory ? 'Tampilkan lebih sedikit' : 'Lihat Semua Pesanan' }}
            <span v-if="!allHistory && activeOrders.length>3">(+{{activeOrders.length-3}} aktif)</span><ArrowRight :size="15"/></button>
        </div>
        <div class="order-sheet">
          <table v-if="combined.length" id="history-list" aria-label="Riwayat pesanan">
            <thead><tr><th v-for="col in columns" :key="col" scope="col">{{col}}</th></tr></thead>
            <tbody><tr v-for="order in visibleHistory" :key="order.id" :data-order="order.id"
              :class="{'active-order':isActive(order)}">
              <td :data-label="columns[0]"><button class="order-link" :id="'history-detail-'+order.id" :aria-label="'Lihat detail '+order.id"
                @click="openDialog('order',order)">#{{order.id}}</button></td>
              <td :data-label="columns[1]">{{formatDate(order.deliveredDay ?? order.day)}}<small v-if="isActive(order)">{{order.slot}} WIB</small></td>
              <td :data-label="columns[2]">{{order.serviceId==='daily'?'Setrika':serviceName(order)}}</td>
              <td :data-label="columns[3]">{{order.actual ?? amountOf(order)}} {{unitOf(order)}}</td>
              <td :data-label="columns[4]"><template v-if="order.status!=='cancelled'"><small v-if="order.total==null">Estimasi</small>{{money(order.total ?? order.estimate)}}</template><template v-else>—</template></td>
              <td :data-label="columns[5]"><span class="order-status" :class="{finished:order.status==='delivered',attention:['review','payment'].includes(order.status)}">
                <Check v-if="order.status==='delivered'" :size="14"/> {{customerStatus(order).label}}</span>
                <small v-if="order.rating">★ {{order.rating}}/5</small></td>
              <td :data-label="columns[6]"><button v-if="order.status==='delivered'" class="sheet-btn" @click="openDialog('create',order)">Pesan Lagi</button>
                <button v-else class="sheet-btn" :class="{accent:isActive(order)}" @click="openDialog('order',order)">{{action(order)}}</button></td>
            </tr></tbody>
          </table>
          <p v-else class="no-orders">Belum ada riwayat pesanan</p>
        </div>
      </section>
    </main>
    <footer class="account-footer"><div><span>© 2026 Rapih.in. All Right Reserved</span>
      <nav aria-label="Navigasi bawah">
        <a href="#" @click.prevent="$el.scrollIntoView()">Beranda</a>
        <a href="#pesanan-aktif" @click="allHistory=true">Pesanan Saya</a>
        <button @click="openDialog('help')">Bantuan</button>
        <RouterLink :to="{path:'/customer/syarat-kebijakan',query:{demo:route.query.demo,doc:'terms'}}">Syarat &amp; Ketentuan</RouterLink>
      </nav></div></footer>

    <dialog ref="dialog" class="customer-dialog" aria-labelledby="customer-dialog-title" @close="resetDialog">
      <header class="customer-dialog-header">
        <h2 id="customer-dialog-title">{{ dialogTitle }}</h2>
        <button class="dialog-close" type="button" aria-label="Tutup dialog" @click="dialog.close()"><X :size="21" aria-hidden="true" /></button>
      </header>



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
        <p v-if="selectedOrder.status==='cancelled'">{{selectedOrder.reason}}</p>
        <OrderPrice v-else :order="selectedOrder" :weight="selectedOrder.actual" :total="selectedOrder.total" />
        <img v-if="selectedOrder.photo" class="customer-photo" :src="selectedOrder.photo" alt="Foto pakaian pesanan" />
        <p v-if="selectedOrder.status === 'disputed'" class="dialog-note">Permintaan timbang ulang sudah dikirim. Tunggu hasil baru dari Mitra sebelum menyetujui harga.</p>
        <div v-if="selectedOrder.status === 'review'" class="customer-dialog-actions">
          <button class="button primary" type="button" @click="changeStatus('payment', 'Harga final disetujui. Pembayaran bisa dilanjutkan.')">Setujui harga</button>
          <button class="button secondary" type="button" @click="changeStatus('disputed', 'Permintaan tinjau ulang harga dicatat di demo.')">Minta tinjau ulang</button>
        </div>
        <button v-else-if="selectedOrder.status==='payment'" class="op-btn" @click="openDialog('order',selectedOrder)">Bayar sekarang</button>
        <button v-if="selectedOrder.status==='delivered' && selectedOrder.rating==null" class="button primary" @click="mode='rating'">Beri rating</button>
        <button v-if="canCancel(selectedOrder)" class="op-btn cancel-trigger" @click="cancellation.open()">Batalkan Pesanan</button>
        <RouterLink v-if="validReceipt(selectedOrder)" class="op-btn view-receipt" :to="{path:orderPath(selectedOrder.id,'struk'),query:{demo:route.query.demo}}">Lihat Struk</RouterLink>
        <p v-else-if="selectedOrder.receipt" role="alert">Data pembayaran tidak cocok. Struk tidak tersedia.</p>
        <OrderActivity :events="selectedOrder.activity" />
      </div>

      <div v-if="mode === 'help'" class="customer-dialog-body customer-help">
        <details><summary>Penjemputan</summary><p>Buka detail pesanan aktif untuk melihat alamat dan jadwal jemput. Siapkan pakaian sesuai jenis layanan saat mitra tiba.</p></details>
        <details><summary>Harga dan pembayaran</summary><p>Harga final mengikuti hasil timbang. Pilih <strong>Minta tinjau ulang</strong> saat memeriksa harga jika berat atau totalnya berbeda dari yang kamu harapkan.</p></details>
        <details><summary>Kondisi pakaian</summary><p>Buka detail di riwayat, lalu catat nomor pesanan dan kondisi pakaian. Pelaporan ke tim bantuan belum tersedia di demo.</p></details>
      </div>
    </dialog>
    <CancelOrderDialog v-if="mode==='order'" ref="cancellation" :order="selectedOrder" @continue="router.push({path:orderPath($event,'batal'),query:{demo:route.query.demo,gagal:route.query.gagal}})"/>
  </div>
</template>
