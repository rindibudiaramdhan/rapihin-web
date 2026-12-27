<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { minimum, useWithdrawDemo } from './withdrawDemo'
import { House, ChevronRight, Wallet, Banknote, Headset, Landmark, CircleCheck, Clock, Info, SendHorizontal } from '@lucide/vue'
import { money } from '../orders'

const heading = ref(null)
const { entries, pending, latest, failNext, balance, submit, reset } = useWithdrawDemo()
const expanded = ref(false)
const info = ref()
const title = ref('')
const messages = {
  'Profil Mitra': 'Budi Santoso · Akun Mitra simulasi',
  'Bantuan Mitra': 'Periksa nomor WD dan status pada riwayat. Demo ini tidak menghubungi CS atau bank.',
  'Syarat & Ketentuan': 'Saldo contoh terpisah dari pesanan. Semua perubahan hilang saat halaman dimuat ulang atau ditutup.',
}
function show(label) {
  title.value = label
  info.value.showModal()
}
function restart() {
  reset()
  account.value = accounts[0]
  expanded.value = false
  nominal.value = '1000000'
}
const accounts = [
  { bank:'Bank BCA', number:'•••• 7890' },
  { bank:'Bank Demo', number:'•••• 4821' },
]
const account = ref(accounts[0])
const draft = ref()
const picker = ref()
const presets = [250000, 500000, 1000000, 'Tarik Semua']
const nominal = ref('1000000')
const amount = computed(() => Number(nominal.value))
const error = computed(() => {
  if (pending.value) return ''
  if (balance.value < minimum) return 'Saldo di bawah minimum penarikan.'
  if (!nominal.value) return 'Masukkan nominal penarikan.'
  if (!/^\d+$/.test(nominal.value)) return 'Gunakan angka rupiah bulat.'
  if (amount.value < minimum) return 'Minimal penarikan Rp 50.000.'
  if (amount.value > balance.value) return 'Nominal melebihi saldo tersedia.'
  return ''
})
const total = computed(() => error.value ? '—' : money(amount.value))
const selected = computed(() => amount.value === balance.value ? 'Tarik Semua' : amount.value)
const choice = preset => typeof preset === 'number' ? preset : balance.value
const formatted = computed(() => /^\d{1,15}$/.test(nominal.value)
  ? amount.value.toLocaleString('id-ID') : nominal.value)
function editAmount(event) {
  const input = event.target
  const raw = input.value
  const end = raw.length - input.selectionStart
  const editingFormatted = /^\d+$/.test(nominal.value) && formatted.value.includes('.') &&
    (event.inputType?.startsWith('delete') || /^\d$/.test(event.data))
  nominal.value = editingFormatted || /^\d{1,3}(\.\d{3})+$/.test(raw) ? raw.replaceAll('.', '') : raw
  input.value = formatted.value
  const position = Math.max(0, input.value.length - end)
  input.setSelectionRange(position,position)
}
const archives = [
  ['20240514', 850000, 'Berhasil', '14 Mei 2024, 09:15'],
  ['20240510', 1200000, 'Berhasil', '10 Mei 2024, 16:40'],
  ['20240505', 500000, 'Diproses', '05 Mei 2024, 11:20'],
].map(([id, amount, status, date]) => ({ id, amount, status, date, bank: 'Bank BCA' }))
const history = computed(() => [...entries.value, ...archives].slice(0, expanded.value ? undefined : 3))
watch(pending, busy => {
  if (!busy && latest.value?.status === 'Berhasil') nominal.value = String(Math.min(amount.value, balance.value))
})
onMounted(() => {
  window.scrollTo(0, 0)
  heading.value.focus({ preventScroll: true })
})
</script>

<template>
  <div class="withdraw">
    <header><nav>
      <RouterLink to="/mitra">Beranda</RouterLink>
      <RouterLink to="/mitra">Manajemen Pesanan</RouterLink>
      <button @click="show('Bantuan Mitra')">Bantuan</button>
      <button class="avatar" aria-label="Profil Mitra" @click="show('Profil Mitra')">B</button>
    </nav></header>
    <main>
      <div class="crumb"><RouterLink to="/mitra"><House :size="14" /> Beranda</RouterLink>
        <ChevronRight :size="14" /> Pencairan Dana</div>
      <section class="intro">
        <h1 ref="heading" tabindex="-1">Pencairan Dana Mitra</h1>
        <p>Tarik saldo pendapatan hasil layanan setrika ke rekening bank terdaftar Anda.</p>
        <small>Simulasi · tidak mengirim uang</small>
      </section>
      <div class="columns">
        <section class="left">
          <div class="card balance">
            <div><Wallet :size="20" /> Saldo Siap Dicairkan</div>
            <strong>{{ money(balance) }}</strong><Banknote class="tile" />
          </div>
          <form class="card form" @submit.prevent="!error && submit(amount, account.bank)">
            <label for="nominal">Nominal Penarikan</label>
            <div class="input">Rp
              <input id="nominal" inputmode="numeric" autocomplete="off" :value="formatted" :disabled="pending"
                :aria-invalid="!!error" aria-describedby="hint" @input="editAmount" />
            </div>
            <p id="hint" :class="{ invalid:error }"><Info :size="14" />{{ error || 'Minimal penarikan Rp 50.000' }}</p>
            <div class="choices">
              <button v-for="preset in presets" :key="preset" type="button"
                :disabled="pending || choice(preset) > balance || balance < minimum"
                :aria-pressed="!error && selected === preset" @click="nominal = String(choice(preset))">
                {{ typeof preset === 'number' ? money(preset).replace(/\s/g, ' ') : preset }}
              </button>
            </div>
            <b>Rekening Tujuan</b>
            <div class="account row">
              <Landmark class="tile" />
              <div><strong>{{ account.bank }}</strong><br>{{ account.number }}<br>Budi Santoso</div>
              <button type="button" :disabled="pending" @click="draft = account; picker.showModal()">Ubah Rekening</button>
            </div>
            <div class="summary">
              <b>Ringkasan Pencairan</b>
              <div class="row">Nominal Penarikan <strong>{{ total }}</strong></div>
              <div class="row">Biaya Admin <strong>Gratis (Rp 0)</strong></div>
              <div class="row">Total Dana Diterima <output>{{ total }}</output></div>
            </div>
            <button class="submit" :disabled="pending || !!error"><SendHorizontal :size="18" />
              {{ pending ? 'Diproses…' : 'Ajukan Pencairan Dana' }}</button>
            <div role="status" class="result" :class="{ invalid:latest?.status === 'Gagal' }">
              <template v-if="latest">#WD-{{ latest.id }} · {{ money(latest.amount) }} · {{ latest.status }}
                {{ latest.status === 'Gagal' ? '· Saldo dikembalikan.' : '' }}</template>
            </div>
          </form>
          <div class="row tools">
            <label><input type="checkbox" v-model="failNext" :disabled="pending" /> Gagal berikutnya</label>
            <button @click="restart">Reset demo</button>
          </div>
          <dialog ref="picker" aria-labelledby="choose">
            <h2 id="choose">Pilih Rekening Tujuan</h2>
            <label v-for="item in accounts" :key="item.bank">
              <input type="radio" name="account" v-model="draft" :value="item" /> {{ item.bank }} {{ item.number }}
            </label>
            <div class="row"><button @click="picker.close()">Batal</button>
              <button @click="account = draft; picker.close()">Simpan</button></div>
          </dialog>
        </section>
        <section class="right">
          <div class="card history">
            <div class="row"><h2>Riwayat Pencairan Dana</h2><button :aria-expanded="expanded" @click="expanded = !expanded">{{ expanded ? 'Tampilkan Ringkas' : 'Lihat Semua' }}</button></div>
            <article v-for="item in history" :key="item.id">
              <div class="row">
                <div>#WD-{{ item.id }}<strong>{{ money(item.amount) }}</strong></div>
                <span :class="item.status"><CircleCheck v-if="item.status === 'Berhasil'" :size="14" /><Clock v-else :size="14" />{{ item.status }}</span>
              </div>
              <div class="row meta"><span><Landmark :size="15" />{{ item.bank }}</span>{{ item.date }} WIB</div>
            </article>
            <aside><Headset class="tile" /><div><b>Informasi Pencairan</b>
              <p>Dana akan masuk ke rekening maksimal 1×24 jam kerja. Ada kendala pencairan? <button @click="show('Bantuan Mitra')">Hubungi CS Mitra.</button></p>
            </div></aside>
          </div>
        </section>
      </div>
    </main>
    <footer><nav>© 2026 Rapih.in. All Right Reserved
      <RouterLink to="/mitra">Beranda</RouterLink><RouterLink to="/mitra">Manajemen Pesanan</RouterLink>
      <button @click="show('Bantuan Mitra')">Bantuan</button><button @click="show('Syarat &amp; Ketentuan')">Syarat &amp; Ketentuan</button>
    </nav></footer>
    <dialog ref="info" aria-labelledby="topic">
      <h2 id="topic">{{ title }}</h2><p>{{ messages[title] }}</p>
      <button @click="info.close()">Tutup</button>
    </dialog>
  </div>
</template>

<style scoped>
.withdraw { background:#faf8ff; color:#131b2e; font-size:14px; font-weight:500; line-height:1.5; --line:1px solid #bfc7d28c; --accent:#00796e }
.withdraw :is(h1,h2,p) { margin:0; color:inherit; line-height:1.5; letter-spacing:normal }
.withdraw h1 { font-size:24px; outline:none }
.withdraw h2 { font-size:18px }
button,a { color:inherit; font:inherit; font-weight:600; text-decoration:none; border:none; background:none; padding:0; cursor:pointer }
button:hover,a:hover { color:var(--accent); text-decoration:underline }
nav,.crumb,a,.row,span,.balance div,aside { display:flex; align-items:center; gap:8px; flex-wrap:wrap }
nav,main { width:min(1216px,100% - 64px); margin:auto }
header { background:white; box-shadow:0 1px 4px #131b2e14 }
nav { min-height:64px; gap:26px; position:relative }
header nav { justify-content:center; font-size:16px }
nav a:first-of-type,.crumb,.history>.row button { color:var(--accent) }
header a:first-child { border-bottom:2px solid #16b8a6 }
.avatar { position:absolute; right:0; border:var(--line); border-radius:50%; width:40px; height:40px; background:#f2f3ff }
.crumb { min-height:76px; font-weight:600 }
.crumb a { font-size:13px; color:#3f4850 }
section,.card,article,aside { border:var(--line); border-radius:12px; background:white; padding:32px; min-width:0 }
section,.card { box-shadow:0 3px 10px #131b2e08 }
.intro { min-height:130px; position:relative }
.intro p { margin-top:6px; font-size:15px }
small { border-radius:20px; padding:6px 12px; background:#e2fef2; color:#006749; font-weight:700; display:inline-block; position:absolute; right:32px; top:32px }
.columns { display:grid; grid-template-columns:699fr 493fr; gap:24px; margin:24px 0 40px; align-items:start }
.left { min-height:917px }
.right { min-height:741px }
.card { padding:24px }
.balance { position:relative; min-height:124px; margin-bottom:19px; font-weight:600 }
.balance strong { font-size:34px }
.balance svg,aside svg { color:var(--accent) }
.tile { width:48px; height:48px; padding:12px; background:#f7fffe; border-radius:12px }
.balance .tile { position:absolute; top:24px; right:24px }
.form { min-height:665px }
.form label,.form b { display:block; font-weight:650; margin-bottom:8px }
.input,#hint,.submit { display:flex; align-items:center; gap:10px }
.input { height:56px; border:1px solid #bfc7d2; border-radius:12px; padding:0 16px; font-size:18px; font-weight:600 }
.input:focus-within { outline:2px solid var(--accent) }
.input input { min-width:0; width:100%; border:none; outline:none; font:inherit; font-size:20px; color:inherit; padding:0 }
#hint { margin:8px 0 10px; font-size:13px }
.invalid { color:#a61c29 }
.choices { display:grid; grid-template-columns:repeat(4,minmax(0,118px)); gap:10px; margin-bottom:24px }
.choices button,.account button,dialog button { padding:8px 12px; border:1px solid #bfc7d2; border-radius:8px; background:white }
.choices button { min-height:62px; white-space:normal; overflow-wrap:anywhere }
.choices [aria-pressed=true] { background:#f7fffe; color:var(--accent); border-color:#16b8a6 }
button:disabled { opacity:.55; cursor:not-allowed }
.account,.summary { border:var(--line); border-radius:12px; padding:16px; background:#f2f3ff; margin-bottom:24px; font-size:16px }
.form .account { justify-content:start; background:#f7f8ff; gap:14px; line-height:1.4 }
.account .tile { background:white; color:var(--accent); border:var(--line) }
.account button { margin-left:auto; font-size:14px }
.summary b { font-size:14px; margin-bottom:10px }
.summary .row + .row { margin-top:8px }
.summary .row:last-child { border-top:var(--line); margin-top:12px; padding-top:12px; font-weight:700; font-size:18px }
output { color:var(--accent); font-size:20px }
.submit { width:100%; min-height:52px; background:var(--accent); color:white; border-radius:8px; justify-content:center; font-size:16px }
.submit:hover { background:#006358; color:white }
dialog { margin:auto; width:min(360px,92%); padding:24px; border:0; border-radius:16px; color:inherit }
dialog::backdrop { background:#131b2e66 }
dialog label { display:block; padding:14px 0 }
.withdraw dialog p { margin:16px 0 }
.tools { margin:14px 4px 0; color:#3f4850; font-size:13px }
.tools button,.result { color:var(--accent); font-weight:700 }
.result:not(:empty) { margin-top:12px }
.result.invalid,article .row:first-child .Gagal { color:#9b1625; background:#ffedf0 }
@media(max-width:1199px){
  .choices { grid-template-columns:repeat(2,minmax(0,1fr)) }
  .choices button { padding:6px; font-size:13px }
  .account,.summary { padding:12px; font-size:14px }
}
.row { justify-content:space-between }
.history { font-size:13px }
.history>.row { margin-bottom:15px }
article { padding:16px; min-height:125px; margin-bottom:14px; font-weight:600 }
article strong { display:block; font-size:18px; margin-top:4px }
article .row:first-child { align-items:start }
article .row:first-child span { background:#cce5ff; color:#004b73; padding:3px 10px; font-size:12px; border-radius:16px; gap:4px }
article .row:first-child .Berhasil { background:#6cf8bb; color:#00543a }
.meta { border-top:var(--line); margin-top:12px; padding-top:10px; font-weight:500 }
aside { margin-top:16px; padding:20px; align-items:start; gap:14px; flex-wrap:nowrap; background:#f7fffe; line-height:1.65 }
aside .tile { width:40px; height:40px; padding:9px; background:#e2fef2; flex:none }
aside button { font-weight:800; text-align:left }
footer { background:#f2f3ff; border-top:var(--line); font-size:13px }
footer nav { min-height:66px }
footer a:first-of-type { margin-left:auto }
@media(max-width:1199px){
  section { padding:20px }
  .card { padding:16px }
  .left,.right,.form { min-height:0 }
}
@media(max-width:1023px){
  .columns { grid-template-columns:100% }
  small { position:static; margin-top:12px }
}
@media(max-width:767px){
  main,nav { width:calc(100% - 32px) }
  nav,header nav { padding:12px 0; gap:12px; justify-content:start; font-size:13px }
  header nav { padding-right:48px }
  footer a:first-of-type { margin:0 }
  section { padding:12px }
  .intro { padding:18px }
  .withdraw h1,.balance strong { font-size:21px }
  .balance { min-height:0 }
  .balance .tile { display:none }
  .history,article,aside { padding:12px }
  aside { flex-wrap:wrap }
}
</style>
