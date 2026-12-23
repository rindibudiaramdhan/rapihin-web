<script setup>
import { ref } from 'vue'
import { LogOut } from '@lucide/vue'
import CustomerAvatar from './CustomerAvatar.vue'
import { customer } from './useCustomerProfile'
import BrandMark from '../BrandMark.vue'

defineProps({ name: String, helpOpen: Boolean, account: Boolean })
defineEmits(['help', 'logout', 'orders'])
const ordersSelected = ref(window.location.hash === '#pesanan-aktif')
const expanded = ref(false)
const trigger = ref(null)

function closeProfile() {
  expanded.value = false
  trigger.value.focus()
}
</script>

<template>
  <header class="customer-header">
    <div class="customer-header-inner">
      <slot v-if="account" />
      <template v-else>
        <BrandMark />
        <nav class="customer-nav" aria-label="Navigasi beranda">
          <button type="button" :aria-current="!helpOpen && !ordersSelected ? 'page' : null"
            @click="ordersSelected = false; $el.scrollIntoView()">Beranda</button>
          <a href="#pesanan-aktif" :aria-current="!helpOpen && ordersSelected ? 'location' : null"
            @click="ordersSelected = true; $emit('orders')">Pesanan Saya</a>
          <button type="button" aria-haspopup="dialog" :aria-current="helpOpen ? 'true' : null"
            @click="$emit('help')">Bantuan</button>
        </nav>
      </template>
      <div class="customer-profile" @keydown.esc="closeProfile"
        @focusout="!$event.currentTarget.contains($event.relatedTarget) && (expanded = false)">
        <button ref="trigger" class="customer-profile-trigger" type="button" :aria-expanded="expanded"
          aria-controls="customer-account" :aria-label="'Profil ' + name" @click="expanded = !expanded">
          <CustomerAvatar :name="name" :photo="customer.avatar" />
          <span v-if="!account" class="customer-profile-name">{{ name }}</span>
        </button>
        <div v-show="expanded" id="customer-account">
          <RouterLink class="profile-link" :to="{ path: '/customer/profil', query: { demo: $route.query.demo } }"
            @click="expanded = false">Profil &amp; Alamat Saya</RouterLink>
          <button class="customer-logout" type="button" @click="$emit('logout')">
            <LogOut :size="16" aria-hidden="true" /> Keluar
          </button>
        </div>
      </div>
    </div>
  </header>
</template>
