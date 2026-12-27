# Mitra App · Syarat & Ketentuan

![Acuan desktop Syarat dan Ketentuan Mitra](referensi-syarat-ketentuan-mitra.svg)

[Buka SVG ukuran penuh](referensi-syarat-ketentuan-mitra.svg)

**Sudah tersedia dalam registrasi.** Sebagai tamu, buka `/mitra/register?dokumen=syarat` atau pilih **Baca Syarat & Ketentuan Kemitraan** pada langkah 2. Setelah login, tautan langsung mengarah ke dasbor peran aktif. Tombol S&K pada hasil setrika dan pencairan masih menampilkan keterangan demo masing-masing.

## Dasar pemeriksaan

SVG teks kiriman pengguna tanpa nomor versi, satu layar desktop. Revisi `16ec71a4507019228bd6a00fe59fe86593cf26b8` dengan status Git awal bersih. Pemeriksaan statis pada aplikasi Vue 3, JavaScript, Vue Router dan Vite. Tidak ditemukan konfigurasi GitHub Actions. [Analisis terdahulu](analisis-syarat-ketentuan-mitra.md) membantu mengenali isi. [Laporan lama](testing/register-mitra/syarat.md) mencatat 11/11 setelah uji ulang pada revisi terdahulu, termasuk [gambar desktop](testing/register-mitra/bukti/syarat/ulang-1/SK-1280.png). Belum ada pengujian baru.

Ukuran dan viewBox SVG 1280 × 3262. Ada 13 grup, 2 mask dan 13 filter lokal tanpa transformasi atau aset eksternal. Teks dan ikon berupa path sehingga font asli dan kesamaan kata per kata belum terverifikasi. Kode memakai Plus Jakarta Sans dan ikon Lucide. Ukuran berikut dalam koordinat desain. Tinggi halaman CSS mengikuti konten.

## Pemetaan

Lokasi komponen registrasi relatif terhadap `src/partner/register/`. T1 memeriksa implementasi saat ini. T2 opsional bila halaman juga diperlukan setelah login.

| ID | Elemen dan bukti desain | Bukti kode | Selisih dan tindakan | Tahap |
| --- | --- | --- | --- | --- |
| K1 | Kepala halaman hingga y 347, label dan tanggal | [RegisterTerms.vue](../src/partner/register/RegisterTerms.vue) baris 89–97 | Pertahankan penanda Draf Kemitraan, tanggal 14 Desember 2026 dan tombol kembali tambahan sambil menunggu konfirmasi naskah | T1 |
| K2 | Latar #FAF8FF, margin 24, kolom 810,667 dan 389,333, sela 32, sudut 12 | RegisterTerms.vue .wrap, .layout, .cards, #kualitas | Pakai ulang grid. Satu kolom hingga 1023 px dan kartu bertumpuk hingga 767 px merupakan adaptasi kode | T1 |
| K3 | Ringkasan mint tiga kartu di y 395 dan lima bagian sejak y 743, kualitas 2 × 2 | RegisterTerms.vue highlights dan sections | Struktur tersedia dengan data statis untuk persyaratan, kualitas, operasional, pembayaran dan kemitraan. Cocokkan teks secara visual | T1 |
| K4 | Daftar isi dan bantuan di kanan pada y 395 dan 755 | RegisterTerms.vue jump, trackSection dan [RegisterPage.vue](../src/partner/register/RegisterPage.vue) messages.help | Gunakan penanda aktif dan dialog lokal. WhatsApp belum tersambung | T1 |
| K5 | Panel kembali di y 2941 dan footer | [RegisterAdditional.vue](../src/partner/register/RegisterAdditional.vue) baris 85–87, RegisterPage.vue openTerms, returnToForm, watch dan footer | Pakai ulang pemulihan fokus dan posisi. Persetujuan tetap manual. Kebijakan data memakai dialog demo | T1 |
| K6 | Akses setelah login tidak terlihat di SVG | [main.js](../src/main.js) baris 63–65 dan 86–89, src/LoginPage.vue:75, src/partner/PartnerIroningResult.vue:71, PartnerDashboard.vue:223 dan PartnerWithdraw.vue:164 | Login memakai dialog. Tambah akses dari hasil setrika dan pencairan hanya bila diminta. Pertahankan proteksi registrasi | T2 |

## Simulasi dan batas

Mulai sebagai tamu dengan data fiktif Sari Contoh dan berkas sintetis. Dari langkah 2 buka dokumen, pilih bagian, buka dan tutup bantuan, lalu kembali. Formulir tetap terpasang melalui v-show. Muat ulang URL dokumen untuk membaca dari awal. Tanpa pemicu formulir, kembali menuju langkah 1. Ulangi dari sesi tamu baru tanpa mengirim pendaftaran.

Untuk T2, gunakan sesi demo Mitra dan simpan panel asal selama membaca. Usulan tampilan lokal pada panel yang sama agar kembali mempertahankan konteks. Muat ulang mengakhiri tampilan sementara dan mengikuti perilaku awal halaman asal. Tidak ada pengiriman pesan, pencairan, penyimpanan persetujuan resmi atau perubahan backend. Integrasi CS nyata dan penetapan versi legal di luar demo.

## Tahap usulan

| Tahap | ID kebutuhan | Tujuan dan batas | Prasyarat | Berkas atau modul terdampak | Hasil dan kriteria selesai |
| --- | --- | --- | --- | --- | --- |
| T1 | K1–K5 | Verifikasi halaman yang ada tanpa perubahan aplikasi | Izin verifikasi | Registrasi dan tests/e2e/mitra.mjs | Perbedaan visual tercatat, navigasi dan persetujuan diperiksa |
| T2 | K6 | Pakai ulang isi dengan tombol kembali sesuai asal | T1 dan persetujuan cakupan pascalogin | RegisterTerms, PartnerDashboard, PartnerIroningResult, PartnerWithdraw | Dua pintu masuk membuka dokumen dan kembali tanpa kehilangan konteks |

Sebelum pelaksanaan, buat laporan dari [templat](testing/template.md) dan perbarui [indeks](testing/README.md). Catat revisi, lingkungan, hasil aktual, gambar langsung, keluaran tersanitasi, hambatan, kegagalan dan uji ulang. Skrip Playwright Core `npm run test:mitra` tersedia di package.json untuk regresi dengan konfigurasi laporan lama. Kasus berikut usulan pemeriksaan manual.

| Tahap | ID uji | Kondisi awal dan data fiktif | Langkah | Ekspektasi terukur | Bukti | Status |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | U1 | Tamu, 1280 × 800 | Buka URL langsung, bandingkan halaman penuh dengan SVG, gunakan Tab dan Enter pada daftar isi | Kolom sekitar 811 dan 389 px, tiga kartu, lima bagian, fokus dan indikator mengikuti tujuan | Gambar penuh dan ukuran | Belum diuji |
| T1 | U2 | Sari, langkah 2, persetujuan kosong, 375 × 667 | Buka dokumen, perluas daftar isi, buka CS, tutup dengan Escape dan kembali | Tanpa luapan horizontal, dialog menjelaskan layanan tidak tersedia, nol pesan atau permintaan eksternal, isian dan fokus pulih, kotak tetap kosong | Gambar sebelum dan sesudah, jaringan | Belum diuji |
| T1 | U3 | Tamu, 1280 × 800 | Muat ulang dokumen, kembali, buka ulang dari sesi baru | Langkah 1 setelah kembali, dokumen dapat dibaca ulang dari atas | Gambar dan URL | Belum diuji |
| T2 | U4 | Mitra demo, hasil setrika lalu pencairan, 1280 × 800 dan 375 × 667 | Buka S&K dengan Enter dari tiap layar, kembali, muat ulang dan ulangi | Kedua asal pulih sebelum refresh, saldo tetap selama membaca, dokumen bisa dibuka ulang, nol transaksi | Gambar dan jaringan | Belum diuji |
| T2 | U5 | Mitra masuk lalu sesi tamu terpisah | Buka URL registrasi langsung pada kedua sesi dan ulangi U2 | Mitra kembali ke dasbor, tamu dapat membaca, alur registrasi tetap utuh | URL dan gambar | Belum diuji |

## Risiko dan keputusan terbuka

Mengubah tombol kembali atau pengelolaan fokus secara global dapat mengganggu registrasi. Pastikan apakah cakupan cukup untuk calon Mitra atau juga mencakup Mitra aktif. Konfirmasi naskah dan tanggal sebelum menghapus status draf. Desain tidak menetapkan perilaku seluler atau sesudah login.

**Menunggu keputusan pengguna** — revisi, tunda, izinkan T1 saja atau izinkan T1 dan T2.
