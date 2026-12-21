# Demo Customer · Profil & Alamat Saya

**Menunggu persetujuan pengguna** · 21 Desember 2026 · 5 tahap · 12 kasus **Belum diuji**

Tujuan demo adalah memperlihatkan bagaimana Customer memperbarui profil, mengelola alamat penjemputan dan memastikan hanya satu alamat berstatus utama. Perubahan berlaku selama halaman aplikasi tetap terbuka. Alur berakhir di daftar alamat atau pratinjau formulir pesanan.

## Acuan dan pembacaan desain

Dua lampiran SVG dalam urutan kirim, tanpa nomor versi atau pratinjau terpisah. Huruf dan ikon berupa path. Pembacaan memakai geometri outline dan atribut SVG. Font asli tidak tercantum. Tiap berkas memuat dua layar desktop berdampingan. Angka berikut dalam satuan SVG, dengan usulan skala 1 banding 1 pada lebar 1280 CSS px.

| ID | Sumber dan posisi | Isi yang terlihat |
| --- | --- | --- |
| A1 | SVG 1, viewBox `0 0 2614 1075`, translate(2 1), 1280 × 1074 | Profil & Alamat Saya. Margin 32, kolom 488 dan 696, sela 32. Kartu profil 488 × 541, avatar 78, tiga input tinggi 56, tombol simpan tinggi 52. Kartu keamanan 488 × 112. Rumah utama 696 × 224 dengan catatan, Kantor 696 × 168 tanpa catatan, sela 20. |
| A2 | SVG 1, translate(1332 1), ukuran sama | Dialog Hapus Alamat “Kantor”? sekitar 448 × 311 di atas daftar, ikon tempat sampah, peringatan permanen, Batal dan Ya, Hapus Alamat setinggi 48. Grup berlatar redup dengan opacity 0,5. |
| B1 | SVG 2, viewBox `0 0 2604 1227`, translate(2 1), 1280 × 1226 | Tambah Alamat Baru. Kartu tengah 768 × 829, ruang isi 702, dua bidang selebar 341 dengan sela 20, alamat tinggi 106, kotak centang 20, Batal dan Simpan Alamat tinggi 48. |
| B2 | SVG 2, translate(1322 1), ukuran sama | Ubah Alamat terisi, label Rumah dan kecamatan Tebet. Jejak navigasi masih menyebut Tambah Alamat Baru. Kotak utama tampak kosong walau Rumah utama di A1. |

Kedua kanvas memiliki width dan height sesuai viewBox. Header putih tinggi 64 dengan Beranda, Pesanan Saya, Bantuan, Buat Pesanan dan avatar 40. Footer tinggi 67 berisi hak cipta 2026, tiga tautan navigasi dan Syarat & Ketentuan. Kartu putih radius 12 di atas #FAF8FF, teks #131B2E dan #3F4850, aksen #16B8A6, sorotan #E2FEF2, garis #BFC7D2 dan aksi hapus #BA1A1A. Ikon rumah, gedung, kamera, kunci dan pensil dapat dipadankan dengan Lucide. Grup memakai filter bayangan, clipPath dan empat mask per berkas untuk garis pemisah. Pola avatar memakai JPEG tertanam 80 × 80 dan tambahan 160 × 160 pada A. Gunakan avatar fiktif lokal. Tidak perlu memuat aset jarak jauh.

## Pijakan kode

Revisi `d3e0d740c583a08c2b3fd2ca46750f11e5f6418d`, tanpa perubahan lokal saat mulai. [README](../README.md) dan [panduan dashboard](dashboard-customer.md) menjelaskan prototipe empat peran. [Manifes](../package.json) dan [konfigurasi Vite](../vite.config.js) menunjukkan satu aplikasi JavaScript, Vue 3, Vue Router 4 dan Vite 8. [App.vue](../src/App.vue) memasang ulang RouterView per path. Gunakan state modul agar navigasi antarlayar mempertahankan hasil simpan. Plus Jakarta Sans dimuat dari [mitra.css](../src/design/mitra.css). Tidak ditemukan workflow di `.github/workflows`.

Rute profil, buku alamat dan pengujian khusus keduanya belum ditemukan di `src/main.js`, `src/customer/`, `src/auth.js`, `src/orders.js` dan `tests/e2e/`. Registrasi hanya meneruskan nomor ke registerCustomer. Sesi menyimpan peran di sessionStorage tanpa ID Customer. Pesanan memakai localStorage lintas tab. Karena itu usulan demo memakai satu profil fiktif per tab tanpa menulis ke penyimpanan pesanan.

## Matriks kebutuhan

Lokasi merujuk kode aktif di bawah `src/`. Nama modul baru di tabel tahap merupakan usulan.

| ID | Elemen dan bukti | Lokasi dan selisih | Keputusan | Tahap |
| --- | --- | --- | --- | --- |
| K01 | Masuk dan kembali dari A1, B1, B2 | [main.js](../src/main.js) createRouter, beforeEach, afterEach hanya mengenali dashboard dan halaman publik Customer | Tambah rute privat dengan meta.role customer, judul, fokus dan posisi gulir | T1 |
| K02 | Header, avatar, jejak dan footer A1–B2 | [CustomerHeader.vue](../src/customer/CustomerHeader.vue) expanded hanya membuka Keluar, ada BrandMark, tautan pesanan lokal. [CustomerPolicy.vue](../src/customer/CustomerPolicy.vue) filter mendukung terms | Tambah menu Profil & Alamat Saya dan varian header halaman akun tanpa logo. Pertahankan Keluar, tambah footer dan jejak | T1 |
| K03 | Profil, keamanan dan daftar A1 | [customer.css](../src/customer/customer.css) .customer-home memiliki warna dan lebar 1216, .customer-profile sudah dipakai menu | Pakai ulang token, tambah tata letak akun tersendiri dan dua kartu alamat | T1 |
| K04 | Nama, WhatsApp, email, Simpan Perubahan A1 | [roles.js](../src/roles.js) roles.customer dan [CustomerHome.vue](../src/customer/CustomerHome.vue) firstName statis. [auth.js](../src/auth.js) normalizePhone, signOut | Tambah profil reaktif, validasi, sapaan dan reset. Pisahkan dari identitas login | T2 |
| K05 | Ubah Foto dan Ubah Kata Sandi A1 | CustomerHome.vue pickPhoto untuk barang, auth.js demoAccount untuk login | Simulasikan pilihan avatar bawaan dan pemberitahuan batas sandi tanpa input rahasia | T2 |
| K06 | Label, penerima, kontak, wilayah, kode pos, alamat, catatan, utama B1–B2 | [useCustomerRegister.js](../src/customer/useCustomerRegister.js) validate hanya punya satu alamat bebas dan aturan telepon | Tambah satu formulir dua mode, gunakan pola validasi telepon dan failOnce | T3 |
| K07 | Tambah, Ubah, Batal, Simpan Alamat A1/B1/B2 | [orders.js](../src/orders.js) blankOrder.address berupa string tanpa ID alamat | Tambah draf terpisah dan simpan berdasarkan ID stabil | T3 |
| K08 | Jadikan Utama, badge dan centang A1/B1/B2 | [useOrders.js](../src/useOrders.js) update menyimpan pesanan, tanpa konsep alamat utama | Tambah primaryId khusus profil, satu perubahan untuk ganti utama | T3 |
| K09 | Hapus hanya pada alamat sekunder A1/A2 | CustomerHome.vue openDialog memakai showModal untuk aksi pesanan | Gunakan pola dialog native, tambah konfirmasi terikat ID dan pemulihan fokus | T4 |
| K10 | Buat Pesanan, Pesanan Saya, Bantuan A1–B2 | CustomerHome.vue openDialog, #pesanan-aktif dan route.query.demo bekerja di beranda saja | Hubungkan dari akun lewat navigasi sekali pakai. Pertahankan formulir pesanan kosong | T5 |
| K11 | Responsif dan regresi, hanya desktop tersedia | customer.css breakpoint 1023, 810, 690, 490. [customer-dashboard.mjs](../tests/e2e/customer-dashboard.mjs) T1-03 mengharapkan Tab langsung ke Keluar | Adaptasi responsif dan perbarui ekspektasi urutan fokus tanpa kehilangan pemeriksaan logout | T5 |

## Alur simulasi yang diusulkan

1. Masuk sebagai Customer demo, buka menu avatar, pilih Profil & Alamat Saya di `/customer/profil`. Gunakan nama awal dari roles.customer agar sapaan konsisten. Contoh perubahan menjadi Dita Contoh, dita@example.test, +62 81200000000. Mulai dengan R1 Rumah utama di Jl. Contoh 1, Cilandak, catatan “Pagar putih”, dan K1 Kantor di Jl. Contoh 2, Tebet. Kontak penerima disalin terpisah dari profil.
2. Ubah Foto mengganti pratinjau antara dua avatar lokal. Simpan memvalidasi nama setelah trim, nomor sesuai pola registrasi dan format email. Keberhasilan memperbarui nama dan avatar di akun serta beranda. Ubah Kata Sandi hanya menampilkan keterangan simulasi. Tidak ada unggah, OTP, perubahan login atau pengiriman pesan.
3. Tambah membuka `/customer/profil/alamat/baru`. Rumah, Kantor, Apartemen atau Lainnya mengisi label yang bisa disunting. Usulan label wajib terisi. Contoh A3 Apartemen, Dita Contoh, nomor contoh di atas, Tebet, 12110, Jl. Contoh 3. Wilayah dari pilihan lokal Cilandak atau Tebet. Nama, nomor, wilayah dan alamat wajib. Kode pos boleh kosong atau lima digit. Catatan untuk Kurir menjadi Catatan untuk Mitra di kartu. Nilai contoh B1 hanya petunjuk.
4. Ubah membuka `/customer/profil/alamat/:id/ubah` dengan salinan data. Jejak terakhir mengikuti judul Ubah Alamat. Batal, Kembali dan pindah halaman membuang draf. Simpan valid menambah satu kartu atau memperbarui ID lama lalu kembali ke daftar. ID tidak ada menampilkan pesan dan jalan kembali tanpa membuat kartu.
5. Centang utama saat menyimpan atau klik Jadikan Utama untuk memindahkan badge dan garis tebal. Utama lama menjadi sekunder. Pada edit utama, centang aktif terkunci sampai alamat lain dipilih sebagai utama. Hapus hanya untuk sekunder. Batal atau Escape menutup tanpa perubahan. Konfirmasi memeriksa ulang ID serta status sebelum menghapus satu kartu. Fokus kembali ke pemicu atau judul daftar jika pemicu hilang.
6. Beranda menuju `/customer`. Pesanan Saya menuju bagian pesanan aktif setelah halaman terpasang. Bantuan dan Buat Pesanan membuka dialog beranda terkait sekali lalu membersihkan parameter aksi. Syarat & Ketentuan menuju `/customer/syarat-kebijakan?doc=terms`, kembali mengikuti perilaku kebijakan saat ini. Demo berhenti sebelum mengirim pesanan. Pertahankan mode demo kosong jika berasal dari sana.
7. Usulan parameter lokal `?gagal=profil`, `?gagal=alamat` atau `?gagal=hapus` pada layar terkait memicu kegagalan sekali pada konfirmasi valid pertama. Tampilkan pesan, pertahankan draf atau dialog, jangan mutasi, lalu izinkan coba ulang. Cegah klik ganda. Tidak ada panggilan layanan untuk semua hasil.
8. Muat ulang di daftar untuk mengembalikan dua kartu dan profil awal. Sesi peran tetap jika sessionStorage tersedia. Keluar juga membersihkan state profil. Buka ulang dari avatar untuk mengulang demo. Tab lain, registrasi dan riwayat pesanan tidak berubah. Penyimpanan akun permanen, verifikasi kontak, sandi, unggah, pencarian wilayah nyata dan integrasi alamat ke checkout ditunda.

## Tahap pelaksanaan setelah izin

Modul Customer berada di `src/customer/` kecuali disebut lain. Tombol tahap berikutnya diberi keterangan belum tersedia selama peninjauan bertahap.

| Tahap | ID kebutuhan | Tujuan dan batas | Prasyarat | Berkas atau modul terdampak | Hasil dan kriteria selesai |
| --- | --- | --- | --- | --- | --- |
| T1 | K01, K02, K03 | Navigasi privat dan daftar awal | Izin T1, data contoh | src/main.js, CustomerHeader.vue, CustomerHome.vue, baru CustomerProfile.vue, AccountLayout.vue, account.css, useCustomerProfile.js | A1 dapat dibuka lewat menu, dua kartu dan satu utama, akses per peran benar |
| T2 | K04, K05 | Sunting profil dan batas keamanan | T1 | CustomerProfile.vue, useCustomerProfile.js, CustomerHeader.vue, CustomerHome.vue | Profil valid tersimpan selama navigasi, gagal dapat diulang, keluar mereset |
| T3 | K06, K07, K08 | Tambah, ubah dan pindah utama | T2 | src/main.js, baru CustomerAddressForm.vue, useCustomerProfile.js, CustomerProfile.vue, account.css | B1/B2 berfungsi, satu ID utama valid setelah setiap perubahan |
| T4 | K09 | Konfirmasi hapus | T3 | CustomerProfile.vue, baru DeleteAddressDialog.vue, useCustomerProfile.js, account.css | A2 dapat dibatalkan, hanya sekunder terpilih bisa hilang |
| T5 | K10, K11 | Hubungkan aksi lintas layar dan periksa regresi | T4 | AccountLayout.vue, CustomerHome.vue, account.css, tests/e2e/customer-dashboard.mjs | Dialog tepat satu kali, empat tampilan dapat dioperasikan di semua lebar, alur dapat diulang |

## Rencana uji

Setelah izin, sebelum menguji tiap tahap, salin [templat](testing/template.md) ke `docs/testing/profil-customer/tahap-N.md`, isi kasus dan ekspektasi, lalu tautkan di [indeks dan standar](testing/README.md). Catat revisi aktual, perubahan lokal, tanggal, penguji, Node, browser, OS, viewport simulasi atau perangkat, hasil dan status tiap percobaan. Simpan bukti tersanitasi di `docs/testing/profil-customer/bukti/tahap-N/`, tampilkan screenshot langsung di Markdown dan sertakan keluaran perintah. Pertahankan kegagalan, alasan hambatan dan uji ulang. Perbarui indeks dan tautkan laporan saat selesai.

Gunakan Node 22.12+ dan Chrome. Untuk pemeriksaan manual pakai `npm.cmd run dev`. Pembanding D adalah A1/A2 pada 1280 × 1074 dan B1/B2 pada 1280 × 1226, zoom 100%, toleransi usulan ±2 CSS px untuk ukuran utama. Bandingkan geometri dan hierarki dengan data fiktif. Setiap kasus dimulai dari reset kecuali dinyatakan lain. Pantau Network sejak awal, abaikan aset lokal dan koneksi pengembangan Vite. Syarat semua aksi adalah nol pengiriman data ke layanan nyata.

| Tahap | ID uji | Kondisi awal dan data fiktif | Langkah atau perintah | Ekspektasi terukur | Bukti yang akan dikumpulkan | Status |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | U01 | Tamu, Mitra, Customer, D | Buka URL profil bergantian lalu akses dari avatar Customer dengan Tab dan Enter | Tamu ke login Customer, Mitra ke /mitra, Customer ke A1 dengan judul profil | URL dan tangkapan A1 | Belum diuji |
| T1 | U02 | A1, D, R1 dan K1 | Ukur header, kolom, kartu, footer dan urutan Tab, kembali lewat Beranda | Tinggi 64 dan 67, kolom 488/696, sela 32, satu badge R1, fokus terlihat, kembali ke /customer | Screenshot penuh dan ukuran DOM | Belum diuji |
| T2 | U03 | A1, D, gagal=profil | Kosongkan nama, isi nomor dan email salah, simpan. Koreksi dengan data Dita, ganti avatar, simpan dua kali berturut setelah pesan gagal | Tiga kesalahan, kegagalan simulasi tidak mengubah profil, coba ulang menampilkan Dita dan avatar pilihan di kedua layar | Gambar gagal dan sukses, Network | Belum diuji |
| T2 | U04 | Dita tersimpan, D | Buka Ubah Kata Sandi, tutup, keluar, masuk kembali | Penjelasan tanpa kolom sandi, nol unggahan, nama dan avatar awal kembali | Gambar pemberitahuan dan profil awal, log jaringan | Belum diuji |
| T3 | U05 | B1, D, gagal=alamat | Coba empat label dengan keyboard, kirim kosong dan kode 12, isi A3, centang utama dengan Spasi, simpan lalu ulangi setelah gagal | Kesalahan per bidang, dua kartu saat gagal, tiga setelah sukses, hanya A3 utama | B1, validasi, daftar akhir dan Network | Belum diuji |
| T3 | U06 | A1, D | Jadikan K1 utama, ubah R1 ke Tebet, batalkan lalu ulangi dan simpan. Edit K1 | B2 memuat data R1, batal mempertahankan Cilandak, simpan mengubah hanya R1, dua kartu, K1 tetap utama dan terkunci | B2 serta daftar sebelum dan sesudah | Belum diuji |
| T3 | U07 | Sesi Customer, D | Akses edit ID hilang, kembali. Tambah A3 lalu muat ulang saat mengedit A3 | Kedua akses ID hilang memberi pesan dan tautan kembali, tersisa R1 dan K1 | Gambar pesan dan daftar | Belum diuji |
| T4 | U08 | A2, D, K1 sekunder | Hapus Kantor, siklus Tab dan Shift+Tab, Escape, ulangi dengan Batal | Dialog 448 × 311, fokus tetap di dalam lalu kembali ke Hapus, dua kartu utuh | A2 dan urutan fokus | Belum diuji |
| T4 | U09 | A1, D, gagal=hapus | Konfirmasi K1, ulangi setelah gagal dengan klik ganda | Gagal menyisakan dua kartu, sukses hanya R1 tanpa Hapus, fokus judul daftar | Gambar kedua hasil dan Network | Belum diuji |
| T5 | U10 | A1 dan B1, D, mode normal lalu kosong | Buka Pesanan Saya, Bantuan, Buat Pesanan, tutup tiap dialog dan muat ulang. Ikuti tautan syarat | Bagian pesanan terlihat, tiap dialog terbuka sekali, alamat checkout kosong, jumlah pesanan tetap, filter syarat aktif | URL, screenshot dialog, jumlah dan Network | Belum diuji |
| T5 | U11 | A1–B2, D lalu 1024 × 768, 768 × 1024, 390 × 844, 320 × 568 | Pakai label panjang, telusuri kontrol dengan Tab, Enter, Spasi, Escape. Ukur overflow dan bidang | D sesuai ukuran acuan, usulan kolom profil bertumpuk pada ≤1023 dan bidang pada ≤690, scrollWidth ≤ clientWidth, tombol terjangkau, fokus terlihat | Galeri per ukuran, dimensi dan catatan fokus | Belum diuji |
| T5 | U12 | Dua tab, R1/K1, D | Tambah A3, jadikan utama, hapus K1, muat ulang daftar dan ulangi alur. Jalankan regresi dashboard tahap 1 dan 2 lalu build | Kedua putaran berakhir dengan R1/A3 dan satu utama A3, tab lain tetap R1/K1, menu dan checkout lama berfungsi, perintah keluar 0 | Gambar tiap putaran, log perintah dan jaringan | Belum diuji |

Untuk U12, perintah yang tersedia adalah `node tests/e2e/customer-dashboard.mjs 1`, `node tests/e2e/customer-dashboard.mjs 2` dan `npm.cmd run build`. Skrip Playwright Core membuat server Vite sendiri dan menulis ke folder bukti dashboard lama. Sebelum menjalankannya, arahkan keluaran ke folder bukti baru dan sesuaikan T1-03 untuk memeriksa Profil & Alamat Saya lalu Keluar dan Escape. Kasus profil di atas merupakan usulan manual. [Laporan dashboard tahap 3](testing/dashboard-customer/tahap-3.md) mencatat kendala tab Mitra, sehingga hasil lama tidak menjadi bukti untuk demo ini.

## Risiko dan keputusan terbuka

- **Konsistensi desain.** Usulan B2 memakai jejak Ubah Alamat dan status utama dari data. Konfirmasi apakah dua perbedaan dari SVG ini diterima. Ukuran seluler, pesan kesalahan dan pola fokus belum digambarkan.
- **Identitas dan reset.** Usulan mengikuti nama dashboard, menggunakan avatar lokal dan menghapus perubahan saat refresh. Data registrasi tidak diteruskan. Konfirmasi bila demo perlu bertahan setelah refresh.
- **Alamat dan pesanan.** Area pesanan saat ini tetap Cilandak, sedangkan B2 menampilkan Tebet. Usulan membatasi pilihan wilayah ke data contoh dan membiarkan checkout kosong. Mengisi otomatis alamat utama perlu keputusan tambahan tentang wilayah layanan.
- **Komponen bersama.** Perubahan menu dapat mengganggu fokus, logout dan navigasi dashboard. Batasi gaya akun, jaga parameter demo dan periksa kontras tombol hijau serta teks kecil sebelum menyetujui hasil visual.

**Menunggu keputusan pengguna** — revisi rencana, tunda, izinkan tahap tertentu atau izinkan seluruh T1–T5.
