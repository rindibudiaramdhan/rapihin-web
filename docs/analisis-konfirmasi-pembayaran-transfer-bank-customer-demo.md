# Customer · Konfirmasi Pembayaran Transfer Bank

**Menunggu persetujuan** · 23 Desember 2026 · 4 tahap · 12 kasus **Belum diuji**

![Desain desktop konfirmasi Transfer Bank dengan kartu BRI Virtual Account, tombol salin, batas waktu, tagihan dan ringkasan penjemputan](referensi-konfirmasi-pembayaran-transfer-bank-customer.svg)

[Buka SVG asli ukuran penuh, 1284 × 1496](referensi-konfirmasi-pembayaran-transfer-bank-customer.svg)

## Usulan alur dan keputusan desain

Pelanggan menyetujui harga final, memilih **Bayar Sekarang → Transfer Bank**, memeriksa tagihan, menyalin kode demo bila perlu, lalu mengonfirmasi simulasi. Setelah berhasil, pelanggan melihat status Pembayaran diterima dan Mitra dapat mulai menyetrika.

| Topik | Acuan dan selisih | Usulan demo |
| --- | --- | --- |
| Halaman atau dialog | SVG memperlihatkan halaman penuh. [Rencana QRIS](analisis-konfirmasi-pembayaran-qris-customer-demo.md) sebelumnya mengusulkan dialog untuk Virtual Account (VA) | Gunakan halaman penuh untuk Transfer Bank. Dialog hanya untuk memilih metode. Bagikan ringkasan, nominal dan tenggat dengan QRIS jika keduanya diterapkan |
| Urutan | SVG meminta pembayaran untuk menjadwalkan penjemputan. [Alur Customer saat ini](dashboard-customer.md) menunggu penimbangan dan persetujuan | Pertahankan pembayaran setelah persetujuan. Ubah jejak tengah dari Buat Pesanan Setrika ke Pesanan Saya. Sesuaikan pengantar dan pesan tentang penimbangan |
| Nilai tagihan | SVG menampilkan #RPN-1043, 5 kg × Rp6.000, ongkir Rp4.000 dan layanan Rp2.000, total Rp36.000 | Pakai ID dan harga final pesanan. RPH-1048 memakai 4 kg × Rp7.000 + Rp10.000 antar-jemput = **Rp38.000**. Contoh 5 kg menjadi Rp45.000. Tanpa biaya layanan tambahan |
| Bank dan verifikasi | Kartu BRI Virtual Account, verifikasi otomatis, empat petunjuk termasuk penggunaan PIN | Tampilkan satu contoh BRI berlabel “Simulasi · Jangan transfer uang”. Gunakan kode fiktif seperti DEMO-VA-1048. Konfirmasi hanya mengubah data lokal. Jangan meminta PIN atau membuka aplikasi bank |
| Pembatalan | SVG memuat Batalkan Pesanan. [Kebijakan aplikasi](../src/customer/CustomerPolicy.vue) bagian 3 menyebut pembatalan gratis sebelum Mitra berangkat | Setelah penjemputan, usulkan “Kembali ke Pesanan Saya” tanpa mengubah status. Pembatalan setelah penimbangan belum memiliki alur di kode |

## Sumber dan kondisi awal

- Satu lampiran SVG pengguna tanpa nomor versi. Teks dibaca dari kontur. Tidak ada desain terpisah untuk seluler, izin salin ditolak, pergantian metode, kedaluwarsa atau hasil konfirmasi. Identitas dan angka VA pada mockup dianggap contoh. Jangan memindahkannya ke data aplikasi atau bukti uji.
- `viewBox="0 0 1284 1496"`, latar 1280 × 1495 dengan translasi (2,1). Posisi di bawah sudah dikurangi offset itu untuk pembanding CSS pada lebar 1280 dan zoom 100%. Ada 6 grup, 101 path, 40 rect, 8 mask dan 6 filter. Avatar 35 × 35 memakai pola dengan transformasi matriks dan referensi internal ke JPEG tertanam 132 × 72. Tidak ada gambar jaringan.
- Latar #FAF8FF, panel putih radius 12, garis #BFC7D2, mint #E5FFFC, aksen #16B8A6 dan area VA #F2F3FF. Font asli tidak tercantum. Gunakan Plus Jakarta Sans Variable dari `src/design/mitra.css` dan ikon Lucide. Ikon judul metode masih berbentuk QR pada SVG. Usulkan Landmark seperti pada CustomerPolicy agar kedua metode mudah dibedakan.
- Revisi `fcdf8aa`. Delapan berkas lokal belum dilacak Git saat mulai, yaitu empat analisis beserta SVG untuk [beranda](analisis-beranda-customer-demo.md), [buat pesanan](analisis-buat-pesanan-customer-demo.md), [detail penjemputan](analisis-detail-pesanan-customer-penjemputan-demo.md) dan QRIS. Semua masih rencana. Halaman transfer dapat dibuat dari dialog yang aktif tanpa menunggu implementasi ketiganya maupun QRIS.
- [Manifes](../package.json) dan `vite.config.js` menunjukkan satu aplikasi JavaScript Vue 3.5, Vue Router 4, Vite 8 dan Playwright Core. Tidak ditemukan workflow di `.github/workflows`. [Router](../src/main.js) memakai createWebHistory dan beforeEach per peran. [CustomerHome](../src/customer/CustomerHome.vue) membuka dialog payment-form dan mengatur ulang pilihan ke QRIS setiap kali dialog dibuka.

## Matriks kebutuhan

Nama komponen relatif terhadap [src/customer](../src/customer). CustomerBankPayment.vue dan usePaymentDemo.js adalah usulan baru. Pemeriksaan src/main.js, src/customer, src/orders.js dan src/useOrders.js belum menemukan rute khusus transfer, nomor VA per pesanan, tenggat atau status pembatalan. Pencarian di src juga belum menemukan pemakaian Clipboard API.

| ID | Elemen atau aksi | Bukti desain | Kode dan simbol | Selisih dan keputusan | Tahap |
| --- | --- | --- | --- | --- | --- |
| K1 | Masuk, kembali, akun | Header 64, jejak tiga tingkat, judul Pembayaran & Konfirmasi Pesanan dan footer empat tujuan | src/main.js routes, AccountLayout.vue links, CustomerHeader.vue slot account | Tambah /customer/pesanan/:id/pembayaran/transfer-bank dengan peran customer. Ikuti navigasi akun tanpa tombol buat ganda | T1 |
| K2 | ID dan status | Panel (32,268) 800 × 126, Menunggu Pembayaran | CustomerActiveOrder.vue action, CustomerHome.vue openDialog, selectedOrder dan changeStatus | Pilih ID dari kartu atau daftar. Batasi VA ke payment dengan total valid dan pertahankan demo=kosong | T1 |
| K3 | Transfer dan petunjuk | Panel (32,418) 800 × 506, kartu VA 287 × 213, area nomor 243 × 80, empat langkah | CustomerHome.vue payment-form, CustomerPolicy.vue Landmark | Tambah kartu BRI, Rapih.in, kode demo, nominal dan panduan lokal. Tanpa pemilih bank tambahan | T2 |
| K4 | Tagihan | Panel (864,268) 384 × 711,38, lima rincian dan total | src/OrderPrice.vue, src/orders.js services, deliveryFee, money dan quote | Tampilkan layanan, berat aktual, pewangi, antar-jemput dan biaya layanan Rp0. Kartu VA serta total memakai order.total yang sama. Jika rincian tidak cocok, hentikan konfirmasi | T2 |
| K5 | Penjemputan | Panel (32,948) 800 × 376, alamat dan jadwal dua kolom, catatan lebar 750 | CustomerHome.vue order-details, src/orders.js formatDate, blankOrder dan demoOrders | Gunakan identitas penerima, alamat dan jadwal pesanan dalam WIB. Tampilkan keterangan bila kontak atau catatan kosong. Jangan mengganti alamat dengan profil terbaru | T2 |
| K6 | Salin Nomor VA | Tombol sekitar 240 × 46 di bawah kartu | CustomerBankPayment.vue dan usePaymentDemo.js usulan | Salin hanya kode demo atas klik atau Enter. Umumkan hasil dan tawarkan seleksi manual jika gagal | T3 |
| K7 | Batas waktu | Kotak 145 × 70 menampilkan 14:59 | src/useOrders.js update dan refresh | Simpan tenggat absolut per ID, usulan 15 menit. Hentikan aksi VA saat habis dan sediakan perbarui sesi | T3 |
| K8 | Ganti metode | Aksi di kanan judul metode | CustomerHome.vue payment dan payOrder | Pakai dua opsi yang ada. Pertahankan nilai internal Virtual Account. Pilihan sementara tidak menandai pembayaran berhasil | T3 |
| K9 | Konfirmasi dan kembali | Tombol 334 × 52 serta 334 × 48, pesan berikon perisai | CustomerHome.vue paymentFailed, src/useOrders.js transition, src/partner/workflow.js tasks | Pakai transisi payment → paid dengan pemeriksaan ulang. Tambah hasil lokal, coba lagi dan kembali tanpa mutasi | T4 |
| K10 | Responsif dan keyboard | Konten desktop 1216, margin 32, sela kolom 32, sela vertikal 24 | account.css .account-main dan customer.css media 1023 dan 690 | Gaya khusus halaman. Usulkan satu kolom di bawah 1024 dan susun kartu serta panduan vertikal di bawah 690. Fokus judul saat masuk | T4 |

## Alur simulasi lokal

1. Masuk sebagai Customer demo. Pada RPH-1048 pilih Tinjau harga, bandingkan estimasi Rp31.000 dengan final Rp38.000, lalu Setujui harga. Bayar Sekarang dari kartu atau daftar membuka pilihan metode. Pilih Transfer Bank. Jika menggunakan Minta tinjau ulang, status menjadi disputed dan VA tidak tersedia.
2. Untuk contoh terisolasi, ikuti pola seed [skrip dashboard](../tests/e2e/customer-dashboard.mjs) di konteks browser khusus. Isi hanya `rapih.in.customer.orders.empty` dengan RPH-1100, daily, payment, actual 5, total 45000, method kosong, Lavender racik, Jl. Contoh 1 dan catatan “Lipat kemeja”. Masuk dari `/customer?demo=kosong`. Gunakan kode DEMO-VA-1100 dan pertahankan parameter demo sepanjang navigasi.
3. Beranda membuka /customer. Pesanan Saya dan tombol kembali menuju #pesanan-aktif. Bantuan memakai aksi=help. Avatar membuka profil atau keluar. Footer mengulang tiga tujuan utama dan membuka /customer/syarat-kebijakan?doc=terms. ID tidak ditemukan, nominal tidak valid atau status berubah menutup akses kode dan konfirmasi. Jika sudah paid, tampilkan hasil tersimpan tanpa memproses ulang.
4. Empat langkah demo adalah memeriksa ID, menyalin kode contoh bila diinginkan, mencocokkan total dan mengonfirmasi simulasi. Klik Salin Nomor VA menulis tepat kode yang terlihat ke clipboard lokal tanpa membaca isi sebelumnya. Tampilkan “Nomor VA demo tersalin” hanya setelah berhasil. Bila izin ditolak, pilih teks untuk disalin manual. Menyalin tidak mengubah status dan bukan syarat konfirmasi.
5. Saat sesi pembayaran pertama dibuka, simpan waktu akhir per pesanan. Hitung sisa dari jam sekarang. Refresh, latar belakang, berpindah tab atau mengganti metode tidak menambah waktu. Pada 00:00 hentikan penghitung, nonaktifkan salin dan konfirmasi. “Perbarui sesi demo” membuat periode baru dan kode contoh dengan akhiran sesi baru bila status masih payment. Total tetap. Lepaskan interval saat meninggalkan layar. Beri pengumuman aksesibel saat tersisa satu menit dan saat habis.
6. Ganti Metode membuka pemilih. Escape menutupnya dan mengembalikan fokus. Jika halaman QRIS belum tersedia, gunakan dialog QRIS lokal di CustomerHome untuk ID yang sama dan terapkan pemeriksaan tenggat bersama. Jika halaman QRIS sudah disetujui dan tersedia, gunakan rutenya. Jangan membuat dua penghitung independen. URL transfer tetap membuka VA setelah refresh.
7. Usulkan `?gagal=salin` dan `?gagal=transfer` mengikuti useDemoFailure di useCustomerProfile.js. Gagalkan percobaan pertama sebelum menulis, lalu izinkan coba lagi. Saat konfirmasi, kunci tombol dan periksa ulang ID, status, nominal, sesi dan waktu pada data terbaru. Jika berubah, minta pelanggan memeriksa ulang. Jika berhasil, catat satu aktivitas paid dan method “Virtual Account”, hentikan penghitung dan tutup aksi salin serta bayar. Mitra baru dapat memilih Mulai setrika setelah paid.
8. [useOrders](../src/useOrders.js) menggunakan localStorage dan peristiwa storage lintas tab. Refresh normal memulihkan tenggat atau hasil paid. Jika penyimpanan diblokir, tampilkan peringatan dan pertahankan data dalam memori tab selama sesi navigasi. Jangan menjanjikan persistensi atau sinkronisasi. Untuk reset, buka konteks browser bersih, masuk lagi dan ulangi langkah 1 atau 2. Biarkan penyimpanan pengguna tetap utuh.

Tidak ada pembuatan VA bank, pemrosesan dana, verifikasi penyedia, kredensial, pesan keluar atau panggilan layanan eksternal. Salin ke clipboard adalah aksi lokal yang dipicu pengguna. Pengembalian dana dan pembatalan operasional di luar lingkup.

## Tahapan setelah izin

| Tahap | ID kebutuhan | Tujuan dan batas | Prasyarat | Berkas atau modul terdampak | Hasil dan kriteria selesai |
| --- | --- | --- | --- | --- | --- |
| T1 | K1, K2 | Buka halaman dari pesanan yang memenuhi syarat | Izin dan keputusan urutan pembayaran | src/main.js, CustomerHome, CustomerBankPayment | Kedua akses memilih ID tepat. Pesanan lain terlindung dari aksi bayar yang salah |
| T2 | K3, K4, K5 | Sajikan VA contoh, biaya dan penjemputan | T1 dan keputusan tarif | CustomerBankPayment, gaya lokal, src/orders.js sebagai sumber | Dua nominal identik, empat petunjuk dan data kosong terbaca |
| T3 | K6, K7, K8 | Salin, waktu dan pergantian metode | T2 dan keputusan tenggat | usePaymentDemo, CustomerBankPayment, CustomerHome, src/useOrders.js | Salin berhasil atau pulih manual. Waktu tidak berulang saat ganti metode |
| T4 | K9, K10 | Konfirmasi, sinkronisasi, aksesibilitas dan regresi | T3 dan keputusan tombol kedua | CustomerBankPayment, src/useOrders.js, tests/e2e | Satu perubahan paid, alur gagal dapat diulang, seluruh kontrol terjangkau |

## Rencana uji

Sebelum menguji setiap tahap, buat laporan unik di `docs/testing/konfirmasi-pembayaran-transfer-bank/` dari [templat](testing/template.md) dan perbarui [indeks sesuai standar](testing/README.md). Isi langkah, prasyarat serta ekspektasi dahulu. Semua kasus berikut usulan. Gunakan Windows, Node 22.12+, Chrome atau Edge lokal dan Playwright Core atau langkah manual dengan `npm.cmd run dev`. Pastikan Node tersedia karena sebelumnya belum dikenali di PATH.

Bandingkan tangkapan halaman penuh pada viewport simulasi 1280 × 900, zoom 100%, dengan SVG setelah koreksi offset. Usulkan toleransi ±2 CSS px untuk lebar dan sela panel. Catat perubahan karena teks demo. Pakai jam simulasi untuk batas waktu dan clipboard tiruan untuk pemeriksaan nilai. Pantau jaringan setiap kasus. Harus ada nol permintaan ke layanan luar.

| Tahap | ID uji | Kondisi awal dan data fiktif | Langkah atau perintah | Ekspektasi terukur | Bukti yang akan dikumpulkan | Status |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | U01 | Tamu lalu Customer standar | Buka URL langsung, masuk, setujui RPH-1048, pilih Transfer Bank dari kartu dan daftar. Coba navigasi | Tamu menuju login. Kedua akses membuka ID sama. Header dan footer mengikuti langkah 3 | URL dan layar | Belum diuji |
| T1 | U02 | ID salah, disputed, paid dan total kosong | Buka rute setiap kondisi dengan demo=kosong | Nol VA aktif dan nol mutasi. Tidak ada data ID pengganti | Empat keadaan | Belum diuji |
| T2 | U03 | RPH-1048 disetujui, desktop | Ukur panel dan bandingkan dua nominal dengan harga disetujui | Kolom 800/384, sela 32, panel transfer tinggi 506, empat petunjuk, kedua nominal Rp38.000 | Screenshot penuh dan ukuran DOM | Belum diuji |
| T2 | U04 | RPH-1100, lalu tanpa kontak dan catatan | Periksa jadwal, biaya dan informasi kosong. Ubah total contoh agar tidak cocok | Rp45.000 awal, tanpa undefined atau alamat pengganti. Selisih memblokir konfirmasi | Dua tampilan dan rincian | Belum diuji |
| T3 | U05 | Clipboard tiruan, gagal=salin lalu izin ditolak | Salin, ulang dengan Enter dan coba tanpa izin | Gagal menawarkan seleksi manual. Sukses menulis DEMO-VA-1100 persis sekali tanpa data lain. Status tetap payment | Pesan dan rekaman nilai tiruan | Belum diuji |
| T3 | U06 | Sesi baru dengan jam simulasi | Majukan 1 detik, refresh menit 5, kembali menit 15, perbarui sesi | 14:59 → 10:00 → 00:00. Salin dan bayar berhenti. Kode baru serta 15:00 setelah pembaruan, total sama | Jam dan keadaan tombol | Belum diuji |
| T3 | U07 | Transfer aktif | Buka pemilih, Escape, pilih QRIS lalu kembali ke VA sebelum habis | Fokus pulih, ID dan total tetap, waktu tidak bertambah, method belum tercatat | Urutan layar dan status | Belum diuji |
| T4 | U08 | gagal=transfer, dua tab Customer dan Mitra | Konfirmasi, periksa Mitra, coba lagi dan refresh | Gagal tetap payment dan Mulai setrika terkunci. Sukses paid, metode Virtual Account dan Mitra dapat mulai | Dua tab dan jaringan | Belum diuji |
| T4 | U09 | Dua tab Customer | Klik ganda lalu coba di tab kedua. Ulang dari awal dengan perubahan nominal atau sesi di tab lain | Satu aktivitas paid untuk klik berulang. Nominal atau sesi lama ditolak | Aktivitas dan pesan | Belum diuji |
| T4 | U10 | Payment, lalu konteks lain dengan penyimpanan diblokir | Kembali tanpa konfirmasi, buka ulang. Coba simpan saat diblokir. Reset dan ulang U08 | Kembali tidak membatalkan pesanan. Ada peringatan saat gagal simpan. Alur dapat diulang | Status dan peringatan | Belum diuji |
| T4 | U11 | 1023 × 768, 390 × 844 dan 320 × 667 | Gunakan Tab, Shift+Tab, Enter dan Escape dengan alamat panjang | Satu kolom utama, kode utuh, fokus terlihat, tanpa gulir horizontal atau pengumuman tiap detik | Screenshot dan urutan fokus | Belum diuji |
| T4 | U12 | Skrip regresi disesuaikan | Jalankan npm.cmd run build, node tests/e2e/customer-dashboard.mjs 3 dan npm.cmd run test:mitra dengan Vite lokal | Kode keluar 0. Review, QRIS, VA, kegagalan dan Mulai setrika tetap berfungsi | Keluaran tersaring dan layar lintas peran | Belum diuji |

Perintah tersedia di manifes dan skrip. Dashboard membuka Vite sendiri. [Skrip Mitra](../tests/e2e/mitra.mjs) memakai QA_URL lokal. Gunakan DASHBOARD_EVIDENCE dan QA_DIR baru. Simpan bukti per ID di `docs/testing/konfirmasi-pembayaran-transfer-bank/bukti/<tahap>/`. Catat waktu, penguji, revisi aktual, lingkungan, perubahan lokal, hasil dan status. Tampilkan screenshot langsung di laporan bersama keluaran tersaring. Pertahankan kegagalan awal, hambatan dan uji ulang. Perbarui indeks dan tautkan laporan setelah pelaksanaan.

## Risiko dan keputusan terbuka

- [Alur pesanan](../tests/e2e/order-flow.mjs) dan skrip dashboard masih mencari tombol pada dialog lama. Sesuaikan pemilih sambil menjaga pemeriksaan gagal, coba lagi, pendapatan dan akses Mitra. Hindari perubahan pada dialog review.
- localStorage dibagi lintas peran dan tidak menjamin penulisan atomik antartab. Pengujian klik ganda perlu mencakup status yang berubah. Gunakan data fiktif. Penjagaan rute tidak membuktikan kepemilikan pesanan.
- Mohon putuskan apakah halaman VA menggantikan dialog pada rencana QRIS, pembayaran tetap setelah penimbangan, tarif mengikuti aplikasi, tombol kedua kembali tanpa pembatalan dan sesi bersama berlaku 15 menit. SVG hanya memperlihatkan satu keadaan 14:59.

**Menunggu keputusan pengguna** · Pilih revisi, tunda, izinkan T1 saja atau izinkan T1–T4.
