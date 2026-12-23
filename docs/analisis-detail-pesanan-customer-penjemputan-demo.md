# Pesanan Saya · Detail Pesanan saat Mitra Dalam Perjalanan

**Menunggu persetujuan** · Customer · 23 Desember 2026 · 4 tahap, 12 kasus **Belum diuji**

**Status target adalah penjemputan.** SVG memperlihatkan tahap keempat, Sedang Disetrika. Demo akan memakai tata letaknya dengan tahap kedua aktif, biaya estimasi dan informasi mitra yang sedang menuju pelanggan.

![Acuan desktop detail pesanan dengan pelacakan lima tahap, biaya, alamat dan informasi mitra. Pada SVG tahap Sedang Disetrika aktif.](referensi-detail-pesanan-customer-penjemputan.svg)

[Buka SVG asli ukuran penuh, 1284 × 1297](referensi-detail-pesanan-customer-penjemputan.svg)

## Penyesuaian untuk penjemputan

| Bagian | Yang terlihat di SVG | Usulan demo untuk status pickup |
| --- | --- | --- |
| Judul | Pesanan #RPN-1042, Sedang Disetrika | Gunakan ID pesanan terpilih, misalnya #RPH-1041, dan label Mitra Dalam Perjalanan. Jelaskan bahwa mitra menuju alamat penjemputan |
| Pelacakan | Tiga tahap selesai, tahap keempat aktif, terakhir menunggu | Pesanan Dibuat selesai → **Mitra Dalam Perjalanan aktif** → Pesanan Ditimbang, Sedang Disetrika dan Pesanan Selesai menunggu. Garis berwarna sampai simpul kedua |
| Waktu | Tanggal pesan, estimasi selesai dan jam per tahap | Tampilkan waktu pembuatan dan keberangkatan dari aktivitas jika ada. Jika tidak ada, tampilkan jadwal jemput dengan labelnya. Estimasi selesai menunggu penimbangan |
| Biaya | 5 kg aktual, Rp35.000 jasa, gratis ongkir, Rp1.500 biaya layanan, total Rp36.500 | Contoh 5 kg estimasi × Rp7.000 + Rp10.000 antar-jemput = **Rp45.000**. Pertahankan tarif aplikasi. Sembunyikan berat aktual dan biaya layanan yang belum ada di data |
| Pembayaran | Lunas via QRIS dan Unduh Struk | Tampilkan “Menunggu penimbangan”. Unduh Struk nonaktif dengan penjelasan “Struk tersedia setelah pembayaran”. Pembuatan struk ditunda |

## Sumber dan kondisi kode

- Lampiran SVG pengguna, versi desain tidak dicantumkan. Teks dibaca dari kontur. Tidak ada desain terpisah untuk penjemputan, perangkat seluler, dialog kontak atau kesalahan. Gambar di atas adalah acuan desain. Bukti implementasi akan dikumpulkan setelah izin.
- Ukuran dan `viewBox` 1284 × 1297, latar 1280 × 1296 dengan translasi (2,1). Posisi di bawah sudah dikurangi offset itu. Gunakan lebar CSS 1280 untuk pembanding desktop. Tinggi halaman mengikuti isi. Ada 13 grup, 96 path, 6 mask dan 12 filter. Pola avatar memakai referensi internal ke JPEG tertanam 132 × 72 dengan transformasi matriks. Tidak ada pemuatan gambar eksternal. Nama, foto dan kontak mockup dianggap contoh, jangan salin ke data aplikasi atau bukti uji.
- Latar #FAF8FF, panel putih radius 12, garis #BFC7D2, aksen #16B8A6, badge #E5FFFC, area informasi #F2F3FF. Font asli tidak tercantum. Pakai Plus Jakarta Sans Variable dari `src/design/mitra.css`, ikon Lucide dan avatar profil yang sudah ada.
- Revisi `fcdf8aa`. Saat mulai ada dua berkas lokal belum dilacak Git untuk [rencana beranda](analisis-beranda-customer-demo.md) dan SVG beranda. Tabel beranda masih berupa rencana. Detail ini bisa dimulai dari daftar aktif yang ada tanpa menunggu tabel tersebut.
- [Manifes](../package.json) dan `vite.config.js` menunjukkan satu aplikasi JavaScript Vue 3.5, Vue Router 4 dan Vite 8. Pengujian memakai Playwright Core. Tidak ditemukan workflow di `.github/workflows`. [Panduan Customer](dashboard-customer.md) menjelaskan simulasi lintas tab. [Router](../src/main.js) memakai createWebHistory dan beforeEach berdasarkan peran. Saat ini detail dibuka melalui dialog di CustomerHome.
- [Alur Mitra](../src/partner/workflow.js) membedakan accepted (belum berangkat), pickup (menuju pelanggan) dan returning (mengantar balik). [Data pesanan](../src/orders.js) memuat RPH-1041 dalam pickup dengan estimasi 3 kg, actual dan total kosong. Pada data awal, featured mendahulukan RPH-1048 yang perlu ditinjau. Pilih RPH-1041 dari daftar, jangan mengandalkan kartu utama.

## Matriks kebutuhan

Path komponen relatif terhadap [src/customer](../src/customer). CustomerOrderDetail.vue dan PickupTimeline.vue adalah usulan baru. Pencarian rute, kontak dan struk di folder tersebut serta src/main.js belum menemukan halaman detail khusus atau aksi kontak dan unduh untuk pesanan.

| ID | Elemen atau interaksi | Bukti desain | Lokasi kode dan simbol | Selisih dan keputusan | Tahap |
| --- | --- | --- | --- | --- | --- |
| K1 | Buka pesanan yang tepat | Jejak Beranda › Pesanan Saya › ID | src/main.js routes, CustomerHome.vue openDialog dan featured, CustomerActiveOrder.vue action | Tambah rute Customer /customer/pesanan/:id. Arahkan Lacak dan Lihat detail untuk pickup saja. Pertahankan dialog status lain | T1 |
| K2 | Navigasi dan akun | Header 64, Pesanan Saya aktif, Buat Pesanan 133 × 40, avatar 35 dan empat tujuan footer | AccountLayout.vue links dan home, CustomerHeader.vue slot account, account.css .account-footer | Ikuti pola akun di halaman baru. Ganti jejak profil dengan ID dan beri aria-current pada navigasi aktif. Biarkan formulir profil tetap utuh | T1 |
| K3 | Identitas dan waktu | Panel (32,140) 1216 × 140, badge 28, jam dan kalender | CustomerHome.vue customerStatus, src/OrderActivity.vue stamp, src/orders.js appendOrderEvent | Tambah kepala detail dengan status penjemputan dan waktu WIB. Jangan memakai jam SVG sebagai data tetap | T2 |
| K4 | Progres dan pembaruan | Panel (32,304) 1216 × 274, lima simpul 48, garis 2, indikator Diperbarui status | OrderProgress.vue current, src/orders.js progressLabels, src/useOrders.js refresh | Komponen lama punya empat langkah. Tambah PickupTimeline terpisah, satu aria-current=step, indikator pasif dan pengumuman perubahan | T2 |
| K5 | Layanan, parfum, catatan dan total | Panel kiri (32,602) 699,33 × 585, ikon struk, ongkir, pewangi dan catatan | src/OrderPrice.vue, src/orders.js services, quote, deliveryFee, CustomerHome.vue estimate | Pakai perhitungan yang sama. Tambah rincian estimasi lokal, label minimum 1 kg bila relevan dan keadaan tanpa catatan. Pertahankan akses foto pesanan bila ada | T3 |
| K6 | Alamat dan mitra | Panel kanan (755,33,602) 492,67 × 503, dua kotak informasi dan ikon motor | CustomerHome.vue selectedOrder.address, src/orders.js blankOrder dan demoOrders, useCustomerProfile.js customer | Pakai alamat pesanan. Kontak, pelat dan nama mitra tidak dijamin tersedia. Tambah contoh terisolasi atau label belum tersedia. Profil saat ini tidak boleh mengganti alamat pesanan | T3 |
| K7 | CS, mitra dan struk | Tombol headset, unduh dan pesan. Hubungi Mitra setinggi 52 | CustomerSupport.vue, CustomerHome.vue mode help dan dialog, src/orders.js orderStates | Gunakan pola dialog lokal. Pisahkan dua tujuan, blokir kontak mitra tanpa penugasan dan nonaktifkan struk saat pickup | T4 |
| K8 | Layar sempit dan keyboard | Dua kolom, sela 24, margin 32 di desktop | account.css .account-main, customer.css .customer-overview, AccountLayout.vue title | Usulkan satu kolom dan progres vertikal di bawah 1024 px. Fokus judul saat masuk dan kembalikan fokus setelah dialog ditutup | T4 |

## Alur simulasi lokal

1. Masuk sebagai Customer demo. Pesanan Saya mengarah ke `/customer#pesanan-aktif`. Buka RPH-1041 melalui Lihat detail. Cocokkan ID di URL, judul dan jejak halaman. Untuk data terisolasi teruskan `?demo=kosong` ke detail dan saat kembali. Tanpa ID yang cocok tampilkan “Pesanan tidak ditemukan” dan tautan kembali. Jangan memilih pesanan pertama sebagai pengganti.
2. Untuk contoh visual, ikuti pola seed [skrip dashboard](../tests/e2e/customer-dashboard.mjs) dalam konteks browser khusus. Isi hanya `rapih.in.customer.orders.empty` dengan satu salinan pickup RPH-1100, daily, 5 kg estimasi, Rp45.000, actual dan total null, method kosong, Lavender racik, pelanggan Rani Contoh, Jl. Contoh 1, mitra Dita Demo dan pelat DEMO-01. Gunakan data tambahan khusus contoh untuk penugasan dan catatan “Lipat kemeja”. Catat pembuatan 09.30 dan keberangkatan 10.15 WIB pada hari demo. Buka `/customer?demo=kosong` lalu Lacak.
3. Beranda kembali ke /customer. Pesanan Saya kembali ke daftar. Bantuan dan Buat Pesanan memanfaatkan query aksi=help dan aksi=create yang sudah ditangani CustomerHome. Avatar membuka profil atau keluar. Footer mengulang navigasi dan membuka /customer/syarat-kebijakan?doc=terms. Pertahankan parameter demo saat berpindah halaman.
4. Hubungi CS dan Hubungi Mitra membuka dialog berlabel “Simulasi” dengan tujuan yang dipilih dan contoh pesan tetap. Usulan tombol “Simulasikan berhasil” dan “Simulasikan gagal” menghasilkan konfirmasi lokal atau pesan gagal dengan Coba Lagi. Coba Lagi mengembalikan pilihan. Escape atau Tutup menghapus hasil dan memulihkan fokus. Tidak ada pesan, tautan WhatsApp, panggilan, GPS, unduhan atau pembayaran nyata. Tidak perlu menyimpan isi percakapan.
5. [useOrders](../src/useOrders.js) membaca localStorage dan mendengarkan storage lintas tab. Untuk data standar, saat Mitra mencatat berat, pickup berubah menjadi review. Hentikan tampilan perjalanan, umumkan perubahan dan tawarkan “Kembali ke Pesanan Saya” untuk membuka Tinjau harga dari daftar. Perlakuan yang sama berlaku bila URL lama dibuka setelah status berubah. Hindari pengalihan otomatis yang menghilangkan fokus. Jika ID hilang, hapus rincian lama.
6. Refresh mempertahankan URL dan data yang sudah tersimpan, menutup dialog dan menghapus hasil kontak. Jika penyimpanan gagal, pertahankan data sementara selama sesi sesuai pola aplikasi, tampilkan peringatan dan jangan menjanjikan persistensi. Hindari kehilangan pesanan sementara ketika berpindah rute dengan mempertahankan store Customer selama sesi. Untuk reset, tutup konteks uji, buka konteks bersih, masuk dan ulangi langkah 2. Jangan menghapus data browser pengguna.

## Tahap pelaksanaan setelah izin

| Tahap | ID kebutuhan | Tujuan dan batas | Prasyarat | Berkas atau modul terdampak | Hasil dan kriteria selesai |
| --- | --- | --- | --- | --- | --- |
| T1 | K1, K2 | Buka detail lewat daftar dan ringkasan, jaga peran dan ID | Izin T1, data pickup | src/main.js, CustomerHome, CustomerOrderDetail, akses useOrders | Dua pintu masuk memilih ID yang sama, navigasi dan kasus tidak ditemukan berfungsi |
| T2 | K3, K4 | Tampilkan status dan tangani perubahan lintas tab | T1 dan data waktu contoh | CustomerOrderDetail, PickupTimeline, src/useOrders.js sebagai sumber | Tahap kedua aktif, waktu berasal dari data, tampilan lama hilang saat status berubah |
| T3 | K5, K6 | Sajikan estimasi dan informasi penjemputan | T2 dan keputusan tarif | CustomerOrderDetail, src/orders.js sebagai sumber, data uji | Angka konsisten dengan beranda, data kosong terbaca, tanpa klaim lunas |
| T4 | K7, K8 | Simulasikan kontak, rapikan responsivitas dan periksa regresi | T3 dan persetujuan simulasi | CustomerOrderDetail, gaya lokal, tests/e2e | Dua hasil per tujuan, struk nonaktif, navigasi keyboard dan reset dapat diulang |

## Rencana uji

Sebelum pelaksanaan tiap tahap, buat laporan unik di `docs/testing/detail-pesanan-customer/` menggunakan [templat](testing/template.md) dan [standar beserta indeks](testing/README.md). Tulis skenario, langkah dan ekspektasi dahulu. Semua kasus di bawah adalah usulan. Gunakan data fiktif, Windows, Node 22.12+, Chrome lokal dan Playwright Core atau langkah manual. [Skrip proyek](../package.json) menyediakan `npm.cmd run dev`, `npm.cmd run build` dan `npm.cmd run test:mitra`. Pastikan Node tersedia karena PATH sesi analisis sebelumnya belum mengenalinya.

Ukur halaman penuh pada viewport simulasi 1280 × 900, zoom 100%, dengan SVG di atas sebagai pembanding. Toleransi usulan ±2 CSS px untuk posisi dan lebar panel pada contoh pendek. Tinggi boleh bertambah untuk teks panjang. Catat selisih status dan angka sesuai tabel penyesuaian. Pantau jaringan setiap kasus, hanya server lokal yang boleh diakses.

| Tahap | ID uji | Kondisi awal dan data fiktif | Langkah atau perintah | Ekspektasi terukur | Bukti yang akan dikumpulkan | Status |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | U01 | Tamu lalu Customer standar | Buka URL RPH-1041, masuk, pilih Pesanan Saya dan Lihat detail | Tamu menuju login. Setelah pemilihan, ID sama di URL, jejak dan judul. Header 64 px | Screenshot dan URL | Belum diuji |
| T1 | U02 | Contoh RPH-1100 terisolasi | Lacak, refresh, kembali lewat jejak, buka ID tak dikenal | Parameter demo tetap, satu ID setelah refresh, nol alamat saat ID salah, tautan kembali berfungsi | Sebelum dan sesudah | Belum diuji |
| T1 | U03 | Customer di detail | Coba Bantuan, Buat Pesanan, profil, syarat dan keluar dari detail secara bergiliran | Masing-masing menuju dialog atau rute yang benar satu kali. Setelah keluar URL detail meminta login | Urutan layar dan URL | Belum diuji |
| T2 | U04 | RPH-1100 lalu RPH-1041 tanpa aktivitas | Bandingkan dua panel atas dan baca lima langkah | Satu selesai, satu aktif, tiga menunggu. Waktu 09.30 dan 10.15 hanya pada contoh pertama. Tanpa berat aktual | Screenshot dan ukuran DOM | Belum diuji |
| T2 | U05 | Customer dan Mitra di dua tab pada data standar | Buka RPH-1041, catat 4 kg di Mitra, kembali ke daftar Customer dan pilih Tinjau harga | Tanpa refresh status lama hilang, ID tetap, dialog review menampilkan Rp38.000. URL lama tidak menampilkan pickup | Dua tab dan jejak status | Belum diuji |
| T2 | U06 | RPH-1100 di dua tab uji | Hapus ID hanya dari contoh terisolasi di tab kedua | Rincian, alamat dan tombol kontak hilang di tab pertama tanpa refresh | Perubahan tampilan | Belum diuji |
| T3 | U07 | Contoh 5 kg lalu 0,5 kg | Periksa biaya, parfum, catatan, dua panel bawah dan pembayaran | Rp45.000 lalu Rp17.000 dengan minimum 1 kg. Sela 24 px, tanpa QRIS atau label lunas | Screenshot dan rincian angka | Belum diuji |
| T3 | U08 | RPH-1041 tanpa kontak tambahan | Buka detail, bandingkan alamat dengan pesanan, periksa mitra dan catatan | Estimasi Rp31.000, alamat sesuai order, tanpa data rekaan atau nilai undefined | Panel data terbatas | Belum diuji |
| T4 | U09 | RPH-1100 dengan mitra | Untuk CS dan mitra, pilih gagal, Coba Lagi lalu berhasil. Tutup dengan Escape. Periksa struk | Empat hasil sesuai tujuan, fokus kembali, nol pesan eksternal dan unduhan. Struk nonaktif | Dialog, fokus dan log jaringan tersaring | Belum diuji |
| T4 | U10 | RPH-1041 tanpa kontak, alamat panjang | Coba Tab, Shift+Tab, Enter dan Escape pada 1023 × 768, 390 × 844 dan 320 × 667 | Mitra nonaktif dengan alasan, CS dapat dibuka, lima langkah vertikal, fokus terlihat, lebar dokumen ≤ viewport | Screenshot tiap ukuran | Belum diuji |
| T4 | U11 | Contoh setelah kontak | Refresh, reset sesuai langkah 6, ulang U02 dan U09. Ulang dengan penyimpanan diblokir pada data standar | Tidak ada dialog lama, hasil dapat diulang, perubahan sementara tidak hilang saat navigasi dalam sesi dan ada peringatan jika gagal simpan | Jejak reset dan peringatan | Belum diuji |
| T4 | U12 | Konteks bersih dan folder bukti baru | Jalankan build, lalu node tests/e2e/customer-dashboard.mjs 3. Dengan Vite lokal jalankan npm.cmd run test:mitra. Periksa review, returning, profil dan alamat | Kode keluar 0. Tinjau harga dan antar balik memakai alur lama. Profil dan alamat tetap dapat dibuka | Keluaran tersaring dan screenshot regresi | Belum diuji |

Untuk U12 arahkan DASHBOARD_EVIDENCE dan QA_DIR ke direktori bukti baru. Skrip [Mitra](../tests/e2e/mitra.mjs) memanggil [alur pesanan](../tests/e2e/order-flow.mjs) dan memerlukan server lokal sesuai QA_URL. Catat tanggal, penguji, revisi, perubahan lokal, perangkat, versi browser, hasil aktual dan status tiap ID. Simpan bukti di `docs/testing/detail-pesanan-customer/bukti/<tahap>/`, tampilkan screenshot langsung di laporan dan sertakan perintah beserta keluaran tersaring. Pertahankan kegagalan awal, hambatan dan uji ulang. Perbarui indeks dan tautkan laporan setelah pelaksanaan.

## Risiko dan keputusan terbuka

- Data lokal dipakai bersama Customer, Mitra dan Admin. Penjagaan rute per peran belum membuktikan kepemilikan pesanan. Gunakan data fiktif saja. Hindari perubahan global pada progressLabels, tarif, header dan dialog yang juga dipakai layar lain.
- Usulan memakai halaman khusus pickup dan kembali ke daftar saat status berubah. Desain detail untuk status lain, pelacakan lokasi langsung, kontak nyata, pembayaran dan penerbitan struk berada di luar lingkup.
- Perlu keputusan tentang biaya estimasi menurut tarif aplikasi, struk nonaktif, simulasi kontak serta susunan vertikal pada layar kecil. Pastikan kontras teks dan tombol tetap terbaca ketika memakai warna acuan.

**Menunggu keputusan pengguna** · Pilih revisi, tunda, izinkan T1 saja atau izinkan T1–T4.
