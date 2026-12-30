# Instalasi Vue, Cloudflare Workers dan Neon PostgreSQL

**Status lokal 30 Desember 2026.** PostgreSQL tersedia melalui [Docker Compose](../compose.local.yaml). [API Hono teruji](testing/backend-local/README.md) melalui Wrangler lokal dan Vite. Kredensial produksi telah dipisahkan dari pemuatan otomatis. Metadata `.neon` masih menunjuk produksi. Sebanyak 15 migrasi hingga `0014_chat_messages` sudah diterapkan secara lokal. Ikuti [rencana staging M07](kesiapan-produksi.md#m07--rencana-staging-setelah-m06) sebelum menyiapkan cloud. Hyperdrive `rapihin-staging-db` tersedia untuk staging.

**Status Codex, 28 Desember 2026.** Profil Neon CLI `DEFAULT` terverifikasi. Plugin `neon-postgres` 3.1.7 memuat tujuh skill dan konfigurasi MCP Neon. Pemeriksaan langsung melalui MCP berhasil membaca metadata proyek dan cabang `production` di AWS Singapore, PostgreSQL 18. ID cabang cocok dengan konfigurasi lokal. Tidak perlu mengulang instalasi. Lihat [panduan Neon](https://neon.com/prompts/agent-setup.md) untuk pemasangan pada mesin baru.

Mulai dari [langkah 5](#5-migrasi-dan-pengembangan-lokal) sesudah menyiapkan dependensi dan database lokal. Konfigurasi cloud di bawah masih berupa rencana. Untuk menerbitkan demo, gunakan [panduan frontend](deploy-cloudflare.md).

Pertahankan Vue dan Vite di akar proyek. Mulai dengan seluruh aplikasi di komputer pengembang. Di staging dan produksi, gunakan satu Worker per lingkungan untuk melayani aset (`dist-staging/` untuk staging dan `dist/` untuk demo) dan Hono di `/api/*` pada domain yang sama. Tambahkan R2 ketika fitur unggah siap.

## 1. Inventarisasi dan pemisahan lingkungan

Catat nama Worker, akun, domain, rute, binding, pengaturan build otomatis dan versi yang dapat dipulihkan. Salin konfigurasi aktif tanpa nilai rahasia. Jika sudah ada data nyata, ikuti [pemeriksaan awal](rencana-neon.md#titik-awal) sebelum memindahkannya.

| Lingkungan | Aplikasi | Database | Jalur koneksi aplikasi |
|---|---|---|---|
| Development | Vite 5173 dan Wrangler lokal 8787 | PostgreSQL 18 lokal, `rapihin_dev` | `pg` langsung ke `127.0.0.1:5432` |
| Tes otomatis | Worker uji di mesin atau runner CI | PostgreSQL 18 sementara, `rapihin_test` per proses terisolasi | Langsung ke instance tes |
| Staging | `rapihin-web-staging` | `rapihin-staging` (`proud-shape-36088417`), cabang `staging`, database `neondb` | Hyperdrive staging |
| Produksi | `rapihin-web` | Proyek Neon yang ada `dry-lake-10512710`, cabang `production`, database `neondb` | Hyperdrive produksi |

Cabang staging `br-aged-poetry-bs8xxfib` memakai endpoint langsung `ep-aged-mud-bsd5fqhn.c-7.ap-southeast-1.aws.neon.tech`. Selalu verifikasi ID dan host sebelum migrasi karena nama database sama di kedua proyek. Gunakan data fiktif di luar produksi. Promosikan kode dan berkas SQL melalui Git tanpa menyalin isi database.

### Kapasitas Neon Free

Pada 28 Desember 2026, Neon MCP melaporkan paket `free` dan satu proyek di organisasi aplikasi. Pada 30 Desember 2026, proyek staging dibuat terpisah dari produksi. Development dan tes otomatis tidak memakai kuota Neon.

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

Jalankan `npm ci` dari akar proyek dengan Node.js 22.12+ atau 24 LTS. Dependensi backend sudah ada di [package.json](../package.json). [Vite](../vite.config.js) meneruskan permintaan API ke `127.0.0.1:8787`.

## 3. Siapkan PostgreSQL per lingkungan

### Development sepenuhnya lokal

1. Aktifkan Docker Compose v2 dengan kontainer Linux. Pastikan port lokal 5432 dan 5433 bebas. Jalankan `npm run db:up` dari akar proyek. Pengunduhan image pertama memerlukan internet. Periksa `docker compose -f compose.local.yaml ps` lalu jalankan `npm run test:db`. Tes ini terpisah dari `test:all` dan membersihkan tabel uji buatannya.
2. [Generator lokal](../scripts/local-db.mjs) menyimpan kredensial acak di `.local-db/dev/` dan `.local-db/test/` tanpa menimpa berkas yang ada. Simpan folder ini selama volume masih dipakai. [Inisialisasi SQL](../db/local/init.sql) berjalan hanya saat volume baru. Peran `rapihin_dev_migrator` memiliki skema `app`. Peran `rapihin_dev_app` memerlukan pemberian hak eksplisit per tabel. Pola yang sama berlaku untuk `rapihin_test`. Hentikan dengan `npm run db:stop`. Volume tes lokal juga persisten, sedangkan CI kelak memakai instance sementara. Jangan menarik ulang env produksi di checkout pengembangan.
3. Gunakan `npm run dev:api`. [Skrip lokal](../scripts/dev-api.mjs) membaca sandi role aplikasi dan menyiapkan kunci simulasi OTP di `.local-db/otp.key`. Keduanya diberikan ke Worker dalam memori. [Modul koneksi](../server/db/local.ts) memilih hanya instance dev atau tes lokal. Jangan menaruh rahasia di variabel Vite.
4. Jalankan Vite, Hono, PostgreSQL dan penyimpanan berkas di mesin yang sama. Gunakan penyimpanan lokal untuk simulasi R2 dan layanan tiruan lokal untuk OTP, notifikasi dan pembayaran. Gunakan aset lokal. Matikan panggilan keluar dari aplikasi saat menguji alur ini.

### Staging dan produksi di Neon

1. Proyek `rapihin-staging` sudah dibuat di [AWS Singapore](https://neon.com/docs/introduction/regions) (`aws-ap-southeast-1`) dengan PostgreSQL 18. Gunakan database `neondb` pada cabang utama proyek baru. Pertahankan proyek produksi yang sudah ada. Samakan ekstensi yang digunakan aplikasi di ketiga lingkungan.
2. Pada 30 Desember 2026, `rapihin_staging_migrator` sudah memiliki skema `app` dan `rapihin_staging_app` memiliki CONNECT serta USAGE tanpa hak CREATE di `app` maupun `public`. Peran aplikasi sudah LOGIN. Migrator tetap NOLOGIN. Keduanya mewarisi TEMP melalui PUBLIC. Tinjau hak bawaan ini sebelum migrasi bisnis. Untuk peran aplikasi gunakan SQL agar tidak otomatis menerima [hak administratif Neon](https://neon.com/docs/manage/roles). Berikan akses koneksi, penggunaan skema, operasi tabel dan sequence sesuai kebutuhan. Sertakan pemberian hak untuk objek baru dalam migrasi. Uji bahwa aplikasi dapat membaca dan menulis data yang diizinkan tetapi tidak dapat mengubah skema atau riwayat migrasi.
3. Di **Connect**, pilih cabang, database dan peran. Nonaktifkan **Connection pooling**. Ambil URL TLS langsung untuk setiap peran. Periksa hostname tanpa `-pooler`. Simpan URL aplikasi staging atau produksi di Hyperdrive dan URL migrasi di secret CI lingkungan terkait.

| Variabel atau binding | Tempat penggunaan | Nilai |
|---|---|---|
| `LOCAL_DB_PASSWORD` | Worker lokal via skrip Node | Sandi peran aplikasi dari `.local-db/dev/app` |
| `MIGRATION_DATABASE_URL` | Proses migrasi lokal atau langkah migrasi CI | URL langsung peran migrasi lingkungan tujuan |
| `HYPERDRIVE` | Binding Worker | Konfigurasi Hyperdrive sesuai lingkungan |
| `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN` | Langkah deploy CI | ID akun dan token deploy terbatas |

Masukkan nilai melalui pengelola rahasia ke lingkungan proses yang memerlukannya. Hindari URL dalam argumen CLI, riwayat terminal, log, `wrangler.jsonc` dan variabel `VITE_*`. Vite tidak memerlukan kredensial database.

### Referensi kredensial staging di komputer pengembang

`.env.neon.local` di akar repositori menyimpan salinan lokal dalam teks biasa untuk operator. Git mengabaikannya melalui pola `.env.*`. Verifikasi dengan `git check-ignore -v .env.neon.local`. Jangan gunakan `git add -f` atau bagikan berkas tersebut. Git ignore tidak mengenkripsi berkas.

- `STAGING_DATABASE_URL` adalah URL langsung dengan `sslmode=verify-full`. Komponennya ada di `STAGING_DB_HOST`, `STAGING_DB_PORT`, `STAGING_DB_NAME`, `STAGING_DB_USER` dan `STAGING_DB_PASSWORD`.
- `STAGING_NEON_PROJECT_ID`, `STAGING_NEON_BRANCH_ID`, `STAGING_NEON_ENDPOINT_ID` dan `STAGING_HYPERDRIVE_ID` mengidentifikasi target.
- Hanya kredensial peran aplikasi staging yang disimpan. Worker menggunakan binding Hyperdrive. Development dan tes tetap memakai PostgreSQL lokal. Saat sandi dirotasi, perbarui Hyperdrive dan salinan lokal bersama-sama.

## 4. Konfigurasi Wrangler dan koneksi Cloudflare

Untuk development gunakan [konfigurasi Wrangler lokal](../server/wrangler.local.jsonc) melalui skrip npm. Contoh di bawah hanya untuk perencanaan deploy. Jangan menimpa konfigurasi lokal atau menerbitkan placeholder.

Gunakan konfigurasi **Hyperdrive** `rapihin-staging-db` yang sudah dibuat dengan endpoint Neon langsung pada port 5432 dan cache kueri nonaktif. Cocokkan ID dengan [daftar tujuan](../server/staging-target.json). Verifikasi TLS dan koneksi dari Worker saat uji terpadu. Ulangi dengan kredensial produksi saat lingkungan itu siap. Hyperdrive menangani pooling sesuai [panduan Neon di Cloudflare](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/postgres-database-providers/neon/).

### Aktivasi staging M07.2

Staging sudah aktif sejak 30 Desember 2026. Buka [halaman status operator](https://rapihin-web-staging.budiaramdhanrindi.workers.dev/status) setelah login Access dan klik **Periksa ulang**. Harapkan **API Terhubung** dan **Database Siap**. Hasil ini memverifikasi koneksi aplikasi staging. Ketersediaan tabel bisnis dan layanan transaksi perlu diperiksa terpisah.

1. Verifikasi akun dan proyek melalui MCP. Setelah proyek terpisah dibuat, isi `project`, `branch` dan `host` dalam [daftar tujuan](../server/staging-target.json) dari metadata Neon. Gunakan ID cabang dan hostname langsung tanpa protokol, port atau kredensial. Jangan ubah `.neon` yang menunjuk produksi.
2. Siapkan peran aplikasi dan migrator terpisah sesuai langkah 3. Tambahkan ID Hyperdrive staging setelah memeriksa endpoint, peran, TLS dan cache. Jangan menerapkan migrasi lokal mentah ke Neon.
3. [Zero Trust](https://developers.cloudflare.com/cloudflare-one/setup/) sudah aktif. Gunakan organisasi yang ada. Nama tim menentukan domain autentikasi dan boleh berbeda dari nama Worker. Pasang kebijakan `rapihin-staging-operators` hanya pada [aplikasi Access untuk staging](https://developers.cloudflare.com/workers/configuration/cloudflare-access/). Verifikasi satu alamat yang disetujui dan sesi 8 jam. Hostname yang disetujui adalah `rapihin-web-staging.budiaramdhanrindi.workers.dev`. Khusus staging gunakan `workers_dev: true` dan `preview_urls: false`. Jalankan `npm run test:staging-access` untuk memeriksa pengalihan anonim melalui HTTPS. Pengujian ini terpisah dari CI lokal. Jangan menonaktifkan Access saat hostname masih aktif. Uji penolakan anonim dan pengguna di luar tim. Pastikan hanya operator yang dapat memanggil readiness.
4. Hubungkan `checkCloudTarget` dari [skrip validasi](../scripts/staging-target.mjs) ke proses migrasi dan deploy. Gunakan metadata aktual dari layanan terkait. Jangan menyalin nilai target sebagai hasil observasi atau menetapkan `accessVerified` hanya karena konfigurasi ada. Uji proteksi sebelum mengaktifkan koneksi aplikasi. Perintah Wrangler langsung tidak menjalankan pemeriksaan ini.
5. Bandingkan versi dan persentase trafik produksi sebelum dan sesudah. Simulasikan gangguan pada staging saja. Periksa bahwa operator menerima 503 tanpa rincian koneksi, kemudian 200 setelah pemulihan.

### Demo pelanggan lokal

Dari akar repositori dengan Docker Desktop aktif, Node 22.17, dependensi terpasang dan Edge, jalankan `npm run demo:staging-local`. Skrip membuat kredensial lokal yang belum tersedia, membangun halaman dan membuka browser terisolasi dengan PostgreSQL sementara. Pada sistem selain Windows, atur `CHROMIUM_PATH` ke Chrome atau Chromium. Jangan membuka URL di browser lain. Hanya jendela yang dibuka skrip yang meneruskan permintaan ke Hono lokal.

1. Di `https://rapihin.localhost/status` pastikan API **Terhubung** dan Database **Siap**. Klik **Periksa ulang**.
2. Klik **Buka profil pelanggan uji** lalu **Masuk sebagai pelanggan**. Identitas Access disimulasikan selama 30 menit. Tidak perlu PIN Access. Demo lokal mengisi OTP aplikasi secara otomatis. Label STAGING berasal dari build yang sedang diuji.
3. Isi **Nama panggilan** dengan `Nara Uji`. Klik **Simpan perubahan**. Harus muncul **Nama panggilan tersimpan.**
4. Tekan F5, pastikan nama sama. Klik **Keluar dari profil**, tekan F5 dan pastikan tombol masuk muncul. Masuk kembali untuk memeriksa nama, lalu keluar.
5. Tutup tab dan tunggu perintah selesai agar kontainer dihapus. Menjalankan ulang demo akan memakai database kosong. Untuk pemeriksaan otomatis, jalankan `npm run test:staging-customer` setelah build.

### Login pelanggan staging M07.4

1. Pertahankan Access operator untuk `/status`, aset dan pemeriksaan layanan. Aplikasi kedua `rapihin-staging-customer` melindungi `/customer` dan turunannya. Pilih hanya One-time PIN, batasi ke satu email operator dan wajibkan metode login tersebut. Atur sesi 30 menit, cookie per jalur dan HttpOnly. Matikan bypass dan preview.
2. Cocokkan AUD pelanggan dengan `customerAudience` di [target staging](../server/staging-target.json). [Router pelanggan](../server/auth/staging-routes.ts) memvalidasi tanda tangan RS256, issuer, audience dan masa berlaku. Pertahankan `/customer/api` dan `/customer/api/*` pada `run_worker_first` agar API tidak menerima HTML fallback.
3. Buka [status staging](https://rapihin-web-staging.budiaramdhanrindi.workers.dev/status) lewat akun operator. Klik **Buka profil pelanggan uji**. Masukkan PIN hanya di Cloudflare. Setelah [rilis Worker notifikasi dan gateway](strategi-deployment.md), klik **Masuk sebagai pelanggan** dan masukkan OTP aplikasi dari email di rapih.in. Kemudian simpan nama fiktif, muat ulang, keluar lalu masuk lagi. Periksa nama dan keluar kembali. Logout mencabut sesi aplikasi. Sesi Access dapat tetap aktif.
4. [Layanan sesi](../server/auth/staging-customer.ts) memakai alamat sintetis, membatasi pembuatan sesi menjadi tiga per sepuluh menit per identitas dan menyimpan hash token. Cocokkan jumlah akun, profil, sesi yang dicabut dan audit di Neon staging. Jika tidak cocok, periksa versi Worker, jalur dan status HTTP, serta identitas database. Jangan menyalin PIN, cookie, JWT atau data pribadi ke laporan.

### Verifikasi lokal sebelum menghubungkan Hyperdrive

Gunakan [konfigurasi staging](../server/wrangler.staging.jsonc) secara eksplisit. Dari akar repositori dengan dependensi dan database lokal siap, jalankan perintah berikut. Gunakan Node 22.17, Docker dengan citra PostgreSQL 18 Alpine dan Edge di Windows atau atur `CHROMIUM_PATH` ke lokasi Chrome atau Chromium.

```sh
npm run build:staging
npm run test:staging
npm run test:staging-customer
npm run test:staging-recovery
npm run test:migrations
npm run test:cloud-baseline
```

`test:staging` memeriksa konfigurasi, aset, browser dan dry-run tanpa deploy. Konfigurasi sementara tidak memakai binding cloud. Hindari memasukkan URL Neon ke konfigurasi lokal. `test:staging-recovery` menjalankan Hono dengan PostgreSQL sementara dan metadata sintetis. Saat koneksi terputus, `/api/ready` harus memberi 503 sementara `/api/health` tetap 200. Setelah koneksi pulih, readiness kembali 200. `test:migrations` menguji dua jalur migrasi lokal. Seluruh kontainer uji dihentikan setelah pengujian.

Konfigurasi Wrangler memakai binding `HYPERDRIVE`. [Pemeriksaan database](../server/db/staging.mjs) memakai koneksi per permintaan dengan `pg` dan memeriksa identitas proyek, cabang, endpoint, database, peran dan hak skema. [Worker staging](../server/staging.ts) mengandalkan kebijakan Access khusus operator pada satu hostname. Pemeriksaan keberadaan header saja tidak memvalidasi tanda tangan JWT. Pertahankan pembatasan Access dan nonaktifkan preview maupun rute alternatif.

[Worker](../server/index.ts) baru mendukung pemeriksaan database lokal. Sebelum rilis produksi, siapkan koneksi produksi terpisah melalui `env.HYPERDRIVE.connectionString`, otorisasi pemeriksaan operator dan penanganan kegagalan. Jangan gunakan URL Neon sebagai cadangan. Ikuti [contoh Drizzle untuk Hyperdrive](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/postgres-drivers-and-libraries/drizzle-orm/).

Untuk foto dan bukti transfer, buat bucket privat berbeda per lingkungan. Tambahkan `"r2_buckets": [{ "binding": "FILES", "bucket_name": "rapihin-files-staging" }]` di tingkat atas berkas khusus staging. Pisahkan konfigurasi produksi. Gunakan [binding R2](https://developers.cloudflare.com/r2/api/workers/workers-api-usage/) dan periksa izin pengguna sebelum melayani objek.

## 5. Migrasi dan pengembangan lokal

Jalankan dari akar proyek setelah `npm ci` dan `npm run db:up`. Pastikan port 8787 bebas sebelum tes API karena tes menyalakan dan menghentikan Worker sendiri.

```bash
npm run typecheck
npm run db:check
npm run test:api
```

Sesudah migrasi hingga `0014_chat_messages`, jalankan `npm run dev:auth` untuk [login melalui Vue dan API](../README.md#login-dengan-postgresql-lokal). Perintah ini memakai kedua port di bawah. Gunakan terminal kedua untuk mengambil OTP simulasi. Seluruh data tetap lokal.

Untuk memeriksa API bersama frontend demo, hentikan `dev:auth` lalu buka dua terminal.

| Terminal | Perintah |
|---|---|
| Worker lokal, port 8787 | `npm run dev:api` |
| Vue dan proxy API | `npm run dev -- --host 127.0.0.1 --port 5173 --strictPort` |

Buka `http://127.0.0.1:5173/hr/login`. Dari origin yang sama, `/api/health` memeriksa proses dan `/api/ready` memeriksa database, peran aplikasi serta hak pakai skema `app`. Kegagalan menghasilkan 503 tanpa rincian koneksi. Rute pemeriksaan database hanya tersedia dalam mode lokal. Frontend bisnis masih memakai data demo.

[Konfigurasi Drizzle](../drizzle.config.ts) memuat skema tanpa memerlukan URL. Untuk menyiapkan database dari volume baru atau memperbarui checkout lokal, jalankan setelah `npm run db:up` dan hentikan jika salah satu langkah gagal.

```bash
npm run typecheck
npm run db:check
npm run test:identity
npm run db:migrate
```

`test:identity` menjalankan `db:migrate:test` terlebih dahulu di `rapihin_test` (5433). `db:migrate` hanya menyasar `rapihin_dev` (5432). [Runner lokal](../scripts/migrate-local.mjs) mengunci alamat ke loopback, memeriksa nama database, peran migrator dan pemilik skema sebelum menjalankan migrasi. Kunci advisory mencegah dua runner bermigrasi bersamaan. Pengulangan melewati migrasi yang sudah dicatat Drizzle.

Migrasi 0003 memasang ekstensi PostgreSQL `btree_gist` untuk mencegah periode tarif tumpang tindih. Pastikan ekstensi dan izin pemasangannya tersedia sebelum menyiapkan staging. Data katalog contoh masih khusus pengembangan dan perlu dipisahkan sebelum rilis.

Untuk [pembayaran simulasi](../README.md#pembayaran-simulasi-lokal), runner lokal membuat `LOCAL_PAYMENT_KEY` acak per proses di memori Worker. Tidak perlu menambahkan kunci tersebut di Cloudflare, Neon atau Vite. Jangan aktifkan simulator di staging atau produksi. Integrasi pembayaran nyata memerlukan konfigurasi dan verifikasi penyedia tersendiri.

Migrasi 0008 menambahkan empat tabel dan trigger kredit untuk [dompet simulasi](../README.md#dompet-simulasi-lokal). Pastikan migrator lokal dapat membuat fungsi dan trigger di skema `app`. Tidak perlu menambahkan binding Cloudflare, kredensial bank atau variabel Neon. Migrasi 0009 menambahkan tabel untuk [rating dan komplain](../README.md#rating-dan-komplain-lokal). Migrasi 0010 menambahkan riwayat [moderasi rating](../README.md#statistik-dan-moderasi-rating-lokal). Rating lama langsung dihitung. Migrasi 0011 menambahkan `complaint_files` untuk [foto komplain lokal](../README.md#foto-komplain-lokal). Simulasi menyimpan piksel di PostgreSQL lokal tanpa binding R2. Jangan terapkan penyimpanan piksel ini ke Neon. Migrasi 0012–0014 menambahkan riwayat komplain, refund simulasi dan pesan. Ketiganya memakai PostgreSQL lokal tanpa kredensial baru. Periksa keluaran `migrations: '15', tables: '41', roles: '4'` pada kedua database lokal.

Migrasi 0000–0014 menggunakan `current_setting('rapihin.app_role')` untuk memberikan izin pada role aplikasi yang dipilih runner. Jangan menjalankan berkas SQL mentah atau `drizzle-kit push`. Staging memakai [baseline cloud M07.3](rencana-database.md#baseline-staging-m073) dan riwayat terpisah. Uji pembuatan ulang, izin dan pemulihan dengan `npm run test:cloud-baseline` sebelum perubahan cloud. Jika gagal, periksa instance Docker, nama database, pemilik skema dan jurnal sebelum mengulang. Jangan menghapus volume atau mengubah migrasi yang telah diterapkan. Untuk menguji alur pengguna gunakan `npm run test:auth`. Lihat [API autentikasi lokal](../README.md#api-autentikasi-lokal).

## 6. Rilis dan pemeriksaan

Pertahankan Cloudflare Workers Builds untuk produksi dari `main`. Gunakan CI terpisah untuk menguji [migrasi](rencana-database.md) dan kendalikan urutan rilis sesuai [kriteria pilot](kesiapan-produksi.md). Jangan menjalankan deploy kedua dari GitHub Actions untuk revisi dan lingkungan yang sama.

1. Dari checkout bersih jalankan `npm ci`, buat tipe Wrangler, periksa TypeScript, jalankan regresi dan tes database terisolasi, lalu `npm run build` untuk demo dan `npm run build:staging` untuk staging. Daftarkan tes backend dan database terlebih dahulu sesuai [rencana pengujian](rencana-neon.md#pengembangan-pengujian-dan-rilis).
2. Validasi paket dengan `npm run test:staging`. Selesaikan [aktivasi staging](#aktivasi-staging-m072) sebelum deploy. Untuk rilis yang memerlukan skema, jalankan migrasi staging yang sudah ditinjau satu kali dengan akses eksklusif antarproses rilis. Deploy melalui proses yang memeriksa tujuan kembali sebelum menulis.
3. Uji URL login langsung, 404 JSON, koneksi Hyperdrive dan isolasi data antar akun. Simulasikan kegagalan database di staging dan pastikan respons 503 tanpa detail koneksi. Catat hasil sesuai [standar pengujian](testing/README.md).
4. Setelah staging lulus dan build produksi aplikasi terhubung ke API sudah menggantikan build demo dalam proses rilis yang disetujui, validasi kandidat produksi dengan `npx wrangler deploy --dry-run`. Terapkan migrasi kompatibel melalui job produksi yang dilindungi. Blokir promosi ke `main` sampai migrasi berhasil untuk kandidat yang sama. Workers Builds menjalankan `npm run build` dan `npx wrangler deploy` tanpa flag lingkungan. Verifikasi rute dan koneksi tanpa simulasi gangguan. Jika gagal, ikuti [prosedur pemulihan](rencana-neon.md#pemulihan-dan-perpindahan-penyedia).
