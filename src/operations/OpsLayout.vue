<script setup>
import { LogOut } from '@lucide/vue'
import { useRouter } from 'vue-router'
import { signOut } from '../auth'
import BrandMark from '../BrandMark.vue'
import { roles } from '../roles'
import './operations.css'

const props = defineProps({
  role: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
})
const router = useRouter()

async function logout() {
  signOut()
  await router.replace('/' + props.role + '/login')
}
</script>

<template>
  <div class="ops">
    <header class="ops-header">
      <div class="ops-wrap ops-header-inner">
        <BrandMark />
        <span class="ops-account">{{ roles[role].name }} <span>·</span> {{ roles[role].label }}</span>
        <button class="button secondary" type="button" @click="logout"><LogOut :size="17" aria-hidden="true" /> Keluar</button>
      </div>
    </header>
    <main class="ops-wrap ops-main">
      <div class="ops-heading">
        <h1>{{ title }}</h1>
        <p>{{ description }}</p>
      </div>
      <slot />
    </main>
  </div>
</template>
