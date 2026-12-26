<script setup>
import { nextTick, onUnmounted, reactive, ref } from 'vue'
import { MessageSquareText, Mail, Phone, Clock, ChevronDown, Headset, SendHorizontal } from '@lucide/vue'
import OrderLayout from './OrderLayout.vue'
const questions = [
  ['Cara kerja penimbangan ulang di lokasi', 'Mitra Rapih.in membawa timbangan digital terkalibrasi saat penjemputan. Pakaian Anda akan ditimbang langsung di depan Anda dan rincian berat serta biaya total akan diperbarui di aplikasi sebelum proses setrika dimulai.'],
  ['Kebijakan pembatalan gratis', 'Di demo, buka detail pesanan dan pilih Batalkan Pesanan jika tombol masih tersedia sebelum penjemputan.'],
  ['Metode pembayaran yang tersedia', 'Di demo, pilih QRIS atau transfer bank setelah menyetujui rincian harga.'],
  ['Prosedur klaim garansi pakaian 24 jam', 'Contoh pelaporan dalam 24 jam: catat nomor pesanan, siapkan foto kondisi pakaian dan pilih kategori Klaim pada formulir bantuan.']
]
const fail = ref(false)
const contact = ref('')
function simulate(channel) {
  contact.value = channel + (fail.value ? ' · Simulasi gagal, coba lagi.' : ' · Simulasi berhasil, tidak ada kontak nyata.')
}
const blank = {category:'',orderId:'',name:'',phone:'',description:''}
const form = reactive({...blank})
const errors = ref({})
const busy = ref(false)
const result = ref('')
let timer
onUnmounted(() => clearTimeout(timer))
async function submit(event) {
  if (busy.value) return
  result.value = ''
  const issues = {}
  if (!form.category) issues.category = 'Pilih kategori kendala.'
  if (!form.name.trim()) issues.name = 'Masukkan nama lengkap.'
  if (!/^\d{10,15}$/.test(form.phone.trim())) issues.phone = 'Gunakan 10 sampai 15 digit.'
  if (!form.description.trim()) issues.description = 'Ceritakan kendala Anda.'
  errors.value = issues
  if (Object.keys(issues).length) {
    const element = event.currentTarget
    await nextTick()
    element.querySelector('[aria-invalid=true]').focus()
    return
  }
  busy.value = true
  const failed = fail.value
  timer = setTimeout(() => {
    busy.value = false
    result.value = failed ? 'Simulasi gagal, coba lagi.' : 'Simulasi selesai, pesan tidak dikirim.'
    if (!failed) Object.assign(form, blank)
  }, 500)
}
</script>

<template>
  <OrderLayout class="help-page" trail="Bantuan & CS" create>
    <h1>Pusat Bantuan &amp; Layanan Pelanggan</h1>
    <p>Ada kendala dengan pesanan Anda? Kami siap membantu setiap hari pukul 07.00–21.00 WIB.</p>
    <div class="help-grid">
      <div class="channels">
        <h2>Saluran Kontak Cepat</h2>
        <div class="panel whatsapp">
          <i><MessageSquareText /></i>
          <div><h3>Chat WhatsApp Resmi</h3>
            <strong>● Respon tercepat &lt; 5 menit</strong>
            <p>Terhubung langsung dengan tim CS Rapih.in untuk bantuan instan.</p>
          </div>
          <button @click="simulate('WhatsApp')"><MessageSquareText :size="16"/> Chat via WhatsApp</button>
        </div>
        <div class="alternatives">
          <button class="panel" @click="simulate('Telepon')">
            <i><Phone/></i><span>Telepon Layanan Pelanggan<b>021–500–XXX</b></span>
            <small><Clock :size="14"/> Jam operasional 07.00–21.00 WIB</small>
          </button>
          <button class="panel" @click="simulate('Email')">
            <i><Mail/></i><span>Email Dukungan<b>bantuan@example.invalid</b></span>
            <small><Mail :size="14"/> Untuk keluhan &amp; dokumen resmi</small>
          </button>
        </div>
        <label class="scenario-label"><input class="scenario" type="checkbox" v-model="fail"> Demo kontak dan pesan · Simulasikan gagal</label>
        <p role="status" v-if="contact">{{ contact }}</p>
        <h2>Pertanyaan Umum (FAQ) <small>4 topik populer</small></h2>
        <details v-for="([question,answer],index) in questions" :key="question" name="faq" :open="index===0">
          <summary>{{ question }}<ChevronDown :size="18"/></summary>
          <p>{{ answer }}</p>
        </details>
      </div>
      <form class="panel report-form" novalidate @submit.prevent="submit">
        <h2><i><Headset/></i>Kirim Pesan ke Tim CS</h2>
        <p>Isi formulir di bawah ini untuk simulasi pelaporan. Gunakan data contoh saja.</p>
        <fieldset :disabled="busy">
          <label>Kategori Kendala
            <select v-model="form.category" required :aria-invalid="!!errors.category" aria-describedby="category-error">
              <option value="" disabled>Pilih kategori kendala...</option>
              <option v-for="item in ['Pesanan','Pembayaran','Klaim','Lainnya']" :key="item">{{ item }}</option>
            </select>
            <small id="category-error">{{ errors.category }}</small>
          </label>
          <label>Nomor Pesanan (Opsional)
            <input v-model.trim="form.orderId" placeholder="Contoh: #RPN-1043">
          </label>
          <div>
            <label>Nama Lengkap
              <input v-model="form.name" required placeholder="Masukkan nama Anda" :aria-invalid="!!errors.name" aria-describedby="name-error">
              <small id="name-error">{{ errors.name }}</small>
            </label>
            <label>Nomor WhatsApp
              <input type="tel" v-model="form.phone" required placeholder="0812xxxx" :aria-invalid="!!errors.phone" aria-describedby="phone-error">
              <small id="phone-error">{{ errors.phone }}</small>
            </label>
          </div>
          <label>Deskripsi Kendala
            <textarea v-model="form.description" required placeholder="Ceritakan kendala Anda secara singkat..." :aria-invalid="!!errors.description" aria-describedby="desc-error"/>
            <small id="desc-error">{{ errors.description }}</small>
          </label>
          <button>{{ busy ? 'Mengirim…' : 'Kirim Pesan ke CS' }} <SendHorizontal :size="18"/></button>
        </fieldset>
        <p role="status" v-if="result">{{ result }}</p>
      </form>
    </div>
  </OrderLayout>
</template>

<style scoped>
.help-page :deep(.account-trail){margin-bottom:0}
.help-page :deep([aria-current=page]){color:#00796d;font-weight:700}
.help-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:32px;margin-top:40px}
@media(max-width:899px){.help-grid{grid-template-columns:minmax(0,1fr)}}
.channels h2{font-size:20px;display:flex;align-items:center;justify-content:space-between;margin-bottom:16px}
.channels h3{font-size:17px;margin-bottom:5px}
.channels small,.channels p,.scenario-label{font-size:13px;font-weight:500}
.channels .panel{padding:20px;display:flex;gap:12px;align-items:flex-start;text-align:left;font-weight:600}
.channels i{width:48px;height:48px;display:grid;place-items:center;background:#e5fffc;color:#00796d;border-radius:12px;flex:none}
.whatsapp{min-height:136px}
.whatsapp strong{display:inline-block;font-size:12px;color:#064533;padding:2px 10px;border-radius:20px;background:#6cf8bb}
.whatsapp p{margin-top:5px}
.whatsapp button,.channels small,.scenario-label{display:flex;gap:6px;align-items:center}
.whatsapp button{background:#006c49;color:white;border:none;align-self:center;border-radius:8px;white-space:nowrap;padding:12px 16px;font-weight:600;min-height:44px}
.alternatives{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-top:16px}
.alternatives button{flex-wrap:wrap;align-content:space-between;min-height:169px;font:inherit;color:inherit}
.alternatives span{flex:1;min-width:120px;font-size:16px}
.alternatives b{display:block;margin-top:8px;color:#00796d;overflow-wrap:anywhere;font-weight:600}
.alternatives small{width:100%;font-size:12px}
.scenario-label{margin:12px 0 20px}
.channels [role=status]{margin-bottom:16px;color:#006194}
details{border-radius:12px;background:white;margin-bottom:12px;box-shadow:0 3px 12px #001d3110}
summary{display:flex;justify-content:space-between;gap:8px;padding:18px;cursor:pointer;font-weight:700}
summary svg{flex:none;color:#006194}
details[open] svg{transform:rotate(180deg)}
.channels details p{font-size:15px;padding:0 18px 18px}
@media(max-width:1160px){.whatsapp{flex-wrap:wrap}.whatsapp div{flex:1;min-width:150px}}
@media(max-width:600px){.alternatives{grid-template-columns:1fr}.channels h2{flex-wrap:wrap;gap:4px}}
.help-grid .report-form{align-self:start;padding:32px}
.report-form i{display:grid;place-items:center;background:#e5fffc;color:#00796d;width:40px;height:40px;border-radius:10px}
.report-form p{margin-top:12px}
fieldset{border:none;padding:0;margin:30px 0 0;display:grid;gap:24px;min-width:0;grid-template-columns:minmax(0,1fr)}
fieldset div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
fieldset label{font-size:14px;font-weight:700;min-width:0}
fieldset :is(input,textarea,select){display:block;border:1px solid #bfc7d2;border-radius:8px;padding:14px 16px;margin-top:8px;width:100%;min-height:52px;background:white;color:inherit;line-height:1.5;font-family:inherit;font-size:15px;font-weight:500}
fieldset textarea{min-height:122px;resize:vertical}
fieldset small{color:#a11b35}
fieldset [aria-invalid=true]{border-color:#a11b35}
fieldset button{display:flex;align-items:center;justify-content:center;gap:10px;border:0;background:#007c71;color:white;border-radius:8px;min-height:52px;font-size:16px;font-weight:700}
@media(max-width:600px){.help-grid .report-form{padding:16px}fieldset div{grid-template-columns:minmax(0,1fr);gap:24px}}
.scenario-label input.scenario{width:16px;height:16px;flex:none;accent-color:#00796d}
.help-page :deep(main.account-main:focus){outline:none}
</style>
