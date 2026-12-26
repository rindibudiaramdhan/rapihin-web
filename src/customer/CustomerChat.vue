<script setup>
import { useDemoChat } from './useDemoChat'
import photo from '../design/layanan.jpg'
import { Camera, X, CheckCheck, SendHorizontal } from '@lucide/vue'
import { ref, watch, computed } from 'vue'
import { ChevronRight, User, ScrollText, CalendarDays, Shirt, MapPin, ShieldCheck } from '@lucide/vue'
import { unitOf, amountOf, serviceName, orderStates } from '../orders'
import { useOrderPage } from './useOrderPage'
import OrderLayout from './OrderLayout.vue'

const { order, link, list } = useOrderPage()
const available = computed(() => order.value?.status === 'pickup' && order.value.partnerName?.trim())
const { thread, send } = useDemoChat(order, available)
const log = ref()
const input = ref()
const picker = ref()
watch(thread, () => picker.value?.close())
watch(() => thread.value?.messages.length, () => {
  if (log.value) log.value.scrollTop = log.value.scrollHeight
}, { flush: 'post' })
function time(index) {
  const minute = 8 * 60 + (index ? 21 + index : 20)
  return String(Math.floor(minute / 60) % 24).padStart(2,'0') + ':' + String(minute % 60).padStart(2,'0')
}
function enter(event) {
  if (!event.shiftKey && !event.isComposing) {
    event.preventDefault()
    send()
  }
}
const day = computed(() => new Date(order.value.day).toLocaleDateString('id-ID', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta'
}))
</script>

<template>
  <OrderLayout create trail="Chat dengan Mitra" class="chat-page">
    <template #crumb v-if="available">
      <RouterLink :to="link()">#{{ order.id }}</RouterLink><ChevronRight :size="14"/>
    </template>
    <h1>Chat dengan Mitra</h1>
    <div v-if="!available" class="panel stack chat-unavailable">
      Chat tersedia selama penjemputan dengan Mitra yang sudah ditentukan.
      <RouterLink class="op-btn" :to="list">Kembali ke Pesanan Saya</RouterLink>
    </div>
    <template v-else>
      <p>Komunikasi langsung dengan mitra Rapih.in terkait penjemputan dan pengerjaan pesanan Anda.</p>
      <div class="chat-grid">
        <section class="conversation" aria-label="Percakapan">
          <header>
            <i><User /></i>
            <div><h2>{{ order.partnerName }}</h2><small>● Online</small></div>
            <RouterLink class="op-btn chat-detail" :to="link()"><ScrollText :size="17"/> Lihat Detail Pesanan</RouterLink>
          </header>
          <div ref="log" class="log" role="log" tabindex="0" aria-label="Pesan hari ini">
            <span>Hari Ini</span>
            <article v-for="(msg,index) in thread.messages" :key="index" :class="{mine:msg.mine}">
              <i v-if="!msg.mine"><User :size="16"/></i>
              <div class="bubble">
                <img v-if="msg.photo" :src="photo" alt="Contoh pakaian di gantungan">
                <p>{{ msg.text }}</p>
                <small>{{ time(index) }} WIB
                  <CheckCheck v-if="msg.state==='sent'" class="sent" aria-label="Terkirim" :size="15"/>
                  <template v-if="msg.state==='pending'">Mengirim…</template>
                  <template v-if="msg.state==='failed'">Gagal <button :disabled="thread.busy" @click="send(msg)">Coba lagi</button></template>
                </small>
              </div>
            </article>
          </div>
          <dialog ref="picker" aria-label="Pilih foto demo">
            <h2>Foto contoh</h2>
            <p>Simulasi tanpa akses kamera atau galeri.</p>
            <img :src="photo" alt="Contoh pakaian di gantungan">
            <form method="dialog">
              <button class="op-btn">Batal</button>
              <button class="op-btn main" @click="thread.photo=true">Pilih foto</button>
            </form>
          </dialog>
          <div class="composer">
            <div v-if="thread.photo" class="preview">
              <img :src="photo" alt="Lampiran contoh">
              <button aria-label="Hapus foto" @click="thread.photo=false"><X :size="16"/></button>
            </div>
            <div class="quick">
              <button v-for="text in ['Sudah di mana, Pak?', 'Pakaian sudah siap', 'Terima kasih']" :key="text"
                @click="thread.draft=text; input.focus()">{{ text }}</button>
            </div>
            <form class="compose" @submit.prevent="send()">
              <button class="camera" type="button" aria-label="Pilih foto demo" @click="picker.showModal()"><Camera :size="22"/></button>
              <textarea ref="input" v-model="thread.draft" rows="1" aria-label="Pesan" placeholder="Tulis pesan ke mitra..." @keydown.enter="enter"/>
              <button :disabled="(!thread.photo && !thread.draft.trim()) || thread.busy">Kirim <SendHorizontal :size="16"/></button>
            </form>
          </div>
        </section>
        <aside>
          <section class="panel">
            <h2>Ringkasan Pesanan <span>#{{ order.id }}</span></h2>
            <p>Status Saat Ini</p><strong>{{ orderStates.pickup.label }}</strong>
            <div><i><Shirt /></i><p>Layanan<b>{{ serviceName(order) }} (Perkiraan {{ amountOf(order) }} {{ unitOf(order) }})</b></p></div>
            <div><i><CalendarDays /></i><p>Jadwal Penjemputan<b>{{ day }}, {{ order.slot }} WIB</b></p></div>
            <div><i><MapPin /></i><p>Alamat Penjemputan<b>{{ order.address }}</b></p></div>
          </section>
          <p class="notice"><ShieldCheck/> Demi keamanan dan kenyamanan, selalu gunakan fitur chat di dalam aplikasi Rapih.in.</p>
          <label class="demo"><input type="checkbox" class="scenario" v-model="thread.fail"> Demo chat · Simulasikan gagal kirim</label>
        </aside>
      </div>
    </template>
  </OrderLayout>
</template>

<style scoped>
.chat-page :deep([aria-current=location]){color:#00776b;font-weight:700}
.chat-page :deep(.account-trail){margin-bottom:0}
.chat-grid{display:grid;grid-template-columns:minmax(0,2.062fr) minmax(0,1fr);gap:24px;margin-top:32px;overflow-wrap:anywhere}
.conversation{background:white;border:1px solid #d6dceb;border-radius:12px;box-shadow:0 3px 12px #001d310a;display:flex;flex-direction:column;min-width:0;height:640px}
header,aside .panel div,.notice{display:flex;align-items:center;gap:12px}
header{padding:16px 20px;border-bottom:1px solid #dde1ed;flex-wrap:wrap}
header h2{font-size:18px}
header small,.panel h2 span{color:#00776b;font-weight:600}
.chat-detail,.panel h2 span{margin-left:auto;font-size:14px}
i{display:grid;place-items:center;flex:none;color:#00796d;background:#e5fffc;width:36px;height:36px;border-radius:8px}
header i{width:48px;height:48px;border-radius:50%;border:1px solid #bfc7d2}
aside .panel{padding:20px}
aside h2{padding-bottom:16px;border-bottom:1px solid #d9deeb;margin-bottom:18px;flex-wrap:wrap}
aside p{font-size:13px}
aside b{display:block;font-size:15px;font-weight:600}
aside strong{display:inline-block;background:#6cf8bb;border-radius:24px;padding:6px 14px;margin-top:4px;font-size:14px}
aside .panel div{margin-top:20px}
.notice{padding:16px;margin-top:20px;border:1px solid #cbd3df;background:#f2f3ff;border-radius:12px}
.notice svg{flex:none;color:#00796d}
@media(max-width:899px){.chat-grid{grid-template-columns:minmax(0,1fr)}}
@media(max-width:540px){header{padding:12px}.chat-detail{width:100%}}
.log{background:#faf8ff;flex:1 1 0;height:434px;min-height:0;overflow:auto;padding:20px}
.log>span{display:block;width:fit-content;margin:auto;background:#f2f3ff;border:1px solid #ccd3e2;border-radius:20px;padding:4px 12px;font-size:12px}
article{display:flex;align-items:flex-end;gap:10px;margin-top:20px}
article i{width:32px;height:32px;border-radius:50%}
.bubble{background:#f2f3ff;border:1px solid #ccd3e2;border-radius:12px 12px 12px 0;max-width:70%;padding:12px 16px}
.bubble p{white-space:pre-wrap}
.bubble small{display:flex;align-items:center;justify-content:end;gap:6px;margin-top:6px}
.mine{justify-content:end}
.mine .bubble{background:#007c71;color:white;border-radius:12px 12px 0 12px;border-color:transparent}
.composer{padding:16px;border-top:1px solid #dae1ed}
.quick,.compose{display:flex;gap:8px;flex-wrap:wrap}
.quick button,.bubble button{font-size:12px;font-weight:600;background:#e5fffc;color:#00685e;padding:6px 14px;border:1px solid #bfc7d2;border-radius:20px}
.compose{margin-top:12px;gap:12px}
.compose textarea,.compose button{font:inherit;border-radius:8px;border:1px solid #bfc7d2;padding:12px}
.compose textarea{min-width:0;flex:1;resize:none;height:48px}
.compose button{display:flex;align-items:center;gap:8px;background:#00796d;color:white;padding-inline:20px}
.compose button:disabled{cursor:default;background:#12877c}
.demo{display:flex;gap:8px;margin:20px 0;font-size:13px}
@media(max-width:540px){.bubble{max-width:86%}.log,.composer{padding:10px}.compose{gap:5px}.compose button{padding:8px}.compose textarea{font-size:14px}}
.demo input.scenario{width:16px;height:16px;flex:none;accent-color:#00796d}
.compose button.camera{background:white;color:#26374a;padding:10px}
dialog{max-width:min(420px,90vw)}
dialog form,.preview{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
dialog img,.bubble img,.preview img{width:100%;max-width:260px;aspect-ratio:1.7;object-fit:cover;border-radius:8px;display:block;margin-block:8px}
.preview img{width:80px}
.preview button{background:#f2f3ff;border:0;padding:8px;border-radius:50%}
.chat-page :deep(main.account-main:focus){outline:none}
.chat-page :deep(.customer-nav){margin:auto}
.chat-page :deep(.account-create){margin-left:0}
.chat-page :deep(.brand){color:#006194}
@media(max-width:960px){.chat-page :deep(.brand){display:none}}
@media(max-width:540px){.compose button.camera{padding:5px}.compose textarea{padding:8px}.quick button{padding-inline:8px}.chat-grid{margin-top:20px}}
</style>
