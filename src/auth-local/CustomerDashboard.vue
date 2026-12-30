<script setup>
import { nextTick, ref } from 'vue'
import { LogOut } from '@lucide/vue'
import BrandMark from '../BrandMark.vue'
import CustomerHero from '../customer/CustomerHero.vue'
import Profile from './Profile.vue'
import Checkout from './Checkout.vue'

defineProps({ name: String, busy: Boolean, error: String })
defineEmits(['logout'])
const addresses = ref(null)
const checkout = ref()
const orders = ref()
const profile = ref()

async function createOrder() {
  if (!addresses.value?.some(item => item.active)) return profile.value.focus()
  checkout.value.startOrder()
  await nextTick()
  orders.value.focus()
}
</script>

<template>
  <div id="beranda" class="customer-home">
    <header class="customer-header">
      <div class="customer-header-inner">
        <BrandMark />
        <nav class="customer-nav" aria-label="Navigasi beranda">
          <a href="#beranda">Beranda</a>
          <a href="#pesanan-aktif">Pesanan Saya</a>
          <a href="#profil">Profil &amp; Alamat</a>
        </nav>
        <button class="logout" :disabled="busy" @click="$emit('logout')"><LogOut :size="18" /> Keluar</button>
      </div>
    </header>
    <main class="customer-content">
      <p v-if="error" role="alert">{{ error }}</p>
      <div class="customer-overview">
        <CustomerHero :first-name="name.trim().split(/\s+/)[0]" @create="createOrder" />
        <section id="pesanan-aktif" ref="orders" tabindex="-1" class="account-card">
          <Checkout v-if="addresses" ref="checkout" :addresses="addresses" />
          <p v-else>Pesanan akan tampil setelah data alamat tersedia.</p>
        </section>
      </div>
      <section id="profil" ref="profile" tabindex="-1" class="account-card">
        <h2>Profil &amp; Alamat</h2>
        <p>Halo, {{ name }}!</p>
        <Profile role="customer" @addresses="addresses = $event" />
      </section>
    </main>
  </div>
</template>

<style scoped>
.logout { display: flex; align-items: center; gap: 8px; min-height: 44px; }
.customer-overview { align-items: start; }
.customer-hero { overflow-wrap: anywhere; }
.account-card { padding: clamp(16px, 3vw, 32px); min-width: 0; scroll-margin: 16px; }
#profil { margin-top: 24px; }
#profil > p { margin-top: 8px; color: var(--customer-muted); }
.account-card :deep(.checkout) { margin: 0; padding: 0; border: 0; }
[role=alert] { color: #a32828; margin-bottom: 16px; }
</style>
