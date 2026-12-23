<script setup>
import {computed,ref,watch,onMounted} from 'vue'
import {CircleX,Receipt,Headphones} from '@lucide/vue'
import {formatWib,money,serviceName,unitOf,deliveryFee} from '../orders'
import {readAttempt} from './paymentAttempt'
import {payable,paymentPath} from './payment'
import {useOrderPage} from './useOrderPage'
import OrderLayout from './OrderLayout.vue'
const {order:o,link,list,warning,attemptKey}=useOrderPage()
const picker=ref(),help=ref(),title=ref()
const {attempt:f,temporary}=readAttempt(attemptKey)
const valid=computed(()=>payable(o.value)&&f?.total===o.value.total&&f.deadline===o.value.deadline&&Number.isFinite(f.at))
watch(valid,()=>{picker.value?.close();help.value?.close()})
onMounted(()=>title.value?.focus({preventScroll:true}))
</script>
<template>
<OrderLayout compact>
<div class="stack result-page failed">
 <p v-if="warning" role="alert">{{warning}}</p>
 <p v-else-if="temporary" role="alert">Penyimpanan browser tidak tersedia. Percobaan ini hanya terlihat sampai dimuat ulang.</p>
 <template v-if="valid">
 <div class="result-title"><span><CircleX :size="52"/></span>
 <h1 tabindex="-1" ref="title">Pembayaran Gagal</h1>
 <p role="alert">Pembayaran simulasi gagal. Pesanan Anda masih menunggu pembayaran.</p></div>
 <section class="panel stack"><div class="pair"><h2><Receipt/>Informasi Transaksi</h2><strong class="badge">Pembayaran Gagal</strong></div>
 <dl class="facts"><div><dt>ID Pesanan</dt><dd>#{{o.id}}</dd></div>
 <div><dt>Metode</dt><dd>{{f.method}}</dd></div><div><dt>Waktu gagal</dt><dd>{{formatWib(f.at)}}</dd></div>
 <div><dt>Alasan</dt><dd>{{f.expired?'Waktu pembayaran habis. Perbarui sesi sebelum mencoba kembali.':'Koneksi terputus saat memproses simulasi pembayaran.'}}</dd></div></dl>
 <h2>Rincian Tagihan</h2><div class="pair">{{serviceName(o)}} · {{o.actual}} {{unitOf(o)}}<strong>{{money(o.total-deliveryFee)}}</strong></div>
 <div class="pair">Antar-jemput<strong>{{money(deliveryFee)}}</strong></div>
 <div class="pair tint">Total Tagihan<strong>{{money(o.total)}}</strong></div>
 </section>
 <section class="panel stack"><h2>Yang bisa Anda lakukan</h2><ol><li>Periksa saldo Anda.</li><li>Periksa koneksi internet.</li><li>Coba metode lain.</li></ol></section>
 <div class="result-actions">
 <button class="op-btn main" @click="picker.showModal()">Ganti Metode dan Ulangi</button>
 <RouterLink class="op-btn" :to="{...list,hash:''}">Kembali ke Beranda</RouterLink>
 <button class="op-btn" @click="help.showModal()"><Headphones/>Hubungi CS</button>
 </div>
 <dialog ref="picker" aria-label="Pilih metode"><div class="stack"><h2>Coba lagi</h2>
 <RouterLink class="op-btn" v-for="m in [f.method,f.method==='QRIS'?'Virtual Account':'QRIS']" :key="m" :to="link(paymentPath(m))">{{m}}</RouterLink>
 <button class="op-btn" @click="picker.close()">Batal</button></div></dialog>
 <dialog ref="help" aria-label="Bantuan simulasi"><div class="stack"><h2>Bantuan simulasi</h2><p>Periksa waktu pembayaran dan total pesanan #{{o.id}}. Gunakan Ganti Metode dan Ulangi untuk membuka kembali pembayaran.</p><button class="op-btn" @click="help.close()">Tutup</button></div></dialog>
 </template>
 <template v-else><h1>Data kegagalan tidak tersedia atau pesanan berubah.</h1><RouterLink class="op-btn" :to="list">Kembali ke Pesanan Saya</RouterLink></template>
</div>
</OrderLayout>
</template>
