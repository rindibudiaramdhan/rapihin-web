import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import { session } from './api/auth'
import { resetRegistration } from './customer/useCustomerRegister'
import { roles } from './roles'
import './style.css'
import './design/mitra.css'

const authPortal = () => import('./auth-local/Portal.vue')
const registration = { path: '/customer/register', component: () => import('./customer/CustomerRegister.vue'),
  meta: { role: 'customer', register: true, checkSession: true } }
const policy = { path: '/customer/syarat-kebijakan', name: 'customer-policy',
  component: () => import('./customer/CustomerPolicy.vue'), meta: { role: 'customer', policy: true } }

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/customer/akun/masuk', redirect: '/customer/login' },
    { path: '/customer/akun', alias: '/customer/beranda', redirect: '/customer' },
    { path: '/customer/profil', redirect: '/customer#profil' },
    { path: '/customer/bantuan', redirect: '/customer#bantuan' },
    { path: '/mitra/desain', component: () => import('./design/MitraGuide.vue'), meta: { role: 'mitra', guide: true } },
    registration, policy,
    ...Object.keys(roles).flatMap(role => [
      { path: '/' + role, component: authPortal, meta: { role } },
      { path: '/' + role + '/login', component: authPortal, meta: { role, login: true } },
      ...(roles[role].publicLogin ? [
        { path: role === 'customer' ? '/customer/register/email' : '/' + role + '/register', component: authPortal, meta: { role, register: true } },
      ] : []),
      { path: '/' + role + '/:pathMatch(.*)*', redirect: '/' + role },
    ]),
    { path: '/:pathMatch(.*)*', redirect: '/customer/login' },
  ],
})

router.beforeEach(async ({ path, meta, query }) => {
  if (path === '/customer/login' && query.step === 'register') return registration.path
  if (meta.checkSession) {
    const user = await session().catch(() => null)
    if (user?.roles?.includes('customer')) {
      return { path: '/customer', replace: true }
    }
  }
})

router.afterEach(({ meta, query }, from, failure) => {
  if (failure) return
  if (from.meta.role === 'customer' && (from.meta.register || from.meta.policy)
      && !(meta.role === 'customer' && (meta.register || (meta.policy && query.from === 'register')))) {
    resetRegistration()
  }
  const section = meta.policy ? 'Syarat & Kebijakan' : meta.guide ? 'Sistem Desain' : meta.register ? 'Daftar' : meta.login ? 'Login' : 'Beranda'
  document.title = section + ' ' + roles[meta.role].label + ' | rapih.in'
  document.documentElement.dataset.role = meta.role
  const themeColor = getComputedStyle(document.documentElement).getPropertyValue('--role-strong').trim()
  document.querySelector('meta[name="theme-color"]').content = themeColor
})

createApp(App).use(router).mount('#app')
