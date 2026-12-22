<script setup>
import { ref } from 'vue'
import { Camera, ChevronRight, Upload, X } from '@lucide/vue'
import CustomerPhotoCamera from './CustomerPhotoCamera.vue'

const emit = defineEmits(['select'])
const camera = ref(false)
const trigger = ref(null)
const dialog = ref(null)
const input = ref(null)

function close() {
  camera.value = false
  dialog.value.close()
  trigger.value.focus()
}

function upload() {
  close()
  input.value.click()
}

function acceptPhoto(file) {
  close()
  emit('select', file)
}

function selected(event) {
  const file = event.target.files[0]
  event.target.value = ''
  trigger.value.focus()
  if (file) emit('select', file)
}
</script>

<template>
  <button ref="trigger" type="button" class="change-photo" aria-haspopup="dialog"
    aria-describedby="photo-hint" @click="dialog.showModal()">
    <Camera :size="16" aria-hidden="true" /> Ubah Foto
  </button>
  <small id="photo-hint">JPG, PNG, atau WebP hingga 5 MB</small>
  <input ref="input" type="file" hidden accept="image/jpeg,image/png,image/webp"
    aria-label="Pilih gambar profil" @change="selected" @cancel="trigger.focus()" />
  <dialog ref="dialog" class="photo-picker" aria-labelledby="photo-title" @cancel.prevent="close">
    <div class="picker-heading">
      <h2 id="photo-title">{{ camera ? 'Ambil Foto' : 'Ubah Foto' }}</h2>
      <button type="button" aria-label="Tutup" @click="close"><X :size="20" /></button>
    </div>
    <CustomerPhotoCamera v-if="camera" @cancel="close" @select="acceptPhoto" @upload="upload" />
    <template v-else>
      <button class="source" type="button" autofocus @click="camera = true">
        <span class="account-icon"><Camera :size="23" /></span>
        <span>Ambil Foto<small>Gunakan kamera perangkat</small></span>
        <ChevronRight :size="18" />
      </button>
      <button class="source" type="button" @click="upload">
        <span class="account-icon"><Upload :size="23" /></span>
        <span>Unggah Gambar<small>JPG, PNG, atau WebP hingga 5 MB</small></span>
        <ChevronRight :size="18" />
      </button>
      <button type="button" class="cancel-source" @click="close">Batal</button>
    </template>
  </dialog>
</template>

<style scoped>
#photo-hint, .source small {
  display: block; margin-top: 4px; font-size: 13px; line-height: 18px;
  font-weight: 500; color: var(--customer-muted);
}
.photo-picker {
  width: min(488px, 100% - 28px); max-height: 92dvh; padding: 20px 24px 14px;
  background: white; border: 1px solid var(--customer-line); border-radius: 16px;
  color: var(--customer-ink); box-shadow: 0 16px 48px #131b2e22;
}
.photo-picker::backdrop { background: rgb(19 27 46 / 32%); }
.picker-heading, .photo-picker button { display: flex; align-items: center; }
.picker-heading { justify-content: space-between; padding-bottom: 12px; border-bottom: 1px solid var(--customer-line); }
.photo-picker button { color: inherit; background: none; border: 0; font-weight: 700; min-height: 44px; }
.picker-heading button { justify-content: center; width: 44px; }
.photo-picker .source {
  width: 100%; padding: 14px; gap: 14px; text-align: left; margin-top: 14px;
  border: 1px solid #bfc7d2; border-radius: 12px;
}
.source:hover { border-color: var(--customer-link); background: #f3fffb; }
.source > :last-child { color: var(--customer-link); margin-left: auto; flex-shrink: 0; }
.source .account-icon { flex-shrink: 0; }
.photo-picker .cancel-source { justify-content: center; width: 100%; margin-top: 10px; color: var(--customer-link); }
@media (max-width: 420px) {
  .photo-picker { padding: 12px 14px; }
  .photo-picker .source { gap: 10px; padding: 12px 8px; }
}
</style>
