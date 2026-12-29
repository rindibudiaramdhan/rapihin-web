import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: { '^/api(?:/|\\?|$)': 'http://127.0.0.1:8787' },
    fs: {
      deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.local-db/**', '**/.dev.vars*', '**/.neon'],
    },
  },
})
