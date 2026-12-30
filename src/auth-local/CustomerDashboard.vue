<script setup>
import { computed, nextTick, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowRight, Check } from '@lucide/vue'
import CustomerHeader from '../customer/CustomerHeader.vue'
import CustomerHero from '../customer/CustomerHero.vue'
import CustomerActiveOrder from '../customer/CustomerActiveOrder.vue'
import CustomerServices from '../customer/CustomerServices.vue'
import CustomerSupport from '../customer/CustomerSupport.vue'
import { money } from '../orders'
import Profile from './Profile.vue'
import Checkout from './Checkout.vue'

defineProps({ name: String, busy: Boolean, error: String })
defineEmits(['logout'])
const route = useRoute()
const router = useRouter()
const addresses = ref(null)
const checkout = ref()
const all = computed(() => route.hash === '#pesanan-aktif')
const panel = computed(() => ['#profil', '#pesanan', '#bantuan'].includes(route.hash) ? route.hash : '')
const columns = ['ID Pesanan', 'Tanggal', 'Layanan', 'Berat / Jumlah', 'Total Harga', 'Status', 'Aksi']
const date = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta', day: '2-digit', month: 'short', year: 'numeric',
})
const orders = computed(() => (checkout.value?.list ?? []).map(item => {
  const quote = item.quotes.at(-1)
  const pcs = item.unit !== 'kg'
  const quantity = value => (pcs ? Number(value) : value / 1000).toLocaleString('id-ID')
  return {
    id: item.code, status: item.status, service: item.name,
    active: !['delivered', 'cancelled'].includes(item.status),
    label: item.status === 'ironing' ? 'Sedang Disetrika' : checkout.value.status[item.status],
    date: date.format(new Date(item.history[0]?.at ?? item.start)),
    unit: pcs ? 'pcs' : 'kg', quantity: quantity(item.amount),
    actual: quote && quantity(quote.amount), total: quote?.total ?? item.estimate,
    estimated: quote?.decision !== 'approved',
    timing: item.status === 'ironing' ? 'Estimasi selesai menunggu konfirmasi mitra' : '',
  }
}))
const featured = computed(() => orders.value.find(item => item.active))

async function show(hash = '', target = hash.slice(1) || 'beranda') {
  await router.replace({ hash })
  await nextTick()
  const element = document.getElementById(target)
  element?.focus({ preventScroll: true })
  element?.scrollIntoView({ block: 'start' })
}
function history() {
  show('#pesanan-aktif')
}
function createOrder() {
  if (!addresses.value?.some(item => item.active)) return show('#profil')
  checkout.value.startOrder()
  show('#pesanan')
}
</script>

<template>
  <div id="beranda" tabindex="-1" class="customer-home dashboard">
    <CustomerHeader backend :name="name" :busy="busy" @logout="$emit('logout')" @profile="show('#profil')">
      <div class="brand-space" aria-hidden="true"></div>
      <nav class="customer-nav" aria-label="Navigasi beranda">
        <button :aria-current="!route.hash ? 'page' : null" @click="show()">Beranda</button>
        <button :aria-current="route.hash.startsWith('#pesanan') ? 'page' : null" @click="history">Pesanan Saya</button>
        <button :aria-current="panel === '#bantuan' ? 'page' : null" @click="show('#bantuan')">Bantuan</button>
      </nav>
    </CustomerHeader>
    <main class="customer-content">
      <p v-if="error" role="alert">{{ error }}</p>
      <button v-if="panel" class="sheet-btn back" @click="show()">Kembali ke Beranda</button>
      <template v-if="!panel">
        <div class="customer-overview">
          <CustomerHero :first-name="name.trim().split(/\s+/)[0]" @create="createOrder" />
          <section v-if="!addresses || checkout?.error || (!orders.length && checkout?.busy)" class="account-card panel">
            <h2>Pesanan aktif saat ini</h2>
            <button v-if="checkout?.error" class="sheet-btn" @click="show('#pesanan')">Periksa pesanan</button>
            <button v-else-if="!addresses" class="sheet-btn" @click="show('#profil')">Periksa profil dan alamat</button>
            <p v-else role="status">Memuat pesanan…</p>
          </section>
          <CustomerActiveOrder v-else :order="featured" :label="featured?.label"
            @open="show('#pesanan', 'order-' + featured.id)" @create="createOrder" />
        </div>
        <CustomerServices :price="checkout?.rate ? money(checkout.rate) + ' / kg' : 'Tarif sesuai wilayah'" />
        <section id="pesanan-aktif" tabindex="-1" class="home-section">
          <div class="orders-heading">
            <div><h2>Riwayat Pesanan Anda</h2><p>Semua pesanan layanan Anda terekap di sini</p></div>
            <button v-if="orders.length" class="history-toggle" @click="show('#pesanan')">
              Lihat Semua Pesanan <ArrowRight :size="15" />
            </button>
          </div>
          <div class="order-sheet">
            <table v-if="orders.length" aria-label="Riwayat pesanan">
              <thead><tr><th v-for="col in columns" :key="col" scope="col">{{ col }}</th></tr></thead>
              <tbody>
                <tr v-for="item in all ? orders : orders.slice(0, 3)" :key="item.id">
                  <td :data-label="columns[0]"><button class="order-link" @click="show('#pesanan', 'order-' + item.id)">#{{ item.id }}</button></td>
                  <td :data-label="columns[1]">{{ item.date }}</td>
                  <td :data-label="columns[2]">{{ item.service }}</td>
                  <td :data-label="columns[3]">{{ item.actual ?? item.quantity }} {{ item.unit }}</td>
                  <td :data-label="columns[4]">
                    <template v-if="item.status !== 'cancelled'"><small v-if="item.estimated">Estimasi</small>{{ money(item.total) }}</template>
                    <template v-else>—</template>
                  </td>
                  <td :data-label="columns[5]"><span class="order-status" :class="{finished: item.status === 'delivered'}">
                    <Check v-if="item.status === 'delivered'" :size="14" />{{ item.label }}
                  </span></td>
                  <td :data-label="columns[6]">
                    <button v-if="item.status === 'delivered'" class="sheet-btn" @click="createOrder">Pesan Lagi</button>
                    <button v-else class="sheet-btn" :class="{accent:item.active}" @click="show('#pesanan', 'order-' + item.id)">
                      {{ item.active ? 'Lacak' : 'Detail' }}
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
            <p v-else-if="checkout?.error || !addresses" class="no-orders">Riwayat belum dapat dimuat</p>
            <p v-else class="no-orders">{{ checkout?.busy ? 'Memuat riwayat…' : 'Belum ada riwayat pesanan' }}</p>
          </div>
        </section>
      </template>
      <section v-show="panel === '#profil'" id="profil" tabindex="-1" class="account-card panel">
        <h2>Profil &amp; Alamat</h2>
        <p>Halo, {{ name }}!</p>
        <Profile role="customer" @addresses="addresses = $event" />
      </section>
      <section v-show="panel === '#pesanan'" id="pesanan" tabindex="-1" class="account-card panel">
        <Checkout v-if="addresses" ref="checkout" :addresses="addresses" />
        <button v-else class="sheet-btn" @click="show('#profil')">Periksa profil dan alamat</button>
      </section>
      <section v-if="panel === '#bantuan'" id="bantuan" tabindex="-1" class="account-card panel">
        <h2>Bantuan</h2>
        <p>Untuk menghubungi mitra atau melaporkan kendala, buka rincian pesanan Anda.</p>
        <CustomerSupport />
        <button class="sheet-btn" @click="show('#pesanan')">Buka pesanan</button>
      </section>
    </main>
    <footer class="account-footer"><div>
      <span>© 2026 Rapih.in. All Right Reserved</span>
      <nav aria-label="Navigasi bawah">
        <button @click="show()">Beranda</button>
        <button @click="history">Pesanan Saya</button>
        <button @click="show('#bantuan')">Bantuan</button>
        <RouterLink to="/customer/syarat-kebijakan?doc=terms&from=beranda">Syarat &amp; Ketentuan</RouterLink>
      </nav>
    </div></footer>
  </div>
</template>

<style scoped>
.dashboard { display: flex; flex-direction: column; font-weight: 500; }
.customer-content { flex: 1; }
.brand-space { width: 64px; }
.dashboard :deep(.customer-action), .sheet-btn.accent { background: var(--customer-accent); }
.dashboard :deep(.customer-action:hover), .sheet-btn.accent:hover { background: var(--customer-link); }
.dashboard :deep(.customer-header .profile-link) { padding-inline: 18px; }
.dashboard :deep(.customer-profile-name) { display: block; max-width: 34vw; }
.dashboard :deep(.customer-summary p svg) { color: var(--customer-accent); }
.dashboard :deep(.care-grid strong) { font-weight: 500; }
.order-sheet td:nth-child(5) { font-weight: 600; }
.order-sheet :is(td, th):last-child { text-align: center; }
.dashboard :deep(.summary-facts span), .history-toggle, .account-footer button:first-child { color: var(--customer-link); }
.history-toggle { font-size: 16px; font-weight: 500; }
.account-footer a { color: inherit; text-decoration: none; }
.account-footer a:hover { text-decoration: underline; }
.panel { padding: clamp(16px, 3vw, 32px); min-width: 0; line-height: 1.6; }
.panel :deep(.checkout) { margin: 0; padding: 0; border: 0; }
.panel > button { margin-top: 12px; }
.back, [role=alert] { margin-bottom: 16px; }
[role=alert] { color: #a32828; }
[tabindex="-1"]:focus { outline: none; }
@media (min-width: 1024px) {
  .order-sheet table { table-layout: fixed; }
  th:nth-child(3) { width: 20%; }
  th:last-child { width: 14%; }
}
</style>
