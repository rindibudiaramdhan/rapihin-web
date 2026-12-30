import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import CustomerHome from './customer/CustomerHome.vue'
import LoginPage from './LoginPage.vue'
import AdminHome from './operations/AdminHome.vue'
import HrHome from './operations/HrHome.vue'
import PartnerHome from './partner/PartnerHome.vue'
import { activeRole } from './auth'
import { session } from './api/auth'
import { resetRegistration } from './customer/useCustomerRegister'
import { roles } from './roles'
import './style.css'
import './design/mitra.css'

const dashboards = { customer: CustomerHome, mitra: PartnerHome, hr: HrHome, admin: AdminHome }
const localAuth = import.meta.env.DEV && import.meta.env.MODE === 'auth'
const authPortal = () => import('./auth-local/Portal.vue')
const registration = { path: '/customer/register', component: () => import('./customer/CustomerRegister.vue'),
  meta: { role: 'customer', register: true, checkSession: true } }
const policy = { path: '/customer/syarat-kebijakan', name: 'customer-policy',
  component: () => import('./customer/CustomerPolicy.vue'), meta: { role: 'customer', policy: true } }

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to, from) {
    if (to.path === '/mitra' && from.path !== to.path) return { top: 0 }
    if (to.path === '/customer' && to.hash === '#pesanan-aktif') return { el: to.hash }
    if (to.meta.orderPage || from.meta.orderPage || to.meta.account || from.meta.account || to.meta.policy || from.meta.policy) return { top: 0 }
  },
  routes: localAuth ? [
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
  ] : [
    { path:'/customer/bantuan', component:()=>import('./customer/CustomerHelp.vue'), meta:{role:'customer',orderPage:'Pusat Bantuan'} },
    { path:'/customer/pesanan/:id', component:()=>import('./customer/CustomerTracking.vue'), meta:{role:'customer',orderPage:'Detail Pesanan'} },
    { path:'/customer/pesanan/:id/chat', component:()=>import('./customer/CustomerChat.vue'), meta:{role:'customer',orderPage:'Chat dengan Mitra'} },
    { path:'/customer/pesanan/:id/batal', component:()=>import('./customer/CustomerCancelOrder.vue'), meta:{role:'customer',orderPage:'Batalkan Pesanan'} },
    { path:'/customer/pesanan/:id/pembayaran/qris', component:()=>import('./customer/CustomerPayment.vue'), meta:{role:'customer',orderPage:'Konfirmasi Pembayaran'} },
    { path:'/customer/pesanan/:id/pembayaran/transfer-bank', component:()=>import('./customer/CustomerPayment.vue'), meta:{role:'customer',orderPage:'Transfer Bank'} },
    { path:'/customer/pesanan/:id/pembayaran/gagal', component:()=>import('./customer/CustomerFailed.vue'), meta:{role:'customer',orderPage:'Pembayaran Gagal'} },
    { path:'/customer/pesanan/:id/pembayaran/berhasil', component:()=>import('./customer/CustomerSuccess.vue'), meta:{role:'customer',orderPage:'Pembayaran Berhasil'} },
    { path:'/customer/pesanan/:id/struk', component:()=>import('./customer/CustomerReceipt.vue'), meta:{role:'customer',orderPage:'Struk Pembayaran'} },
    { path:'/customer/pesanan/baru', component:()=>import('./customer/CustomerCreateOrder.vue'), meta:{role:'customer',orderPage:'Buat Pesanan'} },
    {
      path: '/customer/profil/alamat/:id/ubah',
      component: () => import('./customer/CustomerAddressForm.vue'),
      meta: { role: 'customer', account: 'Ubah Alamat', address: true },
    },
    {
      path: '/customer/profil/alamat/baru',
      component: () => import('./customer/CustomerAddressForm.vue'),
      meta: { role: 'customer', account: 'Tambah Alamat Baru', address: true },
    },
    {
      path: '/customer/profil',
      component: () => import('./customer/CustomerProfile.vue'),
      meta: { role: 'customer', account: 'Profil & Alamat Saya' },
    },
    { path: '/', redirect: '/customer/login' },
    registration, policy,
    { path: '/customer/akun', redirect: '/customer/beranda' },
    { path: '/customer/beranda', component: authPortal, meta: { role: 'customer', backend: true } },
    { path: '/customer/akun/masuk', component: authPortal, meta: { role: 'customer', login: true, backend: true } },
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

router.beforeEach(async ({ path, meta, query }) => {
  const customerLogin = !localAuth && !meta.backend && meta.role === 'customer' && meta.login
  if (customerLogin && query.step === 'register') return registration.path
  // Portal checks its own session. The standalone guest pages also accept API sessions.
  if (meta.checkSession || customerLogin) {
    const user = await session().catch(() => null)
    if (user?.roles?.includes('customer')) {
      return { path: localAuth ? '/customer' : '/customer/beranda', replace: true }
    }
  }
  if (localAuth || meta.backend) return
  if (path === '/customer' && query.aksi === 'help') {
    return { path: '/customer/bantuan', query: { demo: query.demo }, replace: true }
  }
  if (meta.guide || meta.policy) return
  const current = activeRole.value
  const guestPage = meta.login || meta.register
  if (current && (guestPage || current !== meta.role)) return '/' + current
  if (!current && !guestPage) return '/' + meta.role + '/login'
})

router.afterEach(({ meta, query }, from, failure) => {
  if (failure) return
  if (from.meta.role === 'customer' && (from.meta.register || from.meta.policy)
      && !(meta.role === 'customer' && (meta.register || (meta.policy && query.from === 'register')))) {
    resetRegistration()
  }
  const section = meta.orderPage || (meta.account ? meta.account : meta.policy ? 'Syarat & Kebijakan' : meta.guide ? 'Sistem Desain' : meta.register ? 'Daftar' : meta.login ? 'Login' : 'Beranda')
  document.title = meta.register && meta.role === 'mitra' && query.dokumen === 'syarat'
    ? 'Syarat & Ketentuan Mitra | rapih.in'
    : section + ' ' + roles[meta.role].label + ' | rapih.in'
  if (router.currentRoute.value.path === '/mitra' && query.panel === 'pencairan') {
    document.title = 'Rincian Pencairan Mitra | rapih.in'
  }
  document.documentElement.dataset.role = meta.role
  if (meta.role === 'mitra' && query.panel === 'withdraw') document.title = 'Pencairan Dana Mitra | rapih.in'
  const themeColor = getComputedStyle(document.documentElement).getPropertyValue('--role-strong').trim()
  document.querySelector('meta[name="theme-color"]').content = themeColor
})

createApp(App).use(router).mount('#app')
