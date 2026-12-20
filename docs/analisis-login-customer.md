# Desain dan implementasi login Customer

**Tahap 1–5 selesai** · 20 Desember 2026 · Acuan awal `5457274`, perubahan akhir di atas `0b070db`

Rekomendasi saya adalah menyesuaikan tampilan `/customer/login` sambil memakai kembali alur autentikasi demo. Kedua metode masuk sudah tersedia. Perubahan terbesar ada pada identitas merek, pesan layanan, tata letak dan bantuan di bagian bawah halaman.

## Cakupan desain login

[Buka SVG asli dalam ukuran penuh](referensi-login-customer.svg). Kanvas 2637 × 1658 memuat judul presentasi dan dua tampilan 1280 × 1132. Kiri menunjukkan WhatsApp aktif, kanan menunjukkan Email aktif. Keduanya menggambarkan satu halaman dengan pilihan metode. Judul “CUSTOMER APPS” dan jarak antarcontoh berada di luar halaman aplikasi.

![Dua contoh login desktop Customer dengan panel layanan yang sama dan formulir berbeda](referensi-login-customer.svg)

SVG tidak memperlihatkan versi ponsel, verifikasi OTP, pendaftaran, pemulihan, kesalahan, atau [dashboard Customer](dashboard-customer.md). Usulan ini mempertahankan fungsi yang ada pada layar lanjutan. Integrasi pengiriman OTP, perubahan sesi, pemesanan dan desain ulang dashboard di luar cakupan.

## Perbandingan dengan kode sebelum Tahap 2A

Analisis awal berdasarkan struktur, teks berbentuk kurva dan aset SVG serta pembacaan kode. Ukuran CSS di bawah dilengkapi pengukuran browser pada Tahap 1.

| Area | Desain yang diterima | Kondisi saat ini dan dampak |
| --- | --- | --- |
| Rute dan metode | Dua pilihan dalam satu kartu. | [Router](../src/main.js) memakai [halaman login](../src/LoginPage.vue) yang sama untuk empat peran. Customer membuka WhatsApp secara default, sementara `/customer/login?method=email` langsung membuka Email. Pertahankan kedua akses dan tujuan sukses `/customer`. |
| Tata letak | Margin horizontal 48 px, dua panel 572 px, sela 40 px, padding 40 px dan radius 12 px. Panel kiri setinggi 878 px. Kartu WhatsApp 554 px dan Email 666 px, keduanya terpusat vertikal di kanan. | [CSS login](../src/design/login.css) sudah membatasi lebar ke 1184 px. Pada lebar 1280 px, sela dan padding bernilai 38,4 px, radius panel 16 px. Sesuaikan jarak khusus Customer. Biarkan tinggi mengikuti isi agar pesan kesalahan tidak terpotong. |
| Warna dan tipografi | Latar #FAF8FF, gradasi hijau toska, dua lingkaran dekoratif, bidang #F2F3FF, aksen kuning #FFD166. | [Tema bersama](../src/design/mitra.css) sudah memuat warna dasar gradasi, latar dan kuning. Panel memakai lapisan gelap, dekorasi radial dan bidang #F1F3FC. Pertahankan Plus Jakarta Sans sebagai asumsi karena kurva SVG tidak memastikan font. |
| Identitas | Ikon setrika, “RAPIH.IN”, “Home Care & Services”, judul “Pakaian Rapi & Harum tanpa repot” dan pesan tentang waktu bersama keluarga. | [Logo bersama](../src/BrandMark.vue) menampilkan rapih.in. [Konten Customer](../src/roles.js) menekankan penjemputan dengan judul “Pakaian rapi, tanpa repot”. Batasi varian merek dan teks baru pada login Customer. |
| Foto dan manfaat | Foto 492 × 192 px dengan tulisan “Dipercaya 1.200+ Pelanggan”. Tiga manfaat berjudul “Tepat Waktu”, “Harga Transparan” dan “Status Pesanan”. | [Foto yang tersedia](../src/design/layanan.jpg) identik per byte dengan JPEG tertanam. Gunakan kembali dengan potongan sesuai contoh. Saat ini label foto “Setrika Service & Care”, manfaat pertama “Jemput dan antar” dan ikon mengukur 38 px dibanding 44 px di desain. |
| Kepala formulir | Lencana “Layanan Care Pakaian Terpercaya”, judul “Masuk ke Akun Anda” dan ajakan membuat pesanan. | Saat ini lencana “Portal Customer · Demo”, judul menyebut peran dan deskripsi juga menyebut pelacakan. Pertahankan penjelasan bahwa ini simulasi jika lencana diganti. |
| WhatsApp | Pemilih metode, input dan tombol setinggi 56 px. Label “Nomor WhatsApp / HP”, awalan +62, contoh 812-3456-7890 dan petunjuk tanpa nol awal. | [Pemilih metode](../src/design/LoginMethod.vue) memakai label pendek “WhatsApp”. [Formulir](../src/design/LoginForm.vue) sudah memiliki +62, contoh berspasi dan keterangan OTP demo. [Normalisasi](../src/auth.js) menerima tanda hubung, spasi, 0 dan +62. Petunjuk baru tidak perlu memperketat validasi. |
| Email | Petunjuk email generik, kata sandi dengan ikon mata, “Lupa Kata Sandi?”, tombol “Masuk” dan “Daftar Sekarang”. | Ikon, pemulihan dan pendaftaran sudah berfungsi dalam simulasi. Saat ini contoh memakai email demo, tombol “Masuk sebagai Customer” dengan panah dan “Daftar Customer”. Sesuaikan label untuk langkah masuk saja. |
| Demo dan footer | Tidak terlihat pintasan demo. Footer setinggi 66 px memuat hak cipta, “Syarat & Kebijakan” dan “Hubungi Customer Support”. | Saat ini ada “Gunakan akun demo”, peringatan data fiktif serta dialog “Privasi demo” dan “Bantuan masuk”. Dialog menjelaskan simulasi. Belum ada tujuan kebijakan atau kontak dukungan pada halaman ini. |

## Keputusan desain pada 20 Desember 2026

| Poin | Keputusan dan tindak lanjut |
| --- | --- |
| 1. Klaim pelanggan | **Disetujui untuk demo.** Pakai “Dipercaya 1.200+ Pelanggan” sebagai contoh dan pertahankan penanda demo. Validasi jumlah sebelum produksi. |
| 2. Kontras tombol | **Disetujui.** Ikuti tampilan baru dengan penyesuaian kontras. Putih pada #16B8A6 hanya sekitar 2,49 banding 1. Uji warna toska yang lebih gelap dengan target minimal 4,5 banding 1 untuk teks biasa. Warna akhir ditentukan saat pengujian. |
| 3. Akses demo | **Disetujui.** Pindahkan “Gunakan akun demo” ke “Bantuan masuk”. Sediakan akses bantuan yang terlihat di dekat formulir, terpisah dari kontak dukungan. Pertahankan peringatan data fiktif dan perbarui [panduan login](login.md) saat implementasi. |
| 4. Kebijakan dan dukungan | **Desain baru diterima.** “Syarat & Kebijakan” menuju halaman khusus sesuai [SVG pelanggan](referensi-syarat-customer.svg). Desain menyebut WhatsApp setiap hari pukul 07.00–21.00 WIB, tetapi tidak mencantumkan nomor tujuan. Lihat rincian di bawah. |
| 5. Ponsel | **Disetujui.** Adaptasi desktop dengan pola responsif yang ada. Pada lebar sampai 880 px, tampilkan merek dan formulir sebelum foto dan manfaat dalam satu kolom. Ringkas judul bila layar pendek. |

## Poin 4 · Syarat & Ketentuan serta Kebijakan Privasi Pelanggan

[Buka desain lengkap 1280 × 2888](referensi-syarat-customer.svg). Judul presentasi di atas berada di luar halaman. Area aplikasi dimulai pada y = 219. Desain menunjukkan satu halaman dokumen dengan informasi bantuan. Tidak ada layar percakapan atau formulir dukungan terpisah.

### Struktur dan perilaku yang direncanakan

- **Akses publik.** Usulan rute `/customer/syarat-kebijakan` perlu dapat dibuka dari login tanpa sesi, lewat tautan langsung dan setelah muat ulang. [Router](../src/main.js) saat ini mengalihkan pengunjung tanpa sesi ke login dan rute tak dikenal ke halaman awal. Batasi pengecualian pada dokumen publik. Pertahankan proteksi dashboard.
- **Navigasi.** SVG menampilkan Beranda › Registrasi › dokumen, lalu kartu judul, lencana “Dokumen Resmi Pelanggan” dan versi Desember 2026. [Registrasi Customer](../src/design/LoginForm.vue) saat ini berupa langkah formulir. Usulan untuk akses dari login adalah menyediakan jalan kembali ke login dan menampilkan Registrasi hanya bila dibuka dari langkah tersebut. Jangan menautkan ke registrasi Mitra.
- **Isi desktop.** Margin 32 px, daftar isi 384 px, sela 32 px, area baca 800 px. Daftar isi menyorot bagian aktif. Usulan interaksi untuk “Semua Dokumen” adalah menampilkan kelima bagian secara default, “Syarat & Ketentuan” menampilkan 1–4 dan “Kebijakan Privasi” menampilkan 5. Sesuaikan daftar isi dengan pilihan dan arahkan fokus ke judul saat pengguna memilih bagian.
- **Ponsel.** Usulkan daftar isi yang bisa dibuka dan ditutup di atas artikel. Biarkan pilihan dokumen dan kartu pembayaran tersusun vertikal bila ruang sempit. Pastikan seluruh teks bisa dibaca tanpa menggulir ke samping.
- **Bantuan.** Footer dokumen memuat Beranda, Bantuan dan Syarat & Ketentuan. Usulkan agar Bantuan dan “Hubungi Customer Support” di login mengarah ke informasi dukungan yang sama. Selama nomor resmi belum tersedia, tampilkan informasi jam layanan dari desain dalam demo dan jelaskan kontak belum tersedia. Aktifkan tautan WhatsApp setelah nomor dan jam operasional dikonfirmasi. Hindari nomor contoh sebagai tujuan kontak.

### Isi desain dan kesenjangan fungsi

Tabel ini merangkum naskah dalam desain untuk ditinjau sebelum publikasi. Persetujuan tampilan tidak menetapkan kebijakan operasional atau menambah fitur transaksi.

| Bagian | Informasi dalam SVG | Perbandingan dengan aplikasi |
| --- | --- | --- |
| 1. Ketentuan umum | Usia minimal 17 tahun atau izin wali, nama lengkap, WhatsApp aktif, alamat dan patokan. | Pendaftaran demo menggunakan email dan sandi. Persyaratan ini belum diterapkan sebagai validasi pendaftaran. |
| 2. Layanan dan penimbangan | Timbang ulang di lokasi, catat jumlah dan kondisi pakaian, sampaikan ringkasan berat dan biaya. | [Dashboard](dashboard-customer.md) menampilkan berat aktual dan tinjauan harga. Prosedur lapangan perlu dikonfirmasi. |
| 3. Pembayaran dan pembatalan | QRIS, transfer melalui Virtual Account dan pembatalan gratis sebelum mitra berangkat. | [CustomerHome](../src/customer/CustomerHome.vue) menyediakan dua metode simulasi. Belum ada aksi pembatalan berdasarkan keberangkatan mitra. |
| 4. Jaminan dan klaim | Lapor maksimal 1 × 24 jam setelah pengantaran dengan foto dan nomor pesanan. Tindak lanjut maksimal dua hari kerja. | Bantuan pesanan saat ini berupa panduan. Alur pengajuan klaim dan batas waktu layanan perlu dikonfirmasi. |
| 5. Privasi dan data pribadi | Tujuan penggunaan dan batas pembagian data, pembaruan serta permintaan penghapusan melalui profil atau layanan pelanggan. | Demo memakai penyimpanan browser. Belum tersedia pengaturan profil Customer untuk memenuhi alur tersebut. Pertahankan keterangan privasi demo. |

## Hasil Tahap 1 dan batas perubahan

[Laporan pengujian dan delapan screenshot](testing/login-customer/tahap-1.md) merekam kondisi awal. Berikut hasil Chrome pada viewport 1280 × 1132 dalam piksel CSS yang dibulatkan. Posisi dihitung dari sudut kiri atas halaman tanpa judul presentasi SVG.

| Elemen | Aplikasi saat ini | Desain | Implikasi |
| --- | --- | --- | --- |
| Panel layanan | 573 × 739 di (48, 166) | 572 × 878 di (48, 104) | Pertahankan margin kiri. Susun ulang isi dan jarak vertikal. |
| Foto | 496 × 200 | 492 × 192 | Gunakan foto yang sama dan sesuaikan pemotongan. |
| Kartu WhatsApp | 573 × 600 di (659, 236) | 572 × 554 di (660, 288) | Pindahkan pintasan demo. Sediakan ruang tambahan untuk kesalahan. |
| Kartu Email | 573 × 673 di (659, 200) | 572 × 666 di (660, 232) | Pertahankan pemusatan vertikal yang independen dari tinggi panel kiri. |

Pada simulasi 390 × 844, kedua kartu selebar 362 px dan berada di atas foto. Pertahankan urutan ini. Jangan tetapkan tinggi kartu secara kaku karena pesan validasi menambah 52 px pada LC-08. Acuan desktop boleh berbeda untuk kontras, peringatan demo dan akses bantuan sesuai keputusan di atas.

**Batas teknis untuk tahap berikutnya**

- Gunakan `html[data-role="customer"] .portal` sebagai batas gaya login. Router sudah menetapkan peran dan LoginPage memiliki elemen akar `.portal`. Hindari mengubah variabel global di `:root` dan komponen merek untuk seluruh portal.
- Gunakan properti `role` di LoginPage dan LoginForm untuk konten khusus Customer. Batasi label baru pada langkah masuk. Pertahankan perilaku OTP, registrasi, pemulihan, sesi dan rute yang ada. Jangan menggandakan logika autentikasi.
- Bandingkan kembali Mitra, HR dan Admin dengan LC-03 sampai LC-05. Pisahkan halaman publik Tahap 2B dari aturan login dan dashboard.

## Rencana pengembangan

Tahap 2A menyesuaikan panel layanan, foto dan footer. Tahap 2B mengganti ringkasan kebijakan dengan halaman publik `/customer/syarat-kebijakan`. Filter menampilkan 5, 4 atau 1 bagian. Daftar isi bisa dilipat sampai lebar 980 px. Jam bantuan memakai sumber yang sama dengan dialog login. Formulir registrasi dibuka kembali tanpa menyimpan isian. Konten kebijakan masih berupa contoh untuk demo.

[Laporan lokal Tahap 2B](testing/login-customer/tahap-2b.md) mencatat sepuluh kelompok pemeriksaan lulus. Seluruh tautan ke `docs/testing/` mengacu pada arsip lokal yang dikecualikan dari Git. Pengujian dapat diulang melalui [skrip dokumen](../tests/e2e/customer-policy.mjs) dan [skrip login](../tests/e2e/login-customer.mjs).

| Tahap | Pekerjaan | Kriteria selesai |
| --- | --- | --- |
| 1. Sepakati acuan dan batas perubahan | Catat keputusan di atas, siapkan laporan dari [templat](testing/template.md) sebelum pengujian dan ambil screenshot awal untuk kedua metode serta peran lain. Tentukan pembeda khusus login Customer di LoginPage. | Ada acuan sebelum perubahan dan daftar penyimpangan dari SVG yang disetujui. Kedua metode tetap memakai satu rute login. Rute publik untuk dokumen dibahas terpisah. |
| 2A. Tata letak dan panel layanan | Sesuaikan grid, warna lokal, merek, foto, manfaat dan footer. Batasi gaya pada halaman login Customer agar tema bersama dan dashboard tetap sama. | Pada 1280 × 1132, posisi dan ukuran panel mengikuti acuan. Pada 1366 × 768 semua konten dapat dijangkau tanpa gulir horizontal. Tautan footer membuka tujuan yang sesuai label. |
| 2B. Dokumen dan bantuan | Bangun halaman publik sesuai SVG kedua, tautkan dari footer, sediakan daftar isi, filter, jalan kembali dan informasi dukungan. | Akses langsung dan muat ulang berhasil tanpa login. Filter menampilkan 5, 4 dan 1 bagian. Semua tautan dapat digunakan tanpa membuka dashboard privat atau menghubungi nomor fiktif. |
| 3. Formulir dan alur masuk | Sesuaikan lencana, judul, pilihan metode, input, ikon, tombol, pendaftaran dan akses demo. Pertahankan penanganan OTP, pemulihan dan sesi di komponen yang sudah ada. | Beralih metode tidak menggeser panel kiri. Nomor dengan tanda hubung diterima. OTP salah, kedaluwarsa, kirim ulang, email salah, tampilkan sandi, daftar, pemulihan dan kedua jalur sukses dapat dicoba. |
| 4. Layar kecil dan aksesibilitas | Periksa lebar 320, 390, 768, 880 dan 881 px, layar pendek, zoom 200%, navigasi keyboard, fokus dialog, metode aktif, kontras dan pesan kesalahan. | Label dan tombol terbaca, fokus terlihat, kesalahan diumumkan, formulir tetap dapat digunakan tanpa konten bertumpuk atau terpotong. |
| 5. Regresi dan serah terima | Bandingkan dua metode login dan halaman dokumen dengan masing-masing SVG. Uji akses publik, navigasi kembali dan isolasi sesi. Uji login Mitra, HR dan Admin, pengalihan sesi aktif, logout dan akses dashboard. Jalankan `npm run build`. Perbarui panduan dan [indeks laporan](testing/README.md). | Laporan memuat revisi, lingkungan, hasil aktual, screenshot, keluaran build, kegagalan awal dan uji ulang sesuai standar proyek. Setiap selisih visual yang tersisa dijelaskan. |

## Hasil akhir

Formulir Customer mengikuti [panduan login](login.md). Tombol **Bantuan masuk** membuka pintasan akun demo. Dialog dukungan tetap terpisah. Pada 1280 × 1132, kartu WhatsApp berukuran 572 × 554 di (660, 288) dan Email 572 × 666 di (660, 232). Panel layanan tetap di (48, 104). Kontrol utama setinggi 56 px pada ukuran acuan. Warna tombol #007E72 memberi kontras 4,97 banding 1 dengan teks putih. Tampilan menambahkan bantuan dan penanda demo serta memakai gradasi lebih gelap dari SVG.

[Laporan lokal Tahap 3–5](testing/login-customer/tahap-3-5.md) mencatat 12 kelompok lulus, termasuk OTP simulasi, pendaftaran, pemulihan, navigasi keyboard, dokumen, empat sesi terpisah dan build produksi. [Skrip akses](../tests/e2e/customer-access.mjs) melengkapi skrip regresi. Pengujian responsif memakai viewport simulasi. Nomor dukungan, jumlah pelanggan dan naskah kebijakan masih perlu dikonfirmasi sebelum produksi.
