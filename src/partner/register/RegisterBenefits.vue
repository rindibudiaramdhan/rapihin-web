<script setup>
import { CalendarSync, GraduationCap, Headset, MessageSquareText, ShieldCheck, Wallet } from '@lucide/vue'
defineEmits(['help'])
const benefits = [
  [CalendarSync, 'Pesanan Rutin Setiap Hari', 'Pelanggan otomatis diarahkan kepada Anda tanpa perlu promosi sendiri.'],
  [Wallet, 'Pencairan Dana Cepat & Transparan', 'Lihat laporan pendapatan dan pantau pencairan dana ke rekening Anda.'],
  [GraduationCap, 'Pelatihan Standar Setrika', 'Gratis panduan kualitas perawatan pakaian agar pelanggan selalu puas dan kembali memesan.'],
]
</script>

<template>
  <aside>
    <section class="reg-benefits">
      <small>Keuntungan Mitra</small>
      <h2>Kenapa Bermitra dengan Rapih.in?</h2>
      <figure>
        <img src="./mitra.jpg" alt="Mitra menyetrika pakaian di ruang kerja Rapih.in" />
        <figcaption><ShieldCheck :size="18" /> Mitra Setrika Rapih.in</figcaption>
      </figure>
      <div v-for="[icon, title, detail] in benefits" :key="title">
        <span><component :is="icon" :size="22" /></span>
        <div><strong>{{ title }}</strong><p>{{ detail }}</p></div>
      </div>
    </section>
    <section class="reg-help">
      <span><Headset :size="21" /></span>
      <div><strong>Butuh bantuan mendaftar?</strong><p>Tim kami siap memandu langkah demi langkah.</p></div>
      <button class="button primary" @click="$emit('help')"><MessageSquareText :size="17" /> WhatsApp</button>
    </section>
  </aside>
</template>
