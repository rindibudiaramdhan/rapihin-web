# Beranda Customer · rencana demo

**Menunggu persetujuan** · 23 Desember 2026 · 4 tahap, 12 kasus **Belum diuji**.

Tujuan demo di `/customer` adalah membantu pelanggan melihat pesanan yang perlu ditindaklanjuti, mengenali layanan, melacak pesanan, dan memesan kembali. Usulan utama adalah meneruskan bagian atas yang sudah tersedia dan menyatukan daftar aktif serta selesai di bagian bawah. Seluruh aksi berlangsung di browser.

## Desain beranda Customer

![Desain desktop beranda Customer dengan sapaan, pesanan aktif, tiga kartu layanan, tabel riwayat pesanan dan footer](referensi-beranda-customer.svg)

[Buka SVG asli ukuran penuh (1284 × 1375)](referensi-beranda-customer.svg)

## Acuan dan temuan

- SVG di atas disalin langsung dari lampiran pengguna. Versi desain tidak dicantumkan. Teks dibaca dari kontur huruf. Desain seluler terpisah belum tersedia.
- Revisi `fcdf8aa`, tanpa perubahan lokal saat pemeriksaan awal. [Panduan dashboard](dashboard-customer.md) dan [laporan tahap 3 sebelumnya](testing/dashboard-customer/tahap-3.md) memberi konteks. Hasil lama tidak berlaku sebagai bukti untuk rencana ini.
- [Manifes](../package.json) dan `vite.config.js` menunjukkan satu aplikasi JavaScript Vue 3.5, Vue Router 4, Vite 8, Lucide dan Playwright Core. Tidak ditemukan alur CI di `.github/workflows`. [Router](../src/main.js) memasang CustomerHome dari peta dashboards dan menjaga akses lewat activeRole. Tamu diarahkan ke login. Profil, alamat, dan kebijakan memiliki rute sendiri.
- SVG berukuran 1284 × 1375 dengan `viewBox="0 0 1284 1375"`. Dua latar ditranslasi (2, 1) dan membentuk halaman 1280 × 1373,5. Semua posisi berikut sudah dikurangi offset itu. Ukuran menjadi target CSS pada lebar 1280 dan zoom 100%. Tinggi mengikuti isi.
- Ada 11 grup, 89 path, 6 mask untuk garis, 2 clipPath untuk area sapaan dan tabel, serta 9 filter termasuk bayangan dan efek kabur. Tidak ada elemen teks atau gambar eksternal. Font asli tidak dapat dipastikan. Gunakan Plus Jakarta Sans Variable yang dimuat `src/design/mitra.css`. Pertahankan teks HTML, ikon Lucide terdekat dan ikon setrika lokal. Warna yang dominan meliputi latar #FAF8FF, panel putih, tinta #131B2E, aksen #16B8A6, mint #E5FFFC dan latar tabel #F2F3FF.
- Desain memperlihatkan satu keadaan desktop. Tidak ada petunjuk klik kartu layanan, dialog, keadaan kosong, kegagalan, atau tata letak untuk banyak pesanan. Semua perilaku tambahan di bawah adalah usulan.

## Matriks kebutuhan

Path komponen dan CSS relatif terhadap [src/customer](../src/customer). Nama komponen baru diberi tanda usulan.

| ID | Elemen atau aksi | Bukti desain | Kode saat ini | Selisih dan keputusan | Tahap |
| --- | --- | --- | --- | --- | --- |
| K1 | Navigasi dan identitas | Header 64, Beranda aktif, Pesanan Saya, Bantuan, avatar 36 dan nama | CustomerHeader.vue, ordersSelected dan BrandMark, useCustomerProfile.js, customer | SVG kosong di kiri. Pertahankan merek aplikasi dan identitas dinamis termasuk foto. Pertahankan menu profil dan keluar | T1 |
| K2 | Sapaan dan Buat Pesanan | Panel (32,104) 696 × 358, badge centang, tombol 162 × 52 | CustomerHero.vue, emit create, CustomerHome.vue, firstName dan openDialog | Pakai ulang judul dua baris untuk nama pendek dan formulir lama. Izinkan nama panjang membungkus | T1 |
| K3 | Pesanan aktif | Panel (760,104) 488 × 358, berat 5 kg, 17:00 WIB, Ditimbang, Disetrika, Selesai, isi 260 dari 390, Lihat Pesanan | CustomerActiveOrder.vue, progress, caption dan action, CustomerHome.vue, featured | Pakai ulang progres 2/3 saat ironing dan aksi per status. Contoh awal aplikasi memprioritaskan review. Siapkan contoh visual terisolasi | T1 |
| K4 | Layanan Setrika & Perawatan Pakaian | Tiga kartu 392 × 238 di y 592, sela 20, radius 12, ikon 48 dalam kotak mint termasuk gantungan dan truk | CustomerHome.vue antara overview dan pesanan-aktif, src/orders.js, services | Belum ada bagian ini di template. Tambah CustomerServices.vue (usulan) dengan Setrika Rp7.000/kg, Perawatan Bahan Sensitif dan Mitra Profesional. Dua terakhir informasi saja | T2 |
| K5 | Riwayat Pesanan Anda | Panel (32,954) 1216 × 264,5. Kolom ID Pesanan, Tanggal, Layanan, Berat / Jumlah, Total Harga, Status, Aksi. Satu aktif dan dua selesai | CustomerHome.vue, activeOrders, history, visibleHistory, allHistory | Saat ini dua daftar dan dua riwayat awal. Tambah CustomerOrderTable.vue (usulan), tiga baris awal, Lihat Semua Pesanan dan lipat kembali. Pertahankan target #pesanan-aktif | T3 |
| K6 | Lacak, detail, harga, bayar dan rating | Lacak di baris aktif, status selesai bercentang. Aksi lanjutan tidak terlihat | CustomerHome.vue, customerStatus, openDialog, payOrder, saveRating, OrderProgress.vue | Lacak membuka detail lokal. Pertahankan prioritas aksi harga dan bayar. ID membuka detail termasuk akses rating sekali untuk pesanan selesai. Pertahankan target fokus history-detail-ID | T3 |
| K7 | Pesan Lagi | Dua tombol berbingkai pada baris selesai | CustomerHome.vue, openDialog('create') dan createOrder, src/orders.js, blankOrder dan quote | Belum ditemukan pengisian ulang. Tambah pengisian draf dari pesanan selesai tanpa pengiriman otomatis | T4 |
| K8 | Footer dan bantuan | Pita setinggi 67 di y 1306,5, hak cipta 2026 dan empat tautan | CustomerHome.vue, support-card, AccountLayout.vue, account-footer, src/main.js, scrollBehavior | Ganti panel bantuan bawah dengan footer khusus beranda. Ikuti pola tautan akun, jaga bantuan di header | T4 |
| K9 | Tampilan sempit dan keyboard | Hanya desktop dengan margin 32 dan sela panel 32 | customer.css, .customer-overview dan media 1023, 810, 690, 490, CustomerActiveOrder.vue media 540 | Pakai ulang susunan satu kolom di bawah 1024. Usulkan kartu layanan bertumpuk dan baris berlabel di bawah 1024, tanpa menggandakan kontrol | T2, T3, T4 |

## Alur yang diperagakan

1. Masuk sebagai Customer demo. Beranda kembali ke atas, Pesanan Saya menggulir ke tabel, Bantuan membuka dialog, avatar membuka profil atau keluar. Footer mengulang tiga tujuan utama dan membuka `/customer/syarat-kebijakan?doc=terms`. Pertahankan parameter demo saat berpindah. Hormati jalur kembali dari akun melalui `aksi=create` atau `aksi=help`.
2. Untuk pembanding visual gunakan konteks browser uji terpisah. Ikuti pola seed di [skrip dashboard](../tests/e2e/customer-dashboard.mjs) dengan mengisi hanya `rapih.in.customer.orders.empty` lalu membuka `/customer?demo=kosong`. Gunakan salinan data fiktif dari demoOrders dengan RPH-1100 ironing 5 kg, RPH-1099 delivered 3,5 kg dan RPH-1098 delivered 3 kg, layanan daily, tanggal berurutan dari terbaru. Isi actual dan total sesuai quote. Untuk keadaan kosong gunakan array kosong. Jangan ubah data bawaan lintas peran.
3. Kartu aktif dan baris pertama merujuk ID yang sama. Usulan urutan aktif mengikuti priority lalu nomor menurun, disusul selesai menurut tanggal serah terima terbaru. Bila lebih dari tiga, tampilkan jumlah aktif yang tersisa dan tombol perluasan. Pesanan Saya membuka seluruh daftar agar semua tindakan terjangkau. Tanpa pesanan, tampilkan ajakan membuat pesanan. Jika hanya ada riwayat, pertahankan tabel dan ringkasan aktif kosong.
4. Tampilkan berat aktual dan total final bila tersedia, jika belum beri label estimasi. Tanggal memakai hari dan slot jemput untuk yang aktif serta tanggal serah terima untuk yang selesai, dengan fallback day. Jangan menciptakan jam 09.30 dari rentang waktu. SVG memakai RPN dan total Rp60.000, Rp38.000, Rp30.000. Gunakan RPH serta rumus aplikasi Rp7.000/kg dengan minimum 1 kg ditambah Rp10.000. Hasil contoh Rp45.000, Rp34.500, Rp31.000. Gunakan label Setrika untuk daily di tabel dan pertahankan nama linen dari katalog.
5. Lihat Pesanan atau Lacak membuka detail dan aktivitas ID terpilih. Untuk data demo standar buka RPH-1048, tinjau harga, minta tinjau ulang (disputed) atau setujui (payment). Simulasikan pembayaran gagal agar status tetap payment, lalu Coba lagi menjadi paid. Rating 1–5 hanya untuk delivered yang belum dinilai. Dialog dapat ditutup dengan Escape tanpa mutasi.
6. Buat Pesanan membuka draf kosong standar. Pesan Lagi menyalin layanan, berat aktual atau estimasi dan parfum ke draf baru. Gunakan jadwal baru dari blankOrder dan minta alamat ulang. Jangan menyalin foto, pembayaran, ID, atau rating. Batal membuang draf. Kirim valid membuat satu requested dengan ID baru, tanpa mengubah pesanan lama.
7. [useOrders](../src/useOrders.js) menyimpan pesanan di localStorage dan menyegarkan tab lain lewat storage. Muat ulang mempertahankan pesanan dan rating, menutup dialog dan mengembalikan profil sementara ke nilai awal. Jika penyimpanan diblokir, tampilkan peringatan dan gunakan memori sampai refresh. Untuk mengulang, tutup konteks uji, buat konteks bersih, masuk dan isi ulang tiga contoh seperti langkah 2. Keluar saja tidak membersihkan pesanan.

Tidak ada integrasi transaksi, pelacakan GPS, pengiriman pesan, unggah ke server atau kredensial nyata. Verifikasi layanan khusus, jadwal langsung, pemisahan data pelanggan di server dan pembayaran nyata berada di luar demo.

## Tahapan setelah izin

| Tahap | ID kebutuhan | Tujuan dan batas | Prasyarat | Berkas atau modul terdampak | Hasil dan kriteria selesai |
| --- | --- | --- | --- | --- | --- |
| T1 | K1, K2, K3 | Dokumentasikan pembanding dan siapkan contoh terisolasi. Koreksi bagian atas hanya jika ada selisih yang disepakati | Izin dan keputusan data | tests/e2e/customer-dashboard.mjs, CustomerHeader, CustomerHero, CustomerActiveOrder, customer.css | Dua panel terukur, contoh ironing dan prioritas normal dapat diulang |
| T2 | K4, K9 | Tambah bagian layanan informatif | T1 | CustomerHome, CustomerServices, customer.css | Tiga kartu terbaca, tarif bersumber dari daily, katalog tetap dua layanan |
| T3 | K5, K6, K9 | Satukan daftar dan pertahankan aksi status | T2 | CustomerHome, CustomerOrderTable, customer.css, skrip terkait daftar | Tiga baris acuan, seluruh ID mudah dibuka, status dan rating konsisten |
| T4 | K7, K8, K9 | Hubungkan pemesanan ulang, footer dan regresi menyeluruh | T3 | CustomerHome, CustomerOrderTable, customer.css, tests/e2e | Draf aman, empat tujuan footer berfungsi, alur dapat diulang setelah reset |

## Rencana uji

Sebelum pengujian tiap tahap, salin [templat](testing/template.md) ke nama unik di `docs/testing/dashboard-customer/`, tulis langkah serta ekspektasi, dan perbarui [indeks dan standar](testing/README.md). Gunakan Windows, Node 22.12+ dan Chrome lokal via Playwright atau manual. Untuk manual gunakan `npm.cmd run dev`. Skrip lama menerima `node tests/e2e/customer-dashboard.mjs 1` serta argumen 2 atau 3 dan menjalankan Vite sendiri. Atur DASHBOARD_EVIDENCE ke folder bukti baru agar bukti lama tetap utuh. Node tidak ditemukan di PATH sesi analisis. Pastikan runtime tersedia saat pelaksanaan. Semua kasus berikut merupakan usulan, termasuk perluasan skrip.

Bandingkan tangkapan halaman penuh 1280 × 900 dengan SVG setelah koreksi offset. Toleransi usulan ±2 CSS px untuk kotak utama pada data acuan. Uji ukuran sempit dengan viewport simulasi. Pantau permintaan jaringan sejak awal setiap kasus, izinkan hanya aset dan server pengembangan lokal. Syarat semua kasus adalah nol permintaan ke layanan eksternal.

| Tahap | ID uji | Kondisi awal dan data fiktif | Langkah atau perintah | Ekspektasi terukur | Bukti yang akan dikumpulkan | Status |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | U01 | Tamu lalu tiga contoh, 1280 × 900 | Buka /customer, masuk, ukur header, panel, tombol dan progres | Login dahulu, lalu header 64, panel dan tombol sesuai K2–K3, RPH-1100, 2/3 | Screenshot dan ukuran DOM | Belum diuji |
| T1 | U02 | Data standar, lalu array kosong | Buka ringkasan, tekan Escape, pindah ke contoh kosong dan buka Buat Pesanan | RPH-1048 diprioritaskan, lalu nol aktif, satu dialog buat, batal tanpa data baru | Dua tampilan dan jumlah | Belum diuji |
| T2 | U03 | Tiga contoh, 1280 × 900 | Ukur kartu, periksa ikon, tarif dan opsi formulir | Geometri K4, tiga ikon, Rp7.000/kg, dua opsi layanan | Screenshot dan ukuran | Belum diuji |
| T2 | U04 | Nama panjang, 1023 × 768 dan 320 × 667 | Gulir layanan, Tab dari tombol utama | Satu kolom, teks utuh, kartu informatif tidak menerima fokus, lebar dokumen ≤ viewport | Dua screenshot dan urutan fokus | Belum diuji |
| T3 | U05 | Tiga contoh lalu tambah satu selesai lebih lama | Periksa tabel, perluas, lipat, pilih Pesanan Saya dan Lacak | Tujuh kolom, total seperti langkah 4, jumlah 3→4→3→4, detail RPH-1100 | Tabel, detail dan daftar ID | Belum diuji |
| T3 | U06 | RPH-1048 standar | Setujui harga, simulasikan gagal, coba lagi. Ulang dari awal dan minta tinjau ulang | Status payment tetap saat gagal, lalu paid satu kali. Cabang kedua disputed | Screenshot, status dan log jaringan | Belum diuji |
| T3 | U07 | RPH-1099 tanpa rating, 390 × 844 | Buka ID via Enter, beri 4 bintang, muat ulang dan buka kembali | Tujuh label terbaca, fokus kembali ke ID setelah simpan, 4/5 tetap, tanpa aksi rating kedua | Screenshot dan fokus | Belum diuji |
| T3 | U08 | Dua tab data standar | Terima RPH-1047 di tab Mitra dan periksa Customer tanpa refresh | Status ID yang sama menjadi Mitra menerima pesanan, tidak ada duplikasi | Sebelum dan sesudah di dua tab | Belum diuji |
| T4 | U09 | RPH-1099 selesai | Pesan Lagi, batalkan, ulangi, kirim tanpa alamat lalu isi Jl. Contoh 1 dan kirim | Draf 3,5 kg, Rp34.500, tanpa foto, batal dan invalid tetap tiga, valid empat dengan satu requested baru | Draf, validasi dan daftar | Belum diuji |
| T4 | U10 | Tiga contoh, 1280 × 900 dan 390 × 844 | Tab dan Shift+Tab ke empat tujuan footer, Enter, Escape pada Bantuan, buka profil lalu kembali | Footer 67 pada desktop, tujuan sesuai langkah 1, fokus terlihat dan kembali, tidak ada gulir horizontal | Halaman penuh, fokus dan URL | Belum diuji |
| T4 | U11 | Penyimpanan pesanan diblokir lalu konteks baru | Buat pesanan, refresh, reset sesuai langkah 7 dan ulang U05 serta U09 | Peringatan muncul, perubahan memori hilang saat refresh, reset tiga ID awal, satu pesanan baru setelah pengulangan | Peringatan, hitungan dan jaringan | Belum diuji |
| T4 | U12 | Lingkungan bersih, skrip disesuaikan | Jalankan npm.cmd run build dan skrip dashboard argumen 1, 2, 3. Cek profil, foto, keluar dan alur order-flow | Kode keluar 0, avatar tetap sinkron sebelum logout, kembali ke login, pesanan baru dapat ditemukan di kedua peran | Keluaran tersaring dan screenshot lintas layar | Belum diuji |

Simpan bukti per ID di `docs/testing/dashboard-customer/bukti/<perubahan>/`. Tampilkan gambar langsung di laporan, sertakan perintah dan keluaran tersaring, waktu, penguji, revisi, perubahan lokal, lingkungan aktual dan hasil. Pertahankan percobaan gagal, hambatan serta uji ulang. Hitung status terakhir per ID dan tautkan laporan dari indeks dan ringkasan akhir.

## Risiko dan keputusan terbuka

- Header dipakai AccountLayout. Batasi gaya pada beranda. Perubahan target #pesanan-aktif perlu menjaga navigasi dari akun. Tabel yang dekat akhir halaman bisa mencapai batas gulir sebelum judul menyentuh bagian atas layar.
- Selektor .active-order dipakai customer-dashboard.mjs, customer-profile.mjs, customer-profile-photo.mjs dan order-flow.mjs di tests/e2e. Sesuaikan pemeriksaan berdasarkan ID dan status. Hindari hasil semu berupa hitungan nol sebelum dan sesudah. Jangan ubah harga atau data bersama Mitra dan Admin untuk mengejar angka SVG.
- Konfirmasi apakah merek, profil dinamis, ID RPH dan tarif aplikasi dipertahankan. Usulan ini membuat data berbeda dari contoh visual.
- Konfirmasi apakah tiga kartu cukup informatif, Lihat Semua memperluas tabel di tempat, dan Pesan Lagi meminta alamat baru. Usulan seluler memakai susunan vertikal. Periksa kontras tombol putih di atas aksen mint sebelum menetapkan warna akhir.

**Menunggu keputusan pengguna** · Pilih revisi, tunda, izinkan T1 saja atau izinkan T1–T4.
