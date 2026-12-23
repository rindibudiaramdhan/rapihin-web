<script setup>
import {computed,reactive,ref,onUnmounted} from 'vue'
import {useRoute,useRouter} from 'vue-router'
import {Camera,MapPin,Landmark,QrCode,Shirt} from '@lucide/vue'
import OrderLayout from './OrderLayout.vue'
import {book,useDemoFailure} from './useCustomerProfile'
import {useOrders} from '../useOrders'
import {amountOf,appendOrderEvent,deliveryFee,isoDay,money,nextOrderId,quote,services,validAmount} from '../orders'
const route=useRoute(),router=useRouter()
const store=useOrders(route.query.demo==='kosong')
const old=store.orders.value.find(o=>o.id===route.query.ulang&&o.status==='delivered')
const choices=services.filter(s=>s.id!=='linen'||s.id===old?.serviceId)
const aromas=['Lavender Segar','Bunga Sakura','Blossom','Pewangi Sendiri']
if(old?.perfume&&!aromas.includes(old.perfume))aromas.push(old.perfume)
const schedule=['08:00–11:00','13:00–16:00','16:00–19:00']
const service=ref(choices.find(s=>s.id===old?.serviceId)||choices[0])
const unit=computed(()=>service.value.unit||'kg')
const amounts=reactive({kg:5,pcs:1})
if(old)amounts[unit.value]=old.actual??amountOf(old)
const valid=computed(()=>validAmount(unit.value,amounts[unit.value]))
const estimate=computed(()=>valid.value?quote(service.value.rate,amounts[unit.value]):0)
const primary=book.addresses.find(a=>a.id===book.primaryId)
const address=ref(old?null:primary),edit=ref({}),picker=ref()
const perfume=ref(old?.perfume||aromas[0]),day=ref(isoDay(1)),slot=ref(schedule[0]),note=ref(''),method=ref('QRIS')
const photo=ref(''),photoError=ref(''),photoBusy=ref(false),camera=ref(false),upload=ref(),photoButton=ref()
const busy=ref(false),error=ref(''),locationError=ref('')
const failLocation=useDemoFailure('lokasi'),failCamera=useDemoFailure('kamera'),fail=useDemoFailure('pesanan')
function step(delta){
 const kg=unit.value==='kg'
 amounts[unit.value]=Math.min(kg?30:Number.MAX_SAFE_INTEGER,Math.max(kg ? 0.5 : 1,Math.round(((Number(amounts[unit.value])||0)+delta)*10)/10))
}
function expired(s){
 const hour=Number(new Intl.DateTimeFormat('en-GB',{hour:'2-digit',timeZone:'Asia/Jakarta',hourCycle:'h23'}).format(new Date()))
 return day.value<isoDay() || (day.value===isoDay()&&hour>=Number(s.slice(0,2)))
}
function choose(){edit.value={...(address.value||primary)};picker.value.showModal()}
function locate(){
 if(failLocation()){locationError.value='Lokasi tidak ditemukan. Masukkan alamat secara manual.';return}
 locationError.value=''
 address.value={...primary,street:'Jl. Lokasi Demo 2',city:'Cilandak'}
}
let photoRequest=0
onUnmounted(()=>{photoRequest++})
async function pickPhoto(event) {
  const file = event.target.files[0]
  const request = ++photoRequest
  photo.value = ''
  photoError.value = ''
  photoBusy.value = false
  if (!file) return
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5_000_000) {
    event.target.value = ''
    photoError.value = 'Pilih foto JPG, PNG, atau WebP hingga 5 MB.'
    return
  }
  photoBusy.value = true
  let bitmap
  try {
    bitmap = await createImageBitmap(file)
    if (request !== photoRequest) return
    const scale = Math.min(1, 480 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    photo.value = canvas.toDataURL('image/jpeg', .76)
  } catch {
    if (request === photoRequest) {
      event.target.value = ''
      photoError.value = 'Foto belum bisa dibaca. Pilih file lain.'
    }
  } finally {
    bitmap?.close()
    if (request === photoRequest) photoBusy.value = false
  }
}


function removePhoto(){photoRequest++;photoBusy.value=false;photo.value='';upload.value.value='';photoError.value=''}
function take(){
 removePhoto()
 if(failCamera()){photoError.value='Kamera simulasi tidak tersedia. Silakan unggah foto.';return}
 camera.value=true
}
function usePicture(){
 const canvas=document.createElement('canvas')
 canvas.width=400;canvas.height=240
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#def3fb';ctx.fillRect(0,0,400,240)
 ctx.textAlign='center';ctx.font='100px "Segoe UI Emoji"';ctx.fillText('👕',200,135)
 ctx.font='bold 20px sans-serif';ctx.fillStyle='#144060';ctx.fillText('Pakaian contoh · DEMO',200,200)
 photo.value=canvas.toDataURL('image/jpeg',.8);camera.value=false
}
async function submit(){
 if(busy.value)return
 error.value=''
 if(!valid.value||!Number.isSafeInteger(estimate.value)){error.value='Periksa jumlah pakaian.';return}
 if(!photo.value||photoBusy.value){photoError.value='Tambahkan satu foto pakaian.';photoButton.value.focus();return}
 const a=address.value
 if(!a?.street?.trim()){locationError.value='Pilih alamat penjemputan.';choose();return}
 if(expired(slot.value)){error.value='Pilih jam penjemputan yang belum dimulai.';return}
 if(fail()){error.value='Pesanan gagal dibuat. Silakan coba lagi.';return}
 busy.value=true
 const id=store.update(current=>{
 const order={id:nextOrderId(current),serviceId:service.value.id,unit:unit.value,
 ...(unit.value==='kg'?{weight:amounts.kg}:{quantity:amounts.pcs}),perfume:perfume.value,
 customer:a.name,phone:a.phone,address:a.street.trim()+', '+a.city,area:a.city,day:day.value,slot:slot.value,
 note:note.value.trim(),photo:photo.value,preferredPayment:method.value,method:'',status:'requested',
 estimate:estimate.value,actual:null,total:null}
 appendOrderEvent(order,'Customer','Pesanan dibuat')
 current.unshift(order)
 return order.id
 })
 await router.replace({path:'/customer',query:{demo:route.query.demo,dibuat:id}})
}
</script>
<template>
<OrderLayout trail="Buat Pesanan">
<form class="stack create-order" @submit.prevent="submit">
 <section class="panel intro"><h1>Buat Pesanan Setrika Baru</h1><p>Mitra kami siap menjemput pakaian langsung ke rumah.</p></section>
 <section class="panel"><h2><i>1</i>Pilih Layanan Setrika *</h2>
  <label class="choice service" v-for="s in choices" :key="s.id">
   <span class="op-icon"><Shirt/></span><span>{{s.name}}<small>{{s.info}}</small></span><strong>{{money(s.rate)}} / {{s.unit||'kg'}}</strong>
   <input type="radio" name="service" :value="s" v-model="service"/>
  </label>
 </section>
 <section class="panel"><h2><i>2</i>{{unit==='kg'?'Perkiraan Berat':'Jumlah Potong'}} &amp; Pilihan Pewangi *</h2>
  <label for="amount">{{unit==='kg'?'Perkiraan Berat Pakaian':'Jumlah Pakaian'}}</label>
  <div class="options"><div class="stepper"><button type="button" aria-label="Kurangi" @click="step(-1)">−</button>
  <input id="amount" type="number" v-model.number="amounts[unit]" required :min="unit==='kg'?0.5:1" :max="unit==='kg'?30:undefined" :step="unit==='kg'?0.1:1"/>{{unit}}
  <button type="button" aria-label="Tambah" @click="step(1)">+</button></div>
  <small>{{unit==='kg'?'Berat aktual akan ditimbang ulang oleh mitra. Minimum tagihan 1 kg.':'Mitra akan memeriksa jumlah potong.'}}</small></div>
  <strong>Pilihan Aroma Pewangi</strong>
  <div class="options perfume"><label class="choice" v-for="p in aromas" :key="p"><input type="radio" name="perfume" :value="p" v-model="perfume"/>{{p}}{{p.includes('Sendiri')?'':' (Gratis)'}}</label></div>
 </section>
 <section class="panel"><h2><i>3</i>Foto Pakaian *</h2>
  <div class="photo-zone">
   <img v-if="photo" :src="photo" alt="Foto pakaian"/>
   <template v-else-if="camera"><span>👕 Kamera demo</span><button class="op-btn" type="button" @click="usePicture">Gunakan foto</button><button class="op-btn" type="button" @click="camera=false">Batal</button></template>
   <Camera v-else :size="32"/>
   <div class="options"><button type="button" ref="photoButton" class="op-btn" @click="take">{{photo||camera?'Ambil ulang':'Ambil foto demo'}}</button>
   <button type="button" class="op-btn" @click="upload.click()">Unggah foto</button>
   <button v-if="photo" type="button" class="op-btn" @click="removePhoto">Hapus foto</button></div>
   <input type="file" hidden ref="upload" accept="image/jpeg,image/png,image/webp" @change="camera=false;pickPhoto($event)"/>
   <small>JPG, PNG atau WebP hingga 5 MB</small><p v-if="photoError" role="alert">{{photoError}}</p>
  </div>
 </section>
 <section class="panel"><h2><i>4</i>Alamat Pelanggan *</h2>
  <div class="pair tint mint"><MapPin/><div class="recipient" v-if="address"><strong>{{address.name}}</strong> (+62 {{address.phone}})<br>{{address.street}}, {{address.city}}</div>
   <span v-else>Pilih alamat baru</span>
   <button class="op-btn" type="button" @click="choose">Ubah Alamat</button>
   <button class="op-btn" type="button" @click="locate">Gunakan Lokasi Saat Ini</button>
  </div><p role="alert" v-if="locationError">{{locationError}}</p>
  <div class="options"><label>Tanggal jemput<input type="date" :min="isoDay()" v-model="day" required/></label>
   <div><strong>Jam Pesanan (WIB)</strong><div class="options"><label class="choice" v-for="(s,i) in schedule" :key="s"><input type="radio" name="slot" v-model="slot" :value="s" :disabled="expired(s)"/><span>{{['Pagi','Siang','Sore'][i]}}<small>{{s}}</small></span></label></div></div>
  </div>
  <label>Catatan Tambahan untuk Mitra (Opsional)<textarea v-model="note" rows="3" maxlength="300" placeholder="Tulis catatan untuk mitra"></textarea></label>
 </section>
 <section class="panel"><h2><i>5</i>Metode Pembayaran *</h2>
  <div class="two"><label v-for="m in ['QRIS','Virtual Account']" :key="m" class="choice pay"><input type="radio" name="method" :value="m" v-model="method"/><component :is="m==='QRIS'?QrCode:Landmark"/>{{m==='QRIS'?m:'Transfer Bank'}}</label></div>
 </section>
 <div class="two">
  <section class="panel"><h2>Ringkasan Pesanan</h2>
   <dl class="facts"><div v-for="(value,label) in {'Nama Pelanggan':address?.name,Alamat:address?.street,Layanan:service.name,'Metode Pembayaran':method==='QRIS'?method:'Transfer Bank',Pewangi:perfume,Catatan:note}" :key="label"><dt>{{label}}</dt><dd>{{value||'—'}}</dd></div></dl>
  </section>
  <section class="panel"><h2>Estimasi Tagihan</h2>
   <div class="pair"><span>{{amounts[unit]}} {{unit}} × {{money(service.rate)}}</span><strong>{{valid?money(estimate-deliveryFee):'—'}}</strong></div>
   <div class="pair">Antar-jemput <strong>{{money(deliveryFee)}}</strong></div>
   <div class="customer-quote"><span>Estimasi total</span><strong>{{valid?money(estimate):'—'}}</strong></div>
   <p v-if="error" role="alert">{{error}}</p>
   <div class="pair"><RouterLink :to="{path:'/customer',query:{demo:route.query.demo}}">Batal</RouterLink><button class="op-btn main" :disabled="busy||photoBusy">Buat Pesanan</button></div>
  </section>
 </div>
</form>
<dialog ref="picker" aria-label="Pilih alamat">
 <form class="stack" @submit.prevent="address={...edit};locationError='';picker.close()">
 <h2>Pilih Alamat</h2>
 <div class="options"><button type="button" class="op-btn" v-for="a in book.addresses" :key="a.id" @click="edit={...a}">{{a.label}}</button></div>
 <label>Alamat penjemputan<textarea v-model.trim="edit.street" required maxlength="200" pattern=".*\S.*"></textarea></label>
 <div class="pair"><button class="op-btn" type="button" @click="picker.close()">Batal</button><button class="op-btn main" :disabled="!edit.street?.trim()">Gunakan alamat</button></div>
 </form>
</dialog>
</OrderLayout>
</template>
<style scoped>
.create-order .panel {display:grid;gap:16px;align-content:start}
.create-order .intro {padding:32px;gap:8px}
.intro h1 {margin:0}
.service {min-height:86px;font-size:18px;flex-wrap:wrap}
.service strong {margin-left:auto;font-size:16px}
.service small,.options small {display:block;font-size:14px;font-weight:500}
.options,.stepper,.photo-zone {display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.perfume {max-width:730px}
.stepper {background:#e5fffc;padding:5px;gap:5px;border-radius:12px}
.stepper button {background:white;border:0;border-radius:8px;width:40px;height:40px;font-size:20px}
.stepper #amount {padding:4px;text-align:center;width:70px;background:transparent;border:0;font-weight:700}
.photo-zone {min-height:194px;padding:18px;flex-direction:column;justify-content:center;border:2px dashed #b9b9bb;background:#f2f3ff;border-radius:10px}
.photo-zone img {max-width:100%;max-height:220px}
.recipient {margin-right:auto}
.pay {min-height:76px}
@media(max-width:690px){.create-order .intro{padding:16px}.service span:nth-child(2){width:100%}.create-order .panel{grid-template-columns:minmax(0,1fr)}}
</style>
