# Strategi deployment rapih.in

Panduan operator untuk frontend Vue, API Gateway Hono dan microservice notifikasi. Jalankan perintah PowerShell dari root repositori. Semua perintah di dokumen ini berhenti pada pengembangan lokal atau validasi. Langkah yang mengubah cloud dijelaskan terpisah karena pemeriksaan target belum terhubung ke perintah deploy otomatis.

**Keputusan arsitektur.** Pertahankan satu alamat publik per lingkungan. Worker web menyajikan frontend sekaligus menjadi pintu masuk API. Mulai dengan merilis frontend dan gateway bersama. Rilis notifikasi secara independen melalui service binding privat. Pertahankan modul bisnis lain dalam API sampai kebutuhan rilis atau beban kerjanya menuntut pemisahan.

## 1. Peta lingkungan

| Komponen | Lokal | Staging | Production |
|---|---|---|---|
| Frontend | Vue mode auth, 127.0.0.1 port 5173 | Vue khusus staging, dist-staging | Target build Vue terhubung API, belum tersedia untuk rilis penuh |
| Gateway | rapihin-web-local, port 8787 | rapihin-web-staging | rapihin-web, target integrasi |
| Notifikasi | rapihin-notification-local, port dinamis | rapihin-notification-staging | Usulan rapihin-notification-production |
| Database | rapihin_dev port 5432 dan rapihin_test port 5433 | Neon staging melalui Hyperdrive khusus | Neon produksi melalui Hyperdrive terpisah |
| Identitas | OTP email atau WhatsApp dan sandi Admin | Access, OTP email Customer, sandi Admin | Kebijakan pengguna dan staf produksi harus divalidasi sebelum pilot |
| Status repositori | Dapat dijalankan | Konfigurasi tersedia, aktivasi cloud perlu verifikasi | Belum siap menerima transaksi nyata |

Nama target berasal dari repositori. Periksa keadaan cloud sebelum rilis. Jangan menyimpulkan versi aktif dari tabel ini.

~~~mermaid
flowchart LR
    B[Browser] --> W[Worker web]
    W --> F[Aset Vue]
    W --> G[Router Hono]
    G --> H[Hyperdrive]
    H --> D[(Neon)]
    G -->|NOTIFICATIONS| N[Worker notifikasi privat]
    N --> E[SMTP Gmail]
    N --> S[Saga WhatsApp bila aktif]
~~~

Diagram menunjukkan target cloud. Di lokal, Vite meneruskan permintaan API dan Hono mengakses PostgreSQL langsung. Staging saat ini hanya memakai email untuk OTP Customer. Cloudflare Access tetap melindungi staging.

### Batas gateway

- [Router lokal](../server/index.ts) dan [router staging](../server/staging.ts) adalah titik awal gateway. Hono masih menjalankan logika bisnis. Identitas, peran, pembatasan OTP, sesi dan akses database tetap di API.
- Pertahankan rute publik yang dipakai frontend. Di staging, teruskan /api, /api/*, /customer/api dan /customer/api/* ke Worker sebelum aset. Rute API yang tidak dikenal harus menghasilkan 404 JSON. Uji refresh halaman Vue secara terpisah.
- [Klien notifikasi](../server/auth/notifications.ts) memanggil POST /v1/otp melalui NOTIFICATIONS. Kirim code dan tepat satu dari email atau phone. Respons 202 berarti diterima penyedia. Jika terjadi timeout atau 503, tutup challenge tanpa retry otomatis. Browser tidak memegang token internal.
- Untuk layanan berikutnya, pilih satu modul, misalnya chat. Tetapkan pemilik data, kontrak versi pertama dan pemeriksaan izin. Tambahkan binding, uji kontrak dan aktifkan pada satu rute staging. Hindari dua layanan menulis tabel yang sama. Hapus jalur lama setelah jendela rollback berakhir.

## 2. Lokal dari checkout baru

Gunakan Node 22.17, npm, Docker Desktop dengan kontainer Linux dan Edge atau Chromium. Pastikan port 5173, 8787, 5432 dan 5433 tersedia. Gunakan terminal kedua untuk memeriksa status aplikasi. Hindari menjalankan dua pasangan Worker bernama sama sekaligus.

~~~powershell
npm.cmd ci
npm.cmd run db:up
npm.cmd run db:check
npm.cmd run test:identity
npm.cmd run db:migrate
~~~

Hentikan urutan jika satu perintah gagal. Migrasi terakhir menulis ke database development. Hindari reset saat memperbarui instalasi yang sudah terisi.

1. Pilih kanal. [Launcher email](../scripts/notification-mail.mjs) membaca file .env milik proyek tetangga kresekin-api atau lokasi dalam RAPIHIN_MAIL_ENV. SMTP Gmail menggunakan port 587 dengan STARTTLS. Untuk WhatsApp ikuti [konfigurasi Saga](../README.md#otp-whatsapp-melalui-saga-gateway).
2. Jalankan pemeriksaan berikut. Dua perintah pertama memakai data uji. Perintah ketiga mengautentikasi Gmail sungguhan tanpa mengirim pesan dan dapat dilewati bila hanya menguji simulasi.

~~~powershell
npm.cmd run typecheck
npm.cmd run test:notification
node tests/integration/smtp-check.mjs
~~~

3. Jalankan aplikasi. [Launcher](../scripts/dev-api.mjs) menyalakan Worker notifikasi saat setidaknya satu penyedia dikonfigurasi. Tanpa penyedia, OTP pengembangan gagal dengan 503. Mulai ulang setelah mengganti konfigurasi.

~~~powershell
npm.cmd run dev:auth
~~~

4. Dari terminal lain, pastikan kedua endpoint menghasilkan HTTP 200 dan status ok serta ready.

~~~powershell
Invoke-RestMethod http://127.0.0.1:8787/api/health
Invoke-RestMethod http://127.0.0.1:8787/api/ready
~~~

5. Buka [login lokal](http://127.0.0.1:5173/customer/login). Gunakan kontak penguji yang memberi izin karena mode ini mengirim pesan nyata. Daftar, verifikasi, muat ulang, keluar lalu masuk lagi. Uji kode salah atau replay lewat tes otomatis. Ctrl+C menghentikan aplikasi. Jalankan npm.cmd run db:stop bila database tidak dipakai proses lain.

## 3. Kandidat rilis dan latihan staging

Catat SHA dengan git rev-parse HEAD dan periksa git status --short. Gunakan checkout bersih untuk kandidat rilis. [GitHub Actions](../.github/workflows/local-staging.yml) menjalankan pemeriksaan lokal dan staging. Tambahkan tes notifikasi serta dry-run Worker notifikasi sebagai syarat promosi. Saat ini jalankan keduanya manual.

~~~powershell
npm.cmd run test:api
npm.cmd run test:auth
npm.cmd run test:auth-ui
npm.cmd run test:notification
npm.cmd run build
npm.cmd run build:staging
npm.cmd run test:staging
npm.cmd run test:staging-customer
npm.cmd run test:staging-recovery
npx.cmd wrangler deploy --dry-run --config services/notification/wrangler.jsonc --env staging
~~~

Jalankan setelah bootstrap lokal dan hentikan aplikasi interaktif terlebih dahulu. test:staging mencakup dry-run Worker web. Untuk latihan manual, jalankan npm.cmd run demo:staging-local. Browser memakai Access sintetis, PostgreSQL sementara dan OTP otomatis. Tutup tab untuk mengakhiri demo. Hasil ini tidak memverifikasi Access, Hyperdrive atau pengiriman email cloud.

## 4. Tata cara rilis staging cloud

**Prasyarat sebelum menulis ke cloud.** Periksa akun dan hak operator, [target yang disetujui](../server/staging-target.json), [konfigurasi gateway](../server/wrangler.staging.jsonc), [Worker privat](../services/notification/wrangler.jsonc) dan [aktivasi staging](instalasi-cloudflare-neon.md#aktivasi-staging-m072). Ambil metadata aktual dari Cloudflare dan Neon. Cocokkan proyek, branch, host, database, role, ID Hyperdrive dengan cache nonaktif, hostname Worker, preview nonaktif serta kebijakan Access. Verifikasi akses anonim ditolak atau dialihkan sebelum memasang koneksi aplikasi.

Proses rilis harus memanggil [checkCloudTarget](../scripts/staging-target.mjs) dengan metadata teramati untuk operasi migrate atau deploy sebelum menulis. Jangan mengisi data observasi dengan menyalin target. Perintah Wrangler langsung melewati pemeriksaan ini. **Jika validasi belum terhubung ke proses rilis, berhenti pada dry-run.** Validasi tambahan untuk Worker notifikasi harus mengecek akun, nama staging, tidak ada rute publik, workers_dev dan preview_urls nonaktif.

### Rahasia dan binding

| Nilai | Tempat pemasangan | Aturan |
|---|---|---|
| MAIL_USERNAME, MAIL_PASSWORD, MAIL_FROM_ADDRESS | Worker notifikasi | Untuk staging gunakan hanya tiga nilai dari sumber email yang diizinkan. Jangan unggah seluruh .env |
| NOTIFICATION_TOKEN | Worker web dan notifikasi | Satu nilai acak yang sama untuk pasangan tersebut, minimal 32 karakter, unik per lingkungan |
| NOTIFICATIONS | Worker web | Service binding ke Worker notifikasi pada lingkungan yang sama |
| HYPERDRIVE | Worker web | Koneksi runtime aplikasi dengan hak minimum |
| SAGA_API_KEY | Worker notifikasi | Hanya bila WhatsApp diaktifkan untuk lingkungan itu |
| Kredensial migrator dan token rilis | Job rilis yang memerlukan | Pisahkan dari runtime, frontend dan log |

Di Cloudflare pilih **Workers & Pages**, pastikan nama Worker dan lingkungan, kemudian gunakan **Settings → Variables and Secrets** untuk nilai rahasia. Pilih tipe Secret sesuai [panduan Cloudflare](https://developers.cloudflare.com/workers/configuration/secrets/). Kelola binding melalui konfigurasi versi yang ditinjau. Untuk pembuatan pertama, terbitkan Worker privat tanpa trafik pengguna, pasang secret lalu verifikasi sebelum mengaktifkan gateway. Jangan meneruskan secret melalui VITE_*, argumen CLI atau file aset.

### Urutan operator

1. Kunci satu rilis per lingkungan. Catat versi web, aset, notifikasi dan versi skema terakhir yang sehat. Simpan referensi versi secret tanpa nilainya. Untuk instalasi pertama, siapkan cara menutup akses jika rilis gagal.
2. Jika skema berubah, periksa titik pemulihan Neon. Terapkan [migrasi staging](../scripts/staging-migration.mjs) yang ditinjau satu kali dengan role migrator. Gunakan perubahan aditif yang tetap diterima versi lama. Worker notifikasi tidak memerlukan database.
3. Terbitkan Worker notifikasi dari konfigurasi services/notification/wrangler.jsonc dengan lingkungan staging. Pertahankan kompatibilitas POST /v1/otp. Pastikan Worker hanya dapat dipanggil melalui binding berizin.
4. Bangun dist-staging dari SHA yang sama. Validasi target kembali. Terbitkan gateway dan aset bersama dengan server/wrangler.staging.jsonc. Periksa binding NOTIFICATIONS, HYPERDRIVE dan secret sebelum membuka akses penguji.
5. Buka [status staging](https://rapihin-web-staging.budiaramdhanrindi.workers.dev/status) sebagai operator. Pastikan API terhubung dan database siap. Buka profil Customer. Masukkan PIN Access di Cloudflare, kemudian minta dan masukkan OTP aplikasi dari email di rapih.in. Gunakan nama fiktif, simpan, muat ulang, keluar dan masuk kembali.
6. Verifikasi permintaan sesi pertama 202 tanpa cookie aplikasi, verifikasi valid 200, replay 401, logout 204 dan akses profil sesudah logout 401. Cocokkan sesi dan audit staging secara baca-saja. Uji Admin melalui Access Admin dan sandi terpisah. Jangan mempromosikan kandidat yang belum lolos [kriteria pilot](kesiapan-produksi.md).

## 5. Production

**Tahap perencanaan.** Build default masih memuat alur demo. Build staging hanya melayani cakupan uji. Jangan menerbitkan salah satunya sebagai aplikasi transaksi produksi. Konfigurasi Worker produksi beserta validasi targetnya perlu dibuat dan ditinjau terlebih dahulu.

### Persiapan sekali sebelum pilot

- Buat entry point produksi yang melayani API bisnis dan frontend terhubung tanpa akun demo, endpoint uji atau OTP simulasi. Uji akses langsung ke rute SPA, cookie Secure dan HttpOnly, otorisasi per peran serta isolasi asal permintaan.
- Buat konfigurasi produksi eksplisit untuk Worker web dan notifikasi. Tetapkan domain, DNS, TLS, proteksi staf, batas permintaan dan target Neon produksi sendiri. Kunci allowlist produksi terpisah dan tolak ID staging. Gunakan kredensial produksi khusus. Izin pemakaian kredensial kresekin-api hanya untuk lokal dan staging.
- Siapkan alarm, pencatatan versi, pemilik insiden, cadangan dan latihan pemulihan. Tetapkan ambang galat serta latensi berdasarkan hasil staging dan beban pilot. Selesaikan verifikasi integrasi pembayaran dan rekonsiliasi sebelum menerima transaksi.

### Setiap rilis setelah prasyarat terpenuhi

1. Promosikan revisi yang telah lulus staging melalui PR terlindungi. Bangun ulang aset dengan konfigurasi production. Catat SHA, checksum aset dan versi kontrak. Pastikan tidak ada URL staging, kredensial atau kode demo di paket.
2. Validasi akun, database, binding dan dry-run kedua Worker menggunakan konfigurasi produksi yang disetujui. Dapatkan persetujuan operator produksi untuk perubahan tersebut.
3. Terapkan migrasi kompatibel lewat job produksi terlindungi. Rilis notifikasi privat lebih dahulu bila berubah. Uji kompatibilitas dengan gateway aktif. Blokir promosi jika salah satu gagal.
4. Promosikan ke main hanya setelah kandidat yang sama lolos. Pertahankan Workers Builds sebagai satu-satunya penerbit web produksi sesuai [rencana proyek](instalasi-cloudflare-neon.md). Jangan menambahkan deploy web kedua dari GitHub Actions. Pastikan konfigurasi build menunjuk target production yang disetujui.
5. Batasi pembukaan awal ke akun pilot. Periksa health, readiness terproteksi, halaman utama, login penguji berizin dan logout. Pantau 5xx, latensi, kegagalan OTP per kanal, 429 dan koneksi database. Perluas akses setelah hasil stabil. Hindari pengujian gangguan, reset, seed dan transaksi sintetis pada database produksi.
6. Hapus kolom atau kontrak lama melalui rilis terpisah setelah semua konsumen berpindah dan jendela rollback ditutup.

## 6. Gangguan dan rollback

| Gejala | Pemeriksaan pertama | Keputusan |
|---|---|---|
| Halaman 404 atau API mengembalikan HTML | Versi aset, entry HTML dan run_worker_first | Pulihkan versi web beserta aset yang cocok |
| Health 200 tetapi readiness 503 | Hak operator, Hyperdrive, target Neon, koneksi dan migrasi | Tahan trafik baru, perbaiki binding atau koneksi |
| OTP 503 | Binding, kecocokan token, status SMTP atau Saga | Hentikan promosi. Periksa penerimaan penyedia sebelum meminta kode baru |
| 401 sesudah Access | Audience, issuer, identitas, masa berlaku OTP dan cookie | Periksa konfigurasi tanpa menonaktifkan Access |
| Akses lintas peran atau lingkungan | Versi, kebijakan dan target data | Tutup akses terdampak segera, eskalasi insiden |

1. Bekukan rilis dan catat waktu, versi, rute, status HTTP serta ID korelasi bila tersedia. Jangan menyimpan OTP, alamat tujuan, header otorisasi, cookie atau isi pesan.
2. Di Cloudflare buka Worker yang tepat dan riwayat **Deployments** sesuai [panduan rollback Cloudflare](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/). Jika hanya notifikasi berubah dan kontraknya kompatibel, pulihkan versi sehatnya. Jika kedua Worker berubah, pulihkan web dan aset terlebih dahulu lalu notifikasi bila diperlukan. Periksa kembali binding, secret dan kebijakan Access secara terpisah. Untuk rilis pertama tanpa versi sehat, tutup akses sampai perbaikan siap.
3. Pertahankan skema aditif. Rollback aplikasi tidak membatalkan migrasi, email, pembayaran atau perubahan data. Untuk masalah data ikuti [pemulihan Neon](rencana-neon.md#pemulihan-dan-perpindahan-penyedia) dan rekonsiliasi sebelum membuka trafik.
4. Ulangi pemeriksaan lingkungan, catat hasil dan perbaiki revisi sumber supaya build berikutnya tidak mengembalikan masalah.

## 7. Catatan rilis untuk disalin

~~~text
Lingkungan / waktu WIB / operator / persetujuan
SHA kandidat / checksum FE / versi gateway / versi notifikasi
Versi sebelumnya dan tujuan rollback
Target terverifikasi / versi skema / referensi pemulihan
Hasil CI, dry-run, verifikasi akses anonim dan tes setelah rilis
Metrik sebelum dan sesudah / insiden / keputusan lanjut atau pulihkan
~~~
