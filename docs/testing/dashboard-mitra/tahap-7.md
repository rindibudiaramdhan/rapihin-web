# Tahap 7 · Pengujian menyeluruh Mitra

**Status keseluruhan — Lulus**

| Total | Lulus | Gagal | Terhambat | Belum diuji |
| --- | --- | --- | --- | --- |
| 116 | 116 | 0 | 0 | 0 |

## Hasil perjalanan Mitra

Kedua akun berhasil melewati verifikasi HR dan pelatihan. Setiap pengujian memakai penyimpanan terpisah sehingga nomor pesanan baru sama, RPH-1049. Riwayat pelanggan dan Mitra cocok di setiap perjalanan. Setelah muat ulang, pesanan muncul sekali pada bukti transfer yang berhasil dan saldo tersedia tetap Rp0.

| Kasus | Status yang cocok | Berat akhir | Tagihan pelanggan | Tambahan bersih Mitra | Pencairan simulasi |
| --- | --- | --- | --- | --- | --- |
| E2E-01 · Desktop | 10 | 4 kg | Rp38.000 | Rp24.640 | Rp85.360 |
| E2E-02 · Mobile | 12 | 2 kg | Rp24.000 | Rp12.320 | Rp73.040 |

**Batas prototipe** — Akun baru langsung melihat saldo demo Rp60.720 dari tiga pesanan contoh. Angka pencairan di atas mencakup saldo tersebut. Uji ini memverifikasi tambahan bersih pesanan baru dan pencegahan transfer ganda. Pemisahan saldo antar-Mitra, kamera ponsel fisik dan transfer bank nyata belum terverifikasi.

## Bukti visual

Pada E2E-02, saldo kembali setelah transfer pertama gagal. Percobaan kedua berhasil satu kali.

| Saldo pulih | Riwayat setelah dicoba ulang |
| --- | --- |
| ![Saldo kembali](bukti/tahap-7/perjalanan/E2E-02-pulih.png) | ![Riwayat dua percobaan](bukti/tahap-7/perjalanan/E2E-02-transfer.png) |

Setiap galeri memuat ukuran layar, waktu, hasil aktual, status serta gambar per kasus.

| Galeri | Kasus unik lulus | Gambar |
| --- | ---: | ---: |
| [Dari pendaftaran hingga pencairan](tahap-7-perjalanan.md) | 2 | 34 |
| [Tampilan registrasi](tahap-7-tampilan.md) | 32 | 32 |
| [Validasi registrasi dan akses HR](tahap-7-registrasi.md) | 19 | 41 |
| [Kamera dan simulasi perangkat](tahap-7-kamera.md) | 8 | 13 |
| [Persyaratan dan S&K](tahap-7-syarat.md) | 10 | 11 |
| [Dashboard Mitra](tahap-7-dashboard.md) | 12 | 19 |
| [Pesanan lintas tab](tahap-7-pesanan.md) | 3 | 26 |
| [Pendapatan dan saldo](tahap-7-saldo.md) | 18 | 31 |
| [Simulasi pencairan](tahap-7-pencairan.md) | 5 | 9 |

## Rencana

Target 5da0082 dengan skrip dan dokumentasi lokal tahap 7. Pastikan akun yang mendaftar melewati verifikasi dan pelatihan, pesanan baru dilacak dengan ID yang sama sampai pencairan, dan revisi, penimbangan ulang atau kegagalan tidak menggandakan profil, pendapatan, atau transfer. Data fiktif Sari Contoh, berkas PDF dan foto sintetis, pelanggan demo dan Bank Demo. Saldo awal bersama Rp60.720 terdiri dari tiga pesanan. Gunakan Windows, Chrome desktop dengan viewport simulasi dan profil terisolasi per kasus.

| ID dan jumlah | Langkah | Hasil yang diharapkan |
| --- | --- | --- |
| E2E-01 · 1 | 1280×800. Isi dua langkah, baca S&K, centang, masuk, minta HR menyetujui, tuntaskan training. Buat pesanan baru 3 kg dari tab pelanggan, terima, jemput, timbang 4 kg, setujui, bayar, setrika, antar, catat penerima. Cairkan lalu muat ulang. | Satu profil aktif, Rp38.000 tagihan, Rp24.640 tambahan bersih, Rp85.360 terkirim sekali, saldo Rp0. |
| E2E-02 · 1 | 375×667, HR 1280×800. Ulangi perjalanan dengan revisi HR, timbang ulang menjadi 2 kg, gagal bayar lalu coba lagi, simulasi gagal cair dan ulangi. | Rp24.000 tagihan. Rp12.320 menambah saldo setelah serah terima. Rp73.040 pulih saat gagal dan berhasil sekali setelah dicoba ulang. |
| UI-A sampai D · 32 | Buka kedua langkah dan kedua hasil registrasi pada 8 ukuran. | Tidak meluap, posisi dan jumlah kolom sesuai [acuan registrasi](../../register-mitra.md). |
| TC-01 sampai 19 · 19 | Jalankan validasi, kegagalan, revisi, HR dan keyboard sesuai [rencana registrasi](../register-mitra/tahap-9.md). | Status, fokus, pembatasan akses dan data sesuai setiap kasus. |
| CAM-01 sampai 06, SIM-20 dan 21 · 8 | Uji [kamera sintetis](../register-mitra/kamera.md), penolakan, rotasi dan berkas. | Kamera berhenti, alternatif unggah dan draf berfungsi. |
| SK dan SY · 10 | Buka [S&K](../register-mitra/syarat.md) di delapan ukuran dan uji [persyaratan](../register-mitra/persyaratan.md). | Navigasi kembali dan data tetap benar. |
| DM · 12 | Ulangi [dashboard](tahap-4.md) di delapan ukuran dan empat alur. | Tata letak, tawaran, alamat, profil, saldo dan tindakan sesuai status. |
| AL-01 sampai 03 · 3 | Ulangi [dua tab](tahap-5.md), termasuk perubahan bersamaan. | Status sama, harga dan pendapatan sesuai rumus tahap 6A. |
| FIN-10 · 8 | Bandingkan nominal [rincian](tahap-6a.md) dengan kartu pada delapan ukuran. | Komisi 12% atas jasa, saldo Rp60.720 bertahan setelah muat ulang. |
| SAL-UI, SAL-03 dan 04 · 10 | Ulangi [riwayat](tahap-6b.md), filter, daftar kosong dan perubahan lintas tab. | Rincian sesuai dan tanpa duplikasi. |
| PC-03 sampai 07 · 5 | Ulangi [pencairan](tahap-6c.md) saat berhasil, gagal, bersamaan, Jumat dan penyimpanan diblokir. | Satu hasil per percobaan dan saldo konsisten. |
| FIN, SAL, PC masing-masing 01 dan 02 · 6 | Jalankan enam uji logika Node. | Pembulatan, saldo, waktu dan pencegahan duplikasi sesuai tahap 6. |
| BUILD · 1 | Jalankan build Vite. | Proses selesai dengan kode 0. |

Ukuran regresi 320×568, 375×667, 390×844, 430×932, 768×1024, 1024×768, 1280×800 dan 1440×900. TC-20 dan TC-21 pada ponsel fisik di luar cakupan otomatis dan tetap belum terverifikasi. SIM-20 dan SIM-21 hanya simulasi.

## Cara mengulang

Jalankan Vite di localhost port 5173 dengan dependensi proyek tersedia. Atur CHROMIUM_PATH ke Chrome dan QA_DIR ke direktori bukti baru per eksekusi. Jalankan [skrip Mitra](../../../tests/e2e/mitra.mjs) dengan `node tests/e2e/mitra.mjs`. Gunakan filter `"^E2E-"` untuk [dua perjalanan lintas peran](../../../tests/e2e/journey.mjs). Jalankan juga `node --test tests/income.test.mjs tests/payouts.test.mjs tests/transfer.test.mjs` dan `npm.cmd run build`.

## Riwayat pelaksanaan

Codex menjalankan pengujian otomatis pada 13 Desember 2026 WIB, Windows, Chrome 159.0.8154.58 melalui Playwright Core dan Node v24.2.0. Revisi 5da0082 dengan perubahan lokal pada skrip uji dan dokumentasi. Jam aplikasi untuk dua perjalanan disimulasikan pukul 11.00 WIB.

- [Regresi](bukti/tahap-7/regresi/results.json) dimulai pukul 19.48 WIB. Seluruh 107 skenario browser lulus.
- [Perjalanan dan uji ulang](bukti/tahap-7/perjalanan/results.json) dimulai pukul 19.49 WIB. E2E-01 dan E2E-02 lulus. AL-01 dan AL-02 kembali lulus setelah [skrip pesanan](../../../tests/e2e/order-flow.mjs) disesuaikan untuk menerima pesanan baru. Dua pengulangan ini dihitung sekali per ID.
- Tidak ada kegagalan pengujian. Penolakan pembayaran dan kegagalan pencairan merupakan kondisi yang sengaja dipicu pada E2E-02.

### Uji logika dan build

Keluaran disaring dari eksekusi pada revisi yang sama. Enam kasus logika dan satu build lulus.

```text
node --test tests/income.test.mjs tests/payouts.test.mjs tests/transfer.test.mjs
✔ FIN-01 • 12% dari biaya jasa, komisi dibulatkan sekali per pesanan
✔ FIN-02 • dua tarif, minimum 1 kg, pecahan dan rekonsiliasi
✔ SAL-01 • jadwal Jumat berdasarkan WIB
✔ SAL-02 • saldo, pengecualian transaksi dan komisi per pesanan
✔ PC-01 • jadwal otomatis dan batas waktu
✔ PC-02 • saldo ditahan, gagal, coba ulang, tanpa duplikasi
tests 6
pass 6
fail 0
duration_ms 119.8617

npm.cmd run build
✓ built in 501ms
exit code 0
```
