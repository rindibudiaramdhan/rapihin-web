<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { order } from '../api/auth'
import Pricing from './Pricing.vue'
import { defineAsyncComponent } from 'vue'
import Quality from './Quality.vue'
import Conversation from './Conversation.vue'
import { isoDay } from '../orders'

const Payment = import.meta.env.DEV && import.meta.env.MODE === 'test'
  ? defineAsyncComponent(() => import('../../tests/integration/Payment.vue')) : null

const props = defineProps({ addresses: Array })
const catalog = ref({ services: [], perfumes: [], slots: [] })
const addresses = computed(() => props.addresses.filter(a => a.active))
const address = ref('')
const services = computed(() => {
  const area = addresses.value.find(a => a.id === address.value)?.area
  return catalog.value.services.filter(s => s.area === area)
})
const tariff = ref('')
const service = computed(() => services.value.find(s => s.id === tariff.value))
const kg = computed(() => service.value?.unit === 'kg')
const amount = ref(1)
const perfume = ref('')
const day = ref(isoDay(1))
const slot = ref('')
const list = ref([])
const review = ref(null)
const cancel = ref('')
const open = ref(false)
function startOrder() {
  if (busy.value || !catalog.value.services.length || open.value) return
  open.value = true
  note.value = ''
}
const busy = ref(false)
const error = ref('')
const note = ref('')
const rupiah = value => 'Rp' + BigInt(value).toLocaleString('id-ID')
const date = value => new Date(value).toLocaleString('id-ID', {
  timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short',
})
const status = { requested: 'Menunggu mitra', accepted: 'Diterima mitra', cancelled: 'Dibatalkan',
  pickup: 'Dalam penjemputan', review: 'Tinjau harga', disputed: 'Diminta timbang ulang', payment: 'Menunggu pembayaran', paid: 'Lunas (simulasi)',
  ironing: 'Sedang disetrika', ready: 'Siap diantar', returning: 'Dalam pengantaran', delivered: 'Selesai' }
const slotLabel = value => value + '–' + String(Number(value.slice(0,2)) + 3) + ':00 WIB'
const rate = computed(() => services.value.find(s => s.code === 'daily' && s.unit === 'kg')?.rate)
defineExpose({ startOrder, list, rate, status, error, busy })

watch(addresses, rows => { address.value = rows[0]?.id ?? '' }, { immediate: true })
watch(services, rows => { tariff.value = rows[0]?.id ?? '' }, { immediate: true })
watch(tariff, () => { amount.value = 1 })
watch([addresses, address, tariff, amount, perfume, day, slot], () => { review.value = null })

async function run(action) {
  if (busy.value) return
  busy.value = true
  note.value = error.value = ''
  try {
    await action()
  } catch (e) {
    if (e.status === 409) {
      review.value = null
      error.value = 'Data berubah. Muat ulang dan periksa kembali pesanan.'
    } else if (e.status === 400) {
      error.value = 'Periksa jumlah, wilayah, dan jam jemput. Pilih slot yang belum dimulai.'
    } else {
      if ([401,403].includes(e.status)) list.value = []
      error.value = 'Periksa koneksi dan sesi. Periksa riwayat sebelum membuat pesanan baru.'
    }
  } finally {
    busy.value = false
  }
}

async function load() {
  list.value = await order('list')
  catalog.value = await order('catalog')
  perfume.value = catalog.value.perfumes[0]?.id
  slot.value = catalog.value.slots[0]
}
let timer
function refreshOrders() {
  return run(async () => { list.value = await order('list') })
}
onMounted(() => {
  run(load)
  timer = setInterval(() => {
    if (!document.hidden && !open.value && !error.value && list.value.some(i => !['cancelled','delivered'].includes(i.status))) refreshOrders()
  }, 15000)
})
onUnmounted(() => clearInterval(timer))

function estimate() {
  run(async () => {
    const data = { address: address.value, tariff: tariff.value, perfume: perfume.value,
      slot: slot.value, day: day.value, amount: kg.value ? amount.value * 1000 : amount.value }
    const quote = await order('estimate', data)
    review.value = { quote, payload: { ...data, fingerprint: quote.fingerprint, key: crypto.randomUUID() } }
  })
}

function confirmOrder() {
  run(async () => {
    // Keep the same payload on a transport failure so retrying is safe.
    const { code } = await order('create', review.value.payload)
    review.value = null
    open.value = false
    note.value = 'Pesanan ' + code + ' tercatat.'
    list.value = await order('list')
  })
}

function cancelOrder() {
  run(async () => {
    await order('cancel', { code: cancel.value })
    cancel.value = ''
    list.value = await order('list')
  })
}
</script>

<template>
  <section class="checkout" :aria-busy="busy">
    <h2>Pesanan saya</h2>
    <p v-if="!addresses.length">Tambahkan alamat di wilayah layanan untuk memesan.</p>
    <button v-else-if="!open" :disabled="busy || !catalog.services.length" @click="startOrder">Pesan setrika</button>
    <form v-if="open" @submit.prevent="estimate">
      <fieldset :disabled="busy || !!review">
        <label>Alamat jemput<select v-model="address" required>
          <option v-for="a in addresses" :key="a.id" :value="a.id">{{ a.label }} · {{ a.street }}, {{ a.name }}</option>
        </select></label>
        <label>Layanan<select v-model="tariff" required>
          <option v-for="s in services" :key="s.id" :value="s.id">{{ s.name }}</option>
        </select></label>
        <p v-if="service">{{ rupiah(service.rate) }}/{{ service.unit }} · Minimum tagihan {{ kg ? service.minimum / 1000 : service.minimum }} {{ service.unit }}</p>
        <p v-else>Belum ada tarif untuk wilayah ini.</p>
        <label>{{ kg ? 'Estimasi berat (kg)' : 'Jumlah potong' }}
          <input v-model.number="amount" type="number" required :min="kg ? 0.5 : 1"
            :max="kg ? 30 : 2147483647" :step="kg ? 0.1 : 1" />
        </label>
        <label>Parfum<select v-model="perfume" required>
          <option v-for="p in catalog.perfumes" :key="p.id" :value="p.id">{{ p.name }}</option>
        </select></label>
        <label>Tanggal jemput<input v-model="day" type="date" :min="isoDay()" required /></label>
        <label>Jam jemput<select v-model="slot" required>
          <option v-for="s in catalog.slots" :key="s" :value="s">{{ slotLabel(s) }}</option>
        </select></label>
      </fieldset>
      <template v-if="review">
        <div class="summary">
          <p>Jasa <b>{{ rupiah(review.quote.subtotal) }}</b></p>
          <p>Antar jemput <b>{{ rupiah(review.quote.delivery) }}</b></p>
          <p>Estimasi total <b>{{ rupiah(review.quote.total) }}</b></p>
          <small>Harga akhir mengikuti hasil pengukuran mitra.</small>
        </div>
        <button type="button" class="primary-action" :disabled="busy" @click="confirmOrder">Konfirmasi pesanan</button>
        <button type="button" :disabled="busy" @click="review = null">Ubah pilihan</button>
      </template>
      <template v-else>
        <button class="primary-action" :disabled="busy || !service">Hitung estimasi</button>
        <button type="button" :disabled="busy" @click="open = false">Tutup formulir</button>
      </template>
    </form>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="note" role="status">{{ note }}</p>
    <button v-if="list.length" :disabled="busy" @click="refreshOrders">Perbarui pesanan</button>
    <article v-for="item in list" :id="'order-' + item.code" :key="item.code" tabindex="-1">
      <strong>{{ item.name }} · {{ status[item.status] }}</strong>
      <p>{{ item.code }}</p>
      <p>{{ date(item.start) }} WIB · {{ item.address.area }}</p>
      <p>Estimasi {{ rupiah(item.estimate) }}</p>
      <Conversation v-if="item.assignment" :key="item.assignment" :code="item.code" :thread="item.assignment" />
      <div v-if="item.handover">
        <p>Diterima oleh {{ item.handover.recipient }}</p>
        <p>{{ date(item.handover.at) }} WIB</p>
        <p v-if="item.handover.note">{{ item.handover.note }}</p>
        <Quality :item="item" :disabled="busy" @refresh="refreshOrders" />
      </div>
      <details>
        <summary>Rincian dan riwayat</summary>
        <p>{{ item.unit === 'kg' ? item.amount / 1000 : item.amount }} {{ item.unit }} · {{ item.perfume }}</p>
        <p>{{ item.address.street }} · {{ item.address.recipient }}</p>
        <p v-for="event in item.history" :key="event.version">{{ date(event.at) }} WIB · {{ status[event.status] }}</p>
      </details>
      <Pricing v-if="item.quotes.length" :key="item.version" :item="item" :busy="busy" @refresh="refreshOrders" />
      <p v-if="!Payment && item.status === 'payment'">Pembayaran belum tersedia.</p>
      <Payment v-if="Payment && (item.status === 'payment' || item.payments.length)" :item="item" :busy="busy" @refresh="refreshOrders" />
      <template v-if="['requested','accepted'].includes(item.status)">
        <template v-if="cancel === item.code">
          <p>Batalkan pesanan ini?</p>
          <button :disabled="busy" @click="cancelOrder">Ya, batalkan</button>
          <button :disabled="busy" @click="cancel = ''">Kembali</button>
        </template>
        <button v-else :disabled="busy" @click="cancel = item.code">Batalkan pesanan</button>
      </template>
    </article>
  </section>
</template>

<style scoped>
.checkout, form, fieldset, label, article { display:grid; gap:10px; min-width:0; }
.checkout { border-top:1px solid var(--line); margin-top:12px; padding-top:14px; }
h2 { font-size:1.15rem; }
fieldset { margin:0; padding:0; border:0; }
label { font-weight:600; gap:5px; }
select, input, button { width:100%; min-width:0; font:inherit; font-weight:400; padding:10px;
  color:inherit; background:var(--field); border:1px solid var(--line); border-radius:10px; }
.summary, article { background:var(--field); padding:14px; border-radius:12px; }
.summary p { display:flex; justify-content:space-between; gap:8px; margin-bottom:6px; }
button, summary { cursor:pointer; color:var(--role-strong); font-weight:600; }
button { background:white; border-color:var(--role-strong); min-height:44px; }
.primary-action { background:var(--role-strong); color:white; }
button:disabled { opacity:.55; }
[role=alert] { color:#a32828; }
</style>
