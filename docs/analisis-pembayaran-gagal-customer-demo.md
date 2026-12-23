# Customer · Pembayaran Gagal

**Menunggu persetujuan** · 23 Desember 2026 · 4 tahap · 12 kasus **Belum diuji**

![Halaman Pembayaran Gagal dengan alasan kegagalan, total tagihan, alamat, tiga saran penyelesaian dan tombol ganti metode, beranda serta bantuan](referensi-pembayaran-gagal-customer.svg)

[Buka SVG asli ukuran penuh, 1284 × 1405](referensi-pembayaran-gagal-customer.svg)

## Tujuan dan keputusan desain

Pelanggan perlu tahu percobaan mana yang gagal, berapa tagihan yang masih tertunda dan bagaimana melanjutkan pembayaran. **Pesanan tetap berstatus Menunggu Pembayaran.** Kegagalan berlaku pada satu percobaan. Tidak ada pesanan baru, pembatalan, pencatatan lunas atau penerbitan struk.

| Bagian | Acuan SVG | Usulan demo |
| --- | --- | --- |
| Penyebab | “Koneksi terputus atau batas waktu pembayaran habis” | Tampilkan satu penyebab sesuai simulasi. Jika tidak diketahui, gunakan “Pembayaran belum dapat diproses”. Tanggal dan waktu menunjukkan percobaan gagal |
| Tagihan | #RPN-1043, Setrika Uap Reguler, 5 kg × Rp6.000, ongkir Rp4.000, layanan Rp2.000, pewangi gratis, total Rp36.000 | Gunakan ID dan total final yang disetujui. Contoh RPH-1048 memakai 4 kg × Rp7.000 dan antar-jemput Rp10.000, total **Rp38.000**. Jangan menambah biaya layanan |
| Penjemputan | Pesan bahwa berat akan ditimbang ulang saat penjemputan | [Alur aplikasi](dashboard-customer.md) meminta pembayaran setelah penimbangan. Pertahankan jadwal sebagai informasi dan jelaskan bahwa berat aktual sudah disetujui |
| Pemulihan | Ganti Metode Pembayaran, Kembali ke Beranda dan Hubungi Bantuan / CS | Pertahankan tiga tombol. Tempatkan Coba Lagi di pemilih metode sehingga pelanggan bisa memakai metode sebelumnya atau memilih alternatif. Konfirmasi tetap diperlukan |

## Sumber dan temuan

- Lampiran SVG pengguna tanpa nomor versi atau pratinjau lain. Teks berupa kontur. Tidak ada desain seluler, pemilih metode, dialog bantuan atau keadaan setelah klik. Pilihan perilaku di bawah merupakan usulan.
- Ukuran 1284 × 1405 dengan `viewBox="0 0 1284 1405"`. Latar 1280 × 1404 ditranslasi (2,1). Posisi berikut sudah dikurangi offset untuk pembanding CSS pada lebar 1280 dan zoom 100%. Tinggi mengikuti isi. Ada 4 grup, 72 path, 33 rect, 5 mask dan 4 filter. Pola avatar memakai transformasi matriks dan JPEG internal 72 × 129. Tidak ada aset jaringan.
- Font asli tidak dapat dipastikan. Gunakan Plus Jakarta Sans Variable dari src/design/mitra.css dan ikon Lucide untuk silang, peringatan, struk, transaksi, alamat, jam dan layanan. Latar #FAF8FF, kartu putih radius 12, teks #131B2E dan #3F4850, informasi #F2F3FF, aksen #16B8A6. Warna merah disertai ikon dan teks kegagalan.
- Revisi `fcdf8aa`. Saat mulai terdapat 16 berkas lokal belum dilacak Git, berupa delapan analisis Customer beserta SVG. [QRIS](analisis-konfirmasi-pembayaran-qris-customer-demo.md), [Transfer Bank](analisis-konfirmasi-pembayaran-transfer-bank-customer-demo.md) dan [Pembayaran Berhasil](analisis-pembayaran-berhasil-customer-demo.md) masih rencana. Demo dapat dimulai dari dialog yang ada. Jika halaman lain diterapkan, pakai bersama bagian identitas, rincian dan navigasi, dengan pesan serta aksi berbeda untuk setiap hasil.
- [Manifes](../package.json) dan vite.config.js menunjukkan satu aplikasi JavaScript Vue 3.5, Vue Router 4, Vite 8 dan Playwright Core. Tidak ditemukan workflow di .github/workflows. [Router](../src/main.js) memakai createWebHistory dan beforeEach per peran. [CustomerHome](../src/customer/CustomerHome.vue) memakai ref paymentFailed untuk menampilkan alert di dalam dialog. openDialog menghapus tanda gagal dan memilih QRIS setiap kali dibuka. Tombol Coba lagi sekarang langsung menjalankan payOrder.

## Matriks kebutuhan

Nama komponen relatif terhadap [src/customer](../src/customer). CustomerPaymentFailed.vue dan usePaymentAttempt.js adalah usulan. Pemeriksaan src/main.js, src/customer, src/orders.js dan src/useOrders.js belum menemukan rute gagal atau pencatatan alasan dan waktu kegagalan per percobaan.

| ID | Elemen atau interaksi | Bukti desain | Lokasi kode dan simbol | Selisih dan keputusan | Tahap |
| --- | --- | --- | --- | --- | --- |
| K1 | Masuk saat percobaan gagal | Judul Pembayaran Gagal, ID dan badge | src/main.js routes, CustomerHome.vue paymentFailed dan payment-form, src/useOrders.js transition | Tambah /customer/pesanan/:id/pembayaran/gagal. Bawa konteks percobaan tanpa menjalankan payOrder. Akses berdasarkan ID dan status terbaru | T1 |
| K2 | Waktu dan alasan | Dua baris di Informasi Transaksi | src/OrderActivity.vue stamp, useCustomerProfile.js useDemoFailure | Catat waktu gagal sekali dalam WIB saat ditampilkan. Simulasikan koneksi dan kedaluwarsa secara terpisah. Jangan memakai tanggal jemput sebagai waktu kegagalan | T1 |
| K3 | Navigasi dan penanda gagal | Header 64, avatar 35, lingkaran 92 di y 114 warna #FFDAD6 opasitas 60%, silang #BA1A1A | CustomerHeader.vue slot account, AccountLayout.vue links dan footer | Ikuti pola akun tanpa jejak profil. Fokus judul saat masuk. Tambah penjelasan bahwa ini simulasi | T2 |
| K4 | Tagihan dan layanan | Kartu (216,354) 848 × 561, ikon 44, badge merah muda sekitar 182 × 32, empat rincian | src/OrderPrice.vue, src/orders.js serviceName, money dan deliveryFee | Pakai total yang dikonfirmasi dan data layanan pesanan. Pertahankan label Total Tagihan. Jangan tampilkan Total Dibayar atau struk lunas | T2 |
| K5 | Alamat dan jadwal | Kolom kanan x 669, blok 366 × 118 dan 366 × 74, informasi 366 × 84 warna #CCE5FF opasitas 40% | CustomerHome.vue order-details, src/orders.js formatDate dan blankOrder | Gunakan penerima, alamat dan slot WIB dari pesanan. Tandai nilai kosong tanpa mengambil data profil terbaru | T2 |
| K6 | Saran Penyelesaian | Panel (216,939) 848 × 266. Tiga kartu lebar 247,33, tinggi 162, 162 dan 144, sela 24, nomor 36 | CustomerHome.vue customer-help dan customer.css | Tambah daftar bernomor Periksa saldo & limit, Cek koneksi internet, Coba metode lain. Saran bersifat informatif tanpa akses rekening atau pemeriksaan jaringan | T2 |
| K7 | Ganti metode dan ulangi | Tombol utama sekitar 269 × 52 di y 1237 | CustomerHome.vue payment, openDialog dan payOrder | Buka pilihan QRIS atau Virtual Account untuk ID sama. Pilih awal dari metode gagal. Tahan perubahan method hingga konfirmasi berhasil | T3 |
| K8 | Beranda dan bantuan | Tombol sekitar 252 × 52 dan 223 × 52, sela 16. Footer empat tujuan | AccountLayout.vue home, CustomerHome.vue aksi=help, CustomerSupport.vue | Kembali ke beranda tanpa mutasi. Gunakan bantuan lokal yang bisa ditutup. Jangan membuat nomor CS atau membuka WhatsApp | T3 |
| K9 | Status berubah dan penyimpanan | Tidak ditampilkan dalam SVG | src/useOrders.js refresh, update dan transition, src/partner/workflow.js tasks | Periksa ulang saat mencoba lagi. Blokir pembayaran kedua bila tab lain sudah melunasi. Mitra tetap menunggu sampai paid | T4 |
| K10 | Keyboard dan layar sempit | Hanya desktop dengan dua kolom | account.css .account-main, customer.css dan pola dialog CustomerHome.vue | Tambah gaya khusus hasil pembayaran. Usulkan satu kolom dan tombol bertumpuk di bawah 768 px. Izinkan teks panjang membungkus | T4 |

## Simulasi lokal

1. Masuk sebagai Customer demo. Buka RPH-1048, pilih Tinjau harga, setujui harga final Rp38.000, lalu Bayar sekarang. Pilih QRIS atau Virtual Account dan tekan Simulasikan pembayaran gagal. Untuk kasus terisolasi ikuti pola seed [skrip dashboard](../tests/e2e/customer-dashboard.mjs) di konteks baru. Isi hanya `rapih.in.customer.orders.empty` dengan RPH-1100, payment, daily, actual 5, total 45000, method kosong, Lavender racik, Rani Contoh dan Jl. Contoh 1. Buka /customer?demo=kosong.
2. Simulasikan kegagalan koneksi dengan tombol yang ada. Untuk waktu habis gunakan jam uji dan tenggat contoh di pemanggil demo. Jika penghitung QRIS atau VA sudah tersedia, gunakan tenggat yang sama. Tidak perlu memutus internet atau memanggil bank. Simpan hanya ID, mode, metode percobaan, nominal pembanding, kode alasan dan waktu ISO di sessionStorage per tab dan pesanan. Ambil rincian pelanggan dari pesanan yang cocok. Jangan menaruh alamat atau nominal di URL.
3. Arahkan ke halaman gagal dengan parameter demo tetap terjaga. Tampilkan waktu percobaan dalam WIB. Untuk pembanding bekukan jam pada 19 Desember 2026 pukul 08.15 WIB. Muat ulang mempertahankan waktu dan alasan terakhir selama konteksnya valid. Jika penyimpanan ditolak, gunakan memori tab dan beri tahu bahwa refresh dapat menghilangkan hasil. Tanpa data percobaan yang cocok, tampilkan tautan Pesanan Saya tanpa mengarang kegagalan.
4. Ganti Metode Pembayaran membuka pemilih. Escape menutup dan memulihkan fokus. Coba Lagi dengan metode yang sama atau lanjut dengan pilihan baru membuka konfirmasi untuk ID semula. Jika masih memakai dialog beranda, tambahkan penanganan aksi bayar berdasarkan ID setelah openDialog mengatur nilai awal. Bersihkan parameter aksi setelah dipakai. Bila rute QRIS dan VA sudah tersedia, buka rute sesuai pilihan. Jangan memproses pembayaran otomatis saat navigasi.
5. Untuk kegagalan koneksi, pertahankan sisa waktu sesi yang masih berlaku. Untuk kedaluwarsa, minta pembaruan sesi sebelum konfirmasi dan jangan gunakan kembali QR atau kode VA lama. Percobaan gagal berikutnya memperbarui alasan dan waktu hanya setelah aksi baru. Simulasi berhasil menjalankan satu transisi payment → paid dengan metode terpilih, menghapus catatan gagal dan menampilkan hasil sukses aplikasi. Jangan menambah aktivitas paid saat gagal.
6. Jika status berubah di tab lain, ID hilang atau nominal berubah, hentikan percobaan lama. Arahkan ke detail terbaru melalui Pesanan Saya. Ketika sudah lunas, singkirkan pesan gagal dan tawarkan melihat hasil yang sudah tercatat. Nilai method saja tidak cukup untuk menyimpulkan keberhasilan.
7. Beranda menuju /customer dan Pesanan Saya menuju #pesanan-aktif. Bantuan serta Hubungi Bantuan / CS membuka panduan lokal dengan opsi tutup yang kembali ke konteks gagal. Avatar membuka profil atau keluar. Footer mengulang tiga tujuan utama dan membuka /customer/syarat-kebijakan?doc=terms. Pertahankan mode demo dan bersihkan catatan percobaan saat keluar.
8. Untuk mengulang dari awal, gunakan konteks browser uji baru dan ulangi langkah 1. Jangan menghapus data pengguna. Semua nominal, penyebab dan hasil bersifat fiktif. Tidak ada transaksi, pemeriksaan saldo, kredensial, pengiriman pesan, verifikasi pembayaran atau layanan eksternal.

## Tahapan setelah izin

| Tahap | ID kebutuhan | Tujuan dan batas | Prasyarat | Berkas atau modul terdampak | Hasil dan kriteria selesai |
| --- | --- | --- | --- | --- | --- |
| T1 | K1, K2 | Rekam kegagalan lokal dan buka rute | Izin dan keputusan penyimpanan per tab | src/main.js, CustomerHome, usePaymentAttempt, CustomerPaymentFailed | Kedua metode menghasilkan alasan dan waktu stabil, status tetap payment |
| T2 | K3, K4, K5, K6 | Susun tampilan desktop dan saran | T1 dan keputusan tarif serta teks | CustomerPaymentFailed, gaya lokal, pola header dan footer | Dua panel terukur, tagihan akurat dan tiga saran terbaca |
| T3 | K7, K8 | Coba lagi, ganti metode, beranda dan bantuan | T2 dan keputusan alur konfirmasi | CustomerPaymentFailed, CustomerHome, pola CustomerSupport | ID tetap, tidak ada penagihan otomatis, bantuan dapat ditutup |
| T4 | K9, K10 | Sinkronisasi, aksesibilitas dan regresi | T3 | Komponen hasil, usePaymentAttempt dan tests/e2e | Tidak ada pembayaran berulang, tampilan sempit dan alur Mitra dapat diulang |

## Rencana uji

Sebelum menguji tiap tahap, buat laporan unik di `docs/testing/pembayaran-gagal-customer/` dari [templat](testing/template.md) dan perbarui [indeks sesuai standar](testing/README.md). Tulis skenario, langkah dan ekspektasi lebih dahulu. Semua kasus berikut usulan. Gunakan Windows, Node 22.12+, Chrome atau Edge lokal dan Playwright Core atau langkah manual melalui `npm.cmd run dev`. Pastikan Node tersedia karena sebelumnya belum dikenali di PATH.

Ambil screenshot halaman penuh dari viewport simulasi 1280 × 900 pada zoom 100%. Bandingkan dengan SVG setelah koreksi offset. Toleransi usulan ±2 CSS px untuk lebar dan sela utama. Catat selisih akibat teks dan tarif demo. Pantau jaringan setiap kasus dan pastikan nol permintaan eksternal.

| Tahap | ID uji | Kondisi awal dan data fiktif | Langkah atau perintah | Ekspektasi terukur | Bukti yang akan dikumpulkan | Status |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | U01 | RPH-1048, QRIS, dua tab Customer dan Mitra | Simulasikan koneksi gagal lalu refresh | ID sama, alasan dan waktu stabil, payment tetap, nol aktivitas paid, Mulai setrika terkunci dan pendapatan tetap | Layar kedua peran dan aktivitas | Belum diuji |
| T1 | U02 | RPH-1100, VA, jam uji tetap | Habiskan waktu, buka halaman gagal, muat ulang | Penyebab waktu habis, jam 08.15 WIB, mode kosong tetap, tanpa sesi baru otomatis | URL, jam dan status | Belum diuji |
| T1 | U03 | Tamu, ID salah, lalu URL tanpa percobaan | Akses rute langsung dan ubah parameter nominal | Tamu ke login, keadaan lain tanpa data pesanan yang salah atau perubahan nilai | URL dan pesan | Belum diuji |
| T2 | U04 | Desktop dengan contoh VA | Ukur ikon, panel, badge, saran dan tombol | Lingkaran 92, lebar panel 848, sela 24, tiga saran, tiga tombol tinggi 52, total Rp45.000 | Screenshot penuh dan ukuran DOM | Belum diuji |
| T2 | U05 | RPH-1048, nama kosong, alamat panjang | Bandingkan rincian dengan harga disetujui dan buka ulang | Total Rp38.000, tanpa klaim lunas, tanpa nilai undefined atau teks saling menutupi | Kartu dan data pembanding | Belum diuji |
| T3 | U06 | QRIS gagal, sesi masih aktif | Buka pemilih, Escape, buka lagi, coba metode sama dan konfirmasi berhasil | Fokus pulih, ID tetap, tidak ada paid sebelum konfirmasi, satu paid sesudahnya, pesan gagal hilang | Urutan layar dan status | Belum diuji |
| T3 | U07 | VA kedaluwarsa | Ganti ke QRIS, perbarui sesi, simulasikan gagal lalu coba sampai berhasil | Sesi lama ditolak, gagal kedua memperbarui waktu, sukses hanya sekali dengan QRIS | Waktu dan metode tercatat | Belum diuji |
| T3 | U08 | Mode kosong, pembayaran gagal | Buka CS dan tutup, coba beranda, profil, daftar serta footer | Bantuan kembali ke kegagalan yang sama, parameter demo terjaga, nol pesan keluar dan nol pembayaran | Fokus, tujuan dan jaringan | Belum diuji |
| T4 | U09 | Dua tab Customer, ID sama | Lunasi pada tab kedua. Ulang dari awal dengan nominal berubah sebelum konfirmasi | Tab lama tidak bisa membayar kedua kali. Tagihan berubah perlu ditinjau kembali | Dua tampilan dan jumlah aktivitas | Belum diuji |
| T4 | U10 | Penyimpanan sesi diblokir, lalu konteks bersih | Gagalkan pembayaran, refresh, reset lalu ulang U01 dan U06 | Peringatan terlihat, data hilang tidak direka, alur bersih dapat diulang | Peringatan dan urutan status | Belum diuji |
| T4 | U11 | 768 × 1024, 390 × 844 dan 320 × 667 | Tab, Shift+Tab, Enter, Escape, gunakan alasan panjang | Fokus terlihat, tiga aksi terjangkau, alasan terbaca, tanpa gulir horizontal | Screenshot tiap ukuran | Belum diuji |
| T4 | U12 | Skrip regresi disesuaikan | Jalankan npm.cmd run build, node tests/e2e/customer-dashboard.mjs 3 dan npm.cmd run test:mitra dengan Vite lokal | Kode keluar 0, gagal dan pemulihan tetap dapat diulang, Mitra baru mulai setelah paid | Keluaran tersaring dan gambar lintas peran | Belum diuji |

Perintah tersedia di manifes dan skrip. Dashboard menjalankan Vite sendiri. [Skrip Mitra](../tests/e2e/mitra.mjs) memakai QA_URL lokal. Gunakan DASHBOARD_EVIDENCE dan QA_DIR baru. Simpan bukti per ID di `docs/testing/pembayaran-gagal-customer/bukti/<tahap>/`. Catat waktu, penguji, revisi, perubahan lokal, lingkungan, hasil dan status. Tampilkan screenshot langsung di laporan dan keluaran tersaring. Pertahankan kegagalan, hambatan serta uji ulang. Perbarui indeks dan tautkan laporan setelah pelaksanaan.

## Risiko dan keputusan terbuka

- [Skrip lintas peran](../tests/e2e/order-flow.mjs) dan dashboard mengharapkan alert di dialog dan Coba lagi langsung berhasil. Perbarui langkah untuk rute gagal dan konfirmasi ulang tanpa mengurangi pemeriksaan status, jaringan atau pendapatan Mitra. Jika halaman sukses sudah aktif, kembali ke daftar sebelum memeriksa riwayat.
- [Store pesanan](../src/useOrders.js) dibagi lintas tab. Catatan gagal dibatasi per sesi agar tidak terbawa antarperan. Jangan merekam data bank atau identitas pelanggan di catatan kegagalan.
- Perlu keputusan tentang satu halaman untuk dua metode, penyebab spesifik, Coba Lagi di pemilih metode dan penggunaan harga setelah penimbangan. Kegagalan koneksi dan kedaluwarsa merupakan simulasi yang pasti hasilnya. Penanganan transaksi nyata dengan hasil belum diketahui berada di luar demo.

**Menunggu keputusan pengguna** · Pilih revisi, tunda, izinkan T1 saja atau izinkan T1–T4.
