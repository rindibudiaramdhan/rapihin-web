import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  root: 'staging',
  plugins: [vue(), {
    name: 'staging-entry-pages',
    enforce: 'post',
    generateBundle(_, bundle) {
      const index = bundle['index.html']
      if (index?.type !== 'asset') throw new Error('Missing staging index')
      for (const fileName of ['status.html', 'customer/index.html']) {
        this.emitFile({ type: 'asset', fileName, source: index.source })
      }
    },
  }],
  resolve: { alias: { '/logo.svg': fileURLToPath(new URL('./public/logo.svg', import.meta.url)) } },
  envDir: false,
  publicDir: false,
  build: { outDir: '../dist-staging', emptyOutDir: true },
})
