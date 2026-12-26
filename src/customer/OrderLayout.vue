<script setup>
import {onMounted,ref} from 'vue'
import {useRoute,useRouter} from 'vue-router'
import {ChevronRight} from '@lucide/vue'
import {signOut} from '../auth'
import {customer} from './useCustomerProfile'
import BrandMark from '../BrandMark.vue'
import CustomerHeader from './CustomerHeader.vue'
defineProps({trail:String,create:Boolean,compact:Boolean})
const route=useRoute(), router=useRouter(), main=ref()
const home={path:'/customer',query:{demo:route.query.demo}}
const links=[
 ['Beranda',home],['Pesanan Saya',{...home,hash:'#pesanan-aktif'}],
 ['Bantuan',{path:'/customer/bantuan',query:home.query}],
 ['Syarat & Ketentuan',{path:'/customer/syarat-kebijakan',query:{...home.query,doc:'terms'}}]
]
function logout(){signOut();router.replace('/customer/login')}
onMounted(()=>main.value.focus({preventScroll:true}))
</script>
<template>
 <div class="customer-home account-page order-page">
  <CustomerHeader account :name="customer.name" @logout="logout">
   <BrandMark v-if="route.path.endsWith('/chat')" />
   <nav class="customer-nav" aria-label="Navigasi pesanan"><RouterLink v-for="[label,to] in links.slice(0,3)" :key="label" :to="to" v-bind="label === 'Pesanan Saya' && route.path.endsWith('/chat') ? { 'aria-current': 'location' } : {}">{{label}}</RouterLink></nav>
   <RouterLink v-if="create" class="account-primary account-create" :to="{path:'/customer/pesanan/baru',query:home.query}">Buat Pesanan</RouterLink>
  </CustomerHeader>
  <main ref="main" tabindex="-1" class="account-main" :class="{compact}">
   <nav v-if="trail" class="account-trail" aria-label="Jejak halaman">
    <RouterLink :to="home">Beranda</RouterLink><ChevronRight :size="14"/>
    <template v-if="route.params.id"><RouterLink :to="links[1][1]">Pesanan Saya</RouterLink><ChevronRight :size="14"/></template>
    <slot name="crumb"/><span aria-current="page">{{trail}}</span>
   </nav>
   <slot/>
  </main>
  <footer class="account-footer"><div><span>© 2026 Rapih.in. All Right Reserved</span><nav aria-label="Navigasi bawah">
   <RouterLink v-for="[label,to] in links" :key="label" :to="to" v-bind="label === 'Pesanan Saya' && route.path.endsWith('/chat') ? { 'aria-current': 'location' } : {}">{{label}}</RouterLink>
  </nav></div></footer>
 </div>
</template>
