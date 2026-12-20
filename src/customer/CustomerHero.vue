<script setup>
import { BadgeCheck } from '@lucide/vue'
defineProps({ firstName: String })
defineEmits(['create'])
</script>

<template>
  <section class="customer-hero" aria-labelledby="customer-title">
    <span class="customer-badge"><BadgeCheck :size="16" aria-hidden="true" /> Layanan Setrika Higienis &amp; Wangi</span>
    <h1 id="customer-title">Halo, {{ firstName }}! Pakaian Rapi Tanpa Repot Hari Ini</h1>
    <p>Mitra Rapih.in siap menjemput pakaian Anda langsung di depan pintu dan menyetrika dalam kondisi rapi, wangi, dan siap pakai.</p>
    <button class="order-cta customer-action" type="button" @click="$emit('create')">Buat Pesanan</button>
  </section>
</template>
