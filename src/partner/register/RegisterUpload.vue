<script setup>
import { Camera, CloudUpload, FileCheck2 } from '@lucide/vue'
import { ref, watch } from 'vue'

defineProps({ id: String, label: String, camera: Boolean })
const file = defineModel()
const error = defineModel('error')
const preview = ref('')
const isPdf = ref(false)
let selection = 0

watch(file, (value, previous, cleanup) => {
  preview.value = ''
  if (!value) return
  isPdf.value = /\.pdf$/i.test(value.name)
  const mime = isPdf.value ? 'application/pdf' : /\.png$/i.test(value.name) ? 'image/png' : 'image/jpeg'
  const url = URL.createObjectURL(value.slice(0, value.size, mime))
  preview.value = url
  cleanup(() => URL.revokeObjectURL(url))
}, { immediate: true })

async function select(event) {
  const input = event.target
  const selected = input.files[0]
  if (!selected) return
  input.value = ''
  const current = ++selection
  file.value = null
  let message = !/\.(jpe?g|png|pdf)$/i.test(selected.name) ? 'Pilih berkas JPG, PNG, atau PDF.'
    : selected.size > 5 * 1024 * 1024 ? 'Ukuran berkas melebihi 5 MB.' : ''
  if (!message) {
    try {
      const header = new Uint8Array(await selected.slice(0, 8).arrayBuffer())
      const signature = /\.pdf$/i.test(selected.name) ? [37, 80, 68, 70, 45]
        : /\.png$/i.test(selected.name) ? [137, 80, 78, 71, 13, 10, 26, 10] : [255, 216, 255]
      if (!signature.every((byte, i) => header[i] === byte)) message = 'Isi berkas tidak sesuai format. Pilih berkas lain.'
    } catch {
      message = 'Berkas tidak dapat dibaca. Coba pilih ulang.'
    }
  }
  if (current !== selection) return
  error.value = message
  file.value = message ? null : selected
}

function imageError() {
  file.value = null
  error.value = 'Gambar tidak dapat dibuka. Pilih gambar lain.'
}
</script>

<template>
  <div class="reg-field">
    <label :for="id">{{ label }} <b aria-hidden="true">*</b></label>
    <div class="reg-upload">
      <input :id="id" type="file" accept=".jpg,.jpeg,.png,.pdf" aria-required="true"
        :aria-invalid="!!error" :aria-describedby="id + '-info'" @change="select" />
      <component :is="file ? FileCheck2 : camera ? Camera : CloudUpload" :size="34" aria-hidden="true" />
      <div :id="id + '-info'" aria-live="polite">
        <span v-if="file">{{ file.name }} · Ganti berkas</span>
        <span v-else>{{ camera ? 'Pilih foto atau unggah berkas' : 'Unggah KTP, SIM, atau paspor' }}</span>
        <strong>Format JPG, PNG, PDF · Maksimal 5 MB</strong>
        <p v-if="error" role="alert">{{ error }}</p>
      </div>
    </div>
    <div v-if="preview" class="file-preview">
      <template v-if="isPdf">
        <object :data="preview" type="application/pdf" :aria-label="'Pratinjau ' + label" />
        <a :href="preview" target="_blank" rel="noopener">Buka pratinjau PDF di tab baru</a>
      </template>
      <img v-else :key="preview" :src="preview" :alt="'Pratinjau ' + label" @error="imageError" />
    </div>
    <div v-if="camera || file" class="reg-actions">
      <label v-if="camera"><Camera :size="16" /> Ambil foto
        <input type="file" accept="image/jpeg,image/png" capture="user" @change="select" />
      </label>
      <button v-if="file" type="button" @click="file = null">Hapus berkas</button>
    </div>
  </div>
</template>

<style scoped>
.file-preview { margin-top: 12px; text-align: center; }
.file-preview img, .file-preview object {
  display: block;
  width: 100%;
  height: 200px;
  object-fit: contain;
  background: var(--field);
  border-radius: var(--radius-control);
}
.file-preview object { height: 280px; }
</style>
