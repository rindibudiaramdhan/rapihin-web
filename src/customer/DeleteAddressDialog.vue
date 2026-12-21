<script setup>
import { computed, nextTick, ref } from 'vue'
import { Trash2 } from '@lucide/vue'
import { book, useDemoFailure } from './useCustomerProfile'

const emit = defineEmits(['removed'])
const dialog = ref()
const id = ref()
const selected = computed(() => book.addresses.find(item => item.id === id.value))
const message = ref('')
const closing = ref(false)
const fail = useDemoFailure('hapus')

async function open(addressId) {
  id.value = addressId
  message.value = ''
  await nextTick()
  dialog.value.showModal()
}

async function remove() {
  if (closing.value) return
  const index = book.addresses.findIndex(item => item.id === id.value)
  if (index < 0 || book.primaryId === id.value) {
    message.value = 'Alamat ini tidak dapat dihapus.'
    return
  }
  if (fail()) {
    message.value = 'Alamat gagal dihapus. Silakan coba lagi.'
    return
  }
  // Keep the backdrop inert while the confirmation fades out.
  closing.value = true
  await dialog.value.animate([{ opacity: 1 }, { opacity: 0 }], 200).finished
  if (!dialog.value) return
  dialog.value.close()
  closing.value = false
  book.addresses.splice(index, 1)
  await nextTick()
  emit('removed')
}

defineExpose({ open })
</script>

<template>
  <dialog ref="dialog" aria-labelledby="delete-title" aria-describedby="delete-description" class="account-card delete-address"
    @cancel="closing && $event.preventDefault()">
    <span class="delete-icon"><Trash2 :size="24" /></span>
    <h2 id="delete-title">Hapus Alamat "{{ selected?.label }}"?</h2>
    <p id="delete-description">Apakah Anda yakin ingin menghapus alamat ini? Alamat yang sudah dihapus tidak dapat dikembalikan.</p>
    <p v-if="message" role="alert">{{ message }}</p>
    <div>
      <button class="account-outline" :disabled="closing" autofocus @click="dialog.close()">Batal</button>
      <button class="account-primary" :disabled="closing" @click="remove">Ya, Hapus Alamat</button>
    </div>
  </dialog>
</template>

<style scoped>
.delete-address {
  width: 448px;
  padding: 28px;
  color: inherit;
  text-align: center;
  transform: translateY(-12px);
  max-height: calc(100dvh - 48px);
  box-shadow: 0 10px 24px #001d311a;
}
.delete-address::backdrop { background: rgb(255 255 255 / 50%); }
.delete-icon {
  display: grid;
  place-items: center;
  margin: 0 auto 19px;
  border-radius: 50%;
  width: 56px;
  height: 56px;
  background: #ffdad6;
  color: #ba1a1a;
}
.delete-address h2 { font-size: 20px; line-height: 26px; }
.delete-address p { line-height: 24px; margin: 8px auto 0; max-width: 360px; color: var(--customer-muted); }
.delete-address [role=alert] { color: #ba1a1a; }
.delete-address div { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 24px; }
.delete-address button { flex: 1 0 155px; min-height: 48px; font-size: 16px; }
.delete-address .account-primary { background: #ba1a1a; }
.delete-address .account-primary:hover { background: #901414; }
@media (max-width: 420px) {
  .delete-address { padding: 20px; transform: none; }
}
</style>
