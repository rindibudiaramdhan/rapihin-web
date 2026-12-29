<script setup>
import { ref } from 'vue'
import { quality } from '../api/auth'

const props = defineProps({ code:String, disabled:Boolean })
const emit = defineEmits(['change','processing'])
const canvas = ref(null)
const ready = ref(false)
const busy = ref(false)
const error = ref('')

async function select(event) {
  const file = event.target.files[0]
  event.target.value = ''
  if (!file || busy.value || props.disabled) return
  error.value = ''
  busy.value = true
  emit('processing',true)
  let bitmap
  try {
    if (file.size>5*1024*1024) throw new Error()
    const header = new Uint8Array(await file.slice(0,8).arrayBuffer())
    const signature = file.type==='image/png' ? [137,80,78,71,13,10,26,10]
      : file.type==='image/jpeg' ? [255,216,255] : null
    if (!signature?.every((b,i)=>header[i]===b)) throw new Error()
    bitmap = await createImageBitmap(file)
    const scale = Math.min(1,512/Math.max(bitmap.width,bitmap.height))
    // Keep the selected photo intact until the replacement is fully encoded.
    const candidate = document.createElement('canvas')
    const width = candidate.width = Math.max(1,Math.round(bitmap.width*scale))
    const height = candidate.height = Math.max(1,Math.round(bitmap.height*scale))
    const ctx = candidate.getContext('2d')
    ctx.fillStyle = 'white'
    ctx.fillRect(0,0,width,height)
    ctx.drawImage(bitmap,0,0,width,height)
    const data = ctx.getImageData(0,0,width,height).data
    let rgb = ''
    for (let i=0;i<data.length;i+=4) rgb += String.fromCharCode(data[i],data[i+1],data[i+2])
    const photo = { width,height,rgb:btoa(rgb) }
    if (!canvas.value) return
    canvas.value.width = width
    canvas.value.height = height
    canvas.value.getContext('2d').drawImage(candidate,0,0)
    emit('change',photo)
    ready.value = true
  } catch {
    error.value = 'Pilih foto JPEG atau PNG yang valid, maksimal 5 MiB.' +
      (ready.value ? ' Foto sebelumnya tetap dipilih.' : '')
  } finally {
    bitmap?.close()
    busy.value = false
    emit('processing',false)
  }
}

function clear() {
  ready.value = false
  error.value = ''
  emit('change',undefined)
}

async function view() {
  busy.value = true
  error.value = ''
  try {
    const { width,height,rgb } = await quality('photo/'+props.code)
    canvas.value.width = width
    canvas.value.height = height
    const ctx = canvas.value.getContext('2d')
    const image = ctx.createImageData(width,height)
    const bytes = atob(rgb)
    for (let i=0,j=0;i<bytes.length;i+=3,j+=4) {
      image.data[j]=bytes.charCodeAt(i)
      image.data[j+1]=bytes.charCodeAt(i+1)
      image.data[j+2]=bytes.charCodeAt(i+2)
      image.data[j+3]=255
    }
    ctx.putImageData(image,0,0)
    ready.value = true
  } catch {
    error.value = 'Foto tidak dapat dimuat.'
  } finally { busy.value = false }
}
</script>

<template>
  <div class="proof">
    <label v-if="!code">Foto bukti (opsional)
      <input type="file" accept="image/jpeg,image/png" :disabled="busy || disabled" @change="select">
      <small>JPEG atau PNG, maksimal 5 MiB. Hindari wajah dan alamat.</small>
    </label>
    <button v-else-if="!ready" type="button" :disabled="busy" @click="view">Lihat foto bukti</button>
    <canvas v-show="ready" ref="canvas" role="img" aria-label="Bukti komplain" />
    <button v-if="ready" type="button" :disabled="busy || disabled" @click="clear">{{ code ? 'Tutup foto' : 'Hapus foto' }}</button>
    <p v-if="error" role="alert">{{ error }}</p>
  </div>
</template>

<style scoped src="./quality.css"></style>
<style scoped>
.proof { display:grid; min-width:0; gap:8px; margin-block:6px; }
canvas, input { max-width:100%; min-width:0; width:100%; border-radius:8px; }
</style>
