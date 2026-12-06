<script setup>
import { LogOut } from '@lucide/vue'
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { signOut } from './auth'
import BrandMark from './BrandMark.vue'
import { roles } from './roles'

const props = defineProps({ role: { type: String, required: true } })
const account = computed(() => roles[props.role])
const router = useRouter()

async function logout() {
  signOut()
  await router.replace('/' + props.role + '/login')
}
</script>

<template>
  <div class="home-layout">
    <header class="home-header">
      <BrandMark />
      <button class="button secondary" type="button" @click="logout"><LogOut :size="17" aria-hidden="true" /> Keluar</button>
    </header>
    <main class="home-content">
      <div class="home-card">
        <component :is="account.icon" class="role-icon" :size="23" aria-hidden="true" />
        <h1>Beranda {{ account.label }}</h1>
        <p class="description">Selamat datang, {{ account.name }}.</p>
        <dl class="account-details">
          <div><dt>Akun demo</dt><dd>{{ account.email }}</dd></div>
          <div><dt>Peran</dt><dd>{{ account.label }}</dd></div>
        </dl>
      </div>
    </main>
  </div>
</template>
