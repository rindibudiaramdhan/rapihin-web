# Pengujian halaman S&K dan registrasi Mitra

**Status keseluruhan — Lulus setelah uji ulang**

| Total | Lulus | Gagal | Terhambat | Belum diuji |
| --- | --- | --- | --- | --- |
| 11 | 11 | 0 | 0 | 0 |

## Rencana

Verifikasi [desain S&K](../../analisis-syarat-ketentuan-mitra.md) 1280 × 3262, adaptasi layar dan risiko hilangnya draf atau persetujuan otomatis. Target 7dc9b39 dengan perubahan lokal. Gunakan Windows, Chrome dengan viewport simulasi, data Sari Contoh, PDF dan PNG sintetis. Jalankan server Vite lalu [skrip](../../../tests/e2e/mitra.mjs) dengan QA_URL, CHROMIUM_PATH dan QA_DIR diatur sesuai lingkungan.

`npm run test:mitra -- "^(SK-|TC-08$|TC-19$)"`

## Kasus dan hasil terbaru

| ID | Langkah | Harapan | Aktual | Status | Bukti |
| --- | --- | --- | --- | --- | --- |
| SK-320 | Buka tautan langsung pada 320x568, buka daftar isi dan pilih lima bagian dengan Enter. Coba bantuan dan kembali lewat tombol atas. | Tanpa luapan, lima sorotan tepat, bantuan demo, kembali ke langkah 1. | Isi 288 px, luapan 0 px, 5 tautan dan sorotan, bantuan dan langkah 1. | Lulus | [SK-320](#sk-320) |
| SK-375 | Buka tautan langsung pada 375x667, buka daftar isi dan pilih lima bagian dengan Enter. Coba bantuan dan kembali lewat tombol atas. | Tanpa luapan, lima sorotan tepat, bantuan demo, kembali ke langkah 1. | Isi 343 px, luapan 0 px, 5 tautan dan sorotan, bantuan dan langkah 1. | Lulus | [SK-375](#sk-375) |
| SK-390 | Buka tautan langsung pada 390x844, buka daftar isi dan pilih lima bagian dengan Enter. Coba bantuan dan kembali lewat tombol atas. | Tanpa luapan, lima sorotan tepat, bantuan demo, kembali ke langkah 1. | Isi 358 px, luapan 0 px, 5 tautan dan sorotan, bantuan dan langkah 1. | Lulus | [SK-390](#sk-390) |
| SK-430 | Buka tautan langsung pada 430x932, buka daftar isi dan pilih lima bagian dengan Enter. Coba bantuan dan kembali lewat tombol atas. | Tanpa luapan, lima sorotan tepat, bantuan demo, kembali ke langkah 1. | Isi 398 px, luapan 0 px, 5 tautan dan sorotan, bantuan dan langkah 1. | Lulus | [SK-430](#sk-430) |
| SK-768 | Buka tautan langsung pada 768x1024, buka daftar isi dan pilih lima bagian dengan Enter. Coba bantuan dan kembali lewat tombol atas. | Tanpa luapan, lima sorotan tepat, bantuan demo, kembali ke langkah 1. | Isi 720 px, luapan 0 px, 5 tautan dan sorotan, bantuan dan langkah 1. | Lulus | [SK-768](#sk-768) |
| SK-1024 | Buka tautan langsung pada 1024x768, buka daftar isi dan pilih lima bagian dengan Enter. Coba bantuan dan kembali lewat tombol atas. | Tanpa luapan, lima sorotan tepat, bantuan demo, kembali ke langkah 1. | Isi 638 px, luapan 0 px, 5 tautan dan sorotan, bantuan dan langkah 1. | Lulus | [SK-1024](#sk-1024) |
| SK-1280 | Buka tautan langsung pada 1280x800, buka daftar isi dan pilih lima bagian dengan Enter. Coba bantuan dan kembali lewat tombol atas. | Tanpa luapan, lima sorotan tepat, bantuan demo, kembali ke langkah 1. | Isi 811 px, luapan 0 px, 5 tautan dan sorotan, bantuan dan langkah 1. | Lulus | [SK-1280](#sk-1280) |
| SK-1440 | Buka tautan langsung pada 1440x900, buka daftar isi dan pilih lima bagian dengan Enter. Coba bantuan dan kembali lewat tombol atas. | Tanpa luapan, lima sorotan tepat, bantuan demo, kembali ke langkah 1. | Isi 811 px, luapan 0 px, 5 tautan dan sorotan, bantuan dan langkah 1. | Lulus | [SK-1440](#sk-1440) |
| TC-08 | Isi data, PDF, foto dan alamat. Kirim tanpa centang, baca syarat, tekan tombol bawah lalu periksa kedua langkah. | Validasi tetap terlihat, posisi dan data utuh, belum dicentang. | Posisi kembali dalam 1 px, validasi, alamat, 4 isian, PDF dan foto utuh. Belum dicentang. | Lulus | [TC-08](#tc-08) |
| TC-19 | Isi dengan keyboard, centang, buka dokumen, gunakan Kembali browser dan kirim. | Fokus dan centang kembali, hasil berhasil. | Kembali browser memulihkan fokus dan centang. Pengiriman dengan keyboard berhasil. | Lulus | [TC-19](#tc-19) |
| BUILD | Jalankan npm run build. | Build produksi selesai. | Build Vite selesai dalam 470 ms. | Lulus | [BUILD](#build) |

## Riwayat pelaksanaan

Codex · 13 Desember 2026 WIB · Windows, Node 24.2.0, Chrome 158.0.8127.108, Playwright Core. Kedua putaran menggunakan 7dc9b39 dengan perubahan lokal pada halaman S&K, registrasi, judul halaman dan tes. Server Vite sudah aktif di localhost port 5173. Skrip dijalankan langsung menggunakan Node dengan filter di atas.

| Percobaan | Hasil | Bukti |
| --- | --- | --- |
| 13.32 WIB | 10 lulus termasuk build, TC-19 gagal pada pemeriksaan fokus | [Log pertama](bukti/syarat/results.json) |
| 13.33 WIB | Seluruh 11 kasus lulus setelah menunggu tampilan formulir pulih | [Log uji ulang](bukti/syarat/ulang-1/results.json) |

## Temuan dan uji ulang

**TC-19** — Setelah Enter membuka S&K dan pengguna kembali melalui browser, centang bertahan tetapi fokus tidak berada di pemicu. Pemeriksaan pada baris 274 gagal. Pemulihan fokus kini menunggu satu siklus pembaruan Vue agar formulir terlihat. Uji ulang memastikan Tab berikutnya menuju tombol kirim dan Enter menampilkan hasil.

![TC-19 kondisi awal setelah kembali pada 375x667](bukti/syarat/TC-19-kembali.png)

## Bukti visual

Pada 1280 px kolom isi selebar 811 px dan panel kanan 389 px. Di layar kecil kartu tersusun vertikal dan daftar isi dapat dibuka. Screenshot memperlihatkan daftar isi terbuka. Ukuran di bawah adalah viewport sebelum pengambilan gambar halaman penuh atau potongan komponen.

### SK-320

![SK-320 320x568 · SK-320](bukti/syarat/ulang-1/SK-320.png)

### SK-375

![SK-375 375x667 · SK-375](bukti/syarat/ulang-1/SK-375.png)

### SK-390

![SK-390 390x844 · SK-390](bukti/syarat/ulang-1/SK-390.png)

### SK-430

![SK-430 430x932 · SK-430](bukti/syarat/ulang-1/SK-430.png)

### SK-768

![SK-768 768x1024 · SK-768](bukti/syarat/ulang-1/SK-768.png)

### SK-1024

![SK-1024 1024x768 · SK-1024](bukti/syarat/ulang-1/SK-1024.png)

### SK-1280

![SK-1280 1280x800 · SK-1280](bukti/syarat/ulang-1/SK-1280.png)

### SK-1440

![SK-1440 1440x900 · SK-1440](bukti/syarat/ulang-1/SK-1440.png)

### TC-08

![TC-08 375x667 · TC-08-syarat](bukti/syarat/ulang-1/TC-08-syarat.png)

![TC-08 375x667 · TC-08](bukti/syarat/ulang-1/TC-08.png)

![TC-08 375x667 · TC-08-akun](bukti/syarat/ulang-1/TC-08-akun.png)

### TC-19

![TC-19 375x667 · TC-19-fokus](bukti/syarat/ulang-1/TC-19-fokus.png)

![TC-19 375x667 · TC-19-kembali](bukti/syarat/ulang-1/TC-19-kembali.png)

![TC-19 375x667 · TC-19-hasil](bukti/syarat/ulang-1/TC-19-hasil.png)

### BUILD

Keluaran akhir `npm.cmd run build` pada kedua percobaan berturut-turut adalah `✓ built in 708ms` dan `✓ built in 470ms`.

## Kesimpulan

Sebelas kasus lulus dalam cakupan simulasi Chrome. Perangkat fisik dan pengiriman pesan WhatsApp tidak diuji. Draf formulir berlaku selama komponen registrasi tetap terbuka. Muat ulang menghapus draf. Tanggal dan isi dokumen mengikuti rancangan dan masih menunggu keputusan bisnis.
