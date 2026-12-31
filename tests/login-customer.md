# Login Customer lewat OTP WhatsApp

Dari akar proyek di terminal Ubuntu WSL2 atau desktop Linux, jalankan satu demo pada satu waktu.

```bash
bash scripts/login-customer.sh
```

Jika Node dan npm Linux sudah aktif, gunakan juga `npm run demo:login-customer`.

## Mesin baru

1. Aktifkan WSLg atau X11/XWayland dan pastikan `echo "$DISPLAY"` terisi. Di WSL, buka proyek dengan `cd /mnt/c/Users/Rindi/projects/setrika` atau sesuaikan dengan lokasi salinan Anda.
2. Gunakan Node Linux 22.12+ dan npm Linux. Dengan NVM, jalankan `nvm install 24` sekali. Skrip bisa memilih Node 24 dari NVM. Periksa `node -p process.platform` menghasilkan `linux`.
3. Aktifkan integrasi Docker Desktop untuk distro tersebut atau gunakan Docker Engine lokal. Pastikan `docker version` menampilkan server tanpa sudo.
4. Jika pustaka sistem Chromium belum lengkap, pasang sekali dengan Node Linux aktif.

```bash
version=$(node -p "require('./package-lock.json').packages['node_modules/playwright-core'].version")
npx --yes "playwright-core@$version" install-deps chromium
```

Eksekusi pertama membutuhkan internet untuk dependensi, Chromium Playwright dan postgres:18-alpine. Cache Linux `~/.cache/rapihin-register` dipakai bersama demo registrasi dan mengikuti XDG_CACHE_HOME. Hapus pengaturan CHROMIUM_PATH bila ingin memakai Chromium bawaan Playwright. Tidak perlu .env, server dev atau akun WhatsApp.

## Pemeriksaan

[Runner](integration/login-customer-headed.mjs) menggunakan [layanan lokal](integration/customer-demo.mjs) dengan port acak. Setelah memastikan skema aplikasi kosong dan menjalankan migrasi, runner menyiapkan satu Customer fiktif aktif tanpa sesi. Notification Service mengirim ke simulasi Saga di loopback.

| ID | Hasil yang diperiksa |
|---|---|
| T01 | Akses dashboard tanpa sesi mendapat 401 dan diarahkan ke login. |
| T02 | Nomor tidak valid mendapat 400 tanpa permintaan OTP tersimpan, pengiriman atau sesi. |
| T03 | Nomor terverifikasi mendapat 202 tanpa kode di respons. Tepat satu pesan sampai ke nomor tujuan. |
| T04 | OTP salah mendapat 401. Kolom kembali kosong, percobaan tercatat dan sesi belum dibuat. |
| T05 | OTP dari pesan diterima. Dashboard, cookie HttpOnly dan sesi aktif sesuai dengan Customer awal. |
| T06 | Setelah muat ulang, akun dan sesi yang sama tetap aktif tanpa duplikasi. |

Cakupan hanya portal lokal dengan WhatsApp simulasi. Pengiriman nyata dan email tidak diuji.

## Hasil

Tunggu PASSED dan exit 0. Buka lokasi HTML yang dicetak atau `docs/testing/login-customer/latest.html`. Tiap eksekusi menyimpan index.html, report.md, results.json, events.tsv dan gambar untuk langkah yang mencapai pengambilan bukti. Jika gagal, periksa baris FAILED pertama. SKIPPED menandai tahap yang tidak dijalankan. Jalankan kembali perintah yang sama untuk mendapat database dan laporan baru.

Runner menutup layanan, menghapus container sementara dan salinan sumber saat selesai atau gagal biasa. Bila proses dimatikan paksa, cocokkan ID di terminal dengan `docker ps` sebelum menghentikan hanya container demo tersebut.
