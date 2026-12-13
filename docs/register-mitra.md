# Rencana mockup dan prototipe pendaftaran Mitra

## Tahap 3 · Persyaratan sesuai draf S&K

Ringkasan di langkah 1 menjelaskan syarat sebelum pengisian. [Hasil pengujian dan gambar](testing/register-mitra/persyaratan.md) mencakup kedua langkah. Catatan berikut memperbarui rencana awal di bawah dan merujuk [daftar konfirmasi bisnis](konfirmasi-bisnis-mitra.md).

| ID | Pilihan sementara dalam prototipe | Keputusan yang masih terbuka |
| --- | --- | --- |
| M-01 | Tampilkan batas usia 21 tahun bagi pemilik atau penanggung jawab tanpa meminta tanggal lahir. | Cara memeriksa usia dan kewenangan. |
| M-02 | Minta contoh KTP berlaku, pertahankan kamera dan galeri. Validasi berkas hanya memeriksa format, ukuran dan pratinjau. | Pengecualian jenis identitas dan pemeriksaan keaslian. |
| M-03 | Pilihan Tidak menampilkan peringatan. Profil tetap dapat dikirim dengan status menunggu verifikasi. | Pengecualian kurir dan syarat aktivasi. Alur HR belum diubah. |
| M-17 | Jelaskan syarat rekening atas nama pemilik atau Mitra tanpa mengumpulkan nomor rekening. | Waktu dan cara verifikasi rekening. |

## Akses S&K

Pada langkah 2, **Baca Syarat & Ketentuan Kemitraan** membuka halaman penuh di `/mitra/register?dokumen=syarat`. Kembali dengan tombol halaman atau browser untuk melanjutkan draf. Memuat ulang halaman menghapus draf. Persetujuan tetap dilakukan lewat kotak centang (M-28). Dokumen berlabel draf sampai disahkan (M-29). Bantuan WhatsApp masih simulasi (M-34). Lihat [pengujian S&K](testing/register-mitra/syarat.md) dan [konfirmasi bisnis](konfirmasi-bisnis-mitra.md).

Lihat [hasil Tahap 9](testing/register-mitra/tahap-9.md), [galeri tampilan](testing/register-mitra/galeri-visual.md) dan [arsip uji tombol login](testing/register-mitra/tombol-login.md). Pratinjau PDF menampilkan halaman pertama di browser. Dokumen lengkap dapat dibuka melalui tautan di bawahnya.

## Mengambil selfie

Gunakan HTTPS atau localhost. Pada langkah pertama, tekan **Ambil Foto** dan izinkan akses kamera bila diminta. Browser akan mengutamakan kamera depan. Tekan **Potret**, lalu **Gunakan Foto** atau **Ambil Ulang**. Kamera berhenti setelah pemotretan atau ketika dialog ditutup. **Unggah Foto** membuka pemilih berkas secara terpisah. Gunakan gambar contoh untuk demo. [Lihat pengujian kamera](testing/register-mitra/kamera.md).

## Cara mencoba kedua hasil pendaftaran

1. Buka [formulir dua langkah](http://localhost:5173/mitra/register). Gunakan data fiktif dan berkas contoh. Pilih area demo Cilandak, Jakarta Selatan.
2. Tekan **Daftar & Lanjutkan Verifikasi** untuk melihat status menunggu verifikasi dan ringkasan. Pilih **Kembali ke Halaman Login** untuk keluar dari simulasi.
3. Untuk mencoba skenario gagal, centang **Simulasikan satu kali gagal kirim** di bawah tombol Kembali pada langkah kedua sebelum mengirim.
4. Di layar gagal, pilih **Periksa & Edit Data Pendaftaran** untuk mengubah draf atau **Coba Kirim Ulang** untuk langsung mencoba lagi. Simulasi gagal hanya berlaku sekali. Draf termasuk berkas tetap tersedia hingga berhasil atau meninggalkan halaman.

## Coba verifikasi lintas tab

1. Setelah berhasil, pilih **Kembali ke Halaman Login**. Masuk memakai email dan kata sandi pendaftaran di tab yang sama tanpa memuat ulang. Alternatifnya, gunakan nomor terdaftar dan OTP yang muncul di layar.
2. Buka tab baru di browser yang sama dan ketik `/hr/login` pada alamat aplikasi yang sama. Pilih **Gunakan akun demo**, lalu masuk sebagai HR. Cari nama fiktif yang didaftarkan.
3. Buka detail. Untuk mencoba revisi, tulis catatan dan pilih **Minta revisi**. Lengkapi pengalaman di tab Mitra dan kirim ulang. Untuk mencoba penolakan, gunakan pendaftar lain dan isi catatan sebelum menolak.
4. Pilih **Setujui untuk training** di HR. Selesaikan semua materi di tab Mitra, lalu buka dashboard. Status di HR berubah menjadi **Aktif**.

Nama contoh, area, kendaraan, pengalaman, kapasitas dan riwayat keputusan tersimpan di browser. Gunakan data fiktif. Kontak dan kata sandi hanya berlaku di memori tab hingga dimuat ulang. Berkas dan alamat lengkap tidak dibagikan ke HR. Tidak ada pesan eksternal.

Targetnya adalah calon Mitra bisa mengisi data, memperbaiki kesalahan, mengirim pendaftaran, dan memahami kapan akun bisa dipakai. Gunakan data dan berkas contoh selama pengujian.

## Membaca referensi

SVG 5240 × 1707 px memuat empat layar desktop selebar 1280 px. Judul “Web Apps - Register”, ruang putih di atas layar, dan sela 40 px antarframe adalah bagian dari papan desain. Mulai pengukuran setiap halaman dari y = 249 px pada SVG.

| Layar | Isi dan tindakan |
| --- | --- |
| 1 · Data Mitra | Bagian 01 memuat nama lengkap, WhatsApp dengan awalan +62, email, dan kata sandi dengan tombol tampilkan. Bagian 02 memuat dokumen identitas dan selfie. **Selanjutnya** membuka langkah 2. |
| 2 · Data Tambahan Mitra | Bagian 03 memuat kepemilikan kendaraan, kota atau area layanan, alamat lengkap, kapasitas harian, pengalaman menyetrika, dan persetujuan kemitraan. **Daftar & Lanjutkan Verifikasi** mengirim formulir. |
| Berhasil dikirim | Tampilkan tanda centang, status diterima → sedang ditinjau → menunggu aktivasi, ringkasan, dan pemberitahuan WhatsApp serta email. Sediakan akses ke login dan CS. Estimasi 1×24 jam kerja berasal dari desain dan perlu dikonfirmasi sebelum dipublikasikan. |
| Gagal diproses | Tampilkan penyebab yang mungkin, ringkasan terakhir, serta opsi edit, kirim ulang, dan hubungi CS. Pengguna masih bisa memperbaiki atau mengirim data yang sama. Penolakan oleh pemeriksa merupakan status terpisah. |

Kedua formulir memiliki indikator langkah, label gratis biaya pendaftaran, panel keuntungan, bantuan WhatsApp, tautan masuk, dan footer. Panel keuntungan memuat foto layanan, pesanan rutin, pencairan dana, dan pelatihan. Angka 1.200+ Mitra pada foto adalah teks contoh yang perlu diverifikasi.

## Urutan pengerjaan

### 1. Siapkan mockup desktop

- [ ] Buat empat frame 1280 px. Gunakan [sistem desain Mitra](desain-mitra.md) dan Plus Jakarta Sans sebagai dasar proyek. Teks SVG berbentuk path sehingga nama font perlu diperiksa lewat perbandingan visual.
- [ ] Pada dua frame formulir, gunakan margin kiri dan kanan 48 px, lebar konten 1184 px, kolom 677 dan 475 px dengan jarak 32 px. Letakkan bagian atas kartu sekitar 170 px dari tepi halaman. Gunakan padding formulir 40 px dan panel keuntungan 32 px.
- [ ] Gunakan latar #FAF8FF, kartu putih bersudut 12 px, bidang masukan setinggi 56 px, dan aksen teal #16B8A6. Periksa kontras teks putih pada tombol dengan warna tema proyek. Gunakan tinggi halaman mengikuti isi.
- [ ] Siapkan satu komponen ringkasan untuk kedua hasil dengan nama, WhatsApp, email, kapasitas, dan alamat. Gunakan kartu tengah selebar maksimal 848 px dengan padding 40 px. Pada layar berhasil, letakkan tahapan verifikasi di atas ringkasan. Pada layar gagal, ganti dengan dua panel penyebab dan solusi.
- [ ] Bandingkan keempat frame dengan SVG pada lebar yang sama. Periksa posisi, potongan foto, pemenggalan teks, tombol, dan footer. Foto tertanam di SVG dapat dipakai sebagai sumber untuk mencocokkan gambar.

### 2. Hubungkan prototipe

- [ ] Tambahkan rute publik usulan `/mitra/register` di [router](../src/main.js). Sesuaikan pemeriksaan sesi dan judul halaman. Arahkan **Daftar Mitra** dari [formulir login](../src/design/LoginForm.vue) ke rute itu. Pertahankan alur Customer. Tautan **Masuk di sini** kembali ke `/mitra/login`.
- [ ] Simpan satu draf dalam memori halaman. Gunakan keadaan langkah 1, langkah 2, mengirim, berhasil, dan gagal. Posisi kembali dari langkah 2 disarankan melalui tombol **Kembali** atau indikator 1 agar isian tetap tersedia. Kontrol ini tambahan di luar SVG.
- [ ] Validasi kolom wajib saat melanjutkan. Tampilkan pesan di bawah kolom dan pindahkan fokus ke kesalahan pertama. Terima nomor dengan spasi atau tanda hubung seperti contoh, lalu normalkan agar +62 tidak ganda. Tampilkan galat email terdaftar di langkah 1.
- [x] Identitas menerima JPG, PNG, atau PDF. Selfie menggunakan kamera langsung atau unggahan JPG dan PNG. Batas masing-masing 5 MB.
- [ ] Buat kapasitas sebagai satu grup pilihan kurang dari 30, 30–70, atau lebih dari 70 kg/hari. SVG menyorot 30–70 dan tidak menandai kapasitas sebagai wajib. Gunakan nilai contoh itu untuk mockup. Tampilkan tanda kosong di ringkasan bila pengguna melewatkannya. Wajibkan persetujuan sebelum mengirim dan pastikan membuka syarat tidak menghapus draf.
- [ ] Simulasikan pengiriman dengan pilihan skenario di lingkungan demo. Kunci tombol selama proses. Pada kegagalan, **Periksa & Edit** membuka draf dan **Coba Kirim Ulang** mengirim data terakhir. Buat akun demo hanya sekali setelah sukses. Jangan tampilkan kata sandi, identitas, atau selfie di ringkasan.
- [x] Hubungkan akun demo di [auth.js](../src/auth.js) dan profil kerja contoh di [applicants.js](../src/applicants.js). Simulasikan kontak CS dan notifikasi.

### 3. Selaraskan aturan produk

| Perbedaan | Usulan untuk prototipe |
| --- | --- |
| SVG menulis minimal 6 karakter, aplikasi menetapkan 8 saat daftar | Pertahankan 8 dalam prototipe fungsional dan sesuaikan petunjuk. Catat perbedaan saat membandingkan mockup. |
| Alur daftar lama memakai OTP, SVG langsung menunjukkan hasil | Hubungkan dua langkah langsung ke simulasi hasil untuk demonstrasi visual. Jika OTP tetap diwajibkan, tambahkan dialog verifikasi sebelum membuat akun. |
| SVG menyebut Admin, sedangkan [PRD](../platform_setrika_prd_arsitektur.md) dan dashboard menunjuk HR | Gunakan “Tim verifikasi” sebagai usulan teks. Pertahankan HR sebagai pemeriksa dan alur pelatihan yang ada. |
| Indikator hasil menyebut “Langkah 1 & 2” lalu “Langkah 2” | Gunakan “Data Mitra” dan “Verifikasi” pada layar hasil. Saat pengiriman gagal, beri label “Gagal dikirim” agar pengguna tahu data belum diterima. |

### 4. Buat empat mockup ponsel dan hubungkan interaksinya

Responsivitas wajib untuk keempat layar. SVG hanya memuat desktop, sehingga ukuran dan susunan berikut merupakan usulan adaptasi. Buat pasangan mockup 375 px dan 1280 px untuk setiap layar. Gunakan komponen dan draf yang sama agar perubahan orientasi tidak menghapus isian.

| Lebar layar | Tata letak |
| --- | --- |
| 320–767 px | Satu kolom dengan margin 16 px dan padding kartu 16 px. Tampilkan indikator langkah dan label gratis pada baris terpisah. Urutkan formulir, bantuan WhatsApp, keuntungan, lalu footer. |
| 768–1023 px | Pusatkan formulir dengan lebar maksimal 677 px. Letakkan panel bantuan dan keuntungan di bawahnya. Pasangkan kolom pendek bila label dan isi muat. |
| Mulai 1024 px | Gunakan dua kolom fleksibel untuk formulir dan panel keuntungan. Batasi lebar konten hingga 1184 px. Pertahankan kartu hasil di tengah. |

- [ ] **Data Mitra** — Susun WhatsApp dan email secara vertikal. Gunakan keyboard telepon untuk WhatsApp serta keyboard email untuk alamat email. Pastikan awalan +62 tidak menutupi angka. Sediakan akses kamera dan galeri untuk selfie, serta pemilih berkas jika kamera tidak tersedia.
- [ ] **Data Tambahan** — Tumpuk pilihan kendaraan dan area. Tampilkan tiga opsi kapasitas dalam satu kolom yang seluruh barisnya dapat diketuk. Letakkan tombol lanjut dan kembali setelah persetujuan.
- [ ] **Berhasil** — Susun tahapan verifikasi secara vertikal. Tampilkan ringkasan satu kolom dengan label di atas nilai. Biarkan email dan alamat panjang membungkus. Tumpuk tombol login dan bantuan.
- [ ] **Gagal** — Susun panel penyebab secara vertikal. Di bawah ringkasan, tampilkan tombol edit, kirim ulang, dan bantuan selebar kartu. Saat kembali mengedit, arahkan fokus ke kolom bermasalah bila diketahui.
- [ ] Gunakan teks input minimal 16 px dan area sentuh minimal 44 × 44 px. Pertahankan tinggi input utama 56 px. Letakkan tombol dalam alur halaman agar tidak menutupi isian atau pesan galat saat keyboard terbuka.

### 5. Uji penerimaan

| Uji | Hasil yang diharapkan |
| --- | --- |
| Keempat layar pada 320, 375, 390, 430, 768, 1024, dan 1280 px | Desktop sesuai acuan. Pada layar sempit tidak ada gulir horizontal, tombol terpotong, atau label bertumpuk. |
| Keyboard ponsel terbuka dan orientasi berubah | Kolom aktif, pesan galat, dan tombol dapat dijangkau dengan menggulir. Isian dan langkah tetap sama. |
| Kamera ditolak, unggahan dibatalkan, nama berkas panjang | Pengguna tetap bisa memilih berkas contoh. Nama berkas tidak mendorong tombol keluar kartu. |
| Data kosong, email salah, berkas di atas 5 MB, persetujuan kosong | Pengguna tetap di langkah terkait dengan pesan spesifik. Isian lain utuh. |
| Kembali, edit, lalu lanjut | Nilai dan berkas contoh tetap ada. Ringkasan mengikuti perubahan terakhir. |
| Gagal, lalu kirim ulang dan klik dua kali | Satu pendaftaran berhasil, satu profil demo, tanpa duplikasi. |
| Berhasil lalu kembali ke login | Akun menunggu verifikasi. Pengguna belum bisa menerima pesanan. |
| Keyboard dan fokus | Tab mengikuti urutan formulir. Pilihan, unggahan, lihat kata sandi, dan aksi hasil dapat dioperasikan tanpa mouse. |
