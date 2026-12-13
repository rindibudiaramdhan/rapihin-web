# Mengulang pengujian Mitra

Gunakan Node.js sesuai `package.json` dan dua terminal dari akar proyek. Di Windows gunakan `npm.cmd` dan `npx.cmd` bila eksekusi skrip PowerShell dibatasi.

1. Di terminal pertama jalankan `npm ci`, lalu `npx playwright-core install chromium` untuk menyediakan browser lengkap. Bila Chrome atau Chromium sudah tersedia, gunakan variabel lingkungan `CHROMIUM_PATH` yang menunjuk ke berkas executable. Headless Shell tidak mendukung kamera virtual di lingkungan uji ini.
2. Jalankan `npm run dev`. Skrip memakai `http://localhost:5173`. Untuk port lain atur `QA_URL` di terminal kedua. Gunakan hanya server demo lokal.
3. Di terminal kedua jalankan `npm run test:mitra`. Untuk kasus tertentu gunakan filter, misalnya `npm run test:mitra -- TC-06` atau `npm run test:mitra -- UI-C`.
4. Jalankan `npm run build` terpisah untuk TC-22. Simpan log dan kode keluar. Periksa semua screenshot, termasuk isi dokumen, keterbacaan dan perbedaan dengan desain. Hasil otomatis masih memerlukan tinjauan visual.
5. Jalankan TC-20 dan TC-21 pada ponsel fisik sesuai [rencana](../../docs/testing/register-mitra/tahap-9.md). SIM-20 dan SIM-21 hanya simulasi browser.

## Bukti

Untuk [tahap 7](../../docs/testing/dashboard-mitra/tahap-7.md), gunakan `npm run test:mitra -- "^E2E-"` untuk menguji dua perjalanan utuh. Setiap perjalanan dimulai dari pendaftaran baru, lalu memakai tab HR dan Customer di profil browser yang sama. Akun Mitra tetap berada di tab awal. Pesanan dibuat melalui formulir pelanggan dan diperiksa sampai riwayat pencairan setelah muat ulang. Gunakan `npm run test:mitra` tanpa filter untuk seluruh kasus browser. Jalankan `node --test tests/income.test.mjs tests/payouts.test.mjs tests/transfer.test.mjs` secara terpisah untuk uji logika.

Gunakan `npm run test:mitra -- CAM-` untuk uji [kamera selfie](../../docs/testing/register-mitra/kamera.md). Skrip menggunakan kamera sintetis Chromium tanpa audio. CAM-04 menyimulasikan perangkat yang tidak ditemukan dan CAM-06 menunda respons izin. CAM-07 merangkum regresi dan build yang dijalankan terpisah. Pola hijau di pratinjau adalah keluaran kamera uji.

Hasil bawaan masuk ke `test-results/mitra-<waktu>`. Untuk laporan resmi, atur `QA_DIR` ke direktori **baru** dalam folder bukti, dengan contoh PowerShell berikut.

```powershell
$env:QA_DIR = "docs/testing/register-mitra/bukti/tahap-9/ulang-$(Get-Date -Format yyyyMMdd-HHmmss)"
npm.cmd run test:mitra
```

Setiap skenario berjalan di konteks Chromium baru. Format JSON mencatat waktu UTC, versi, ukuran, pengamatan, nama gambar dan status. Kolom revisi merekam HEAD saat eksekusi. Dokumentasikan juga perubahan lokal di laporan. Periksa hasil dan gunakan [standar proyek](../../docs/testing/README.md) sebelum menyatakan lulus.

TC-18 menyimulasikan penolakan penulisan lewat `Storage.setItem` di halaman uji, tanpa mengubah pengaturan browser pengguna. TC-19 menguji keyboard untuk navigasi, pemilihan dan dialog. Skrip mengisi data dan berkas contoh secara otomatis. Pembaca layar, pemilih berkas sistem dan perangkat fisik perlu pemeriksaan tersendiri.
