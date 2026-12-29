import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  root: 'staging',
  plugins: [vue()],
  resolve: { alias: { '/logo.svg': fileURLToPath(new URL('./public/logo.svg', import.meta.url)) } },
  envDir: false,
  publicDir: false,
  build: { outDir: '../dist-staging', emptyOutDir: true },
})
