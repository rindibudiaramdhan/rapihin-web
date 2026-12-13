# Pengujian tahap 6C · Simulasi pencairan Mitra

**Status keseluruhan — Lulus setelah uji ulang**

| Total | Lulus | Gagal | Terhambat | Belum diuji |
| --- | --- | --- | --- | --- |
| 16 | 16 | 0 | 0 | 0 |

## Rencana

Periksa risiko saldo ganda, hilangnya saldo saat gagal, pengulangan setelah muat ulang dan sinkronisasi tab. Acuan [tahap 6B](tahap-6b.md), [dashboard](../../dashboard-mitra.md) dan [draf S&K bagian 4](../../analisis-syarat-ketentuan-mitra.md). Target d4e1266 ditambah perubahan lokal tahap 6C. Gunakan akun demo Mitra, Bank Demo dan pesanan fiktif di Chrome desktop Windows dengan viewport simulasi. Tidak ada koneksi bank.

- Jalankan [uji logika](../../../tests/transfer.test.mjs) dengan `node --test tests/transfer.test.mjs`.
- Jalankan Vite pada localhost port 5173. Atur CHROMIUM_PATH dan QA_DIR ke Chrome dan direktori bukti baru. Jalankan `node tests/e2e/mitra.mjs "^(PC-|SAL-UI-)"` untuk [siklus transfer](../../../tests/e2e/transfers.mjs) dan [regresi](../../../tests/e2e/dashboard.mjs). Gunakan konteks browser baru untuk setiap kasus.
- PC-03 hingga PC-05 mencakup FIN-05, FIN-06 dan FIN-07. Pengujian jadwal memakai waktu browser simulasi.

## Kasus dan hasil terbaru

| ID | Langkah | Harapan | Aktual | Status | Bukti |
| --- | --- | --- | --- | --- | --- |
| PC-01 | Uji Jumat sebelum 10, pukul 10, pukul 16 WIB, pengulangan dan saldo kosong. | Jadwal hanya berlaku 10.00 hingga sebelum 16.00. Satu proses otomatis per Jumat. | Batas 10.00 dan 16.00 WIB tepat, saldo kosong dan kedua kalinya tidak diproses. | Lulus | [PC-01](#pc-01) |
| PC-02 | Uji status diproses, gagal, percobaan ulang khusus, pesanan baru dan pemrosesan ganda. | Saldo ditahan dan dipulihkan. Pesanan baru tetap tersedia setelah percobaan ulang. | Dana kembali, percobaan ulang menyisakan pesanan baru Rp24.640. Tidak ada duplikasi. | Lulus | [PC-02](#pc-02) |
| PC-03 | 1280×800. Simulasikan berhasil, muat ulang saat diproses, buka riwayat dan kembali ke dashboard. | Rp60.720 diproses sekali. Saldo nol, pendapatan hari ini Rp24.640. | Rp60.720 berhasil sekali sesudah muat ulang. Saldo nol, pendapatan hari ini Rp24.640. | Lulus | [PC-03](#pc-03) |
| PC-04 | 320×568. Simulasikan gagal, selesaikan RPH-1040 di tab kedua, ulangi transaksi pertama. | Rp60.720 pulih. Saldo bertambah menjadi Rp97.680, tersisa Rp36.960 setelah percobaan ulang. | Rp60.720 pulih, Rp97.680 setelah pesanan baru. Ulang hanya Rp60.720, tersisa Rp36.960. | Lulus | [PC-04](#pc-04) |
| PC-05 | 390×844. Jalankan simulasi bersamaan dari dua tab lalu muat ulang. | Satu ID dan satu transaksi berhasil di kedua tab. | Dua tab menampilkan satu ID SIM-20261213-1, saldo Rp0. | Lulus | [PC-05](#pc-05) |
| PC-06 | 768×1024. Atur waktu browser ke Jumat pukul 10.15 WIB dan masuk. Tunggu lalu muat ulang. | Transfer otomatis tercatat sekali tanpa klik simulasi. | Jumat 18 Desember otomatis satu transaksi. Jadwal berikutnya 25 Desember. | Lulus | [PC-06](#pc-06) |
| PC-07 | 375×667. Blokir penulisan riwayat pencairan dalam tab uji lalu mulai simulasi. | Peringatan muncul, saldo utuh, tanpa riwayat berhasil palsu. | Penyimpanan gagal, peringatan tampil dan simulasi dijeda. Saldo utuh Rp60.720. | Lulus | [PC-07](#pc-07) |
| SAL-UI-320 | Buka rincian pada 320×568, detail pesanan dan filter riwayat. | Saldo Rp60.720, komisi Rp8.280, tanpa luapan. | 3 pesanan, Rp8.280 komisi, Rp60.720 tetap, 2 berhasil dan 1 gagal, tidak meluap. | Lulus | [SAL-UI-320](#sal-ui-320) |
| SAL-UI-375 | Buka rincian pada 375×667, detail pesanan dan filter riwayat. | Saldo Rp60.720, komisi Rp8.280, tanpa luapan. | 3 pesanan, Rp8.280 komisi, Rp60.720 tetap, 2 berhasil dan 1 gagal, tidak meluap. | Lulus | [SAL-UI-375](#sal-ui-375) |
| SAL-UI-390 | Buka rincian pada 390×844, detail pesanan dan filter riwayat. | Saldo Rp60.720, komisi Rp8.280, tanpa luapan. | 3 pesanan, Rp8.280 komisi, Rp60.720 tetap, 2 berhasil dan 1 gagal, tidak meluap. | Lulus | [SAL-UI-390](#sal-ui-390) |
| SAL-UI-430 | Buka rincian pada 430×932, detail pesanan dan filter riwayat. | Saldo Rp60.720, komisi Rp8.280, tanpa luapan. | 3 pesanan, Rp8.280 komisi, Rp60.720 tetap, 2 berhasil dan 1 gagal, tidak meluap. | Lulus | [SAL-UI-430](#sal-ui-430) |
| SAL-UI-768 | Buka rincian pada 768×1024, detail pesanan dan filter riwayat. | Saldo Rp60.720, komisi Rp8.280, tanpa luapan. | 3 pesanan, Rp8.280 komisi, Rp60.720 tetap, 2 berhasil dan 1 gagal, tidak meluap. | Lulus | [SAL-UI-768](#sal-ui-768) |
| SAL-UI-1024 | Buka rincian pada 1024×768, detail pesanan dan filter riwayat. | Saldo Rp60.720, komisi Rp8.280, tanpa luapan. | 3 pesanan, Rp8.280 komisi, Rp60.720 tetap, 2 berhasil dan 1 gagal, tidak meluap. | Lulus | [SAL-UI-1024](#sal-ui-1024) |
| SAL-UI-1280 | Buka rincian pada 1280×800, detail pesanan dan filter riwayat. | Saldo Rp60.720, komisi Rp8.280, tanpa luapan. | 3 pesanan, Rp8.280 komisi, Rp60.720 tetap, 2 berhasil dan 1 gagal, tidak meluap. | Lulus | [SAL-UI-1280](#sal-ui-1280) |
| SAL-UI-1440 | Buka rincian pada 1440×900, detail pesanan dan filter riwayat. | Saldo Rp60.720, komisi Rp8.280, tanpa luapan. | 3 pesanan, Rp8.280 komisi, Rp60.720 tetap, 2 berhasil dan 1 gagal, tidak meluap. | Lulus | [SAL-UI-1440](#sal-ui-1440) |
| BUILD | Jalankan npm.cmd run build. | Build produksi selesai. | Build selesai dalam 947 ms. | Lulus | [BUILD](#build) |

## Riwayat pelaksanaan

Codex · 13 Desember 2026 WIB · Windows, Node v24.2.0, Chrome 159.0.8154.58, Playwright Core. Basis d4e1266 dengan perubahan lokal pada PartnerDashboard, PartnerPayouts, payouts, usePayouts dan tes. Waktu di bawah mengikuti jam eksekusi. Jam browser disetel ke Minggu 13 Desember pukul 11.00 WIB, kecuali PC-06 yang memakai Jumat 18 Desember pukul 10.15 WIB.

| Percobaan | Mulai browser | Hasil | Bukti |
| --- | --- | --- | --- |
| 1 | 18.41 WIB | 15 lulus termasuk dua uji logika dan build, PC-03 gagal di pemeriksaan dashboard | [Log awal](bukti/tahap-6c/results.json) |
| 2 | 18.42 WIB | PC-03 lulus setelah perbaikan skrip, filter `^PC-03$` | [Log ulang](bukti/tahap-6c/ulang-1/results.json) |

## Temuan dan uji ulang

**PC-03** — Jalankan simulasi berhasil, muat ulang saat transfer diproses lalu kembali ke dashboard. Skrip gagal dengan `page.innerText: Timeout 6000ms exceeded`. Skrip menganggap saldo selalu berada di elemen terakhir kartu. Setelah pencairan, elemen terakhir berisi notifikasi. Pemeriksaan baru memilih baris berlabel Saldo simulasi. Aplikasi tetap sama. Uji ulang memastikan saldo Rp0, pendapatan tetap Rp24.640, dan satu transfer Rp60.720.

![PC-03 sebelum koreksi skrip, riwayat berhasil pada 1280 × 800](bukti/tahap-6c/PC-03-berhasil.png)

## PC-01

`node --test tests/transfer.test.mjs` menghasilkan `✔ PC-01 • jadwal otomatis dan batas waktu`. Tidak ada transfer otomatis pada 09.59 atau 16.00 WIB. Pada 10.00 WIB satu transaksi dibuat. Pesanan tambahan baru memenuhi jadwal otomatis Jumat berikutnya.

## PC-02

Keluaran perintah yang sama mencatat `✔ PC-02 • saldo ditahan, gagal, coba ulang, tanpa duplikasi`, `tests 2`, `pass 2`, `fail 0`. Saat diproses saldo tersedia nol. Dana Rp60.720 pulih saat gagal, dan percobaan ulang tidak menyertakan pesanan tambahan Rp24.640.

## BUILD

`npm.cmd run build` menghasilkan `✓ built in 947ms`.

## Bukti visual

Ukuran menunjukkan viewport. Bukti mencakup halaman penuh dan komponen terkait. Filter gagal pada SAL-UI menampilkan transaksi contoh TRF. PC-04 menguji transaksi SIM yang dibuat melalui antarmuka.

### SAL-UI-320

![SAL-UI-320 320 × 568 · SAL-UI-320](bukti/tahap-6c/SAL-UI-320.png)

![SAL-UI-320 320 × 568 · SAL-UI-320-gagal](bukti/tahap-6c/SAL-UI-320-gagal.png)

### SAL-UI-375

![SAL-UI-375 375 × 667 · SAL-UI-375](bukti/tahap-6c/SAL-UI-375.png)

### SAL-UI-390

![SAL-UI-390 390 × 844 · SAL-UI-390](bukti/tahap-6c/SAL-UI-390.png)

### SAL-UI-430

![SAL-UI-430 430 × 932 · SAL-UI-430](bukti/tahap-6c/SAL-UI-430.png)

### SAL-UI-768

![SAL-UI-768 768 × 1024 · SAL-UI-768](bukti/tahap-6c/SAL-UI-768.png)

### SAL-UI-1024

![SAL-UI-1024 1024 × 768 · SAL-UI-1024](bukti/tahap-6c/SAL-UI-1024.png)

### SAL-UI-1280

![SAL-UI-1280 1280 × 800 · SAL-UI-1280](bukti/tahap-6c/SAL-UI-1280.png)

![SAL-UI-1280 1280 × 800 · SAL-UI-1280-gagal](bukti/tahap-6c/SAL-UI-1280-gagal.png)

### SAL-UI-1440

![SAL-UI-1440 1440 × 900 · SAL-UI-1440](bukti/tahap-6c/SAL-UI-1440.png)

### PC-03

![PC-03 1280 × 800 · PC-03-proses](bukti/tahap-6c/ulang-1/PC-03-proses.png)

![PC-03 1280 × 800 · PC-03-berhasil](bukti/tahap-6c/ulang-1/PC-03-berhasil.png)

![PC-03 1280 × 800 · PC-03-dashboard](bukti/tahap-6c/ulang-1/PC-03-dashboard.png)

### PC-04

![PC-04 320 × 568 · PC-04-gagal](bukti/tahap-6c/PC-04-gagal.png)

![PC-04 320 × 568 · PC-04-ulang](bukti/tahap-6c/PC-04-ulang.png)

### PC-05

![PC-05 390 × 844 · PC-05-tab-1](bukti/tahap-6c/PC-05-tab-1.png)

![PC-05 390 × 844 · PC-05-tab-2](bukti/tahap-6c/PC-05-tab-2.png)

### PC-06

![PC-06 768 × 1024 · PC-06](bukti/tahap-6c/PC-06.png)

### PC-07

![PC-07 375 × 667 · PC-07](bukti/tahap-6c/PC-07.png)

## Kesimpulan

Semua 16 kasus lulus pada hasil terakhir. Uji dua tab mencakup satu profil Chrome pada origin yang sama. Tidak ada pengujian perangkat fisik, akses lintas perangkat, penjadwalan server atau transaksi bank.
