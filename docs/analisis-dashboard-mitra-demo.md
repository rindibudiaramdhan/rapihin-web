# Dashboard Mitra · Pesanan Masuk Hari Ini dan Total Berat Setrika

![Dashboard desktop Mitra aktif dengan daftar pesanan, pendapatan, performa dan bantuan](referensi-dashboard-mitra-demo.svg)

[Buka SVG ukuran penuh tanpa foto avatar](referensi-dashboard-mitra-demo.svg)

**Demo T1–T3 disetujui · 9 skenario**

## Fokus revisi

Pengguna meminta dua kartu ringkasan pada beranda Mitra aktif. Pendapatan Hari Ini dan Dana Bisa Dicairkan tetap mengikuti panel yang ada. Usulan lama tentang avatar, warna tombol, bantuan dan penataan ulang pesanan ditunda. Tidak ada perubahan alur pencairan, status pesanan, API atau database.

SVG kiriman cocok dengan acuan di atas setelah bagian foto avatar dan pemisah baris diabaikan. Dua kartu belum terlihat di SVG. Ukuran, tata letak dan definisi angka di bawah mengikuti rencana demo yang disetujui. Perbandingan awal dilakukan secara statis.

## Tampilan dan arti angka

Di desktop, tempatkan dua kartu putih berdampingan di bawah pendapatan dalam kolom kanan. Pada lebar halaman 1280 px, kolom sekitar 493 px menampung dua kartu sekitar 234,5 px dengan celah 24 px. Gunakan radius 12 px, ikon Lucide dekoratif, judul yang boleh membungkus dan angka besar. Tinggi mengikuti isi. Keduanya hanya menampilkan informasi.

| Pesanan Masuk Hari Ini | Total Berat Setrika |
| --- | --- |
| **3 pesanan** | **4 kg** |
| Dibuat hari ini · WIB | Selesai disetrika hari ini · WIB |

Pada 1024–1199 px susun kedua kartu vertikal jika ruang kolom sempit. Hingga 1023 px pertahankan satu kolom utama dan prioritas tugas berjalan. Di dalam kelompok ringkasan gunakan dua kartu sejajar bila cukup ruang, bertumpuk di bawah 600 px. Pertahankan urutan baca pendapatan, jumlah pesanan, berat. Jangan membuat tombol atau titik fokus baru.


## Acuan dan temuan

Lampiran SVG pengguna, satu layar desktop tanpa nomor versi. Salinan menghilangkan JPEG avatar 76 × 76 beserta pola dan bidang fotonya karena asal foto belum terverifikasi. Bingkai avatar tetap ada. Tidak ada pratinjau terpisah. [Analisis terdahulu](analisis-dashboard-mitra.md) memakai kanvas berbeda dan menyebut header 74 px. Untuk demo ini gunakan geometri lampiran terbaru.

Kanvas dan viewBox 1291 × 1952 memuat bidang 1280 × 1951 yang digeser (2, 1). Gunakan lebar CSS 1280 sebagai pembanding, abaikan ruang ekspor dan biarkan tinggi mengikuti isi. Latar #FAF8FF, kartu putih bersudut 12, margin 32 dan celah 24 unit. Sembilan grup dengan bayangan dan delapan mask membentuk lapisan visual. Ikon dan tulisan berupa path tanpa teks yang dapat dicari. Font dan salinan label persis belum terkonfirmasi. Pemetaan fungsi mengikuti susunan kartu dan kode. Pertahankan Plus Jakarta Sans, ikon Lucide dan teks HTML yang dapat dibaca pembaca layar.

Revisi `c9e9b5b`, terdapat perubahan lokal lain pada dokumentasi, basis data, server, auth-local dan tes integrasi yang tidak termasuk lingkup ini. Proyek rapih.in menggunakan JavaScript, Vue 3, Vue Router dan Vite 8 (package.json dan vite.config.js). Tidak ditemukan workflow di .github/workflows. Peta dashboards di src/main.js mengarahkan /mitra ke PartnerHome.vue. Cabang operasional memakai PartnerDashboard.vue dengan CSS scoped. Pertahankan cabang verifikasi dan pelatihan. Playwright Core melalui tests/e2e/mitra.mjs memanggil dashboardTests, orderFlowTests, incomeTests, transferTests dan journeyTests. [Laporan terdahulu](testing/dashboard-mitra/tahap-7.md) hanya menjadi acuan regresi.

## Matriks kebutuhan

Lokasi relatif terhadap src/. D berarti partner/PartnerDashboard.vue dan H berarti partner/PartnerHome.vue.

| ID | Kebutuhan dan bukti | Kode aktif | Selisih dan tindakan | Tahap |
| --- | --- | --- | --- | --- |
| K1 | Pesanan Masuk Hari Ini, permintaan pengguna di luar SVG | customer/CustomerCreateOrder.vue submit, orders.js appendOrderEvent dan demoOrders, H offers, useOrders.js orders | Tambah hitungan dari seluruh pesanan demo. offers hanya tawaran terbuka dan hilang saat jeda. Lengkapi waktu pada data contoh | T1 |
| K2 | Total Berat Setrika, SVG hanya punya grafik tujuh hari | D days, dayKey, kgText, H advance dan @finish | Pakai ulang nilai kg hari terakhir grafik. Tambah tampilan total hari ini | T1 |
| K3 | Dua kartu baru, ruang kanan di bawah panel SVG 493 × 193 | D .partner-grid, .income, .working dan media queries | Bungkus panel pendapatan dan kedua kartu dalam satu kelompok grid. Pindahkan aturan posisi .income ke pembungkus agar baris tugas dan riwayat tetap sejajar | T2 |
| K4 | Pembaruan, data kosong dan pergantian hari, tidak ditampilkan SVG | D now dan timer, H useOrders, useOrders.js refresh | Pakai ulang reaktivitas, waktu WIB dan sinkronisasi storage. Verifikasi lintas tab dan reset | T3 |

## Aturan perhitungan demo

- **K1** Dalam demo satu Mitra, satu ID dihitung sekali berdasarkan waktu pembuatan pertama yang valid di activity dengan label Pesanan dibuat. Konversi at dari ISO ke tanggal Asia/Jakarta lalu bandingkan dengan dayKey. Gunakan orders sebelum filter status di H dan kirim hanya ID serta waktu yang diperlukan ke D. Jadwal jemput day dapat berbeda. Terima, tolak, batal, selesai atau jeda tidak mengurangi jumlah yang pernah masuk. Pesanan yang gagal dibuat tidak menambah angka.
- Data contoh awal belum memiliki activity. Gunakan penanda tanggal pembuatan khusus data contoh untuk RPH-1045, RPH-1046 dan RPH-1047 pada hari inisialisasi WIB. Simpan tanggal awal agar tidak bergeser saat memuat ulang pada hari berikutnya. Hindari mengubah riwayat yang dilihat Customer. Abaikan data lama tanpa waktu valid, jangan menggantinya dengan tanggal jemput atau waktu saat layar dibuka.
- **K2** Ambil kg dari elemen terakhir days. Grafik menjumlahkan actual pada ironedDay yang sama dari tugas aktif dan riwayat. Abaikan pcs, estimasi, berat tidak valid dan pekerjaan yang belum selesai disetrika. Gunakan satu perhitungan untuk grafik dan kartu, termasuk validasi angka. Format Indonesia maksimal satu desimal. Perpindahan dari ready ke returning lalu delivered tidak menambah berat lagi.
- **K4** Jika tidak ada data yang memenuhi syarat, tampilkan 0 pesanan dan 0 kg. Saat tanggal WIB berubah, hitung ulang pada pembaruan jam berikutnya, maksimal 60 detik di tab aktif. Jika penyimpanan diblokir, pertahankan peringatan dan gunakan data sementara tab tersebut.

## Alur simulasi lokal

1. Dalam konteks browser baru, masuk melalui /mitra/login → Hubungi Customer Support → Gunakan akun demo. Buka /mitra. Data usulan menampilkan 3 pesanan dan 4 kg dari RPH-1042. RPH-1040 sebesar 6 kg termasuk kemarin.
2. Buat pesanan fiktif di tab Customer untuk dijemput besok. Setelah tersimpan, angka menjadi 4 pesanan dan 4 kg. Terima pesanan atau jeda penerimaan. Jumlah masuk tetap 4 meski daftar tawaran berubah.
3. Selesaikan setrika RPH-1043 sebesar 2 kg melalui alur demo. Kartu dan grafik hari ini menjadi 6 kg. Muat ulang pada hari yang sama untuk melihat 4 pesanan dan 6 kg bila penyimpanan tersedia.
4. Tutup konteks demo dan buka konteks bersih untuk kembali ke 3 pesanan dan 4 kg. Ulangi langkah 2–3. Tidak perlu menghapus penyimpanan pengguna. Tanpa transaksi, kredensial nyata, pengiriman pesan atau layanan eksternal.

## Tahap pelaksanaan

| Tahap | ID kebutuhan | Tujuan dan batas | Prasyarat | Berkas atau modul terdampak | Hasil dan kriteria selesai |
| --- | --- | --- | --- | --- | --- |
| T1 | K1, K2 | Tetapkan waktu contoh dan hitung dua nilai | Sepakati arti masuk dan periode berat | orders.js, H, D | Nilai awal 3 dan 4 kg dapat diperiksa dari data contoh. Angka pesanan stabil saat status berubah dan berat sama dengan grafik |
| T2 | K3 | Tampilkan dua kartu responsif | T1 dan persetujuan posisi | D template dan CSS scoped | Kartu terbaca tanpa luapan. Pendapatan, tautan pencairan dan daftar tetap tersedia |
| T3 | K4, K1, K2, K3 | Periksa alur lengkap, kegagalan dan regresi | T2 | D, useOrders.js sebagai acuan, tests/e2e/dashboard.mjs | Perubahan lintas tab, tengah malam dan reset konsisten. Bukti tiap kasus tersimpan |

## Rencana uji awal

Sebelum pengujian buat laporan lokal dari [templat](testing/template.md) sesuai [standar](testing/README.md) di docs/testing/dashboard-mitra/ dan perbarui docs/testing/INDEX.local.md. Jangan tambahkan laporan atau bukti baru ke Git. Catat lingkungan, revisi, waktu WIB, hasil aktual, hambatan, kegagalan dan uji ulang per ID. Tampilkan screenshot langsung dalam Markdown, simpan keluaran tersanitasi dan tautkan laporan dalam jawaban pelaksanaan. Status berikut dicatat pada saat perencanaan. Hasil pelaksanaan dicatat terpisah di laporan lokal. Skenario memakai Chromium lokal dan data fiktif. Amati Network selama demo dengan target nol permintaan eksternal.

| Tahap | ID uji | Kondisi awal dan data fiktif | Langkah atau perintah | Ekspektasi terukur | Bukti yang akan dikumpulkan | Status |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | U01 | Tiga contoh hari ini, satu kemarin dijemput hari ini | Periksa nilai komputasi, gandakan event pembuatan satu ID lalu ubah status dan jeda | Tetap 3, tanpa hitung ganda | Data waktu dan hasil hitung | Belum diuji |
| T1 | U02 | Hari ini 4 kg, kemarin 6 kg, 3 pcs dan estimasi 5 kg | Tambah hasil aktual 1,5 kg hari ini lalu antar dan serahkan | 4 menjadi 5,5 kg sekali, sama dengan grafik | Tabel hitung dan nilai days | Belum diuji |
| T1 | U03 | Data terisolasi tanpa waktu valid, berat kosong atau rusak | Periksa hasil dengan data tersebut lalu daftar kosong | 0 pesanan dan 0 kg, tanpa NaN | Keluaran per kondisi | Belum diuji |
| T2 | U04 | Desktop 1280×900, data awal | Bandingkan halaman penuh dengan SVG, ukur panel dan kartu | Kolom kanan 493 ±2 px, celah 24 ±2 px, dua kartu di bawah pendapatan, tugas dan riwayat sejajar | Screenshot dan ukuran DOM | Belum diuji |
| T2 | U05 | 320×568, 599×800, 600×800, 768×900, 1023×900, 1024×900, 1200×900 | Periksa angka panjang, navigasi Tab, Enter dan Esc pada kontrol sekitar | Tanpa gulir horizontal atau teks terpotong, kartu dilewati Tab, kedua akses saldo bisa dibuka dan kembali | Screenshot, fokus dan lebar gulir | Belum diuji |
| T3 | U06 | Dua tab, data awal | Simulasikan gagal membuat pesanan, coba ulang berhasil lalu ikuti langkah 2–3 dan refresh | Gagal tetap 3 dan 4 kg, berhasil 4 dan 4 kg, selesai 4 dan 6 kg | Kedua tab dan Network | Belum diuji |
| T3 | U07 | Jam simulasi 23.59 WIB, 3 dan 4 kg | Lewati tengah malam, tunggu satu siklus, muat ulang lalu buat satu pesanan | 0 dan 0 kg dalam 60 detik, tetap nol saat refresh, lalu 1 dan 0 kg | Jam, kartu dan grafik | Belum diuji |
| T3 | U08 | Penyimpanan diblokir | Selesaikan 1043 pada tab Mitra, periksa peringatan lalu muat ulang | 6 kg selama sesi, peringatan terlihat, data sementara dapat kembali ke 4 kg | Screenshot sebelum dan sesudah | Belum diuji |
| T3 | U09 | Konteks baru | Ulangi alur setelah reset, periksa pencairan dan jalankan npm run test:mitra serta npm run build | Awal 3 dan 4 kg, akhir 4 dan 6 kg, saldo tidak berubah karena tampilan kartu, kedua perintah keluar 0 | Screenshot dan keluaran perintah | Belum diuji |

## Risiko dan keputusan

- Waktu pembuatan hanya pendekatan untuk pesanan masuk dalam demo satu Mitra. Jika yang dimaksud adalah penugasan ke Mitra tertentu, diperlukan waktu penawaran per Mitra yang belum tersedia pada alur demo. Data lama tanpa waktu dapat membuat angka lebih rendah.
- Data contoh digunakan bersama Customer dan operasional. Periksa tampilan riwayat serta penjemputan dan hindari mengubah urutan aktivitas. Pastikan penambahan pembungkus tidak memengaruhi panel pencairan atau prioritas tugas di seluler.
- Keputusan untuk demo T1–T3 mengikuti waktu dibuat, berat selesai hari ini dalam WIB dan posisi di bawah pendapatan.

**Lingkup disetujui untuk demo lokal T1–T3.**
