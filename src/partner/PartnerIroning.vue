<script setup>
import { onUnmounted, ref, computed } from 'vue'
import { Camera, Timer, Shirt } from '@lucide/vue'
import { money, services, unitOf, deliveryFee } from '../orders'

const emit = defineEmits(['finish'])
const dialog = ref()
const result = ref('')
function contact() {
  result.value = ''
  dialog.value.showModal()
}
const finishing = ref(false)
function finish() {
  if (finishing.value || done.value !== steps.length) return
  finishing.value = true
  emit('finish', props.order, elapsed.value)
}
const props = defineProps({ order: Object, dashboard: Object, warning: String })
const order = props.order
const service = services.find(item => item.id === order?.serviceId)
const steps = [
  ['Penyortiran pakaian & cek noda', 'Pakaian telah dipilah berdasarkan jenis kain dan warna.'],
  ['Penyetrikaan · ' + order?.perfume, 'Gunakan suhu sesuai label kain dan ikuti pilihan pewangi pelanggan.'],
  ['Pelipatan rapi & pengemasan plastik pelindung', 'Lipat dan kemas pakaian dalam plastik bersih berlabel #' + order?.id + '.'],
]
const sample = order?.id === 'RPH-1043'
const done = ref(sample ? 1 : 0)
function checkStep(i, event) {
  if (i === done.value && event.target.checked) done.value++
  else if (i === done.value - 1 && !event.target.checked) done.value--
  event.target.checked = i < done.value
}
const started = Date.now() - (sample ? 1456 : 0) * 1000
const now = ref(Date.now())
const clock = setInterval(() => { now.value = Date.now() }, 1000)
const elapsed = computed(() => Math.max(0, Math.floor((now.value - started) / 1000)))
const duration = computed(() => {
  const seconds = elapsed.value
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map(n => String(n).padStart(2, '0')).join(':')
})

const picker = ref()
const photo = ref('')
const error = ref('')
const notes = ref('')
function clearPhoto() {
  if (photo.value) URL.revokeObjectURL(photo.value)
  photo.value = ''
  error.value = ''
}
function choosePhoto(event) {
  const file = event.target.files[0]
  if (!file) return
  event.target.value = ''
  clearPhoto()
  if (!['image/jpeg','image/png'].includes(file.type) || file.size > 5000000) {
    error.value = 'Pilih JPG atau PNG berukuran maksimal 5 MB.'
    return
  }
  photo.value = URL.createObjectURL(file)
}
function invalidPhoto() {
  clearPhoto()
  error.value = 'Foto tidak dapat dibaca.'
}
onUnmounted(() => {
  clearInterval(clock)
  clearPhoto()
})
</script>

<template>
  <main class="ironing">
    <nav><RouterLink :to="dashboard">Manajemen Pesanan</RouterLink>
      <template v-if="order"> › Pesanan #{{ order.id }} › <b>Sedang Setrika</b></template>
    </nav>
    <p v-if="warning" role="alert">{{ warning }}</p>
    <section v-if="!order" role="status">Pesanan tidak ditemukan atau status sudah berubah. Kembali ke Manajemen Pesanan.</section>
    <template v-else>
      <section class="hero">
        <div><h1>Sedang Setrika Pakaian #{{ order.id }}</h1>
          <p>Pantau progres penyetrikaan dan selesaikan pesanan jika pakaian sudah rapi dan siap antar.</p>
        </div>
        <strong>Sedang Setrika</strong>
      </section>
      <div class="columns">
        <section class="work">
          <section>
            <header>
              <Shirt class="icon"/>
              <div><h2>Progres Pengerjaan Setrika</h2>Centang setiap tahapan yang telah diselesaikan</div>
              <div class="timer"><Timer :size="19"/><div>Durasi Berjalan<output>{{ duration }}</output></div></div>
            </header>
            <label v-for="([title, hint], i) in steps" :key="i"
              :class="i < done ? 'finished' : i === done ? 'current' : ''">
              <input type="checkbox" :checked="i < done" :disabled="i !== done && i !== done - 1"
                @change="checkStep(i, $event)">
              <span><em>{{ i < done ? '✓ Selesai' : i === done ? 'Dalam Proses' : 'Menunggu' }}</em>
                <h3>{{ i + 1 }}. {{ title }}</h3>{{ hint }}</span>
            </label>
          </section>
          <section>
            <h2>Dokumentasi &amp; Catatan Pengerjaan</h2>
            <div class="draft">
              <div><h3>Foto Hasil Setrika (Opsional)</h3>
                <input hidden type="file" ref="picker" accept="image/png,image/jpeg" @change="choosePhoto">
                <template v-if="photo">
                  <img :src="photo" alt="Pratinjau hasil setrika" @error="invalidPhoto">
                  <button @click="clearPhoto">Hapus foto</button>
                </template>
                <button v-else class="photo" @click="picker.click()"><Camera class="icon"/>Unggah foto pakaian rapi<small>JPG atau PNG, maks. 5 MB</small></button>
                <p v-if="error" role="alert">{{ error }}</p>
              </div>
              <div><h3>Catatan Pengerjaan</h3>
                <textarea aria-label="Catatan Pengerjaan" v-model="notes" placeholder="Contoh: Kerah kemeja putih sudah disetrika rapi."></textarea>
              </div>
            </div>
            <small>Progres, foto dan catatan hanya untuk demo dan hilang saat keluar atau memuat ulang.</small>
          </section>
        </section>
        <section class="summary">
          <h2>Ringkasan Pelanggan &amp; Biaya</h2>
          <div class="customer"><h3>{{ order.customer }}</h3><b>08xx-xxxx-xxxx</b><p>{{ order.address }}</p></div>
          <dl>
            <div><dt>{{ unitOf(order) === 'kg' ? 'Berat' : 'Jumlah' }} Aktual</dt><dd>{{ order.actual }} {{ unitOf(order) }}</dd></div>
            <div v-if="service"><dt>Tarif {{ service.name }}</dt><dd>{{ money(service.rate) }}/{{ unitOf(order) }}</dd></div>
            <div><dt>Ongkir</dt><dd>{{ money(deliveryFee) }}</dd></div>
            <div class="total"><dt>Total Biaya Aktual</dt><dd>{{ money(order.total) }}</dd></div>
          </dl>
          <button class="finish" :disabled="finishing || done !== steps.length" @click="finish">Selesai Setrika</button>
          <button @click="contact">Hubungi Pelanggan</button>
          <dialog ref="dialog" aria-labelledby="contact-title">
            <h2 id="contact-title">Hubungi Pelanggan · Simulasi</h2>
            <p>Pesanan #{{ order.id }} sedang disetrika. Tidak ada pesan yang dikirim.</p>
            <p role="status">{{ result }}</p>
            <template v-if="!result">
              <button @click="result = 'Simulasi berhasil'">Simulasikan berhasil</button>
              <button @click="result = 'Simulasi gagal'">Simulasikan gagal</button>
            </template>
            <button v-if="result === 'Simulasi gagal'" @click="result = ''">Coba lagi</button>
            <button @click="dialog.close()">Tutup</button>
          </dialog>
        </section>
      </div>
    </template>
    <footer>© 2026 Rapih.in <RouterLink :to="dashboard">Manajemen Pesanan</RouterLink></footer>
  </main>
</template>

<style scoped>
.ironing { width:min(1216px, 100% - 64px); margin:auto; font-size:13px }
nav,footer,.hero,header,.timer,dl div,label { display:flex; align-items:center; gap:12px }
nav,footer { min-height:76px; flex-wrap:wrap }
footer { margin-top:72px; border-top:1px solid var(--line); justify-content:space-between }
a,b,output,.total dd { color:#00766b }
section { padding:32px; background:white; border:1px solid var(--line); border-radius:12px; box-shadow:0 2px 5px #233e6608; min-width:0 }
.hero { min-height:145px; justify-content:space-between; margin-bottom:24px }
h1,h2,h3,p,dd { margin:0 }
h1 { font-size:24px; margin-bottom:8px }
h2 { font-size:17px }
h3,dd { font-size:14px; font-weight:700 }
.hero p,.summary { font-size:15px }
strong,em { font-style:normal; font-weight:700; padding:5px 15px; background:#e5fffc; color:#00695e; border-radius:30px; flex:none }
.columns,.draft { display:grid; grid-template-columns:minmax(0,699fr) minmax(0,493fr); gap:24px; align-items:start }
.work { display:grid; gap:20px; padding-bottom:20px }
.work section { padding:24px }
header { min-height:85px; padding-bottom:20px; border-bottom:1px solid #edf0f6; margin-bottom:24px }
.icon,.timer { padding:12px; background:#e5fffc; color:#00776d; border-radius:12px }
.icon { width:48px; height:48px; flex:none }
.timer { margin-left:auto; font-size:11px; border:1px solid #cce5ff; padding:8px 15px; min-width:156px }
output { display:block; font-variant-numeric:tabular-nums; font-size:18px }
label { align-items:start; padding:16px; border:1px solid var(--line); border-radius:12px; margin-top:14px; min-height:98px }
label span { flex:1 }
label h3 { margin:2px 0 5px }
input { width:24px; height:24px; margin:2px; accent-color:#006c49; flex:none }
em { float:right; margin-left:8px; background:#eaedff; color:#41496a; font-size:11px; padding:4px 12px }
.finished { background:#e2fef1; border-color:#97d7c2; min-height:80px }
.finished em { background:#6cf8bb; color:#00543b }
.current { background:#f5faff; border:2px solid var(--blue) }
.current em { background:#cce5ff; color:var(--blue) }
.draft { grid-template-columns:1fr 1fr; margin-top:16px }
button,textarea { width:100%; border:1px solid #bfc7d2; border-radius:9px; background:white; color:inherit; font:inherit; padding:12px }
button { font-weight:650; min-height:48px }
.photo,textarea { height:168px; margin-top:10px; border-radius:12px }
.photo { display:grid; place-items:center; align-content:center; gap:8px; border:2px dashed #bfc7d2; background:#f8f9ff }
textarea { resize:vertical }
.customer { background:#f2f3ff; border-radius:12px; padding:16px; margin-top:24px; line-height:1.75 }
dl { margin:0 8% 36px }
dl div { justify-content:space-between; padding:10px 0 }
dd { text-align:right }
.total { padding:30px 0 18px; margin-top:4px; border-top:1px solid var(--line); font-weight:700 }
.total dd { font-size:24px }
.finish { background:#16b8a6; color:#062d31; border:0; min-height:52px; margin-bottom:24px }
img { display:block; width:100%; height:120px; object-fit:contain }
[role=alert] { color:#a12223 }
button:enabled,input:enabled { cursor:pointer }
.finish:disabled { background:#bceae5; color:#365954; cursor:not-allowed }
dialog { margin:auto; width:min(420px,92vw); border:none; border-radius:16px; padding:24px; color:inherit }
dialog::backdrop { background:#151f3970 }
dialog p,dialog button { margin-top:12px }
.summary { padding-bottom:64px }
@media(max-width:1050px){
 .ironing { width:calc(100% - 32px) }
 section,.work section { padding:16px }
 header,.hero { flex-wrap:wrap }
 .draft { grid-template-columns:1fr }
 dl { margin:0 0 20px }
 .columns { gap:12px }
 em { float:none; display:inline-block; margin:0 }
}
@media(max-width:767px){
 .columns { grid-template-columns:100% }
 h1 { font-size:20px }
 nav { gap:5px }
 footer { margin-top:24px }
}
</style>
