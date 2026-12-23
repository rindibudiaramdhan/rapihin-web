<script setup>
import {computed,ref} from 'vue'
import {Printer,ChevronRight} from '@lucide/vue'
import BrandMark from '../BrandMark.vue'
import {formatWib,money,deliveryFee,serviceName} from '../orders'
import {validReceipt} from './payment'
import {useOrderPage} from './useOrderPage'
import {useDemoFailure} from './useCustomerProfile'
import OrderLayout from './OrderLayout.vue'
const {order:o,list,warning}=useOrderPage()
const r=computed(()=>validReceipt(o.value)?o.value.receipt:null)
const back=computed(()=>({path:'/customer',query:{...list.query,lacak:o.value?.id}}))
const error=ref(false),fail=useDemoFailure('cetak')
function print(){
 if(!r.value)return
 error.value=false
 try{
  if(fail())throw Error()
  window.print()
 }catch{error.value=true}
}
</script>
<template>
<OrderLayout trail="Struk Pembayaran" compact>
 <template #crumb><template v-if="r"><RouterLink :to="back">{{r.id}}</RouterLink><ChevronRight :size="14"/></template></template>
 <p v-if="warning" role="alert">{{warning}}</p>
 <div v-if="r" class="receipt stack">
 <article class="panel stack invoice">
 <div class="pair"><BrandMark/><strong class="mint status">Lunas · DEMO</strong></div>
 <div><h1>Struk Pembayaran</h1><p>{{r.number}}</p></div>
 <div class="two">
 <section class="tint personal"><h2>Informasi Pelanggan</h2>
 <strong>{{r.customer||'Penerima tidak tersedia'}}</strong>
 <p>{{r.phone?'WhatsApp •••• '+String(r.phone).slice(-4):'Kontak tidak tersedia'}}</p><p>{{r.address||'Alamat tidak tersedia'}}</p></section>
 <section class="tint"><h2>Informasi Transaksi</h2><p>#{{r.id}}</p><p>{{formatWib(r.at)}}</p><p>{{r.method}}</p></section>
 </div>
 <h2>Rincian Pembayaran</h2>
 <table><thead><tr><th>Deskripsi Layanan</th><th>Subtotal</th></tr></thead>
 <tbody>
 <tr><td>{{serviceName(r)}}<br/>{{r.actual}} {{r.unit}} × {{money(r.rate)}}<small v-if="r.actual<1"> · Minimum 1 kg</small></td><td>{{money(r.total-deliveryFee)}}</td></tr>
 <tr><td>Pewangi · {{r.perfume||'—'}}</td><td>{{money(0)}}</td></tr>
 <tr><td>Antar-jemput</td><td>{{money(deliveryFee)}}</td></tr>
 <tr><td>Biaya layanan</td><td>{{money(0)}}</td></tr>
 </tbody>
 <tfoot><tr><th>Total Dibayar</th><th>{{money(r.total)}}</th></tr></tfoot></table>
 <p class="tint mint">DEMO · Bukti simulasi pembayaran Rapih.in. Tidak berlaku untuk transaksi nyata.</p>
 </article>
 <p v-if="error" role="alert">Cetak gagal dibuka. Silakan coba lagi.</p>
 <div class="result-actions"><button class="op-btn main" @click="print"><Printer/>{{error?'Coba lagi':'Unduh PDF / Cetak Struk'}}</button>
 <RouterLink class="op-btn" :to="back">Kembali ke Detail Pesanan</RouterLink></div>
 </div>
 <div v-else class="panel stack"><h1>Struk tidak tersedia</h1>
 <p role="alert">Data pembayaran belum lengkap atau tidak cocok.</p><RouterLink :to="list">Kembali ke Pesanan Saya</RouterLink></div>
</OrderLayout>
</template>
<style scoped>
.receipt{max-width:832px;margin:auto}
.receipt .invoice{padding:32px;border-top:8px solid #00796d}
.invoice .two{gap:32px}
.invoice .tint h2{margin-bottom:16px}
.invoice .tint p{margin-top:6px}
.status{padding:6px 14px;border-radius:24px;color:#00695f}
table{width:100%;border-collapse:collapse;text-align:left}
td,th{padding:16px 12px;border-bottom:1px solid #d7dee9}
tr>:last-child{text-align:right;white-space:nowrap;overflow-wrap:normal}
thead{background:#f2f3ff}
tfoot{color:#00695f;font-size:21px}
@media(max-width:690px){.receipt .invoice{padding:14px}.invoice table{font-size:13px}.invoice td,.invoice th{padding:12px 4px}.invoice tfoot{font-size:15px}}
</style>
<style>
@media print{
 @page{size:A4 portrait;margin:12mm}
 body:has(.receipt) :is(.customer-header,.account-footer,.account-trail,.result-actions,[role=alert],.personal){display:none!important}
 .order-page:has(.receipt),.order-page:has(.receipt) .account-main,.receipt .invoice{width:100%!important;max-width:none!important;margin:0!important;padding:0!important;min-height:0!important;background:white!important;box-shadow:none!important;border:0!important;font-size:11pt}
 .receipt .invoice .two{display:block}
 .receipt .invoice tr,.receipt .invoice section{break-inside:avoid}
 .receipt .invoice .tint{border:1px solid #888}
}
</style>
