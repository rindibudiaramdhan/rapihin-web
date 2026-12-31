import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { basename, resolve } from 'node:path'

const dir = process.env.DEMO_RUN_DIR
const run = basename(dir)
const slug = process.env.CUSTOMER_DEMO
const login = slug === 'login-customer'
const title = login ? 'Login Customer' : 'Registrasi Customer'
const plan = {
  ENV: 'Periksa tampilan Linux, Node dan Docker',
  DEPS: 'Siapkan dependensi dan sumber Linux',
  DB: 'Buat PostgreSQL tanpa tabel aplikasi',
  MIG: 'Migrasi skema dan periksa role customer',
  ...(login && { FIX: 'Siapkan satu Customer aktif dengan nomor terverifikasi' }),
  MOCK: 'Mulai provider WhatsApp lokal',
  API: 'Mulai Notification Service, API dan Vite',
  UI: 'Buka Chromium headed',
  ...(login ? {
    T01: 'Buka /customer tanpa sesi, periksa pengalihan ke login',
    T02: 'Kirim nomor tidak valid, pastikan tidak ada pesan atau sesi',
    T03: 'Minta OTP untuk Customer dan periksa satu pesan WhatsApp',
    T04: 'Kirim OTP salah, periksa penolakan dan sisa kesempatan',
    T05: 'Masukkan OTP dari pesan dan periksa sesi Customer',
    T06: 'Muat ulang dashboard dan periksa akun serta sesi yang sama',
  } : {
    T01: 'Buka Daftar dan isi formulir',
    T02: 'Kirim registrasi dan terima satu pesan WhatsApp',
    T03: 'Tolak OTP salah tanpa membuat akun',
    T04: 'Terima OTP dari pesan dan tampilkan hasil sukses',
    T05: 'Buka dashboard dan muat ulang sesi',
    T06: 'Periksa akun, role, alamat dan jumlah pesan',
  }),
  BROWSER: 'Tutup Chromium',
  SERVICES: 'Hentikan Vite, API dan Notification Service',
  INBOX: 'Tutup provider WhatsApp lokal',
  CLIENT: 'Tutup koneksi PostgreSQL',
  DROP: 'Hapus container database sementara',
  SECRET: 'Hapus berkas kredensial sementara',
  SCRIPT: `tests/integration/${slug}-headed.mjs`,
  WORK: 'Hapus salinan sumber sementara',
}
const start = Number(process.env.DEMO_STARTED)
let previous = start
const events = new Map()
for (const line of readFileSync(dir + '/events.tsv', 'utf8').trimEnd().split('\n')) {
  const [time, id, status, detail] = line.split('\t')
  events.set(id, { status, detail, endedAt: new Date(Number(time)).toISOString(),
    ms: Math.max(0, Number(time) - (id === 'SCRIPT' ? (events.get('DEPS') ? Date.parse(events.get('DEPS').endedAt) : start) : previous)) })
  previous = Number(time)
}
const failed = [...events].find(([, event]) => event.status === 'FAILED')
const skipped = failed ? 'Terhenti pada ' + failed[0] : 'Tahap tidak tercatat'
const rows = Object.entries(plan).map(([id, name]) => ({
  id, name, ...events.get(id) || { status: 'SKIPPED', detail: skipped },
}))
const passed = row => row.status === 'PASSED'
const status = process.argv[2] === '0' && rows.every(passed) ? 'PASSED' : 'FAILED'
const groups = {
  'Skrip pengujian': rows.filter(r => r.id === 'SCRIPT'),
  'Siklus layanan': rows.filter(r => r.id !== 'SCRIPT' && !r.id.startsWith('T')),
  'Kasus Playwright': rows.filter(r => r.id.startsWith('T')),
}
const summary = Object.entries(groups).map(([title, items]) =>
  title + ' ' + items.filter(passed).length + '/' + items.length).join(' · ')
let revision = 'Git tidak tersedia'
try {
  const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  revision = git('rev-parse', '--short', 'HEAD') + (git('status', '--porcelain') ? ' + perubahan lokal' : '')
} catch {}
const images = (login ? Object.keys(plan).filter(id => id.startsWith('T')) : ['R2-form', 'R2-ditolak', 'R3-sukses', 'R3-dashboard']).map(s => s + '.png').filter(s => existsSync(resolve(dir, s)))
const duration = ms => ms == null ? '—' : (ms / 1000).toFixed(2) + ' s'
const elapsedMs = Date.now() - start
const startedAt = new Date(start).toISOString()
const meta = new Date(start).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) + ' WIB · ' +
  duration(elapsedMs) + ' · Linux · ' + revision
const file = (name, content) => writeFileSync(resolve(dir, name), content)
file('results.json', JSON.stringify({ run, status, startedAt, elapsedMs, revision, summary, rows, images }, null, 2))
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
let md = '# ' + title + ' · ' + status + '\n\n' + meta + '\n\n**' + summary + '**\n\n`bash scripts/' + slug + '.sh`\n'
let html = `<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · ${status}</title><style>
body{margin:32px auto;padding:0 5%;max-width:1050px;font:16px/1.5 system-ui;color:#172f41;background:#f6f9fc}
h2{font-size:1.15rem;margin-top:2rem}table{width:100%;border-collapse:collapse;background:white}
th,td{text-align:left;padding:10px;border-bottom:1px solid #dce6eb;overflow-wrap:anywhere}
th{background:#17354a;color:white}b{color:#586779}.PASSED{color:#006548}.FAILED{color:#b42318}
img{width:100%;border:1px solid #dce6eb}a{color:#075b84}section{overflow:auto}table{min-width:650px}
</style><body><h1>${title} · <b class="${status}">${status}</b></h1>
<p>${escape(meta)}</p><strong>${summary}</strong><p><a href="report.md">Markdown</a> · <a href="results.json">JSON</a></p>`
for (const [title, items] of Object.entries(groups)) {
  md += '\n## ' + title + '\n\n| ID | Pemeriksaan | Status | Durasi | Hasil |\n|---|---|---|---|---|\n'
  html += '<h2>' + title + '</h2><section><table><tr><th>ID</th><th>Pemeriksaan</th><th>Status</th><th>Durasi</th><th>Hasil</th></tr>'
  for (const r of items) {
    md += '| ' + [r.id, r.name, r.status, duration(r.ms), r.detail].join(' | ') + ' |\n'
    html += `<tr><td>${r.id}</td><td>${r.name}</td><td><b class="${r.status}">${r.status}</b></td><td>${duration(r.ms)}</td><td>${escape(r.detail)}</td></tr>`
  }
  html += '</table></section>'
}
for (const image of images) {
  md += '\n![' + image + ' 1280×720](' + image + ')\n'
  html += `<h2>${image}</h2><a href="${image}"><img src="${image}" alt="${image}" loading="lazy"></a>`
}
file('report.md', md)
file('index.html', html + '</body></html>')
const path = 'bukti/' + run + '/'
appendFileSync(resolve(dir, '../../../INDEX.local.md'), '\n[' + title + ' ' + run + ' · ' + status + '](' + slug + '/' + path + 'report.md) · ' + summary + '\n')
writeFileSync(resolve(dir, '../../latest.html'), `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${path}index.html"><a href="${path}index.html">${run}</a>`)
console.log(status, summary)
console.log('Laporan:', dir + '/index.html')
if (status === 'FAILED') process.exitCode = 1
