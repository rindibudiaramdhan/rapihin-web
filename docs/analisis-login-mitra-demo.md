# Login Mitra Rapih.in — rencana demo OTP dan Email

**Demo selesai · 26 Desember 2026** · [Ringkasan 9/9](testing/login-mitra/README.md) · [Demo bersih 9/9](testing/login-mitra/demo.md)

Pelaksanaan mengikuti permintaan develop-bertahap. Pintasan demo dan HR tersedia lewat Hubungi Customer Support. Peringatan data fiktif tetap terlihat di atas halaman. Dua dialog lokal dan ambang 880 px digunakan sebagai asumsi demo. Pengukuran kartu desktop akhir sesuai kedua acuan. Dokumen ini menyimpan rencana awal dan hasil terbaru.

![Login Mitra desktop dengan Nomor WhatsApp / HP](referensi-login-mitra-otp.svg)

[Buka OTP ukuran penuh](referensi-login-mitra-otp.svg)

![Login Mitra desktop dengan Email dan Kata Sandi](referensi-login-mitra-email.svg)

[Buka Email ukuran penuh](referensi-login-mitra-email.svg)

## Acuan dan temuan

Dua ekspor SVG dari pengguna, berurutan OTP dan Email, tanpa nomor versi. Keduanya menampilkan langkah awal yang bisa dipilih bergantian. Layar OTP menunjukkan masukan nomor sebelum verifikasi. Layar kode, pemulihan, galat, dialog dan versi ponsel belum diberikan.

Kedua kanvas 1280 × 1132 dengan viewBox 0 0 1280 1132. Angka berikut dalam satuan SVG. Target perbandingan 1 banding 1 pada viewport CSS yang sama dengan zoom 100%. Gunakan tata letak adaptif di ukuran lain.

- Latar #FAF8FF, margin horizontal 48, dua kolom 572 dengan sela 40. Panel gradasi hijau toska di (48,104) setinggi 946. Isi menjorok 40. Foto 492 × 192 ditranslasi ke (88,448), tiga manfaat 492 × 102 pada y 672, 790 dan 908. Footer sejajar margin dengan garis dasar teks sekitar y 1104.
- Kartu putih beradius 12, x 660 dan pusat vertikal y 565. OTP mulai y 288 dengan tinggi 554. Email mulai y 232 dengan tinggi 666. Pergantian metode menggeser atas kartu 56 sementara panel kiri tetap. Lencana 207 × 24. Pemilih, bidang dan tombol utama berukuran 492 × 56. Isian #F2F3FF dan tombol #16B8A6.
- Pratinjau jalur vektor memperlihatkan teks dan ikon. OTP memiliki 15 grup dan 36 path, Email 16 grup dan 38 path. Tidak ada teks hidup, deklarasi font atau mask. Usulan memakai Plus Jakarta Sans dari proyek dan membandingkan pemenggalan baris. ClipPath, filter, empat div kosong untuk efek blur dan referensi fragmen lokal menyusun dekorasi. JPEG tertanam 512 × 279 memakai transformasi matriks dalam pattern. SHA-256 foto kedua ekspor sama dengan `src/design/layanan.jpg`. Pakai ulang foto dan cocokkan potongannya. Efek blur dapat berbeda antarpenampil.

## Pemetaan kode

Revisi `9c0f91c`, direktori kerja bersih sebelum dokumentasi. [Panduan login](login.md) dan README menjelaskan prototipe empat peran. Aplikasi tunggal JavaScript, Vue 3, Vue Router 4 dan Vite 8 menurut `package.json` dan `vite.config.js`. `src/main.js:62–88` memetakan halaman dan menjaga sesi. `src/LoginPage.vue` memuat komponen bersama. `tests/e2e/mitra.mjs` memakai Playwright Core dengan Chromium. Tidak ditemukan konfigurasi GitHub Actions atau skrip khusus Login Mitra di manifes. Rencana berikut hanya untuk cabang tampilan Mitra.

| ID | Elemen dan bukti desain | Kode aktif | Selisih dan tindakan | Tahap |
| --- | --- | --- | --- | --- |
| K1 | Dua kolom, kartu dan footer di kedua SVG | `src/design/login.css:8–18,109–146`, `src/LoginPage.vue:30–59` | Grid sekarang memakai sela adaptif 3vw. Tambah penanda Mitra dan gaya khusus untuk ukuran, posisi dan layar sempit | T1 |
| K2 | Setrika RAPIH.IN, Home Care & Services, judul “Kelola Pesanan Setrika Lebih Mudah & Teratur”, “Dipercaya 1.200+ Mitra Aktif” | `src/LoginPage.vue:32–50`, `src/roles.js:19–32` | Ganti BrandMark pada login Mitra dengan susunan merek seperti Customer. Pakai foto lama, sesuaikan teks dan ikon truk, uang dan headset untuk Pesanan Terjadwal, Pembayaran Transparan & Otomatis dan Dukungan Mitra 24/7 | T1 |
| K3 | Perisai “Portal Mitra Resmi Rapih.in”, “Masuk ke Akun Mitra”, “Pantau pesanan masuk, dan pendapatan Anda.” dan dua metode | `src/LoginPage.vue:54`, `src/design/LoginForm.vue:13–19,37,163`, `src/design/LoginMethod.vue:7–16` | Ubah lencana, judul dan label WhatsApp. Pertahankan tombol aria-pressed dan pilihan awal dari URL | T2 |
| K4 | OTP dengan +62, contoh 812-3456-7890, X, petunjuk dan tombol verifikasi berikon | `src/design/LoginForm.vue:72–105,122–131,172–178,214` | Sesuaikan contoh, petunjuk, aksi hapus dan ikon. Gunakan validasi, penghitung dan verifikasi lokal | T2 |
| K5 | Email, X, Lupa Kata Sandi?, mata dan Masuk sebagai Mitra dengan panah | `src/design/LoginForm.vue:92–145,195–216` | Ganti placeholder akun menjadi “Masukkan email anda”, sesuaikan jarak dan aksi hapus. Pertahankan pemulihan dan pemeriksaan akun | T3 |
| K6 | Daftar Mitra Sekarang di kedua kartu, Syarat & Kebijakan dan Hubungi Customer Support di footer | `src/design/LoginForm.vue:218–233`, `src/LoginPage.vue:59–73`, `src/main.js:62–64` | Pertahankan rute daftar. Ubah teks hak cipta dan dua dialog lokal. Pindahkan pintasan demo dan HR yang tidak tampak pada SVG ke bantuan | T4 |
| K7 | Hasil masuk dan keluar tidak digambar | `src/design/LoginForm.vue:86–90`, `src/auth.js:57–86`, `src/main.js:79–88` | Pakai sesi per tab dan pengalihan lama. Periksa ulang navigasi, penyimpanan dan isolasi peran | T4 |

## Alur yang diusulkan

1. Mulai di tab tanpa sesi pada `/mitra/login`. Pilih Nomor WhatsApp / HP atau Email dengan klik, Enter atau Spasi. URL `/mitra/login?method=email` membuka Email langsung. Saat beralih, bersihkan kesalahan dan sembunyikan sandi. X mengosongkan bidang terkait lalu mengembalikan fokus.
2. Masukkan nomor fiktif `81234567890` pada data awal tanpa pendaftar terkait. Nomor tidak valid berhenti di formulir. Nomor valid menampilkan enam angka lokal selama 120 detik. Gunakan kode yang tampil untuk sukses, ubah satu digit untuk gagal atau tunggu kedaluwarsa lalu minta ulang. Kode benar memilih profil terkait atau akun contoh Mitra jika tidak ditemukan.
3. Untuk Email, gunakan isian demo Mitra dari bantuan. Kombinasi keliru menampilkan pesan dan tetap di login. Lupa Kata Sandi membuka pemulihan lokal. Alamat tak dikenal seperti `kosong@example.test` gagal, akun contoh menerima kode di layar lalu dapat mengatur sandi sementara.
4. Kedua jalur masuk menuju `/mitra`. Muat ulang saat mengisi membuang input dan kode serta mengikuti metode URL. Setelah masuk, sesi bertahan di tab jika sessionStorage tersedia. Keluar lalu buka kembali URL awal dan muat ulang untuk membuang perubahan sementara. Gunakan konteks browser baru untuk mengulang tanpa data pendaftar tersimpan.
5. Daftar menuju `/mitra/register`, kembali lewat tautan login. Usulan footer membuka ringkasan ketentuan demo Mitra dan bantuan lokal dengan peringatan data fiktif. Tutup dengan Escape dan kembalikan fokus. Pertahankan akses simulasi HR dari bantuan. Batasi demo sampai pintu masuk registrasi dan dashboard.

Autentikasi server, pengiriman WhatsApp atau email, pemulihan nyata, kontak CS eksternal dan perubahan backend di luar cakupan. Tidak ada kredensial nyata. Keberhasilan dan kegagalan ditentukan oleh data contoh serta kecocokan kode di layar.

## Tahapan

| Tahap | ID kebutuhan | Tujuan dan batas | Prasyarat | Berkas atau modul terdampak | Hasil dan kriteria selesai |
| --- | --- | --- | --- | --- | --- |
| T1 | K1, K2 | Susun kerangka dan konten kiri khusus Mitra | Persetujuan T1 | LoginPage.vue, gaya login Mitra baru, konten peran | Posisi panel, foto dan tiga manfaat sesuai acuan, tanpa mengubah peran lain |
| T2 | K3, K4 | Sesuaikan kepala kartu, pemilih dan OTP | T1 | LoginPage.vue, LoginForm.vue, LoginMethod.vue, CSS Mitra | Nomor dapat dihapus dan diverifikasi, galat dapat dipulihkan |
| T3 | K5 | Sesuaikan Email dan periksa pemulihan | T2 | LoginForm.vue, CSS Mitra | Kartu berubah tinggi tanpa menggeser panel kiri, login dan reset lokal berfungsi |
| T4 | K6, K7 | Selesaikan footer, pintasan, navigasi dan regresi | T3 dan keputusan bantuan | LoginPage.vue, LoginForm.vue, pengujian E2E | Kedua kartu sesuai tinggi akhir, sesi dapat diulang, empat peran tetap terpisah |

## Rencana uji dan status akhir

Setelah izin, sebelum pengujian tiap tahap, salin [templat](testing/template.md) ke `docs/testing/login-mitra/tahap-N.md` dan tautkan di [indeks dan standar](testing/README.md). Gunakan Node 22.12+, `npm run dev` dan Chromium lokal. Langkah manual berikut memakai dua SVG di atas. Usulan toleransi geometri utama ±2 px pada desktop. Untuk semua aksi login, pemulihan dan bantuan, buka Network sejak awal dan periksa nol permintaan autentikasi atau pengiriman eksternal, termasuk jalur gagal.

| Tahap | ID uji | Kondisi awal dan data fiktif | Langkah atau perintah | Ekspektasi terukur | Bukti yang akan dikumpulkan | Status |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | U01 | Tamu, 1280 × 1132 | Buka kedua URL, ukur panel kiri dan foto | Panel 572 × 946 di (48,104), foto dan tiga blok sesuai koordinat acuan, judul dua baris | Screenshot sebelum dan sesudah, ukuran DOM | Lulus |
| T1 | U02 | Tamu, 320 × 568, 390 × 844, 880 × 900 dan 881 × 900 | Gulir dan Tab hingga footer | Usulan satu kolom hingga 880, dua mulai 881, lebar dokumen tidak melebihi viewport, fokus terlihat | Screenshot dan lebar dokumen | Lulus |
| T2 | U03 | OTP, 1280 × 1132 | Tab, Spasi ke Email, kembali ke OTP, isi 123 lalu X dan kirim ulang 123 | Tepat satu metode aktif, bidang 492 × 56, X mengosongkan dan memfokuskan, nomor pendek tidak memunculkan kode | Screenshot OTP, fokus dan galat | Lulus |
| T2 | U04 | Nomor contoh, sesi kosong | Enter, coba satu digit keliru, tunggu lebih dari 120 detik, coba kode lama, minta ulang dan isi benar | Dua galat berbeda, sesi hanya terbentuk setelah verifikasi benar, tiba di /mitra | Screenshot tersamarkan dan ringkasan Network | Lulus |
| T3 | U05 | URL Email, 1280 × 1132 | Hapus alamat, isi lagi, aktifkan mata dua kali lewat keyboard, coba sandi salah lalu akun contoh | Dua bidang 492 × 56, sandi kembali tersembunyi, galat lalu /mitra, panel kiri tetap | Screenshot Email kosong, galat dan hasil, Network | Lulus |
| T3 | U06 | Sesi kosong | Pulihkan alamat tak dikenal lalu akun contoh, verifikasi dan ubah sandi sementara, masuk ulang | Alamat asing ditolak, sandi sementara berlaku hingga muat ulang, akun awal dapat dipakai setelah reset | Urutan layar tersanitasi dan Network | Lulus |
| T4 | U07 | Kedua metode, 1280 × 1132 dan 390 × 844 | Ukur kartu, buka daftar dan kembali, buka kedua dialog, Escape, akses isian demo serta simulasi HR | Desktop 572 × 554 dan 572 × 666 pada y acuan, tanpa luapan ponsel, fokus kembali, tujuan daftar benar, pintasan tersedia | Screenshot dua metode, dialog, URL dan Network | Lulus |
| T4 | U08 | Konteks baru per metode | Muat ulang saat mengisi, masuk, muat ulang, coba login HR di tab sama, keluar dan ulangi kedua alur | Input hilang saat refresh, sesi aktif tetap /mitra, setelah keluar kedua metode dapat diulang | Catatan rute dan screenshot hasil | Lulus |
| T4 | U09 | Empat peran di konteks terpisah, server lokal | Bandingkan login sebelum dan sesudah, jalankan `npm run test:mitra` dan `npm run build` | Customer, HR, Admin tetap seperti awal, kedua perintah selesai dengan kode 0 | Screenshot regresi dan keluaran tersanitasi | Lulus |

Simpan bukti per ID di `docs/testing/login-mitra/bukti/tahap-N/`. Tampilkan screenshot langsung di laporan. Hilangkan kode, sandi dan data sensitif. Catat penguji, tanggal, revisi, perubahan lokal, lingkungan, hasil aktual dan status. Bedakan simulasi viewport dari perangkat fisik. Pertahankan kegagalan dan hambatan beserta alasan serta riwayat uji ulang. Tautkan laporan ke indeks dan dokumen ini saat tersedia.

## Risiko dan pertanyaan awal

- Komponen bersama dan selektor pengujian dapat terdampak perubahan teks atau lokasi tombol. Batasi gaya serta konten pada login Mitra dan periksa tautan kembali dari registrasi.
- Apakah pintasan demo dan HR boleh dipindah ke bantuan agar kartu mengikuti SVG? Usulan tetap menampilkan peringatan data fiktif sebelum pengguna memasukkan data, misalnya lewat pemberitahuan awal yang dapat ditutup.
- Apakah kedua dialog lokal dan ambang 880 px dapat dipakai? Belum ada acuan isi kebijakan Mitra untuk footer atau desain seluler. Hindari mengarahkan Mitra ke kebijakan Customer.
- Angka 1.200+, pencairan otomatis, dukungan 24/7 dan status resmi berasal dari desain. Perlakukan sebagai teks contoh demo sampai dikonfirmasi.

T1 sampai T4 telah dilaksanakan. Klaim layanan pada desain tetap merupakan contoh demo.

