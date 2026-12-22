<script setup>
import { nextTick, onMounted, onUnmounted, ref } from 'vue'
import { Camera, CameraOff, RotateCcw, Upload } from '@lucide/vue'

const emit = defineEmits(['select', 'upload', 'cancel'])
const video = ref(null)
const still = ref(null)
const state = ref('opening')
const error = ref('')
const controls = ref(null)
let stream
let session = 0

function stop() {
  session++
  for (const track of stream?.getTracks() || []) {
    track.onended = null
    track.stop()
  }
  stream = null
  if (video.value) video.value.srcObject = null
}

function show(next) {
  state.value = next
  nextTick(() => controls.value?.querySelector('button:not(:disabled)')?.focus())
}

function fail(reason) {
  stop()
  error.value = reason
  show('error')
}

async function open() {
  stop()
  const current = session
  show('opening')
  if (!window.isSecureContext) return fail('Kamera memerlukan HTTPS atau localhost. Anda bisa mengunggah gambar.')
  if (!navigator.mediaDevices?.getUserMedia) return fail('Browser ini tidak mendukung kamera. Pilih Unggah Gambar.')
  try {
    const media = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'user' } }, audio: false,
    })
    if (session !== current) {
      media.getTracks().forEach(track => track.stop())
      return
    }
    stream = media
    const [track] = stream.getVideoTracks()
    track.onended = () => {
      if (session === current) fail('Kamera terputus. Sambungkan kembali atau unggah gambar.')
    }
    video.value.srcObject = media
    await video.value.play()
    if (session === current) show('live')
  } catch (e) {
    if (session !== current) return
    const messages = {
      NotAllowedError: 'Akses kamera ditolak. Izinkan kamera di pengaturan situs, lalu coba lagi.',
      NotFoundError: 'Kamera tidak ditemukan. Hubungkan kamera atau unggah gambar.',
      NotReadableError: 'Kamera tidak dapat digunakan. Tutup aplikasi lain yang memakai kamera.',
    }
    fail(messages[e.name] || 'Kamera tidak dapat dibuka. Coba lagi atau unggah gambar.')
  }
}

function capture() {
  const source = video.value
  const side = Math.min(source.videoWidth, source.videoHeight)
  if (!side || source.readyState < 2) return fail('Gambar belum tersedia. Coba lagi.')
  const canvas = still.value
  canvas.width = canvas.height = Math.min(side, 512)
  try {
    canvas.getContext('2d').drawImage(source, (source.videoWidth - side) / 2,
      (source.videoHeight - side) / 2, side, side, 0, 0, canvas.width, canvas.height)
    stop()
    show('review')
  } catch {
    fail('Gambar tidak dapat diambil. Coba lagi.')
  }
}

function accept() {
  const current = session
  state.value = 'saving'
  still.value.toBlob(blob => {
    if (session !== current) return
    if (!blob?.size) return fail('Foto tidak dapat diproses. Ambil foto lagi atau unggah gambar.')
    emit('select', blob)
  }, 'image/jpeg', 0.92)
}

function exit(action) {
  stop()
  emit(action)
}

function pageHidden() {
  exit('cancel')
}

onMounted(() => {
  open()
  window.addEventListener('pagehide', pageHidden)
})
onUnmounted(() => {
  stop()
  window.removeEventListener('pagehide', pageHidden)
})
</script>

<template>
  <div class="photo-camera">
    <div v-if="state === 'error'" class="camera-info" role="alert">
      <CameraOff :size="28" />
      <p>{{ error }}</p>
    </div>
    <div v-else class="camera-display" :class="{ live: state === 'live' }">
      <p v-if="state === 'opening'" class="camera-info" role="status">Izinkan kamera di browser untuk mengambil foto.</p>
      <video v-show="state === 'live'" ref="video" playsinline muted aria-label="Pratinjau kamera"></video>
      <canvas v-show="state === 'review' || state === 'saving'" ref="still" aria-label="Hasil foto"></canvas>
    </div>
    <div ref="controls" class="camera-actions">
      <template v-if="state === 'review' || state === 'saving'">
        <button type="button" class="account-outline" :disabled="state === 'saving'" @click="open">
          <RotateCcw :size="18" /> Ambil Ulang
        </button>
        <button type="button" class="account-primary" :disabled="state === 'saving'" @click="accept">Gunakan Foto</button>
      </template>
      <template v-else>
        <button v-if="state === 'opening'" type="button" class="account-outline" @click="exit('cancel')">Batal</button>
        <button v-if="state === 'error'" type="button" class="account-outline" @click="open">Coba Lagi</button>
        <button type="button" :class="state === 'error' ? 'account-primary' : 'account-outline'" @click="exit('upload')">
          <Upload :size="18" /> Unggah Gambar
        </button>
        <button v-if="state === 'live'" type="button" class="account-primary" @click="capture">
          <Camera :size="18" /> Potret
        </button>
      </template>
    </div>
  </div>
</template>

<style scoped>
.photo-camera { margin-block: 18px 8px; }
.camera-info { padding: 28px 16px; border-radius: 12px; text-align: center; background: #edf2ff; }
.camera-info[role=alert] { background: #fff0ef; color: #ac2328; }
.camera-display { padding: 12px; background: #eef3f8; border-radius: 12px; }
.camera-display.live { background: #123a40; }
.camera-display :is(video,canvas) {
  display: block; width: min(100%, 45dvh, 320px); aspect-ratio: 1;
  margin: auto; border-radius: 50%; object-fit: cover; outline: 2px solid white; outline-offset: 3px;
}
.camera-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 18px; }
.camera-actions button { flex: 1 0 170px; display: flex; justify-content: center; align-items: center; gap: 8px; min-height: 46px; }
</style>
