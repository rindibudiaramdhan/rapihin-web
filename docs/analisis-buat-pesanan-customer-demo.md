# Customer · Buat Pesanan Setrika Baru

**Menunggu persetujuan** · 23 Desember 2026 · 5 tahap · 15 kasus **Belum diuji**

![Desain desktop Buat Pesanan dengan pilihan layanan, berat dan pewangi, foto pakaian, alamat, pembayaran serta ringkasan](referensi-buat-pesanan-customer.svg)

[Buka SVG asli ukuran penuh, 1284 × 2569](referensi-buat-pesanan-customer.svg)

## Keputusan yang memengaruhi demo

Usulan utama adalah mengganti dialog pembuatan pesanan dengan satu halaman yang dapat digulir. Pelanggan memilih layanan, melengkapi data, memeriksa ringkasan dan membuat satu pesanan lokal berstatus “Mencari mitra”. Lima nomor pada SVG menandai bagian formulir dalam satu layar.

| Yang terlihat di desain | Kondisi aplikasi | Usulan yang perlu disetujui |
| --- | --- | --- |
| Ringkasan di kiri bawah, sisi kanan kosong. Tidak terlihat tanggal, total atau tombol kirim | Dialog memiliki tanggal jemput, estimasi dan tombol Buat pesanan | Pertahankan tanggal bersama jadwal. Tambahkan estimasi dan tombol di kanan ringkasan. Pada ponsel letakkan di bawahnya |
| Tiga layanan, termasuk perawatan per potong | Katalog daily dan linen, semua per kg | Tampilkan tiga layanan SVG untuk pesanan baru. Pertahankan linen untuk membaca pesanan lama. Gunakan satuan eksplisit sampai ke tampilan Mitra |
| Foto Pakaian bertanda bintang | Foto opsional | Wajibkan satu foto untuk pesanan baru dalam demo ini. Sediakan unggah jika kamera tidak tersedia |
| QRIS dipilih sebelum pesan | Pembayaran dilakukan sesudah persetujuan harga | Simpan pilihan sebagai preferensi. Pembayaran tetap menunggu konfirmasi harga |
| Catatan pada formulir dan ringkasan berbeda | Belum ada isian catatan untuk mitra | Tampilkan isi aktual yang sama di keduanya. Biarkan kosong pada awal demo |

## Sumber dan pemetaan kode

- Lampiran SVG pengguna, versi desain tidak dicantumkan. Tidak tersedia pratinjau lain, desain seluler, keadaan gagal atau layar sukses. Acuan di atas adalah desain, bukan hasil uji. Nama dan kontak pada mockup dianggap contoh. Gunakan data fiktif proyek untuk simulasi.
- `viewBox="0 0 1284 2569"`, latar 1280 × 2568 dengan translasi (2,1). Semua posisi tabel di bawah sudah dikurangi offset. Bandingkan pada lebar CSS 1280, zoom 100%. Tinggi mengikuti konten. Ada 8 grup, 101 path, 69 persegi panjang, 2 mask dan 8 filter. Avatar 35 × 35 menggunakan pola dengan transformasi matriks dan JPEG tertanam 132 × 72. Tidak ada aset jaringan. Teks berupa kontur sehingga font tidak dapat dipastikan.
- Gunakan Plus Jakarta Sans Variable dari `src/design/mitra.css`, ikon Lucide dan ikon setrika lokal. Latar #FAF8FF, kartu putih radius 12, garis #BFC7D2, pilihan mint #E5FFFC berbingkai #16B8A6, tanda terpilih #006C49. Lebar konten 1216, margin 32, sela vertikal 24. Warna pilihan dilengkapi tanda dan status kontrol.
- Revisi `fcdf8aa`. Sebelum analisis terdapat empat berkas lokal belum dilacak Git, yaitu [rencana beranda](analisis-beranda-customer-demo.md), [rencana detail penjemputan](analisis-detail-pesanan-customer-penjemputan-demo.md) dan dua SVG terkait. Keduanya masih rencana. Pesan Lagi dan rute detail baru tidak menjadi prasyarat.
- [Manifes](../package.json) dan `vite.config.js` menunjukkan satu aplikasi JavaScript Vue 3.5, Vue Router 4, Vite 8 dan Playwright Core. Tidak ditemukan workflow di `.github/workflows`. [Panduan Customer](dashboard-customer.md) menjelaskan simulasi. [Router](../src/main.js) memakai createWebHistory dan beforeEach per peran. CustomerHome saat ini menangani dialog, validasi dan penyimpanan.

## Matriks kebutuhan

Komponen tanpa prefiks berada di [src/customer](../src/customer). CustomerCreateOrder.vue dan useOrderDraft.js adalah usulan. Rute pembuatan, tarif per potong dan preferensi awal pembayaran belum ditemukan di src/main.js, src/customer dan src/orders.js.

| ID | Elemen atau aksi | Bukti desain | Kode dan simbol | Selisih dan keputusan | Tahap |
| --- | --- | --- | --- | --- | --- |
| K1 | Masuk, kembali dan navigasi | Header 64, jejak Beranda › Buat Pesanan, judul di panel y 140 tinggi 142, footer empat tujuan | src/main.js routes, CustomerHome.vue onMounted dan openDialog, CustomerHero.vue create, CustomerActiveOrder.vue create, AccountLayout.vue links | Tambah /customer/pesanan/baru. Pakai pola CustomerHeader dan footer akun tanpa tombol buat ganda. Pertahankan akses dari profil dan keadaan kosong | T1 |
| K2 | Layanan wajib | Panel y 306 tinggi 394. Tiga kartu berikon setrika, gantungan dan pakaian | src/orders.js services dan serviceName, CustomerHome.vue estimate | Pilihan tunggal Reguler Rp7.000/kg memakai daily, tambah Hanger Rp8.000/kg dan Sensitif Rp15.000/pcs. Simpan ID stabil | T2 |
| K3 | Berat atau jumlah dan pewangi | Panel y 724 tinggi 342. Kontrol 5 kg, dua tombol 40, empat pilihan aroma | src/orders.js blankOrder, perfumes, quote, CustomerHome.vue form | Ganti angka awal 3 menjadi 5 kg. Sediakan input dan tombol kurang/tambah. Sesuaikan satuan, keterangan penimbangan dan aroma | T2 |
| K4 | Foto pakaian | Panel y 1090 tinggi 339. Area kamera 1164 × 192, garis putus 6/4 | CustomerHome.vue pickPhoto dan photoRequest, CustomerPhotoCamera.vue stop, useProfilePhoto.js thumbnail | Pakai validasi dan pengecilan foto pakaian. Tiru alur ambil, ulang, unggah dan batal. Hindari pemotongan persegi khusus avatar | T3 |
| K5 | Alamat pelanggan | Panel y 1453 tinggi 457. Kartu alamat 1166 × 81, Ubah Alamat dan Gunakan Lokasi Saat Ini | useCustomerProfile.js book.primaryId dan book.addresses, useCustomerRegister.js detectLocation | Ganti textarea bebas dengan pemilih alamat dan koreksi manual untuk pesanan ini. Simulasikan lokasi tanpa GPS dan tanpa mengubah buku alamat | T3 |
| K6 | Jadwal dan catatan | Pagi 08–11, Siang 13–16, Sore 16–19, catatan opsional | src/orders.js slots dan isoDay, CustomerHome.vue form.day, src/partner/PartnerHome.vue | Gunakan slot SVG dalam WIB untuk pesanan baru. Simpan tanggal dan catatan terpisah dari patokan alamat. Tampilkan catatan di detail Mitra | T3 |
| K7 | Metode wajib | Panel y 1934 tinggi 178, dua kartu QRIS dan Transfer Bank | CustomerHome.vue payment, payOrder dan mode payment | Simpan preferredPayment. Usulan Transfer Bank memakai simulasi Virtual Account yang ada. Isikan method hanya setelah pembayaran berhasil | T4 |
| K8 | Ringkasan dan estimasi | Panel (32,2136) 605 × 304, enam baris | CustomerHome.vue estimate dan customer-quote, src/OrderPrice.vue | Tampilkan nama penerima, alamat, layanan, metode, pewangi dan catatan dari satu draf. Tambah jumlah, tarif, antar-jemput dan estimasi di kanan | T4 |
| K9 | Kirim dan tindak lanjut | Tombol kirim tidak terlihat di SVG | CustomerHome.vue createOrder, src/useOrders.js update, src/orders.js appendOrderEvent | Pindahkan pembuatan ke halaman, tangkal klik ganda dan tampilkan nomor baru saat kembali ke daftar. Pertahankan dialog review dan payment | T4 |
| K10 | Konsistensi satuan lintas peran | Sensitif berharga per pcs | src/partner/PartnerHome.vue validWeight dan actualWeight, PartnerDashboard.vue, PartnerIncome.vue, src/OrderPrice.vue, CustomerActiveOrder.vue | Gunakan jumlah bulat dan label potong untuk Sensitif. Pertahankan perhitungan kilogram lama. Periksa juga catatan aktivitas di src/useOrders.js transition | T2, T5 |
| K11 | Layar sempit dan keyboard | Hanya desktop, tombol alamat berdampingan | account.css .account-main, customer.css media 1023 dan 690, useCustomerProfile.js focusError | Tambah gaya khusus halaman. Usulkan ringkasan bertumpuk di bawah 1024 px dan pilihan satu kolom bila sempit. Fokus kesalahan pertama | T5 |

## Alur dan data simulasi

1. Masuk sebagai Customer demo, klik Buat Pesanan. Arahkan juga `/customer?aksi=create` ke halaman baru sambil mempertahankan `demo=kosong`. Beranda dan Pesanan Saya kembali ke /customer dan #pesanan-aktif. Bantuan mengikuti aksi=help. Avatar membuka profil atau keluar. Footer mengulang navigasi dan membuka syarat melalui doc=terms. Batal atau keluar halaman membuang draf tanpa membuat pesanan.
2. Awali dengan Reguler 5 kg, Lavender Segar, alamat utama R1 milik Rani Contoh, besok pagi WIB, QRIS, tanpa foto dan catatan. Pilihan lain adalah Bunga Sakura, Blossom dan Pewangi Sendiri. Usulan semua tanpa tambahan biaya. Gunakan radio dengan label, pilihan tunggal dan tanda centang.
3. Untuk kg gunakan 0,5–30 dengan ketelitian 0,1, tombol ±1 kg dibatasi rentang dan minimum tagihan 1 kg. Sensitif mulai 1 potong dan hanya menerima bilangan bulat positif. Simpan nilai terakhir tiap satuan saat berganti layanan. Gunakan tarif × jumlah tertagih + Rp10.000 antar-jemput. Contoh Reguler 5 kg Rp45.000, Hanger 5 kg Rp50.000 dan Sensitif 2 potong Rp40.000. Simpan jumlah potong terpisah dari berat. Pesanan tanpa informasi satuan tetap dibaca sebagai kg.
4. Ambil contoh foto pakaian melalui simulasi kamera lokal atau unggah JPEG, PNG, WebP hingga 5.000.000 byte. Simulasikan kamera gagal dan tawarkan unggah. Periksa file dapat dibaca, tampilkan pratinjau dengan sisi terpanjang maksimal 480 px, izinkan ganti dan hapus. Abaikan hasil pemrosesan lama. Jangan kirim bila foto hilang atau masih diproses. Kamera fisik tidak diperlukan.
5. Pilih K1 Kantor atau koreksi alamat manual. Batal mengembalikan pilihan lama. Gunakan Lokasi Saat Ini mengisi alamat fiktif di Cilandak. Jika gagal, pertahankan alamat sebelumnya dan tawarkan input manual. Gunakan wilayah alamat terpilih, hindari menempelkan Cilandak pada alamat Tebet. Simpan salinan penerima dan alamat saat kirim. Pilih tanggal hari ini atau sesudahnya dan slot yang belum dimulai. Tulis “Lipat kemeja” untuk memeriksa ringkasan.
6. Ubah pembayaran dan periksa ringkasan langsung. Klik Buat Pesanan. Jika valid, buat satu ID RPH baru dengan status requested, estimasi, actual dan total kosong, method kosong serta satu aktivitas pembuatan. Kembali ke daftar dengan pesan sukses. Mitra menerima pesanan, menjemput dan mengonfirmasi berat atau jumlah. Customer meninjau harga, menyetujui lalu menyimulasikan pembayaran. Kegagalan pembayaran mempertahankan status payment sampai percobaan berhasil.
7. Usulkan `?gagal=kamera`, `?gagal=lokasi` atau `?gagal=pesanan` mengikuti pola useDemoFailure. Gagalkan sekali sebelum mutasi, pertahankan draf dan izinkan coba lagi. Pisahkan dari kegagalan localStorage yang sudah memakai peringatan dan memori tab. Pertahankan akses ke store yang sama selama navigasi dalam sesi agar pesanan sementara tetap terlihat.
8. [useOrders](../src/useOrders.js) memakai localStorage dan sinkronisasi antartab. Muat ulang sebelum kirim mengembalikan draf awal. Sesudah kirim, pesanan yang tersimpan tetap ada. Profil dan buku alamat sementara kembali ke contoh awal. Untuk mengulang, buka konteks browser uji baru dan masuk lewat `/customer?demo=kosong`. Untuk uji lintas peran gunakan mode standar dalam dua tab pada origin yang sama. Jangan menghapus penyimpanan pengguna.

Semua aksi lokal. Tidak ada GPS, unggah ke server, pengiriman pesan, transaksi, kode QR aktif, kredensial nyata atau pemanggilan layanan eksternal. Ketersediaan jadwal, cakupan alamat dan integrasi pembayaran nyata berada di luar demo.

## Tahap setelah izin

| Tahap | ID kebutuhan | Tujuan dan batas | Prasyarat | Berkas atau modul terdampak | Hasil dan kriteria selesai |
| --- | --- | --- | --- | --- | --- |
| T1 | K1 | Halaman, navigasi dan kerangka | Izin T1 | src/main.js, CustomerHome, CustomerCreateOrder, CustomerHeader | Semua akses menuju satu formulir, kembali tanpa mutasi |
| T2 | K2, K3, K10 | Pilihan dan hitungan dua satuan | T1 dan persetujuan katalog | src/orders.js, useOrderDraft, CustomerCreateOrder, OrderPrice, komponen Mitra | Tiga estimasi contoh tepat, satuan lama tetap terbaca |
| T3 | K4, K5, K6 | Bukti foto, alamat dan jadwal | T2 dan keputusan foto wajib | CustomerCreateOrder, useOrderDraft, pola kamera dan profil | Foto dapat diganti, pilihan alamat terisolasi, waktu valid |
| T4 | K7, K8, K9 | Ringkasan, preferensi dan kirim lokal | T3 dan persetujuan tombol tambahan | CustomerCreateOrder, CustomerHome, src/useOrders.js | Satu ID per pengiriman, pilihan pembayaran belum berarti lunas |
| T5 | K10, K11 | Uji lintas peran, tampilan dan regresi | T4 | CustomerActiveOrder, PartnerHome, PartnerDashboard, PartnerIncome, gaya halaman dan tests/e2e | Alur per potong dan kg konsisten, seluruh kontrol dapat dijangkau |

## Rencana uji

Sebelum menguji tiap tahap, buat laporan unik di `docs/testing/buat-pesanan-customer/` dari [templat](testing/template.md) dan perbarui [indeks sesuai standar](testing/README.md). Catat skenario, langkah dan ekspektasi terlebih dahulu. Semua kasus berikut usulan. Gunakan Windows, Node 22.12+, Chrome atau Edge lokal, Playwright Core atau langkah manual. Pastikan runtime tersedia karena pada pemeriksaan sebelumnya Node belum dikenali di PATH.

Jalankan manual melalui `npm.cmd run dev` setelah izin. Ambil screenshot halaman penuh pada viewport simulasi 1280 × 900 dan bandingkan dengan SVG setelah koreksi offset. Toleransi usulan ±2 CSS px pada lebar, margin dan sela acuan. Catat pergeseran vertikal akibat tambahan tanggal atau pesan kesalahan. Pantau jaringan di setiap kasus dan pastikan nol permintaan eksternal.

| Tahap | ID uji | Kondisi awal dan data fiktif | Langkah atau perintah | Ekspektasi terukur | Bukti yang akan dikumpulkan | Status |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | U01 | Tamu, lalu Customer standar dan kosong | Buka URL langsung, masuk, coba tombol beranda, panel kosong dan profil | Tamu diarahkan ke login. Ketiga akses menuju satu halaman, parameter demo terjaga | URL dan screenshot | Belum diuji |
| T1 | U02 | Desktop 1280 × 900 | Ukur header, judul dan sela, coba jejak, bantuan, profil, footer dan kembali | Header 64, panel 1216, margin 32, sela 24. Navigasi tidak membuat pesanan | Ukuran DOM dan tujuan | Belum diuji |
| T2 | U03 | Default 5 kg | Pilih Reguler, Hanger, Sensitif 2 potong lalu kembali ke Reguler. Coba empat aroma | Rp45.000 → Rp50.000 → Rp40.000 → Rp45.000, satu aroma terpilih, tanpa tambahan | Nilai dan pilihan | Belum diuji |
| T2 | U04 | Input kg dan potong | Coba 0, 0,5 dan 30,1 kg, lalu 1,5 potong dan 2 potong | Hanya 0,5 kg dan 2 potong valid, Reguler minimum Rp17.000, jumlah potong tanpa label kg | Validasi dan hitungan | Belum diuji |
| T3 | U05 | Kamera contoh dan JPEG fiktif | Ambil, ulang, gunakan, ganti lewat unggah dan hapus. Ulang dengan gagal=kamera | Maksimal satu foto, sisi ≤480 px, kegagalan menawarkan unggah, hapus mengembalikan keadaan wajib | Pratinjau dan log jaringan | Belum diuji |
| T3 | U06 | File rusak, format salah, file 5.000.001 byte dan PNG valid | Coba satu per satu lalu ganti cepat | Tiga penolakan, hanya gambar valid terakhir terlihat, tanpa pengiriman saat sibuk | Pesan dan ukuran | Belum diuji |
| T3 | U07 | R1 utama, K1 sekunder | Pilih K1, coba lokasi sukses, ulang dengan gagal=lokasi dan koreksi manual | Gagal mempertahankan K1, sukses mengisi data fiktif, R1 tetap utama | Alamat sebelum dan sesudah | Belum diuji |
| T3 | U08 | Jam simulasi 12.00 WIB | Coba kemarin, pagi ini, siang ini dan tiga slot besok. Isi catatan | Dua pilihan pertama ditolak, empat berikutnya tersedia. Catatan terpisah dari alamat | Tanggal, slot dan pesan | Belum diuji |
| T4 | U09 | Mode kosong, belum ada foto | Coba kirim, lengkapi foto, pilih Transfer Bank, ubah catatan dan klik kirim dua kali | Fokus ke foto saat invalid. Enam nilai ringkasan sinkron. Tepat satu requested dan satu aktivitas, method kosong | Ringkasan, ID dan status | Belum diuji |
| T4 | U10 | gagal=pesanan, lalu penyimpanan diblokir pada sesi lain | Kirim, coba lagi, ulang tanpa penyimpanan dan kembali ke daftar | Gagal pertama nol ID dan draf utuh, ulang satu ID. Saat penyimpanan diblokir ada peringatan dan pesanan terlihat selama sesi | Hitungan dan peringatan | Belum diuji |
| T4 | U11 | Draf berubah di mode kosong | Refresh sebelum kirim, lengkapi dan kirim, refresh, reset dan ulang U09 | Draf kembali awal, ID tersimpan bertahan, konteks baru mulai nol lalu satu | Urutan ID tersamarkan | Belum diuji |
| T5 | U12 | Dua tab standar, Sensitif 2 potong dan Transfer Bank | Mitra konfirmasi 3 potong, Customer setujui, simulasikan pembayaran gagal lalu berhasil | Final Rp55.000, tanpa label kg, preferensi Virtual Account, payment lalu paid, nol transaksi nyata | Tampilan kedua peran dan jaringan | Belum diuji |
| T5 | U13 | Reguler 3 kg QRIS dan pesanan linen lama | Konfirmasi 4 kg, periksa harga, catatan Mitra, bayar simulasi dan buka linen | Rp31.000 menjadi Rp38.000, QRIS tercatat setelah sukses, linen tetap Rp10.000/kg | Detail dan aktivitas | Belum diuji |
| T5 | U14 | 1023 × 768, 390 × 844 dan 320 × 667 | Tab, Shift+Tab, panah radio, Enter dan Escape pada pemilih. Coba alamat panjang | Fokus terlihat dan kembali, tidak ada gulir horizontal, seluruh pilihan serta tombol akhir terjangkau | Screenshot setiap ukuran | Belum diuji |
| T5 | U15 | Skrip regresi disesuaikan, bukti baru | Jalankan npm.cmd run build dan node tests/e2e/customer-dashboard.mjs 2. Periksa akses profil. Jalankan npm.cmd run test:mitra dengan Vite lokal | Kode keluar 0, akses profil membuka halaman, alur pesanan Mitra selesai tanpa regresi | Keluaran tersaring dan screenshot | Belum diuji |

[Dashboard](../tests/e2e/customer-dashboard.mjs) tahap 2 saat ini mencari dialog dan textarea. [Profil](../tests/e2e/customer-profile.mjs) serta [perjalanan lintas peran](../tests/e2e/journey.mjs) juga mengasumsikan formulir lama. Sesuaikan selektor dan berikan foto fiktif sambil mempertahankan pemeriksaan hasil. Gunakan direktori baru untuk DASHBOARD_EVIDENCE, PROFILE_EVIDENCE dan QA_DIR. Skrip dashboard membuka Vite sendiri, [skrip Mitra](../tests/e2e/mitra.mjs) memakai QA_URL lokal.

Simpan bukti per ID di `docs/testing/buat-pesanan-customer/bukti/<tahap>/`. Catat waktu, penguji, revisi aktual, perubahan lokal, lingkungan, hasil dan status. Tampilkan screenshot langsung di laporan dan sertakan perintah serta keluaran tersaring. Pertahankan kegagalan, hambatan dan uji ulang. Hitung status terakhir tiap ID, perbarui indeks dan tautkan laporan setelah pelaksanaan.

## Risiko dan keputusan terbuka

- Satuan per potong memengaruhi konfirmasi jumlah, harga, pendapatan Mitra dan tampilan pesanan lama. Jangan menyimpan jumlah potong sebagai kilogram. Jika dukungan lintas peran ditunda, tandai layanan ini hanya sebagai pratinjau dan cegah pengiriman yang salah.
- Foto memperbesar penyimpanan lokal bersama antartab. Gunakan gambar fiktif dan jaga agar pemilih foto tidak mengubah avatar. Pemilihan alamat juga tidak boleh mengubah profil atau pesanan lama.
- Usulan untuk ditinjau meliputi foto wajib, tiga layanan baru pada formulir, tanggal dan tombol kirim tambahan, slot sesuai SVG serta Transfer Bank melalui Virtual Account. Tidak ada keputusan implementasi yang diambil pada tahap analisis.

**Menunggu keputusan pengguna** · Pilih revisi, tunda, izinkan T1 saja atau izinkan T1–T5.
