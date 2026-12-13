# Tahap 9 — Pengujian akhir registrasi Mitra

**Belum diuji.** Dokumen ini disiapkan sebelum pelaksanaan. Hasil uji pengembangan sebelumnya tidak dihitung di sini.

| Cakupan | Total | Lulus | Gagal | Terhambat | Belum diuji |
| --- | --- | --- | --- | --- | --- |
| Tampilan | 32 | 0 | 0 | 0 | 32 |
| Fungsi, integrasi, aksesibilitas, perangkat dan build | 22 | 0 | 0 | 0 | 22 |
| **Total** | **54** | **0** | **0** | **0** | **54** |

## Persiapan

- Acuan awal kode `6a3508a`. Catat revisi aktual di setiap sesi. Gunakan [panduan pendaftaran](../../register-mitra.md) dan [panduan login](../../login.md).
- Jalankan `npm run dev`. Gunakan konteks browser bersih untuk tiap skenario independen. Buka `/mitra/register` dan `/hr/login` dalam dua tab pada origin yang sama. Masuk sebagai HR dengan akun demo.
- Gunakan nama calon fiktif, email unik di domain `.test`, nomor contoh, satu PNG dan satu PDF contoh. Pilih Cilandak. Isi semua kolom lain secara valid saat menguji satu kesalahan. Jangan memuat ulang tab sebelum uji login atau duplikasi.
- Gunakan Playwright dan Chromium untuk simulasi layar. Catat perangkat fisik dan sistem operasi secara terpisah untuk TC-20 dan TC-21. Jika perangkat tidak tersedia, catat hambatannya.
- Tujuan utama adalah memastikan draf tidak hilang, hasil sesuai data, profil hanya dibuat sekali dan akses mengikuti keputusan HR. Pengiriman pesan dan autentikasi produksi di luar cakupan.

## Pemeriksaan visual

A = Data Mitra, B = Data Tambahan, C = Berhasil, D = Gagal. Untuk A buka halaman awal. Untuk B lengkapi A. Untuk C kirim B dengan data valid. Untuk D gunakan pendaftaran baru dan centang simulasi gagal. Ulangi di setiap ukuran.

Bandingkan desktop 1280 px dengan SVG asli dan ukuran lain dengan [spesifikasi responsif](../../register-mitra.md). Periksa hierarki, jarak, ikon, pemenggalan label, keselarasan tombol, konten yang terpotong dan gulir horizontal. Ukur padding tombol login sesuai [arsip UI-01](tombol-login.md). Simpan screenshot halaman penuh setiap kasus dan potongan detail jika ditemukan masalah.

| ID | Layar | Ukuran CSS | Hasil aktual | Status | Bukti |
| --- | --- | --- | --- | --- | --- |
| UI-A-320 | A | 320×568 | — | Belum diuji | — |
| UI-B-320 | B | 320×568 | — | Belum diuji | — |
| UI-C-320 | C | 320×568 | — | Belum diuji | — |
| UI-D-320 | D | 320×568 | — | Belum diuji | — |
| UI-A-375 | A | 375×667 | — | Belum diuji | — |
| UI-B-375 | B | 375×667 | — | Belum diuji | — |
| UI-C-375 | C | 375×667 | — | Belum diuji | — |
| UI-D-375 | D | 375×667 | — | Belum diuji | — |
| UI-A-390 | A | 390×844 | — | Belum diuji | — |
| UI-B-390 | B | 390×844 | — | Belum diuji | — |
| UI-C-390 | C | 390×844 | — | Belum diuji | — |
| UI-D-390 | D | 390×844 | — | Belum diuji | — |
| UI-A-430 | A | 430×932 | — | Belum diuji | — |
| UI-B-430 | B | 430×932 | — | Belum diuji | — |
| UI-C-430 | C | 430×932 | — | Belum diuji | — |
| UI-D-430 | D | 430×932 | — | Belum diuji | — |
| UI-A-768 | A | 768×1024 | — | Belum diuji | — |
| UI-B-768 | B | 768×1024 | — | Belum diuji | — |
| UI-C-768 | C | 768×1024 | — | Belum diuji | — |
| UI-D-768 | D | 768×1024 | — | Belum diuji | — |
| UI-A-1024 | A | 1024×768 | — | Belum diuji | — |
| UI-B-1024 | B | 1024×768 | — | Belum diuji | — |
| UI-C-1024 | C | 1024×768 | — | Belum diuji | — |
| UI-D-1024 | D | 1024×768 | — | Belum diuji | — |
| UI-A-1280 | A | 1280×800 | — | Belum diuji | — |
| UI-B-1280 | B | 1280×800 | — | Belum diuji | — |
| UI-C-1280 | C | 1280×800 | — | Belum diuji | — |
| UI-D-1280 | D | 1280×800 | — | Belum diuji | — |
| UI-A-1440 | A | 1440×900 | — | Belum diuji | — |
| UI-B-1440 | B | 1440×900 | — | Belum diuji | — |
| UI-C-1440 | C | 1440×900 | — | Belum diuji | — |
| UI-D-1440 | D | 1440×900 | — | Belum diuji | — |

## Skenario lain

| ID | Langkah | Hasil yang diharapkan | Hasil aktual | Status | Bukti |
| --- | --- | --- | --- | --- | --- |
| TC-01 | Klik Selanjutnya dengan formulir kosong. | Enam pesan muncul dan fokus berpindah ke nama. | — | Belum diuji | — |
| TC-02 | Isi email dengan `demo@`, lalu lanjutkan. | Kolom email menunjukkan kesalahan dan langkah tetap 1. | — | Belum diuji | — |
| TC-03 | Masukkan `123` untuk WhatsApp, lalu lanjutkan. | Nomor ditolak dan contoh format ditampilkan. | — | Belum diuji | — |
| TC-04 | Gunakan kata sandi contoh tujuh karakter. | Pesan minimal delapan karakter muncul. | — | Belum diuji | — |
| TC-05 | Pilih gambar lebih dari 5 MB lalu ganti dengan PNG valid. | Berkas pertama ditolak, gambar pengganti tampil. | — | Belum diuji | — |
| TC-06 | Pilih teks yang diubah namanya menjadi JPG, lalu pilih PDF valid dan selfie PNG. | Berkas palsu ditolak. Pratinjau PDF dan gambar tersedia. | — | Belum diuji | — |
| TC-07 | Isi kedua langkah, kembali ke langkah pertama, lalu lanjutkan. | Isian, berkas, kapasitas dan alamat tetap sama. | — | Belum diuji | — |
| TC-08 | Kirim tanpa persetujuan, lalu buka dan tutup syarat. | Pengiriman tertahan, pesan terlihat, draf utuh. | — | Belum diuji | — |
| TC-09 | Kirim formulir lengkap tanpa simulasi gagal. | Ringkasan cocok dengan draf, tanpa kata sandi atau berkas. HR melihat satu profil menunggu verifikasi. | — | Belum diuji | — |
| TC-10 | Centang simulasi gagal dan kirim. | Layar gagal tampil. Antrean HR tidak bertambah. | — | Belum diuji | — |
| TC-11 | Dari layar gagal, edit nama dan kirim kembali. | Ringkasan dan profil HR memakai nama baru. | — | Belum diuji | — |
| TC-12 | Ulangi TC-10 dengan data baru, klik ganda Coba Kirim Ulang. | Tombol terkunci selama proses. Hanya satu profil baru di HR. | — | Belum diuji | — |
| TC-13 | Di tab yang sama setelah TC-09, kembali ke login dan daftar dengan email sama dalam huruf kapital. | Email ditolak sebagai duplikat. | — | Belum diuji | — |
| TC-14 | Ulangi pendaftaran memakai nomor sama dalam format +62 dan spasi. | Nomor ditolak sebagai duplikat. | — | Belum diuji | — |
| TC-15 | Login lewat email pendaftar. HR menyetujui training. Centang semua materi, selesaikan dan buka dashboard. | Awalnya menunggu verifikasi. Setelah training HR melihat Aktif dan dashboard menyapa nama pendaftar. | — | Belum diuji | — |
| TC-16 | HR meminta revisi dengan catatan. Mitra memperbarui pengalaman lalu mengirim ulang. | Catatan terlihat, pengalaman berubah di HR dan status kembali menunggu verifikasi. | — | Belum diuji | — |
| TC-17 | Masuk dengan OTP demo nomor terdaftar. HR menolak dengan catatan. | Profil sesuai, alasan terlihat, dashboard operasional tidak terbuka. | — | Belum diuji | — |
| TC-18 | Blokir penyimpanan situs untuk pengujian. Kirim, pulihkan izin, lalu coba lagi. | Pesan penyimpanan tampil. Draf dapat dikirim ulang dan HR menerima satu profil. | — | Belum diuji | — |
| TC-19 | Gunakan Tab, Shift+Tab, Enter, panah dan Escape pada formulir serta dialog. | Fokus terlihat, urutan logis, pilihan dan dialog dapat dioperasikan tanpa mouse. | — | Belum diuji | — |
| TC-20 | Di ponsel fisik, isi alamat dengan keyboard terbuka, putar layar dan lanjutkan. | Isian utuh, kolom dan tombol dapat dijangkau. | — | Belum diuji | — |
| TC-21 | Di ponsel fisik, tolak kamera, batalkan pemilihan lalu pilih gambar contoh bernama panjang. | Pemilih berkas tetap tersedia, nama membungkus dan tombol dapat dijangkau. | — | Belum diuji | — |
| TC-22 | Jalankan `npm run build` dari akar proyek. | Proses selesai dengan kode 0. Simpan keluaran build. | — | Belum diuji | — |

## Riwayat pelaksanaan

| ID dan percobaan | Waktu dan penguji | Revisi dan lingkungan aktual | Hasil aktual dan status | Bukti |
| --- | --- | --- | --- | --- |
| — | — | — | — | — |

## Bukti

Simpan gambar di `bukti/tahap-9/`. Tampilkan gambar di bagian ini atau di galeri Markdown yang ditautkan dari setiap baris. Tambahkan keluaran terukur dan log build sesuai [standar proyek](../README.md).

## Temuan dan uji ulang

| ID bug dan kasus | Dampak dan reproduksi | Bukti awal | Perbaikan | Hasil dan bukti uji ulang |
| --- | --- | --- | --- | --- |
| — | — | — | — | — |

## Kesimpulan

Menunggu pelaksanaan. Belum ada keputusan kelulusan Tahap 9.
