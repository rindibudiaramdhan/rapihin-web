<script setup>
import { Building2, CircleCheck, House, MapPin, NotebookText, Pencil } from '@lucide/vue'
import { book } from './useCustomerProfile'
import { ref } from 'vue'
import DeleteAddressDialog from './DeleteAddressDialog.vue'
const deletion = ref()
const title = ref()
const icons = { Rumah: House, Kantor: Building2, Apartemen: Building2, Lainnya: MapPin }
</script>

<template>
  <section class="addresses" aria-labelledby="address-title">
    <div class="address-head">
      <div>
        <h2 ref="title" id="address-title" tabindex="-1">Daftar Alamat Penjemputan</h2>
        <p>Pilih atau kelola alamat untuk penjemputan pakaian.</p>
      </div>
      <RouterLink class="account-primary add-address"
        :to="{ path: '/customer/profil/alamat/baru', query: { demo: $route.query.demo } }">Tambah Alamat Baru</RouterLink>
    </div>
    <article v-for="a in book.addresses" :key="a.id" :data-id="a.id"
      class="account-card address" :class="{ primary: a.id === book.primaryId }">
      <span class="account-icon"><component :is="icons[a.type]" :size="21" /></span>
      <div class="address-body">
        <div class="address-row">
          <h3>{{ a.label }}</h3>
          <span v-if="a.id === book.primaryId" class="address-badge"><CircleCheck :size="14" /> Alamat Utama</span>
          <div class="address-actions">
            <button v-if="a.id !== book.primaryId" class="set-primary" @click="book.primaryId = a.id">Jadikan Utama</button>
            <RouterLink class="edit-address" :aria-label="'Ubah ' + a.label"
              :to="{ path: '/customer/profil/alamat/' + a.id + '/ubah', query: { demo: $route.query.demo } }">
              <Pencil v-if="a.id === book.primaryId" :size="16" /> Ubah
            </RouterLink>
            <button v-if="a.id !== book.primaryId" class="remove-address" @click="deletion.open(a.id)">Hapus</button>
          </div>
        </div>
        <p class="recipient"><strong>{{ a.name }}</strong> <span>+62 {{ a.phone }}</span></p>
        <p>{{ a.street }}, {{ a.city }} {{ a.postal }}</p>
        <p v-if="a.note" class="address-note"><NotebookText :size="16" /> Catatan untuk Mitra: {{ a.note }}</p>
      </div>
    </article>
    <DeleteAddressDialog ref="deletion" @removed="title.focus()" />
  </section>
</template>
