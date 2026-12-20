import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import CustomerHome from './customer/CustomerHome.vue'
import LoginPage from './LoginPage.vue'
import AdminHome from './operations/AdminHome.vue'
import HrHome from './operations/HrHome.vue'
import PartnerHome from './partner/PartnerHome.vue'
import { activeRole } from './auth'
import { roles } from './roles'
import './style.css'
import './design/mitra.css'

const dashboards = { customer: CustomerHome, mitra: PartnerHome, hr: HrHome, admin: AdminHome }

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to, from) {
    if (to.meta.policy || from.meta.policy) return { top: 0 }
  },
  routes: [
    { path: '/', redirect: '/customer/login' },
    {
      path: '/customer/syarat-kebijakan',
      name: 'customer-policy',
      component: () => import('./customer/CustomerPolicy.vue'),
      meta: { role: 'customer', policy: true },
    },
    {
      path: '/mitra/register',
      component: () => import('./partner/register/RegisterPage.vue'),
      meta: { role: 'mitra', register: true },
    },
    {
      path: '/mitra/desain',
      component: () => import('./design/MitraGuide.vue'),
      meta: { role: 'mitra', guide: true },
    },
    ...Object.keys(roles).flatMap((role) => [
      { path: '/' + role + '/login', component: LoginPage, props: { role }, meta: { role, login: true } },
      { path: '/' + role, component: dashboards[role], meta: { role } },
    ]),
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.beforeEach(({ meta }) => {
  if (meta.guide || meta.policy) return
  const current = activeRole.value
  const guestPage = meta.login || meta.register
  if (current && (guestPage || current !== meta.role)) return '/' + current
  if (!current && !guestPage) return '/' + meta.role + '/login'
})

router.afterEach(({ meta, query }, _from, failure) => {
  if (failure) return
  const section = meta.policy ? 'Syarat & Kebijakan' : meta.guide ? 'Sistem Desain' : meta.register ? 'Daftar' : meta.login ? 'Login' : 'Beranda'
  document.title = meta.register && query.dokumen === 'syarat'
    ? 'Syarat & Ketentuan Mitra | rapih.in'
    : section + ' ' + roles[meta.role].label + ' | rapih.in'
  if (router.currentRoute.value.path === '/mitra' && query.panel === 'pencairan') {
    document.title = 'Rincian Pencairan Mitra | rapih.in'
  }
  document.documentElement.dataset.role = meta.role
  const themeColor = getComputedStyle(document.documentElement).getPropertyValue('--role-strong').trim()
  document.querySelector('meta[name="theme-color"]').content = themeColor
})

createApp(App).use(router).mount('#app')
