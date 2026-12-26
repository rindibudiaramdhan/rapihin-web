# Pesanan Saya · Detail Pesanan Sedang Menimbang

**Menunggu persetujuan** · Customer · 26 Desember 2026 · Semua kasus **Belum diuji**

![Acuan desktop Mitra untuk memasukkan berat, mengganti foto timbangan dan memeriksa biaya](referensi-detail-pesanan-customer-menimbang.svg)

[Buka SVG ukuran penuh](referensi-detail-pesanan-customer-menimbang.svg)

## Peran dan acuan

Permintaan menyebut Pesanan Saya. Usulan ini mengikuti sudut pandang Customer yang menunggu hasil timbang. SVG kiriman pengguna (satu layar tanpa nomor versi) memperlihatkan **Manajemen Pesanan milik Mitra**. Customer cukup melihat progres, perkiraan biaya dan langkah berikutnya. Bila yang dimaksud adalah formulir Mitra, revisi rencana sebelum implementasi.

SVG berukuran 1284 × 1280 dengan viewBox 0 0 1284 1280. Pratinjau lokal memperlihatkan bidang 1280 × 1279 bergeser (2,1), navigasi putih setinggi 64, latar #FAF8FF, kartu judul di y 141 dan dua panel di y 310. Lebar panel sekitar 699 dan 493 dengan sela 24, radius 12 dan ruang dalam sekitar 32 satuan SVG. Aksen #16B8A6, garis #BFC7D2 dan isian #F2F3FF. Enam grup, bayangan, empat mask, klip dan dua JPEG tertanam melalui pola lokal untuk avatar dan timbangan. Ikon info, minus, plus, kamera dan panah serta teks berbentuk kurva. Font asli tidak terkonfirmasi. Gunakan Plus Jakarta Sans dan Lucide proyek. Ukuran CSS di bawah adalah target adaptasi.

Jejak navigasi menunjukkan RPN-1042, judul RPN-1043. Ringkasan menampilkan Rp36.000 meski 5,5 × Rp6.000 menghasilkan Rp33.000 tanpa rincian tambahan. Ambil satu ID dan tarif dari pesanan. Jangan salin kontak, foto atau nominal contoh ke aplikasi.

## Pemetaan pada revisi 484ae00

Working tree awal bersih. Prototipe JavaScript, Vue 3, Vue Router dan Vite. Di src/partner/PartnerHome.vue baris 115–140, hasil timbang memicu review dengan actual dan total. Di src/orders.js, orderStates tidak memiliki status khusus saat menimbang. review sudah berarti hasil tersedia. src/useOrders.js menyimpan data lintas peran di localStorage. Usulan memakai penanda URL khusus demo agar data bersama tetap utuh.

| ID | Elemen dan bukti SVG | Kode aktif | Selisih dan tindakan | Tahap |
| --- | --- | --- | --- | --- |
| K1 | Navigasi, jejak dan ID | src/main.js:26, src/customer/CustomerHome.vue:97, src/customer/useOrderPage.js fungsi useOrderPage | Lacak membuka pickup. Tambah akses demo khusus dengan ID tervalidasi dan pertahankan tautan daftar | T1 |
| K2 | Judul dan lencana Timbang Berat Pakaian | src/customer/CustomerTracking.vue bagian steps dan kondisi pickup, OrderLayout.vue di folder sama | Gunakan kerangka Customer. Ganti narasi perjalanan dalam varian demo, tandai tahap ketiga Sedang Menimbang tanpa jam rekaan | T2 |
| K3 | Estimasi, input kg, kondisi, foto, catatan | src/orders.js fungsi demoOrders dan amountOf, src/partner/PartnerHome.vue variabel actualWeight | Tampilkan estimasi dan keterangan menunggu. Tunda bukti dan catatan sampai tersedia. Kontrol edit tetap milik Mitra | T2 |
| K4 | Ringkasan biaya dan dua panel | src/orders.js fungsi quote dan money, src/customer/orders.css:54,73 | Grid sama lebar. Tambah proporsi khusus layar ini dan rincian estimasi tanpa nilai aktual | T2 |
| K5 | Mulai Proses Setrika dan kembali ke peta | src/customer/useOrderPage.js objek list, src/customer/CustomerHome.vue:249–251 | Ganti dengan kembali ke Pesanan Saya. Tinjau harga tetap di dialog review yang sudah ada. Tangani tautan kedaluwarsa | T3 |

## Alur simulasi yang diusulkan

1. Dalam sesi Customer baru dengan data contoh, buka /customer?demo=menimbang lalu pilih Lacak pada RPH-1041. Teruskan parameter ke /customer/pesanan/RPH-1041?demo=menimbang. URL detail juga bisa dibuka langsung. Batasi varian pada contoh ini selama berstatus pickup dan bersatuan kg.
2. Tampilkan dua tahap selesai, tahap ketiga aktif dan dua berikutnya menunggu. Pesan utama “Mitra sedang menimbang pakaian Anda. Setelah selesai, Anda bisa meninjau berat dan harga akhir.” Tampilkan 3 kg × Rp7.000 + Rp10.000 antar-jemput = Rp31.000 estimasi. Berat aktual dan harga akhir menunggu. Tidak ada hitung mundur, transaksi, kontak eksternal, unggahan atau perubahan status.
3. Muat ulang mempertahankan tampilan melalui URL selama syarat masih cocok. Kembali menuju /customer?demo=menimbang#pesanan-aktif. Hapus parameter dengan membuka /customer untuk mengakhiri simulasi. Ulangi dari langkah pertama. Jika data contoh sudah berubah gunakan konteks browser baru tanpa menghapus data pengguna. RPH-1048 adalah contoh review terpisah untuk regresi, bukan kelanjutan otomatis.
4. Jika pesanan hilang, arahkan lewat pesan dan tautan kembali tanpa detail pelanggan. Untuk status berubah atau unit lain gunakan tampilan normal yang sesuai dan jangan tampilkan progres simulasi. Sinkronisasi kedatangan, bukti timbang dan hasil aktual dari layanan nyata di luar lingkup.

## Tahap dan rencana uji

| Tahap | ID kebutuhan | Tujuan dan batas | Prasyarat | Berkas atau modul terdampak | Hasil dan kriteria selesai |
| --- | --- | --- | --- | --- | --- |
| T1 | K1 | Isolasi skenario lokal | Izin dan data awal | CustomerHome.vue, CustomerTracking.vue, useOrderPage.js | Hanya kombinasi yang ditentukan memilih varian. Store tidak berubah |
| T2 | K2, K3, K4 | Detail baca saja responsif | T1 | CustomerTracking.vue, orders.css | Progres, rincian dan total konsisten tanpa kontrol Mitra |
| T3 | K5, K1 | Kembali, pemulihan dan regresi | T2 | CustomerTracking.vue, CustomerHome.vue, tests/e2e/customer-dashboard.mjs | Demo dapat diulang. Jalur biasa tetap tersedia |

Setelah izin, ikuti [standar dan indeks](testing/README.md). Isi [templat](testing/template.md) sebelum pengujian. Catat revisi, lingkungan, aktual, status, hambatan, semua kegagalan dan uji ulang per ID. Sematkan screenshot tersanitasi di Markdown, sertakan keluaran perintah, perbarui indeks dan tautkan laporan. package.json menyediakan npm run dev dan playwright-core. Kasus berikut manual kecuali skrip regresi yang disebut. Otomasi baru masih usulan.

| Tahap | ID uji | Kondisi awal dan data fiktif | Langkah atau perintah | Ekspektasi terukur | Bukti yang akan dikumpulkan | Status |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | U1 | Sesi baru, RPH-1041 pickup | Ikuti langkah 1, periksa URL dan penyimpanan sebelum dan sesudah | ID dan parameter tepat, actual dan total tetap null | URL dan cuplikan data | Belum diuji |
| T1 | U2 | ID tidak ada atau demo=kosong | Buka detail langsung | Tanpa data orang lain, ada akses kembali | Screenshot | Belum diuji |
| T2 | U3 | Detail 1280 × 1280 | Bandingkan panel dengan SVG dan hitung ulang rincian | Rasio sekitar 699/493, sela 24 px, radius 12 px, tahap 3 dari 5 aktif, Rp31.000 estimasi, tanpa input dan tombol bayar | Screenshot penuh dan ukuran CSS | Belum diuji |
| T2 | U4 | Detail 1024, 1023 dan 390 px lebar, tinggi 844 px | Ubah viewport, telusuri Tab dan Shift+Tab | Dua kolom pada 1024, satu di bawahnya, fokus terlihat, tanpa gulir horizontal | Screenshot tiap ukuran dan fokus | Belum diuji |
| T3 | U5 | RPH-1041 demo | Muat ulang, Enter pada kembali, keluar dan ulangi demo sambil merekam jaringan | Kembali ke daftar aktif, tanpa parameter tampil perjalanan, ulang menghasilkan estimasi sama, nol permintaan layanan eksternal | Urutan layar dan log jaringan | Belum diuji |
| T3 | U6 | RPH-1048 review, contoh pcs dan status berubah | Buka URL berparameter, kembali ke daftar dan buka Tinjau Harga pada RPH-1048 | Tidak ada simulasi menimbang pada ketiganya. Dialog review menampilkan 4 kg dan Rp38.000 | Screenshot kondisi dan dialog | Belum diuji |
| T3 | U7 | Lingkungan lokal sesuai skrip dashboard | Arahkan DASHBOARD_EVIDENCE ke folder bukti baru, jalankan node tests/e2e/customer-dashboard.mjs 3 dan cek Lacak biasa | Tidak ada regresi dashboard, pickup biasa tetap tahap kedua | Keluaran dan screenshot | Belum diuji |

## Risiko dan keputusan terbuka

Status daftar dapat tetap berbunyi Dalam Penjemputan selama simulasi detail. Perubahan global pada pickup, grid atau store berisiko memengaruhi chat, pembayaran dan dasbor Mitra. Batasi perubahan pada varian detail. SVG tidak menunjukkan tampilan Customer, seluler atau keadaan gagal. Konfirmasi peran, batas demo pada fase menunggu dan usulan tata letak seluler sebelum pengerjaan.

**Menunggu keputusan pengguna** — revisi, tunda, atau izinkan T1 maupun seluruh T1–T3.
