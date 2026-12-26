<script setup>
import { nextTick, reactive, ref } from 'vue'
import { ArrowLeft, ArrowRight, MapPin } from '@lucide/vue'
import { serviceArea } from '../../orders'

const { data, busy } = defineProps({ data: { type: Object, required: true }, busy: Boolean })
const failOnce = defineModel('failOnce', { type: Boolean })
const emit = defineEmits(['back', 'terms', 'complete'])
const form = ref(null)
const errors = reactive({})
const capacities = ['< 30 kg/hari', '30–70 kg/hari', '> 70 kg/hari']
const options = [
  { id: 'vehicle', label: 'Apakah Anda memiliki kendaraan yang aman dan berfungsi baik?', placeholder: 'Pilih jawaban', choices: ['Ya', 'Tidak'] },
  { id: 'area', label: 'Kota / Area Layanan', placeholder: 'Pilih area', choices: [serviceArea] },
]
const experience = ['Kurang dari 1 tahun', '1–3 tahun', 'Lebih dari 3 tahun']

async function validate() {
  errors.vehicle = data.vehicle ? '' : 'Pilih Ya atau Tidak.'
  errors.area = data.area ? '' : 'Pilih area layanan.'
  errors.address = data.address.trim() ? '' : 'Isi alamat lengkap Anda.'
  errors.experience = data.experience ? '' : 'Pilih pengalaman menyetrika.'
  errors.accepted = data.accepted ? '' : 'Setujui syarat kemitraan untuk melanjutkan.'
  if (!Object.values(errors).some(Boolean)) return emit('complete')
  await nextTick()
  form.value.querySelector('[aria-invalid="true"]')?.focus()
}
</script>

<template>
  <form ref="form" class="reg-additional" :aria-busy="busy" novalidate @submit.prevent="validate">
    <section :inert="busy">
      <h2><span>03</span> Informasi Tambahan Mitra</h2>
      <div class="reg-contact">
        <div v-for="{ id, label, placeholder, choices } in options" :key="id" class="reg-field">
          <label :for="id">{{ label }} <b aria-hidden="true">*</b></label>
          <select :id="id" v-model="data[id]" required :aria-invalid="!!errors[id]"
            :aria-describedby="errors[id] ? id + '-error' : id === 'vehicle' && data.vehicle === 'Tidak' ? 'vehicle-note' : undefined"
            @change="errors[id] = ''">
            <option disabled value="">{{ placeholder }}</option>
            <option v-for="choice in choices" :key="choice">{{ choice }}</option>
          </select>
          <p v-if="errors[id]" :id="id + '-error'" role="alert">{{ errors[id] }}</p>
          <p v-if="id === 'vehicle' && data.vehicle === 'Tidak'" id="vehicle-note" role="status">
            Kendaraan wajib sesuai S&amp;K. Anda bisa mengirim formulir demo untuk ditinjau. Akun tidak otomatis aktif.
          </p>
        </div>
      </div>
      <div class="reg-field">
        <label for="address">Alamat Lengkap <b aria-hidden="true">*</b></label>
        <div class="reg-control">
          <MapPin :size="20" aria-hidden="true" />
          <textarea id="address" v-model="data.address" rows="3" required autocomplete="street-address"
            placeholder="Contoh: Jl. Melati No. 14, RT 02/RW 05, Cilandak (sebelah apotek)"
            :aria-invalid="!!errors.address" :aria-describedby="errors.address ? 'address-error' : undefined"
            @input="errors.address = ''"></textarea>
        </div>
        <p v-if="errors.address" id="address-error" role="alert">{{ errors.address }}</p>
      </div>
      <fieldset>
        <legend>Kapasitas Setrika Harian</legend>
        <div class="capacity-options">
          <label v-for="capacity in capacities" :key="capacity">
            <input v-model="data.capacity" type="radio" name="capacity" :value="capacity" />
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M3 18c1-5 4-7 10-7h6l2 7H3ZM9 7h7a3 3 0 0 1 3 3v1" />
            </svg>
            {{ capacity }}
          </label>
        </div>
      </fieldset>
      <div class="reg-field">
        <label for="experience">Pengalaman menyetrika <b aria-hidden="true">*</b></label>
        <select id="experience" v-model="data.experience" required :aria-invalid="!!errors.experience"
          :aria-describedby="errors.experience ? 'experience-error' : undefined" @change="errors.experience = ''">
          <option disabled value="">Pilih pengalaman</option>
          <option v-for="value in experience" :key="value">{{ value }}</option>
        </select>
        <p v-if="errors.experience" id="experience-error" role="alert">{{ errors.experience }}</p>
      </div>
      <div class="reg-field">
        <div class="reg-consent">
          <input id="accepted" v-model="data.accepted" type="checkbox" required :aria-invalid="!!errors.accepted"
            :aria-describedby="errors.accepted ? 'accepted-error' : undefined" @change="errors.accepted = ''" />
          <label for="accepted">Saya menyetujui syarat kemitraan Rapih.in dan standar kualitas perawatan pakaian.</label>
        </div>
        <button type="button" @click="emit('terms', $event.currentTarget)">Baca Syarat &amp; Ketentuan Kemitraan</button>
        <p v-if="errors.accepted" id="accepted-error" role="alert">{{ errors.accepted }}</p>
      </div>
    </section>
    <button class="button primary" type="submit" :disabled="busy" aria-live="polite">
      {{ busy ? 'Mengirim…' : 'Daftar & Lanjutkan Verifikasi' }} <ArrowRight v-if="!busy" :size="18" />
    </button>
    <button type="button" class="reg-back" :disabled="busy" @click="emit('back')"><ArrowLeft :size="18" /> Kembali</button>
    <label class="demo-failure">
      <input type="checkbox" v-model="failOnce" :disabled="busy" />
      Demo · Simulasikan satu kali gagal kirim
    </label>
  </form>
</template>

<style scoped>
select, textarea {
  display: block;
  width: 100%;
  font: inherit;
  font-size: 1rem;
  color: inherit;
  background: var(--field);
  border: 0;
  border-radius: var(--radius-control);
}
select { margin-top: 8px; padding: 0 12px; height: 56px; }
select[aria-invalid=true] { box-shadow: inset 0 0 0 2px var(--danger); }
textarea { min-width: 0; padding: 16px 0; resize: vertical; }
textarea::placeholder { color: #596577; }
.registration .reg-control textarea:focus { outline: none; box-shadow: none; }
.reg-control svg { flex: none; align-self: start; margin-top: 18px; }
.registration #vehicle-note { margin-top: 8px; background: #fff6df; color: #724600; padding: 12px 16px; border-radius: 8px; }
fieldset { min-width: 0; margin: 0; padding: 0; border: none; }
legend, .capacity-options { font-size: var(--label); font-weight: 650; padding: 0; }
.capacity-options { display: grid; gap: 12px; margin-top: 12px; }
.capacity-options label {
  display: flex;
  position: relative;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 56px;
  background: var(--field);
  border-radius: var(--radius-card);
}
.capacity-options input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; margin: 0; cursor: pointer; }
.capacity-options svg { color: var(--role-strong); }
.capacity-options label:has(:checked) { background: #cbfff1; box-shadow: inset 0 0 0 2px var(--brand); }
.capacity-options label:focus-within { outline: 3px solid var(--role-mid); outline-offset: 2px; }
.reg-consent { display: flex; align-items: start; gap: 12px; }
.reg-consent input { flex: none; width: 20px; height: 20px; margin: 0; accent-color: var(--role-strong); }
.reg-consent label, .reg-consent input { cursor: pointer; }
.reg-back { width: 100%; margin-top: 8px; }
.demo-failure {
  display: flex; align-items: center; justify-content: center; gap: 8px;
  margin-top: 16px; padding: 10px 12px; min-height: 44px;
  border: 1px dashed var(--line); border-radius: 8px; background: var(--field);
  font-size: var(--caption); color: var(--muted); cursor: pointer;
}
.demo-failure input { accent-color: var(--role-strong); width: 18px; height: 18px; flex: none; }
@media (min-width: 768px) {
  .capacity-options { grid-template-columns: repeat(3, 1fr); }
  .reg-additional .reg-contact { align-items: stretch; row-gap: 0; }
  .reg-contact .reg-field { display: grid; grid-row: span 3; grid-template-rows: subgrid; }
}
</style>
