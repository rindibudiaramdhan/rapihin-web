# Instalasi Vue, Cloudflare Workers dan Neon PostgreSQL

**Status lokal 28 Desember 2026.** PostgreSQL development dan tes tersedia melalui [Docker Compose](../compose.local.yaml). Lihat [hasil pengujian](testing/postgres-local/README.md). Metadata `.neon` masih menunjuk cabang produksi yang [diverifikasi sebelumnya](testing/neon/README.md). File `.env.local` di mesin ini sudah diganti namanya menjadi `.env.neon-production.backup` agar tidak dimuat otomatis. Cadangan lokal berisi rahasia dan tidak boleh dibagikan. Backend, migrasi bisnis dan Hyperdrive belum tersedia.

**Status Codex, 28 Desember 2026.** Profil Neon CLI `DEFAULT` terverifikasi. Plugin `neon-postgres` 3.1.7 memuat tujuh skill dan konfigurasi MCP Neon. Pemeriksaan langsung melalui MCP berhasil membaca metadata proyek dan cabang `production` di AWS Singapore, PostgreSQL 18. ID cabang cocok dengan konfigurasi lokal. Tidak perlu mengulang instalasi. Lihat [panduan Neon](https://neon.com/prompts/agent-setup.md) untuk pemasangan pada mesin baru.

**Rekomendasi implementasi, 28 Desember 2026.** Saat ini [package.json](../package.json) menjalankan frontend demo. Langkah berikut adalah rancangan untuk [struktur target](rencana-neon.md#struktur-repositori-yang-diusulkan). Perintah Worker dan migrasi baru bisa dijalankan setelah file yang disebutkan dibuat. Untuk menerbitkan demo sekarang, gunakan [panduan frontend](deploy-cloudflare.md).

Pertahankan Vue dan Vite di akar proyek. Mulai dengan seluruh aplikasi di komputer pengembang. Di staging dan produksi, gunakan satu Worker per lingkungan untuk melayani `dist/` dan Hono di `/api/*` pada domain yang sama. Tambahkan R2 ketika fitur unggah siap.

## 1. Inventarisasi dan pemisahan lingkungan

Catat nama Worker, akun, domain, rute, binding, pengaturan build otomatis dan versi yang dapat dipulihkan. Salin konfigurasi aktif tanpa nilai rahasia. Jika sudah ada data nyata, ikuti [pemeriksaan awal](rencana-neon.md#titik-awal) sebelum memindahkannya.

| Lingkungan | Aplikasi | Database | Jalur koneksi aplikasi |
|---|---|---|---|
| Development | Vite 5173 dan Wrangler lokal 8787 | PostgreSQL 18 lokal, `rapihin_dev` | `pg` langsung ke `127.0.0.1:5432` |
| Tes otomatis | Worker uji di mesin atau runner CI | PostgreSQL 18 sementara, `rapihin_test` per proses terisolasi | Langsung ke instance tes |
| Staging | `rapihin-web-staging` | Proyek Neon baru `rapihin-staging`, database `neondb` | Hyperdrive staging |
| Produksi | `rapihin-web` | Proyek Neon yang ada `dry-lake-10512710`, cabang `production`, database `neondb` | Hyperdrive produksi |

Nama `rapihin-staging` masih usulan. Kedua database boleh bernama `neondb` karena masing-masing berada di proyek berbeda dengan endpoint dan kredensial tersendiri. Catat ID proyek dan cabang utama staging setelah dibuat. Periksa ID dan host sebelum migrasi, termasuk bila cabang utama staging bernama `production`. Gunakan data fiktif di luar produksi. Promosikan kode dan berkas SQL melalui Git tanpa menyalin isi database.

### Kapasitas Neon Free

Pada 28 Desember 2026, Neon MCP melaporkan paket `free` dan satu proyek di organisasi aplikasi. Rencana ini memakai dua proyek setelah staging dibuat. Development dan tes otomatis tidak memakai kuota Neon.

| Batas | Paket Free |
|---|---|
| Proyek | 100 |
| Cabang | 10 per proyek |
| Database PostgreSQL | Maksimal 500 per cabang, batas teknis Neon |
| Penyimpanan Postgres | 1 GB per proyek, maksimum 20 GB total per akun |
| Komputasi | 100 CU-jam per proyek per bulan |
| Transfer data keluar melalui jaringan publik | 5 GB per proyek per bulan |

Sumber resmi [paket Neon](https://neon.com/docs/introduction/plans), [harga dan kuota bulanan](https://neon.com/pricing) dan [batas database per cabang](https://neon.com/docs/manage/databases). Menambah database dalam satu cabang tidak menambah kuota proyek. Neon Free menghentikan komputasi setelah lima menit tidak aktif. Sebelum pilot, ukur latensi permintaan pertama, konsumsi kedua proyek dan kemampuan pemulihan. Evaluasi paket berbayar jika kebutuhan produksi melampaui batas tersebut.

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
npm install hono drizzle-orm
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

## 3. Siapkan PostgreSQL per lingkungan

### Development sepenuhnya lokal

1. Untuk database saja, jalankan `npm ci` tanpa memasang paket backend usulan. Aktifkan Docker Compose v2 dengan kontainer Linux. Pastikan port lokal 5432 dan 5433 bebas. Jalankan `npm run db:up` dari akar proyek. Pengunduhan image pertama memerlukan internet. Periksa `docker compose -f compose.local.yaml ps` lalu jalankan `npm run test:db`. Tes ini terpisah dari `test:all` dan membersihkan tabel uji buatannya.
2. [Generator lokal](../scripts/local-db.mjs) menyimpan kredensial acak di `.local-db/dev/` dan `.local-db/test/` tanpa menimpa berkas yang ada. Simpan folder ini selama volume masih dipakai. [Inisialisasi SQL](../db/local/init.sql) berjalan hanya saat volume baru. Peran `rapihin_dev_migrator` memiliki skema `app`. Peran `rapihin_dev_app` memerlukan pemberian hak eksplisit per tabel. Pola yang sama berlaku untuk `rapihin_test`. Hentikan dengan `npm run db:stop`. Volume tes lokal juga persisten, sedangkan CI kelak memakai instance sementara. Jangan menarik ulang env produksi di checkout pengembangan.
3. Untuk `wrangler dev --env local`, isi `.dev.vars.local` dengan `LOCAL_DATABASE_URL` untuk peran aplikasi lokal. Berikan `MIGRATION_DATABASE_URL` lokal hanya ke proses migrasi. Ikuti [pemuatan variabel lokal Wrangler](https://developers.cloudflare.com/workers/development-testing/environment-variables/). Tidak diperlukan akun cloud untuk menjalankan aplikasi setelah perangkat lunak dan dependensi tersedia.
4. Jalankan Vite, Hono, PostgreSQL dan penyimpanan berkas di mesin yang sama. Gunakan penyimpanan lokal untuk simulasi R2 dan layanan tiruan lokal untuk OTP, notifikasi dan pembayaran. Gunakan aset lokal. Matikan panggilan keluar dari aplikasi saat menguji alur ini.

### Staging dan produksi di Neon

1. Buat hanya proyek staging `rapihin-staging` di [AWS Singapore](https://neon.com/docs/introduction/regions) (`aws-ap-southeast-1`) dengan PostgreSQL 18. Gunakan database `neondb` pada cabang utama proyek baru. Pertahankan proyek produksi yang sudah ada. Samakan ekstensi yang digunakan aplikasi di ketiga lingkungan.
2. Buat peran migrasi yang memiliki skema aplikasi dan peran login aplikasi dengan hak minimum. Untuk peran aplikasi gunakan SQL agar tidak otomatis menerima [hak administratif Neon](https://neon.com/docs/manage/roles). Berikan akses koneksi, penggunaan skema, operasi tabel dan sequence sesuai kebutuhan. Sertakan pemberian hak untuk objek baru dalam migrasi. Uji bahwa aplikasi dapat membaca dan menulis data yang diizinkan tetapi tidak dapat mengubah skema atau riwayat migrasi.
3. Di **Connect**, pilih cabang, database dan peran. Nonaktifkan **Connection pooling**. Ambil URL TLS langsung untuk setiap peran. Periksa hostname tanpa `-pooler`. Simpan URL aplikasi staging atau produksi di Hyperdrive dan URL migrasi di secret CI lingkungan terkait.

| Variabel atau binding | Tempat penggunaan | Nilai |
|---|---|---|
| `LOCAL_DATABASE_URL` | Worker lokal melalui `.dev.vars.local` | URL PostgreSQL lokal peran aplikasi, database `rapihin_dev` |
| `MIGRATION_DATABASE_URL` | Proses migrasi lokal atau langkah migrasi CI | URL langsung peran migrasi lingkungan tujuan |
| `HYPERDRIVE` | Binding Worker | Konfigurasi Hyperdrive sesuai lingkungan |
| `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN` | Langkah deploy CI | ID akun dan token deploy terbatas |

Masukkan nilai melalui pengelola rahasia ke lingkungan proses yang memerlukannya. Hindari URL dalam argumen CLI, riwayat terminal, log, `wrangler.jsonc` dan variabel `VITE_*`. Vite tidak memerlukan kredensial database.

## 4. Konfigurasi Wrangler dan koneksi Cloudflare

Untuk development, gunakan konfigurasi lokal di bawah dan lanjutkan ke langkah 5. Tunda pembuatan proyek staging, konfigurasi Hyperdrive dan aktivasi R2 sampai pengujian lokal selesai. Selama belum ada ID nyata, hilangkan entri Hyperdrive yang berisi placeholder dari konfigurasi kerja, pertahankan `env.local` dan jangan deploy.

Di dashboard **Hyperdrive**, buat konfigurasi staging memakai URL aplikasi staging dari langkah 3. Aktifkan TLS, nonaktifkan cache kueri dan uji koneksi. Salin ID konfigurasi. Ulangi dengan kredensial produksi saat lingkungan itu siap. Hyperdrive menangani pooling sesuai [panduan Neon di Cloudflare](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/postgres-database-providers/neon/).

Gabungkan contoh berikut dengan konfigurasi aktif di `wrangler.jsonc`. Ganti nama contoh dan ID sebelum digunakan. Pertahankan tanggal kompatibilitas yang sudah diuji. Nama produksi harus cocok dengan Worker tujuan. Deklarasikan binding di [setiap lingkungan Wrangler](https://developers.cloudflare.com/workers/wrangler/environments/).

```json
{
  "name": "rapihin-web",
  "main": "server/index.ts",
  "compatibility_date": "2026-12-17",
  "compatibility_flags": ["nodejs_compat"],
  "vars": { "APP_ENV": "production" },
  "assets": {
    "directory": "./dist",
    "not_found_handling": "single-page-application",
    "run_worker_first": ["/api/*"]
  },
  "hyperdrive": [{ "binding": "HYPERDRIVE", "id": "<ID_PRODUCTION>" }],
  "env": {
    "local": {
      "name": "rapihin-web-local",
      "vars": { "APP_ENV": "local" },
      "hyperdrive": []
    },
    "staging": {
      "name": "rapihin-web-staging",
      "vars": { "APP_ENV": "staging" },
      "hyperdrive": [{ "binding": "HYPERDRIVE", "id": "<ID_STAGING>" }]
    }
  }
}
```

**Konfigurasi tingkat atas menargetkan produksi.** Tambahkan `vars.APP_ENV` bernilai `production` di tingkat atas, seperti pada contoh. Gunakan `--env staging` untuk Worker staging dan `--env local` untuk development. Jangan gabungkan placeholder ke `main`. Hindari binding jarak jauh serta `--remote` saat development. Deklarasikan binding per lingkungan sesuai [panduan Wrangler](https://developers.cloudflare.com/workers/wrangler/environments/).

Di `server/index.ts`, pasang rute Hono dan kembalikan 404 JSON untuk API yang tidak dikenal. Di `server/db/`, pilih koneksi berdasarkan `APP_ENV` secara eksplisit. Untuk `local`, terima hanya `LOCAL_DATABASE_URL` dengan host `127.0.0.1` dan database `rapihin_dev`. Di staging dan produksi gunakan hanya `env.HYPERDRIVE.connectionString`. Tolak lingkungan asing, konfigurasi kosong dan target tidak sesuai. Jangan gunakan `DATABASE_URL` atau `DATABASE_URL_UNPOOLED` sebagai cadangan.

Buat `pg.Client` per permintaan yang membutuhkan database, hubungkan, lalu gunakan `drizzle(client)` dari `drizzle-orm/node-postgres`. Tutup koneksi setelah operasi selesai, termasuk saat gagal. Ikuti [contoh Drizzle untuk Hyperdrive](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/postgres-drivers-and-libraries/drizzle-orm/).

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

Ketika skema berubah, jalankan `npx drizzle-kit generate`, periksa SQL dan simpan migrasi beserta metadata di Git. Sebelum `npx drizzle-kit migrate`, validasi `MIGRATION_DATABASE_URL` dengan pemeriksaan otomatis terpisah. Untuk development izinkan hanya `127.0.0.1:5432/rapihin_dev` dan untuk tes hanya instance tes. Di job staging atau produksi cocokkan host, proyek dan cabang dengan inventaris lingkungan tujuan. Hentikan proses bila informasi kosong atau tidak cocok. Contoh konfigurasi Drizzle di atas belum menerapkan pemeriksaan ini. Jalankan [migrasi Drizzle](https://orm.drizzle.team/docs/drizzle-kit-migrate) lokal terlebih dahulu, kemudian uji SQL yang sama di CI dan staging sebelum produksi.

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

Buka `http://localhost:5173/hr/login`. Dari origin yang sama, periksa bahwa `/api/rute-tidak-ada` menghasilkan 404 JSON. Dengan akses internet aplikasi diputus, jalankan `SELECT current_database(), current_user` melalui pemeriksaan internal. Harapkan `rapihin_dev` dan `rapihin_dev_app`. Buat pesanan fiktif, restart API dan pastikan data tetap terbaca. Hentikan PostgreSQL lokal dan pastikan API melaporkan gangguan tanpa menghubungi Neon.

## 6. Rilis dan pemeriksaan

Pertahankan Cloudflare Workers Builds untuk produksi dari `main`. Gunakan CI terpisah untuk menguji [migrasi](rencana-database.md) dan kendalikan urutan rilis sesuai [kriteria pilot](kesiapan-produksi.md). Jangan menjalankan deploy kedua dari GitHub Actions untuk revisi dan lingkungan yang sama.

1. Dari checkout bersih jalankan `npm ci`, buat tipe Wrangler, periksa TypeScript, jalankan regresi dan tes database terisolasi, lalu `npm run build`. Daftarkan tes backend dan database terlebih dahulu sesuai [rencana pengujian](rencana-neon.md#pengembangan-pengujian-dan-rilis).
2. Validasi paket dengan `npx wrangler deploy --dry-run --env staging`. Periksa nama Worker, binding dan target migrasi. Jalankan migrasi satu kali dengan akses eksklusif antarproses rilis, lalu `npx wrangler deploy --env staging`.
3. Uji URL login langsung, 404 JSON, koneksi Hyperdrive dan isolasi data antar akun. Simulasikan kegagalan database di staging dan pastikan respons 503 tanpa detail koneksi. Catat hasil sesuai [standar pengujian](testing/README.md).
4. Setelah staging lulus, validasi kandidat produksi dengan `npx wrangler deploy --dry-run`. Terapkan migrasi kompatibel melalui job produksi yang dilindungi. Blokir promosi ke `main` sampai migrasi berhasil untuk kandidat yang sama. Workers Builds menjalankan `npm run build` dan `npx wrangler deploy` tanpa flag lingkungan. Verifikasi rute dan koneksi tanpa simulasi gangguan. Jika gagal, ikuti [prosedur pemulihan](rencana-neon.md#pemulihan-dan-perpindahan-penyedia).
