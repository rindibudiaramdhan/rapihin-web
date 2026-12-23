<script setup>
import {ref,onUnmounted,watch} from 'vue'
import {CircleX} from '@lucide/vue'
import {canCancel,formatDate,money,serviceName,amountOf,unitOf} from '../orders'
import {useOrderPage} from './useOrderPage'
import {useDemoFailure} from './useCustomerProfile'
import OrderLayout from './OrderLayout.vue'
const {order:o,transition,warning,list}=useOrderPage()
const reasons=['Ingin mengubah jadwal atau alamat penjemputan','Ingin mengganti metode pembayaran','Salah memilih jenis layanan setrika','Berubah pikiran / tidak jadi memesan','Lainnya']
const reason=ref(reasons[0]),note=ref(''),busy=ref(false),error=ref(''),success=ref('')
const fail=useDemoFailure('batal')
let timer
onUnmounted(()=>clearTimeout(timer))
watch(()=>o.value?.id,()=>{clearTimeout(timer);success.value='';busy.value=false;reason.value=reasons[0];note.value='';error.value=''})
function submit(){
 if(busy.value||!canCancel(o.value)||!reasons.includes(reason.value))return
 const {id,status}=o.value
 busy.value=true
 error.value=''
 timer=setTimeout(()=>{
  busy.value=false
  if(fail()){error.value='Pembatalan gagal. Silakan coba lagi.';return}
  if(transition(id,status,{status:'cancelled',reason:reason.value,cancelNote:note.value.trim()},'Customer'))success.value=id
  else error.value='Status berubah. Periksa kembali pesanan.'
 },350)
}
</script>
<template>
<OrderLayout trail="Batalkan Pesanan" create>
 <p v-if="warning" role="alert">{{warning}}</p>
 <div v-if="success||!canCancel(o)" class="panel stack">
 <h1 v-if="success" role="status">Pesanan {{success}} berhasil dibatalkan</h1>
 <h1 v-else role="alert">Pesanan tidak ditemukan atau sudah tidak dapat dibatalkan</h1>
 <RouterLink class="op-btn" :to="list">Kembali ke Pesanan Saya</RouterLink>
 </div>
 <div v-else class="split">
 <form class="panel stack cancel-form" @submit.prevent="submit">
 <div class="pair"><span class="op-icon"><CircleX/></span><h1>Batalkan Pesanan</h1></div>
 <p>Pilih alasan pembatalan pesanan Anda. Pesanan yang dibatalkan tidak dapat dilanjutkan.</p>
 <fieldset :disabled="busy"><legend>Alasan Pembatalan</legend>
 <label v-for="r in reasons" :key="r" class="choice"><input type="radio" name="reason" v-model="reason" :value="r" required/>{{r}}</label>
 </fieldset>
 <label>Catatan Tambahan (Opsional)<textarea v-model="note" :disabled="busy" maxlength="500" rows="4" placeholder="Tambahkan keterangan bila perlu"></textarea></label>
 <p role="alert" v-if="error">{{error}}</p>
 <div class="pair"><RouterLink :to="list" class="op-btn">Kembali</RouterLink><button class="op-btn" :disabled="busy">{{busy?'Membatalkan…':'Ya, Batalkan Pesanan'}}</button></div>
 </form>
 <aside class="panel stack"><h2>Ringkasan Pesanan</h2><strong>#{{o.id}}</strong>
 <p>{{serviceName(o)}} · {{amountOf(o)}} {{unitOf(o)}}</p>
 <p>{{formatDate(o.day)}} · {{o.slot||'—'}} WIB</p><p>{{o.address||'Alamat belum tersedia'}}</p>
 <div class="pair tint">Estimasi total<strong>{{money(o.estimate)}}</strong></div></aside>
 </div>
</OrderLayout>
</template>
<style scoped>
.cancel-form{padding:32px}
.cancel-form .pair{justify-content:start}
.op-icon{background:#ffdad6;color:#ba1a1a;width:44px;height:44px;border-radius:12px}
h1{font-size:24px}
fieldset{min-width:0;border:0;margin:0;padding:0}
legend{font-weight:bold}
.choice{min-height:56px;margin-top:12px}
textarea{margin-top:10px}
.op-btn{min-height:48px;flex:1 1 180px}
button{background:#ba1a1a;color:white;border:none}
@media(max-width:690px){.cancel-form{padding:16px}}
</style>
