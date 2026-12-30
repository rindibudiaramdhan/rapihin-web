<script setup>
import { ref } from 'vue'
import { LogOut } from '@lucide/vue'
import CustomerAvatar from './CustomerAvatar.vue'

defineProps({ name: String, busy: Boolean })
defineEmits(['logout', 'profile'])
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
      <slot />
      <div class="customer-profile" @keydown.esc="closeProfile"
        @focusout="!$event.currentTarget.contains($event.relatedTarget) && (expanded = false)">
        <button ref="trigger" class="customer-profile-trigger" type="button" :aria-expanded="expanded"
          aria-controls="customer-account" :aria-label="'Profil ' + name" @click="expanded = !expanded">
          <CustomerAvatar :name="name" />
          <span class="customer-profile-name">{{ name }}</span>
        </button>
        <div v-show="expanded" id="customer-account">
          <button class="profile-link" @click="expanded = false; $emit('profile')">Profil &amp; Alamat Saya</button>
          <button class="customer-logout" type="button" :disabled="busy" @click="expanded = false; $emit('logout')">
            <LogOut :size="16" aria-hidden="true" /> Keluar
          </button>
        </div>
      </div>
    </div>
  </header>
</template>
