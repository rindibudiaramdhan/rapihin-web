import { onUnmounted, ref } from 'vue'

const formats = ['image/jpeg', 'image/png', 'image/webp']

function fileError(file) {
  if (!formats.includes(file.type)) return 'Pilih foto JPG, PNG, atau WebP.'
  if (!file.size) return 'File kosong. Pilih foto lain.'
  if (file.size > 5_000_000) return 'Ukuran melebihi 5 MB. Pilih foto lain.'
  return ''
}

// Only keep the central square, never the source file or its metadata.
function thumbnail(bitmap) {
  const side = Math.min(bitmap.width, bitmap.height)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = Math.min(side, 256)
  const context = canvas.getContext('2d')
  context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2,
    side, side, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/png')
}

export function useProfilePhoto(draft) {
  const busy = ref(false)
  const error = ref('')
  let request = 0

  function cancel() {
    request++
    busy.value = false
    error.value = ''
  }

  async function select(file) {
    cancel()
    const current = request
    error.value = fileError(file)
    if (error.value) return
    busy.value = true
    let bitmap
    try {
      bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
      if (request === current) draft.avatar = thumbnail(bitmap)
    } catch {
      if (request === current) error.value = 'Foto tidak dapat dibaca. Pilih file lain.'
    } finally {
      bitmap?.close()
      if (request === current) busy.value = false
    }
  }

  onUnmounted(cancel)
  return { busy, error, select, cancel }
}
