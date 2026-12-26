# Registrasi Mitra di Rapiin Web App

**Menunggu persetujuan · 4 tahap · 10 kasus belum diuji**

### A — Data Mitra

![Langkah pertama dengan akun dan dokumen](referensi-registrasi-mitra-akun.svg)

[Buka A ukuran penuh](referensi-registrasi-mitra-akun.svg)

### B — Data Tambahan Mitra

![Langkah kedua dengan informasi layanan dan persetujuan](referensi-registrasi-mitra-tambahan.svg)

[Buka B ukuran penuh](referensi-registrasi-mitra-tambahan.svg)

### C — Success Register

![Pengajuan dikirim dan menunggu tinjauan](referensi-registrasi-mitra-sukses.svg)

[Buka C ukuran penuh](referensi-registrasi-mitra-sukses.svg)

### D — Failed Register

![Pengiriman gagal dengan pilihan edit dan kirim ulang](referensi-registrasi-mitra-gagal.svg)

[Buka D ukuran penuh](referensi-registrasi-mitra-gagal.svg)

## Dasar analisis

Empat ekspor SVG pengguna sesuai urutan lampiran. Dua ekspor pertama berjudul sama, tetapi indikator aktif berpindah dari 1 ke 2. C dan D adalah hasil alternatif untuk calon Mitra. Salinan mengganti contoh nama, kontak dan alamat dengan teks fiktif sans-serif sehingga lebar tulisan itu bisa berbeda. Sumber tetap utuh.

Ukuran ekspor sama dengan viewBox mulai dari (0,0). A dan B 1280 × 1458, C 1280 × 1393, D 1280 × 1391. Pada A dan B latar #FAF8FF berakhir sebelum batas bawah kanvas. Gunakan tinggi konten dinamis. Koordinat berikut dalam unit SVG dan menjadi pembanding pada lebar 1280 CSS px saja.

- A/B memiliki indikator 32 di x48 dan x128, y101, aktif #16B8A6. Kartu putih radius 12 mulai (48,170), lebar 677,33 dengan inset 40. Tinggi A 1147 dan B 982. Panel manfaat di kanan memakai JPEG tertanam 512 × 279 dengan transformasi matriks pada pola, gradien, klip dan bayangan grup.
- C/D memakai kartu lebar 848 di x216, y108/156, tinggi 1059/891. C memakai tanda centang dan jam, D silang serta peringatan #BA1A1A. Garis D ditranslasi ke (400,60). Masker membatasi garis footer dan baris ringkasan. Ikon dan tulisan sumber berupa path. Jenis huruf tidak dapat dipastikan. Gunakan Plus Jakarta Sans dan Lucide proyek sebagai pendekatan.

Revisi **ec93b3b**, pohon kerja awal bersih. Aplikasi JavaScript Vue 3, Vue Router dengan riwayat browser, Vite dan CSS komponen. [Rencana sebelumnya](register-mitra.md) mencatat persyaratan tambahan. Kode aktif sudah menghubungkan keempat layar. Usulan berfokus pada penyesuaian tampilan dan pemeriksaan perilaku yang ada. Dalam tabel, nama komponen tanpa direktori merujuk ke `src/partner/register/`.

## Matriks kebutuhan

| ID | Elemen dan bukti | Kode aktif | Selisih dan tindakan usulan | Tahap |
| --- | --- | --- | --- | --- |
| K1 | A/B progres, gratis, dua kolom | src/design/LoginForm.vue:239, src/main.js:62, RegisterPage.vue .reg-layout, register.css | Pakai ulang /mitra/register dan grid 677:475 dengan sela 32. Sesuaikan posisi kartu dan progres bila menyimpang | T1 |
| K2 | A/B foto, tiga manfaat, WhatsApp, tautan bawah | RegisterBenefits.vue benefits, RegisterPage.vue show dan footer | Pertahankan mitra.jpg, bantuan lokal dan Kebijakan Data Demo. Klaim 1.200+ dan tambahan Parfum di B belum terkonfirmasi. Samakan isi panel antarlangkah | T1 |
| K3 | A bagian 01, kontak berdampingan, ikon mata, minimal 6 | RegisterAccount.vue validate, RegisterField.vue | Pertahankan pemeriksaan duplikat dan minimum 8 beserta petunjuk seragam | T2 |
| K4 | A bagian 02, KTP/SIM/Paspor dan selfie, JPG/PNG/PDF hingga 5 MB | RegisterAccount.vue:57–60, RegisterUpload.vue allowed, SelfieCamera.vue | Pertahankan KTP berlaku, PDF hanya untuk KTP, kamera atau gambar untuk selfie dan ringkasan syarat tambahan | T2 |
| K5 | B bagian 03, kendaraan, area, alamat, tiga kapasitas, pengalaman | RegisterAdditional.vue options, capacities, validate, src/orders.js serviceArea | Gunakan pilihan area tunggal yang ada. Ya dan pengalaman pada gambar dianggap contoh. Pertahankan pilihan eksplisit dan kapasitas awal 30–70 | T3 |
| K6 | B persetujuan dan Daftar & Lanjutkan Verifikasi | RegisterPage.vue openTerms, returnToForm, submit, RegisterAdditional.vue failOnce | Pertahankan dokumen, Kembali dan opsi gagal sekali yang tidak tampak di B. Bedakan kontrol demo dari tombol kirim | T3 |
| K7 | C tiga status, ringkasan lima nilai, login dan CS | RegisterResult.vue stages, .notice, .result-actions | Gunakan status lokal dan petunjuk login email. Hindari janji notifikasi otomatis dan estimasi 1×24 jam | T4 |
| K8 | D dua solusi, ringkasan bergaris, edit, ulang dan CS | RegisterResult.vue .causes, .failed, RegisterPage.vue goTo dan submit | Pakai ulang kedua aksi. Pertahankan pesan khusus penyimpanan. Bedakan kontak duplikat dari kegagalan simpan bila konflik baru muncul saat kirim | T4 |

## Alur simulasi lokal

1. Mulai sebagai tamu di /mitra/login, pilih Daftar Mitra Sekarang. Di A gunakan Mitra Demo, 81200000001, mitra@example.test, sandi fiktif delapan karakter dan dua gambar sintetis. Masuk di sini kembali ke login. Bantuan dan kebijakan membuka dialog lokal yang dapat ditutup.
2. Selanjutnya memvalidasi A. Di B pilih Ya, Cilandak, Jakarta Selatan, Jalan Demo No. 1, 30–70 kg/hari dan Kurang dari 1 tahun. Kembali mempertahankan draf. Baca syarat membuka ?dokumen=syarat dan kembali memulihkan fokus serta guliran. Centang persetujuan secara terpisah.
3. Kirim mengunci aksi selama simulasi 650 ms. Tanpa gagal sekali, src/auth.js registerDemo membuat akun dalam memori dan src/applicants.js createDemoApplicant menyimpan profil HR lokal. C berarti diterima untuk ditinjau. Sandi formulir dan berkas dilepas. Login menuju /mitra/login?method=email di tab yang sama.
4. Dengan gagal sekali, lewati penyimpanan dan tampilkan D. Opsi gagal kembali mati. Edit membawa draf ke A atau kirim ulang langsung ke C. Jika penyimpanan diblokir, tetap di D sampai akses pulih. Bantuan CS pada kedua hasil hanya menjelaskan simulasi.
5. Muat ulang rute registrasi tanpa parameter untuk mengosongkan draf dan akun sementara. Profil HR lokal dapat bertahan. Untuk pengulangan bersih gunakan konteks browser terisolasi baru tanpa menghapus data pengguna. Ulangi B melalui A dengan data yang sama.

Di luar demo termasuk pembuatan akun server, pengunggahan dokumen, verifikasi identitas, keputusan admin nyata, pengiriman WhatsApp/email dan aktivasi otomatis. Kamera hanya atas tindakan pengguna, gunakan perangkat virtual untuk bukti.

## Tahap setelah izin

| Tahap | ID kebutuhan | Tujuan dan batas | Prasyarat | Berkas atau modul terdampak | Hasil dan kriteria selesai |
| --- | --- | --- | --- | --- | --- |
| T1 | K1, K2 | Kerangka A/B dan navigasi lokal | Izin dan acuan A/B | RegisterPage.vue, RegisterBenefits.vue, register.css | Dua kolom desktop, satu kolom sempit, dialog dapat ditutup |
| T2 | K3, K4 | Akun dan lampiran A | T1 dan keputusan aturan | RegisterAccount.vue, RegisterField.vue, RegisterUpload.vue, SelfieCamera.vue | Hanya data valid menuju B, kegagalan dapat diperbaiki |
| T3 | K5, K6 | Isian B, syarat dan pemicu hasil | T2 | RegisterAdditional.vue, RegisterPage.vue, RegisterTerms.vue | Draf terjaga dan satu pengiriman per aksi |
| T4 | K7, K8 | Hasil, pemulihan dan regresi | T3 | RegisterResult.vue, RegisterPage.vue, src/auth.js, tests/e2e/mitra.mjs | Kedua hasil dapat diulang tanpa transaksi luar atau profil ganda |

## Rencana uji

Sesudah izin, sebelum pengujian, buat laporan per tahap dari [templat](testing/template.md) di testing/register-mitra dan tautkan di [indeks dan standar](testing/README.md). Catat revisi, lingkungan, data sintetis, aktual, status, screenshot langsung dalam Markdown dan keluaran tersanitasi. Pertahankan kegagalan, hambatan serta uji ulang.

Semua kasus berikut usulan. Jalankan manual memakai server lokal dari `npm run dev`. Untuk A–D ambil halaman penuh pada 1280 × 900, 1024 × 768, 768 × 1024 dan 360 × 800. Usulan toleransi desktop ±4 px untuk lebar dan posisi atas kartu, kecuali pergeseran yang didokumentasikan. Periksa perubahan kolom pada 767/768 dan 1023/1024 sesuai CSS. Di semua ukuran pastikan tidak ada gulir horizontal atau kontrol terpotong. Rekam jaringan sejak sebelum aksi, kecualikan aset lokal dan koneksi dev Vite. Target nol permintaan layanan nyata dan nol navigasi eksternal.

| Tahap | ID uji | Kondisi awal dan data fiktif | Langkah atau perintah | Ekspektasi terukur | Bukti yang akan dikumpulkan | Status |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | U01 | Tamu, data contoh | Buka dari login, isi A dan lanjut ke B, bandingkan A/B | Progres 1 lalu 2, kartu sesuai ukuran, panel turun di bawah 1024 | Screenshot dan ukuran grid | Belum diuji |
| T1 | U02 | A dan B | Tab ke bantuan dan kebijakan, Enter, Esc, buka login | Fokus kembali ke pemicu, nol pesan terkirim, login Mitra terbuka | Screenshot fokus dan jaringan | Belum diuji |
| T2 | U03 | A kosong | Kirim kosong, coba sandi 7 lalu 8 karakter, ubah visibilitas, lengkapi contoh | Fokus galat pertama, 7 ditolak, 8 diterima, nilai tetap saat ikon ditekan | Screenshot galat dan B | Belum diuji |
| T2 | U04 | A, PDF sintetis dan PNG | Pilih PDF untuk KTP lalu selfie, coba gambar 6 MB, tolak kamera lalu pilih PNG kecil | PDF hanya diterima untuk KTP, berkas besar ditolak, unggah alternatif berhasil | Pratinjau dan galat | Belum diuji |
| T3 | U05 | B dengan data contoh | Kembali ke A, maju, buka syarat dan kembali, kirim tanpa centang | Draf dan berkas tetap, fokus pulih, pengiriman diblokir | Screenshot sebelum dan sesudah | Belum diuji |
| T3 | U06 | B valid | Pilih kapasitas dengan panah, Space untuk setuju, tekan Enter dua kali | Pilihan tunggal, satu profil baru, satu hasil C | Rekaman status dan jumlah profil | Belum diuji |
| T4 | U07 | C dari U06 | Bandingkan C, buka CS lalu kembali ke login | Fokus awal judul, lima nilai cocok, tiga status, login email, nol kontak luar | Screenshot C dan jaringan | Belum diuji |
| T4 | U08 | B valid, gagal sekali | Kirim, bandingkan D, buka CS, edit alamat, lanjut dan kirim | D tanpa profil baru, dua solusi, C memuat alamat baru, nol kontak luar | Screenshot D dan C, jaringan | Belum diuji |
| T4 | U09 | B valid di konteks baru | Blokir simpan profil, kirim, pulihkan izin tanpa reload, coba ulang, ulangi alur gagal sekali di konteks baru | Pesan simpan khusus lalu C, gagal sekali juga pulih dengan satu retry, satu profil per konteks | Screenshot, jumlah profil dan jaringan | Belum diuji |
| T4 | U10 | Sesudah C | Muat ulang, ulangi U01–U07 di konteks baru, periksa login Customer dan antrean HR, jalankan npm run test:mitra dan npm run build | A kosong setelah reload, alur ulang sukses, login peran lain utuh, profil terlihat di HR sebelum reset konteks, kedua perintah keluar 0 | Screenshot regresi dan log | Belum diuji |

Perintah tercantum di package.json. tests/e2e/mitra.mjs memakai playwright-core dan Chromium, QA_URL bawaan http://localhost:5173. Node tidak ditemukan di PATH sesi analisis. Ketersediaan runtime dan browser perlu dipastikan saat pelaksanaan. Belum ada build atau pengujian aplikasi.

## Risiko dan keputusan terbuka

- Apakah aturan aktif 8 karakter, KTP berlaku dan selfie gambar dipertahankan? Rekomendasi mengikuti aturan aktif dan ringkasan persyaratan [demo Mitra](register-mitra.md).
- Apakah panel manfaat dibuat sama, tanpa klaim jumlah Mitra, parfum, tenggat dan notifikasi nyata? Rekomendasi memakai isi lokal saat ini dan mempertahankan Kembali serta simulasi gagal.
- Tidak ada acuan seluler, galat kolom, kamera atau proses kirim. Usulan memakai breakpoint aktif dan fokus keyboard yang ada. Hindari mengubah gaya global, karena login Customer dan Mitra berbagi komponen. Perubahan auth dapat memengaruhi antrean HR dan deteksi duplikat.

**Menunggu keputusan pengguna**

Pilih revisi, tunda, izinkan tahap tertentu dengan prasyaratnya terpenuhi, atau izinkan seluruh T1–T4.
