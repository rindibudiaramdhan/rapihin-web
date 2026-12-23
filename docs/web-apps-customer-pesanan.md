# Web Apps Customer - Pesanan

**Demo lokal · P01–P12 lulus** · 23 Desember 2026 · Basis implementasi `f705e09` dengan perubahan lokal

**10 desain · 12 tahap pengerjaan · 120 kasus uji asal · 12 pemeriksaan integrasi.** [Indeks hasil dan bukti per tahap](testing/web-apps-customer-pesanan/README.md) · [Uji ulang alur demo](testing/web-apps-customer-pesanan/P13.md). Status dalam analisis desain mencerminkan kondisi saat perencanaan. Gunakan P01–P12 untuk menentukan lingkup pekerjaan. Nomor T dan U di tiap analisis hanya berlaku untuk layar terkait.

## Acuan desain

Buka judul layar untuk melihat desain dan tautan analisisnya. SVG asli tetap berada di folder ini. Acuan menunjukkan desktop dengan lebar halaman 1280 dalam kanvas 1284, offset (2,1). Ukuran seluler adalah usulan. D04 hanya memperlihatkan latar beropasitas 50%. Bentuk dialognya masih perlu persetujuan.

<details>
<summary>D01 · Beranda dan Pesanan Saya</summary>

![Beranda dan Pesanan Saya](referensi-beranda-customer.svg)

[Buka SVG ukuran penuh](referensi-beranda-customer.svg) · [Analisis, matriks kebutuhan dan uji layar](analisis-beranda-customer-demo.md)

</details>

<details>
<summary>D02 · Buat Pesanan</summary>

![Buat Pesanan](referensi-buat-pesanan-customer.svg)

[Buka SVG ukuran penuh](referensi-buat-pesanan-customer.svg) · [Analisis, matriks kebutuhan dan uji layar](analisis-buat-pesanan-customer-demo.md)

</details>

<details>
<summary>D03 · Detail Pesanan · Mitra Dalam Perjalanan</summary>

![Detail Pesanan · Mitra Dalam Perjalanan](referensi-detail-pesanan-customer-penjemputan.svg)

[Buka SVG ukuran penuh](referensi-detail-pesanan-customer-penjemputan.svg) · [Analisis, matriks kebutuhan dan uji layar](analisis-detail-pesanan-customer-penjemputan-demo.md)

</details>

<details>
<summary>D04 · Pop-up pembatalan · hanya latar tersedia</summary>

![Pop-up pembatalan · hanya latar tersedia](referensi-pembatalan-pesanan-customer-latar.svg)

[Buka SVG ukuran penuh](referensi-pembatalan-pesanan-customer-latar.svg) · [Analisis, matriks kebutuhan dan uji layar](analisis-pembatalan-pesanan-customer-demo.md)

</details>

<details>
<summary>D05 · Form Batal Pesanan</summary>

![Form Batal Pesanan](referensi-form-batal-pesanan-customer.svg)

[Buka SVG ukuran penuh](referensi-form-batal-pesanan-customer.svg) · [Analisis, matriks kebutuhan dan uji layar](analisis-form-batal-pesanan-customer-demo.md)

</details>

<details>
<summary>D06 · Konfirmasi QRIS</summary>

![Konfirmasi QRIS](referensi-konfirmasi-pembayaran-qris-customer.svg)

[Buka SVG ukuran penuh](referensi-konfirmasi-pembayaran-qris-customer.svg) · [Analisis, matriks kebutuhan dan uji layar](analisis-konfirmasi-pembayaran-qris-customer-demo.md)

</details>

<details>
<summary>D07 · Konfirmasi Transfer Bank</summary>

![Konfirmasi Transfer Bank](referensi-konfirmasi-pembayaran-transfer-bank-customer.svg)

[Buka SVG ukuran penuh](referensi-konfirmasi-pembayaran-transfer-bank-customer.svg) · [Analisis, matriks kebutuhan dan uji layar](analisis-konfirmasi-pembayaran-transfer-bank-customer-demo.md)

</details>

<details>
<summary>D08 · Pembayaran Gagal</summary>

![Pembayaran Gagal](referensi-pembayaran-gagal-customer.svg)

[Buka SVG ukuran penuh](referensi-pembayaran-gagal-customer.svg) · [Analisis, matriks kebutuhan dan uji layar](analisis-pembayaran-gagal-customer-demo.md)

</details>

<details>
<summary>D09 · Pembayaran Berhasil</summary>

![Pembayaran Berhasil](referensi-pembayaran-berhasil-customer.svg)

[Buka SVG ukuran penuh](referensi-pembayaran-berhasil-customer.svg) · [Analisis, matriks kebutuhan dan uji layar](analisis-pembayaran-berhasil-customer-demo.md)

</details>

<details>
<summary>D10 · Struk Pembayaran</summary>

![Struk Pembayaran](referensi-struk-pembayaran-customer.svg)

[Buka SVG ukuran penuh](referensi-struk-pembayaran-customer.svg) · [Analisis, matriks kebutuhan dan uji layar](analisis-struk-pembayaran-customer-demo.md)

</details>

## Urutan demo untuk pelanggan

1. **Pesan** — Beranda → Buat Pesanan → Pesanan Saya. Pilih layanan, jumlah, pewangi, foto, alamat, jadwal dan preferensi pembayaran. Periksa estimasi lalu buat satu pesanan.
2. **Batalkan bila perlu** — Sebelum Mitra berangkat, buka detail → Batalkan Pesanan → pop-up → formulir alasan. Pertahankan pesanan atau konfirmasi sekali pada formulir. Cabang ini berakhir tanpa pembayaran.
3. **Lacak dan setujui** — Jika pesanan diteruskan, Mitra mulai menjemput. Pelanggan membuka Lacak → Mitra Dalam Perjalanan. Setelah penimbangan, pelanggan dapat meminta tinjau ulang atau menyetujui harga final.
4. **Bayar** — Pilih QRIS atau Transfer Bank. Simulasikan kegagalan, pilih metode yang sama atau berbeda, lalu konfirmasi lagi. Bila sesi kedaluwarsa, perbarui sesi sebelum mengulang.
5. **Periksa hasil** — Pembayaran Berhasil → Lihat Struk Pembayaran → Cetak atau simpan PDF → Kembali ke Pesanan. Lanjutkan simulasi Mitra sampai serah terima. Periksa riwayat, rating sekali dan Pesan Lagi.

## Dasar rencana

Saat pemeriksaan awal, status Git bersih. Sepuluh analisis mengacu pada `fcdf8aa`. Perbandingan dengan `263660c` tidak menunjukkan perubahan di src, tests atau package.json. [Panduan Customer](dashboard-customer.md) menjelaskan perilaku yang sudah tersedia. Desain dan usulan sebelumnya belum menjadi bukti implementasi.

[Manifes](../package.json) dan vite.config.js menunjukkan satu aplikasi JavaScript Vue 3.5, Vue Router 4, Vite 8 serta Playwright Core. Tidak ditemukan alur CI di .github/workflows. [Router](../src/main.js) menjaga peran. [CustomerHome](../src/customer/CustomerHome.vue) memakai halaman khusus untuk membuat dan membayar pesanan serta dialog untuk meninjau harga. [Data pesanan](../src/orders.js) dan [useOrders](../src/useOrders.js) dipakai bersama oleh Customer, Mitra dan Admin. Profil, alamat, login dan kebijakan yang sudah ada masuk pengujian regresi.

## Keputusan lintas layar untuk demo

| ID | Perbedaan yang perlu disepakati | Pilihan untuk demo terpadu |
| --- | --- | --- |
| A1 | SVG pembayaran mendahului penjemputan. Aplikasi menagih sesudah penimbangan | Ikuti urutan aplikasi. Pilihan di formulir hanya preferensi. Gunakan harga final pada pembayaran, hasil dan struk. Sesuaikan teks yang masih menjanjikan penjemputan |
| A2 | Tarif, nomor dan satuan bervariasi | Pertahankan ID RPH, Reguler Rp7.000/kg, antar-jemput Rp10.000 dan minimum tagihan 1 kg. Tambah Hanger Rp8.000/kg dan Sensitif Rp15.000/potong dengan jumlah bulat. Pertahankan pembacaan linen lama dan jangan kenakan biaya tambahan dari contoh SVG |
| A3 | Form pesan tidak menampilkan tanggal, total atau kirim. Foto sebelumnya opsional | Pertahankan tanggal, estimasi dan tombol Buat Pesanan. Wajibkan satu foto fiktif sesuai tanda bintang. Gunakan slot 08–11, 13–16 dan 16–19 WIB. Pesan Lagi membuat draf baru tanpa foto, alamat, pembayaran atau rating lama |
| A4 | D03 bergambar Sedang Disetrika. Permintaan pengguna menyebut Mitra Dalam Perjalanan | Gunakan label pickup ketika Mitra berangkat menjemput. Aktifkan langkah kedua, tampilkan estimasi dan nonaktifkan struk. Pertahankan dialog status lain termasuk pengantaran balik |
| A5 | D04 dan D05 sama-sama mengusulkan konfirmasi. SVG dan kebijakan berbeda soal batas pembatalan | Pop-up hanya melanjutkan ke form. Gunakan satu aksi final pada form. Batasi ke requested tanpa penolakan atau accepted sebelum keberangkatan dan sebelum bayar. Pada halaman bayar gunakan Kembali ke Pesanan Saya |
| A6 | Rencana per layar memakai pembatalan lokal yang hilang saat refresh | Untuk demo lintas tab, usulkan status lokal cancelled tersimpan bersama pesanan. Keluarkan dari aktif, tugas Mitra dan penawaran ulang Admin. Tampilkan sebagai Dibatalkan di riwayat tanpa rating, tagihan atau struk. Jangan gunakan declined yang berarti Mitra menolak |
| A7 | Rencana QRIS menyebut VA dalam dialog. D07 menampilkan halaman penuh | Dua halaman dengan pemilih metode, nominal dan tenggat bersama 15 menit per pesanan. Ganti metode dan refresh tidak memperpanjang waktu. Gagal tetap payment, sukses paid sekali |
| A8 | D09 mengusulkan PNG langsung. D10 menampilkan halaman struk | Lihat Struk membuka halaman. Unduh PDF / Cetak Struk membuka dialog browser dengan Simpan sebagai PDF bila tersedia. Beri tanda DEMO, hilangkan kontak dan alamat dari cetakan. Tidak ada unduhan PNG struk terpisah |

Implementasi demo menggunakan A1–A8 sebagai asumsi kerja. Pembatalan A6 tersimpan di browser dan diperiksa lintas tab. Panel D04 mengikuti rancangan usulan karena SVG hanya memuat latar.

## Tahapan pengerjaan

P01–P04 menghasilkan alur pesan dan lacak. P05–P06 melengkapi cabang pembatalan. P07–P11 melengkapi pembayaran hingga struk. P12 memeriksa seluruh perjalanan. Nomor menunjukkan urutan yang disarankan. Kolom prasyarat menunjukkan ketergantungan teknis.

| Tahap | ID kebutuhan | Tujuan dan batas | Prasyarat | Berkas atau modul terdampak | Hasil dan kriteria selesai |
| --- | --- | --- | --- | --- | --- |
| P01 · Dasar pesanan | A1–A8 | Tetapkan skema ID, status, satuan, biaya, waktu WIB, navigasi, data uji dan reset. Rekam kondisi awal | Izin dan keputusan yang memengaruhi data | src/main.js, orders.js, useOrders.js, tests/e2e | Contoh lama terbaca, data uji terpisah dan perpindahan status terdokumentasi |
| P02 · Beranda | D01 | Gunakan kembali header, sapaan dan ringkasan. Tambah tiga kartu layanan, tabel gabungan, perluasan dan footer | P01 | CustomerHome, CustomerHero, CustomerActiveOrder, customer.css | Tiga baris awal, semua pesanan terjangkau, ID benar, detail dan rating tetap tersedia. Pesan Lagi terhubung ke draf di P03 |
| P03 · Buat Pesanan | D02, D01-K7 | Halaman lima bagian, alamat utama, lokasi dan kamera simulasi, validasi, jadwal, catatan, ringkasan, kirim dan pesan ulang | P01–P02, A2–A3 | CustomerHome, useCustomerProfile.js, orders.js, PartnerHome, PartnerIncome, OrderPrice | Satu ID requested per kirim valid. Estimasi konsisten dan jumlah potong tidak terbaca sebagai kg |
| P04 · Detail dan peninjauan | D03 | Lacak ID, lima langkah, informasi Mitra, simulasi kontak, peralihan ke review termasuk tinjau ulang | P02–P03, A4 | CustomerActiveOrder, OrderProgress, OrderActivity, partner/workflow.js | Aktivitas Mitra memperbarui tampilan. Hanya persetujuan final membuka payment |
| P05 · Pop-up | D04 | Periksa kelayakan, buka dialog, fokus Pertahankan Pesanan, Escape atau lanjut ke form | P02, A5 | Pola DeleteAddressDialog, komponen CancelOrderDialog usulan | Tutup atau lanjut tidak mengubah pesanan. Hasil lanjut membawa satu ID ke P06 |
| P06 · Form Batal | D05, D04-K4–K5 | Lima alasan, catatan opsional, ringkasan dan satu konfirmasi. Periksa status kembali sebelum menyimpan | P05, A5–A6 | CustomerHome, orders.js, useOrders.js, PartnerHome, operations/AdminHome | Kembali tidak mengubah data. Sukses menutup cabang pesanan. Jika Mitra sudah berangkat, tolak pengiriman lama |
| P07 · QRIS | D06 | Buat kerangka pembayaran bersama, ringkasan, tenggat, ilustrasi QR dan unduhan bertanda demo | P04, A1, A7 | CustomerHome, useOrders.js, modul pembayaran usulan | QR tanpa muatan transaksi, nominal cocok, waktu habis mengunci konfirmasi sampai diperbarui |
| P08 · Transfer Bank | D07, D06-K8 | Kartu BRI VA, salin kode fiktif, empat petunjuk dan perpindahan dua arah | P07 | Pemilih metode dan halaman transfer usulan | Hanya kode DEMO disalin atas klik. Saat ditolak tersedia seleksi manual. ID, nominal dan waktu tetap |
| P09 · Pembayaran Gagal | D08 | Rekam alasan dan waktu per percobaan, tiga saran, bantuan, coba lagi atau ganti metode | P07–P08 | CustomerHome, CustomerSupport, konteks percobaan per tab | Kegagalan tidak menghasilkan struk. Mitra tetap menunggu dan percobaan berikutnya meminta konfirmasi |
| P10 · Pembayaran Berhasil | D09 | Simpan rincian dan waktu saat transisi sukses, tampilkan metode, tiga langkah lanjutan dan akses lacak | P07–P08, A8 | useOrders.js, orders.js, halaman hasil usulan | Satu aktivitas paid, Mitra dapat mulai. Muat ulang tidak mengulang transaksi. P11 melengkapi tautan struk |
| P11 · Struk Pembayaran | D10, D09-K8 | Nomor stabil, rincian, total, cetak A4 dan kembali ke ID asal | P10 | Modul paymentReceipt.js dan CustomerReceipt usulan, gaya cetak | Total sama dengan hasil sukses dan tetap saat delivered. Catatan tidak valid tidak dapat dicetak |
| P12 · Integrasi dan regresi | D01–D10 | Ulang alur normal, batal, gagal dan pulih, cek aksesibilitas, lintas tab serta laporan | P01–P11 | tests/e2e, docs/testing | Setiap kasus punya hasil, bukti dan status. Perbaikan diuji ulang. Cakupan yang masih terhambat dinyatakan terbuka |

## Pemetaan kebutuhan dan uji asal

Setiap tautan memuat matriks kebutuhan, bukti SVG, selisih kode dan langkah uji rinci. Gunakan ID gabungan seperti D02-U05 agar nomor dari layar berbeda tidak tertukar. Tahap utama menangani seluruh cakupan layar kecuali bagian yang dilanjutkan pada tahap berikutnya sesuai tabel di atas.

| ID | Dokumen sumber | Kebutuhan | Tahap asal | Kasus asal | Tahap utama |
| --- | --- | --- | --- | --- | --- |
| D01 | [Beranda dan Pesanan Saya](analisis-beranda-customer-demo.md) | K1–K9 | T1–T4 | U01–U12 | P02 |
| D02 | [Buat Pesanan](analisis-buat-pesanan-customer-demo.md) | K1–K11 | T1–T5 | U01–U15 | P03 |
| D03 | [Detail Pesanan · Mitra Dalam Perjalanan](analisis-detail-pesanan-customer-penjemputan-demo.md) | K1–K8 | T1–T4 | U01–U12 | P04 |
| D04 | [Pop-up pembatalan · hanya latar tersedia](analisis-pembatalan-pesanan-customer-demo.md) | K1–K6 | T1–T3 | U01–U09 | P05 |
| D05 | [Form Batal Pesanan](analisis-form-batal-pesanan-customer-demo.md) | K1–K9 | T1–T4 | U01–U12 | P06 |
| D06 | [Konfirmasi QRIS](analisis-konfirmasi-pembayaran-qris-customer-demo.md) | K1–K10 | T1–T4 | U01–U12 | P07 |
| D07 | [Konfirmasi Transfer Bank](analisis-konfirmasi-pembayaran-transfer-bank-customer-demo.md) | K1–K10 | T1–T4 | U01–U12 | P08 |
| D08 | [Pembayaran Gagal](analisis-pembayaran-gagal-customer-demo.md) | K1–K10 | T1–T4 | U01–U12 | P09 |
| D09 | [Pembayaran Berhasil](analisis-pembayaran-berhasil-customer-demo.md) | K1–K10 | T1–T4 | U01–U12 | P10 |
| D10 | [Struk Pembayaran](analisis-struk-pembayaran-customer-demo.md) | K1–K8 | T1–T4 | U01–U12 | P11 |

### Penyesuaian kasus yang saling bertentangan

Pengujian mengikuti penyesuaian berikut. Pertahankan ID asal dan riwayat hasil. Jangan menghitung satu kasus dua kali karena melewati dua tahap.

- **D01 dan D02** — ubah pemeriksaan dialog buat menjadi navigasi halaman. Pertahankan validasi, biaya, akses dari akun dan jumlah ID. Dua opsi lama digantikan oleh tiga layanan baru untuk draf, sementara pesanan linen lama tetap terbaca.
- **D04 dan D05** — pindahkan kegagalan simpan dan pencegahan pengiriman ganda ke konfirmasi form. Uji pop-up memastikan klik lanjut hanya membuka satu formulir. Sesuai A6, refresh mempertahankan pembatalan dan tab lain ikut diperbarui. Reset dilakukan di konteks browser baru.
- **D06, D07 dan D08** — dialog memilih metode lalu membuka halaman yang sesuai. Kegagalan membuka halaman gagal. Tombol coba lagi mengembalikan pelanggan ke konfirmasi, tanpa membayar otomatis.
- **D09-U08 dan D10** — ganti ekspektasi unduhan PNG struk dengan navigasi ke struk, cetak PDF dan pemulihan saat cetak gagal. PNG ilustrasi QR pada D06 tetap terpisah.

## Data simulasi dan reset

Gunakan akun demo fiktif dalam konteks browser baru. Alur standar memakai dua tab Customer dan Mitra pada origin yang sama, tambah Admin untuk pembatalan. Untuk contoh visual terisolasi, ikuti pola seed [pengujian dashboard](../tests/e2e/customer-dashboard.mjs) dan /customer?demo=kosong. Jangan memakai data lokal pengguna untuk reset.

| Contoh | Kondisi awal | Hasil acuan |
| --- | --- | --- |
| RPH-1047 | requested, Mitra belum berangkat | Bisa masuk cabang batal. Perubahan ke pickup ketika form terbuka harus diperiksa ulang |
| RPH-1041 | pickup | Langkah kedua aktif, belum ada berat aktual dan belum ada struk |
| RPH-1048 | review, perkiraan 3 kg, aktual 4 kg | Rp31.000 → Rp38.000. Gagal tetap payment. Sukses satu kali paid |
| Pesanan baru | Rani Contoh, Jl. Contoh 1, foto pakaian fiktif, jadwal besok pagi | Reguler 5 kg Rp45.000, Hanger 5 kg Rp50.000 atau Sensitif 2 potong Rp40.000 |

Draf yang belum dikirim dan dialog hilang saat refresh. Pesanan tersimpan mengikuti localStorage. Tenggat absolut dan rincian pembayaran tidak dibuat ulang. Alasan percobaan gagal disimpan per tab dan dibersihkan setelah sukses atau keluar. Jika penyimpanan diblokir, tampilkan peringatan dan pertahankan data sementara selama navigasi di tab. Untuk mengulang, buat konteks baru, isi contoh lagi, kemudian ulangi alur dari awal. Gunakan pilihan gagal sekali sesuai pola useDemoFailure. Jangan kirim pesan, memakai GPS, menghubungi bank atau membuat transaksi nyata.

## Rencana uji integrasi per tahap

Sebelum pengujian, ikuti [standar dan indeks](testing/README.md). Salin [templat](testing/template.md) ke nama unik di `docs/testing/web-apps-customer-pesanan/` untuk tiap tahap. Isi skenario, prasyarat, langkah dan ekspektasi dahulu. Seluruh I01–I12 di bawah merupakan usulan lintas layar di luar 120 kasus asal. Catat bukti untuk keduanya, termasuk bila memakai satu rekaman yang sama.

Gunakan Windows, Node 22.12+, Chrome atau Edge lokal dan Playwright Core. Periksa ketersediaan Node sebelum memulai. Gunakan `npm.cmd run dev` untuk manual setelah izin. Bandingkan screenshot halaman penuh 1280 × 900 pada zoom 100% dengan D01–D10 setelah koreksi offset. Toleransi usulan ±2 CSS px untuk lebar dan sela acuan. Untuk D04 ukur hanya latar berdasarkan SVG dan panel berdasarkan usulan yang disetujui. Pantau jaringan setiap kasus. Target nol permintaan eksternal.

| Tahap | ID uji | Kondisi awal dan data fiktif | Langkah atau perintah | Ekspektasi terukur | Bukti yang akan dikumpulkan | Status |
| --- | --- | --- | --- | --- | --- | --- |
| P01 | I01 | Tamu, data standar dan konteks kosong | Buka /customer, masuk lalu bandingkan mode standar, kosong dan refresh | Tamu ke login, contoh standar terbaca, konteks kosong bersih memiliki nol pesanan, data lama tidak berubah | URL, jumlah dan layar awal | [Lulus](testing/web-apps-customer-pesanan/P01.md) |
| P02 | I02 | Satu aktif dan tiga selesai | Perluas, lipat, buka ID dan beri rating dua kali | Jumlah 3 → 4 → 3, ID sama, hanya satu rating tersimpan | Tabel dan detail | [Lulus](testing/web-apps-customer-pesanan/P02.md) |
| P03 | I03 | Tiga layanan, R1 dan K1 | Ganti layanan, coba foto rusak, lokasi gagal, lalu foto valid dan klik kirim dua kali. Buka Pesan Lagi | Tiga estimasi sesuai tabel, gagal tanpa ID, valid satu ID, draf ulang tidak membawa foto atau rating | Draf, validasi, daftar dan tab Mitra | [Lulus](testing/web-apps-customer-pesanan/P03.md) |
| P04 | I04 | Pesanan baru dua tab | Terima, mulai jemput, lacak, simulasikan kontak gagal lalu sukses, timbang, minta tinjau ulang dan setujui | Detail ID sama, tahap kedua saat pickup, tidak ada pesan eksternal, payment hanya setelah persetujuan | Status dua tab dan jaringan | [Lulus](testing/web-apps-customer-pesanan/P04.md) |
| P05 | I05 | RPH-1047 | Buka pop-up, Tab, Shift+Tab, Escape, ulang dan lanjutkan dua kali | Fokus kembali setelah Escape, satu form terbuka, nol pembatalan pada pop-up | Rekaman fokus dan ID | [Lulus](testing/web-apps-customer-pesanan/P05.md) |
| P06 | I06 | Tiga tab sebelum berangkat | Kirim gagal lalu ulang, refresh. Ulangi dari awal dengan keberangkatan sebelum kirim | Satu cancelled, nol tugas aktif atau penawaran ulang. Kasus pickup ditolak | Status Customer, Mitra dan Admin | [Lulus](testing/web-apps-customer-pesanan/P06.md) |
| P07 | I07 | RPH-1048 disetujui, jam simulasi | Periksa QR, gagalkan unduh lalu ulang. Refresh menit 5, majukan ke menit 15 | Rp38.000, satu PNG demo, 10:00 lalu 00:00 dan konfirmasi terkunci | QR, jam dan berkas | [Lulus](testing/web-apps-customer-pesanan/P07.md) |
| P08 | I08 | Sesi QR aktif | Pindah ke VA, tolak salin, coba lagi dan kembali ke QRIS | Hanya kode DEMO disalin saat berhasil, ID dan tagihan sama, tenggat tetap | Clipboard tiruan dan kedua layar | [Lulus](testing/web-apps-customer-pesanan/P08.md) |
| P09 | I09 | QRIS dan VA dalam konteks terpisah | Simulasikan koneksi gagal dan kedaluwarsa. Buka bantuan, pilih ulang atau ganti metode | Penyebab tepat, payment tetap, Mitra belum dapat mulai. Sesi kedaluwarsa perlu diperbarui | Layar gagal, jam dan tab Mitra | [Lulus](testing/web-apps-customer-pesanan/P09.md) |
| P10 | I10 | Dua tab Customer pada ID sama | Konfirmasi setelah gagal, klik ganda, ulang dari tab kedua dan refresh | Satu paid dan satu nomor struk, waktu tetap, Mitra dapat mulai | Aktivitas dan hasil kedua metode | [Lulus](testing/web-apps-customer-pesanan/P10.md) |
| P11 | I11 | Pembayaran berhasil dan satu gagal | Buka struk, gagalkan cetak, ulang ke PDF lokal, kembali ke ID awal. Akses ID gagal | PDF bertanda demo, nominal dan waktu sama, nol aktivitas baru serta nol struk untuk ID gagal | PDF, pratinjau dan detail | [Lulus](testing/web-apps-customer-pesanan/P11.md) |
| P12 | I12 | Konteks bersih, lalu penyimpanan diblokir | Ulang alur utama sampai delivered dan rating, cabang batal serta gagal. Jalankan regresi di bawah | Reset dapat diulang, peringatan saat penyimpanan gagal, tanpa gulir horizontal, seluruh perintah selesai dengan kode 0 | Galeri, keluaran dan rangkuman kasus | [Lulus](testing/web-apps-customer-pesanan/P12.md) |

### Regresi dan bukti

- Periksa 1023 × 768, 390 × 844 dan 320 × 667. Uji Tab, Shift+Tab, panah radio, Enter dan Escape. Fokus harus terlihat, dialog mengembalikan fokus dan teks panjang tidak menutup tombol.
- Setelah menyesuaikan selektor lama, jalankan `npm.cmd run build` dan `node tests/e2e/customer-dashboard.mjs 1`, ulangi dengan argumen 2 dan 3. Skrip dashboard membuka Vite sendiri. Jalankan `npm.cmd run test:mitra` dengan server lokal sesuai QA_URL. Perintah tersedia dalam manifes dan skrip. Cek juga [profil](../tests/e2e/customer-profile.mjs), [foto](../tests/e2e/customer-profile-photo.mjs), [alur pesanan](../tests/e2e/order-flow.mjs) dan [perjalanan lintas peran](../tests/e2e/journey.mjs).
- Gunakan direktori bukti baru untuk DASHBOARD_EVIDENCE, PROFILE_EVIDENCE dan QA_DIR. Simpan bukti per ID di `docs/testing/web-apps-customer-pesanan/bukti/<tahap>/`. Catat waktu, penguji, revisi aktual, perubahan lokal, lingkungan dan hasil. Tampilkan screenshot langsung di Markdown, sertakan keluaran tersaring serta tautan PDF fiktif. Pertahankan kegagalan awal, hambatan dan uji ulang. Perbarui indeks, tautkan laporan dan hitung hanya status terakhir setiap ID.

## Batas demo

- Gunakan sesi browser baru untuk mengulang dari data awal. Masuk sebagai Customer dan Mitra di dua tab pada alamat lokal yang sama. Buka tab Admin untuk memeriksa pembatalan.
- Kamera pakaian, lokasi, pesan, pembayaran, bank dan waktu kedaluwarsa dapat disimulasikan secara lokal. Saat penyimpanan ditolak, data sementara hanya berlaku di tab yang sama sampai dimuat ulang.
- localStorage tidak menjamin pembaruan atomik antartab. Aplikasi memeriksa status dan tagihan kembali saat menyimpan. Pengujian ini tidak membuktikan keamanan transaksi produksi.
- Dialog cetak akhir dan perangkat fisik bergantung pada lingkungan pengguna. Laporan memuat keluaran PDF Edge dan pemeriksaan isi PDF.
