<script setup>
import { ref } from 'vue'
import navy from './brand/navy.png'
import house from './brand/rumah.png'
import inverse from './brand/putih.png'
import iron from './brand/setrika.png'
import bike from './brand/motor.png'
import scissors from './brand/rambut.png'
import broom from './brand/bersih.png'
import towels from './brand/lemari.png'
import leaf from './brand/taman.png'

const palette = [
  ['Teal', '#16B8A6'], ['Kuning', '#FFD166'], ['Navy', '#14213D'], ['Off-white', '#F8FAF9'],
]
const services = [
  { name: 'Setrika', icon: iron },
  { name: 'Cuci Motor', icon: bike },
  { name: 'Cukur Rambut', icon: scissors },
  { name: 'Bersih Rumah', icon: broom },
  { name: 'Rapikan Lemari', icon: towels },
  { name: 'Taman', icon: leaf },
]
const background = ref('Navy')
const size = ref(120)
const selected = ref(services[0].name)
const failed = ref(new Set())

function resetGallery() {
  background.value = 'Navy'
  size.value = 120
  selected.value = services[0].name
  failed.value.clear()
}
</script>

<template>
  <section class="identity mitra-card" aria-label="Identitas rapih.in">
    <div class="heading">
      <h2>Identitas rapih.in</h2>
      <a :href="navy" target="_blank" rel="noopener">Lihat logo ukuran penuh</a>
    </div>
    <div class="logos">
      <img :src="navy" alt="rapih.in • Praktis & Rapi di atas navy">
      <img src="./brand/terang.png" alt="Logo rapih.in pada latar terang">
      <img src="./brand/teal.png" alt="Logo rapih.in pada latar teal">
    </div>
    <div class="tones">
      <div v-for="[name, hex] in palette" :key="name" class="tone">
        <i :style="{ backgroundColor: hex }"></i>
        <b>{{ name }}</b> <code>{{ hex }}</code>
      </div>
    </div>
    <div class="heading">
      <h2>Galeri ikon</h2>
      <button type="button" @click="resetGallery">Reset galeri</button>
    </div>
    <div class="gallery">
      <section>
        <h3>Ikon rumah</h3>
        <div class="preview" :data-bg="background">
          <img :src="background === 'Teal' ? inverse : house" :width="size" :height="size"
               :alt="'Ikon rumah pada latar ' + background">
        </div>
        <div class="choices" role="group" aria-label="Latar">
          <button v-for="bg in ['Navy','Terang','Teal']" :key="bg" type="button"
                  :aria-pressed="background === bg" @click="background = bg">{{ bg }}</button>
        </div>
        <div class="choices" role="group" aria-label="Ukuran">
          <button v-for="px in [120,80,48]" :key="px" type="button"
                  :aria-pressed="size === px" @click="size = px">{{ px }} px</button>
        </div>
      </section>
      <section>
        <h3>Ikon layanan</h3>
        <div class="services" role="group" aria-label="Layanan">
          <button v-for="{ name, icon } in services" :key="name" type="button" :aria-label="name"
                  :aria-pressed="selected === name" @click="selected = name">
            <img v-if="!failed.has(name)" :src="icon" alt="" @error="failed.add(name)">
            <span v-else>Ikon tidak tersedia</span>
            {{ name }}
          </button>
        </div>
        <p role="status">{{ selected }}{{ failed.has(selected) ? ' · Ikon tidak tersedia' : '' }}</p>
      </section>
    </div>
  </section>
</template>

<style scoped>
.identity { display: grid; gap: 20px; min-width: 0; color: #14213d; }
h2 { margin: 0; font-size: var(--title); letter-spacing: -.035em; }
.logos, .tones { display: grid; gap: 12px; grid-template-columns: repeat(2, minmax(0,1fr)); }
.logos img { display: block; width: 100%; border-radius: 12px; }
.logos img:first-child { grid-column: 1 / -1; }
.tone { font-size: var(--label); }
.tone i { display: block; height: 48px; border-radius: 8px; margin-bottom: 6px; border: 1px solid #14213d14; }
code { display: block; color: var(--muted); }
.heading { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
a { color: var(--role-strong); font-size: var(--label); font-weight: 700; }
.gallery, .gallery section { display: grid; gap: 16px; align-content: start; }
.gallery { gap: 24px; }
.tones + .heading { border-top: 1px solid var(--line); padding-top: 20px; }
.heading button { padding-inline: 16px; color: var(--role-strong); }
h3 { margin: 0; font-size: 1.125rem; }
.preview { display: grid; place-items: center; height: 168px; padding: 16px; border-radius: 12px; background: #14213d; }
.preview[data-bg="Terang"] { background: #f8faf9; }
.preview[data-bg="Teal"] { background: #16b8a6; }
.choices, .services { display: grid; gap: 10px; grid-template-columns: repeat(3,minmax(0,1fr)); }
button { min-height: 44px; padding: 6px; border: 1px solid var(--line); border-radius: 10px; background: white; color: inherit; font-size: var(--label); font-weight: 700; }
button[aria-pressed="true"] { border-color: var(--role-strong); box-shadow: inset 0 0 0 1px var(--role-strong); background: var(--role-soft); }
.services button { display: grid; place-items: center; grid-template-rows: 80px auto; gap: 6px; overflow-wrap: anywhere; }
.services img { width: 52px; border-radius: 24%; }
.services [aria-pressed="true"] img { width: 80px; }
.services span { color: var(--danger); font-size: var(--caption); }
p { font-size: var(--label); color: var(--muted); }
@media (max-width: 540px) {
  .services { grid-template-columns: 1fr; }
  .services button { grid-template: 80px / 88px 1fr; justify-items: start; padding: 10px; }
  .services img { justify-self: center; }
}
@media (min-width: 960px) {
  .gallery { grid-template-columns: 2fr 3fr; }
}
@media (min-width: 720px) {
  .logos { grid-template-columns: 2.12fr 1fr; align-items: center; }
  .logos img:first-child { grid-column: auto; grid-row: span 2; }
  .tones { grid-template-columns: repeat(4,1fr); }
}
</style>
