<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { Camera, CameraOff, Check, RotateCcw, Upload, X } from '@lucide/vue'

const emit = defineEmits(['close', 'use', 'upload'])
const dialog = ref(null)
const video = ref(null)
const canvas = ref(null)
const stage = ref('opening')
const message = ref('')
let stream

function stopCamera() {
  stream?.getTracks().forEach(track => track.stop())
  stream = null
  if (video.value) video.value.srcObject = null
}

function close() {
  stopCamera()
  dialog.value?.close()
  emit('close')
}

function fail(text) {
  stopCamera()
  message.value = text
  stage.value = 'error'
}

async function openCamera() {
  stage.value = 'opening'
  if (!window.isSecureContext) {
    return fail('Kamera memerlukan HTTPS atau localhost. Buka halaman melalui koneksi aman atau unggah foto.')
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    return fail('Browser ini tidak mendukung akses kamera. Gunakan browser lain atau unggah foto.')
  }
  try {
    const media = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: 'user' }, width: { ideal: 1280 }, height: { ideal: 960 } },
    })
    if (!dialog.value?.open) {
      media.getTracks().forEach(track => track.stop())
      return
    }
    stream = media
    const track = media.getVideoTracks()[0]
    track.onended = () => {
      if (stream === media) fail('Kamera terputus. Sambungkan kembali kamera atau unggah foto.')
    }
    video.value.srcObject = media
    await video.value.play()
    if (stream === media) stage.value = 'live'
  } catch (error) {
    const reasons = {
      NotSupportedError: 'Browser ini tidak mendukung akses kamera. Gunakan browser lain atau unggah foto.',
      NotAllowedError: 'Akses kamera ditolak. Izinkan kamera di pengaturan situs, lalu coba lagi.',
      NotFoundError: 'Kamera tidak ditemukan. Hubungkan kamera atau unggah foto.',
      NotReadableError: 'Kamera tidak dapat digunakan. Tutup aplikasi lain yang memakai kamera, lalu coba lagi.',
    }
    fail(reasons[error.name] || 'Kamera tidak dapat dibuka. Coba lagi atau unggah foto.')
  }
}

function capture() {
  const source = video.value
  const target = canvas.value
  if (!source.videoWidth || !source.videoHeight) return fail('Gambar belum tersedia. Coba lagi.')
  const scale = Math.min(1, 1600 / Math.max(source.videoWidth, source.videoHeight))
  target.width = Math.round(source.videoWidth * scale)
  target.height = Math.round(source.videoHeight * scale)
  target.getContext('2d').drawImage(source, 0, 0, target.width, target.height)
  stopCamera()
  stage.value = 'review'
}

function save() {
  stage.value = 'saving'
  canvas.value.toBlob(blob => {
    if (!dialog.value?.open) return
    if (!blob || blob.size > 5 * 1024 * 1024) return fail('Foto tidak dapat disimpan. Coba ambil foto lagi.')
    emit('use', new File([blob], 'selfie.jpg', { type: 'image/jpeg' }))
    close()
  }, 'image/jpeg', 0.9)
}

function upload() {
  close()
  emit('upload')
}

onMounted(() => {
  dialog.value.showModal()
  openCamera()
  window.addEventListener('pagehide', close)
})
onUnmounted(() => {
  window.removeEventListener('pagehide', close)
  stopCamera()
})
</script>

<template>
  <dialog ref="dialog" class="selfie-camera" aria-labelledby="camera-title" @cancel.prevent="close">
    <div class="camera-heading">
      <h2 id="camera-title">{{ stage === 'review' ? 'Periksa foto' : 'Foto selfie' }}</h2>
      <button type="button" aria-label="Tutup kamera" @click="close"><X :size="20" /></button>
    </div>
    <div v-if="stage === 'error'" role="alert">
      <CameraOff :size="28" />
      <p>{{ message }}</p>
    </div>
    <div v-else class="camera-frame">
      <video v-show="stage === 'live'" ref="video" muted playsinline aria-label="Pratinjau kamera"></video>
      <canvas v-show="stage === 'review' || stage === 'saving'" ref="canvas" role="img" aria-label="Hasil foto"></canvas>
      <div v-if="stage === 'opening'" role="status">Izinkan akses kamera di browser untuk mulai mengambil foto.</div>
    </div>
    <div class="camera-controls">
      <button v-if="stage === 'live'" type="button" class="button primary" @click="capture">
        <Camera :size="20" /> Potret
      </button>
      <template v-else-if="stage === 'review' || stage === 'saving'">
        <button type="button" class="button primary" :disabled="stage === 'saving'" @click="save">
          <Check :size="18" /> Gunakan Foto
        </button>
        <button type="button" class="button secondary" :disabled="stage === 'saving'" @click="openCamera">
          <RotateCcw :size="18" /> Ambil Ulang
        </button>
      </template>
      <template v-else-if="stage === 'error'">
        <button type="button" class="button primary" @click="openCamera">Coba Lagi</button>
        <button type="button" class="button secondary" @click="upload"><Upload :size="18" /> Unggah Foto</button>
      </template>
    </div>
  </dialog>
</template>

<style scoped>
.registration dialog.selfie-camera { width: min(460px, 100% - 24px); padding: 16px; max-height: 94dvh; }
.registration .selfie-camera button { float: none; margin: 0; }
.camera-heading { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.camera-frame, [role=alert] { overflow: hidden; border-radius: 12px; background: var(--field); }
[role=status], [role=alert] { text-align: center; padding: 24px 16px; }
.camera-frame video, .camera-frame canvas { display: block; width: 100%; max-height: 48dvh; object-fit: contain; }
.camera-frame video { transform: scaleX(-1); }
.camera-controls { display: flex; flex-wrap: wrap; gap: 10px; }
.camera-controls:not(:empty) { margin-top: 16px; }
.camera-controls .button { flex: 1 0 165px; }
</style>
