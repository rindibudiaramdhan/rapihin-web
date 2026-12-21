<script setup>
import { computed, ref } from 'vue'
import { LogOut, Smile } from '@lucide/vue'
import { customer } from './useCustomerProfile'
import BrandMark from '../BrandMark.vue'

const props = defineProps({ name: String, helpOpen: Boolean, account: Boolean })
defineEmits(['help', 'logout'])
const initials = computed(() => props.name.split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase())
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
            @click="ordersSelected = true">Pesanan Saya</a>
          <button type="button" aria-haspopup="dialog" :aria-current="helpOpen ? 'true' : null"
            @click="$emit('help')">Bantuan</button>
        </nav>
      </template>
      <div class="customer-profile" @keydown.esc="closeProfile"
        @focusout="!$event.currentTarget.contains($event.relatedTarget) && (expanded = false)">
        <button ref="trigger" class="customer-profile-trigger" type="button" :aria-expanded="expanded"
          aria-controls="customer-account" :aria-label="'Profil ' + name" @click="expanded = !expanded">
          <span class="customer-avatar" :class="{ alternate: customer.avatar }" aria-hidden="true">
            <Smile v-if="customer.avatar" :size="25" /><template v-else>{{ initials }}</template>
          </span>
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
