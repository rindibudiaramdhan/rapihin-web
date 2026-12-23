<script setup>
import {computed,ref,onUnmounted,watchEffect} from 'vue'
import {useRoute,useRouter} from 'vue-router'
import {Clock,ShieldCheck,QrCode,Download} from '@lucide/vue'
import {money,serviceName,deliveryFee,amountOf,unitOf,formatDate} from '../orders'
import {useOrderPage} from './useOrderPage'
import {useDemoFailure} from './useCustomerProfile'
import {recordFailure,complete,session,payable,drawDemo} from './payment'
import OrderLayout from './OrderLayout.vue'

const store=useOrderPage()
const {order:o,list,warning,link}=store
const id=o.value?.id,total=o.value?.total
const now=ref(Date.now()),error=ref(''),success=ref(false),canvas=ref(),picker=ref()
const router=useRouter()
const va=useRoute().path.endsWith('transfer-bank')
const copied=ref(''),codeField=ref(),failCopy=useDemoFailure('salin')
const code=computed(()=> 'DEMO-VA-'+id?.slice(4)+(o.value?.session>1?'-'+o.value.session:''))
async function copyCode(){
 if(!valid.value||Date.now()>=deadline.value)return
 try{
  if(failCopy())throw Error()
  await navigator.clipboard.writeText(code.value)
  copied.value='Kode demo berhasil disalin.'
 }catch{
  copied.value='Gagal menyalin. Pilih kode dan salin secara manual.'
  codeField.value?.select()
 }
}
function change(m){
 picker.value.close()
 router.push(link(m==='QRIS'?'pembayaran/qris':'pembayaran/transfer-bank'))
}
const method=computed(()=>va?'Virtual Account':'QRIS')
const fail=useDemoFailure(va?'transfer':'qris'),failDownload=useDemoFailure('unduh')
if(payable(o.value)&&!Number.isFinite(o.value.deadline))session(store,id)
const deadline=ref(o.value?.deadline)
const valid=computed(()=>payable(o.value)&&o.value.total===total&&Number.isFinite(o.value.deadline)&&o.value.deadline===deadline.value)
const seconds=computed(()=>Math.max(0,Math.ceil((o.value?.deadline-now.value)/1000)))
const clock=computed(()=>[Math.floor(seconds.value/60),seconds.value%60].map(n=>String(n).padStart(2,'0')).join(':'))
const timer=setInterval(()=>now.value=Date.now(),250)
onUnmounted(()=>clearInterval(timer))
watchEffect(()=>{if(canvas.value)drawDemo(canvas.value,total)})
watchEffect(()=>{if(!valid.value)picker.value?.close()})
function renew(){session(store,id,true);deadline.value=o.value?.deadline;copied.value='';now.value=Date.now();error.value=''}
function download(){
 if(Date.now()>=o.value.deadline)return
 try{
  if(failDownload())throw Error()
  const a=document.createElement('a')
  a.download='QRIS-DEMO.png';a.href=canvas.value.toDataURL();a.click();error.value=''
 }catch{error.value='Unduhan gagal. Silakan coba lagi.'}
}
function confirm(simulate){
 if(!valid.value)return
 if(simulate||fail()||Date.now()>=deadline.value){
  if(recordFailure(store,id,total,deadline.value,method.value))router.replace(link('pembayaran/gagal'))
  else error.value='Data berubah. Periksa kembali pesanan.'
  return
 }
 success.value=complete(store,id,total,o.value.deadline,method.value)
 if(success.value)router.replace(link('pembayaran/berhasil'))
 else error.value='Data berubah. Periksa kembali pesanan.'
}
</script>
<template>
<OrderLayout trail="Konfirmasi Pembayaran">
<div class="stack payment-form">
 <p role="alert" v-if="warning">{{warning}}</p>
 <template v-if="valid">
 <h1>Konfirmasi Pembayaran</h1>
 <div class="split">
 <div class="stack">
 <section class="panel pair"><Clock/><strong>{{seconds?'Selesaikan pembayaran dalam':'Waktu pembayaran habis'}}</strong><time>{{clock}}</time>
 <span v-if="seconds<=60" role="status">{{seconds?'Kurang dari satu menit':'Perbarui sesi untuk membayar.'}}</span>
 <button class="op-btn" v-if="!seconds" @click="confirm(true)">Lihat alasan gagal</button>
 <button class="op-btn" v-if="!seconds" @click="renew">{{va?'Perbarui sesi':'Perbarui QR demo'}}</button></section>
 <section class="panel stack" :class="{transfer:va}">
 <div class="pair"><h2><QrCode/>{{method}}</h2><button class="op-btn" @click="picker.showModal()">Ganti Metode</button></div>
 <div v-if="!va" class="pay-guide">
 <div class="stack"><div class="qr"><strong>QRIS</strong><canvas width="480" height="480" ref="canvas" aria-label="Ilustrasi QR DEMO"/><strong>{{money(total)}}</strong></div>
 <button class="op-btn" :disabled="!seconds" @click="download"><Download/>Unduh Kode QR</button></div>
 <div class="stack"><h3>Cara Pembayaran</h3><ol><li>Pilih metode QRIS untuk simulasi.</li><li>Periksa nominal sesuai harga final.</li><li>Tekan Konfirmasi Pembayaran untuk menyelesaikan demo.</li></ol>
 <div class="wallets"><span v-for="w in ['GoPay','OVO','DANA','ShopeePay','Mobile Banking']" :key="w">{{w}}</span></div>
 <p>DEMO · Ilustrasi ini tidak dapat dipakai untuk membayar.</p></div>
 </div>
 <div v-else class="pay-guide">
 <div class="stack">
 <div class="stack tint"><strong>BRI Virtual Account</strong><span>Rapih.in</span>
 <label>Kode demo<input ref="codeField" readonly :value="code" :disabled="!seconds"/></label><strong>{{money(total)}}</strong></div>
 <button class="op-btn" :disabled="!seconds" @click="copyCode">Salin Nomor VA</button>
 <p role="status">{{copied}}</p></div>
 <div class="stack"><h3>Cara Pembayaran</h3><ol><li>Periksa ID dan nominal pesanan.</li><li>Salin kode Virtual Account demo.</li><li>Pastikan waktu belum habis.</li><li>Pilih Konfirmasi Pembayaran untuk simulasi.</li></ol>
 <strong class="tint mint">Simulasi · Jangan transfer uang</strong></div>
 </div>
 </section>
 <section class="panel stack"><h2>Ringkasan Pesanan</h2><strong>#{{id}} · {{serviceName(o)}}</strong><p>{{formatDate(o.day)}} · {{o.slot||'—'}} WIB</p><p>{{o.customer}} {{o.phone}}</p><p>{{o.address||'Alamat tidak tersedia'}}</p><p>Catatan · {{o.note||'Tidak ada catatan'}}</p></section>
 </div>
 <aside class="panel stack"><h2>Rincian Tagihan</h2>
 <div class="pair">Setrika · {{o.actual??amountOf(o)}} {{unitOf(o)}}<strong>{{money(total-deliveryFee)}}</strong></div>
 <div class="pair">Antar-jemput<strong>{{money(deliveryFee)}}</strong></div>
 <div class="pair tint mint">Total Pembayaran<strong>{{money(total)}}</strong></div>
 <p role="alert" v-if="error">{{error}}</p>
 <button class="op-btn main" :disabled="!seconds" @click="confirm(false)">Konfirmasi Pembayaran</button>
 <button class="op-btn" :disabled="!seconds" @click="confirm(true)">Simulasikan pembayaran gagal</button>
 <p><ShieldCheck/> Simulasi lokal tanpa transaksi nyata.</p></aside>
 </div>
 <dialog ref="picker" aria-label="Ganti Metode"><div class="stack"><h2>Ganti Metode</h2>
 <button class="op-btn" v-for="m in ['QRIS','Virtual Account']" :key="m" @click="change(m)">{{m}}</button>
 <button class="op-btn" @click="picker.close()">Kembali</button></div></dialog>
 </template>
 <h1 v-else role="status">{{success?'Pembayaran berhasil':'Pembayaran tidak tersedia atau data berubah. Periksa kembali pesanan.'}}</h1>
 <RouterLink class="op-btn back-orders" :to="list">Kembali ke Pesanan Saya</RouterLink>
</div>
</OrderLayout>
</template>
<style scoped>
time{color:#ba1a1a;font-size:26px;font-weight:bold;font-variant-numeric:tabular-nums}
.pay-guide{display:grid;grid-template-columns:240px minmax(0,1fr);align-items:center;gap:32px}
.qr{border:1px solid #d1d7df;border-radius:12px;display:grid;justify-items:center;align-content:center;gap:16px;min-height:310px;font-size:20px}
canvas{width:160px;height:160px}
ol{padding-left:20px;line-height:2}
.wallets{display:flex;gap:8px;flex-wrap:wrap}
.wallets span{background:#f2f3ff;border-radius:8px;padding:6px;font-size:13px}
@media(max-width:690px){.pay-guide{grid-template-columns:minmax(0,1fr)}}
@media(min-width:1024px){.transfer{min-height:506px;align-content:start}.transfer .pay-guide{grid-template-columns:287px minmax(0,1fr)}}
.transfer input{font-weight:bold;font-size:16px;padding:10px}
</style>
