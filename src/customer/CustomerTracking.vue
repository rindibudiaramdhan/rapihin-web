<script setup>
import {computed,ref,watch} from 'vue'
import {Truck,Headphones,MessageCircle,Receipt,Check,MapPin,Shirt} from '@lucide/vue'
import {formatWib,money,unitOf,amountOf,serviceName,deliveryFee,orderStates} from '../orders'
import {useOrderPage} from './useOrderPage'
import OrderLayout from './OrderLayout.vue'
const {order:o,list,warning,link}=useOrderPage()
const steps=['Pesanan Dibuat','Mitra Dalam Perjalanan','Pesanan Ditimbang','Sedang Disetrika','Pesanan Selesai']
const times=computed(()=>['Pesanan dibuat',orderStates.pickup.label].map(label=>{
 const at=o.value?.activity?.find(item=>item.label===label)?.at
 return at&&Number.isFinite(Date.parse(at))?formatWib(at):''
}))
const dialog=ref(),target=ref(''),result=ref('')
function contact(person){target.value=person;result.value='';dialog.value.showModal()}
watch(o,()=>dialog.value?.close())
</script>
<template>
<OrderLayout create :trail="o?.id||'Detail Pesanan'">
 <div class="stack">
 <p v-if="warning" role="alert">{{warning}}</p>
 <template v-if="o?.status==='pickup'">
 <div class="pair"><h1>Pesanan #{{o.id}}</h1><strong class="tint mint">Mitra Dalam Perjalanan</strong></div>
 <div class="two">
 <section class="panel stack"><h2><Truck/>Lacak Pesanan</h2>
 <p>Mitra sedang menuju alamat penjemputan. Siapkan pakaian untuk diserahkan.</p>
 <ol class="tracking"><li v-for="(s,i) in steps" :key="s" :aria-current="i===1?'step':null">
 <span><Check v-if="!i" :size="18"/><template v-else>{{i+1}}</template></span>
 <div>{{s}}<small v-if="times[i]">{{times[i]}}</small></div></li></ol>
 </section>
 <section class="panel stack"><h2><Shirt/>Detail Pesanan</h2>
 <dl class="facts"><div><dt>Layanan</dt><dd>{{serviceName(o)}}</dd></div>
 <div><dt>Estimasi {{amountOf(o)}} {{unitOf(o)}}</dt><dd>{{money(o.estimate-deliveryFee)}}</dd></div>
 <div><dt>Antar-jemput</dt><dd>{{money(deliveryFee)}}</dd></div>
 <div><dt>Pewangi</dt><dd>{{o.perfume||'—'}}</dd></div><div><dt>Catatan</dt><dd>{{o.note||'Tidak ada catatan'}}</dd></div></dl>
 <div class="tint mint pair">Estimasi total<strong>{{money(o.estimate)}}</strong></div>
 <p>Harga final menunggu pemeriksaan Mitra. {{unitOf(o)==='kg'?'Minimum tagihan 1 kg.':''}}</p>
 <div class="pair"><button class="op-btn" @click="contact('CS')"><Headphones/>Hubungi CS</button><button class="op-btn" disabled><Receipt/>Struk belum tersedia</button></div>
 </section>
 <section class="panel stack"><h2><MapPin/>Alamat Penjemputan</h2><strong>{{o.customer}} {{o.phone}}</strong><p>{{o.address}}</p><p>{{o.day}} · {{o.slot}} WIB</p></section>
 <section class="panel stack"><h2>Informasi Mitra</h2><strong>{{o.partnerName||'Kontak Mitra belum tersedia'}}</strong><p>{{o.plate}}</p>
 <button class="op-btn main" :disabled="!o.partnerName" @click="$router.push(link('chat'))"><MessageCircle/>Hubungi Mitra</button></section>
 </div>
 </template>
 <h1 v-else role="status">{{o?'Status pesanan '+o.id+' berubah. '+orderStates[o.status]?.label:'Pesanan tidak ditemukan'}}</h1>
 <RouterLink class="op-btn" :to="list">Kembali ke Pesanan Saya</RouterLink>
 </div>
 <dialog v-if="o?.status==='pickup'" ref="dialog" aria-label="Simulasi kontak">
 <div class="stack"><h2>Simulasi · Hubungi {{target}}</h2><p>Halo {{target}}, saya ingin menanyakan penjemputan pesanan {{o?.id}}.</p>
 <p v-if="result" role="status">{{result}}</p>
 <template v-else><button class="op-btn main" @click="result='Simulasi berhasil'">Simulasikan berhasil</button><button class="op-btn" @click="result='Simulasi gagal'">Simulasikan gagal</button></template>
 <button v-if="result==='Simulasi gagal'" class="op-btn" @click="result=''">Coba Lagi</button>
 <button class="op-btn" @click="dialog.close()">Tutup</button></div>
 </dialog>
</OrderLayout>
</template>
<style scoped>
.tracking{margin:0;padding:0;list-style:none}
.tracking li{display:flex;gap:16px;position:relative;color:#526273;min-height:64px}
.tracking li:last-child{min-height:32px}
.tracking li:not(:last-child)::before{content:'';position:absolute;left:15px;top:30px;bottom:0;width:2px;background:#d1d7df}
.tracking li:first-child::before,.tracking li:nth-child(-n+2) span{background:#00796d;color:white}
.tracking li:nth-child(2){font-weight:700;color:#00796d}
.tracking span{border-radius:50%;width:32px;height:32px;background:#edf1fa;display:grid;place-items:center;flex:none}
.tracking small{display:block;font-weight:400}
.panel{align-content:start}
</style>
