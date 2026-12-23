# Customer · Struk Pembayaran

**Menunggu persetujuan** · 23 Desember 2026 · 4 tahap · 12 kasus **Belum diuji**

![Struk pembayaran desktop dengan nomor invoice, status lunas, informasi pelanggan dan transaksi, rincian layanan, total dibayar serta tombol cetak dan kembali](referensi-struk-pembayaran-customer.svg)

[Buka SVG asli ukuran penuh, 1284 × 1383](referensi-struk-pembayaran-customer.svg)

## Alur dan keputusan desain

**Pembayaran Berhasil atau detail pesanan → Lihat Struk Pembayaran → Unduh PDF / Cetak Struk → Kembali ke Pesanan.** Halaman struk hanya membaca pembayaran yang sudah tercatat. Membuka, memuat ulang atau mencetaknya tidak boleh membuat transaksi atau aktivitas baru.

| Topik | Acuan dan kondisi saat ini | Usulan demo |
| --- | --- | --- |
| Format | [Rencana Pembayaran Berhasil](analisis-pembayaran-berhasil-customer-demo.md) mengusulkan unduh PNG. SVG baru menampilkan halaman tersendiri dengan satu tombol PDF / cetak | Ubah usulan tombol asal menjadi Lihat Struk Pembayaran. Di halaman struk, buka dialog cetak browser. Pilih Simpan sebagai PDF bila tersedia. Unduhan PDF langsung belum termasuk |
| Identitas | SVG memuat #RPN-1043 dan INV/RPN/2025/1043 dengan waktu bayar 19 Desember 2026 | Gunakan ID proyek dan nomor demo stabil, misalnya DEMO/RPH/2026/1048. Tahun mengikuti waktu pembayaran WIB untuk contoh baru. Jangan mengubah nomor yang sudah tersimpan |
| Status | LUNAS, “Bukti Transaksi Sah” dan QRIS | Tampilkan “LUNAS · DEMO” serta “Simulasi · Bukan bukti pembayaran resmi” pada layar dan cetakan. Metode mengikuti pembayaran, termasuk Transfer Bank untuk Virtual Account |
| Biaya | Estimasi 5 kg × Rp6.000, pewangi gratis, ongkir Rp4.000, layanan Rp2.000, total Rp36.000. Catatan menyebut pajak dan penimbangan mendatang | [Alur aplikasi](dashboard-customer.md) menerima pembayaran setelah berat disetujui. Contoh RPH-1048 memakai 4 kg × Rp7.000 + Rp10.000 antar-jemput = **Rp38.000**. Tampilkan biaya layanan Rp0 dan keterangan berat final. Hindari klaim pajak yang tidak tercatat |

## Sumber dan kondisi kode

- Satu SVG lampiran pengguna, tanpa nomor versi, pratinjau cetak atau desain seluler. Teks berupa kontur. Acuan desktop hanya memperlihatkan QRIS. Format kertas, privasi cetak, perilaku tombol dan keadaan gagal di bawah adalah usulan.
- Ukuran 1284 × 1383 dengan `viewBox="0 0 1284 1383"`. Latar 1280 × 1382 ditranslasi (2,1). Koordinat berikut sudah dikurangi offset itu untuk pembanding CSS pada lebar 1280 dan zoom 100%. Ada 5 grup, 88 path, 20 rect, 9 mask, 4 filter dan satu clipPath pada tabel. Dua pola internal memuat JPEG 72 × 129 untuk avatar dan PNG 900 × 900 untuk ikon merek 24 × 24, masing-masing dengan transformasi matriks dan skala. Tidak ada gambar eksternal.
- Warna latar #FAF8FF, kertas putih radius 12, panel #F2F3FF, badge #6CF8BB dan garis atas 8 px dengan tiga titik gradien berwarna sama #16B8A6. Font asli tidak tercantum. Usulkan Plus Jakarta Sans Variable dari src/design/mitra.css dan ikon Lucide untuk pelanggan, struk, centang, metode, informasi dan printer.
- Revisi `fcdf8aa`. Sebelum analisis ada 18 berkas lokal belum dilacak Git berupa sembilan pasangan analisis dan SVG Customer. Rencana [QRIS](analisis-konfirmasi-pembayaran-qris-customer-demo.md), [Transfer Bank](analisis-konfirmasi-pembayaran-transfer-bank-customer-demo.md), [Pembayaran Gagal](analisis-pembayaran-gagal-customer-demo.md) dan [detail penjemputan](analisis-detail-pesanan-customer-penjemputan-demo.md) belum diterapkan. Titik masuk yang tersedia sekarang adalah dialog detail CustomerHome.
- [Manifes](../package.json) dan vite.config.js menunjukkan satu aplikasi JavaScript Vue 3.5, Vue Router 4, Vite 8 dan Playwright Core. Tidak ditemukan workflow di .github/workflows. [Router](../src/main.js) menggunakan createWebHistory dan beforeEach per peran. pdfjs-dist dipakai [pratinjau dokumen Mitra](../src/partner/register/PdfPreview.vue) untuk membaca PDF. Pencarian di src belum menemukan window.print, aturan cetak, nomor invoice atau halaman struk Customer.

## Matriks kebutuhan

Komponen tanpa prefiks berada di [src/customer](../src/customer). CustomerReceipt.vue dan paymentReceipt.js adalah usulan. Gunakan satu sumber rincian bersama halaman sukses bila kedua rencana diterapkan.

| ID | Elemen atau interaksi | Bukti desain | Kode dan simbol | Selisih dan keputusan | Tahap |
| --- | --- | --- | --- | --- | --- |
| K1 | Akses dan ID | Jejak Beranda › Pesanan Saya › ID › Struk Pembayaran | src/main.js routes, CustomerHome.vue selectedOrder dan openDialog | Tambah /customer/pesanan/:id/struk. Hubungkan dari detail aktif dan selesai bila pembayaran tercatat. Pertahankan demo=kosong | T1 |
| K2 | Nomor, waktu dan status | Nomor invoice, badge 103 × 32, tanggal dan metode | CustomerHome.vue payOrder dan changeStatus, src/useOrders.js transition, src/orders.js appendOrderEvent | Simpan nomor dan rincian tepat saat payment → paid berhasil. Gunakan waktu aktivitas yang sama. Jangan membuat nomor saat membuka struk | T1 |
| K3 | Kerangka dan merek | Header 64, avatar 35, kartu (224,146) 832 × 1045, garis atas dan footer | CustomerHeader.vue slot account, AccountLayout.vue links, src/BrandMark.vue | Pakai pola navigasi akun dengan jejak khusus dan merek di kepala struk. Pertahankan penanda demo saat dicetak | T2 |
| K4 | Pelanggan dan transaksi | Panel (257,376) 367 × 182 dan (656,376) 367 × 124, sela 32 | src/orders.js blankOrder dan demoOrders, src/OrderActivity.vue stamp, useCustomerProfile.js customer | Baca data saat transaksi. Tampilkan nama, WhatsApp tersamarkan dan alamat fiktif bila tersedia. Jangan mengganti data lama dengan profil terbaru | T2 |
| K5 | Rincian dan total | Tabel (257,655) 766 × 331 berkolom Deskripsi Layanan dan Subtotal, empat baris, total besar dan pita informasi 62 | src/OrderPrice.vue, src/orders.js money, quote dan serviceName | Gunakan tabel semantik. Sajikan jasa, pewangi, antar-jemput dan layanan. Cocokkan jumlah dengan nominal tersimpan tanpa menghitung ulang dari tarif terbaru | T2 |
| K6 | Unduh PDF / Cetak Struk | Tombol utama sekitar 278 × 52 dengan ikon printer di y 1223 | CustomerReceipt.vue dan gaya cetak usulan | Gunakan window.print atas klik. Cetak hanya kartu. Hilangkan navigasi, tombol, kontak dan alamat dari keluaran demo | T3 |
| K7 | Kembali ke Pesanan | Tombol kedua sekitar 241 × 52 bersela 16, jejak ID dan empat tujuan footer | CustomerHome.vue onMounted, AccountLayout.vue home, src/main.js scrollBehavior | Buka detail ID yang sama melalui aksi khusus sekali pakai. Jangan mengandalkan riwayat browser atau featured | T3 |
| K8 | Seluler, keyboard dan regresi | Hanya desktop dua kolom | customer.css, account.css dan dialog CustomerHome.vue | Usulkan satu kolom di bawah 768 px. Bungkus teks panjang, jaga angka rata kanan dan fokus terlihat. Batasi gaya cetak pada halaman ini | T4 |

## Data dan simulasi lokal

1. Masuk sebagai Customer demo. Untuk RPH-1048 buka Tinjau harga, setujui final Rp38.000 lalu Bayar sekarang. Pilih QRIS dan Simulasikan pembayaran. Ulangi dengan Virtual Account di konteks bersih. Simulasi gagal mempertahankan status payment tanpa nomor atau tombol struk aktif.
2. Saat sukses, simpan ringkasan transaksi sekali bersama pembaruan pesanan di [useOrders](../src/useOrders.js). Isinya mencakup ID, nomor demo, waktu ISO, metode, layanan, berat aktual, tarif, biaya, total dan informasi penerima fiktif yang memang tersedia. Jangan menambah aktivitas kedua. Bila rencana halaman sukses sudah diterapkan, gunakan catatan yang sama. Simpan kode metode untuk tampilan, tanpa nomor VA atau data QR.
3. Izinkan pembacaan pada paid, ironing, ready, returning dan delivered dengan catatan yang cocok. Metode saja tidak cukup karena [data contoh](../src/orders.js) dapat menyimpan QRIS sebelum lunas. Jika ID tidak dikenal, data lama tidak lengkap atau subtotal tidak cocok, tampilkan pesan dan jalur kembali tanpa cetak. Jangan menebak waktu bayar atau mengambil nilai dari URL.
4. Untuk pembanding gunakan pola seed [skrip dashboard](../tests/e2e/customer-dashboard.mjs) dalam konteks browser khusus. Isi hanya `rapih.in.customer.orders.empty` dengan RPH-1100, payment, daily, actual 5, total 45000, method kosong, Rani Contoh, Jl. Contoh 1 dan Lavender racik. Masuk melalui /customer?demo=kosong. Bekukan jam uji pada 19 Desember 2026 pukul 08.15 WIB, lalu simulasikan pembayaran. Pastikan nominal Rp45.000 tetap sama di detail dan struk.
5. Tombol cetak membuka pratinjau browser untuk A4 potret dengan margin usulan 12 mm. Gunakan lebar cetak yang mengikuti kertas. Jaga nomor, label simulasi, rincian, metode dan total tetap terbaca saat latar warna dimatikan. Hindari pemotongan baris. Izinkan halaman tambahan untuk data panjang. Batalkan dialog tanpa mengubah pesanan. Jangan melaporkan PDF tersimpan hanya karena dialog ditutup. Jika pemanggilan cetak gagal, tampilkan pesan dan Coba lagi. Usulkan `?gagal=cetak` mengikuti useDemoFailure di useCustomerProfile.js untuk simulasi gagal sekali.
6. Kembali ke Pesanan atau jejak ID membuka detail lewat /customer dengan aksi detail dan ID, lalu hapus parameter aksi setelah ditangani. Jika ID hilang, kembali ke daftar dengan pemberitahuan. Beranda menuju /customer, Pesanan Saya menuju #pesanan-aktif, Bantuan menggunakan aksi=help, avatar membuka profil atau keluar. Footer mengulang navigasi dan membuka /customer/syarat-kebijakan?doc=terms. Pertahankan mode demo.
7. Refresh normal membaca catatan dari localStorage. Perubahan status lewat tab Mitra tidak mengganti rincian pembayaran. Jika penyimpanan gagal, gunakan memori tab bersama selama navigasi dan pertahankan peringatan bahwa hasil sementara dapat hilang setelah refresh. Untuk reset buka konteks browser baru lalu ulangi langkah 1 atau 4. Jangan menghapus penyimpanan pengguna.

Seluruh alur memakai data fiktif. Tidak ada penagihan, verifikasi bank, pengiriman dokumen, printer jaringan atau penerbitan invoice resmi. Uji keluaran menggunakan tujuan PDF lokal saja.

## Tahapan setelah izin

| Tahap | ID kebutuhan | Tujuan dan batas | Prasyarat | Berkas atau modul terdampak | Hasil dan kriteria selesai |
| --- | --- | --- | --- | --- | --- |
| T1 | K1, K2 | Catat pembayaran dan buka struk berdasarkan ID | Izin dan keputusan sumber data | src/main.js, CustomerHome, src/useOrders.js, paymentReceipt.js | Satu catatan per pembayaran, akses tidak valid tidak menghasilkan struk |
| T2 | K3, K4, K5 | Tampilan desktop dan konsistensi angka | T1 dan data contoh | CustomerReceipt, gaya lokal, pola header akun | Dua panel dan empat baris terbaca, nominal sesuai catatan |
| T3 | K6, K7 | Cetak, simpan PDF dan kembali | T2 dan persetujuan format | CustomerReceipt, gaya cetak, CustomerHome | PDF lokal berlabel demo dan navigasi kembali ke ID yang benar |
| T4 | K8 | Responsivitas, reset dan regresi | T3 | Gaya halaman dan tests/e2e | Keyboard, data panjang serta alur Customer dan Mitra tetap berfungsi |

## Rencana uji

Sebelum menguji tiap tahap, buat laporan unik di `docs/testing/struk-pembayaran-customer/` dari [templat](testing/template.md) dan perbarui [indeks sesuai standar](testing/README.md). Tulis langkah dan ekspektasi dahulu. Semua kasus berikut usulan. Gunakan Windows, Node 22.12+, Chrome atau Edge lokal dan Playwright Core atau langkah manual melalui `npm.cmd run dev`. Pastikan Node tersedia karena sebelumnya belum dikenali di PATH.

Ambil screenshot halaman penuh pada viewport simulasi 1280 × 900, zoom 100%. Bandingkan dengan SVG setelah koreksi offset. Toleransi usulan ±2 CSS px untuk lebar dan sela utama. Catat perbedaan teks dan tarif. Pantau jaringan setiap kasus. Target nol permintaan eksternal.

| Tahap | ID uji | Kondisi awal dan data fiktif | Langkah atau perintah | Ekspektasi terukur | Bukti yang akan dikumpulkan | Status |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | U01 | RPH-1048, dua konteks bersih | Jalankan pembayaran QRIS lalu VA secara terpisah, buka struk dua kali dan refresh | Satu aktivitas paid per konteks, metode tepat, ID, nomor, waktu dan Rp38.000 tetap | Detail, struk dan aktivitas | Belum diuji |
| T1 | U02 | Tamu, ID salah, pembayaran gagal dan RPH-1044 lama tanpa catatan | Akses rute langsung dan kirim nominal palsu lewat query | Tamu menuju login, tiga kondisi lain tanpa cetak atau catatan baru. Nilai URL diabaikan | URL dan pesan | Belum diuji |
| T1 | U03 | Catatan dengan subtotal berbeda dari total | Buka detail dan coba URL struk | Peringatan ketidakcocokan, nol cetakan dan nominal asli tetap | Pesan dan data tersaring | Belum diuji |
| T2 | U04 | RPH-1100, desktop, jam tetap | Ukur kartu dan bandingkan waktu serta nominal | Lebar 832, pita 8, dua panel lebar 367, empat baris, 08.15 WIB dan Rp45.000 | Screenshot penuh dan ukuran DOM | Belum diuji |
| T2 | U05 | Telepon kosong dan alamat panjang | Buka struk, ubah profil, buka kembali | Telepon kosong diberi keterangan, alamat asal tetap, teks utuh tanpa undefined | Dua tampilan | Belum diuji |
| T3 | U06 | Contoh pendek, A4 potret, latar cetak mati | Klik Unduh PDF / Cetak Struk, simpan sebagai PDF lokal dan buka berkas | Satu halaman, nomor dan total sama, label demo jelas, tanpa navigasi, tombol, kontak atau alamat | PDF fiktif dan pratinjau | Belum diuji |
| T3 | U07 | gagal=cetak | Klik cetak, ulangi, batalkan dialog lalu buka lagi | Pesan pertama terlihat, dialog dapat dibuka ulang, tidak ada klaim tersimpan atau aktivitas paid tambahan | Pesan dan hitungan aktivitas | Belum diuji |
| T3 | U08 | Dua pesanan dengan prioritas berbeda | Gunakan tombol kembali, jejak ID, footer dan bantuan. Muat ulang setelah kembali | Detail sesuai ID, aksi tidak berulang, parameter demo terjaga dan bantuan terbuka sekali | Urutan layar dan URL | Belum diuji |
| T4 | U09 | Tab Customer dan Mitra | Buka struk, lanjutkan pesanan sampai delivered di Mitra, buka dari riwayat | Nomor, waktu, metode dan nominal tetap sama. Akses rating tidak terganggu | Sebelum dan sesudah | Belum diuji |
| T4 | U10 | 768 × 1024, 390 × 844 dan 320 × 667 | Gunakan Tab, Shift+Tab, Enter, teks panjang dan pratinjau cetak | Fokus terlihat, aksi terjangkau, tanpa gulir horizontal atau nominal terpotong | Screenshot dan pratinjau | Belum diuji |
| T4 | U11 | Penyimpanan diblokir lalu konteks baru | Bayar, navigasi ke struk, refresh, reset dan ulang U01 | Peringatan terlihat, tanpa pembuatan ulang data hilang. Demo bersih dapat diulang | Peringatan dan urutan status | Belum diuji |
| T4 | U12 | Direktori bukti baru | Jalankan npm.cmd run build, node tests/e2e/customer-dashboard.mjs 3 dan npm.cmd run test:mitra dengan Vite lokal | Kode keluar 0, kegagalan pembayaran, pemulihan dan pendapatan Mitra tetap sesuai alur lama | Keluaran tersaring dan bukti lintas peran | Belum diuji |

Perintah tersedia di manifes dan skrip. Dashboard menjalankan Vite sendiri. [Skrip Mitra](../tests/e2e/mitra.mjs) memakai QA_URL lokal. Gunakan DASHBOARD_EVIDENCE dan QA_DIR baru. Simpan bukti per ID di `docs/testing/struk-pembayaran-customer/bukti/<tahap>/`. Catat tanggal, penguji, revisi, perubahan lokal, lingkungan, hasil dan status. Tampilkan screenshot langsung di laporan dan tautkan PDF fiktif. Sertakan keluaran tersaring, pertahankan kegagalan awal, hambatan dan uji ulang. Perbarui indeks dan tautkan laporan setelah pelaksanaan.

## Risiko dan keputusan terbuka

- [Pengujian lintas peran](../tests/e2e/order-flow.mjs) menghitung aktivitas dan membuka detail dari riwayat. Hindari pencatatan ulang ketika mencetak. Data lokal lintas tab tetap menggunakan contoh fiktif.
- Format cetak dipengaruhi browser, margin dan tujuan yang tersedia. Tampilan desktop tidak menentukan ukuran kertas. Uji pratinjau serta berkas PDF yang benar-benar disimpan.
- Konfirmasi perubahan dari PNG langsung menjadi halaman struk dan dialog cetak, format nomor demo, penyamaran kontak, penghilangan alamat pada cetakan dan penggunaan harga final setelah penimbangan.

**Menunggu keputusan pengguna** · Pilih revisi, tunda, izinkan T1 saja atau izinkan T1–T4.
