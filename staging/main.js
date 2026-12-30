import { createApp } from 'vue'
import '@fontsource-variable/plus-jakarta-sans'
import Status from './Status.vue'
import Customer from './Customer.vue'

createApp(/^\/customer\/?$/.test(location.pathname) ? Customer : Status).mount('#app')
