# Menjalankan pengujian

Jalankan dari akar proyek dengan Node.js 22.12+ dan `npm ci`. Di Windows gunakan `npm.cmd` dan `npx.cmd` bila eksekusi skrip PowerShell dibatasi.

| Perintah | Cakupan regresi |
| --- | --- |
| `npm run test:unit` | Semua `tests/*.test.mjs` dengan Node, tanpa browser |
| `npm run test:mitra` | Registrasi, kamera, dashboard, pendapatan dan transfer Mitra |
| `npm run test:customer` | Akses tahap 3–4, kebijakan, registrasi tahap 5, dashboard tahap 2 dan demo profil |
| `npm run test:integration` | Verifikasi HR (TC-09–18), sinkronisasi dashboard (DM-02), alur pesanan (AL) dan perjalanan lintas peran (E2E) |
| `npm run test:all` | Keempat kelompok di atas secara berurutan. Kelompok berikutnya tetap berjalan jika ada kegagalan dan kode akhir menjadi 1 |

[Pelaksana tes](../run.mjs) memilih skenario regresi yang dapat diulang. Skrip khusus pembuatan laporan per tahap dan pengujian perangkat fisik tetap dijalankan terpisah. Bukti browser tersimpan di `test-results/<kelompok>-<waktu>` atau direktori baru yang ditentukan lewat `QA_DIR`. Untuk `test:all`, tiap kelompok memiliki subdirektori sendiri.

## Persiapan browser dan pengujian Mitra

1. Jalankan `npx playwright-core install chromium` untuk menyediakan browser lengkap. Jika Chromium Playwright belum terpasang, skrip mencoba Edge di lokasi standar Windows. Variabel `CHROMIUM_PATH` dapat menunjuk langsung ke berkas browser pilihan. Headless Shell tidak mendukung kamera virtual di lingkungan uji ini.
2. Vite berjalan otomatis. Untuk memakai server demo lokal yang sudah aktif pada Mitra atau integrasi, atur `QA_URL` ke alamat server tersebut.
3. Jalankan `npm run test:mitra`. Untuk kasus tertentu gunakan filter, misalnya `npm run test:mitra -- TC-06` atau `npm run test:integration -- AL-01`.
4. Jalankan `npm run build` terpisah untuk TC-22. Simpan log dan kode keluar. Periksa semua screenshot, termasuk isi dokumen, keterbacaan dan perbedaan dengan desain. Hasil otomatis masih memerlukan tinjauan visual.
5. Jalankan TC-20 dan TC-21 pada ponsel fisik sesuai [rencana](../../docs/testing/register-mitra/tahap-9.md). SIM-20 dan SIM-21 hanya simulasi browser.

## Bukti

Untuk [tahap 7](../../docs/testing/dashboard-mitra/tahap-7.md), gunakan `npm run test:integration -- E2E-` untuk menguji dua perjalanan utuh. Setiap perjalanan dimulai dari pendaftaran baru, lalu memakai tab HR dan Customer di profil browser yang sama. Akun Mitra tetap berada di tab awal. Pesanan dibuat melalui formulir pelanggan dan diperiksa sampai riwayat pencairan setelah muat ulang.

Gunakan `npm run test:mitra -- CAM-` untuk uji [kamera selfie](../../docs/testing/register-mitra/kamera.md). Skrip menggunakan kamera sintetis Chromium tanpa audio. CAM-04 menyimulasikan perangkat yang tidak ditemukan dan CAM-06 menunda respons izin. CAM-07 merangkum regresi dan build yang dijalankan terpisah. Pola hijau di pratinjau adalah keluaran kamera uji.

Hasil bawaan masuk ke `test-results/mitra-<waktu>`. Untuk laporan resmi, atur `QA_DIR` ke direktori **baru** dalam folder bukti, dengan contoh PowerShell berikut.

```powershell
$env:QA_DIR = "docs/testing/register-mitra/bukti/tahap-9/ulang-$(Get-Date -Format yyyyMMdd-HHmmss)"
npm.cmd run test:mitra
```

Setiap skenario berjalan di konteks Chromium baru. Format JSON mencatat waktu UTC, versi, ukuran, pengamatan, nama gambar dan status. Kolom revisi merekam HEAD saat eksekusi. Dokumentasikan juga perubahan lokal di laporan. Periksa hasil dan gunakan [standar proyek](../../docs/testing/README.md) sebelum menyatakan lulus.

TC-18 menyimulasikan penolakan penulisan lewat `Storage.setItem` di halaman uji, tanpa mengubah pengaturan browser pengguna. TC-19 menguji keyboard untuk navigasi, pemilihan dan dialog. Skrip mengisi data dan berkas contoh secara otomatis. Pembaca layar, pemilih berkas sistem dan perangkat fisik perlu pemeriksaan tersendiri.
