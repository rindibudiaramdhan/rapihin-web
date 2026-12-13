<script setup>
import { BadgeCheck, ClipboardList, GraduationCap, Pencil, X } from '@lucide/vue'
import { computed, nextTick, ref } from 'vue'
import { applicantLabels, useApplicants } from '../applicants'
import OpsLayout from './OpsLayout.vue'

const { applicants, warning, change } = useApplicants()
const query = ref('')
const filter = ref('')
const selectedId = ref('')
const selected = computed(() => applicants.value.find((applicant) => applicant.id === selectedId.value))
const currentStatus = ref('')
const note = ref('')
const message = ref('')
const formError = ref('')
const dialog = ref(null)
const metrics = [
  { status: 'verifikasi', icon: ClipboardList }, { status: 'revisi', icon: Pencil },
  { status: 'training', icon: GraduationCap }, { status: 'aktif', icon: BadgeCheck },
]
const list = computed(() => {
  const search = query.value.trim().toLowerCase()
  return applicants.value.filter((applicant) => (!filter.value || applicant.status === filter.value) &&
    [applicant.name, applicant.area].join(' ').toLowerCase().includes(search))
})
const eventTime = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })

async function openApplicant(applicant) {
  selectedId.value = applicant.id
  currentStatus.value = applicant.status
  note.value = ''
  formError.value = ''
  message.value = ''
  await nextTick()
  dialog.value.showModal()
}

function decide(status) {
  if (status !== 'training' && !note.value.trim()) {
    formError.value = 'Isi catatan HR untuk menjelaskan keputusan.'
    return
  }
  const changed = change(selectedId.value, currentStatus.value, status, { note: note.value.trim() }, 'HR')
  message.value = changed ? applicantLabels[status] + ' · ' + selected.value.name : 'Status sudah berubah. Buka kembali detail mitra.'
  dialog.value.close()
}
</script>

<template>
  <OpsLayout role="hr" title="Dashboard HR" description="Tinjau calon mitra, catat keputusan, dan pantau training.">
    <div class="ops-summary" aria-label="Ringkasan calon mitra">
      <button v-for="item in metrics" :key="item.status" type="button" class="ops-metric" :aria-pressed="filter === item.status"
        @click="filter = filter === item.status ? '' : item.status">
        <span class="ops-metric-icon"><component :is="item.icon" :size="21" aria-hidden="true" /></span>
        <span><span>{{ applicantLabels[item.status] }}</span><strong>{{ applicants.filter((applicant) => applicant.status === item.status).length }}</strong></span>
      </button>
    </div>
    <p v-if="message" class="ops-note" role="status">{{ message }}</p>
    <p v-if="warning" class="ops-note" role="status">{{ warning }}</p>
    <section class="ops-section" aria-labelledby="candidate-title">
      <header class="ops-section-header">
        <h2 id="candidate-title">Daftar mitra</h2>
        <div class="ops-filters">
          <label class="ops-field">Cari mitra<input v-model="query" type="search" placeholder="Nama atau area" /></label>
          <label class="ops-field">Status mitra<select v-model="filter"><option value="">Semua status</option><option v-for="(label, status) in applicantLabels" :key="status" :value="status">{{ label }}</option></select></label>
        </div>
      </header>
      <table v-if="list.length" class="ops-table" aria-labelledby="candidate-title">
        <thead><tr><th scope="col">Mitra</th><th scope="col">Area</th><th scope="col">Kendaraan</th><th scope="col">Status</th><th scope="col">Tindakan</th></tr></thead>
        <tbody>
          <tr v-for="applicant in list" :key="applicant.id">
            <td><strong>{{ applicant.name }}</strong></td>
            <td data-label="Area">{{ applicant.area }}</td>
            <td data-label="Kendaraan">{{ applicant.vehicle }}</td>
            <td data-label="Status"><span class="ops-tag" :class="{ good: applicant.status === 'aktif', attention: applicant.status === 'revisi', danger: applicant.status === 'ditolak' }">{{ applicantLabels[applicant.status] }}</span></td>
            <td><button class="button secondary" type="button" :aria-label="'Detail mitra ' + applicant.name" @click="openApplicant(applicant)">Detail</button></td>
          </tr>
        </tbody>
      </table>
      <p v-else class="ops-empty">Tidak ada mitra yang cocok dengan filter.</p>
    </section>
    <dialog ref="dialog" class="ops-dialog" aria-labelledby="hr-dialog-title">
      <header class="ops-dialog-header"><h2 id="hr-dialog-title">Detail mitra</h2><button class="ops-close" aria-label="Tutup dialog" type="button" @click="dialog.close()"><X :size="20" aria-hidden="true" /></button></header>
      <div v-if="selected" class="ops-dialog-body">
        <h3>{{ selected.name }}</h3>
        <dl class="ops-detail">
          <div><dt>Status</dt><dd>{{ applicantLabels[selected.status] }}</dd></div>
          <div><dt>Area</dt><dd>{{ selected.area }}</dd></div>
          <div><dt>Kendaraan</dt><dd>{{ selected.vehicle }}</dd></div>
          <div><dt>Pengalaman</dt><dd>{{ selected.experience }}</dd></div>
          <div v-if="selected.capacity"><dt>Kapasitas harian</dt><dd>{{ selected.capacity }}</dd></div>
          <div v-if="selected.note"><dt>Catatan terakhir</dt><dd>{{ selected.note }}</dd></div>
        </dl>
        <form v-if="selected.status === 'verifikasi' && currentStatus === 'verifikasi'" class="ops-dialog-block" @submit.prevent="decide('training')" @input="formError = ''">
          <label class="ops-field">Catatan HR<textarea v-model="note" rows="2" maxlength="240" placeholder="Wajib untuk revisi atau penolakan"></textarea></label>
          <p v-if="formError" class="ops-note" role="alert">{{ formError }}</p>
          <div class="ops-actions">
            <button class="button primary">Setujui untuk training</button>
            <button class="button secondary" type="button" @click="decide('revisi')">Minta revisi</button>
            <button class="button secondary danger" type="button" @click="decide('ditolak')">Tolak calon mitra</button>
          </div>
        </form>
        <section v-if="selected.history.length" class="ops-dialog-block" aria-label="Riwayat verifikasi">
          <h3>Riwayat verifikasi</h3>
          <ol class="ops-history"><li v-for="event in [...selected.history].reverse()" :key="event.at + event.status">{{ applicantLabels[event.status] }} oleh {{ event.actor }} · {{ eventTime.format(new Date(event.at)) }}<template v-if="event.note"> · {{ event.note }}</template></li></ol>
        </section>
      </div>
      <p v-else class="ops-dialog-body">Data mitra tidak tersedia.</p>
    </dialog>
  </OpsLayout>
</template>
