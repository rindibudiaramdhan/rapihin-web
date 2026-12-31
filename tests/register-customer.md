# Demo Playwright registrasi Customer dari nol di WSL2 atau Linux

## Jalankan dari terminal Ubuntu

Untuk lokasi proyek ini di WSL, gunakan:

```bash
cd /mnt/c/Users/Rindi/projects/setrika
bash scripts/register-customer.sh
```

Di Linux biasa, buka folder repositori dan jalankan perintah Bash yang sama. Jika Node dan npm Linux sudah aktif, perintah berikut menjalankan skrip yang sama:

```bash
npm run demo:register-customer
```

## Persiapan mesin baru

1. Gunakan WSL2 dengan WSLg atau desktop Linux dengan X11/XWayland. Jalankan di terminal grafis. Periksa `echo "$DISPLAY"`. Jika kosong, aktifkan dukungan GUI lebih dulu.
2. Siapkan Node.js Linux 22.12+ dan npm. Jika memakai NVM, jalankan `nvm install 24` sekali. Skrip Bash mencoba memilih Node 24 lewat NVM ketika Node bawaan terlalu lama. Pastikan `node -p process.platform` menghasilkan `linux` sebelum memakai perintah npm langsung.
3. Aktifkan integrasi Docker Desktop untuk distro WSL Anda atau jalankan Docker Engine lokal. Pastikan `docker version` menampilkan Client dan Server tanpa sudo.
4. Di Ubuntu baru, instal pustaka sistem Chromium sekali dari direktori proyek dengan Node Linux aktif. Perintah ini mungkin meminta kata sandi sudo. Lewati bila semua pustaka sudah tersedia.

```bash
version=$(node -p "require('./package-lock.json').packages['node_modules/playwright-core'].version")
npx --yes "playwright-core@$version" install-deps chromium
```

5. Jalankan skrip Bash di atas. Sediakan internet untuk pemasangan pertama. Skrip menjalankan npm ci di cache Linux, memasang Chromium Playwright dan Docker akan mengambil postgres:18-alpine jika belum tersedia. Tidak perlu menjalankan npm ci di folder Windows, docker compose, db:reset, seed admin, dev:auth atau menyiapkan .env, Neon, WhatsApp dan SMTP.

## Cara kerja

Skrip memakai `${XDG_CACHE_HOME:-$HOME/.cache}/rapihin-register` untuk dependensi Linux. Saat package.json atau package-lock.json berubah, instalasi diperbarui otomatis. Setiap eksekusi memakai salinan sumber sementara dari folder kerja saat ini, termasuk perubahan lokal. Screenshot disimpan kembali ke repositori di docs/testing/register-customer/bukti/. Dependensi Windows tidak disentuh.

1. [Runner](integration/register-customer-headed.mjs) membuat PostgreSQL 18 sementara di port acak 127.0.0.1. Nama database rapihin_test ada di dalam container baru dengan kredensial acak sendiri. Database dev dan test bersama pada 5432 dan 5433 tidak dipakai.
2. db/local/init.sql menyiapkan role PostgreSQL dan skema app kosong. Runner memastikan nol tabel aplikasi, menjalankan migrasi Drizzle proyek dan memeriksa role customer tersedia serta pengguna masih nol.
3. Runner membuka [provider Saga simulasi](integration/fixtures/saga-inbox.mjs) di port acak 127.0.0.1. Wrangler menjalankan [Notification Service](../services/notification/worker.mjs) dan Worker API Hono dengan binding NOTIFICATIONS. Vite memulai frontend Vue dan meneruskan /api ke Worker. Runner memeriksa /api/health melalui Vite.
4. Browser membuka login Customer, mengeklik Daftar dan mengisi formulir Laras Contoh. API membuat OTP dan mengirimkannya ke Notification Service. [Adapter khusus pengujian](integration/fixtures/notification-loopback.mjs) meneruskan POST WhatsApp ke provider lokal. Provider memeriksa otorisasi, tujuan dan isi pesan. Playwright membaca kode sekali dari pesan di memori, mencoba kode salah lalu memasukkan kode yang diterima. Tidak ada pesan WhatsApp sungguhan atau kunci Saga produksi. Respons registrasi hanya boleh berisi challengeId, delivery dan expiresIn.
5. Setelah Buka Akun Saya, runner memuat ulang dashboard, memeriksa sesi, akun dan alamat di PostgreSQL. Tunggu ringkasan PASSED dan kode keluar 0. Screenshot dengan kolom OTP dan kata sandi ditutupi tersimpan di folder yang dicetak saat mulai.
6. Setelah selesai atau terjadi kegagalan biasa, runner menutup browser, Vite, API, Notification Service dan provider simulasi, lalu membuang container beserta datanya. Jalankan kembali `bash scripts/register-customer.sh` untuk mengulang dengan nomor yang sama, database baru dan kotak masuk kosong.

## Membaca laporan setiap eksekusi

Buka berkas `latest.html` di folder register-customer dalam dokumentasi pengujian lokal. Dari akar proyek di WSL, buka folder tersebut di File Explorer dengan perintah berikut.

```bash
explorer.exe docs\\testing\\register-customer
```

Terminal juga mencetak lokasi HTML untuk run tersebut. Setiap run mempunyai folder unik `bukti/run-YYYYMMDD-HHMMSS-xxxxxx/` dengan waktu mulai WIB. Riwayat ditambahkan ke indeks lokal pengujian. Cleanup mempertahankan laporan dan gambar.

- `index.html` menampilkan status skrip, siklus layanan, kasus Playwright dan screenshot. Buka dengan browser tanpa menjalankan server.
- `report.md` berisi tabel dan gambar yang sama untuk pratinjau Markdown.
- `results.json` menyimpan ID, status, waktu dan hasil untuk pengolahan otomatis. `events.tsv` mencatat tahap yang sudah selesai saat proses berjalan.

PASSED berarti pemeriksaan berhasil. FAILED berarti proses atau pemeriksaan gagal. SKIPPED berarti langkah tidak dijalankan. Durasi skrip mencakup kasus Playwright dan cleanup internal sehingga tidak perlu dijumlahkan dengan durasi langkahnya. Laporan akhir dibuat ketika Bash keluar secara normal atau karena galat. Jika proses dimatikan paksa, laporan bisa belum terbentuk. Periksa folder yang tercetak saat mulai.

## Jika terhambat

- Jika registrasi gagal dengan 503, pastikan folder services/notification dan tests/integration/fixtures lengkap. Tunggu proses sebelumnya selesai dan jalankan satu demo pada satu waktu. Baris `Notification Service → Saga lokal, 1 pesan WhatsApp diterima` menandakan pesan sudah diterima. Runner tidak menghitung kode cadangan jika pengiriman gagal.
- Jika Docker gagal memasang file, pastikan Docker Desktop dapat membaca direktori proyek. Jika browser tidak ditemukan, instal Chromium seperti di atas atau setel CHROMIUM_PATH ke lokasi executable browser yang kompatibel.
- Jika proses dimatikan paksa, periksa docker ps dan cocokkan ID dengan baris Docker dari runner. Hentikan hanya container demo tersebut dengan docker stop ID_CONTAINER_DEMO. Container memakai --rm. Jangan menghapus volume proyek.
