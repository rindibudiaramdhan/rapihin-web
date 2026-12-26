# Chat Mitra × Customer · Rencana demo

![Chat dengan Mitra dari sisi Customer, percakapan di kiri dan ringkasan pesanan di kanan](referensi-chat-mitra-customer.svg)

[Buka desain ukuran penuh](referensi-chat-mitra-customer.svg)

**Demo lokal selesai · 26 Desember 2026 · 12/12 kasus lulus**

[Ringkasan dan bukti per tahap](testing/komunikasi/README.md) · [Uji ulang demo](testing/komunikasi/demo.md)

Pemetaan kode di bawah mencatat kondisi sebelum implementasi. Hasil dan perubahan setelah pengujian tercantum dalam laporan.

## Hubungan dengan Bantuan CS

Keduanya berelasi melalui navigasi dan konteks pesanan. Pada SVG, **Pesanan Saya** aktif. Breadcrumb melewati nomor pesanan, penerimanya Mitra dan ada tombol Lihat Detail Pesanan. Bantuan hanya muncul di header dan footer. Tidak terlihat tombol eskalasi, agen CS atau penerusan pesan.

| Jalur | Kondisi saat ini | Usulan demo |
| --- | --- | --- |
| Detail → Hubungi Mitra | CustomerTracking.vue:14,41,47 membuka dialog contact('Mitra') | Buka percakapan untuk satu pesanan penjemputan dengan Mitra yang sudah ditentukan |
| Detail → Hubungi CS | CustomerTracking.vue:37 memakai dialog sama dengan target CS | Pertahankan simulasi CS beserta kondisi gagal dan sukses |
| Chat → Bantuan | OrderLayout.vue:13 menuju /customer?aksi=help, CustomerHome.vue:39,261 membuka Bantuan pesanan | Gunakan tautan bersama. Jika [rencana Bantuan CS](analisis-bantuan-customer-demo.md) diterapkan, ikuti tujuan /customer/bantuan. Tanpa menyalin pesan, foto, nomor atau alamat |
| Bantuan → Chat via WhatsApp | Kartu di [desain CS](referensi-bantuan-customer.svg) masih rencana | Tetap simulasi kontak tim CS. Tidak membuka percakapan Mitra |

Chat dapat dikerjakan mandiri. Jika kedua fitur dikembangkan berdekatan, koordinasikan perubahan OrderLayout dan uji kedua jalur. Tidak perlu mengubah rencana CS untuk memulai chat.

## Acuan dan pemetaan

Satu SVG desktop pengguna tanpa nomor versi, diperiksa sebagai pratinjau statis. Layar Customer memperlihatkan pesanan #RPN-1043, Mitra online, tiga pesan dan kolom kosong. Tidak ada tampilan operator Mitra, seluler, gagal, foto terlampir atau percakapan kosong. Usulan mencakup Customer yang mengetik dan Mitra yang membalas otomatis. Panel Mitra interaktif memerlukan keputusan lingkup terpisah.

- Ukuran dan viewBox 1284 × 1025. Bidang 1280 × 1024 di translate(2 1). Pada lebar acuan CSS 1280, margin 32, panel chat sekitar 803 × 640, sela 24, ringkasan sekitar 389. Riwayat setinggi 434 unit SVG. Tinggi adaptif saat teks membesar.
- Latar #FAF8FF, panel putih, garis #BFC7D2, sudut 12, pesan keluar #16B8A6. Ada 8 grup, 6 mask, 7 filter, satu clipPath dan pola avatar JPEG tertanam dengan transformasi matriks. Referensi internal. Teks berupa outline, font belum pasti. Gunakan Plus Jakarta Sans, avatar dan ikon Lucide proyek untuk kamera, kirim, status, detail serta perisai. Periksa kontras teks putih pada toska.
- Revisi ae1dd06. Perubahan lokal sebelumnya pada README.md, docs/deploy-cloudflare.md, platform_setrika_prd_arsitektur.md, docs/rencana-neon.md serta dokumen dan SVG Bantuan Customer dibiarkan utuh. README.md dan package.json menunjukkan prototipe JavaScript Vue 3, Vue Router 4, Vite 8 dengan plugin Vue dan Playwright Core. Tidak ditemukan modul chat khusus di src/main.js, src/customer atau src/partner. Dashboard Mitra memiliki Detail Pesanan dan Bantuan Mitra tersendiri.

### Matriks kebutuhan

Lokasi relatif terhadap src/customer kecuali ditulis lengkap. Nama modul baru merupakan usulan.

| ID | Bukti dan interaksi | Kode aktif dan selisih | Keputusan | Tahap |
| --- | --- | --- | --- | --- |
| K1 | Pesanan Saya aktif, jejak nomor dan Lihat Detail Pesanan | src/main.js:24 dan CustomerTracking.vue:41 hanya detail dan dialog | Tambah /customer/pesanan/:id/chat dengan meta role customer dan orderPage. Ganti hanya aksi Mitra | T1 |
| K2 | Nama, Online, status, layanan, estimasi, jadwal, alamat dan imbauan keamanan | useOrderPage.js memilih ID, src/useOrders.js:41 menyegarkan data, CustomerTracking.vue:21,39–41 memeriksa pickup | Pakai data pesanan aktif, format dari src/orders.js dan status online simulasi. Tambah panel ringkasan | T1 |
| K3 | Hari Ini, tiga gelembung, jam WIB, centang ganda | OrderLayout.vue menyediakan kerangka tanpa riwayat | Tambah CustomerChat.vue dan riwayat lokal terpisah dari aktivitas pesanan | T2 |
| K4 | Tiga balasan cepat, input dan Kirim | CustomerTracking.vue:14 hanya menyimpan hasil dialog | Tambah useDemoChat.js untuk draf, status dan respons terjadwal | T2 |
| K5 | Ikon kamera | Tidak ada pemilih lampiran di CustomerTracking.vue | Tambah pratinjau foto contoh lokal, batal dan kirim | T3 |
| K6 | Bantuan, Buat Pesanan, profil dan footer | OrderLayout.vue links, slot crumb dan CustomerHeader.vue tersedia. tests/e2e/pesanan/P04.mjs:17,39,52 mengandalkan dialog Mitra | Pakai ulang layout, sesuaikan ekspektasi lama saat T1, periksa isolasi CS lagi saat T4 | T1, T4 |
| K7 | Panel berdampingan dan area gulir | customer.css dan OrderLayout dipakai lintas layar. Seluler tidak ditampilkan | Tambah gaya terbatas pada halaman chat dan navigasi keyboard | T4 |

## Skenario demo yang diusulkan

1. Masuk sebagai Customer. Siapkan dua pesanan fiktif A dan B berstatus pickup dengan Mitra berbeda. Contoh A memakai #RPN-1043, Budi Demo, Mitra A, Jl. Contoh 24, reguler 5 kg, 19 Desember 2026 pukul 08.00–11.00 WIB. Gunakan ID aktual data demo saat tersedia. Pertahankan query demo termasuk mode kosong. Tanpa Mitra, nonaktifkan tombol. ID hilang atau status di luar pickup menampilkan alasan dan tautan kembali tanpa isi chat.
2. Buka Hubungi Mitra. Tampilkan tiga pesan contoh tentang penjemputan, kesiapan pakaian dan estimasi tiba pada 08.20, 08.22 dan 08.23 WIB. Bentuk isi sesuai pesanan. Gunakan jam demo yang berlanjut dari 08.23. Nomor dan Lihat Detail Pesanan kembali ke detail yang sama. Pesanan Saya menuju daftar aktif. Buat Pesanan, profil, logout dan footer mengikuti layout.
3. “Sudah di mana, Pak?”, “Pakaian sudah siap” atau “Terima kasih” mengisi draf yang bisa diedit. Enter atau Kirim mengirim sekali, Shift+Enter membuat baris. Tolak spasi saja. Tampilkan teks sebagai teks biasa. Pada mode sukses, setelah 500 ms tampilkan centang ganda sebagai tanda terkirim simulasi, lalu satu balasan Mitra setelah 1 detik. Pada mode gagal, pertahankan gelembung gagal tanpa balasan. Coba lagi memakai ID pesan sama. Kunci kiriman ganda selama proses.
4. Kamera membuka pilihan foto pakaian fiktif bawaan. Batal mempertahankan draf. Kirim foto dengan atau tanpa teks mengikuti mode yang sama. Sediakan kontrol skenario sukses atau gagal di luar panel acuan, awal sukses. Tidak mengakses kamera, berkas pribadi, WhatsApp, API atau layanan pesan nyata.
5. Simpan riwayat dan draf dalam memori tab per sesi, mode demo, ID pesanan dan Mitra. Kembali dari detail memulihkan percakapan. Batalkan timer ketika berpindah, tandai kiriman tertunda sebagai dapat dicoba lagi. Jika pesanan hilang, berganti Mitra atau keluar dari pickup, sembunyikan riwayat lama dan hentikan pengiriman. Logout atau refresh membersihkan chat, tanpa mengubah localStorage pesanan. Buka kembali A untuk mengulang.
6. Pengiriman lintas perangkat, status online aktual, bukti dibaca, unggah berkas, notifikasi dan penerusan ke CS ditunda.

## Urutan prioritas gabungan

Utamakan satu percakapan lengkap dari Detail Pesanan sampai kembali ke pesanan yang sama. Bantuan umum sudah memiliki jalur sementara. Menyelesaikan seluruh CS lebih dulu tidak diperlukan untuk memperagakan chat. ID tahap tetap mengikuti dokumen masing-masing. Kolom urutan menentukan prioritas lintas fitur.

| Urutan | Tahap | Hasil yang perlu terlihat sebelum lanjut | Uji dalam rencana masing-masing |
| --- | --- | --- | --- |
| 1 | Chat T1 | Customer membuka chat Mitra yang benar dan kembali ke detail. Hubungi CS tetap membuka simulasi CS | U01–U03 |
| 2 | Chat T2 | Kirim teks, terima balasan, ulangi saat gagal dan pastikan percakapan terpisah per pesanan | U04–U07 |
| 3 | CS T1 | Semua menu Bantuan umum memakai tujuan yang sama, termasuk dari chat. URL lama tetap berfungsi | U1–U2 dan ulang Chat U03 |
| 4 | CS T2 | Kontak cepat dan FAQ dapat digunakan tanpa meneruskan percakapan Mitra | U3–U4 |
| 5 | CS T3 | Customer dapat menyampaikan kendala lewat formulir simulasi dan mencoba ulang | U5–U7 |
| 6 | CS T4 | Pastikan perubahan navigasi bersama aman di dashboard, profil dan pesanan | U8–U10 |
| 7 | Chat T3 | Tambahkan foto setelah mekanisme gagal dan coba lagi untuk teks stabil | U08–U09 |
| 8 | Chat T4 | Periksa tampilan akhir dan kedua jalur kontak setelah semua perubahan bersama | U10–U12 dan ulang CS U1 |

**Demo pertama yang disarankan selesai setelah urutan 2.** Bila hanya chat yang disetujui, lanjut langsung ke Chat T3 dan T4 dengan tujuan Bantuan lama. Untuk lingkup gabungan, tuntaskan CS sebelum foto karena kontak dan formulir melayani lebih banyak situasi kendala. Terapkan fokus keyboard dan tata letak seluler sejak setiap komponen dibuat. T4 memeriksa hasil akhirnya.

### Temuan yang memengaruhi urutan

- src/orders.js:83–85 memuat contoh 1041 berstatus pickup dan 1043 berstatus ironing. Jangan mengunci nomor dari SVG atau mengubah status data bawaan. Untuk U01 gunakan A dari tests/e2e/pesanan/P04.mjs:6–7 (RPH-1100, pickup, Mitra Dita Demo, 5 kg). Untuk U06 buat B fiktif RPH-1101 dengan Mitra berbeda. Contoh visual pada skenario 1 hanya untuk membandingkan tampilan. Gunakan orderPath(id, 'chat') melalui useOrderPage.link agar mode demo ikut terbawa.
- Pada T1 pisahkan pemeriksaan dialog CS dari navigasi Mitra di P04.mjs:17,39,52. Setelah masuk chat, kembali ke detail sebelum langkah timbang di tab Mitra. Perluas U03 dengan pengulangan alur I04, kasus penyimpanan gagal dan U09. Simpan bukti bahwa perubahan berat tetap terlihat di sisi Customer. Tanpa langkah kembali, pemeriksaan berikutnya berjalan pada layar yang salah.
- Pada T2 uji U07 sebelum menambah foto. Saat Mitra mencatat berat, status bisa berubah saat Customer masih mengetik. Tutup akses kirim segera setelah pickup berakhir. Belum ada keputusan untuk membuka chat pada tahap pengerjaan.

## Tahapan setelah izin

| Tahap | ID kebutuhan | Tujuan dan batas | Prasyarat | Berkas atau modul terdampak | Hasil dan kriteria selesai |
| --- | --- | --- | --- | --- | --- |
| T1 | K1, K2, K6 | Navigasi dan ringkasan tanpa kirim | Izin T1 | src/main.js, CustomerTracking.vue, CustomerChat.vue baru, OrderLayout.vue, P04.mjs | Akses sesuai peran dan pesanan, detail kembali benar, CS tetap berfungsi |
| T2 | K3, K4 | Percakapan teks lokal | T1 | CustomerChat.vue, useDemoChat.js baru | Draf, respons, gagal, ulang dan reset terisolasi |
| T3 | K5 | Foto contoh tanpa unggahan | T2 | CustomerChat.vue, aset contoh lokal | Batal, kirim dan ulang foto tanpa akses perangkat |
| T4 | K6, K7 | Responsif, aksesibilitas dan regresi | T1–T3 | Gaya lokal, P04.mjs, tests/e2e/customer-chat.mjs usulan | Bukti visual dan pemisahan chat dari CS lengkap |

## Rencana uji

Setelah izin, sebelum menguji setiap tahap buat laporan dari [templat](testing/template.md) mengikuti [standar dan indeks](testing/README.md). Tulis langkah dan ekspektasi dahulu. npm run dev dan npm run build tersedia di package.json. Gunakan Chromium dengan data A dan B di atas. Langkah berikut manual, otomasi chat masih usulan. Catat revisi, lingkungan, hasil aktual, status dan bukti tersanitasi. Tampilkan screenshot langsung di Markdown, simpan riwayat gagal, hambatan dan uji ulang per ID. Perbarui indeks dan tautkan laporan.

| Tahap | ID uji | Kondisi awal dan data fiktif | Langkah atau perintah | Ekspektasi terukur | Bukti yang akan dikumpulkan | Status |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | U01 | A aktif | Detail → Hubungi Mitra → Lihat Detail → chat → nomor | ID dan query tetap, empat data ringkasan cocok, kedua tautan kembali ke A | URL dan gambar | Lulus |
| T1 | U02 | Tamu, Mitra, Customer mode kosong, A tanpa Mitra | Buka URL langsung tiap kondisi dan cek tombol detail | Tamu ke login, Mitra ke dashboard sendiri, dua kondisi terakhir tanpa pesan atau kirim, tombol tanpa Mitra nonaktif | Gambar per kondisi | Lulus |
| T1 | U03 | A aktif | Ulangi skenario P04 U09 dengan jalur baru, coba CS gagal lalu sukses dan tutup | Hanya CS membuka dialog, fokus kembali, struk tetap terkunci | Gambar dan fokus DOM | Lulus |
| T2 | U04 | A sukses | Coba tiga pintasan, edit, Shift+Enter lalu Enter dua kali | Tiga pesan awal, satu kiriman tambahan, satu balasan, jam WIB dan centang sesuai urutan | Gambar dan hitungan | Lulus |
| T2 | U05 | A gagal | Kirim spasi lalu teks, ubah ke sukses dan coba lagi | Spasi ditolak, satu gagal tanpa balasan, ulang menghasilkan satu kiriman dan satu respons, nol request pesan | Gambar dan log jaringan | Lulus |
| T2 | U06 | A dan B | Kirim di A, kembali lewat detail, buka B lalu A, refresh dan ulang U04 | B bebas isi A, A pulih sebelum refresh, kembali tiga pesan setelah refresh dan alur terulang | Gambar per ID | Lulus |
| T2 | U07 | A sedang mengirim | Ganti status atau Mitra melalui data demo tab kedua, lalu logout dan masuk lagi | Tidak ada balasan lama pada penerima baru, tidak ada draf setelah logout | Gambar dan catatan waktu | Lulus |
| T3 | U08 | A dengan draf | Kamera, batal, pilih ulang lalu kirim dengan teks | Draf bertahan saat batal, satu foto terkirim, satu balasan, tanpa izin kamera atau unggahan | Gambar dan jaringan | Lulus |
| T3 | U09 | A gagal tanpa teks | Kirim foto, ubah ke sukses dan ulangi | Satu lampiran tanpa duplikat, nol permintaan eksternal pada kedua mode | Gambar dan jaringan | Lulus |
| T4 | U10 | Awal 1280×1024 | Bandingkan screenshot penuh terhadap bidang SVG tanpa offset ekspor | Panel 803×640, sela 24 dan ringkasan lebar 389 dengan toleransi 2 CSS px | Gambar dan ukuran DOM | Lulus |
| T4 | U11 | 900×900, 899×900, 390×844, 320×740 | Kirim teks panjang, Tab, Shift+Tab, Enter dan Escape pada pemilih foto | Di bawah 900 ringkasan di bawah chat, tanpa luapan horizontal, fokus terlihat dan kembali ke kamera, pesan terakhir terjangkau | Gambar dan lebar DOM | Lulus |
| T4 | U12 | A dengan pesan | npm run build, buka Bantuan atas dan bawah, cek profil, buat pesanan serta detail dan CS | Build keluar 0, tujuan sesuai versi Bantuan, nol isi chat di CS atau URL, alur lain tetap dapat dibuka | Keluaran, URL dan gambar | Lulus |

## Risiko dan keputusan terbuka

- Dialog Mitra dipakai beberapa kasus P04. Periksa semua pemanggil termasuk persiapan data. Hindari perubahan global pada layout dan kebocoran pesan saat ID berubah.
- Tentukan apakah simulasi balasan otomatis cukup atau perlu layar kedua untuk Mitra. Layar kedua belum tercakup acuan.
- Konfirmasi batas pickup, foto contoh, pintasan yang mengisi draf, reset saat refresh dan breakpoint 900. Eskalasi ke CS dengan nomor otomatis masih pilihan terpisah.


Implementasi mencakup sisi Customer, balasan otomatis dan foto contoh bawaan. Chat hanya aktif pada penjemputan dengan Mitra.
