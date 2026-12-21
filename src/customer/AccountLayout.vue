<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ChevronRight } from '@lucide/vue'
import CustomerHeader from './CustomerHeader.vue'
import { customer } from './useCustomerProfile'
import { signOut } from '../auth'

defineProps({ description: String })
const route = useRoute()
const router = useRouter()
const title = ref()
const home = { path: '/customer', query: { demo: route.query.demo } }
const links = [
  { label: 'Beranda', to: home },
  { label: 'Pesanan Saya', to: { ...home, hash: '#pesanan-aktif' } },
  { label: 'Bantuan', to: { path: home.path, query: { ...home.query, aksi: 'help' } } },
]
onMounted(() => title.value.focus({ preventScroll: true }))
function logout() {
  signOut()
  router.replace('/customer/login')
}
</script>

<template>
  <div class="customer-home account-page">
    <CustomerHeader account :name="customer.name" @logout="logout">
      <nav class="customer-nav" aria-label="Navigasi akun">
        <RouterLink v-for="link in links" :key="link.label" :to="link.to">{{ link.label }}</RouterLink>
      </nav>
      <RouterLink class="account-primary account-create"
        :to="{ path: home.path, query: { ...home.query, aksi: 'create' } }">Buat Pesanan</RouterLink>
    </CustomerHeader>
    <main class="account-main" :class="{ 'address-main': route.meta.address }">
      <nav class="account-trail" aria-label="Jejak halaman">
        <RouterLink :to="home">Beranda</RouterLink>
        <ChevronRight :size="14" />
        <template v-if="route.meta.address">
          <RouterLink :to="{ path: '/customer/profil', query: home.query }">Profile Pengguna</RouterLink>
          <ChevronRight :size="14" />
          <span aria-current="page">{{ route.meta.account }}</span>
        </template>
        <span v-else aria-current="page">Profile Pengguna</span>
      </nav>
      <h1 ref="title" tabindex="-1">{{ route.meta.account }}</h1>
      <p class="account-description">{{ description }}</p>
      <slot />
    </main>
    <footer class="account-footer">
      <div>
        <span>© 2026 Rapih.in. All Right Reserved</span>
        <nav aria-label="Navigasi bawah">
          <RouterLink v-for="link in links" :key="link.label" :to="link.to">{{ link.label }}</RouterLink>
          <RouterLink :to="{ path: '/customer/syarat-kebijakan', query: { ...home.query, doc: 'terms' } }">Syarat &amp; Ketentuan</RouterLink>
        </nav>
      </div>
    </footer>
  </div>
</template>
