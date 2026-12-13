# Pengujian Dashboard Mitra · Tahap 4

**Status keseluruhan — Lulus**

| Total | Lulus | Gagal | Terhambat | Belum diuji |
| --- | --- | --- | --- | --- |
| 14 | 14 | 0 | 0 | 0 |

## Rencana

Periksa [acuan SVG](../../analisis-dashboard-mitra.md) 1280 × 1951, responsivitas, kerahasiaan alamat, duplikasi, perpindahan status, saldo demo dan akses calon Mitra. Target 05e71bd dengan perubahan lokal pada registrasi tahap 3, PartnerHome, PartnerDashboard, data contoh pesanan dan [tes](../../../tests/e2e/mitra.mjs). Gunakan Windows, Chrome desktop, viewport simulasi dan data fiktif bawaan dalam konteks baru.

Jalankan Vite di localhost port 5173. Atur CHROMIUM_PATH ke Chrome dan QA_DIR ke folder bukti baru. Jalankan `node tests/e2e/mitra.mjs "^(DM-|TC-15$)"`. DM-02 memakai pembaruan penyimpanan demo dari tab kedua untuk menyimulasikan sisi pelanggan.

## Kasus dan hasil terbaru

| ID | Langkah | Harapan | Aktual | Status | Bukti |
| --- | --- | --- | --- | --- | --- |
| DM-320 | Login demo Mitra pada 320x568, periksa kartu dan grafik. | Tanpa luapan, satu kolom, 7 hari dan tombol minimal 44 px. | Kolom 288px, luapan 0 px, 7 hari, tinggi tombol minimum 44 px. | Lulus | [DM-320](#dm-320) |
| DM-375 | Login demo Mitra pada 375x667, periksa kartu dan grafik. | Tanpa luapan, satu kolom, 7 hari dan tombol minimal 44 px. | Kolom 343px, luapan 0 px, 7 hari, tinggi tombol minimum 44 px. | Lulus | [DM-375](#dm-375) |
| DM-390 | Login demo Mitra pada 390x844, periksa kartu dan grafik. | Tanpa luapan, satu kolom, 7 hari dan tombol minimal 44 px. | Kolom 358px, luapan 0 px, 7 hari, tinggi tombol minimum 44 px. | Lulus | [DM-390](#dm-390) |
| DM-430 | Login demo Mitra pada 430x932, periksa kartu dan grafik. | Tanpa luapan, satu kolom, 7 hari dan tombol minimal 44 px. | Kolom 398px, luapan 0 px, 7 hari, tinggi tombol minimum 44 px. | Lulus | [DM-430](#dm-430) |
| DM-768 | Login demo Mitra pada 768x1024, periksa kartu dan grafik. | Tanpa luapan, satu kolom, 7 hari dan tombol minimal 44 px. | Kolom 704px, luapan 0 px, 7 hari, tinggi tombol minimum 44 px. | Lulus | [DM-768](#dm-768) |
| DM-1024 | Login demo Mitra pada 1024x768, periksa kartu dan grafik. | Tanpa luapan, dua kolom, 7 hari dan tombol minimal 44 px. | Kolom 548.875px 387.125px, luapan 0 px, 7 hari, tinggi tombol minimum 44 px. | Lulus | [DM-1024](#dm-1024) |
| DM-1280 | Login demo Mitra pada 1280x800, periksa kartu dan grafik. | Tanpa luapan, dua kolom, 7 hari dan tombol minimal 44 px. | Kolom 699px 493px, luapan 0 px, 7 hari, tinggi tombol minimum 44 px. | Lulus | [DM-1280](#dm-1280) |
| DM-1440 | Login demo Mitra pada 1440x900, periksa kartu dan grafik. | Tanpa luapan, dua kolom, 7 hari dan tombol minimal 44 px. | Kolom 699px 493px, luapan 0 px, 7 hari, tinggi tombol minimum 44 px. | Lulus | [DM-1440](#dm-1440) |
| DM-01 | Jeda dan aktifkan tawaran, buka detail, tolak satu, terima RPH-1047. | Alamat disamarkan sebelum penerimaan, tugas lama tetap ada, ID berpindah sekali. | Jeda mempertahankan tugas, 3 → 2 → 1 tawaran. Alamat terbuka setelah diterima. | Lulus | [DM-01](#dm-01) |
| DM-02 | Buka semua tugas, timbang RPH-1041. Simulasikan pembayaran tertunda lalu lunas lewat tab kedua, selesaikan setrika dan antar. | Tindakan terkunci sampai lunas. Grafik berubah setelah setrika dan pendapatan setelah serah terima. | Pembayaran mengaktifkan tindakan. Grafik +4 kg, pendapatan Rp 19.600 → Rp 39.200 | Lulus | [DM-02](#dm-02) |
| DM-03 | Buka notifikasi, jadwal, bantuan dan profil, lalu keluar. | Dialog bisa ditutup, saldo tetap, login kembali terlihat. | Empat dialog tampil, saldo tetap, keluar ke login. | Lulus | [DM-03](#dm-03) |
| DM-04 | Muat empat tawaran dengan nama panjang, buka semua lalu kosongkan daftar. | Nama membungkus, empat tawaran dapat diakses dan pesan kosong tampil. | Empat tawaran tanpa luapan, tiga panel kosong setelah jeda. | Lulus | [DM-04](#dm-04) |
| TC-15 | Daftar, masuk, setujui di HR dan tuntaskan training. | Dashboard muncul setelah akun aktif dengan nama pendaftar. | Menunggu → training → Aktif di HR. Dashboard menyapa Sari Contoh. | Lulus | [TC-15](#tc-15) |
| BUILD | Jalankan npm.cmd run build. | Build produksi selesai. | Build selesai dalam 439 ms. | Lulus | [BUILD](#build) |

## Riwayat pelaksanaan

Codex · 13 Desember 2026 WIB · Windows, Node v24.2.0, Chrome 159.0.8154.58, Playwright Core, revisi 05e71bd dengan perubahan lokal di atas. [Skenario dashboard](../../../tests/e2e/dashboard.mjs) dijalankan dari skrip Mitra. Setiap putaran mencakup 13 kasus browser dan satu build.

| Mulai | Hasil | Bukti |
| --- | --- | --- |
| 15.47 WIB | 14 lulus | [Log awal](bukti/tahap-4/results.json) |
| 15.48 WIB | 14 lulus setelah perapian | [Log ulang](bukti/tahap-4/ulang-1/results.json) |

## Temuan dan uji ulang

Tidak ada kasus gagal. Pada putaran kedua, DM-01 juga memastikan empat tahap pesanan tampil di detail setelah diterima. Kartu penimbangan kini terlihat di urutan pertama pada data awal dan menampilkan tombol mulai yang belum aktif. Jadwal pencairan ditandai sebagai simulasi.

![DM-01 detail awal pada 375 × 667](bukti/tahap-4/DM-01-alamat.png)

## Bukti visual

Pada 1280 px, lebar kolom 699 dan 493 px dengan jarak 24 px sesuai SVG. Tinggi mengikuti isi. Perbedaan yang disengaja mencakup inisial akun, area sebelum penerimaan, jadwal jemput, grafik batang dan tombol perluasan hanya saat ada lebih dari tiga pesanan. Pada ponsel, saldo dan pekerjaan berjalan muncul lebih dahulu. Gambar mencakup halaman penuh atau komponen pada viewport yang disebutkan.

### DM-320

![DM-320 320 × 568 · DM-320](bukti/tahap-4/ulang-1/DM-320.png)

### DM-375

![DM-375 375 × 667 · DM-375](bukti/tahap-4/ulang-1/DM-375.png)

### DM-390

![DM-390 390 × 844 · DM-390](bukti/tahap-4/ulang-1/DM-390.png)

### DM-430

![DM-430 430 × 932 · DM-430](bukti/tahap-4/ulang-1/DM-430.png)

### DM-768

![DM-768 768 × 1024 · DM-768](bukti/tahap-4/ulang-1/DM-768.png)

### DM-1024

![DM-1024 1024 × 768 · DM-1024](bukti/tahap-4/ulang-1/DM-1024.png)

### DM-1280

![DM-1280 1280 × 800 · DM-1280](bukti/tahap-4/ulang-1/DM-1280.png)

### DM-1440

![DM-1440 1440 × 900 · DM-1440](bukti/tahap-4/ulang-1/DM-1440.png)

### DM-01

![DM-01 375 × 667 · DM-01-jeda](bukti/tahap-4/ulang-1/DM-01-jeda.png)

![DM-01 375 × 667 · DM-01-area](bukti/tahap-4/ulang-1/DM-01-area.png)

![DM-01 375 × 667 · DM-01-alamat](bukti/tahap-4/ulang-1/DM-01-alamat.png)

### DM-02

![DM-02 1280 × 800 · DM-02-payment](bukti/tahap-4/ulang-1/DM-02-payment.png)

![DM-02 1280 × 800 · DM-02-paid](bukti/tahap-4/ulang-1/DM-02-paid.png)

![DM-02 1280 × 800 · DM-02-selesai](bukti/tahap-4/ulang-1/DM-02-selesai.png)

### DM-03

![DM-03 390 × 844 · DM-03-bell](bukti/tahap-4/ulang-1/DM-03-bell.png)

![DM-03 390 × 844 · DM-03-income](bukti/tahap-4/ulang-1/DM-03-income.png)

![DM-03 390 × 844 · DM-03-help](bukti/tahap-4/ulang-1/DM-03-help.png)

![DM-03 390 × 844 · DM-03-avatar](bukti/tahap-4/ulang-1/DM-03-avatar.png)

### DM-04

![DM-04 320 × 568 · DM-04-panjang](bukti/tahap-4/ulang-1/DM-04-panjang.png)

![DM-04 320 × 568 · DM-04-kosong](bukti/tahap-4/ulang-1/DM-04-kosong.png)

### TC-15

![TC-15 375 × 667 · TC-15-awal](bukti/tahap-4/ulang-1/TC-15-awal.png)

![TC-15 375 × 667 · TC-15-training](bukti/tahap-4/ulang-1/TC-15-training.png)

![TC-15 375 × 667 · TC-15-dashboard](bukti/tahap-4/ulang-1/TC-15-dashboard.png)

![TC-15 375 × 667 · TC-15-hr](bukti/tahap-4/ulang-1/TC-15-hr.png)

### BUILD

Perintah `npm.cmd run build` menghasilkan `✓ built in 1.35s` pada percobaan pertama dan `✓ built in 439ms` pada uji ulang.

## Kesimpulan

Seluruh 14 kasus lulus pada cakupan di atas. Data demo bersama belum dipisahkan per akun. Pengujian tidak mencakup perangkat fisik, layanan WhatsApp, transfer bank atau pembayaran nyata. DM-02 menguji respons dashboard atas perubahan data, tanpa menguji antarmuka pembayaran pelanggan.
