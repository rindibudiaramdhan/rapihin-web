<script setup>
import { ref } from 'vue'
import { LogOut } from '@lucide/vue'
import CustomerAvatar from './CustomerAvatar.vue'
import { customer } from './useCustomerProfile'
import BrandMark from '../BrandMark.vue'

defineProps({ name: String, account: Boolean, backend: Boolean, busy: Boolean })
defineEmits(['logout', 'orders', 'profile'])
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
      <slot v-if="account || backend" />
      <template v-else>
        <BrandMark />
        <nav class="customer-nav" aria-label="Navigasi beranda">
          <button type="button" :aria-current="!ordersSelected ? 'page' : null"
            @click="ordersSelected = false; $el.scrollIntoView()">Beranda</button>
          <a href="#pesanan-aktif" :aria-current="ordersSelected ? 'location' : null"
            @click="ordersSelected = true; $emit('orders')">Pesanan Saya</a>
          <RouterLink :to="{path:'/customer/bantuan',query:{demo:$route.query.demo}}">Bantuan</RouterLink>
        </nav>
      </template>
      <div class="customer-profile" @keydown.esc="closeProfile"
        @focusout="!$event.currentTarget.contains($event.relatedTarget) && (expanded = false)">
        <button ref="trigger" class="customer-profile-trigger" type="button" :aria-expanded="expanded"
          aria-controls="customer-account" :aria-label="'Profil ' + name" @click="expanded = !expanded">
          <CustomerAvatar :name="name" :photo="backend ? '' : customer.avatar" />
          <span v-if="!account" class="customer-profile-name">{{ name }}</span>
        </button>
        <div v-show="expanded" id="customer-account">
          <button v-if="backend" class="profile-link" @click="expanded = false; $emit('profile')">Profil &amp; Alamat Saya</button>
          <RouterLink v-else class="profile-link" :to="{ path: '/customer/profil', query: { demo: $route.query.demo } }"
            @click="expanded = false">Profil &amp; Alamat Saya</RouterLink>
          <button class="customer-logout" type="button" :disabled="busy" @click="expanded = false; $emit('logout')">
            <LogOut :size="16" aria-hidden="true" /> Keluar
          </button>
        </div>
      </div>
    </div>
  </header>
</template>
