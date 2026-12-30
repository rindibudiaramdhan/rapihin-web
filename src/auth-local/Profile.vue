<script setup>
import { onMounted, ref } from 'vue'
import { profile } from '../api/auth'
import Areas from './Areas.vue'

const props = defineProps({ role: { type: String, required: true } })
defineEmits(['addresses'])
const data = ref()
const name = ref('')
const experience = ref('')
const vehicle = ref('')
const busy = ref(false)
const error = ref('')
const message = ref('')
const labels = {
  verifikasi: 'Menunggu verifikasi HR', revisi: 'Perlu revisi', ditolak: 'Pengajuan ditolak',
  training: 'Pelatihan wajib', aktif: 'Mitra aktif', ditangguhkan: 'Akun ditangguhkan',
}

async function load() {
  data.value = await profile(props.role)
  name.value = data.value?.preferredName ?? ''
  experience.value = data.value?.experience ?? ''
  vehicle.value = data.value?.vehicle ?? ''
}

async function run(body, path = props.role) {
  if (busy.value) return
  busy.value = true
  message.value = error.value = ''
  try {
    if (body) await profile(path, body)
    await load()
    if (body) message.value = props.role === 'hr' ? 'Keputusan tersimpan.' : 'Perubahan tersimpan.'
  } catch (e) {
    if (e.status === 401 || e.status === 403) data.value = undefined
    error.value = e.status === 409 ? 'Status sudah berubah. Muat ulang sebelum melanjutkan.'
      : e.status === 400 ? 'Periksa kembali isian Anda.' : 'Gagal mengakses profil. Periksa koneksi dan sesi Anda.'
  } finally {
    busy.value = false
  }
}
onMounted(() => run())
</script>

<template>
  <section class="profile" :aria-busy="busy">
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="message" role="status">{{ message }}</p>
    <template v-if="data !== undefined">
      <form v-if="role === 'customer'" @submit.prevent="run({ preferredName: name })">
        <label>Nama panggilan<input v-model.trim="name" required maxlength="60" /></label>
        <button :disabled="busy || !name">Simpan profil</button>
      </form>
      <template v-else-if="role === 'mitra'">
        <h2>{{ data ? labels[data.status] : 'Pengajuan mitra' }}</h2>
        <p v-if="data">Versi {{ data.revision }} · {{ data.experience }} · {{ data.vehicle }}</p>
        <p v-if="data?.reason">Catatan HR — {{ data.reason }}</p>
        <form v-if="!data || data.status === 'revisi'"
          @submit.prevent="run({ experience, vehicle, revision: data?.revision ?? 0 })">
          <label>Pengalaman menyetrika<textarea v-model.trim="experience" required maxlength="300" /></label>
          <label>Kendaraan<input v-model.trim="vehicle" required maxlength="60" /></label>
          <button :disabled="busy || !experience || !vehicle">{{ data ? 'Kirim revisi' : 'Ajukan profil' }}</button>
        </form>
        <template v-if="data?.material">
          <p>{{ data.material.content }}</p>
          <button :disabled="busy" @click="run({ material: data.material.id }, 'training')">Saya sudah memahami materi</button>
        </template>
      </template>
      <template v-else-if="role === 'hr'">
        <h2>Pengajuan mitra</h2>
        <p v-if="!data.length">Belum ada pengajuan untuk diperiksa.</p>
        <form v-for="item in data" :key="item.id + item.revision"
          @submit.prevent="run({ id: item.id, revision: item.revision, decision: item.decision, reason: item.reason })">
          <strong>{{ item.name }} · Versi {{ item.revision }}</strong>
          <p>Pengalaman — {{ item.experience }}</p>
          <p>Kendaraan — {{ item.vehicle }}</p>
          <label>Keputusan<select v-model="item.decision" required>
            <option disabled :value="undefined">Pilih keputusan</option>
            <option value="revisi">Minta revisi</option>
            <option value="training">Setujui untuk pelatihan</option>
            <option value="ditolak">Tolak pengajuan</option>
          </select></label>
          <label>Catatan untuk mitra<textarea v-model.trim="item.reason" required maxlength="300" /></label>
          <button :disabled="busy || !item.decision || !item.reason">Simpan keputusan</button>
        </form>
      </template>
    </template>
    <button v-if="error || role === 'hr' || data?.status === 'verifikasi'" class="reload" :disabled="busy"
      @click="run()">Muat ulang status</button>
    <Areas v-if="data !== undefined && (role === 'customer' || data?.status === 'aktif')" :role="role"
      @addresses="$emit('addresses', $event)" />
  </section>
</template>

<style scoped>
.profile, .profile form, .profile label { display: grid; gap: 12px; min-width: 0; }
.profile { margin-top: 18px; line-height: 1.5; }
.profile form { border-top: 1px solid var(--line); padding-top: 14px; }
.profile h2 { font-size: 1.15rem; }
.profile label { gap: 5px; font-weight: 600; }
.profile input, .profile textarea, .profile select {
  padding: 12px; width: 100%; min-width: 0; border-radius: 10px; background: var(--field);
  border: 1px solid var(--line); color: inherit; font: inherit; font-weight: 400;
}
.profile button { background: var(--role-strong); color: white; border-radius: 10px; padding: 12px; font-weight: 600; }
.profile .reload { background: var(--field); color: var(--role-strong); }
.profile button:disabled { opacity: .6; }
.profile [role=alert] { color: #a32828; }
</style>
