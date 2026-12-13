# Tahap 9 — Hasil pengujian registrasi Mitra

**52 dari 54 kasus lulus. Dua kasus masih terhambat karena tidak ada ponsel fisik yang terhubung.** Satu masalah pratinjau PDF ditemukan dan diperbaiki. TC-06 lulus pada uji ulang.

[32 tampilan](galeri-visual.md) · [Bukti alur dan HR](galeri-fungsi.md) · [Perbaikan PDF](#perbaikan-pdf) · [Log build](bukti/tahap-9/TC-22.txt) · [Cara mengulang](../../../tests/e2e/README.md)

| Cakupan | Total | Lulus | Gagal | Terhambat | Belum diuji |
| --- | --- | --- | --- | --- | --- |
| Tampilan | 32 | 32 | 0 | 0 | 0 |
| Fungsi, integrasi, aksesibilitas, perangkat dan build | 22 | 20 | 0 | 2 | 0 |
| **Total** | **54** | **52** | **0** | **2** | **0** |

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
| UI-A-320 | A | 320×568 | Kartu 288 px, luapan 0 px, 1 kolom | Lulus | [Bukti](galeri-visual.md#ui-a-320) |
| UI-B-320 | B | 320×568 | Kartu 288 px, luapan 0 px, 1 kolom | Lulus | [Bukti](galeri-visual.md#ui-b-320) |
| UI-C-320 | C | 320×568 | Kartu 288 px, luapan 0 px, padding 16px/16px | Lulus | [Bukti](galeri-visual.md#ui-c-320) |
| UI-D-320 | D | 320×568 | Kartu 288 px, luapan 0 px | Lulus | [Bukti](galeri-visual.md#ui-d-320) |
| UI-A-375 | A | 375×667 | Kartu 343 px, luapan 0 px, 1 kolom | Lulus | [Bukti](galeri-visual.md#ui-a-375) |
| UI-B-375 | B | 375×667 | Kartu 343 px, luapan 0 px, 1 kolom | Lulus | [Bukti](galeri-visual.md#ui-b-375) |
| UI-C-375 | C | 375×667 | Kartu 343 px, luapan 0 px, padding 16px/16px | Lulus | [Bukti](galeri-visual.md#ui-c-375) |
| UI-D-375 | D | 375×667 | Kartu 343 px, luapan 0 px | Lulus | [Bukti](galeri-visual.md#ui-d-375) |
| UI-A-390 | A | 390×844 | Kartu 358 px, luapan 0 px, 1 kolom | Lulus | [Bukti](galeri-visual.md#ui-a-390) |
| UI-B-390 | B | 390×844 | Kartu 358 px, luapan 0 px, 1 kolom | Lulus | [Bukti](galeri-visual.md#ui-b-390) |
| UI-C-390 | C | 390×844 | Kartu 358 px, luapan 0 px, padding 16px/16px | Lulus | [Bukti](galeri-visual.md#ui-c-390) |
| UI-D-390 | D | 390×844 | Kartu 358 px, luapan 0 px | Lulus | [Bukti](galeri-visual.md#ui-d-390) |
| UI-A-430 | A | 430×932 | Kartu 398 px, luapan 0 px, 1 kolom | Lulus | [Bukti](galeri-visual.md#ui-a-430) |
| UI-B-430 | B | 430×932 | Kartu 398 px, luapan 0 px, 1 kolom | Lulus | [Bukti](galeri-visual.md#ui-b-430) |
| UI-C-430 | C | 430×932 | Kartu 398 px, luapan 0 px, padding 16px/16px | Lulus | [Bukti](galeri-visual.md#ui-c-430) |
| UI-D-430 | D | 430×932 | Kartu 398 px, luapan 0 px | Lulus | [Bukti](galeri-visual.md#ui-d-430) |
| UI-A-768 | A | 768×1024 | Kartu 677 px, luapan 0 px, 1 kolom | Lulus | [Bukti](galeri-visual.md#ui-a-768) |
| UI-B-768 | B | 768×1024 | Kartu 677 px, luapan 0 px, 1 kolom | Lulus | [Bukti](galeri-visual.md#ui-b-768) |
| UI-C-768 | C | 768×1024 | Kartu 736 px, luapan 0 px, padding 28px/28px | Lulus | [Bukti](galeri-visual.md#ui-c-768) |
| UI-D-768 | D | 768×1024 | Kartu 736 px, luapan 0 px | Lulus | [Bukti](galeri-visual.md#ui-d-768) |
| UI-A-1024 | A | 1024×768 | Kartu 527 px, luapan 0 px, 2 kolom | Lulus | [Bukti](galeri-visual.md#ui-a-1024) |
| UI-B-1024 | B | 1024×768 | Kartu 527 px, luapan 0 px, 2 kolom | Lulus | [Bukti](galeri-visual.md#ui-b-1024) |
| UI-C-1024 | C | 1024×768 | Kartu 848 px, luapan 0 px, padding 28px/28px | Lulus | [Bukti](galeri-visual.md#ui-c-1024) |
| UI-D-1024 | D | 1024×768 | Kartu 848 px, luapan 0 px | Lulus | [Bukti](galeri-visual.md#ui-d-1024) |
| UI-A-1280 | A | 1280×800 | Kartu 677 px, luapan 0 px, 2 kolom | Lulus | [Bukti](galeri-visual.md#ui-a-1280) |
| UI-B-1280 | B | 1280×800 | Kartu 677 px, luapan 0 px, 2 kolom | Lulus | [Bukti](galeri-visual.md#ui-b-1280) |
| UI-C-1280 | C | 1280×800 | Kartu 848 px, luapan 0 px, padding 28px/28px | Lulus | [Bukti](galeri-visual.md#ui-c-1280) |
| UI-D-1280 | D | 1280×800 | Kartu 848 px, luapan 0 px | Lulus | [Bukti](galeri-visual.md#ui-d-1280) |
| UI-A-1440 | A | 1440×900 | Kartu 677 px, luapan 0 px, 2 kolom | Lulus | [Bukti](galeri-visual.md#ui-a-1440) |
| UI-B-1440 | B | 1440×900 | Kartu 677 px, luapan 0 px, 2 kolom | Lulus | [Bukti](galeri-visual.md#ui-b-1440) |
| UI-C-1440 | C | 1440×900 | Kartu 848 px, luapan 0 px, padding 28px/28px | Lulus | [Bukti](galeri-visual.md#ui-c-1440) |
| UI-D-1440 | D | 1440×900 | Kartu 848 px, luapan 0 px | Lulus | [Bukti](galeri-visual.md#ui-d-1440) |

## Skenario lain

| ID | Langkah | Hasil yang diharapkan | Hasil aktual | Status | Bukti |
| --- | --- | --- | --- | --- | --- |
| TC-01 | Klik Selanjutnya dengan formulir kosong. | Enam pesan muncul dan fokus berpindah ke nama. | 6 pesan, fokus di Nama Lengkap. | Lulus | [Bukti](galeri-fungsi.md#tc-01) |
| TC-02 | Isi email dengan `demo@`, lalu lanjutkan. | Kolom email menunjukkan kesalahan dan langkah tetap 1. | Masukkan alamat email yang valid (maksimal 120 karakter). | Lulus | [Bukti](galeri-fungsi.md#tc-02) |
| TC-03 | Masukkan `123` untuk WhatsApp, lalu lanjutkan. | Nomor ditolak dan contoh format ditampilkan. | Masukkan nomor WhatsApp, misalnya 81234567890. | Lulus | [Bukti](galeri-fungsi.md#tc-03) |
| TC-04 | Gunakan kata sandi contoh tujuh karakter. | Pesan minimal delapan karakter muncul. | Gunakan minimal 8 karakter. | Lulus | [Bukti](galeri-fungsi.md#tc-04) |
| TC-05 | Pilih gambar lebih dari 5 MB lalu ganti dengan PNG valid. | Berkas pertama ditolak, gambar pengganti tampil. | 5246424 byte ditolak, PNG pengganti tampil. | Lulus | [Bukti](galeri-fungsi.md#tc-05) |
| TC-06 | Pilih teks yang diubah namanya menjadi JPG, lalu pilih PDF valid dan selfie PNG. | Berkas palsu ditolak. Pratinjau PDF dan gambar tersedia. | JPG palsu ditolak, halaman PDF terlukis di kanvas dan PNG tampil. | Lulus | [Bukti](galeri-fungsi.md#tc-06) |
| TC-07 | Isi kedua langkah, kembali ke langkah pertama, lalu lanjutkan. | Isian, berkas, kapasitas dan alamat tetap sama. | 4 isian akun, kedua berkas, alamat, pilihan >70 kg dan persetujuan tetap ada. | Lulus | [Bukti](galeri-fungsi.md#tc-07) |
| TC-08 | Kirim tanpa persetujuan, lalu buka dan tutup syarat. | Pengiriman tertahan, pesan terlihat, draf utuh. | Setujui syarat kemitraan untuk melanjutkan. | Lulus | [Bukti](galeri-fungsi.md#tc-08) |
| TC-09 | Kirim formulir lengkap tanpa simulasi gagal. | Ringkasan cocok dengan draf, tanpa kata sandi atau berkas. HR melihat satu profil menunggu verifikasi. | 5 nilai sesuai, tanpa sandi atau berkas. HR +1 menunggu verifikasi. | Lulus | [Bukti](galeri-fungsi.md#tc-09) |
| TC-10 | Centang simulasi gagal dan kirim. | Layar gagal tampil. Antrean HR tidak bertambah. | Layar gagal. Profil HR tetap 3. | Lulus | [Bukti](galeri-fungsi.md#tc-10) |
| TC-11 | Dari layar gagal, edit nama dan kirim kembali. | Ringkasan dan profil HR memakai nama baru. | Nama berubah menjadi Rini Contoh pada ringkasan dan satu profil HR. | Lulus | [Bukti](galeri-fungsi.md#tc-11) |
| TC-12 | Ulangi TC-10 dengan data baru, klik ganda Coba Kirim Ulang. | Tombol terkunci selama proses. Hanya satu profil baru di HR. | Tombol terkunci saat klik ganda. HR +1 setelah kirim ulang. | Lulus | [Bukti](galeri-fungsi.md#tc-12) |
| TC-13 | Di tab yang sama setelah TC-09, kembali ke login dan daftar dengan email sama dalam huruf kapital. | Email ditolak sebagai duplikat. | Email sudah terdaftar. Silakan masuk. | Lulus | [Bukti](galeri-fungsi.md#tc-13) |
| TC-14 | Ulangi pendaftaran memakai nomor sama dalam format +62 dan spasi. | Nomor ditolak sebagai duplikat. | Nomor WhatsApp sudah terdaftar. Silakan masuk. | Lulus | [Bukti](galeri-fungsi.md#tc-14) |
| TC-15 | Login lewat email pendaftar. HR menyetujui training. Centang semua materi, selesaikan dan buka dashboard. | Awalnya menunggu verifikasi. Setelah training HR melihat Aktif dan dashboard menyapa nama pendaftar. | Menunggu → training → Aktif di HR. Dashboard menyapa Sari Contoh. | Lulus | [Bukti](galeri-fungsi.md#tc-15) |
| TC-16 | HR meminta revisi dengan catatan. Mitra memperbarui pengalaman lalu mengirim ulang. | Catatan terlihat, pengalaman berubah di HR dan status kembali menunggu verifikasi. | Catatan terbaca, HR melihat Dua tahun dan Menunggu verifikasi. | Lulus | [Bukti](galeri-fungsi.md#tc-16) |
| TC-17 | Masuk dengan OTP demo nomor terdaftar. HR menolak dengan catatan. | Profil sesuai, alasan terlihat, dashboard operasional tidak terbuka. | OTP membuka profil yang tepat. Alasan terlihat, dashboard operasional tersembunyi. | Lulus | [Bukti](galeri-fungsi.md#tc-17) |
| TC-18 | Blokir penyimpanan situs untuk pengujian. Kirim, pulihkan izin, lalu coba lagi. | Pesan penyimpanan tampil. Draf dapat dikirim ulang dan HR menerima satu profil. | Penulisan ditolak lalu dipulihkan. 5 nilai tetap dan HR +1. | Lulus | [Bukti](galeri-fungsi.md#tc-18) |
| TC-19 | Gunakan Tab, Shift+Tab, Enter, panah dan Escape pada formulir serta dialog. | Fokus terlihat, urutan logis, pilihan dan dialog dapat dioperasikan tanpa mouse. | Fokus, Tab maju/mundur, panah, spasi, Enter dan Escape berfungsi. Fokus kembali ke pemicu. | Lulus | [Bukti](galeri-fungsi.md#tc-19) |
| TC-20 | Di ponsel fisik, isi alamat dengan keyboard terbuka, putar layar dan lanjutkan. | Isian utuh, kolom dan tombol dapat dijangkau. | Tidak ada ponsel untuk memeriksa keyboard virtual dan rotasi fisik. | Terhambat | [Perangkat](bukti/tahap-9/perangkat.txt) · [Simulasi](galeri-fungsi.md#sim-20) |
| TC-21 | Di ponsel fisik, tolak kamera, batalkan pemilihan lalu pilih gambar contoh bernama panjang. | Pemilih berkas tetap tersedia, nama membungkus dan tombol dapat dijangkau. | Tidak ada ponsel untuk menguji penolakan kamera dan pemilih berkas sistem. | Terhambat | [Perangkat](bukti/tahap-9/perangkat.txt) · [Simulasi](galeri-fungsi.md#sim-21) |
| TC-22 | Jalankan `npm run build` dari akar proyek. | Proses selesai dengan kode 0. Simpan keluaran build. | Vite 8.4.1 memproses 2.258 modul. Kode keluar 0. | Lulus | [Log](bukti/tahap-9/TC-22.txt) |

## Riwayat pelaksanaan

Penguji Codex pada 13 Desember 2026, Windows, Node.js 24.2.0, Playwright Core 1.66.0, Chromium 160.0.8195.19 tanpa jendela. Sesi menggunakan Vite lokal di port 5173. Dasar repositori `9b338c9` dengan kode aplikasi awal `6a3508a`. Waktu tabel dalam WIB dan waktu JSON dalam UTC.

| Mulai | Cakupan dan perubahan lokal | Hasil dan bukti |
| --- | --- | --- |
| 11.01 | Skrip dan dependensi uji ditambahkan, aplikasi awal | [32 pemeriksaan geometri](bukti/tahap-9/visual/results.json) lulus. Screenshot diperiksa secara visual. |
| 11.03 | TC-01 sampai TC-19, aplikasi awal | [Log otomatis](bukti/tahap-9/fungsi/results.json) mencatat 19 lulus. Tinjauan gambar mengoreksi TC-06 menjadi gagal. Hasil awal 18 lulus, 1 gagal. |
| 11.04 | TC-06 setelah perbaikan komponen unggah, PDF.js dan pemeriksaan piksel | [Lulus uji ulang](bukti/tahap-9/perbaikan/results.json). |
| 11.05 | Seluruh rangkaian pada versi perbaikan, termasuk dua simulasi tambahan | [32 visual dan 19 kasus browser lulus](bukti/tahap-9/akhir/results.json). Dua simulasi tambahan tidak masuk hitungan kelulusan. |
| 11.05 | TC-22 pada versi perbaikan | [Build produksi berhasil](bukti/tahap-9/TC-22.txt) dalam 540 ms. |
| 11.05 | TC-20 dan TC-21 | [Pemeriksaan perangkat Windows](bukti/tahap-9/perangkat.txt) mendeteksi 0 perangkat yang cocok. |

## Tinjauan visual

- Pada 1280 px, halaman A dan B mengikuti lebar kartu 677 px dan panel 475 px dengan sela 32 px pada referensi SVG. Kartu hasil C dan D selebar 848 px. Tata letak, susunan kontrol, pemenggalan judul, dan ikon diperiksa melalui screenshot. Perbandingan dilakukan secara visual tanpa menghitung selisih tiap piksel.
- Perbedaan yang dipertahankan untuk demo mencakup tombol teal lebih gelap, kata sandi minimal 8 karakter, tombol Kembali, opsi gagal kirim dan petunjuk masuk melalui tab yang sama. Estimasi persetujuan dan jumlah Mitra tidak dijanjikan dalam prototipe.
- Pada 320 px beberapa judul dan tombol membungkus ke dua baris tanpa terpotong. Tombol kembali ke login tetap satu baris. Kolom kendaraan dan area sejajar mulai 768 px. Gambar halaman lengkap tersedia di [galeri tampilan](galeri-visual.md).

## Perbaikan PDF

**BUG-01 · TC-06 · Dampak sedang · Lulus uji ulang.** Di Chromium tanpa penampil PDF bawaan, memilih PDF valid pada langkah pertama menampilkan pesan kegagalan plugin. Skrip awal memeriksa tipe data dan header PDF saja. Bukti gambar memperlihatkan kegagalan yang terlewat.

[Komponen pratinjau](../../../src/partner/register/PdfPreview.vue) sekarang menggambar halaman pertama menggunakan PDF.js di browser. PDF.js dimuat saat PDF dipilih. Tautan ke dokumen lengkap tetap tersedia. [Skrip uji](../../../tests/e2e/mitra.mjs) memeriksa piksel gelap pada kanvas, lalu gambar diperiksa untuk memastikan teks contoh terbaca.

| Sebelum perbaikan | Sesudah perbaikan |
| --- | --- |
| ![Pesan kegagalan plugin](bukti/tahap-9/fungsi/TC-06-valid.png) | ![Halaman pertama PDF dan gambar PNG](bukti/tahap-9/perbaikan/TC-06-valid.png) |

## Kesimpulan

Alur browser terverifikasi dari registrasi hingga aktivasi, termasuk revisi, penolakan dan kirim ulang. TC-18 menyimulasikan penolakan penulisan penyimpanan di tab uji. Tidak ada layanan produksi yang dihubungi untuk mendaftarkan akun.

**Pengujian perangkat fisik masih terbuka.** Pada ponsel yang tersedia nanti, ulangi TC-20 dan TC-21. Catat model, OS, browser, hasil fokus dan gulir saat keyboard terbuka, serta pemulihan setelah menolak izin kamera. Lampirkan screenshot baru sebelum memperbarui status. Simulasi orientasi dan nama berkas panjang di Chromium hanya memberi bukti pendukung.
