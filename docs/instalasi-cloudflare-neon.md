# Instalasi Vue, Cloudflare Workers dan Neon PostgreSQL

**Status lokal 28 Desember 2026.** Neon CLI sudah menautkan checkout ini ke cabang bawaan `production`. Lihat [hasil verifikasi](testing/neon/README.md). File [neon.ts](../neon.ts) mendeskripsikan konfigurasi proyek. Metadata `.neon` dan kredensial `.env.local` hanya tersedia lokal. Jangan gunakan kredensial tersebut untuk tes, seed atau migrasi pengembangan. Sebelum mengaktifkan backend lokal, pilih database pengembangan berisi data fiktif seperti pada langkah 1. Konfigurasi Hyperdrive masih perlu dilakukan terpisah.

**Status Codex, 28 Desember 2026.** Profil Neon CLI `DEFAULT` terverifikasi. Plugin `neon-postgres` 3.1.7 memuat tujuh skill dan konfigurasi MCP Neon. Pemeriksaan langsung melalui MCP berhasil membaca metadata proyek dan cabang `production` di AWS Singapore, PostgreSQL 18. ID cabang cocok dengan konfigurasi lokal. Tidak perlu mengulang instalasi. Lihat [panduan Neon](https://neon.com/prompts/agent-setup.md) untuk pemasangan pada mesin baru.

**Rekomendasi implementasi, 28 Desember 2026.** Saat ini [package.json](../package.json) menjalankan frontend demo. Langkah berikut adalah rancangan untuk [struktur target](rencana-neon.md#struktur-repositori-yang-diusulkan). Perintah Worker dan migrasi baru bisa dijalankan setelah file yang disebutkan dibuat. Untuk menerbitkan demo sekarang, gunakan [panduan frontend](deploy-cloudflare.md).

Pertahankan Vue dan Vite di akar proyek. Gunakan satu Worker per lingkungan untuk melayani `dist/` dan Hono di `/api/*`. Dengan domain yang sama, frontend dapat memakai URL relatif dan cookie sesi tanpa konfigurasi lintas domain. Mulai dengan staging. Tambahkan R2 ketika fitur unggah siap.

## 1. Inventarisasi dan pemisahan lingkungan

Catat nama Worker, akun, domain, rute, binding, pengaturan build otomatis dan versi yang dapat dipulihkan. Salin konfigurasi aktif tanpa nilai rahasia. Jika sudah ada data nyata, ikuti [pemeriksaan awal](rencana-neon.md#titik-awal) sebelum memindahkannya.

| Lingkungan | Aplikasi | Database | Jalur koneksi aplikasi |
|---|---|---|---|
| Lokal | Vite 5173 dan Wrangler 8787 | Cabang pengembangan per pengembang di proyek nonproduksi | Langsung melalui variabel lokal |
| Tes CI | Worker uji | Database sementara per proses tes | Langsung, dengan data fiktif |
| Staging | Worker staging terpisah | Cabang staging di proyek nonproduksi | Hyperdrive staging |
| Produksi | Worker untuk domain aktif | Proyek Neon produksi terpisah | Hyperdrive produksi |

Gunakan sumber data fiktif untuk cabang pengembangan dan tes. Jangan membuat salinan produksi untuk demo. Pisahkan kredensial setiap lingkungan. Periksa batas cabang dan biaya akun sebelum mengotomatisasi pembuatan database sementara.

## 2. Siapkan repositori sekali

Gunakan Node.js 24 LTS dan npm dari akar proyek. Di PowerShell gunakan `npm.cmd` dan `npx.cmd` jika skrip dibatasi. Sebelum menyimpan kredensial lokal, periksa pola berikut di [file pengabaian Git](../.gitignore).

```gitignore
.env
.env.*
!.env.example
.neon
.dev.vars*
.wrangler/
```

Periksa dengan `git check-ignore .env .dev.vars .wrangler/state`. Pastikan ketiganya muncul dan tidak ada file rahasia yang sudah dilacak Git. Isi `.env.example` hanya dengan nama variabel kosong.

```bash
npm ci
npm install hono drizzle-orm pg
npm install -D wrangler typescript @types/node @types/pg drizzle-kit
```

Simpan perubahan `package.json` dan `package-lock.json` bersama. Pada checkout berikutnya gunakan `npm ci`. Pertahankan plugin Vue di [vite.config.js](../vite.config.js). Tambahkan opsi berikut di dalam objek `defineConfig`.

```js
server: {
  port: 5173,
  strictPort: true,
  proxy: { '/api': 'http://127.0.0.1:8787' }
}
```

## 3. Siapkan Neon

1. Di Neon Console buat proyek nonproduksi di [AWS Singapore](https://neon.com/docs/introduction/regions) (`aws-ap-southeast-1`). Pilih versi mayor PostgreSQL dan ekstensi yang sama untuk semua lingkungan. Buat database aplikasi, cabang staging dan cabang pengembangan. Ulangi untuk proyek produksi menjelang pilot.
2. Buat peran migrasi yang memiliki skema aplikasi dan peran login aplikasi dengan hak minimum. Untuk peran aplikasi gunakan SQL agar tidak otomatis menerima [hak administratif Neon](https://neon.com/docs/manage/roles). Berikan akses koneksi, penggunaan skema, operasi tabel dan sequence sesuai kebutuhan. Sertakan pemberian hak untuk objek baru dalam migrasi. Uji bahwa aplikasi dapat membaca dan menulis data yang diizinkan tetapi tidak dapat mengubah skema atau riwayat migrasi.
3. Di **Connect**, pilih cabang, database dan peran. Nonaktifkan **Connection pooling**. Ambil URL TLS langsung untuk setiap peran. Periksa hostname tanpa `-pooler`. Simpan URL aplikasi staging atau produksi di Hyperdrive dan URL migrasi di secret CI lingkungan terkait.

| Variabel atau binding | Tempat penggunaan | Nilai |
|---|---|---|
| `CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE` | Lingkungan proses Wrangler lokal | URL langsung peran aplikasi pengembangan |
| `MIGRATION_DATABASE_URL` | Proses migrasi lokal atau langkah migrasi CI | URL langsung peran migrasi lingkungan tujuan |
| `HYPERDRIVE` | Binding Worker | Konfigurasi Hyperdrive sesuai lingkungan |
| `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN` | Langkah deploy CI | ID akun dan token deploy terbatas |

Masukkan nilai melalui pengelola rahasia ke lingkungan proses yang memerlukannya. Hindari URL dalam argumen CLI, riwayat terminal, log, `wrangler.jsonc` dan variabel `VITE_*`. Vite tidak memerlukan kredensial database.

## 4. Hubungkan Cloudflare

Di dashboard **Hyperdrive**, buat konfigurasi staging memakai URL aplikasi staging dari langkah 3. Aktifkan TLS, nonaktifkan cache kueri dan uji koneksi. Salin ID konfigurasi. Ulangi dengan kredensial produksi saat lingkungan itu siap. Hyperdrive menangani pooling sesuai [panduan Neon di Cloudflare](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/postgres-database-providers/neon/).

Gabungkan contoh berikut dengan konfigurasi aktif di `wrangler.jsonc`. Ganti nama contoh dan ID sebelum digunakan. Pertahankan tanggal kompatibilitas yang sudah diuji. Nama produksi harus cocok dengan Worker tujuan. Deklarasikan binding di [setiap lingkungan Wrangler](https://developers.cloudflare.com/workers/wrangler/environments/).

```json
{
  "name": "rapihin-web",
  "main": "server/index.ts",
  "compatibility_date": "2026-12-17",
  "compatibility_flags": ["nodejs_compat"],
  "assets": {
    "directory": "./dist",
    "not_found_handling": "single-page-application",
    "run_worker_first": ["/api/*"]
  },
  "hyperdrive": [{ "binding": "HYPERDRIVE", "id": "<ID_PRODUCTION>" }],
  "env": {
    "local": {
      "name": "rapihin-web-local",
      "hyperdrive": [{ "binding": "HYPERDRIVE", "id": "<ID_NONPRODUKSI>" }]
    },
    "staging": {
      "name": "rapihin-web-staging",
      "hyperdrive": [{ "binding": "HYPERDRIVE", "id": "<ID_STAGING>" }]
    }
  }
}
```

**Konfigurasi tingkat atas menargetkan produksi.** Gunakan `--env staging` untuk Worker uji. Selama tahap awal, kerjakan di cabang terpisah dan jangan gabungkan contoh dengan placeholder ke `main`. Jalankan lokal dengan `--env local` dan URL pengembangan dari langkah 3. Hentikan proses bila URL kosong atau target tidak sesuai. Jangan aktifkan binding jarak jauh untuk tes lokal. [Koneksi lokal](https://developers.cloudflare.com/hyperdrive/configuration/local-development/) melewati pooling dan cache Hyperdrive sehingga staging tetap diperlukan.

Di `server/index.ts`, pasang rute Hono dan kembalikan 404 JSON untuk API yang tidak dikenal. Di `server/db/`, buat `pg.Client` per permintaan yang membutuhkan database dengan `env.HYPERDRIVE.connectionString`, hubungkan, lalu gunakan `drizzle(client)` dari `drizzle-orm/node-postgres`. Tutup koneksi setelah operasi selesai, termasuk saat gagal. Ikuti [contoh Drizzle untuk Hyperdrive](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/postgres-drivers-and-libraries/drizzle-orm/).

Untuk foto dan bukti transfer, buat bucket privat berbeda per lingkungan. Tambahkan `"r2_buckets": [{ "binding": "FILES", "bucket_name": "rapihin-files-staging" }]` di dalam `env.staging` dan gunakan nama bucket produksi di tingkat atas. Gunakan [binding R2](https://developers.cloudflare.com/r2/api/workers/workers-api-usage/) dan periksa izin pengguna sebelum melayani objek.

## 5. Migrasi dan pengembangan lokal

Buat definisi tabel di `server/db/schema.ts`. Di akar repositori, buat `drizzle.config.ts` dengan isi berikut.

```ts
import { defineConfig } from 'drizzle-kit'

const url = process.env.MIGRATION_DATABASE_URL
export default defineConfig({
  dialect: 'postgresql',
  schema: './server/db/schema.ts',
  out: './db/migrations',
  ...(url ? { dbCredentials: { url } } : {})
})
```

Ketika skema berubah, jalankan `npx drizzle-kit generate`, periksa SQL dan simpan migrasi beserta metadata di Git. Untuk menerapkan [migrasi Drizzle](https://orm.drizzle.team/docs/drizzle-kit-migrate), pastikan URL migrasi menunjuk database tujuan. Hentikan proses jika variabel kosong. Jalankan `npx drizzle-kit migrate` dari proses khusus migrasi. Di staging dan produksi gunakan migrasi yang sudah ditinjau dari Git.

Setelah entry point, skema dan `tsconfig.json` tersedia, jalankan dari akar proyek.

```bash
npx wrangler types
npx tsc --noEmit
npm run build
```

Sertakan tipe hasil Wrangler dalam `tsconfig.json`. Build awal menyediakan `dist/` untuk Wrangler. Jalankan dua terminal terpisah.

| Terminal | Perintah |
|---|---|
| API dengan URL aplikasi pengembangan dari langkah 3 | `npx wrangler dev --env local --port 8787` |
| Vue dengan proxy API | `npm run dev` |

Buka `http://localhost:5173/hr/login`. Dari origin yang sama, periksa bahwa `/api/rute-tidak-ada` menghasilkan 404 JSON. Uji `SELECT 1` melalui pemeriksaan internal dan pastikan data uji hanya muncul di cabang pengembangan.

## 6. Rilis dan pemeriksaan

Pertahankan Cloudflare Workers Builds untuk produksi dari `main`. Gunakan CI terpisah untuk menguji [migrasi](rencana-database.md) dan kendalikan urutan rilis sesuai [kriteria pilot](kesiapan-produksi.md). Jangan menjalankan deploy kedua dari GitHub Actions untuk revisi dan lingkungan yang sama.

1. Dari checkout bersih jalankan `npm ci`, buat tipe Wrangler, periksa TypeScript, jalankan regresi dan tes database terisolasi, lalu `npm run build`. Daftarkan tes backend dan database terlebih dahulu sesuai [rencana pengujian](rencana-neon.md#pengembangan-pengujian-dan-rilis).
2. Validasi paket dengan `npx wrangler deploy --dry-run --env staging`. Periksa nama Worker, binding dan target migrasi. Jalankan migrasi satu kali dengan akses eksklusif antarproses rilis, lalu `npx wrangler deploy --env staging`.
3. Uji URL login langsung, 404 JSON, koneksi Hyperdrive dan isolasi data antar akun. Simulasikan kegagalan database di staging dan pastikan respons 503 tanpa detail koneksi. Catat hasil sesuai [standar pengujian](testing/README.md).
4. Setelah staging lulus, validasi kandidat produksi dengan `npx wrangler deploy --dry-run`. Terapkan migrasi kompatibel melalui job produksi yang dilindungi. Blokir promosi ke `main` sampai migrasi berhasil untuk kandidat yang sama. Workers Builds menjalankan `npm run build` dan `npx wrangler deploy` tanpa flag lingkungan. Verifikasi rute dan koneksi tanpa simulasi gangguan. Jika gagal, ikuti [prosedur pemulihan](rencana-neon.md#pemulihan-dan-perpindahan-penyedia).
