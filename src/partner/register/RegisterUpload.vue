<script setup>
import { Camera, CloudUpload, FileCheck2 } from '@lucide/vue'

defineProps({ id: String, label: String, camera: Boolean })
const file = defineModel()
const error = defineModel('error')

function select(event) {
  const input = event.target
  const selected = input.files[0]
  if (!selected) return
  input.value = ''
  const message = !/\.(jpe?g|png|pdf)$/i.test(selected.name) ? 'Pilih berkas JPG, PNG, atau PDF.'
    : selected.size > 5 * 1024 * 1024 ? 'Ukuran berkas melebihi 5 MB.' : ''
  error.value = message
  file.value = message ? null : selected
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
    <div v-if="camera || file" class="reg-actions">
      <label v-if="camera"><Camera :size="16" /> Ambil foto
        <input type="file" accept="image/jpeg,image/png" capture="user" @change="select" />
      </label>
      <button v-if="file" type="button" @click="file = null">Hapus berkas</button>
    </div>
  </div>
</template>
