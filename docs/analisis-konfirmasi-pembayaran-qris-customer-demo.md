# Customer · Konfirmasi Pembayaran QRIS

**Menunggu persetujuan** · 23 Desember 2026 · 4 tahap · 12 kasus **Belum diuji**

![Desain desktop Pembayaran dan Konfirmasi Pesanan dengan batas waktu, ilustrasi QRIS, panduan, rincian tagihan dan ringkasan penjemputan](referensi-konfirmasi-pembayaran-qris-customer.svg)

[Buka SVG asli ukuran penuh, 1284 × 1496](referensi-konfirmasi-pembayaran-qris-customer.svg)

## Keputusan utama

SVG meminta pelanggan membayar agar kurir dijadwalkan. Dalam [alur Customer saat ini](dashboard-customer.md), Mitra menjemput dan menimbang, Customer menyetujui harga, lalu membayar agar Mitra bisa mulai menyetrika. **Usulan demo mempertahankan pembayaran setelah persetujuan harga.** Halaman QRIS dibuka dari Bayar Sekarang. Perubahan ke pembayaran di muka memerlukan keputusan terpisah tentang penyesuaian selisih berat dan pembatalan.

| Bagian | Yang terlihat di SVG | Usulan untuk demo |
| --- | --- | --- |
| Urutan dan judul | Beranda › Buat Pesanan Setrika › Pembayaran & Konfirmasi | Beranda › Pesanan Saya › Pembayaran & Konfirmasi. Pertahankan judul “Pembayaran & Konfirmasi Pesanan”. Jelaskan bahwa harga final sudah disetujui |
| Nominal | #RPN-1043, perkiraan 5 kg × Rp6.000, ongkir Rp4.000, layanan Rp2.000, total Rp36.000 | Pakai ID dan total final yang tersimpan. Untuk RPH-1048, 4 kg × Rp7.000 + Rp10.000 antar-jemput = **Rp38.000**. Untuk 5 kg reguler hasilnya Rp45.000. Jangan menambah biaya layanan |
| Verifikasi | Klaim otomatis dan instan, petunjuk pemindaian serta tombol konfirmasi | Beri label “Simulasi QRIS · Tidak ada uang yang ditagih”. Konfirmasi memicu hasil lokal. Ilustrasi dan unduhan tidak memuat QR pembayaran atau instruksi membayar sungguhan |
| Pembatalan | Batalkan Pesanan | Setelah penjemputan, usulkan “Kembali ke Pesanan Saya” pada posisi tombol kedua. Pesanan tetap menunggu pembayaran. Kebijakan aplikasi hanya menyebut pembatalan gratis sebelum Mitra berangkat |

## Sumber dan temuan

- Acuan tunggal berupa SVG lampiran pengguna tanpa nomor versi. Teks terbaca dari kontur. Tidak ada acuan terpisah untuk seluler, penggantian metode, berhasil, gagal atau kedaluwarsa. Identitas pada mockup diperlakukan sebagai contoh dan tidak disalin ke data uji.
- Ukuran dan `viewBox` 1284 × 1496, latar 1280 × 1495 ditranslasi (2,1). Koordinat di bawah sudah dikurangi offset untuk pembanding CSS lebar 1280 pada zoom 100%. Tinggi menyesuaikan isi. Ada 6 grup, 106 path, 49 rect, 9 mask dan 6 filter. Avatar 35 × 35 memakai pola dengan transformasi matriks dan referensi internal ke JPEG tertanam 132 × 72. Ilustrasi QR dibentuk dari vektor. Tidak ada gambar eksternal.
- Font asli tidak dicantumkan. Usulkan Plus Jakarta Sans Variable yang dimuat `src/design/mitra.css` dan ikon Lucide untuk jam, QR, panah, unduh, truk, struk serta perisai. Latar #FAF8FF, kartu putih radius 12, garis #BFC7D2, mint #E5FFFC, aksen #16B8A6, panel informasi #F2F3FF. Konten 1216 px, margin 32, kolom 800 dan 384 dengan sela 32, jarak antarkartu kiri 24.
- Revisi `fcdf8aa`. Enam berkas lokal belum dilacak Git saat mulai, berupa [rencana beranda](analisis-beranda-customer-demo.md), [buat pesanan](analisis-buat-pesanan-customer-demo.md), [detail penjemputan](analisis-detail-pesanan-customer-penjemputan-demo.md) beserta tiga SVG. Ketiganya belum menjadi prasyarat. Preferensi pembayaran dari formulir baru masih usulan.
- [Manifes](../package.json) dan `vite.config.js` menunjukkan satu aplikasi JavaScript Vue 3.5, Vue Router 4, Vite 8 dan Playwright Core. Tidak ditemukan workflow di `.github/workflows`. [Router](../src/main.js) memakai createWebHistory dan beforeEach per peran. [CustomerHome](../src/customer/CustomerHome.vue) saat ini membuka dialog dengan pilihan QRIS atau Virtual Account, tombol simulasi berhasil dan gagal serta Coba lagi.

## Matriks kebutuhan

Path komponen relatif terhadap [src/customer](../src/customer). CustomerQrisPayment.vue dan useQrisDemo.js adalah usulan baru. Pemeriksaan src/main.js, src/customer, src/orders.js dan src/useOrders.js belum menemukan rute QRIS, batas waktu pembayaran, unduhan QR atau status pembatalan.

| ID | Elemen atau aksi | Bukti desain | Kode dan simbol | Selisih dan keputusan | Tahap |
| --- | --- | --- | --- | --- | --- |
| K1 | Akses dan navigasi | Header 64, jejak tiga tingkat, judul, avatar dan empat tujuan footer | src/main.js routes, AccountLayout.vue links, CustomerHeader.vue slot account, CustomerHome.vue openDialog | Tambah /customer/pesanan/:id/pembayaran/qris. Pakai pola navigasi akun tanpa tombol buat pesanan. Teruskan demo=kosong dan pilih ID persis | T1 |
| K2 | Identitas dan kelayakan | Panel (32,268) 800 × 126, badge Menunggu Pembayaran | CustomerActiveOrder.vue action, CustomerHome.vue selectedOrder dan changeStatus, src/orders.js orderStates | Hubungkan tombol ringkasan dan daftar. Hanya status payment dengan total valid dapat dikonfirmasi | T1 |
| K3 | Tagihan | Panel (864,268) 384 × 711,38, lima rincian dan total besar | src/OrderPrice.vue, src/orders.js services, money, quote dan deliveryFee | Pakai total disetujui sebagai sumber nominal bersama. Tampilkan layanan, berat aktual, pewangi, antar-jemput dan biaya layanan Rp0 bila tidak dikenakan | T2 |
| K4 | Ringkasan penjemputan | Panel (32,972) 800 × 376, alamat dan jadwal berdampingan, catatan di bawah | CustomerHome.vue order-details, src/orders.js blankOrder, formatDate dan demoOrders | Pakai data pesanan dan jadwal WIB. Tandai kontak atau catatan kosong. Hindari janji penjemputan mendatang dan penggantian alamat oleh profil terbaru | T2 |
| K5 | QRIS dan panduan | Panel (32,418) 800 × 530. Kartu 240 × 311, area QR 160 × 160, tiga langkah dan lima label | CustomerPolicy.vue QrCode, CustomerHome.vue payment-form | Tambah ilustrasi lokal berlabel DEMO dan petunjuk pilih metode, periksa nominal, konfirmasi simulasi. GoPay, OVO, DANA, ShopeePay dan Mobile Banking hanya contoh visual | T2 |
| K6 | Unduh Kode QR | Tombol sekitar 240 × 46 | Belum ada aksi unduh di CustomerHome.vue | Buat PNG lokal bertanda “DEMO · Tidak dapat dibayar”, nominal dan ilustrasi tanpa data pembayaran, identitas atau alamat. Sediakan pemulihan saat gagal | T3 |
| K7 | Batas waktu | Kotak 145 × 70 menunjukkan 14:59 | src/useOrders.js update dan refresh, CustomerHome.vue changeStatus | Tambah tenggat absolut per pesanan, usulan 15 menit. Bedakan masa berlaku ilustrasi dari status pesanan | T3 |
| K8 | Ganti metode | Tautan di kanan kepala panel QRIS | CustomerHome.vue payment, payOrder dan paymentFailed | Buka pemilih QRIS atau Virtual Account. Pakai ulang simulasi VA yang ada, tanpa nomor rekening nyata. Batalkan perubahan dengan Escape | T3 |
| K9 | Konfirmasi, kembali dan hasil | Tombol 334 × 52 dan 334 × 48 serta pesan berikon perisai | CustomerHome.vue payOrder, src/useOrders.js transition, src/partner/workflow.js tasks, CustomerPolicy.vue bagian 3 | Pertahankan payment → paid sekali, jelaskan hasil simulasi dan sediakan coba lagi. Usulan kembali tanpa membatalkan pesanan | T4 |
| K10 | Keyboard dan seluler | Hanya desktop dua kolom | account.css .account-main, customer.css media 1023 dan 690 | Gaya khusus halaman, satu kolom di bawah 1024, pecah QR dan panduan serta dua blok alamat di bawah 690. Fokus judul dan kembalikan fokus pemilih | T4 |

## Alur simulasi lokal

1. Masuk sebagai Customer demo. Buka RPH-1048, periksa estimasi 3 kg Rp31.000 dan harga final 4 kg Rp38.000. Pilih Setujui harga lalu Bayar Sekarang. Minta tinjau ulang tetap menuju disputed tanpa akses pembayaran. Untuk satu contoh terisolasi gunakan pola seed [skrip dashboard](../tests/e2e/customer-dashboard.mjs) dengan RPH-1100 di `rapih.in.customer.orders.empty`, status payment, daily, actual 5, total 45000, method kosong, Lavender racik, Jl. Contoh 1 dan catatan “Lipat kemeja”.
2. Beranda membuka /customer. Pesanan Saya dan tombol kembali menuju #pesanan-aktif. Bantuan mengikuti aksi=help. Avatar menyediakan profil dan keluar. Footer mengulang navigasi serta membuka /customer/syarat-kebijakan?doc=terms. Pertahankan parameter demo. ID hilang, status selain payment atau nominal tidak valid menutup akses QR dan konfirmasi. Tawarkan kembali ke daftar. Untuk paid tampilkan konfirmasi yang sudah tercatat.
3. Saat pertama membuka QRIS, simpan waktu berakhir berdasarkan jam lokal dan ID di store demo. Hitung sisa dari selisih dengan waktu sekarang, minimum nol. Usulan 15:00 menjadi 14:59 setelah satu detik. Refresh, keluar halaman, ganti metode atau tab latar tidak memperpanjang tenggat. Pada 00:00 nonaktifkan konfirmasi QR dan unduh. “Perbarui QR demo” membuat periode baru hanya jika status masih payment. Status dan total tetap. Hentikan interval ketika meninggalkan halaman. Pembaca layar cukup diberi peringatan satu menit dan saat habis.
4. Unduh menghasilkan satu berkas ilustrasi lokal tanpa muatan yang dapat dipindai untuk membayar. Jika pembuatan berkas gagal, umumkan kesalahan dan izinkan ulang. Ganti Metode membuka dialog. Memilih Virtual Account menampilkan simulasi VA dalam dialog, tanpa menyelesaikan pembayaran. Kembali ke QRIS mempertahankan waktu. Pilihan sementara hilang saat refresh pada URL QRIS. Catat method hanya ketika berhasil.
5. Konfirmasi Pembayaran menampilkan hasil lokal yang jelas. Usulkan parameter `?gagal=qris` dan `?gagal=unduh` mengikuti useDemoFailure di useCustomerProfile.js untuk gagal sekali lalu berhasil saat dicoba lagi. Kegagalan tidak mengubah order. Pertahankan jalur gagal VA lama. Saat berhasil, periksa ulang ID, status payment, total yang ditampilkan dan masa berlaku QR pada data terbaru sebelum menulis. Jika berubah, minta tinjau ulang. Kunci tombol selama proses, catat satu aktivitas paid dan metode terpilih, hentikan penghitung dan sediakan kembali ke daftar.
6. [useOrders](../src/useOrders.js) menyimpan data di localStorage dan menyegarkan tab lain lewat storage. Tab Mitra baru bisa memilih Mulai setrika setelah paid. Pada penyimpanan diblokir, pertahankan peringatan dan data di memori tab selama sesi. Jangan menjanjikan sinkronisasi atau persistensi. Muat ulang normal memulihkan tenggat atau hasil paid. Ulangi demo di konteks browser baru dan buat ulang kondisi langkah 1 tanpa menghapus data pengguna.

Seluruh interaksi berupa simulasi lokal. Tidak ada layanan QRIS, aplikasi bank, pemindaian kamera, pengiriman pesan, kredensial, transaksi atau verifikasi penyedia pembayaran. Kode QR aktif, pengembalian dana dan pembatalan operasional berada di luar lingkup.

## Tahapan setelah izin

| Tahap | ID kebutuhan | Tujuan dan batas | Prasyarat | Berkas atau modul terdampak | Hasil dan kriteria selesai |
| --- | --- | --- | --- | --- | --- |
| T1 | K1, K2 | Akses dari pesanan dan penjagaan status | Izin serta keputusan urutan bayar | src/main.js, CustomerHome, CustomerQrisPayment | Dua pintu masuk membuka ID yang tepat, status lain tidak dapat dibayar |
| T2 | K3, K4, K5 | Susun tagihan, QR contoh dan penjemputan | T1 dan aturan harga | CustomerQrisPayment, gaya lokal, src/orders.js sebagai sumber | Dua nominal identik, panel desktop terukur, data kosong aman |
| T3 | K6, K7, K8 | Unduhan lokal, waktu dan pergantian metode | T2 dan persetujuan durasi | useQrisDemo, CustomerQrisPayment, src/useOrders.js, pemilih metode | Jam bertahan saat refresh, aksi QR berhenti saat habis, VA dapat dipilih |
| T4 | K9, K10 | Konfirmasi, kegagalan, sinkronisasi dan regresi | T3 dan keputusan tombol kedua | CustomerQrisPayment, CustomerHome, src/useOrders.js, tests/e2e | Satu perubahan paid, jalur gagal dapat diulang, semua aksi terjangkau |

## Rencana uji

Sebelum menguji tiap tahap, buat laporan unik di `docs/testing/konfirmasi-pembayaran-qris/` dari [templat](testing/template.md) dan perbarui [indeks sesuai standar](testing/README.md). Isi langkah, ekspektasi dan prasyarat lebih dahulu. Semua kasus berikut usulan. Gunakan Windows, Node 22.12+, Chrome atau Edge lokal dan Playwright Core atau langkah manual melalui `npm.cmd run dev`. Pastikan Node tersedia karena sebelumnya belum dikenali di PATH.

Ambil tangkapan halaman penuh dari viewport simulasi 1280 × 900, zoom 100%. Gunakan SVG dengan koreksi offset dan toleransi usulan ±2 CSS px untuk lebar serta sela utama. Catat selisih akibat teks demo. Pakai jam simulasi untuk uji waktu. Pantau jaringan sejak awal setiap kasus dan pastikan nol permintaan ke layanan luar.

| Tahap | ID uji | Kondisi awal dan data fiktif | Langkah atau perintah | Ekspektasi terukur | Bukti yang akan dikumpulkan | Status |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | U01 | Tamu lalu Customer standar | Buka URL QRIS, masuk, setujui RPH-1048, buka dari ringkasan lalu daftar. Coba header dan footer | Tamu menuju login. Kedua akses menampilkan ID yang sama. Navigasi mengikuti langkah 2 | URL dan layar | Belum diuji |
| T1 | U02 | ID tak dikenal, disputed, paid dan total kosong | Akses rute langsung tiap kondisi termasuk demo=kosong | Nol QR aktif dan aksi bayar. Tidak ada penggantian dengan ID lain atau perubahan pesanan | Empat keadaan dan status | Belum diuji |
| T2 | U03 | RPH-1048 disetujui, desktop | Ukur kartu, bandingkan nominal QR dengan tagihan dan dialog persetujuan | Kolom 800/384, sela 32, QR 160, dua nominal Rp38.000 sesuai harga final | Screenshot penuh dan ukuran DOM | Belum diuji |
| T2 | U04 | RPH-1100, lalu kosongkan kontak dan catatan fiktif | Periksa rincian, panduan dan data penjemputan | Rp45.000, tiga langkah, lima label pasif, data kosong tanpa undefined atau data pengguna lain | Dua tampilan | Belum diuji |
| T3 | U05 | Jam awal tetap, payment | Majukan 1 detik, refresh setelah 5 menit, kembali pada menit 15 dan perbarui | 14:59 → 10:00 → 00:00. Bayar QR dan unduh nonaktif sampai diperbarui ke 15:00. Status tetap payment | Urutan jam dan status | Belum diuji |
| T3 | U06 | gagal=unduh | Unduh lalu coba lagi dan buka PNG lokal | Gagal tanpa berkas, lalu satu PNG bertanda DEMO, nominal benar, tanpa alamat atau kode transaksi | Pratinjau, jumlah file dan jaringan | Belum diuji |
| T3 | U07 | QRIS aktif | Ganti metode, tekan Escape, pilih VA, simulasikan gagal, kembali ke QRIS lalu coba VA berhasil | Fokus pulih, tenggat sama, gagal tetap payment, sukses satu paid dengan Virtual Account | Dialog, jam dan aktivitas | Belum diuji |
| T4 | U08 | gagal=qris, Customer dan Mitra dua tab | Konfirmasi, cek Mitra, coba lagi lalu refresh | Saat gagal Mulai setrika terkunci. Setelah sukses method QRIS, paid bertahan, Mitra bisa mulai | Dua tab, status dan jaringan | Belum diuji |
| T4 | U09 | Dua tab Customer pada ID sama | Klik ganda, coba lagi di tab kedua. Dari kondisi baru ubah total di tab lain sebelum konfirmasi | Satu aktivitas paid untuk percobaan berulang. Nominal lama ditolak saat berubah | Riwayat tersaring dan pesan | Belum diuji |
| T4 | U10 | Pesanan payment, lalu konteks baru | Kembali tanpa membayar, buka ulang. Ulang dengan penyimpanan diblokir, lalu reset dan ulang U08 | Tanpa pembatalan atau paid saat kembali. Peringatan terlihat jika gagal simpan. Reset memungkinkan demo ulang | Status sebelum dan sesudah reset | Belum diuji |
| T4 | U11 | 1023 × 768, 390 × 844 dan 320 × 667 | Tab, Shift+Tab, Enter, Escape, coba alamat panjang dan penghitung | Satu kolom, fokus terlihat, QR utuh, tanpa gulir horizontal atau pengumuman tiap detik | Screenshot dan urutan fokus | Belum diuji |
| T4 | U12 | Skrip regresi disesuaikan | Jalankan npm.cmd run build, node tests/e2e/customer-dashboard.mjs 3 lalu npm.cmd run test:mitra dengan Vite lokal | Kode keluar 0, review, pembayaran gagal dan sukses serta Mulai setrika tetap dapat diulang | Keluaran tersaring dan bukti lintas peran | Belum diuji |

Perintah tersedia di manifes dan skrip. Dashboard menjalankan Vite sendiri. [Skrip Mitra](../tests/e2e/mitra.mjs) memakai QA_URL lokal. Arahkan DASHBOARD_EVIDENCE dan QA_DIR ke folder bukti baru. Simpan per ID di `docs/testing/konfirmasi-pembayaran-qris/bukti/<tahap>/`. Catat waktu, penguji, revisi aktual, lingkungan, perubahan lokal, hasil dan status. Tampilkan screenshot langsung di laporan dan sertakan keluaran tersaring. Pertahankan kegagalan awal, hambatan serta uji ulang. Perbarui indeks dan tautkan laporan saat pelaksanaan.

## Risiko dan keputusan terbuka

- [Alur pesanan](../tests/e2e/order-flow.mjs) dan skrip dashboard mencari dialog pembayaran lama. Sesuaikan pemilih dan bukti layar sambil mempertahankan pemeriksaan gagal, coba lagi, pendapatan dan akses Mitra. Jaga dialog review dan alur Virtual Account.
- localStorage dibagi lintas peran dan tidak menjamin pembaruan atomik antartab. Pemeriksaan status harus dilakukan saat menyimpan. Gunakan data fiktif. Penjagaan rute tidak membuktikan kepemilikan pesanan.
- Konfirmasi urutan pembayaran setelah penimbangan, tarif proyek, tombol kembali sebagai pengganti pembatalan, tenggat 15 menit yang dapat diperbarui dan PNG ilustrasi. Durasi penuh serta perilaku kedaluwarsa tidak ditentukan oleh satu gambar 14:59.

**Menunggu keputusan pengguna** · Pilih revisi, tunda, izinkan T1 saja atau izinkan T1–T4.
