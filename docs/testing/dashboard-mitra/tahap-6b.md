# Pengujian tahap 6B · Saldo dan riwayat pencairan

**Status keseluruhan — Lulus**

| Total | Lulus | Gagal | Terhambat | Belum diuji |
| --- | --- | --- | --- | --- |
| 14 | 14 | 0 | 0 | 0 |

## Rencana

Periksa risiko salah jadwal WIB, komisi ganda, saldo berubah saat melihat riwayat, rekening terbuka, dan luapan layar. Acuan [dashboard](../../dashboard-mitra.md), [rincian tahap 6A](tahap-6a.md) dan [draf S&K bagian 4](../../analisis-syarat-ketentuan-mitra.md). Halaman ini merupakan desain turunan. Target 0711f7a dengan perubahan lokal tahap 6B. Windows dan Chrome desktop dalam viewport simulasi, akun demo Mitra, data fiktif RPH-1042 dan Bank Demo.

- Jalankan [uji data](../../../tests/payouts.test.mjs) dengan `node --test tests/payouts.test.mjs`.
- Gunakan Vite localhost port 5173. Atur CHROMIUM_PATH ke Chrome dan QA_DIR ke direktori bukti baru. Jalankan `node tests/e2e/mitra.mjs "^(SAL-|DM-03$)"` untuk [skenario browser](../../../tests/e2e/dashboard.mjs). SAL-03 memakai penyimpanan konteks uji terpisah untuk menyiapkan daftar kosong.
- SAL-UI mencakup riwayat FIN-08, konsistensi FIN-09 dan responsivitas FIN-10. SAL-03 mencakup FIN-11. Tidak ada instruksi transfer atau integrasi bank.

## Kasus dan hasil terbaru

| ID | Langkah | Harapan | Aktual | Status | Bukti |
| --- | --- | --- | --- | --- | --- |
| SAL-01 | Uji jadwal Minggu, Kamis malam, Jumat sebelum, saat dan sesudah rentang transfer dalam WIB. | Jumat berjalan sampai sebelum 16.00 WIB lalu Jumat pekan depan. | Tujuh waktu sesuai jadwal WIB. | Lulus | [SAL-01](#sal-01) |
| SAL-02 | Periksa saldo kosong, tiga pesanan, satu pesanan sudah dicairkan dan pembulatan per pesanan. | Saldo Rp60.720, tanpa RPH-1042 Rp36.080. Saldo kosong Rp0. | Rp60.720 menjadi Rp36.080 setelah satu pesanan dikecualikan. Saldo kosong Rp0. | Lulus | [SAL-02](#sal-02) |
| SAL-UI-320 | Buka rincian pada 320×568, cocokkan saldo dan pesanan, lihat RPH-1042, saring status, buka transaksi gagal, kembali. | Tanpa luapan, satu kolom, komisi Rp8.280, saldo Rp60.720, rekening tersamarkan, gagal Rp0 terkirim. | 3 pesanan, Rp8.280 komisi, Rp60.720 tetap, 2 berhasil dan 1 gagal, tidak meluap. | Lulus | [SAL-UI-320](#sal-ui-320) |
| SAL-UI-375 | Buka rincian pada 375×667, cocokkan saldo dan pesanan, lihat RPH-1042, saring status, buka transaksi gagal, kembali. | Tanpa luapan, satu kolom, komisi Rp8.280, saldo Rp60.720, rekening tersamarkan, gagal Rp0 terkirim. | 3 pesanan, Rp8.280 komisi, Rp60.720 tetap, 2 berhasil dan 1 gagal, tidak meluap. | Lulus | [SAL-UI-375](#sal-ui-375) |
| SAL-UI-390 | Buka rincian pada 390×844, cocokkan saldo dan pesanan, lihat RPH-1042, saring status, buka transaksi gagal, kembali. | Tanpa luapan, satu kolom, komisi Rp8.280, saldo Rp60.720, rekening tersamarkan, gagal Rp0 terkirim. | 3 pesanan, Rp8.280 komisi, Rp60.720 tetap, 2 berhasil dan 1 gagal, tidak meluap. | Lulus | [SAL-UI-390](#sal-ui-390) |
| SAL-UI-430 | Buka rincian pada 430×932, cocokkan saldo dan pesanan, lihat RPH-1042, saring status, buka transaksi gagal, kembali. | Tanpa luapan, satu kolom, komisi Rp8.280, saldo Rp60.720, rekening tersamarkan, gagal Rp0 terkirim. | 3 pesanan, Rp8.280 komisi, Rp60.720 tetap, 2 berhasil dan 1 gagal, tidak meluap. | Lulus | [SAL-UI-430](#sal-ui-430) |
| SAL-UI-768 | Buka rincian pada 768×1024, cocokkan saldo dan pesanan, lihat RPH-1042, saring status, buka transaksi gagal, kembali. | Tanpa luapan, satu kolom, komisi Rp8.280, saldo Rp60.720, rekening tersamarkan, gagal Rp0 terkirim. | 3 pesanan, Rp8.280 komisi, Rp60.720 tetap, 2 berhasil dan 1 gagal, tidak meluap. | Lulus | [SAL-UI-768](#sal-ui-768) |
| SAL-UI-1024 | Buka rincian pada 1024×768, cocokkan saldo dan pesanan, lihat RPH-1042, saring status, buka transaksi gagal, kembali. | Tanpa luapan, dua kolom, komisi Rp8.280, saldo Rp60.720, rekening tersamarkan, gagal Rp0 terkirim. | 3 pesanan, Rp8.280 komisi, Rp60.720 tetap, 2 berhasil dan 1 gagal, tidak meluap. | Lulus | [SAL-UI-1024](#sal-ui-1024) |
| SAL-UI-1280 | Buka rincian pada 1280×800, cocokkan saldo dan pesanan, lihat RPH-1042, saring status, buka transaksi gagal, kembali. | Tanpa luapan, dua kolom, komisi Rp8.280, saldo Rp60.720, rekening tersamarkan, gagal Rp0 terkirim. | 3 pesanan, Rp8.280 komisi, Rp60.720 tetap, 2 berhasil dan 1 gagal, tidak meluap. | Lulus | [SAL-UI-1280](#sal-ui-1280) |
| SAL-UI-1440 | Buka rincian pada 1440×900, cocokkan saldo dan pesanan, lihat RPH-1042, saring status, buka transaksi gagal, kembali. | Tanpa luapan, dua kolom, komisi Rp8.280, saldo Rp60.720, rekening tersamarkan, gagal Rp0 terkirim. | 3 pesanan, Rp8.280 komisi, Rp60.720 tetap, 2 berhasil dan 1 gagal, tidak meluap. | Lulus | [SAL-UI-1440](#sal-ui-1440) |
| SAL-03 | Pada 390×844 muat ulang halaman, kembali ke dashboard, buka lagi, uji navigasi browser dan kondisi tanpa pesanan selesai. | Alamat halaman dan saldo bertahan. Dashboard dapat dibuka kembali. Saldo dan daftar kosong serasi. | Saldo Rp60.720 setelah muat ulang, kembali lewat dua jalur, tanpa pesanan saldo Rp0. | Lulus | [SAL-03](#sal-03) |
| DM-03 | Pada 390×844 periksa notifikasi, bantuan, profil dan keluar. | Tiga dialog lain tetap berjalan dan saldo tidak berubah. | Tiga dialog tampil, saldo tetap, keluar ke login. | Lulus | [DM-03](#dm-03) |
| BUILD | Jalankan npm.cmd run build. | Build produksi selesai. | Build selesai dalam 631 ms. | Lulus | [BUILD](#build) |
| SAL-04 | Pada dua tab Mitra 375×667, buka saldo di tab pertama, selesaikan RPH-1040 di tab kedua, lalu muat ulang tab pertama. | Jumlah pesanan menjadi empat. Saldo bertambah Rp36.960 tepat sekali dan tetap Rp97.680 setelah muat ulang. | 4 pesanan, saldo Rp60.720 → Rp97.680. RPH-1040 tercatat sekali setelah muat ulang. | Lulus | [SAL-04](#sal-04) |

## Riwayat pelaksanaan

Codex · 13 Desember 2026 WIB · Windows, Node v24.2.0, Chrome 159.0.8154.58, Playwright Core. Revisi 0711f7a dengan perubahan lokal pada PartnerDashboard, PartnerPayouts, payouts, workflow, judul halaman dan pengujian.

| Mulai browser | Cakupan dan hasil | Bukti |
| --- | --- | --- |
| 16.56 WIB | 13 lulus, termasuk 2 uji data dan build | [Log browser](bukti/tahap-6b/results.json) dan keluaran di bawah |
| 16.57 WIB | SAL-04 tambahan lulus pada aplikasi yang sama dengan filter `^SAL-04$` | [Log dua tab](bukti/tahap-6b/lintas-tab/results.json) |

## SAL-01

`node --test tests/payouts.test.mjs` menghasilkan `✔ SAL-01 • jadwal Jumat berdasarkan WIB`. Jadwal tetap 18 Desember pada Jumat pukul 15.59 WIB dan menjadi 25 Desember pada pukul 16.00 WIB. Pergantian tahun juga diuji.

## SAL-02

Keluaran perintah yang sama mencatat `✔ SAL-02 • saldo, pengecualian transaksi dan komisi per pesanan`, `tests 2`, `pass 2`, `fail 0`. Total jasa Rp69.000 dikurangi komisi Rp8.280 menjadi Rp60.720. Uji dengan penanda pencairan fiktif pada RPH-1042 menyisakan Rp36.080. Dua transaksi Rp38.004 menghasilkan komisi gabungan Rp6.720 setelah pembulatan per pesanan.

## BUILD

`npm.cmd run build` menghasilkan `✓ built in 631ms`.

## Bukti visual

Ukuran menunjukkan viewport Chrome. Gambar merekam halaman penuh atau komponen yang diuji. Tampilan baru dikembangkan dari sistem desain Mitra. Perubahan dari dialog tahap sebelumnya dapat dibandingkan dengan [laporan tahap 4](tahap-4.md#dm-03).

### SAL-UI-320

![SAL-UI-320 320 × 568 · SAL-UI-320](bukti/tahap-6b/SAL-UI-320.png)

![SAL-UI-320 320 × 568 · SAL-UI-320-gagal](bukti/tahap-6b/SAL-UI-320-gagal.png)

### SAL-UI-375

![SAL-UI-375 375 × 667 · SAL-UI-375](bukti/tahap-6b/SAL-UI-375.png)

### SAL-UI-390

![SAL-UI-390 390 × 844 · SAL-UI-390](bukti/tahap-6b/SAL-UI-390.png)

### SAL-UI-430

![SAL-UI-430 430 × 932 · SAL-UI-430](bukti/tahap-6b/SAL-UI-430.png)

### SAL-UI-768

![SAL-UI-768 768 × 1024 · SAL-UI-768](bukti/tahap-6b/SAL-UI-768.png)

### SAL-UI-1024

![SAL-UI-1024 1024 × 768 · SAL-UI-1024](bukti/tahap-6b/SAL-UI-1024.png)

### SAL-UI-1280

![SAL-UI-1280 1280 × 800 · SAL-UI-1280](bukti/tahap-6b/SAL-UI-1280.png)

![SAL-UI-1280 1280 × 800 · SAL-UI-1280-gagal](bukti/tahap-6b/SAL-UI-1280-gagal.png)

### SAL-UI-1440

![SAL-UI-1440 1440 × 900 · SAL-UI-1440](bukti/tahap-6b/SAL-UI-1440.png)

### SAL-03

![SAL-03 390 × 844 · SAL-03-kosong](bukti/tahap-6b/SAL-03-kosong.png)

### DM-03

![DM-03 390 × 844 · DM-03-bell](bukti/tahap-6b/DM-03-bell.png)

![DM-03 390 × 844 · DM-03-help](bukti/tahap-6b/DM-03-help.png)

![DM-03 390 × 844 · DM-03-avatar](bukti/tahap-6b/DM-03-avatar.png)

### SAL-04

![SAL-04 375 × 667 · SAL-04-awal](bukti/tahap-6b/lintas-tab/SAL-04-awal.png)

![SAL-04 375 × 667 · SAL-04-akhir](bukti/tahap-6b/lintas-tab/SAL-04-akhir.png)

## Temuan dan uji ulang

Tidak ada kegagalan pengujian. Status Gagal pada salah satu contoh menunjukkan percobaan transfer dengan nilai terkirim Rp0. SAL-04 memeriksa perubahan saldo melalui tab lain tanpa mengubah data secara langsung.

## Kesimpulan

Seluruh 14 kasus lulus dalam cakupan simulasi. Perangkat fisik, verifikasi rekening, penjadwalan bank, hari libur dan transfer otomatis tidak diuji. Riwayat adalah contoh statis yang terpisah dari saldo bersama.
