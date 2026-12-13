# Penyelarasan registrasi dengan S&K bagian 1

**Status keseluruhan — Lulus**

| Total | Lulus | Gagal | Terhambat | Belum diuji |
| --- | --- | --- | --- | --- |
| 23 | 23 | 0 | 0 | 0 |

## Rencana

Periksa [persyaratan](../../analisis-syarat-ketentuan-mitra.md), tata letak [dua langkah registrasi](../../register-mitra.md), unggahan, risiko kehilangan draf atau aktivasi otomatis. Acuan 05e71bd dengan perubahan lokal pada RegisterAccount, RegisterUpload, RegisterAdditional dan [skrip Playwright](../../../tests/e2e/mitra.mjs). Gunakan Sari Contoh, PDF dan foto sintetis. Windows, Chrome desktop dengan simulasi viewport. Halaman ini menambahkan informasi baru, tanpa pembandingan piksel dengan desain lama.

Jalankan Vite pada localhost port 5173. Atur CHROMIUM_PATH ke Chrome dan QA_DIR ke direktori bukti baru. Jalankan `node tests/e2e/mitra.mjs "^(UI-[AB]-|SY-|TC-(01|06|08|19)$)"`.

## Kasus dan hasil terbaru

| ID | Langkah | Ekspektasi | Aktual | Status | Bukti |
| --- | --- | --- | --- | --- | --- |
| UI-A-320 | Buka langkah 1 pada 320x568. | Tanpa luapan, satu kolom. | Kartu 288 px, luapan 0 px, 1 kolom | Lulus | [UI-A-320](#ui-a-320) |
| UI-B-320 | Buka langkah 2 pada 320x568. | Tanpa luapan, satu kolom. | Kartu 288 px, luapan 0 px, 1 kolom | Lulus | [UI-B-320](#ui-b-320) |
| UI-A-375 | Buka langkah 1 pada 375x667. | Tanpa luapan, satu kolom. | Kartu 343 px, luapan 0 px, 1 kolom | Lulus | [UI-A-375](#ui-a-375) |
| UI-B-375 | Buka langkah 2 pada 375x667. | Tanpa luapan, satu kolom. | Kartu 343 px, luapan 0 px, 1 kolom | Lulus | [UI-B-375](#ui-b-375) |
| UI-A-390 | Buka langkah 1 pada 390x844. | Tanpa luapan, satu kolom. | Kartu 358 px, luapan 0 px, 1 kolom | Lulus | [UI-A-390](#ui-a-390) |
| UI-B-390 | Buka langkah 2 pada 390x844. | Tanpa luapan, satu kolom. | Kartu 358 px, luapan 0 px, 1 kolom | Lulus | [UI-B-390](#ui-b-390) |
| UI-A-430 | Buka langkah 1 pada 430x932. | Tanpa luapan, satu kolom. | Kartu 398 px, luapan 0 px, 1 kolom | Lulus | [UI-A-430](#ui-a-430) |
| UI-B-430 | Buka langkah 2 pada 430x932. | Tanpa luapan, satu kolom. | Kartu 398 px, luapan 0 px, 1 kolom | Lulus | [UI-B-430](#ui-b-430) |
| UI-A-768 | Buka langkah 1 pada 768x1024. | Tanpa luapan, satu kolom. | Kartu 677 px, luapan 0 px, 1 kolom | Lulus | [UI-A-768](#ui-a-768) |
| UI-B-768 | Buka langkah 2 pada 768x1024. | Tanpa luapan, satu kolom, pilihan kendaraan sejajar area. | Kartu 677 px, luapan 0 px, 1 kolom | Lulus | [UI-B-768](#ui-b-768) |
| UI-A-1024 | Buka langkah 1 pada 1024x768. | Tanpa luapan, dua kolom. | Kartu 527 px, luapan 0 px, 2 kolom | Lulus | [UI-A-1024](#ui-a-1024) |
| UI-B-1024 | Buka langkah 2 pada 1024x768. | Tanpa luapan, dua kolom, pilihan kendaraan sejajar area. | Kartu 527 px, luapan 0 px, 2 kolom | Lulus | [UI-B-1024](#ui-b-1024) |
| UI-A-1280 | Buka langkah 1 pada 1280x800. | Tanpa luapan, dua kolom. | Kartu 677 px, luapan 0 px, 2 kolom | Lulus | [UI-A-1280](#ui-a-1280) |
| UI-B-1280 | Buka langkah 2 pada 1280x800. | Tanpa luapan, dua kolom, pilihan kendaraan sejajar area. | Kartu 677 px, luapan 0 px, 2 kolom | Lulus | [UI-B-1280](#ui-b-1280) |
| UI-A-1440 | Buka langkah 1 pada 1440x900. | Tanpa luapan, dua kolom. | Kartu 677 px, luapan 0 px, 2 kolom | Lulus | [UI-A-1440](#ui-a-1440) |
| UI-B-1440 | Buka langkah 2 pada 1440x900. | Tanpa luapan, dua kolom, pilihan kendaraan sejajar area. | Kartu 677 px, luapan 0 px, 2 kolom | Lulus | [UI-B-1440](#ui-b-1440) |
| SY-01 | Periksa syarat awal, label identitas dan isian pada 375 px. | Usia, KTP, kendaraan dan rekening tampil sebelum nama. Hanya contoh KTP, tanpa permintaan tanggal lahir atau nomor rekening. | Empat syarat sebelum nama, unggah contoh KTP, enam isian lama. | Lulus | [SY-01](#sy-01) |
| SY-02 | Pada 320 px isi data, pilih Tidak, Ya, lalu Tidak. Buka S&K, kembali, kirim dan periksa profil demo. | Peringatan mengikuti jawaban. Pilihan bertahan dan profil menunggu verifikasi. | Peringatan dinamis, Tidak bertahan setelah S&K, status verifikasi. | Lulus | [SY-02](#sy-02) |
| TC-01 | Kirim akun kosong. | Enam pesan dan fokus ke nama. | 6 pesan, fokus di Nama Lengkap. | Lulus | [TC-01](#tc-01) |
| TC-06 | Unggah JPG palsu lalu PDF dan foto contoh. | Tolak JPG palsu dan tampilkan kedua pratinjau. | JPG palsu ditolak, halaman PDF terlukis di kanvas dan PNG tampil. | Lulus | [TC-06](#tc-06) |
| TC-08 | Kirim tanpa centang, baca S&K, kembali dan periksa akun. | Validasi dan draf tetap ada. | Posisi kembali dalam 1 px, validasi, alamat, 4 isian, PDF dan foto utuh. Belum dicentang. | Lulus | [TC-08](#tc-08) |
| TC-19 | Isi dengan keyboard, buka S&K, kembali lewat browser dan kirim. | Fokus dan centang pulih, pengiriman berhasil. | Kembali browser memulihkan fokus dan centang. Pengiriman dengan keyboard berhasil. | Lulus | [TC-19](#tc-19) |
| BUILD | Jalankan npm.cmd run build. | Build selesai. | Build selesai dalam 456 ms. | Lulus | [BUILD](#build) |

## Riwayat pelaksanaan

Codex · 13 Desember 2026 WIB · Windows, Node v24.2.0, Chrome 158.0.8127.108, revisi 05e71bd dengan perubahan lokal sesuai rencana. Setiap putaran mencakup 22 kasus browser dan satu build.

| Waktu | Hasil | Bukti |
| --- | --- | --- |
| 14.04 WIB | 23 lulus, ditemukan peluang perbaikan posisi pesan SY-02 | [Log awal](bukti/persyaratan/results.json) |
| 14.05 WIB | 23 lulus termasuk pemeriksaan posisi peringatan | [Log ulang](bukti/persyaratan/ulang-1/results.json) |

## Temuan dan uji ulang

SY-02 pada 320 × 568. Awalnya saat memilih Tidak, pesan muncul sesudah pilihan area. Pindahkan ke bawah pilihan kendaraan agar konteksnya jelas. Uji ulang memeriksa posisi pesan sebelum kolom area dan hubungannya dengan pilihan kendaraan melalui aria-describedby.

![SY-02 sebelum penyesuaian, 320 × 568](bukti/persyaratan/SY-02-kendaraan.png)

## Bukti visual

Ukuran berikut adalah viewport. Bukti mencakup halaman penuh dan potongan komponen. A menunjukkan langkah akun dan B menunjukkan data tambahan.

### SY-01

![SY-01 375x667 · SY-01](bukti/persyaratan/ulang-1/SY-01.png)

### SY-02

![SY-02 320x568 · SY-02-kendaraan](bukti/persyaratan/ulang-1/SY-02-kendaraan.png)

![SY-02 320x568 · SY-02-hasil](bukti/persyaratan/ulang-1/SY-02-hasil.png)

### UI-A-320

![UI-A-320 320x568 · UI-A-320](bukti/persyaratan/ulang-1/UI-A-320.png)

### UI-B-320

![UI-B-320 320x568 · UI-B-320](bukti/persyaratan/ulang-1/UI-B-320.png)

### UI-A-375

![UI-A-375 375x667 · UI-A-375](bukti/persyaratan/ulang-1/UI-A-375.png)

### UI-B-375

![UI-B-375 375x667 · UI-B-375](bukti/persyaratan/ulang-1/UI-B-375.png)

### UI-A-390

![UI-A-390 390x844 · UI-A-390](bukti/persyaratan/ulang-1/UI-A-390.png)

### UI-B-390

![UI-B-390 390x844 · UI-B-390](bukti/persyaratan/ulang-1/UI-B-390.png)

### UI-A-430

![UI-A-430 430x932 · UI-A-430](bukti/persyaratan/ulang-1/UI-A-430.png)

### UI-B-430

![UI-B-430 430x932 · UI-B-430](bukti/persyaratan/ulang-1/UI-B-430.png)

### UI-A-768

![UI-A-768 768x1024 · UI-A-768](bukti/persyaratan/ulang-1/UI-A-768.png)

### UI-B-768

![UI-B-768 768x1024 · UI-B-768](bukti/persyaratan/ulang-1/UI-B-768.png)

### UI-A-1024

![UI-A-1024 1024x768 · UI-A-1024](bukti/persyaratan/ulang-1/UI-A-1024.png)

### UI-B-1024

![UI-B-1024 1024x768 · UI-B-1024](bukti/persyaratan/ulang-1/UI-B-1024.png)

### UI-A-1280

![UI-A-1280 1280x800 · UI-A-1280](bukti/persyaratan/ulang-1/UI-A-1280.png)

### UI-B-1280

![UI-B-1280 1280x800 · UI-B-1280](bukti/persyaratan/ulang-1/UI-B-1280.png)

### UI-A-1440

![UI-A-1440 1440x900 · UI-A-1440](bukti/persyaratan/ulang-1/UI-A-1440.png)

### UI-B-1440

![UI-B-1440 1440x900 · UI-B-1440](bukti/persyaratan/ulang-1/UI-B-1440.png)

### TC-01

![TC-01 375x667 · TC-01](bukti/persyaratan/ulang-1/TC-01.png)

### TC-06

![TC-06 375x667 · TC-06-ditolak](bukti/persyaratan/ulang-1/TC-06-ditolak.png)

![TC-06 375x667 · TC-06-valid](bukti/persyaratan/ulang-1/TC-06-valid.png)

### TC-08

![TC-08 375x667 · TC-08-syarat](bukti/persyaratan/ulang-1/TC-08-syarat.png)

![TC-08 375x667 · TC-08](bukti/persyaratan/ulang-1/TC-08.png)

![TC-08 375x667 · TC-08-akun](bukti/persyaratan/ulang-1/TC-08-akun.png)

### TC-19

![TC-19 375x667 · TC-19-fokus](bukti/persyaratan/ulang-1/TC-19-fokus.png)

![TC-19 375x667 · TC-19-kembali](bukti/persyaratan/ulang-1/TC-19-kembali.png)

![TC-19 375x667 · TC-19-hasil](bukti/persyaratan/ulang-1/TC-19-hasil.png)

### BUILD

Perintah `npm.cmd run build` menghasilkan `✓ built in 457ms` pada putaran pertama dan `✓ built in 456ms` setelah perubahan posisi peringatan.

## Kesimpulan

Seluruh 23 kasus lulus. Pengujian mengonfirmasi antarmuka dan status profil demo saat dikirim. Pengujian tidak mencakup perangkat fisik, pemeriksaan usia, keaslian KTP, kepemilikan rekening atau keputusan aktivasi oleh HR.
