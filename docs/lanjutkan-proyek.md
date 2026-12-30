# Catatan serah terima rapih.in

30 Desember 2026 WIB · Revisi kode `61c4dfa` · **M07.4 masih terbuka**

Mulai dari registrasi Customer lokal, lalu verifikasi staging setelah login operator. M06 lulus lokal. M07.1–M07.3 selesai sesuai [cakupan dan batas pengujian](kesiapan-produksi.md). M07.5 belum dimulai. Aplikasi belum siap menerima transaksi nyata.

## 1. Lanjutkan dari kendala login lokal

Pada percobaan terakhir, OTP benar dan sudah terpakai. API menolak login karena nomor yang diuji belum terdaftar di PostgreSQL development. [Layanan autentikasi](../server/auth/service.ts) memerlukan akun aktif, kontak terverifikasi dan peran yang sesuai. Registrasi dan login ulang pengguna ini belum dikonfirmasi.

Di mesin kerja yang sama, aktifkan Docker Desktop. Buka PowerShell di akar repositori. Jalankan blok ini jika Node dan npm belum ada di PATH. Perubahan hanya berlaku pada terminal tersebut.

```powershell
$env:Path="$PWD\test-results\node-v22.17.0-win-x64;$env:Path"
```

Database development pada mesin ini sudah dimigrasikan sampai 0014. Untuk instalasi baru, ikuti [panduan instalasi](instalasi-cloudflare-neon.md). Setelah [mengatur Saga](../services/notification/README.md), jalankan perintah berikut dan biarkan server aktif.

```powershell
npm.cmd run db:up
npm.cmd run dev:auth
```

1. Buka [Daftar Customer](http://127.0.0.1:5173/customer/register). Gunakan nama fiktif dan nomor WhatsApp penguji dengan izin. Minta OTP baru.
2. Masukkan enam digit dari WhatsApp dalam lima menit. Batasnya tiga permintaan per kontak dalam sepuluh menit, termasuk registrasi dan login.
3. Setelah masuk, tekan F5 untuk memeriksa sesi. Keluar lalu buka [Login Customer](http://127.0.0.1:5173/customer/login). Gunakan kontak yang sama dan OTP baru. Pastikan akun yang sama terbuka.
4. Jika gagal, periksa status challenge dan hasil audit secara baca-saja di `rapihin_dev`. Jangan simpan kontak, OTP, ID challenge atau token dalam laporan. Usulan UX yang belum diterapkan adalah memperjelas pilihan daftar dan permintaan kode baru tanpa mengungkap apakah akun terdaftar.

## 2. Verifikasi M07.4 di staging

Untuk latihan terpisah, `npm.cmd run demo:staging-local` membuka [demo lokal](instalasi-cloudflare-neon.md#demo-pelanggan-lokal) dengan identitas simulasi dan database sementara. Data hilang ketika tab ditutup dan proses selesai. Tes otomatis lokal lulus. Mode interaktif belum dikonfirmasi pengguna.

Pada staging versi `04ad52b7`, operator melihat 404 di `/status`. Pemeriksaan Neon menemukan nol pengguna, profil, sesi dan audit. Versi `f96f755e` menambahkan HTML langsung untuk kedua halaman. Enam jalur anonim dialihkan ke Access. Hasil setelah autentikasi masih belum diketahui.

- [ ] Periksa versi aktif Worker `rapihin-web-staging`, kebijakan Access dan tujuan Hyperdrive `rapihin-staging-db`. Cocokkan dengan [target staging](../server/staging-target.json). Catat jumlah awal pengguna, profil, sesi dan audit secara baca-saja di Neon `proud-shape-36088417` / `br-aged-poetry-bs8xxfib` / `neondb`.
- [ ] Buka [status staging](https://rapihin-web-staging.budiaramdhanrindi.workers.dev/status) sebagai operator. Pastikan API Terhubung dan Database Siap. Jika 404 muncul lagi, catat jalur tanpa parameter, status HTTP dan versi Worker sebelum mengubah konfigurasi.
- [ ] Ikuti [login pelanggan staging](instalasi-cloudflare-neon.md#login-pelanggan-staging-m074) melalui **Buka profil pelanggan uji**. Masukkan PIN Access hanya di Cloudflare. Setelah [rilis OTP email](strategi-deployment.md), masukkan kode aplikasi yang terpisah di rapih.in. Simpan nama fiktif, muat ulang, keluar, masuk lagi dan pastikan nama bertahan. Keluar kembali.
- [ ] Cocokkan hasil browser dengan profil, sesi yang dicabut dan audit login, perubahan profil serta logout. Pastikan akses lintas akun dan peran ditolak. Pengujian identitas kedua sejauh ini memakai simulasi. Dokumentasikan keterbatasan ini sampai tersedia akun kedua.

Tutup M07.4 hanya setelah bukti browser dan database cocok. Berikutnya M07.5 dimulai dengan aktivasi mitra dan HR, lalu pesanan dan pembayaran sandbox.

## Batas pekerjaan

Produksi terakhir terpantau di Worker `rapihin-web` versi `a182f0c1`. Jangan gunakan proyek Neon produksi `dry-lake-10512710` untuk pengujian. Jangan mengandalkan target bawaan CLI. Minta konfirmasi sebelum setiap langkah setup Neon baru. Pertahankan kredensial dan laporan pengujian lokal di luar Git.

## Pesan untuk membuka sesi berikutnya

> Baca docs/lanjutkan-proyek.md dan docs/kesiapan-produksi.md. Cek revisi serta status terbaru. Lanjutkan M07.4 dari registrasi dan login ulang Customer lokal, kemudian verifikasi staging bersama operator dan cocokkan dengan Neon secara baca-saja. Jangan mengubah produksi atau memulai M07.5 sebelum hasilnya cocok.
