# Pesanan Saya · Detail Pesanan Selesai

![Mitra selesai menyetrika, ringkasan pekerjaan dan tiga tawaran berikutnya](referensi-detail-pesanan-selesai.svg)

[Buka desain ukuran penuh](referensi-detail-pesanan-selesai.svg)

**Demo Mitra selesai** · 27 Desember 2026 · [Laporan 6/6](testing/selesai/README.md) · [Demo akhir 6/6](testing/selesai/demo.md). Lokasi tawaran dibatasi ke area layanan sampai diterima mengikuti dashboard. Tabel berikut menyimpan rencana awal.

## Pembacaan acuan

Satu SVG desktop kiriman pengguna tanpa nomor versi. Pratinjau menampilkan Manajemen Pesanan, Selesai Setrika, Siap Antar dan Terima Pesanan. Usulan peran **Mitra** mengikuti tindakan tersebut. Pesanan masih aktif pada status `ready`. Riwayat Customer setelah serah terima memakai `delivered` dan berada di luar usulan ini.

Salinan mempertahankan geometri asli, menghapus JPEG profil beserta pattern dan mengganti nama serta alamat pada tiga kartu dengan teks fiktif. SVG sumber memiliki 5 grup, 5 mask, bayangan filter dan teks berupa path. Font tidak teridentifikasi pasti. Gunakan Plus Jakarta Sans proyek dan Lucide untuk centang, truk, stopwatch, timbangan serta uang.

ViewBox 0 0 1284 902 memuat bidang 1280 × 901 bergeser (2,1). Koordinat berikut dalam unit SVG. Saat membandingkan dengan CSS, gunakan bidang setelah koreksi pergeseran. Latar #FAF8FF, header putih tinggi 64, breadcrumb sekitar y=107, footer mulai y=835. Panel putih di (34,141) dan (757,141) berukuran sekitar 699 × 616 dan 493 × 616, sela 24, radius 12. Kiri berisi centang 80, label #6CF8BB, judul, pesan pengemasan, tiga kotak #E5FFFC sekitar 200 × 110 bersela 16 dan tombol #16B8A6 309 × 52. Kanan berisi tiga kartu 427 × 165 bersela 8, tiap tombol 138 × 36. Layar kecil, fokus, kondisi kosong dan gagal tidak tergambar.

## Kecocokan dengan aplikasi

Revisi `0cfc8de`, pohon kerja awal bersih. JavaScript, Vue 3, Vue Router dan Vite menurut package.json dan src/main.js (dashboards). Pengujian browser memakai playwright-core. Pemetaan berikut berdasarkan kode aktif. Jalur modul Mitra relatif terhadap src/partner/.

| ID | Elemen dan bukti SVG | Kode aktif | Selisih dan keputusan | Tahap |
|---|---|---|---|---|
| K1 | Selesai Setrika dan Siap Antar | PartnerIroning.vue finish, PartnerHome.vue advance dan @finish, workflow.js tasks | Kini langsung kembali ke dashboard. Buka hasil khusus setelah transisi berhasil, pertahankan ready → returning | T1 |
| K2 | Durasi 02:38:12, 5,5 kg, Rp36.000 | PartnerIroning.vue duration, src/useOrders.js transition, src/orders.js demoOrders, money, unitOf | Timer lokal hilang saat keluar. Simpan detik akhir bersama ironedDay, baca actual dan total sesuai transaksi demo | T1 |
| K3 | Breadcrumb #RPN-1042, judul #RPN-1043, dua panel | PartnerDashboard.vue nav dan slot ironing, PartnerHome.vue dashboard, src/design/mitra.css | Tambah slot hasil dan PartnerIroningResult.vue. Pakai satu order.id, navigasi bersama dan avatar inisial. Sembunyikan lonceng dan wordmark hanya pada hasil sesuai acuan | T2 |
| K4 | Antrean Pesanan Berikutnya, nama, berat, alamat, layanan | PartnerHome.vue offers, src/orders.js serviceName dan demoOrders | Tampilkan maksimal tiga tawaran tersedia sesuai urutan lokal. 1044 sudah paid, sehingga data awal memakai 1047, 1046, 1045 | T2 |
| K5 | Terima Pesanan dan Kembali ke Beranda | PartnerHome.vue respond, followOrder, openOrder, PartnerDashboard.vue @accept | Gunakan respond dengan umpan balik di hasil, fokuskan kartu berikutnya. Tambah akses ulang dari detail ready tanpa mengubah Mulai antar balik | T3 |

## Simulasi yang diusulkan

1. Pakai profil browser demo baru, masuk sebagai Mitra tersedia, buka RPH-1043 dari /mitra dan pilih Lanjut setrika. Centang tiga langkah berurutan. Timer contoh mengikuti sesi yang ada, termasuk nilai awal simulasi. Muat ulang sebelum selesai tetap mengikuti perilaku timer lama.
2. Selesai Setrika memanggil satu transition dengan prasyarat ironing. Jika berhasil, ganti URL menjadi `/mitra?selesaiSetrika=RPH-1043`, bersihkan parameter detail lain dan arahkan fokus ke judul. Jika gagal, beri pesan dan jalan kembali tanpa menampilkan sukses.
3. Ringkasan contoh memakai 2 kg dan Rp24.000. Durasi berhenti dan tetap setelah refresh melalui localStorage `rapih.in.customer.orders`. Untuk data lama tanpa durasi tampilkan tanda pisah. Bila penyimpanan gagal, pertahankan peringatan bahwa perubahan hanya berlaku di tab sampai dimuat ulang. ID hilang atau status sudah berubah menampilkan penjelasan dan tautan Beranda.
4. Terima Pesanan mengubah requested menjadi accepted sekali, menampilkan pesan dan memperbarui antrean tanpa meninggalkan hasil. Bila tawaran kedaluwarsa, tampilkan pesan perubahan tanpa menimpa status. Saat tidak tersedia atau antrean habis, tampilkan alasan dan arahkan fokus ke Beranda bila tombol terakhir hilang.
5. Beranda, Manajemen Pesanan dan breadcrumb menuju dashboard Mitra. Kembali ke Beranda memfokuskan tugas asal. Bantuan, profil dan syarat memakai dialog lokal yang ada bila tersedia, dengan dialog informasi lokal untuk tujuan yang belum tersedia. Ulangi dari profil browser demo baru agar data lain tetap utuh.

Semua perubahan berupa simulasi lokal. Sinkronisasi server, penugasan nyata, pesan, pembayaran dan bukti pengantaran ditunda. Tidak perlu kredensial nyata.

## Tahap pelaksanaan setelah izin

| Tahap | ID kebutuhan | Tujuan dan batas | Prasyarat | Berkas atau modul terdampak | Hasil dan kriteria selesai |
|---|---|---|---|---|---|
| T1 | K1, K2 | Rekam hasil lokal tanpa mengubah tarif | Data demo awal | PartnerIroning.vue, PartnerHome.vue, useOrders.js sebagai kontrak | Satu perubahan ready, satu peristiwa dan durasi tetap. Dashboard lama tetap dapat dipakai hingga T2 |
| T2 | K3, K4 | Buka hasil dan tampilkan antrean baca saja | T1 | PartnerHome.vue, PartnerDashboard.vue, PartnerIroningResult.vue baru, helper finish-ironing.mjs dan setrika.mjs | URL dapat dimuat ulang, ringkasan dan antrean responsif, kontrol penerimaan belum aktif |
| T3 | K5 | Aktifkan tindakan, akses ulang dan regresi | T2 | Ketiga komponen T2 dan regresi tests/e2e | Penerimaan aman diulang, kembali ke tugas dan lanjut pengantaran |

## Rencana uji

Semua langkah berikut usulan manual pada demo lokal melalui `npm run dev` dari package.json setelah izin. Gunakan browser desktop dengan alat pengembang, zoom 100%, profil terisolasi. Pantau Network selama setiap aksi, target nol permintaan layanan eksternal.

| Tahap | ID uji | Kondisi awal dan data fiktif | Langkah atau perintah | Ekspektasi terukur | Bukti yang akan dikumpulkan | Status |
|---|---|---|---|---|---|---|
| T1 | U1 | RPH-1043 ironing, 1280×901 | Coba selesai sebelum dan sesudah tiga centang, klik dua kali, catat nilai lalu refresh | Awalnya nonaktif, satu peristiwa ready, durasi tetap, 2 kg dan Rp24.000 | Screenshot dan selisih state anonim | Belum diuji |
| T1 | U2 | Dua tab pada tugas sama | Selesaikan di A lalu coba di B. Ulang terpisah dengan penyimpanan diblokir | Tidak ada sukses ganda. Saat penyimpanan gagal peringatan terlihat dan refresh tidak menjanjikan persistensi | Screenshot kedua keadaan dan log | Belum diuji |
| T2 | U3 | Hasil U1, tiga tawaran | Bandingkan hasil dengan bidang SVG di 1280×901, ukur panel, sela dan tombol. Periksa 1050×800 dan 390×844 | Selisih desktop ≤3 px untuk dimensi utama, tiga kartu, ID konsisten. Di bawah 768 px satu kolom tanpa gulir horizontal | Screenshot tiap ukuran dan tabel ukuran | Belum diuji |
| T2 | U4 | ready tanpa durasi, Mitra nonaktif | Refresh hasil, buka ID fiktif tidak ada lalu ID delivered | Durasi tanda pisah, antrean nonaktif tanpa aksi. Kedua URL tidak valid memberi akses Beranda tanpa mutasi | Screenshot dan state sebelum/sesudah | Belum diuji |
| T3 | U5 | Tiga tawaran, 1280×901 dan 390×844 | Tab lalu Enter pada 1047, ulang klik, ubah tawaran kedua dari tab lain sebelum klik Terima, habiskan sisanya. Buka dialog dan tutup dengan Escape | Satu accepted untuk 1047, konflik tidak tertimpa, pesan kosong, fokus terlihat dan kembali ke pemicu dialog | Screenshot fokus, log status dan Network | Belum diuji |
| T3 | U6 | Hasil tersimpan | Refresh, kembali ke Beranda, buka ulang detail, mulai antar balik, cek Customer. Reset profil dan ulang U1 sampai penerimaan | Fokus tugas asal, returning tetap aktif, belum delivered. Setelah reset tiga tawaran awal dan satu penerimaan baru | Screenshot kedua peran dan catatan pengulangan | Belum diuji |

Sebelum pengujian buat laporan sesuai [templat](testing/template.md) dan [standar serta indeks](testing/README.md). Catat revisi, lingkungan, langkah, ekspektasi, aktual dan status per ID. Sematkan screenshot langsung, sertakan perintah dan keluaran tersanitasi, simpan kegagalan, hambatan dan uji ulang lalu perbarui indeks.

## Risiko dan keputusan terbuka

- Helper finishIroning dan setrika.mjs menunggu kartu dashboard segera setelah selesai. Sesuaikan saat navigasi T2 diaktifkan agar pengujian lintas peran tetap berjalan. Batasi CSS hasil supaya dashboard, pickup dan saldo tidak berubah.
- Konfirmasi apakah peran Mitra dan status siap antar sesuai tujuan Pesanan Saya. Jika yang dimaksud riwayat Customer, diperlukan acuan untuk layar setelah serah terima.
- Usulan memakai ID, angka dan tawaran lokal, tetap di hasil setelah menerima, serta mengikuti breakpoint PartnerIroning.vue. Perbedaan angka dari SVG disengaja untuk menjaga konsistensi lintas peran. Kontras tombol perlu diperiksa saat implementasi.


