# Analisis desain dashboard Mitra aktif

Referensi “Web Apps - Dashboard” memperlihatkan satu halaman desktop untuk Mitra yang telah menyelesaikan training. Terapkan desain ini pada bagian operasional [PartnerHome.vue](../src/partner/PartnerHome.vue). Pertahankan halaman untuk verifikasi, revisi, penolakan dan training. [Panduan dashboard saat ini](dashboard-mitra.md) menjelaskan alur yang dapat dicoba.

## Struktur dan ukuran

Kanvas SVG 2831 × 2200 px berisi satu frame 1280 × 1951 px pada x = 2, y = 249. Pita judul dan ruang kosong di kanan berada di luar halaman. Latar halaman #FAF8FF, kartu putih, sudut 12 px, jarak antarkartu 24 px, margin konten 32 px. Gunakan tinggi fleksibel agar nama, alamat dan status panjang tetap terbaca.

| Bagian | Ukuran dalam frame | Penerapan yang disarankan |
| --- | --- | --- |
| Header | 1280 × 74 px | Identitas Rapih.in Mitra, notifikasi dan avatar. Pertahankan akses Keluar melalui menu profil. |
| Sapaan | 1216 × 110 px | Gunakan nama akun, jam dan tanggal WIB. Sakelar hanya mengatur tawaran baru. |
| Pesanan Terbaru | Lebar 699 px | Tampilkan maksimal tiga tawaran terbaru, jumlah total, jam berlabel, area, Terima dan Lihat Detail. Pertahankan Tolak di detail. |
| Pendapatan | Lebar 493 px | Pisahkan pendapatan hari ini, saldo yang bisa dicairkan dan jadwal pencairan. |
| Pesanan Sedang Berjalan | Lebar 699 px | Urutkan berdasarkan tindakan yang perlu dilakukan. Tampilkan status dan alasan bila tindakan belum tersedia. |
| Riwayat Pesanan | Lebar 493 px | Tampilkan tiga pesanan selesai terakhir, waktu serah terima, nilai dengan label yang jelas dan detail. |
| Performa dan bantuan | Lebar 803 dan 389 px | Grafik tujuh hari dan bantuan CS. Gunakan simulasi sampai nomor dan jam layanan resmi tersedia. |

## Perilaku dan data

- Gunakan [status pesanan](../src/orders.js) dan [tindakan Mitra](../src/partner/workflow.js). Saat tawaran diterima, pindahkan kartu ke pesanan berjalan. Pertahankan penjemputan, penimbangan, konfirmasi harga, pembayaran, setrika, pengantaran dan serah terima. Saat menunggu pelanggan, ganti instruksi umum dengan status spesifik seperti “Menunggu pembayaran”. Aktifkan **Mulai Setrika** setelah pembayaran terkonfirmasi.
- SVG memperlihatkan alamat lengkap di tawaran. Pertahankan aturan prototipe yang menampilkan area sebelum diterima dan alamat lengkap setelahnya. Gunakan nama fiktif untuk demo. Data contoh saat ini berpusat di Cilandak, sedangkan SVG memakai Bandung.
- Nomor yang sama muncul di tiga daftar dan beberapa nama berubah untuk nomor yang sama. Gunakan ID pesanan sebagai acuan tunggal dan pisahkan tiga kelompok menurut status. Jumlah di judul mengikuti seluruh kelompok. **Lihat Semua** membuka daftar lengkap dengan filter terkait.
- Bedakan jam pesanan dibuat, jadwal jemput, waktu mulai dan selesai. Data saat ini memiliki hari, slot serta riwayat kejadian. Siapkan waktu dan nama pelanggan yang belum tersedia di data contoh. Hitung nama hari dari tanggal. Misalnya 14 Mei 2027 jatuh pada Jumat, sedangkan SVG menulis Selasa.
- Ringkasan sekarang menggunakan saldo dan pendapatan bulanan. Usulan untuk angka harian adalah menjumlahkan bagian Mitra atas pesanan yang diserahterimakan hari ini. Harga pelanggan dan pendapatan bersih Mitra perlu label berbeda. [Penyimpanan pesanan](../src/useOrders.js) masih dipakai bersama dalam demo. Pisahkan kepemilikan pesanan sebelum menampilkan angka per akun.
- Pada SVG yang dirender, label hari, rata-rata 56 kg/hari dan angka 64 kg terlihat tanpa batang atau garis. Untuk mockup, gunakan tujuh batang dengan satuan kg dan nilai harian. Usulan metrik adalah berat aktual pekerjaan yang selesai disetrika per hari WIB, termasuk nol pada hari tanpa pekerjaan. Catat waktu selesai setrika agar grafik tidak memakai tanggal jemput. Hindari mengarang data untuk enam hari lainnya.
- [PRD](../platform_setrika_prd_arsitektur.md) masih membuka keputusan kapan dana dapat ditarik. Untuk demo, jelaskan bahwa **Cairkan Dana** hanya menyimulasikan permintaan. Jangan menampilkan jadwal pasti atau mengubah saldo aktual tanpa aturan. Perlakukan notifikasi, menu profil dan bantuan sebagai interaksi tambahan karena SVG hanya memperlihatkan tampilan awal.

## Usulan responsif

Desktop mengikuti pembagian kolom SVG. Letakkan riwayat tepat di bawah pendapatan agar ruang kosong sekitar 390 px dapat digunakan. Pertahankan opsi tata letak persis SVG jika kesejajaran dua kartu baris kedua lebih penting.

Pada tablet, susun panel berurutan bila tombol mulai berdesakan. Pada ponsel, gunakan satu kolom dengan margin 16 px. Urutan yang disarankan adalah sapaan dan sakelar, ringkasan pendapatan pendek, pesanan berjalan, tawaran baru, riwayat, grafik, lalu bantuan. Saat tidak ada pekerjaan berjalan, prioritaskan tawaran baru. Tampilkan status tanpa mengandalkan warna dan sediakan area sentuh minimal 44 px. Tumpuk tombol bila label tidak muat.

## Urutan implementasi yang disarankan

1. Buat contoh pesanan konsisten untuk setiap status dan tetapkan definisi jam, harga dan berat.
2. Susun skenario uji sesuai [standar proyek](testing/README.md) sebelum pengujian. Sertakan akun belum aktif, sakelar nonaktif, daftar kosong, nama panjang, lebih dari tiga pesanan, perubahan lintas tab, dan pembayaran tertunda.
3. Kerjakan header, sapaan, sakelar dan kartu pesanan beserta detail. Periksa perpindahan satu pesanan dari tawaran ke riwayat tanpa duplikasi.
4. Tambahkan ringkasan pendapatan, grafik, navigasi dan bantuan. Pisahkan simulasi pencairan dari transfer dana nyata.
5. Uji ukuran 320, 375, 390, 430, 768, 1024, 1280 dan 1440 px. Bandingkan dengan SVG di 1280 px dan dokumentasikan hasil serta bukti visual.

Dokumen ini mencatat analisis awal. Lihat [implementasi tahap 4](dashboard-mitra.md) dan [bukti pengujian](testing/dashboard-mitra/tahap-4.md).
