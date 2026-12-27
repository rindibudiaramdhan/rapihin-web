# Pesanan Saya · Detail Pesanan Sedang Setrika

![Detail pekerjaan setrika Mitra dengan tiga langkah dan ringkasan biaya](referensi-detail-pesanan-sedang-setrika.svg)

[Buka SVG ukuran penuh](referensi-detail-pesanan-sedang-setrika.svg)

Rencana demo menunggu persetujuan · 27 Desember 2026 · seluruh kasus belum diuji.

## Acuan dan batas peran

Satu SVG desktop dari pengguna, tanpa nomor versi. Pratinjau asli memperlihatkan Manajemen Pesanan, tombol Hubungi Pelanggan dan Selesai Setrika. Karena itu usulan ini memakai peran **Mitra**. Judul permintaan juga bisa merujuk ke Customer. Di src/customer/CustomerHome.vue, openDialog membuka dialog untuk ironing. CustomerTracking.vue hanya merender pelacakan pickup. Kedua layar Customer tetap seperti sekarang. Jika yang diinginkan pemantauan Customer, perlu revisi lingkup sebelum pengerjaan.

Salinan dokumentasi menghilangkan JPEG avatar 76 × 76 dalam pattern dan mengganti tiga baris identitas dengan contoh anonim. Sumber asli tetap utuh. SVG asli berisi 8 grup, 4 mask, ikon dan teks dalam path sehingga font tidak bisa dipastikan. Gunakan Plus Jakarta Sans dari src/design/mitra.css dan ikon Lucide terdekat untuk setrika, jam, centang dan kamera.

ViewBox 0 0 1284 1280 memuat bidang 1280 × 1279 bergeser (2,1). Ukuran berikut dalam unit SVG. Bandingkan pada lebar CSS 1280 setelah mengoreksi pergeseran. Header putih tinggi 64, latar #FAF8FF, kartu judul (34,141) 1216 × 145. Kolom mulai y=310, lebar 699 dan 493, sela 24, radius 12. Panel dokumentasi berjarak 20 dari panel progres. Footer mulai y=1213. Tombol utama #16B8A6 tinggi 52. Susunan satu kolom di bawah 768 px dan kontras teks tombol yang lebih gelap bila diperlukan adalah usulan.

## Pemetaan kode

Basis b4ab66c, git status awal bersih. README dan package.json menunjukkan prototipe Vue 3, JavaScript, Vue Router dan Vite. src/main.js memetakan /mitra ke PartnerHome. Belum ditemukan layar setrika khusus di PartnerHome, PartnerDashboard atau workflow. Tidak ditemukan konfigurasi CI di akar. Semua jalur tabel relatif terhadap src/.

| ID | Elemen dan bukti SVG | Kode saat ini | Selisih dan keputusan | Tahap |
|---|---|---|---|---|
| K1 | Navigasi, jejak halaman, judul dan status | partner/PartnerHome.vue openOrder, PartnerDashboard.vue, partner/PartnerPickup.vue | Gunakan pola query penjemputan untuk /mitra?setrika=RPH-1043. Tambah PartnerIroning.vue, pertahankan kerangka dan kembali ke daftar. Samakan seluruh ID dengan order.id | T1 |
| K2 | Ringkasan, berat, tarif dan total | orders.js demoOrders, money, quote, deliveryFee | Tampilkan data contoh tersamarkan dan rincian ongkir agar total cocok. Pakai gaya lokal pada komponen baru | T1 |
| K3 | Timer 00:24:16, sortir hijau, setrika Lavender biru, kemas abu-abu | partner/workflow.js tasks.ironing hanya memuat status global | Tambah timer dan tiga checkbox berurutan di PartnerIroning. Sertakan label status selain warna | T2 |
| K4 | Foto opsional JPG/PNG maks. 5 MB dan catatan | partner/PartnerHome.vue openOrder belum memiliki input ini untuk ironing | Tambah validasi, pratinjau, hapus foto dan teks lokal | T2 |
| K5 | Hubungi Pelanggan | customer/CustomerTracking.vue contact memberi contoh dialog simulasi pickup | Adaptasi pola dialog untuk Mitra tanpa ketergantungan ke halaman Customer | T3 |
| K6 | Selesai Setrika | partner/PartnerHome.vue runTask, advance, useOrders.js transition | Arahkan aksi daftar dan detail ke layar yang sama agar tidak melompati checklist. Pertahankan transisi ironing ke ready dengan ironedDay | T3 |

## Alur simulasi yang diusulkan

1. Mulai di konteks browser demo baru sebagai Mitra. Pilih Detail pada RPH-1043. Contoh bawaan 2 kg × Rp7.000 + Rp10.000 ongkir = Rp24.000. SVG menampilkan RPN-1042 di jejak dan RPN-1043 di judul, serta 5,5 kg × Rp6.000 = Rp33.000 sementara total tertulis Rp36.000. Gunakan data aplikasi tanpa mengubah tarif bersama.
2. Untuk contoh 1043 mulai dengan sortir selesai dan timer dari 00:24:16. Pesanan baru dari paid mulai nol tanpa centang. Hitung durasi dari waktu masuk, hentikan interval saat keluar. Hanya langkah aktif dapat dicentang. Izinkan membatalkan centang terakhir agar langkah berikutnya terkunci lagi. Ketiga centang mengaktifkan tombol selesai.
3. Pilih foto fiktif dan isi catatan bila perlu. Simpan hanya selama layar terbuka, lepaskan URL pratinjau saat diganti atau keluar. Hubungi Pelanggan membuka dialog dengan pilihan berhasil atau gagal, coba lagi dan tutup. Tidak ada tautan telepon, pesan atau unggahan keluar.
4. Saat selesai, periksa ulang ID dan status melalui transition dengan status asal ironing. Jika berhasil, kembali ke daftar Siap diantar. Jika berubah di tab lain, hentikan aksi dan tampilkan pesan serta tombol kembali. ID tak dikenal juga tidak dapat diproses.
5. Refresh sebelum selesai mengulang timer, centang dan draf dari kondisi awal. Status ready bertahan di localStorage jika tersedia. Jika penyimpanan terblokir, gunakan peringatan bawaan dan data sementara. Untuk reset tutup konteks demo dan buka konteks bersih, tanpa menghapus data pengguna. Ulangi langkah 1–4.

Penyimpanan foto permanen, komunikasi pelanggan, sinkronisasi server, otorisasi produksi dan transaksi berada di luar demo.

## Tahap setelah izin

| Tahap | ID kebutuhan | Tujuan dan batas | Prasyarat | Berkas atau modul terdampak | Hasil dan kriteria selesai |
|---|---|---|---|---|---|
| T1 | K1 K2 | Navigasi dan tampilan awal lengkap, aksi baru belum aktif | Izin dan keputusan peran | PartnerHome, PartnerDashboard, PartnerIroning baru | Detail bisa dibuka dan ditutup, status, ID dan biaya konsisten |
| T2 | K3 K4 | Interaksi lokal tanpa perubahan status pesanan | T1 | PartnerIroning | Urutan, timer, validasi dan reset draf dapat diperagakan |
| T3 | K5 K6 | Dialog, penyelesaian dan regresi | T2 | PartnerIroning, PartnerHome, integrasi useOrders | Maksimal satu transisi sah, simulasi tanpa layanan luar |

Sebelum pengujian buat laporan dari [templat](testing/template.md) dan perbarui [indeks dan standar](testing/README.md). Catat lingkungan, revisi, hasil aktual, status, screenshot langsung di Markdown dan keluaran tersanitasi. Pertahankan kegagalan, hambatan dan uji ulang per ID. Gunakan Node 22.12+ dan npm.cmd run dev sesuai README. Langkah berikut manual. npm.cmd run test:mitra tersedia lewat tests/e2e/mitra.mjs untuk regresi, cakupan otomatis khusus setrika masih usulan. tests/e2e/menimbang.mjs menjadi contoh Playwright untuk Customer.

| Tahap | ID uji | Kondisi awal dan data fiktif | Langkah atau perintah | Ekspektasi terukur | Bukti yang akan dikumpulkan | Status |
|---|---|---|---|---|---|---|
| T1 | U1 | Mitra, 1043, 1280 × 1280 | Tab dan Enter ke Detail, bandingkan dengan SVG lalu kembali | Fokus terlihat, satu ID, Rp24.000, lebar kolom dan sela dalam ±4 px dari acuan | Screenshot penuh dan ukuran DOM | Belum diuji |
| T1 | U2 | 390 × 844 dan 768 × 1024 | Buka detail, gulir hingga footer, coba ID fiktif XXX | Tidak ada luapan horizontal, satu kolom di 390, ID asing hanya memberi pesan dan jalan kembali pada area detail | Screenshot kedua ukuran dan galat | Belum diuji |
| T2 | U3 | 1043 baru dibuka | Tunggu 5 detik, coba langkah 3, gunakan Spasi pada 2 lalu 3, batalkan 3 | Timer bertambah 5 ±1 detik, langkah 3 awal terkunci, selesai aktif hanya saat 3/3 | Urutan screenshot dan fokus | Belum diuji |
| T2 | U4 | Foto sintetis dan catatan Demo | Pilih JPG 5.000.000 byte, ganti PNG kecil, hapus, coba GIF dan JPG 5.000.001 byte, refresh | Dua valid tampil bergantian, dua invalid ditolak, draf kosong dan progres 1/3 setelah refresh | Pratinjau, galat dan muat ulang | Belum diuji |
| T3 | U5 | 1043, Network terbuka | Pilih foto, buka kontak via Enter, gagal, coba lagi, berhasil, Esc | Dua hasil jelas, fokus kembali, nol permintaan unggah atau komunikasi eksternal | Dialog dan log jaringan tersamarkan | Belum diuji |
| T3 | U6 | Konteks bersih | Buka aksi daftar, tuntaskan 3/3, klik selesai dua kali, refresh, reset dan ulangi | Setiap putaran menghasilkan satu ready dan ironedDay, nol transaksi jaringan, reset mengembalikan ironing | Daftar, riwayat dan Network | Belum diuji |
| T3 | U7 | Dua tab 1043, pickup 1041 dan paid 1044 | Selesaikan di tab lain, coba kirim dari tab lama. Buka pickup lalu mulai setrika 1044. Jalankan npm.cmd run test:mitra | Tidak ada transisi ganda, pickup tetap terbuka, 1044 mulai 0/3, perintah keluar 0 | Pesan konflik, kedua layar dan keluaran perintah | Belum diuji |

## Risiko dan keputusan terbuka

Store bersama dapat mengubah status yang dilihat Customer. Batasi demo pada konteks terpisah. Perubahan runTask dapat memengaruhi penjemputan dan pengantaran. Batasi cabang khusus pada ironing. Draf sementara hilang saat keluar sehingga perlu pemberitahuan di layar.

Konfirmasi apakah peran Mitra sesuai, apakah ID dan biaya mengikuti aplikasi, serta apakah aturan tiga centang wajib dan reset draf saat refresh dapat diterima. SVG tidak menentukan perilaku tersebut maupun tampilan seluler.

Pilih revisi, tunda, izinkan T1, atau izinkan seluruh T1–T3.

**Menunggu keputusan pengguna**
