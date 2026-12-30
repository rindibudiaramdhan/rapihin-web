<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import {
  Banknote, ChevronRight, CircleCheck, FileText, Headset, Info, Landmark, List,
  LockKeyhole, QrCode, Scale, ShieldCheck, UserCheck,
} from '@lucide/vue'
import { activeRole } from '../auth'
import CustomerSupport from './CustomerSupport.vue'

const { from, doc, demo } = useRoute().query
const dashboard = from === 'beranda'
const home = computed(() => dashboard ? (import.meta.env.MODE === 'auth' ? '/customer' : '/customer/beranda')
  : activeRole.value === 'customer' && demo === 'kosong' ? '/customer?demo=kosong'
  : activeRole.value ? '/' + activeRole.value
  : from === 'email' ? '/customer/login?method=email' : '/customer/login')
const filters = ['Semua Dokumen', 'Syarat & Ketentuan', 'Kebijakan Privasi']
const sections = [
  {
    id: 1, icon: UserCheck, label: 'Ketentuan Umum', title: 'Ketentuan Umum Pendaftaran Akun',
    intro: 'Selamat datang di Rapih.in! Untuk kelancaran layanan, perhatikan ketentuan pendaftaran akun berikut.',
    points: [
      ['Persyaratan usia', 'Anda harus berusia minimal 17 tahun atau memiliki izin orang tua atau wali yang sah untuk bertransaksi.'],
      ['Keakuratan data diri', 'Cantumkan nama lengkap dan nomor WhatsApp aktif agar mitra dapat menghubungi Anda saat pemesanan.'],
      ['Alamat pemesanan', 'Sertakan titik alamat dan patokan rumah yang jelas agar mitra dapat tiba tepat waktu.'],
    ],
  },
  {
    id: 2, icon: Scale, label: 'Layanan & Penimbangan', title: 'Layanan Transparan',
    intro: 'Anda dapat memeriksa berat pakaian dan biaya layanan sebelum membayar.',
    points: [
      ['', 'Mitra mencatat jumlah potongan pakaian dan kondisi khusus seperti noda atau kancing longgar bersama Anda.'],
      ['', 'Anda menerima ringkasan berat dan estimasi biaya melalui aplikasi Rapih.in.'],
    ],
  },
  {
    id: 3, icon: Banknote, label: 'Pembayaran & Pembatalan', title: 'Pembayaran, Harga & Pembatalan Pesanan',
    intro: 'Pilih metode pembayaran yang sesuai untuk Anda.',
    points: [
      ['Pembatalan pesanan', 'Anda dapat membatalkan pesanan tanpa biaya selama mitra belum berangkat menuju lokasi pemesanan.'],
      ['', 'Harga yang ditampilkan di aplikasi sudah mencakup seluruh biaya.'],
    ],
  },
  {
    id: 4, icon: ShieldCheck, label: 'Jaminan & Klaim Pakaian', title: 'Jaminan Perawatan & Klaim Pakaian',
    intro: 'Setiap pakaian dirawat dengan standar setrika uap higienis. Periksa kembali kondisi dan jumlah pakaian saat diterima.',
    points: [
      ['Batas waktu pelaporan', 'Laporkan kerusakan atau selisih jumlah pakaian maksimal 1 × 24 jam setelah pengantaran.'],
      ['Prosedur klaim', 'Sertakan foto kondisi pakaian dan nomor pesanan melalui menu Bantuan atau WhatsApp resmi. Tim Rapih.in akan menindaklanjuti dalam waktu maksimal dua hari kerja.'],
    ],
  },
  {
    id: 5, icon: LockKeyhole, label: 'Kebijakan Privasi & Data Pribadi', title: 'Kebijakan Privasi & Keamanan Data Pribadi',
    intro: 'Rapih.in menjaga kerahasiaan data pribadi Anda.',
    points: [
      ['Tujuan penggunaan data', 'Nama lengkap, nomor WhatsApp dan alamat rumah hanya digunakan untuk penjemputan, pengantaran pakaian dan pemberitahuan status pesanan.'],
      ['Pembagian data', 'Rapih.in tidak menjual, menyewakan atau membagikan data pribadi kepada pihak ketiga di luar keperluan operasional pengantaran pesanan.'],
    ],
  },
]
const filter = ref(doc === 'privacy' ? 2 : doc === 'terms' ? 1 : 0)
const visible = computed(() => {
  if (filter.value === 1) return sections.filter(s => s.id < 5)
  if (filter.value === 2) return sections.filter(s => s.id === 5)
  return sections
})
const current = ref(visible.value[0].id)
const expanded = ref(false)

function selectFilter(index) {
  filter.value = index
  current.value = visible.value[0].id
}

async function jump(id) {
  expanded.value = false
  await nextTick()
  const target = document.getElementById(id)
  target.focus({ preventScroll: true })
  target.scrollIntoView({ block: 'start' })
}

function trackSection() {
  const articles = document.querySelectorAll('.policy article')
  const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2
  const active = [...articles].filter(el => el.getBoundingClientRect().top <= innerHeight * .35).at(-1)
  current.value = bottom ? visible.value.at(-1).id : Number(active?.dataset.id || visible.value[0].id)
}

onMounted(() => window.addEventListener('scroll', trackSection, { passive: true }))
onUnmounted(() => window.removeEventListener('scroll', trackSection))
</script>

<template>
  <div class="policy">
    <main>
      <nav aria-label="Jejak halaman">
        <RouterLink :to="home">{{ dashboard || activeRole ? 'Beranda' : 'Masuk' }}</RouterLink>
        <template v-if="from === 'register' && !activeRole">
          <ChevronRight /><RouterLink to="/customer/register">Registrasi</RouterLink>
        </template>
        <ChevronRight /><strong aria-current="page">Syarat &amp; Kebijakan</strong>
      </nav>
      <header>
        <div>
          <span><ShieldCheck /> Dokumen Pelanggan</span>
          <h1>Syarat &amp; Ketentuan serta Kebijakan Privasi Pelanggan</h1>
          <p>Terakhir diperbarui Desember 2026.</p>
        </div>
        <FileText />
      </header>
      <div class="columns">
        <aside>
          <h2><List /> Daftar Isi</h2>
          <button class="toggle" :aria-expanded="expanded" aria-controls="contents" @click="expanded = !expanded">
            <List /> Daftar Isi <ChevronRight />
          </button>
          <div id="contents" :class="{ expanded }">
            <button v-for="s in visible" :key="s.id" :aria-current="current === s.id ? 'location' : undefined"
              @click="jump('bagian-' + s.id)">
              <b>{{ s.id }}</b>{{ s.label }}
            </button>
          </div>
          <div id="support" tabindex="-1">
            <Headset /><CustomerSupport />
          </div>
        </aside>
        <div class="reading">
          <div role="group" aria-label="Pilih dokumen">
            <button v-for="(label, i) in filters" :key="label" :aria-pressed="filter === i" @click="selectFilter(i)">
              {{ label }}
            </button>
          </div>
          <template v-for="s in visible" :key="s.id">
            <h2 v-if="s.id === 1">Bagian I: Syarat &amp; Ketentuan Layanan</h2>
            <h2 v-if="s.id === 5">Bagian II: Kebijakan Privasi &amp; Keamanan Data</h2>
            <article :data-id="s.id" :aria-labelledby="'bagian-' + s.id">
              <component :is="s.icon" class="icon" />
              <div>
                <h3 :id="'bagian-' + s.id" tabindex="-1">{{ s.id }}. {{ s.title }}</h3>
                <p>{{ s.intro }}</p>
                <p v-if="s.id === 2" class="note">
                  <strong>Penimbangan ulang di lokasi.</strong> Saat tiba, mitra menimbang ulang pakaian di depan Anda dengan timbangan digital.
                </p>
                <div v-if="s.id === 3" class="payments">
                  <div><QrCode /><strong>QRIS</strong>Instan &amp; praktis</div>
                  <div><Landmark /><strong>Transfer Bank</strong>Virtual Account</div>
                </div>
                <ul>
                  <li v-for="[title, text] in s.points" :key="text">
                    <CircleCheck /><div><strong v-if="title">{{ title }}. </strong>{{ text }}</div>
                  </li>
                </ul>
                <p v-if="s.id === 5">
                  Jika Anda mengizinkan Deteksi Lokasi, koordinat perangkat dikirim ke Photon (Komoot)
                  untuk mencari alamat terdekat menggunakan data dari
                  <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>.
                </p>
                <div v-if="s.id === 5" class="privacy note">
                  <Info /><p>Anda dapat memperbarui atau meminta penghapusan data akun melalui pengaturan profil atau layanan pelanggan.</p>
                </div>
              </div>
            </article>
          </template>
          <p class="demo"><strong>Privasi akun.</strong> Jangan bagikan kode OTP Anda. Keluar dari akun setelah menggunakan perangkat bersama.</p>
        </div>
      </div>
    </main>
    <footer>
      <span>© 2026 Rapih.in. All rights reserved.</span>
      <RouterLink :to="home">{{ dashboard || activeRole ? 'Beranda' : 'Kembali ke login' }}</RouterLink>
      <button @click="jump('support')">Bantuan</button>
      <button @click="selectFilter(1); jump('bagian-1')">Syarat &amp; Ketentuan</button>
    </footer>
  </div>
</template>

<style scoped src="./policy.css"></style>
