# Demo Playwright registrasi Customer dari nol

## Persiapan sekali di Windows

1. Siapkan salinan repositori lengkap termasuk db/local dan db/migrations. Buka PowerShell di folder yang berisi package.json.
2. Instal Node.js 22.12+ dengan npm dan Docker Desktop dengan Linux containers. Buka kembali PowerShell setelah instalasi. Nyalakan Docker Desktop dan tunggu sampai engine siap. Jalankan dari sesi desktop interaktif agar jendela browser terlihat.
3. Periksa versi dan instal dependensi sesuai lockfile. Gunakan koneksi internet pada persiapan pertama. Pada salinan proyek lama, npm ci akan mengganti node_modules.

```powershell
node --version
npm.cmd --version
docker version
docker pull postgres:18-alpine
npm.cmd ci
```

Pastikan docker version menampilkan Client dan Server. Runner memakai Chromium Playwright jika terpasang, lalu mencoba Edge di lokasi standar Windows. Jika Edge tidak tersedia, instal Chromium dengan perintah berikut.

```powershell
node node_modules/playwright-core/cli.js install chromium
```

## Jalankan setiap kali ingin melihat demo

```powershell
npm.cmd run demo:register-customer
```

Di Linux atau macOS gunakan npm tanpa ekstensi .cmd dan instal Chromium. Tidak perlu menjalankan docker compose, db:reset, seed admin, dev:auth, atau menyiapkan file .env, Neon, WhatsApp dan SMTP.

1. [Runner](integration/register-customer-headed.mjs) membuat PostgreSQL 18 sementara di port acak 127.0.0.1. Nama database rapihin_test ada di dalam container baru dengan kredensial acak sendiri. Database dev dan test bersama pada 5432 dan 5433 tidak dipakai.
2. db/local/init.sql menyiapkan role PostgreSQL dan skema app kosong. Runner memastikan nol tabel aplikasi, menjalankan migrasi Drizzle proyek dan memeriksa role customer tersedia serta pengguna masih nol.
3. Wrangler memulai Worker API Hono lokal dalam mode test. Vite memulai frontend Vue dan meneruskan /api ke Worker. Runner memeriksa /api/health melalui Vite. URL lokal tercetak di terminal dan hanya aktif selama demo.
4. Jendela browser membuka login Customer. Amati klik Daftar, pengetikan data Laras Contoh, persetujuan, penolakan OTP salah dan koreksi otomatis. Kode dihitung lokal dengan kunci sementara. API dan database benar-benar memproses registrasi.
5. Setelah Buka Akun Saya, runner memuat ulang dashboard, memeriksa sesi, akun dan alamat di PostgreSQL. Tunggu tulisan LULUS dan kode keluar 0. Screenshot dengan kolom OTP dan kata sandi ditutupi tersimpan di folder yang dicetak saat mulai.
6. Setelah selesai atau terjadi kegagalan biasa, browser dan kedua server ditutup, container sementara beserta data dibuang. Jalankan perintah yang sama untuk mengulang dari nol dengan nomor yang sama.

## Jika terhambat

- Jika Docker gagal memasang file, pastikan Docker Desktop dapat membaca direktori proyek. Jika browser tidak ditemukan, instal Chromium seperti di atas atau setel CHROMIUM_PATH ke lokasi executable browser yang kompatibel.
- Jika proses dimatikan paksa, periksa docker ps dan cocokkan ID dengan baris Docker dari runner. Hentikan hanya container demo tersebut dengan docker stop ID_CONTAINER_DEMO. Container memakai --rm. Jangan menghapus volume proyek.
