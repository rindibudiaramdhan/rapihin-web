<script setup>
import { onMounted, ref } from 'vue'
import { profile } from '../api/auth'
import Dispatch from './Dispatch.vue'

const props = defineProps({ role: { type: String, required: true } })
const emit = defineEmits(['addresses'])
const customer = props.role === 'customer'
const path = customer ? 'addresses' : 'coverage'
const areas = ref([])
const addresses = ref([])
const edit = ref(null)
const removing = ref(null)
const selected = ref([])
const available = ref(false)
const ready = ref([])
const assigned = ref(false)
const coverageVersion = ref(0)
const busy = ref(false)
const message = ref('')
const error = ref('')

function open(item) {
  const { id, label, area, recipient, phone, street, note } = item ?? { area: areas.value[0]?.id }
  edit.value = { id, label, area, recipient, phone, street, note }
  removing.value = null
  message.value = error.value = ''
}

async function refresh(body) {
  if (busy.value) return
  busy.value = true
  message.value = error.value = ''
  try {
    if (body) {
      await profile(path, body)
      edit.value = removing.value = null
      message.value = customer ? 'Daftar alamat diperbarui.' : 'Ketersediaan tersimpan.'
    }
    const [options, data] = await Promise.all([profile('areas'), profile(path)])
    areas.value = options
    if (customer) {
      addresses.value = data
      emit('addresses', data)
    } else {
      selected.value = data.areas
      available.value = data.available
      ready.value = options.filter(a => data.available && data.areas.includes(a.id)).map(a => a.name)
      coverageVersion.value++
    }
  } catch (e) {
    if ([401,403].includes(e.status)) {
      addresses.value = areas.value = ready.value = []
      if (customer) emit('addresses', null)
      edit.value = null
    }
    error.value = e.status === 400 ? 'Periksa isian dan nomor HP Indonesia.'
      : e.status === 409 ? 'Status atau area berubah. Muat ulang halaman.'
        : 'Periksa koneksi dan muat ulang untuk memastikan status terbaru.'
  } finally {
    busy.value = false
  }
}
onMounted(() => refresh())
</script>

<template>
  <section class="areas" :aria-busy="busy">
    <h2>{{ customer ? 'Alamat saya' : 'Wilayah layanan' }}</h2>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="message" role="status">{{ message }}</p>
    <template v-if="customer">
      <form v-if="edit" @submit.prevent="refresh({ ...edit, action: 'save' })">
        <label>Label alamat<input v-model="edit.label" required maxlength="40" placeholder="Rumah atau kantor" /></label>
        <label>Penerima<input v-model="edit.recipient" required maxlength="100" /></label>
        <label>Nomor HP penerima<input v-model="edit.phone" type="tel" required maxlength="30" placeholder="0812…" /></label>
        <label>Wilayah<select v-model="edit.area" required>
          <option v-for="a in areas" :key="a.id" :value="a.id">{{ a.name }}</option>
        </select></label>
        <label>Alamat lengkap<textarea v-model="edit.street" required maxlength="300" /></label>
        <label>Petunjuk (opsional)<input v-model="edit.note" maxlength="200" /></label>
        <div class="actions">
          <button type="button" :disabled="busy" @click="edit = null">Batal</button>
          <button class="save" :disabled="busy">Simpan alamat</button>
        </div>
      </form>
      <template v-else>
        <article v-for="item in addresses" :key="item.id">
          <strong>{{ item.label }}</strong> <span v-if="item.main">Utama</span>
          <p>{{ item.recipient }} · {{ item.phone }}</p>
          <p>{{ item.street }}, {{ item.name }}</p>
          <p v-if="item.note">{{ item.note }}</p>
          <p v-if="!item.active">Di luar wilayah layanan</p>
          <template v-if="removing === item.id">
            <p>Hapus alamat ini?</p>
            <div class="actions">
              <button :disabled="busy" @click="removing = null">Batal</button>
              <button :disabled="busy" @click="refresh({ action: 'archive', id: item.id })">Ya, hapus</button>
            </div>
          </template>
          <div v-else class="actions">
            <button :disabled="busy" @click="open(item)">Ubah</button>
            <template v-if="!item.main">
              <button :disabled="busy || !item.active" @click="refresh({ action: 'main', id: item.id })">Jadikan utama</button>
              <button :disabled="busy" @click="removing = item.id">Hapus</button>
            </template>
          </div>
        </article>
        <button :disabled="busy || !areas.length" @click="open()">Tambah alamat</button>
      </template>
    </template>
    <form v-else @submit.prevent="refresh({ areas: selected, available })">
      <p>{{ assigned ? 'Sedang menangani satu pesanan' : ready.length ? 'Siap di ' + ready.join(', ') : 'Belum tersedia untuk pesanan' }}</p>
      <label v-for="a in areas" :key="a.id" class="choice">
        <input v-model="selected" type="checkbox" :value="a.id" /> {{ a.name }}
      </label>
      <label class="choice"><input v-model="available" type="checkbox" /> Siap menerima pesanan</label>
      <p v-if="available && !selected.length">Pilih minimal satu wilayah.</p>
      <button class="save" :disabled="busy || (available && !selected.length)">Simpan ketersediaan</button>
    </form>
    <Dispatch v-if="!customer && coverageVersion" :version="coverageVersion" @assigned="assigned = $event" />
  </section>
</template>

<style scoped>
.areas, form, label { display: grid; min-width: 0; gap: 10px; }
.areas { margin-top: 10px; border-top: 1px solid var(--line); padding-top: 16px; }
h2 { font-size: 1.15rem; }
article { padding: 14px; background: var(--field); border-radius: 12px; }
span { color: var(--role-strong); font-weight: 600; margin-left: 6px; }
label { font-weight: 600; gap: 4px; }
input, textarea, select { width: 100%; min-width: 0; font: inherit; font-weight: 400; color: inherit;
  background: var(--field); border: 1px solid var(--line); border-radius: 10px; padding: 10px; }
.actions, .choice { display: flex; flex-wrap: wrap; gap: 9px; align-items: center; }
.actions { margin-top: 8px; }
.choice { min-height: 44px; }
.choice input { width: 20px; height: 20px; accent-color: var(--role-strong); }
button { min-height: 44px; padding: 8px 10px; background: white; color: var(--role-strong);
  border: 1px solid var(--role-strong); border-radius: 10px; font-weight: 600; }
.save { background: var(--role-strong); color: white; }
button:disabled { opacity: .55; }
[role=alert] { color: #a32828; }
</style>
