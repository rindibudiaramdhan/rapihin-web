<script setup>
import {computed,ref,onMounted} from 'vue'
import {CircleCheck,Receipt,Truck} from '@lucide/vue'
import {validReceipt} from './payment'
import {formatWib,money,formatDate,serviceName,orderStates} from '../orders'
import {useOrderPage} from './useOrderPage'
import OrderLayout from './OrderLayout.vue'
const {order:o,list,warning,link}=useOrderPage()
const r=computed(()=>validReceipt(o.value)?o.value.receipt:null)
const title=ref()
const steps=['Mitra menyetrika pakaian','Pakaian siap diantar kembali','Terima pakaian dan beri rating']
const current=computed(()=>['paid','ironing'].includes(o.value.status)?0:o.value.status==='delivered'?2:1)
onMounted(()=>title.value?.focus({preventScroll:true}))
</script>
<template>
<OrderLayout compact>
<div class="stack result-page success">
 <p v-if="warning" role="alert">{{warning}}</p>
 <template v-if="r">
 <div class="result-title"><span><CircleCheck :size="52"/></span>
 <h1 tabindex="-1" ref="title">Pembayaran Berhasil</h1>
 <p>Pembayaran simulasi untuk pesanan #{{r.id}} telah diterima.</p></div>
 <section class="panel stack">
 <div class="pair"><h2><Receipt/>Detail Pembayaran</h2><strong class="badge mint">Lunas · DEMO</strong></div>
 <div class="two">
 <div class="stack">
 <dl class="facts"><div><dt>ID Pesanan</dt><dd>{{r.id}}</dd></div><div><dt>Metode</dt><dd>{{r.method}}</dd></div>
 <div><dt>Waktu bayar</dt><dd>{{formatWib(r.at)}}</dd></div><div><dt>Layanan</dt><dd>{{serviceName(r)}} · {{r.actual}} {{r.unit}}</dd></div></dl>
 <div class="pair tint mint">Total Dibayar<strong>{{money(r.total)}}</strong></div>
 </div>
 <div class="stack"><h2><Truck/>Informasi Penjemputan</h2>
 <div class="tint"><strong>{{r.customer||'Penerima tidak tersedia'}} {{r.phone}}</strong><p>{{r.address||'Alamat tidak tersedia'}}</p></div>
 <div class="tint">{{formatDate(r.day)}} · {{r.slot||'—'}} WIB</div>
 <p>Tagihan mengikuti jumlah aktual yang Anda setujui.</p></div>
 </div></section>
 <section class="panel stack"><h2>Langkah Selanjutnya</h2><p role="status">{{orderStates[o.status].label}}</p>
 <ol><li class="tint" v-for="(s,i) in steps" :key="s" :aria-current="i===current?'step':null"><strong>{{i+1}}</strong>{{s}}</li></ol></section>
 <div class="result-actions">
 <RouterLink class="op-btn main" :to="{path:'/customer',query:{...list.query,lacak:o.id}}">Lacak Pesanan</RouterLink>
 <RouterLink class="op-btn view-receipt" :to="link('struk')">Lihat Struk</RouterLink>
 <RouterLink class="op-btn back-orders" :to="{...list,hash:''}">Kembali ke Beranda</RouterLink>
 </div>
 </template>
 <template v-else><h1>Data pembayaran tidak tersedia</h1><RouterLink class="op-btn" :to="list">Kembali ke Pesanan Saya</RouterLink></template>
</div>
</OrderLayout>
</template>
<style scoped>
.success ol{padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;line-height:1.6;list-style:none}
li{display:grid;justify-items:center;text-align:center;gap:16px}
li strong{display:grid;place-items:center;width:36px;height:36px;background:white;border-radius:50%}
li[aria-current]{background:#e5fffc;color:#00695f}
@media(max-width:767px){.success ol{grid-template-columns:1fr}}
</style>
