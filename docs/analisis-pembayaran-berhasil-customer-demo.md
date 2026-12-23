# Customer · Pembayaran Berhasil

**Menunggu persetujuan** · 23 Desember 2026 · 4 tahap · 12 kasus **Belum diuji**

![Pembayaran Berhasil dengan tanda centang, detail transaksi QRIS, alamat dan jadwal, tiga langkah lanjutan serta tombol lacak, unduh struk dan kembali ke beranda](referensi-pembayaran-berhasil-customer.svg)

[Buka SVG asli ukuran penuh, 1284 × 1383](referensi-pembayaran-berhasil-customer.svg)

## Tujuan dan keputusan desain

Setelah simulasi pembayaran berhasil, pelanggan dapat memeriksa pesanan yang dibayar, mengunduh struk demo dan melacak ID yang sama. Halaman ini hanya membaca hasil pembayaran. Membuka URL, memuat ulang atau mengunduh struk tidak boleh mengubah status pesanan.

| Bagian | Terlihat pada SVG | Usulan demo |
| --- | --- | --- |
| Konfirmasi | “Pembayaran Berhasil!”, #RPN-1043 dan “Lunas via QRIS” | Pertahankan judul. Gunakan ID terpilih dan metode yang tercatat. Tambahkan label “Simulasi · Tidak ada uang yang ditagih”. Gunakan “Lunas via Transfer Bank” untuk Virtual Account |
| Waktu dan biaya | 19 Desember 2026, 08.15 WIB. Estimasi 5 kg × Rp6.000, ongkir Rp4.000, biaya layanan Rp2.000, total Rp36.000 | Rekam waktu saat simulasi berhasil. Ambil total yang disetujui. Untuk RPH-1048, 4 kg × Rp7.000 ditambah antar-jemput Rp10.000 menghasilkan **Rp38.000**. Pewangi gratis, tanpa biaya layanan tambahan |
| Urutan layanan | Penjemputan dan penimbangan masih akan dilakukan | [Alur aktif Customer](dashboard-customer.md) menempatkan pembayaran setelah penimbangan. Usulkan pesan “Pembayaran simulasi sudah tercatat. Mitra dapat mulai menyetrika pakaian Anda.” Tampilkan jadwal jemput sebagai informasi pesanan |
| Langkah selanjutnya | Siapkan pakaian, Mitra menjemput dan menimbang, pantau proses setrika | Untuk status paid gunakan tiga kartu “Mitra mulai menyetrika”, “Pantau pengantaran” dan “Terima dan periksa pakaian”. Saat status berlanjut, tandai tahap yang sudah selesai dan perbarui pengantar |

Hanya tampilan QRIS desktop yang tersedia. Varian Transfer Bank, keadaan gagal, layar sempit dan format struk adalah usulan. Jika pembayaran dipindah ke sebelum penjemputan, teks asli dan rincian perkiraan perlu ditinjau bersama kedua rencana konfirmasi.

## Sumber dan kondisi kode

- SVG lampiran pengguna tanpa nomor versi atau pratinjau terpisah. Ukuran 1284 × 1383, `viewBox="0 0 1284 1383"`, latar 1280 × 1382 dengan translasi (2,1). Semua posisi tabel sudah dikurangi offset untuk pembanding CSS pada lebar 1280. Tinggi mengikuti isi. Ada 4 grup, 70 path, 33 rect, 5 mask dan 4 filter. Avatar 35 × 35 memakai pola bermatriks dengan JPEG internal 72 × 129. Tidak ada gambar eksternal.
- Teks berbentuk kontur, font asli tidak tercantum. Gunakan Plus Jakarta Sans Variable dari src/design/mitra.css dan ikon Lucide untuk centang, struk, transaksi, alamat, jam dan informasi. Latar #FAF8FF, kartu putih radius 12, informasi #F2F3FF dan #E5FFFC, aksen #16B8A6 serta centang #006C49.
- Revisi `fcdf8aa`. Sebelum analisis ada 14 berkas lokal belum dilacak Git berupa tujuh pasangan analisis dan SVG untuk beranda, buat pesanan, detail penjemputan, QRIS, transfer, pop-up dan form batal. [QRIS](analisis-konfirmasi-pembayaran-qris-customer-demo.md), [Transfer Bank](analisis-konfirmasi-pembayaran-transfer-bank-customer-demo.md) dan [detail penjemputan](analisis-detail-pesanan-customer-penjemputan-demo.md) masih rencana. Halaman sukses bisa dimulai dari dialog pembayaran yang tersedia.
- [Manifes](../package.json) dan vite.config.js menunjukkan satu aplikasi JavaScript Vue 3.5, Vue Router 4, Vite 8 dan Playwright Core. Tidak ditemukan workflow di .github/workflows. [Router](../src/main.js) memakai createWebHistory dan beforeEach per peran. [CustomerHome](../src/customer/CustomerHome.vue) menjalankan payOrder lalu changeStatus, menutup dialog dan menampilkan pesan. Fungsi changeStatus saat ini tidak mengembalikan hasil ke pemanggil.
- [useOrders](../src/useOrders.js) memeriksa ID dan status, menulis localStorage dan menyegarkan tab lain lewat storage. [orders.js](../src/orders.js) mencatat waktu aktivitas lewat appendOrderEvent. Nilai method saja belum cukup untuk menyimpulkan lunas karena beberapa data contoh sudah memiliki metode sebelum paid.

## Matriks kebutuhan

Komponen tanpa prefiks berada di [src/customer](../src/customer). CustomerPaymentSuccess.vue dan paymentReceipt.js adalah usulan baru. Pemeriksaan src/main.js, src/customer, src/useOrders.js dan src/orders.js belum menemukan rute sukses, waktu paidAt khusus atau fungsi unduh struk Customer.

| ID | Elemen atau aksi | Bukti desain | Kode dan simbol | Selisih dan keputusan | Tahap |
| --- | --- | --- | --- | --- | --- |
| K1 | Masuk setelah pembayaran | Judul berhasil dan badge lunas | src/main.js routes, CustomerHome.vue payOrder dan changeStatus, src/useOrders.js transition | Tambah /customer/pesanan/:id/pembayaran/berhasil. Alihkan hanya setelah transisi payment → paid sukses. Pertahankan demo=kosong | T1 |
| K2 | Identitas, metode dan waktu | Header struk, ID dan tanggal transaksi WIB | src/orders.js appendOrderEvent, src/OrderActivity.vue stamp | Simpan rincian pembayaran bersama transisi yang sama. Gunakan satu waktu untuk aktivitas dan struk. Bedakan waktu pembayaran dan jadwal jemput | T1 |
| K3 | Navigasi dan konfirmasi | Header 64, avatar 35, lingkaran 92 di y 114 dengan #6CF8BB opasitas 40%, judul tengah dan footer | CustomerHeader.vue slot account, AccountLayout.vue links dan footer, account.css | Pakai pola akun tanpa jejak profil dan tombol buat tambahan. Fokus judul saat masuk. Tampilkan label simulasi | T2 |
| K4 | Transaksi dan detail layanan | Kartu (216,354) 848 × 517, ikon 44, badge tinggi 32, kolom kiri untuk waktu, total dan empat rincian | src/OrderPrice.vue, src/orders.js money, serviceName, quote dan deliveryFee | Pakai pemformat yang ada. Tampilkan nominal final dari saat pembayaran, hindari menghitung ulang dari katalog terbaru | T2 |
| K5 | Alamat dan waktu jemput | Kolom kanan mulai x 669, panel 366 × 118 dan 366 × 74, kotak informasi sekitar 366 × 84 | CustomerHome.vue order-details, src/orders.js blankOrder dan formatDate | Gunakan penerima, alamat dan slot milik pesanan. Tandai data kosong dan jangan mengganti dengan profil terbaru. Jelaskan berat yang disetujui | T2 |
| K6 | Langkah Selanjutnya | Panel (216,895) 848 × 288, tiga kartu 247,33 × 184, sela 24, nomor 36 | src/partner/workflow.js tasks, OrderProgress.vue current | Tambah daftar bernomor khusus halaman. Gunakan status terbaru dan biarkan progres empat tahap pada detail tetap utuh | T2 |
| K7 | Lacak Status Pesanan | Tombol utama sekitar 226 × 52 | CustomerHome.vue openDialog, selectedId dan onMounted | Kembali ke /customer dengan aksi lacak dan ID, buka detail yang cocok sekali. Jangan memilih featured secara otomatis | T3 |
| K8 | Unduh Struk Pembayaran | Tombol tengah sekitar 247 × 52 | src/OrderActivity.vue dan src/orders.js money sebagai referensi | Usulkan berkas PNG lokal berlabel DEMO dari data yang sama dengan layar. Tambah pesan gagal dan coba lagi | T3 |
| K9 | Kembali dan navigasi bawah | Tombol beranda sekitar 205 × 52, empat tujuan footer | AccountLayout.vue home, CustomerHeader.vue, src/main.js scrollBehavior | Kembali ke /customer tanpa mengulang pembayaran. Pertahankan mode contoh sepanjang navigasi | T3 |
| K10 | Responsif dan regresi | Tiga tombol di y 1215 bersela 16. Hanya desktop tersedia | customer.css, account.css, tests/e2e/order-flow.mjs | Batasi gaya pada halaman baru. Usulkan satu kolom dan tombol bertumpuk di bawah 768 px, tanpa potongan alamat atau nominal | T4 |

## Alur simulasi lokal

1. Masuk sebagai Customer demo. Di RPH-1048 pilih Tinjau harga, bandingkan estimasi Rp31.000 dengan final Rp38.000, pilih Setujui harga, Bayar sekarang, QRIS lalu Simulasikan pembayaran. Ulang dari konteks baru dengan Virtual Account. Jika memilih simulasi gagal, tetap di payment dengan Coba lagi. Jangan buat struk atau membuka halaman sukses saat gagal.
2. Saat konfirmasi periksa kembali ID, status payment dan nominal terbaru. Jika sesi pembayaran bertenggat sudah diterapkan, periksa juga masa berlakunya. Cegah klik berulang. Simpan satu catatan pembayaran berisi ID, waktu ISO, metode, berat aktual, jasa, pewangi, biaya, total dan rincian penjemputan fiktif. Gunakan satu pembaruan lokal dan satu aktivitas paid. Jika transisi ditolak, perlihatkan status terbaru tanpa klaim sukses.
3. Setelah berhasil, gunakan navigasi pengganti agar tombol kembali browser tidak membuka ulang formulir pembayaran yang sudah selesai. Baca data berdasarkan ID dari store yang tepat. Jangan menerima total, metode atau klaim sukses dari URL. Izinkan pembukaan ulang pada paid, ironing, ready, returning atau delivered bila ada catatan pembayaran yang cocok. Jika catatan lama tidak lengkap, arahkan ke detail dengan penjelasan. Jangan mengarang tanggal atau mencetak struk. ID tak dikenal tidak boleh menampilkan data pesanan lain.
4. Untuk contoh terisolasi isi `rapih.in.customer.orders.empty` melalui pola seed [skrip dashboard](../tests/e2e/customer-dashboard.mjs) di konteks uji baru. Gunakan RPH-1100, payment, daily, actual 5, total 45000, method kosong, Lavender racik, Rani Contoh, Jl. Contoh 1 dan slot pagi. Buka /customer?demo=kosong dan lakukan pembayaran. Bekukan jam uji pada 19 Desember 2026 pukul 08.15 WIB agar tampilan waktu dapat dibandingkan dengan SVG.
5. Lacak Status Pesanan membuka detail ID yang dibayar, termasuk saat pesanan lain lebih diprioritaskan. Hapus parameter aksi setelah dialog terbuka. Bila ID hilang, tampilkan pemberitahuan dan tautan daftar. Pesanan Saya menuju #pesanan-aktif, Bantuan memakai aksi=help, avatar membuka profil atau keluar. Footer mengulang navigasi dan membuka /customer/syarat-kebijakan?doc=terms. Beranda kembali tanpa aksi tambahan.
6. Unduh menghasilkan satu berkas lokal seperti `struk-demo-RPH-1048.png` dengan penanda “SIMULASI · BUKAN BUKTI BAYAR”, ID, waktu WIB, metode, rincian dan total. Hilangkan alamat, kontak, nomor VA, QR dan foto. Usulkan `?gagal=struk` mengikuti useDemoFailure di useCustomerProfile.js untuk menggagalkan pembuatan berkas sekali sebelum unduh. Kegagalan tidak mengubah pembayaran. Coba lagi menggunakan catatan yang sama.
7. Refresh memulihkan struk yang tersimpan tanpa menambah aktivitas. Jika Mitra mulai menyetrika di tab lain, langkah berikutnya berubah tetapi waktu dan nominal tetap. Jika localStorage gagal, pertahankan catatan dalam memori tab selama navigasi, tampilkan peringatan dan jelaskan bahwa refresh dapat menghilangkan hasil. Untuk reset gunakan konteks browser baru dan ulangi langkah 1 atau 4. Jangan menghapus penyimpanan pengguna.

Tidak ada transaksi, verifikasi bank, pengiriman struk, pesan atau layanan eksternal. Bukti pembayaran resmi dan integrasi penyedia berada di luar demo.

## Tahapan setelah izin

| Tahap | ID kebutuhan | Tujuan dan batas | Prasyarat | Berkas atau modul terdampak | Hasil dan kriteria selesai |
| --- | --- | --- | --- | --- | --- |
| T1 | K1, K2 | Catat hasil dan buka rute yang tepat | Izin dan keputusan urutan bayar | src/main.js, CustomerHome, src/useOrders.js, CustomerPaymentSuccess | Dua metode menuju satu halaman hanya setelah sukses. Waktu dan total stabil |
| T2 | K3, K4, K5, K6 | Tampilkan kartu dan panduan | T1 dan teks yang disepakati | CustomerPaymentSuccess, gaya lokal dan pola header akun | Ukuran utama terukur, rincian konsisten, panduan mengikuti tahap |
| T3 | K7, K8, K9 | Lacak, unduh dan kembali | T2 dan persetujuan PNG demo | CustomerPaymentSuccess, CustomerHome, paymentReceipt.js | Detail sesuai ID, berkas lokal konsisten dan unduhan dapat diulang |
| T4 | K10 | Responsivitas, reset dan regresi lintas peran | T3 | Gaya halaman dan tests/e2e | Alur dapat diulang dengan keyboard dan tetap tersinkron dengan Mitra |

## Rencana uji

Sebelum menguji setiap tahap, buat laporan unik di `docs/testing/pembayaran-berhasil-customer/` dari [templat](testing/template.md) dan perbarui [indeks sesuai standar](testing/README.md). Isi prasyarat, langkah dan ekspektasi dahulu. Semua kasus berikut usulan. Gunakan Windows, Node 22.12+, Chrome atau Edge lokal dan Playwright Core atau langkah manual melalui `npm.cmd run dev`. Pastikan Node tersedia karena sebelumnya belum dikenali di PATH.

Bandingkan screenshot halaman penuh pada viewport simulasi 1280 × 900, zoom 100%, dengan SVG setelah koreksi offset. Gunakan toleransi usulan ±2 CSS px untuk lebar dan sela utama. Catat penyesuaian teks, data dan tinggi. Pantau jaringan setiap kasus dan pastikan nol permintaan ke layanan eksternal.

| Tahap | ID uji | Kondisi awal dan data fiktif | Langkah atau perintah | Ekspektasi terukur | Bukti yang akan dikumpulkan | Status |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | U01 | RPH-1048 standar, dua konteks terpisah | Jalankan langkah 1 untuk QRIS dan VA, refresh | ID sama, metode masing-masing benar, Rp38.000, satu aktivitas paid per konteks dan waktu tetap | Dua tampilan dan aktivitas | Belum diuji |
| T1 | U02 | Payment belum dibayar | Simulasikan gagal, coba lagi dengan klik ganda. Ulang dengan status berubah sebelum konfirmasi | Gagal tanpa struk, coba lagi satu transisi, perubahan status menolak pengiriman lama | Status dan log jaringan | Belum diuji |
| T1 | U03 | Tamu, ID salah, payment, lalu RPH-1044 lama tanpa catatan | Akses URL langsung dan tambahkan nominal palsu di query | Tamu menuju login. Kasus lain tanpa struk baru atau perubahan pesanan, nominal URL diabaikan | URL dan pesan | Belum diuji |
| T2 | U04 | RPH-1100, desktop dan jam tetap | Ukur centang, kartu, tiga panduan dan tombol | Lingkaran 92, lebar panel 848, sela 24, tiga tombol tinggi 52. Total Rp45.000 dan waktu 08.15 WIB | Gambar penuh dan ukuran DOM | Belum diuji |
| T2 | U05 | Penerima kosong, alamat panjang | Bayar, ubah profil lalu buka ulang | Alamat pesanan tetap, penerima kosong diberi keterangan, tanpa undefined atau tumpang tindih | Sebelum dan sesudah | Belum diuji |
| T2 | U06 | Dua tab Customer dan Mitra | Setelah paid pilih Mulai setrika di Mitra | Langkah terbaru menunjukkan pengerjaan, waktu dan total tetap, nol aktivitas pembayaran tambahan | Kedua tab dan hitungan | Belum diuji |
| T3 | U07 | Dua pesanan aktif dengan prioritas berbeda | Lacak pesanan yang baru dibayar, tutup detail lalu refresh | Detail menampilkan ID yang benar dan tidak terbuka ulang saat refresh | Rute dan dialog | Belum diuji |
| T3 | U08 | gagal=struk, QRIS lalu VA | Unduh, coba lagi dan buka berkas lokal | Gagal tanpa berkas lalu satu PNG bertanda simulasi per metode, total dan waktu sesuai, tanpa data pribadi | Contoh PNG dan pesan | Belum diuji |
| T3 | U09 | Mode kosong setelah sukses | Coba tiga tujuan utama, header, profil, footer dan tombol kembali browser | Tujuan sesuai langkah 5, mode terjaga, tanpa pembayaran kedua | Urutan layar dan ID | Belum diuji |
| T4 | U10 | 768 × 1024, 390 × 844 dan 320 × 667 | Tab, Shift+Tab, Enter dan Escape pada detail | Fokus terlihat, tiga aksi terjangkau, tanpa gulir horizontal atau teks terpotong | Screenshot tiap ukuran | Belum diuji |
| T4 | U11 | Penyimpanan diblokir lalu konteks bersih | Bayar, baca peringatan, refresh, reset dan ulang U01 | Hasil sementara terlihat selama navigasi, tanpa sukses palsu sesudah refresh. Konteks bersih dapat diulang | Peringatan dan urutan status | Belum diuji |
| T4 | U12 | Skrip regresi disesuaikan | Jalankan npm.cmd run build, node tests/e2e/customer-dashboard.mjs 3 dan npm.cmd run test:mitra dengan Vite lokal | Kode keluar 0, pembayaran gagal dan sukses, serah terima dan akses riwayat tetap berfungsi | Keluaran tersaring dan gambar lintas peran | Belum diuji |

Perintah tersedia di manifes dan skrip. Dashboard menjalankan Vite sendiri. [Skrip Mitra](../tests/e2e/mitra.mjs) memakai QA_URL lokal. Gunakan DASHBOARD_EVIDENCE dan QA_DIR baru. Simpan bukti tiap ID di `docs/testing/pembayaran-berhasil-customer/bukti/<tahap>/`. Catat waktu, penguji, revisi, perubahan lokal, lingkungan, hasil dan status. Tampilkan screenshot langsung di laporan dan keluaran tersaring. Pertahankan kegagalan, hambatan dan uji ulang. Perbarui indeks dan tautkan laporan setelah pelaksanaan.

## Risiko dan keputusan terbuka

- [Skrip lintas peran](../tests/e2e/order-flow.mjs) mengharapkan Customer tetap di beranda setelah pembayaran. Sesuaikan skenario untuk memeriksa halaman sukses lalu kembali sebelum membuka riwayat. Jaga pemeriksaan pendapatan Mitra dan jumlah aktivitas lama.
- Store lokal dibagi antarperan. Gunakan data fiktif dan periksa ulang hasil saat ada perubahan lintas tab. Penjagaan rute per peran belum membuktikan kepemilikan pesanan.
- Perlu keputusan tentang urutan setelah penimbangan, penyesuaian tiga langkah berikutnya, penggunaan satu halaman untuk dua metode dan format PNG struk demo. Desain yang diberikan hanya memperlihatkan QRIS.

**Menunggu keputusan pengguna** · Pilih revisi, tunda, izinkan T1 saja atau izinkan T1–T4.
