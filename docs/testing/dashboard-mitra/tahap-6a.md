# Pengujian tahap 6A · Komisi dan rincian pendapatan Mitra

**Status keseluruhan — Lulus**

| Total | Lulus | Gagal | Terhambat | Belum diuji |
| --- | --- | --- | --- | --- |
| 13 | 13 | 0 | 0 | 0 |

## Rencana

Periksa risiko komisi atas ongkir, selisih pembulatan, perubahan harga pelanggan dan pengakuan pendapatan terlalu dini. Acuan [draf S&K bagian 4](../../analisis-syarat-ketentuan-mitra.md), [M-06 dan M-09](../../konfirmasi-bisnis-mitra.md), kartu [dashboard Mitra](../../dashboard-mitra.md) dan dialog tahap 5. Rincian adalah desain turunan. Target 872de68 dengan perubahan lokal tahap 6A. Gunakan data contoh RPH-1042, RPH-1035 dan RPH-1047 pada Windows dan Chrome dengan viewport simulasi.

- Jalankan [uji hitung](../../../tests/income.test.mjs) melalui `node --test tests/income.test.mjs`.
- Jalankan Vite pada localhost port 5173. Atur CHROMIUM_PATH ke Chrome dan QA_DIR ke direktori bukti baru. Jalankan `node tests/e2e/mitra.mjs "^(FIN-|AL-0[12]$)"` untuk [rincian](../../../tests/e2e/income.mjs) dan [alur dua tab](../../../tests/e2e/order-flow.mjs).
- FIN-10 mencakup pemisahan saldo harian dan akumulasi (FIN-04), konsistensi antartampilan (FIN-09) dan muat ulang (FIN-11). AL-01 dan AL-02 mencakup FIN-03 dan FIN-12. Pencairan dan riwayat transfer masuk tahap berikutnya.

## Kasus dan hasil terbaru

| ID | Langkah | Harapan | Aktual | Status | Bukti |
| --- | --- | --- | --- | --- | --- |
| FIN-01 | Hitung komisi pesanan Rp38.000, ongkir saja, serta pembulatan ke rupiah terdekat. | Komisi Rp3.360 atas jasa Rp28.000. Tidak ada komisi atas ongkir. | Rp3.360 komisi, ongkir saja Rp0. | Lulus | [FIN-01](#fin-01) |
| FIN-02 | Periksa dua tarif, berat di bawah 1 kg dan pecahan. Jumlahkan jasa, komisi, bersih dan ongkir. | Bersih Rp24.640 untuk 4 kg harian dan Rp17.600 untuk 2 kg linen. Tidak ada selisih rupiah. | 592 kombinasi sesuai, termasuk minimum Rp6.160 bersih untuk 0,5 kg harian. | Lulus | [FIN-02](#fin-02) |
| FIN-10-320 | Pada 320×568, bandingkan tawaran, pendapatan hari ini, saldo, dan detail dua pesanan. Muat ulang. | Estimasi Rp18.480. Hari ini Rp24.640, saldo Rp60.720. Rincian sesuai dan tanpa luapan. | Rp18.480 estimasi, Rp24.640 hari ini, saldo Rp60.720 tetap setelah muat ulang. Dua rincian cocok, tanpa luapan. | Lulus | [FIN-10-320](#fin-10-320) |
| FIN-10-375 | Pada 375×667, bandingkan tawaran, pendapatan hari ini, saldo, dan detail dua pesanan. Muat ulang. | Estimasi Rp18.480. Hari ini Rp24.640, saldo Rp60.720. Rincian sesuai dan tanpa luapan. | Rp18.480 estimasi, Rp24.640 hari ini, saldo Rp60.720 tetap setelah muat ulang. Dua rincian cocok, tanpa luapan. | Lulus | [FIN-10-375](#fin-10-375) |
| FIN-10-390 | Pada 390×844, bandingkan tawaran, pendapatan hari ini, saldo, dan detail dua pesanan. Muat ulang. | Estimasi Rp18.480. Hari ini Rp24.640, saldo Rp60.720. Rincian sesuai dan tanpa luapan. | Rp18.480 estimasi, Rp24.640 hari ini, saldo Rp60.720 tetap setelah muat ulang. Dua rincian cocok, tanpa luapan. | Lulus | [FIN-10-390](#fin-10-390) |
| FIN-10-430 | Pada 430×932, bandingkan tawaran, pendapatan hari ini, saldo, dan detail dua pesanan. Muat ulang. | Estimasi Rp18.480. Hari ini Rp24.640, saldo Rp60.720. Rincian sesuai dan tanpa luapan. | Rp18.480 estimasi, Rp24.640 hari ini, saldo Rp60.720 tetap setelah muat ulang. Dua rincian cocok, tanpa luapan. | Lulus | [FIN-10-430](#fin-10-430) |
| FIN-10-768 | Pada 768×1024, bandingkan tawaran, pendapatan hari ini, saldo, dan detail dua pesanan. Muat ulang. | Estimasi Rp18.480. Hari ini Rp24.640, saldo Rp60.720. Rincian sesuai dan tanpa luapan. | Rp18.480 estimasi, Rp24.640 hari ini, saldo Rp60.720 tetap setelah muat ulang. Dua rincian cocok, tanpa luapan. | Lulus | [FIN-10-768](#fin-10-768) |
| FIN-10-1024 | Pada 1024×768, bandingkan tawaran, pendapatan hari ini, saldo, dan detail dua pesanan. Muat ulang. | Estimasi Rp18.480. Hari ini Rp24.640, saldo Rp60.720. Rincian sesuai dan tanpa luapan. | Rp18.480 estimasi, Rp24.640 hari ini, saldo Rp60.720 tetap setelah muat ulang. Dua rincian cocok, tanpa luapan. | Lulus | [FIN-10-1024](#fin-10-1024) |
| FIN-10-1280 | Pada 1280×800, bandingkan tawaran, pendapatan hari ini, saldo, dan detail dua pesanan. Muat ulang. | Estimasi Rp18.480. Hari ini Rp24.640, saldo Rp60.720. Rincian sesuai dan tanpa luapan. | Rp18.480 estimasi, Rp24.640 hari ini, saldo Rp60.720 tetap setelah muat ulang. Dua rincian cocok, tanpa luapan. | Lulus | [FIN-10-1280](#fin-10-1280) |
| FIN-10-1440 | Pada 1440×900, bandingkan tawaran, pendapatan hari ini, saldo, dan detail dua pesanan. Muat ulang. | Estimasi Rp18.480. Hari ini Rp24.640, saldo Rp60.720. Rincian sesuai dan tanpa luapan. | Rp18.480 estimasi, Rp24.640 hari ini, saldo Rp60.720 tetap setelah muat ulang. Dua rincian cocok, tanpa luapan. | Lulus | [FIN-10-1440](#fin-10-1440) |
| AL-01 | 1280×800. Selesaikan pesanan 4 kg dari dua tab, periksa angka sebelum dan setelah serah terima. | Harga tetap Rp38.000, pendapatan dan saldo bertambah Rp24.640 sekali setelah serah terima. | 9 status sama, +4 kg saat setrika selesai dan +Rp24.640 setelah serah terima. | Lulus | [AL-01](#al-01) |
| AL-02 | 320×568. Timbang ulang 4 menjadi 2 kg, coba gagal bayar lalu bayar dan selesaikan. | Harga Rp24.000 dan bersih Rp12.320 setelah serah terima. | 11 status sama, +2 kg saat setrika selesai dan +Rp12.320 setelah serah terima. | Lulus | [AL-02](#al-02) |
| BUILD | Jalankan npm.cmd run build. | Build selesai. | Build selesai dalam 897 ms. | Lulus | [BUILD](#build) |

## Riwayat pelaksanaan

Codex · 13 Desember 2026 WIB · Windows, Node v24.2.0, Chrome 159.0.8154.58, Playwright Core. Revisi 872de68 dengan perubahan lokal pada workflow, PartnerHome, PartnerDashboard, PartnerIncome dan tes.

| Percobaan | Mulai browser | Hasil | Bukti |
| --- | --- | --- | --- |
| 1 | 16.46 WIB | 13 lulus, ada catatan visual pada 320 px | [Log awal](bukti/tahap-6a/results.json), keluaran hitung dan build di bawah |
| 2 | 16.47 WIB | Delapan FIN-10 dan build lulus setelah perapian label. Perhitungan dan AL memakai hasil putaran pertama. | [Log ulang](bukti/tahap-6a/ulang-1/results.json) |

## Temuan dan uji ulang

Pada FIN-10-320, buka detail RPH-1042. Kata Penjemputan terpisah di huruf terakhir dan angka bersih berada di bawah label. Setelah label diganti menjadi Jadwal jemput dan Bersih Mitra, kedua nilai bersih contoh berada sejajar dengan label di semua lebar. Tidak ada kegagalan pengujian otomatis.

![Sebelum perapian label, 320 × 568](bukti/tahap-6a/FIN-10-320-1042.png)

## FIN-01

`node --test tests/income.test.mjs` menghasilkan `✔ FIN-01 • 12% dari biaya jasa, komisi dibulatkan sekali per pesanan`. Komisi Rp3.360 untuk transaksi Rp38.000, Rp0 bila hanya ongkir. Pada total Rp38.004 dan Rp38.005, komisi masing-masing Rp3.360 dan Rp3.361.

## FIN-02

Keluaran perintah yang sama mencatat `✔ FIN-02 • dua tarif, minimum 1 kg, pecahan dan rekonsiliasi`, `tests 2`, `pass 2`, `fail 0`. Berat 0,5 sampai 30 kg dengan langkah 0,1 kg diuji untuk dua tarif. Jumlah bersih, komisi dan ongkir selalu sama dengan total pelanggan.

## BUILD

`npm.cmd run build` menghasilkan `✓ built in 989ms` lalu `✓ built in 897ms`.

## Bukti visual

Ukuran pada gambar menunjukkan viewport. Gambar merekam kartu atau dialog terkait. Dialog yang panjang bisa digulir. Nilai riwayat diukur untuk kedua tarif di setiap lebar.

### FIN-10-320

![FIN-10-320 320 × 568 · FIN-10-320-saldo](bukti/tahap-6a/ulang-1/FIN-10-320-saldo.png)

![FIN-10-320 320 × 568 · FIN-10-320-1042](bukti/tahap-6a/ulang-1/FIN-10-320-1042.png)

### FIN-10-375

![FIN-10-375 375 × 667 · FIN-10-375-saldo](bukti/tahap-6a/ulang-1/FIN-10-375-saldo.png)

![FIN-10-375 375 × 667 · FIN-10-375-1042](bukti/tahap-6a/ulang-1/FIN-10-375-1042.png)

### FIN-10-390

![FIN-10-390 390 × 844 · FIN-10-390-saldo](bukti/tahap-6a/ulang-1/FIN-10-390-saldo.png)

![FIN-10-390 390 × 844 · FIN-10-390-estimasi](bukti/tahap-6a/ulang-1/FIN-10-390-estimasi.png)

![FIN-10-390 390 × 844 · FIN-10-390-1042](bukti/tahap-6a/ulang-1/FIN-10-390-1042.png)

### FIN-10-430

![FIN-10-430 430 × 932 · FIN-10-430-saldo](bukti/tahap-6a/ulang-1/FIN-10-430-saldo.png)

![FIN-10-430 430 × 932 · FIN-10-430-1042](bukti/tahap-6a/ulang-1/FIN-10-430-1042.png)

### FIN-10-768

![FIN-10-768 768 × 1024 · FIN-10-768-saldo](bukti/tahap-6a/ulang-1/FIN-10-768-saldo.png)

![FIN-10-768 768 × 1024 · FIN-10-768-1042](bukti/tahap-6a/ulang-1/FIN-10-768-1042.png)

### FIN-10-1024

![FIN-10-1024 1024 × 768 · FIN-10-1024-saldo](bukti/tahap-6a/ulang-1/FIN-10-1024-saldo.png)

![FIN-10-1024 1024 × 768 · FIN-10-1024-1042](bukti/tahap-6a/ulang-1/FIN-10-1024-1042.png)

### FIN-10-1280

![FIN-10-1280 1280 × 800 · FIN-10-1280-saldo](bukti/tahap-6a/ulang-1/FIN-10-1280-saldo.png)

![FIN-10-1280 1280 × 800 · FIN-10-1280-1042](bukti/tahap-6a/ulang-1/FIN-10-1280-1042.png)

![FIN-10-1280 1280 × 800 · FIN-10-1280-1035](bukti/tahap-6a/ulang-1/FIN-10-1280-1035.png)

### FIN-10-1440

![FIN-10-1440 1440 × 900 · FIN-10-1440-saldo](bukti/tahap-6a/ulang-1/FIN-10-1440-saldo.png)

![FIN-10-1440 1440 × 900 · FIN-10-1440-1042](bukti/tahap-6a/ulang-1/FIN-10-1440-1042.png)

### AL-01

![AL-01 1280 × 800 · AL-01-timbang](bukti/tahap-6a/AL-01-timbang.png)

![AL-01 1280 × 800 · AL-01-persetujuan](bukti/tahap-6a/AL-01-persetujuan.png)

![AL-01 1280 × 800 · AL-01-antar](bukti/tahap-6a/AL-01-antar.png)

![AL-01 1280 × 800 · AL-01-riwayat](bukti/tahap-6a/AL-01-riwayat.png)

![AL-01 1280 × 800 · AL-01-pelanggan](bukti/tahap-6a/AL-01-pelanggan.png)

### AL-02

![AL-02 320 × 568 · AL-02-timbang](bukti/tahap-6a/AL-02-timbang.png)

![AL-02 320 × 568 · AL-02-timbang-ulang](bukti/tahap-6a/AL-02-timbang-ulang.png)

![AL-02 320 × 568 · AL-02-persetujuan](bukti/tahap-6a/AL-02-persetujuan.png)

![AL-02 320 × 568 · AL-02-gagal](bukti/tahap-6a/AL-02-gagal.png)

![AL-02 320 × 568 · AL-02-antar](bukti/tahap-6a/AL-02-antar.png)

![AL-02 320 × 568 · AL-02-riwayat](bukti/tahap-6a/AL-02-riwayat.png)

![AL-02 320 × 568 · AL-02-pelanggan](bukti/tahap-6a/AL-02-pelanggan.png)

## Kesimpulan

Semua 13 kasus lulus. Tagihan pelanggan tetap sama dan saldo naik setelah serah terima. Hasil berlaku untuk simulasi Chrome, tarif demo dan asumsi dasar komisi M-06. Belum mencakup perangkat fisik, pemisahan saldo per akun atau transfer bank.
