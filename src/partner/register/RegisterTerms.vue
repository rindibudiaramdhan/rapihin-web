<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import {
  ArrowLeft, ArrowRight, Banknote, Brush, CalendarClock, ChevronDown, CircleCheck,
  Clock, Flower2, Headset, History, Lightbulb, List, MessageSquareText, Percent,
  ReceiptText, Scale, ShieldCheck, Shirt, ShoppingBag, Truck, Wallet,
} from '@lucide/vue'

defineEmits(['back', 'help'])
const highlights = [
  [Banknote, 'Tanpa Biaya Pendaftaran', 'Pendaftaran mitra 100% gratis tanpa biaya langganan bulanan.'],
  [Wallet, 'Pencairan Dana Mingguan Transparan', 'Pendapatan bersih ditransfer otomatis setiap hari Jumat ke rekening Anda.'],
  [CircleCheck, 'Jaminan Standar Kualitas Uap & Kebersihan', 'Menjaga hasil setrika higienis, rapi, dan wangi sesuai pilihan pelanggan.'],
]
const sections = [
  {
    id: 'persyaratan', title: 'Ketentuan Umum & Persyaratan Mitra',
    intro: 'Untuk menjaga keandalan layanan bagi seluruh pelanggan, setiap mitra yang mendaftar sebagai Mitra Rapih.in wajib memenuhi persyaratan dasar berikut.',
    items: [
      [CircleCheck, 'Usia & Identitas Resmi', 'Pemilik atau penanggung jawab berusia minimal 21 tahun dan memiliki KTP yang masih berlaku.'],
      [CircleCheck, 'Kepemilikan Kendaraan', 'Memiliki kendaraan yang berfungsi baik dan aman, guna menunjang operasional yang baik.'],
      [CircleCheck, 'Kelengkapan Data WhatsApp & Rekening', 'Memiliki nomor WhatsApp aktif untuk koordinasi pesanan dan rekening bank atas nama pemilik/mitra untuk pencairan dana mingguan.'],
    ],
  },
  {
    id: 'kualitas', title: 'Standar Kualitas Setrika & Perawatan Pakaian',
    intro: 'Kualitas hasil setrika adalah inti kepercayaan pelanggan Rapih.in. Mitra wajib menerapkan standar perawatan berikut pada setiap pesanan.',
    items: [
      [Brush, 'Kebersihan Area Kerja', 'Meja setrika, alas kain, dan area penyimpanan pakaian jadi harus bebas dari debu, asap rokok, dan bau tidak sedap.'],
      [Flower2, 'Pewangi Sesuai Pilihan', 'Gunakan pewangi dan pelicin pakaian sesuai varian yang dipilih pelanggan di aplikasi (atau tanpa pewangi bila diminta).'],
      [Shirt, 'Pemisahan Bahan Sensitif', 'Pisahkan bahan sensitif seperti sutra, batik tulis, wol, atau pakaian berpayet, dan atur suhu uap rendah agar tidak rusak.'],
      [ShoppingBag, 'Hanger & Lipatan Rapi', 'Kemeja, jas, dan gaun wajib digantung menggunakan hanger serta dibungkus plastik pelindung. Pakaian harian dilipat rapi dan seragam.'],
    ],
  },
  {
    id: 'operasional', title: 'Penimbangan & Operasional Pesanan',
    items: [
      [Scale, 'Penimbangan Ulang Sesuai SOP', 'Mitra wajib menimbang ulang pakaian saat serah terima dari pelanggan menggunakan timbangan digital yang terkalibrasi.'],
      [History, 'Update Status Pesanan Tepat Waktu', 'Setiap perubahan status (Pesanan Diterima, Mitra Dalam Perjalanan, Sedang Disetrika, Selesai) harus segera diperbarui di aplikasi Rapih.in Mitra agar pelanggan mendapat notifikasi akurat.'],
      [Truck, 'Kewajiban Mitra Rapih.in', 'Pastikan paket pakaian sudah dikemas rapi sebelum diserahkan kepada pelanggan dan perbarui status di aplikasi.'],
    ],
  },
  {
    id: 'pembayaran', title: 'Sistem Pembayaran, Komisi & Pencairan Dana',
    intro: 'Rapih.in menerapkan sistem pembagian hasil yang adil dan dapat dipantau langsung melalui dashboard mitra.',
    items: [
      [ReceiptText, 'Perhitungan Pendapatan Per Kg / Satuan', 'Tarif dasar dihitung berdasarkan berat kilogram (kg) untuk pakaian reguler atau tarif satuan (pcs) untuk item khusus seperti jas, kebaya, dan sprei.'],
      [Percent, 'Transparansi Potongan Komisi Platform', 'Setiap transaksi dikenakan biaya layanan platform sebesar 12% untuk operasional aplikasi, promosi, dan sistem pembayaran. Rincian potongan tampil otomatis di setiap struk pesanan.'],
      [CalendarClock, 'Jadwal Pencairan Otomatis Setiap Hari Jumat', 'Seluruh saldo pendapatan bersih dari pesanan yang berstatus “Selesai” akan dicairkan secara otomatis setiap hari Jumat pukul 10.00–16.00 WIB ke rekening bank terdaftar tanpa biaya admin transfer.'],
    ],
  },
  {
    id: 'kemitraan', title: 'Kerusakan, Kehilangan & Pengakhiran Kemitraan',
    items: [
      [null, 'Penanganan Kerusakan atau Kehilangan', 'Apabila terjadi kerusakan akibat kelalaian proses setrika atau kehilangan pakaian selama berada di area kerja mitra, mitra wajib segera melapor melalui menu Bantuan Mitra. Nilai ganti rugi akan disesuaikan dengan kebijakan perlindungan pelanggan Rapih.in (maksimal 10× biaya jasa item terkait atau sesuai kesepakatan mediasi).'],
      [null, 'Pengakhiran Kemitraan', 'Mitra berhak mengakhiri kemitraan kapan saja setelah menyelesaikan seluruh pesanan yang sedang berjalan dan menerima pencairan dana terakhir. Rapih.in juga berhak menonaktifkan akun mitra apabila ditemukan pelanggaran berulang terhadap standar kualitas, kecurangan timbangan, atau keluhan pelanggan yang tidak ditindaklanjuti.'],
    ],
  },
]

const title = ref(null)
const active = ref(0)
const expanded = ref(false)
function trackSection() {
  const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2
  const index = sections.findLastIndex(({ id }) => document.getElementById(id).getBoundingClientRect().top <= 48)
  active.value = bottom ? sections.length - 1 : Math.max(0, index)
}
function jump(id) {
  const section = document.getElementById(id)
  section.focus({ preventScroll: true })
  section.scrollIntoView()
  trackSection()
}
onMounted(() => {
  title.value.focus({ preventScroll: true })
  window.scrollTo(0, 0)
  window.addEventListener('scroll', trackSection, { passive: true })
  window.addEventListener('resize', trackSection)
})
onUnmounted(() => {
  window.removeEventListener('scroll', trackSection)
  window.removeEventListener('resize', trackSection)
})
</script>

<template>
  <main class="terms">
    <header>
      <div class="wrap">
        <button class="back" @click="$emit('back')"><ArrowLeft :size="16" /> Kembali ke Pendaftaran</button>
        <span class="badge"><ShieldCheck :size="14" /> Draf Kemitraan</span>
        <h1 ref="title" tabindex="-1">Syarat &amp; Ketentuan Mitra Rapih.in</h1>
        <p>Panduan hak, kewajiban, standar kualitas, dan sistem pembayaran bagi mitra jasa setrika yang bergabung bersama Rapih.in.</p>
        <div class="date"><Clock :size="16" /> Terakhir diperbarui 14 Desember 2026</div>
      </div>
    </header>
    <div class="wrap layout">
      <aside>
        <nav aria-label="Daftar isi syarat kemitraan">
          <h2><List :size="18" /> Daftar Isi</h2>
          <button class="toggle" aria-controls="contents" :aria-expanded="expanded" @click="expanded = !expanded">
            <List :size="18" /> Daftar Isi <ChevronDown :size="18" />
          </button>
          <div id="contents" :class="{ expanded }">
            <a v-for="({ id, title: label }, i) in sections" :key="id" :href="'#' + id"
              :aria-current="active === i ? 'location' : undefined" @click.prevent="jump(id)">
              <span>{{ i + 1 }}</span>{{ label }}
            </a>
          </div>
        </nav>
        <div class="support">
          <MessageSquareText :size="44" />
          <h2>Butuh penjelasan lebih lanjut?</h2>
          <p>Tim dukungan kemitraan kami siap membantu menjelaskan poin perjanjian atau proses pendaftaran Mitra.</p>
          <button @click="$emit('help')"><Headset :size="18" /> Hubungi CS Mitra via WhatsApp</button>
        </div>
      </aside>
      <article>
        <div class="summary">
          <div class="lead">
            <Lightbulb :size="40" />
            <div><h2>Ringkasan Poin Penting</h2>Hal penting sebelum bergabung</div>
          </div>
          <div class="cards">
            <div v-for="[icon, label, text] in highlights" :key="label">
              <component :is="icon" :size="36" />
              <h3>{{ label }}</h3>{{ text }}
            </div>
          </div>
        </div>
        <section v-for="({ id, title: label, intro, items }, i) in sections" :id="id" :key="id" tabindex="-1">
          <h2><span>{{ i + 1 }}</span>{{ label }}</h2>
          <p v-if="intro">{{ intro }}</p>
          <div class="items">
            <div v-for="[icon, name, text] in items" :key="name">
              <component :is="icon" v-if="icon" :size="19" />
              <p><strong>{{ name }}</strong> {{ text }}</p>
            </div>
          </div>
        </section>
        <div class="finish">
          <div>
            <h2>Siap Bergabung Menjadi Mitra Rapih.in?</h2>
            <p>Dengan melanjutkan, Anda menyatakan telah membaca dan memahami seluruh ketentuan di atas.</p>
          </div>
          <button @click="$emit('back')">Saya Mengerti &amp; Kembali ke Pendaftaran <ArrowRight :size="18" /></button>
        </div>
      </article>
    </div>
  </main>
</template>

<style scoped>
.terms { background: #faf8ff; color: #404956; font-size: .9375rem; line-height: 1.47; font-weight: 500; overflow-wrap: anywhere; }
.wrap { width: min(1232px, 100% - 48px); margin: auto; }
h1, h2, h3, strong { color: #141c31; margin: 0; font-weight: 650; line-height: 1.35; }
h1, section h2 { font-weight: 750; letter-spacing: -.03em; }
h1 { font-size: 2.125rem; margin: 16px 0; }
h1:focus { outline: none; }
h2 { font-size: 1.125rem; }
h3 { font-size: 1rem; margin: 12px 0 4px; }
svg { color: #008c81; flex: none; }
button, a, .lead, section h2, nav h2 { display: flex; align-items: center; gap: 12px; }
button, a { color: #006c63; min-height: 44px; border: none; padding: 0; background: none; font-weight: 650; }
button:hover { text-decoration: underline; }
header { background: white; border-bottom: 1px solid #e2e6ef; padding: 64px 0; }
header .wrap { position: relative; }
.back { position: absolute; right: 0; top: -8px; font-size: .875rem; }
header p { font-size: 1.125rem; line-height: 1.55; max-width: 800px; }
.badge, .date { display: flex; align-items: center; width: fit-content; gap: 8px; background: #cbfffa; }
.badge { padding: 5px 14px; font-size: .75rem; border-radius: 22px; color: #006b63; }
.date { margin-top: 24px; padding: 8px 16px; border-radius: 8px; font-size: .875rem; font-weight: 600; }
.layout { display: grid; grid-template-columns: minmax(0, 2.085fr) minmax(0, 1fr); gap: 32px; align-items: start; padding: 48px 0 80px; }
aside { grid-column: 2; grid-row: 1; display: grid; gap: 24px; }
@media (min-height: 760px) and (min-width: 1024px) {
  aside { position: sticky; top: 16px; max-height: calc(100vh - 32px); overflow: auto; }
}
article { grid-column: 1; grid-row: 1; display: grid; gap: 32px; }
article > *, nav, .support, .cards > div { border: 1px solid #d8ddeb; background: white; border-radius: 12px; padding: 32px; box-shadow: 0 2px 10px #1924420a; }
nav, .support { padding: 24px; }
.toggle { display: none; }
#contents { display: grid; gap: 6px; margin-top: 16px; }
a { text-decoration: none; font-size: .875rem; padding: 8px 12px; font-weight: 550; color: inherit; border-radius: 8px; }
a:hover, a[aria-current] { background: #e3fffb; color: #006e65; }
a span, section span { display: grid; place-items: center; flex: none; background: #cbfffa; color: #007d74; width: 24px; height: 24px; border-radius: 6px; font-size: .75rem; }
a[aria-current] span, .lead svg { background: #00877d; color: white; }
.support > svg { background: #a6fbd7; padding: 10px; border-radius: 12px; margin-bottom: 12px; }
.support p { margin: 8px 0 20px; }
.support button, .finish button { background: #006d4f; padding: 12px 16px; border-radius: 8px; min-height: 48px; width: 100%; justify-content: center; color: white; font-size: .875rem; }
button svg { color: inherit; }
.summary { background: #e7fbfe; border-color: #a8dff2; font-size: .8125rem; line-height: 1.4; }
.lead { color: #006960; margin-bottom: 20px; }
.lead svg, .cards svg { border-radius: 8px; padding: 9px; }
.lead h2 { font-size: 1.25rem; }
.cards, .items { display: grid; gap: 16px; }
.cards { grid-template-columns: repeat(3, 1fr); }
.cards > div { padding: 16px; }
.cards svg { background: #d5fffb; display: block; }
section { display: grid; gap: 20px; scroll-margin-top: 20px; }
section h2 { font-size: 1.5rem; }
section span { width: 36px; height: 36px; font-size: 1.125rem; }
section > p { font-size: 1rem; line-height: 1.5; }
.items > div { display: flex; gap: 12px; }
.items svg { margin-top: 2px; }
strong { display: block; font-size: 1rem; }
#persyaratan strong, #kemitraan strong { display: inline; font-size: inherit; }
#persyaratan strong::after, #kemitraan strong::after { content: " —"; }
#kualitas .items { grid-template-columns: 1fr 1fr; }
#kualitas .items > div, #pembayaran .items > div { background: #f1f3ff; border-radius: 12px; padding: 16px; }
#kualitas .items > div { display: block; border: 1px solid #dce1f8; }
#kualitas svg { float: left; }
#kualitas strong { margin: 0 0 8px 30px; }
.finish { display: flex; gap: 12px; align-items: center; }
.finish button { width: auto; flex: none; background: #007e74; padding: 14px 24px; font-size: 1rem; box-shadow: 0 4px 10px #007e7426; }
@media (max-width: 1199px) {
  .finish { display: grid; }
  article > *, nav, .support { padding: 20px; }
}
@media (max-width: 1023px) {
  aside { display: contents; }
  .layout { grid-template-columns: minmax(0, 1fr); padding: 24px 0 40px; }
  article { grid-row: auto; }
  .support { order: 1; }
  nav { padding: 8px 16px; }
  nav h2, #contents:not(.expanded) { display: none; }
  .toggle { display: flex; width: 100%; }
  .toggle svg:last-child { margin-left: auto; }
  .toggle[aria-expanded=true] svg:last-child { transform: rotate(180deg); }
}
@media (max-width: 767px) {
  .terms, header p, .summary { font-size: 1rem; }
  .wrap { width: calc(100% - 32px); }
  header { padding: 8px 0 24px; }
  .back { position: static; margin-bottom: 12px; }
  h1 { font-size: 1.75rem; }
  .date { padding: 8px; font-size: .8125rem; }
  .layout, article, section { gap: 16px; }
  article > *, .support { padding: 16px; }
  .cards, #kualitas .items { grid-template-columns: 1fr; }
  section h2 { font-size: 1.25rem; align-items: start; }
  .finish button { padding: 14px 16px; }
}
</style>
