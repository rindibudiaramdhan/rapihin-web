<script setup>
import { money, services } from '../orders'

const regular = services.find(service => service.id === 'daily')
defineProps({ rate: [Number, String] })
</script>

<template>
  <section class="home-section">
    <h2>Layanan Setrika &amp; Perawatan Pakaian</h2>
    <p>Pilih perawatan terbaik sesuai jenis pakaian Anda dengan standar kualitas tinggi.</p>
    <div class="care-grid">
      <article><span><img src="../design/care-hanger.svg" width="24" alt="" /></span><h3>Setrika</h3>
        <strong>{{ money(rate ?? regular.rate) }} / kg</strong><p>Pakaian harian dilipat rapi &amp; wangi tahan lama dengan plastik pelindung.</p></article>
      <article><span><img src="../design/care-delicate.svg" width="24" alt="" /></span><h3>Perawatan Bahan Sensitif</h3><strong>Perawatan Khusus</strong>
        <p>Khusus untuk sutra, batik tulis, wol, dan pakaian berpayet.</p></article>
      <article><span><img src="../design/care-delivery.svg" width="24" alt="" /></span><h3>Mitra Profesional</h3><strong>Tepat dan Rapi</strong>
        <p>Mitra menjemput tepat waktu langsung ke rumah Anda.</p></article>
    </div>
  </section>
</template>
