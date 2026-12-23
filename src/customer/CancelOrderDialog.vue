<script setup>
import {ref,onUnmounted} from 'vue'
import {TriangleAlert} from '@lucide/vue'
import {canCancel} from '../orders'
import {useDemoFailure} from './useCustomerProfile'

const props=defineProps({order:Object})
const emit=defineEmits(['continue'])
const fail=useDemoFailure('popup')
const box=ref(),keep=ref(),next=ref(),id=ref(''),error=ref(''),busy=ref(false)
let timer
onUnmounted(()=>clearTimeout(timer))
function open(){
 if(!canCancel(props.order)||box.value.open)return
 id.value=props.order.id
 error.value=''
 box.value.showModal()
 keep.value.focus()
}
function proceed(){
 if(busy.value)return
 busy.value=true
 timer=setTimeout(()=>{
  busy.value=false
  if(props.order?.id!==id.value||!canCancel(props.order)){
   error.value='Pesanan telah berubah. Kembali ke daftar dan periksa status terbaru.'
   return
  }
  if(fail()){error.value='Form belum dapat dibuka. Silakan coba lagi.';return}
  box.value.close()
  emit('continue',id.value)
 },250)
}
defineExpose({open})
</script>
<template>
<dialog class="cancel-box" ref="box" aria-labelledby="cancel-title" aria-describedby="cancel-copy"
 @cancel="busy && $event.preventDefault()" @keydown.tab.prevent="($event.target===keep?next:keep).focus()">
 <span><TriangleAlert/></span>
 <h2 id="cancel-title">Batalkan pesanan #{{id}}?</h2>
 <p id="cancel-copy">Jika dibatalkan, pesanan ini tidak akan dilanjutkan. Anda perlu membuat pesanan baru jika berubah pikiran.</p>
 <p v-if="error" role="alert">{{error}}</p>
 <button class="op-btn" autofocus ref="keep" @click="!busy && box.close()">Pertahankan Pesanan</button>
 <button class="op-btn" ref="next" @click="proceed" :aria-disabled="busy">{{busy?'Membuka…':'Lanjut ke Form Batal'}}</button>
</dialog>
</template>
<style scoped>
.cancel-box{width:min(448px,94vw);padding:28px;border:0;border-radius:12px;background:white;color:#131b2e;text-align:center;overflow-wrap:anywhere}
.cancel-box::backdrop{background:rgba(255,255,255,.5)}
span{display:grid;place-items:center;width:56px;height:56px;border-radius:50%;background:#ffdad6;color:#ba1a1a;margin:0 auto 16px}
h2{font-size:20px;line-height:26px}
p{margin:12px 0;font-size:15px;line-height:23px}
[role=alert]{color:#ba1a1a}
button{width:100%;min-height:48px;margin-top:12px}
button:last-child{background:#ba1a1a;color:white;border-color:transparent}
</style>
