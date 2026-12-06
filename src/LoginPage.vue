<script setup>
import { Eye, EyeOff, KeyRound } from '@lucide/vue'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { demoPassword, signIn } from './auth'
import BrandMark from './BrandMark.vue'
import { roles } from './roles'

const props = defineProps({ role: { type: String, required: true } })
const account = computed(() => roles[props.role])
const router = useRouter()
const email = ref('')
const password = ref('')
const visible = ref(false)
const error = ref('')

function fillDemoAccount() {
  email.value = account.value.email
  password.value = demoPassword
  error.value = ''
}

async function submitLogin() {
  error.value = ''
  if (!signIn(props.role, email.value, password.value)) {
    error.value = 'Email atau kata sandi tidak sesuai untuk akun ' + account.value.label + '.'
    return
  }
  await router.replace('/' + props.role)
}
</script>

<template>
  <main class="login-layout">
    <aside class="intro-panel">
      <BrandMark />
      <div class="intro-message">
        <span class="intro-accent" aria-hidden="true"></span>
        <p>{{ account.headline }}</p>
      </div>
      <div class="intro-pattern" aria-hidden="true"><div></div><div></div><div></div></div>
    </aside>

    <section class="login-panel" aria-labelledby="login-title">
      <div class="login-content">
        <component :is="account.icon" class="role-icon" :size="23" aria-hidden="true" />
        <h1 id="login-title">Masuk sebagai {{ account.label }}</h1>
        <p class="description">{{ account.description }}</p>

        <form class="login-form" @submit.prevent="submitLogin" @input="error = ''">
          <div class="field">
            <label for="email">Email</label>
            <input id="email" v-model="email" type="email" required autocomplete="username" placeholder="nama@email.com"
              :aria-invalid="error ? true : undefined" :aria-describedby="error ? 'login-error' : undefined" />
          </div>
          <div class="field">
            <label for="password">Kata sandi</label>
            <div class="password-field">
              <input id="password" v-model="password" :type="visible ? 'text' : 'password'" required autocomplete="current-password"
                placeholder="Masukkan kata sandi" :aria-invalid="error ? true : undefined"
                :aria-describedby="error ? 'login-error' : undefined" />
              <button class="visibility" type="button" :aria-label="visible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'" @click="visible = !visible">
                <EyeOff v-if="visible" :size="20" aria-hidden="true" />
                <Eye v-else :size="20" aria-hidden="true" />
              </button>
            </div>
          </div>
          <p v-if="error" id="login-error" class="error" role="alert">{{ error }}</p>
          <button class="button primary" type="submit">Masuk</button>
          <button class="button secondary" type="button" @click="fillDemoAccount"><KeyRound :size="17" aria-hidden="true" /> Gunakan akun demo</button>
        </form>
      </div>
    </section>
  </main>
</template>
