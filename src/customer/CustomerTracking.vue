<script setup>
import {computed,ref,watch} from 'vue'
import {useRoute} from 'vue-router'
import {Scale,Truck,Headphones,MessageCircle,Receipt,Check,MapPin,Shirt} from '@lucide/vue'
import {formatWib,money,unitOf,amountOf,serviceName,services,deliveryFee,orderStates} from '../orders'
import {useOrderPage} from './useOrderPage'
import OrderLayout from './OrderLayout.vue'
const {order:o,list,warning,link}=useOrderPage()
const route=useRoute()
const weighing=computed(()=>route.query.demo==='menimbang' && o.value?.id==='RPH-1041' &&
 o.value.status==='pickup' && unitOf(o.value)==='kg' && o.value.actual==null && o.value.total==null)
const currentStep=computed(()=>weighing.value ? 2 : 1)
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
 <div class="pair" :class="{panel:weighing}"><h1>Pesanan #{{o.id}}</h1><strong class="tint mint">{{weighing ? 'Sedang Menimbang' : 'Mitra Dalam Perjalanan'}}</strong></div>
 <div class="two" :class="{weighing}">
 <section class="panel stack"><h2><Scale v-if="weighing"/><Truck v-else/>Lacak Pesanan</h2>
 <p v-if="weighing" class="tint">Mitra sedang menimbang pakaian Anda. Setelah selesai, Anda bisa meninjau berat dan harga akhir.</p>
 <p v-else>Mitra sedang menuju alamat penjemputan. Siapkan pakaian untuk diserahkan.</p>
 <ol class="tracking"><li v-for="(s,i) in steps" :key="s" :aria-current="i===currentStep?'step':null">
 <span><Check v-if="i<currentStep" :size="18"/><template v-else>{{i+1}}</template></span>
 <div>{{weighing && i===2 ? 'Sedang Menimbang' : s}}<small v-if="times[i]">{{times[i]}}</small></div></li></ol>
 </section>
 <section class="panel stack"><h2><Shirt/>Detail Pesanan</h2>
 <dl class="facts"><div><dt>Layanan</dt><dd>{{serviceName(o)}}</dd></div>
 <div v-if="weighing"><dt>Estimasi {{amountOf(o)}} kg × {{money(services.find(service=>service.id===o.serviceId)?.rate)}}/kg</dt><dd>{{money(o.estimate-deliveryFee)}}</dd></div>
 <div v-else><dt>Estimasi {{amountOf(o)}} {{unitOf(o)}}</dt><dd>{{money(o.estimate-deliveryFee)}}</dd></div>
 <div><dt>Antar-jemput</dt><dd>{{money(deliveryFee)}}</dd></div>
 <div><dt>Pewangi</dt><dd>{{o.perfume||'—'}}</dd></div><div><dt>Catatan</dt><dd>{{o.note||'Tidak ada catatan'}}</dd></div></dl>
 <div class="tint mint pair">Estimasi total<strong>{{money(o.estimate)}}</strong></div>
 <p v-if="weighing">Berat aktual dan harga akhir menunggu hasil penimbangan.</p>
 <template v-else>
 <p>Harga final menunggu pemeriksaan Mitra. {{unitOf(o)==='kg'?'Minimum tagihan 1 kg.':''}}</p>
 <div class="pair"><button class="op-btn" @click="contact('CS')"><Headphones/>Hubungi CS</button><button class="op-btn" disabled><Receipt/>Struk belum tersedia</button></div>
 </template>
 </section>
 <template v-if="!weighing">
 <section class="panel stack"><h2><MapPin/>Alamat Penjemputan</h2><strong>{{o.customer}} {{o.phone}}</strong><p>{{o.address}}</p><p>{{o.day}} · {{o.slot}} WIB</p></section>
 <section class="panel stack"><h2>Informasi Mitra</h2><strong>{{o.partnerName||'Kontak Mitra belum tersedia'}}</strong><p>{{o.plate}}</p>
 <button class="op-btn main" :disabled="!o.partnerName" @click="$router.push(link('chat'))"><MessageCircle/>Hubungi Mitra</button></section>
 </template>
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
.tracking li:has(~ [aria-current])::before,.tracking li:has(~ [aria-current]) span,.tracking li[aria-current] span{background:#00796d;color:white}
.tracking li[aria-current]{font-weight:700;color:#00796d}
.tracking span{border-radius:50%;width:32px;height:32px;background:#edf1fa;display:grid;place-items:center;flex:none}
.tracking small{display:block;font-weight:400}
.panel{align-content:start}
.weighing h2 svg{color:#00796d}
.weighing .mint strong{color:#00675e;font-size:22px}
.weighing + .op-btn:focus-visible{outline:3px solid #00796d}
@media(min-width:1024px){
 .order-page .two.weighing{grid-template-columns:minmax(0,699fr) minmax(0,493fr);align-items:start}
 .weighing .panel{padding:32px}
}
</style>
