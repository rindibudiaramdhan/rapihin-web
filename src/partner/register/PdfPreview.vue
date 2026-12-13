<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

const props = defineProps({ file: { type: File, required: true } })
const canvas = ref(null)
const status = ref('loading')
let task
let disposed = false

onMounted(async () => {
  try {
    const [pdf, data] = await Promise.all([import('pdfjs-dist'), props.file.arrayBuffer()])
    if (disposed) return
    pdf.GlobalWorkerOptions.workerSrc = workerUrl
    task = pdf.getDocument({ data, isEvalSupported: false })
    const doc = await task.promise
    const page = await doc.getPage(1)
    if (disposed) return
    const { width, height } = page.getViewport({ scale: 1 })
    const viewport = page.getViewport({ scale: Math.min(1200 / width, 1200 / height) })
    const target = canvas.value
    target.width = Math.ceil(viewport.width)
    target.height = Math.ceil(viewport.height)
    await page.render({ canvas: target, viewport }).promise
    status.value = 'ready'
  } catch {
    if (!disposed) status.value = 'error'
  } finally {
    task?.destroy()
    task = null
  }
})

onUnmounted(() => {
  disposed = true
  task?.destroy()
  task = null
})
</script>

<template>
  <canvas ref="canvas" v-show="status === 'ready'" role="img" aria-label="Halaman pertama PDF"></canvas>
  <p v-if="status === 'loading'" role="status">Menyiapkan pratinjau PDF…</p>
  <p v-if="status === 'error'" role="status">Pratinjau tidak tersedia. Periksa PDF di tab baru atau pilih berkas lain.</p>
</template>

<style scoped>
canvas { display: block; width: 100%; height: 280px; object-fit: contain; background: var(--field); border-radius: var(--radius-control); }
</style>
