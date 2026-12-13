<script setup>
import { Camera, CloudUpload, FileCheck2, ImagePlus } from '@lucide/vue'
import { ref, watch } from 'vue'
import PdfPreview from './PdfPreview.vue'
import SelfieCamera from './SelfieCamera.vue'

const props = defineProps({ id: String, label: String, camera: Boolean })
const cameraOpen = ref(false)
const picker = ref(null)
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

function select(event) {
  const selected = event.target.files[0]
  event.target.value = ''
  setFile(selected)
}

async function setFile(selected) {
  if (!selected) return
  const current = ++selection
  file.value = null
  const allowed = props.camera ? /\.(jpe?g|png)$/i : /\.(jpe?g|png|pdf)$/i
  let message = !allowed.test(selected.name) ? (props.camera ? 'Pilih foto JPG atau PNG.' : 'Pilih berkas JPG, PNG, atau PDF.')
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
    <label :for="camera ? id + '-camera' : id">{{ label }} <b aria-hidden="true">*</b></label>
    <div v-if="camera" class="reg-upload selfie-box">
      <button :id="id + '-camera'" type="button" class="open-camera" aria-label="Ambil Foto" aria-haspopup="dialog"
        :aria-invalid="!!error" :aria-describedby="id + '-info'" @click="cameraOpen = true">
        <Camera :size="30" aria-hidden="true" /> Ambil Foto
      </button>
      <div :id="id + '-info'" aria-live="polite">
        <span v-if="file">{{ file.name }}</span>
        <strong>Format JPG, PNG · Maksimal 5 MB</strong>
        <p v-if="error" role="alert">{{ error }}</p>
      </div>
    </div>
    <div v-else class="reg-upload">
      <input :id="id" type="file" accept=".jpg,.jpeg,.png,.pdf" aria-required="true"
        :aria-invalid="!!error" :aria-describedby="id + '-info'" @change="select" />
      <component :is="file ? FileCheck2 : CloudUpload" :size="34" aria-hidden="true" />
      <div :id="id + '-info'" aria-live="polite">
        <span v-if="file">{{ file.name }} · Ganti berkas</span>
        <span v-else>Unggah KTP, SIM, atau paspor</span>
        <strong>Format JPG, PNG, PDF · Maksimal 5 MB</strong>
        <p v-if="error" role="alert">{{ error }}</p>
      </div>
    </div>
    <div v-if="preview" class="file-preview">
      <template v-if="isPdf">
        <PdfPreview :key="preview" :file="file" />
        <a :href="preview" target="_blank" rel="noopener">Buka pratinjau PDF di tab baru</a>
      </template>
      <img v-else :key="preview" :src="preview" :alt="'Pratinjau ' + label" @error="imageError" />
    </div>
    <div v-if="camera || file" class="reg-actions">
      <label v-if="camera"><ImagePlus :size="16" /> Unggah Foto
        <input :id="id" ref="picker" type="file" accept="image/jpeg,image/png" @change="select" />
      </label>
      <button v-if="file" type="button" @click="file = null">Hapus berkas</button>
    </div>
    <SelfieCamera v-if="cameraOpen" @close="cameraOpen = false" @use="setFile" @upload="picker.click()" />
  </div>
</template>

<style scoped>
.registration .selfie-box .open-camera { flex-direction: column; font-size: 1rem; min-height: 60px; }
.open-camera::after { content: ''; position: absolute; inset: 0; }
.file-preview { margin-top: 12px; text-align: center; }
.file-preview img {
  display: block;
  width: 100%;
  height: 200px;
  object-fit: contain;
  background: var(--field);
  border-radius: var(--radius-control);
}
</style>
