# Customer · Pop-up pembatalan pesanan

**Menunggu persetujuan** · 23 Desember 2026 · 3 tahap · 9 kasus **Belum diuji**

**Arahan pengguna — fokus pada pop-up saja.** Lampiran memperlihatkan latar saat dialog terbuka. Panel dialog tidak ikut terekspor. Rincian panel di bawah merupakan usulan berdasarkan pola konfirmasi Customer yang sudah ada.

<details>
<summary>Lihat acuan latar pop-up dari lampiran</summary>

![Latar halaman Transfer Bank dengan opasitas 50 persen. Panel pembatalan tidak terlihat dalam SVG.](referensi-pembatalan-pesanan-customer-latar.svg)

[Buka SVG lampiran ukuran penuh, 1284 × 1496](referensi-pembatalan-pesanan-customer-latar.svg)

</details>

## Usulan isi pop-up

| Elemen | Isi dan perilaku yang diusulkan |
| --- | --- |
| Pemicu | **Batalkan Pesanan** untuk ID yang dipilih. Buka satu dialog modal tanpa mengeksekusi pembatalan |
| Ikon | Lingkaran peringatan dengan ikon segitiga, dekoratif bagi pembaca layar |
| Judul | **Batalkan pesanan #RPH-1047?** Gunakan ID terpilih agar pengguna dapat memeriksanya |
| Penjelasan | “Jika dibatalkan, pesanan ini tidak akan dilanjutkan. Anda perlu membuat pesanan baru jika berubah pikiran.” |
| Tombol dengan fokus awal | **Pertahankan Pesanan** menutup dialog tanpa perubahan. Escape memberikan hasil yang sama |
| Tombol konfirmasi | **Ya, Batalkan Pesanan** berwarna merah. Selama simulasi tampilkan “Membatalkan…” dan cegah pengiriman kedua |
| Kesalahan | “Pesanan belum berhasil dibatalkan. Silakan coba lagi.” Umumkan melalui role=alert dan izinkan percobaan ulang |
| Berhasil | Tutup dialog, kirim satu hasil simulasi ke pemanggil dan umumkan “Pesanan #RPH-1047 dibatalkan dalam demo.” |

Tidak ada isian alasan, biaya, janji pengembalian dana atau dialog keberhasilan kedua dalam usulan awal. Judul menyebut tindakan dan ID. Label tombol membedakan keputusan mempertahankan pesanan dari keputusan membatalkannya.

## Acuan dan batas lingkup

- Lampiran SVG pengguna tanpa nomor versi. Setelah mengabaikan perbedaan ID internal dan satu grup pembungkus beropasitas 0,5, isi SVG identik dengan [acuan Transfer Bank](referensi-konfirmasi-pembayaran-transfer-bank-customer.svg). Tidak ada elemen panel di luar grup. Dimensi, teks, ikon dan posisi dialog asli belum dapat diukur.
- `viewBox="0 0 1284 1496"` memuat latar 1280 × 1495 dengan translasi (2,1). Angka ini mengukur halaman. SVG berisi 7 grup, 101 path, 40 rect, 8 mask dan 6 filter. Teks berbentuk kontur tanpa informasi font. Pola avatar memakai JPEG internal 132 × 72 dengan transformasi matriks. Tidak ada gambar eksternal. Hanya efek latar yang dipakai sebagai pembanding visual pop-up.
- Pembanding panel adalah [DeleteAddressDialog.vue](../src/customer/DeleteAddressDialog.vue), terutama open, showModal dan gaya scoped. Usulkan lebar maksimum 448 px, padding 28 px, radius 12 px, judul 20/26 px, ikon 24 px dalam lingkaran 56 px dan tombol minimal 48 px dengan sela 12 px. Gunakan Plus Jakarta Sans Variable dari src/design/mitra.css, ikon Lucide, kartu putih, ikon merah #BA1A1A pada #FFDAD6 serta tombol konfirmasi #BA1A1A. Tinggi mengikuti isi. Di atas halaman putih, backdrop putih 50% menghasilkan efek seperti lampiran. Panel tetap opak.
- Revisi `fcdf8aa`. Saat mulai ada sepuluh berkas lokal belum dilacak Git, yaitu lima analisis Customer beserta SVG untuk beranda, detail penjemputan, buat pesanan, QRIS dan transfer. [Rencana QRIS](analisis-konfirmasi-pembayaran-qris-customer-demo.md) dan [rencana Transfer Bank](analisis-konfirmasi-pembayaran-transfer-bank-customer-demo.md) belum diterapkan. Keduanya mengusulkan tombol kembali setelah penimbangan. Analisis ini hanya membahas dialog dan tidak mengubah kedua rencana tersebut.
- [Manifes](../package.json) dan vite.config.js menunjukkan satu aplikasi JavaScript Vue 3.5, Vue Router 4, Vite 8 dan Playwright Core. Tidak ditemukan workflow di .github/workflows. [Router](../src/main.js) memuat CustomerHome untuk /customer. [Panduan Customer](dashboard-customer.md) dan kode aktif menempatkan pembayaran setelah penimbangan. [Kebijakan Customer](../src/customer/CustomerPolicy.vue) bagian 3 menyebut pembatalan gratis sebelum Mitra berangkat.
- Demo hanya mencakup komponen, pemicu dalam lingkungan uji terisolasi dan hasil lokal. Gunakan contoh sebelum keberangkatan. Tidak ada perubahan halaman pembayaran, navigasi, aturan pembatalan, status pesanan bersama, penyimpanan, transaksi, pesan atau layanan nyata.

## Matriks kebutuhan

Path komponen relatif terhadap [src/customer](../src/customer). CancelOrderDialog.vue adalah usulan baru. Pemeriksaan CustomerHome.vue, src/orders.js dan src/useOrders.js belum menemukan dialog pembatalan pesanan atau status cancelled.

| ID | Elemen atau aksi | Bukti desain | Kode dan simbol | Selisih dan keputusan | Tahap |
| --- | --- | --- | --- | --- | --- |
| K1 | Buka sesuai ID dan redupkan latar | Pemicu Batalkan Pesanan dan grup opacity 0,5 | DeleteAddressDialog.vue open, .delete-address::backdrop, customer.css .customer-dialog::backdrop | Pakai pola dialog native dan backdrop putih khusus komponen. Hindari gaya gelap dialog umum | T1 |
| K2 | Judul, penjelasan, ikon dan tombol | Panel tidak terlihat | DeleteAddressDialog.vue template, account.css .account-card | Tambah panel sesuai usulan. Gunakan aria-labelledby dan aria-describedby. Jangan menyalin logika hapus alamat | T1 |
| K3 | Pertahankan, Escape dan fokus | Interaksi tidak terlihat | DeleteAddressDialog.vue autofocus dan cancel, tests/e2e/customer-profile.mjs tahap 6 | Fokus awal pada aksi aman. Kunci fokus dalam dialog, pulihkan saat tutup. Klik latar tidak mengonfirmasi | T2 |
| K4 | Konfirmasi satu kali, gagal, ulang | Hasil tidak terlihat | DeleteAddressDialog.vue closing dan message, useCustomerProfile.js useDemoFailure | Tiru kegagalan sekali dan penguncian tombol. Gunakan hasil lokal untuk ID yang dibuka | T2 |
| K5 | Pesanan berubah saat dialog terbuka | Keadaan ini tidak terlihat | src/useOrders.js transition memeriksa status terkini, src/partner/workflow.js tasks | Simulasikan perubahan sebelum konfirmasi. Blokir hasil sukses jika ID atau kelayakan berubah. Jangan tulis ke store | T2 |
| K6 | Layar sempit dan regresi | Hanya latar desktop | DeleteAddressDialog.vue media 420, account.css dan customer.css | Gunakan gaya lokal, padding 20 px pada lebar ≤420, tombol bertumpuk saat sempit, tinggi maksimal 100dvh dikurangi 48 px dan gulir di panel | T3 |

## Alur simulasi

1. Gunakan halaman uji lokal terisolasi dengan tombol pemicu dan pesanan fiktif RPH-1047 dalam status requested. Alternatif RPH-1100 accepted. Keduanya menggambarkan kondisi sebelum keberangkatan untuk demonstrasi. Pemanggil menyediakan ID dan penanda kelayakan. Tidak perlu rute aplikasi baru.
2. Buka dialog dan fokuskan Pertahankan Pesanan. Tab serta Shift+Tab berputar di dalamnya. Halaman di belakang tidak menerima klik atau fokus. Klik latar diabaikan. Escape atau Pertahankan Pesanan menutup tanpa perubahan dan memulihkan fokus ke pemicu.
3. Saat konfirmasi, periksa kembali ID serta kelayakan sebelum dan sesudah jeda simulasi. Saat menunggu, abaikan klik ganda dan Escape. Jika penanda berubah, umumkan “Status pesanan berubah. Periksa kembali pesanan Anda.” Nonaktifkan konfirmasi dan sediakan Tutup. Jangan alihkan tindakan ke ID baru.
4. Gunakan pilihan data uji gagal sekali, mengikuti pola useDemoFailure. Gagal pertama mengembalikan kontrol dan menampilkan pesan di dalam dialog. Coba lagi berhasil satu kali. Saat sukses, pemanggil menandai contoh lokal dibatalkan, menonaktifkan pemicu dan memfokuskan pesan hasil. Tidak ada penulisan ke localStorage atau perubahan lintas tab.
5. Membuka ulang setelah menutup membersihkan kesalahan dan status sibuk. Refresh mengembalikan contoh awal dengan dialog tertutup. Ulangi dari langkah 1 untuk ID lain. Abaikan penyelesaian tindakan tertunda setelah komponen dilepas.

## Tahapan setelah izin

| Tahap | ID kebutuhan | Tujuan dan batas | Prasyarat | Berkas atau modul terdampak | Hasil dan kriteria selesai |
| --- | --- | --- | --- | --- | --- |
| T1 | K1, K2 | Panel, teks, pemicu uji dan latar | Izin dan persetujuan tampilan usulan | CancelOrderDialog.vue dan contoh uji lokal usulan di tests/ | Satu panel opak, ID benar dan latar 50% |
| T2 | K3, K4, K5 | Keputusan, kegagalan dan perubahan kelayakan | T1 | CancelOrderDialog.vue dan pemanggil uji | Tutup aman tanpa perubahan, maksimal satu hasil sukses untuk ID yang benar |
| T3 | K6 | Periksa tampilan sempit, reset dan regresi | T2 | Gaya scoped, skrip Playwright usulan di tests/e2e/ | Panel dapat dioperasikan dengan keyboard dan tidak mengubah dialog lain |

## Rencana uji

Sebelum pengujian tiap tahap, buat laporan unik di `docs/testing/pembatalan-pesanan-customer/` sesuai [templat](testing/template.md) dan [standar serta indeks](testing/README.md). Tulis skenario, langkah dan ekspektasi terlebih dahulu. Semua kasus di bawah usulan. Gunakan Windows, Node 22.12+, Chrome atau Edge lokal dan Playwright Core. Manifes menyediakan `npm.cmd run dev` dan `npm.cmd run build`. Pastikan Node tersedia karena sebelumnya belum dikenali di PATH. Belum ada perintah khusus pop-up ini. Setelah izin, buka contoh uji usulan melalui Vite lokal untuk langkah manual berikut.

Gunakan viewport simulasi 1280 × 900, zoom 100%. Bandingkan efek latar dengan lampiran dan panel dengan ukuran usulan, toleransi ±2 CSS px. Jangan menyatakan panel cocok dengan desain asli tanpa acuan panel. Pantau jaringan dan penyimpanan untuk seluruh kasus. Harus ada nol permintaan eksternal dan nol perubahan pesanan aplikasi.

| Tahap | ID uji | Kondisi awal dan data fiktif | Langkah atau perintah | Ekspektasi terukur | Bukti yang akan dikumpulkan | Status |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | U01 | RPH-1047, desktop | Buka, ukur panel, tombol dan backdrop | Satu dialog, lebar 448, radius 12, tombol ≥48, backdrop putih 0,5 dan panel opak | Screenshot dan gaya DOM | Belum diuji |
| T1 | U02 | Dua ID bergantian | Buka lalu tutup masing-masing, periksa nama dan deskripsi aksesibel | Judul menyebut ID yang dipilih, satu deskripsi dan dua tombol bernama jelas | Screenshot dan pohon aksesibilitas | Belum diuji |
| T2 | U03 | Dialog terbuka | Tab, Shift+Tab, klik latar, Escape, buka ulang dan tekan Enter pada aksi awal | Fokus tetap di panel saat terbuka lalu kembali ke pemicu. Nol pembatalan | Urutan fokus dan jumlah hasil | Belum diuji |
| T2 | U04 | RPH-1047 layak, simulasi tertunda | Klik konfirmasi dua kali dan tekan Escape saat sibuk | Satu hasil untuk RPH-1047, satu pesan sukses, fokus pada hasil, pemicu nonaktif | Rekaman hasil dan screenshot | Belum diuji |
| T2 | U05 | Gagal sekali | Konfirmasi, periksa pesan lalu ulangi | Kegagalan tidak menutup panel, nol perubahan awal, satu hasil setelah ulang | Dua tampilan dan log lokal | Belum diuji |
| T2 | U06 | RPH-1100 accepted | Ubah ke pickup saat menunggu. Ulang dengan ID berganti | Aksi ditolak di kedua kasus, pesan perubahan terlihat, nol hasil sukses | Status sebelum dan sesudah | Belum diuji |
| T3 | U07 | 390 × 844, 320 × 568 dan 568 × 320 | Tampilkan pesan panjang, gulir dan jangkau kedua tombol dengan keyboard | Tidak ada gulir horizontal, tombol utuh dan fokus terlihat | Screenshot setiap ukuran | Belum diuji |
| T3 | U08 | Setelah gagal lalu sukses | Muat ulang dan ulangi U03 serta U04 | Dialog awal tertutup, pesan lama hilang, satu hasil baru. Nol perubahan store dan jaringan luar | Jejak reset serta log tersaring | Belum diuji |
| T3 | U09 | Profil dengan alamat sekunder K1 dan pesanan RPH-1048 | Buka dialog hapus alamat dan tutup lewat Escape. Buka Tinjau harga dan tutup. Jalankan npm.cmd run build | Kedua dialog lama tetap berfungsi, alamat serta status review utuh, kode keluar 0 | Screenshot dan keluaran build | Belum diuji |

Gunakan [pengujian profil tahap 6](../tests/e2e/customer-profile.mjs) sebagai rujukan fokus. Simpan bukti per ID di `docs/testing/pembatalan-pesanan-customer/bukti/<tahap>/`. Catat waktu, penguji, revisi, lingkungan aktual, hasil dan status. Tampilkan screenshot langsung di laporan dan keluaran tersaring. Pertahankan hambatan, kegagalan awal dan uji ulang. Perbarui indeks dan tautkan laporan setelah pelaksanaan.

## Risiko dan keputusan terbuka

- Panel asli belum terlihat. Persetujuan diperlukan untuk memakai ukuran dan teks usulan atau merevisinya jika tersedia acuan lain.
- Simulasi berhenti pada hasil komponen. Menambahkan status cancelled ke data bersama akan memengaruhi activeOrders di CustomerHome.vue, filter aktif di src/operations/AdminHome.vue serta daftar tugas di src/partner/PartnerHome.vue. Integrasi tersebut ditunda sesuai lingkup pop-up saja.
- Lokasi pemicu akhir dan aturan setelah Mitra berangkat tetap terbuka. Latar Transfer Bank tidak menetapkan kelayakan pembatalan.

**Menunggu keputusan pengguna** · Pilih revisi, tunda, izinkan T1 saja atau izinkan T1–T3 untuk pop-up lokal.
