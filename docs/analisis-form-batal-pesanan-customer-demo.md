# Customer · Form Batal Pesanan

**Menunggu persetujuan** · 23 Desember 2026 · 4 tahap · 12 kasus **Belum diuji**

![Halaman Batalkan Pesanan dengan lima pilihan alasan, catatan opsional, tombol kembali dan konfirmasi serta ringkasan pesanan di kanan](referensi-form-batal-pesanan-customer.svg)

[Buka SVG asli ukuran penuh, 1284 × 1148](referensi-form-batal-pesanan-customer.svg)

## Alur yang diusulkan

Dari **Pesanan Saya**, pelanggan membuka **Batalkan Pesanan**, memeriksa ID dan tagihan, memilih satu alasan, lalu menambahkan catatan bila perlu. **Kembali** membuang draf. **Ya, Batalkan Pesanan** menjalankan simulasi sekali dan menampilkan hasil untuk ID yang dipilih.

Ini halaman penuh dengan navigasi dan footer sendiri. [Rencana pop-up](analisis-pembatalan-pesanan-customer-demo.md) tetap terpisah. Usulannya cukup satu konfirmasi di formulir. Jika pop-up dipakai sebagai pintu masuk, aksi lanjut di sana hanya membuka formulir. Pembatalan baru terjadi ketika formulir dikirim.

### Kapan pembatalan tersedia?

| Sumber | Temuan | Dampak pada demo |
| --- | --- | --- |
| SVG | Pembatalan gratis jika pembayaran belum dilakukan atau dikonfirmasi **atau** sebelum mitra berangkat. Contoh berstatus Menunggu Pembayaran | Gunakan contoh visual tersendiri dengan dua kondisi eksplisit, belum bayar dan mitra belum berangkat |
| [Kebijakan aplikasi](../src/customer/CustomerPolicy.vue), bagian 3 | Pembatalan gratis disebut selama mitra belum berangkat | Belum ada keterangan tentang biaya atau hak pembatalan setelah berangkat. Jangan mengarang biaya |
| [Alur Mitra](../src/partner/workflow.js) dan [panduan Customer](dashboard-customer.md) | Status payment terjadi setelah penjemputan, penimbangan dan persetujuan harga | Status belum bayar saja tidak membuktikan bahwa mitra belum berangkat |

**Usulan sementara** untuk data aplikasi adalah membuka simulasi bagi pesanan requested atau accepted yang belum dibayar dan belum berangkat. Kecualikan tawaran yang ditolak dan sedang ditangani Admin sampai alurnya disepakati. Untuk pickup, review, payment, paid dan tahap sesudahnya, tampilkan keterangan bahwa pembatalan pada tahap ini belum tersedia dalam demo. Gunakan pengantar yang sesuai dengan batas tersebut. Pemakaian aturan “atau” dari desain untuk semua status masih memerlukan keputusan pengguna.

## Sumber dan kondisi awal

- Satu lampiran SVG pengguna tanpa versi atau pratinjau terpisah. Tidak terlihat keadaan sukses, gagal, pemuatan atau layar seluler. Teks dibaca dari kontur. Nomor contoh dan identitas dalam gambar tidak dijadikan data aplikasi.
- Ukuran 1284 × 1148 dan `viewBox="0 0 1284 1148"`. Latar 1280 × 1147 ditranslasi (2,1). Posisi berikut sudah dikurangi offset untuk pembanding desktop lebar CSS 1280 pada zoom 100%. Tinggi mengikuti isi. Ada 3 grup, 58 path, 33 rect, 6 mask dan 3 filter. Avatar 35 × 35 memakai pola dengan transformasi matriks dan JPEG internal 132 × 72. Tidak ditemukan gambar eksternal.
- Font tidak tercantum. Gunakan Plus Jakarta Sans Variable dari `src/design/mitra.css`. Latar #FAF8FF, kartu putih radius 12 dengan garis #BFC7D2, radio terpilih #006194, tombol merah #BA1A1A dan kotak informasi #E5FFFC. Gunakan ikon Lucide lingkaran silang, tempat sampah bersilang atau padanan terdekat, serta informasi.
- Revisi `fcdf8aa`. Saat mulai terdapat 12 berkas lokal belum dilacak Git berupa enam pasangan analisis dan SVG untuk beranda, buat pesanan, detail penjemputan, QRIS, transfer dan pop-up. [QRIS](analisis-konfirmasi-pembayaran-qris-customer-demo.md) serta [Transfer Bank](analisis-konfirmasi-pembayaran-transfer-bank-customer-demo.md) masih rencana. Halaman ini dapat didemokan tanpa menerapkan keduanya.
- [Manifes](../package.json) dan `vite.config.js` menunjukkan satu aplikasi JavaScript Vue 3.5 dengan Vue Router 4, Vite 8 dan Playwright Core. Tidak ditemukan workflow di `.github/workflows`. [Router](../src/main.js) memakai createWebHistory dan beforeEach per peran. [CustomerHome](../src/customer/CustomerHome.vue) masih memakai dialog untuk detail pesanan.

## Matriks kebutuhan

Komponen tanpa prefiks berada di [src/customer](../src/customer). CustomerCancelOrder.vue dan useCancellationDemo.js merupakan usulan baru. Pencarian di src/main.js, src/customer, src/orders.js dan src/useOrders.js belum menemukan rute form batal, daftar alasan maupun status pembatalan oleh Customer.

| ID | Elemen atau aksi | Bukti desain | Lokasi kode dan simbol | Selisih dan keputusan | Tahap |
| --- | --- | --- | --- | --- | --- |
| K1 | Akses dan navigasi | Header 64, Beranda › Pesanan Saya › Batalkan Pesanan, judul, footer empat tujuan | src/main.js routes, AccountLayout.vue links, CustomerHeader.vue slot account | Tambah /customer/pesanan/:id/batal. Gunakan navigasi akun tanpa jejak profil atau tombol buat tambahan. Pertahankan parameter demo | T1 |
| K2 | ID dan kelayakan | Pengantar pembatalan gratis dan badge Menunggu Pembayaran | CustomerHome.vue selectedOrder dan customerStatus, src/orders.js orderStates, CustomerPolicy.vue bagian 3 | Buka dari detail ID terkait, periksa status saat masuk dan kirim. Tampilkan keadaan tidak tersedia bila ID hilang atau tidak layak | T1 |
| K3 | Panel alasan | Panel (32,244) 800 × 756, kotak ikon 44 × 44 warna #FFDAD6, judul dan pengantar | account.css .account-card, CustomerAddressForm.vue form | Pakai gaya kartu dan tambah struktur formulir khusus. Ikon silang di judul bersifat dekoratif | T2 |
| K4 | Pilihan tunggal | Lima baris 734 × 56, sela 12, radio pertama terpilih | CustomerHome.vue rating-options dan input radio | Tambah fieldset dengan legend, label seluruh baris dapat diklik. Pilih alasan pertama saat mulai, tolak nilai kosong atau tak dikenal | T2 |
| K5 | Catatan Tambahan (Opsional) | Textarea sekitar 734 × 114 di y 756 | CustomerAddressForm.vue draft dan textarea, useCustomerProfile.js focusError | Pakai pola draf lokal. Boleh kosong termasuk ketika memilih Lainnya. Pertahankan teks saat alasan berubah dan jangan menyimpan ke profil | T2 |
| K6 | Ringkasan dan peringatan | Panel (864,244) 384 × 495,38. ID, status, layanan, jadwal, alamat, total dan informasi pembatalan permanen | src/orders.js serviceName, money, formatDate, CustomerHome.vue order-details | Ambil snapshot contoh atau pesanan sesuai ID. Labeli estimasi ketika total belum final. Jelaskan bahwa pesanan tidak dapat dipulihkan dan pelanggan bisa membuat pesanan baru | T2 |
| K7 | Kembali dan konfirmasi | Tombol putih sekitar 106 × 48 dan merah 221 × 48 di y 919, sela 12 | CustomerAddressForm.vue, DeleteAddressDialog.vue closing, useCustomerProfile.js useDemoFailure | Kembali tanpa submit. Kunci pengiriman berulang. Sediakan kegagalan sekali dan coba lagi tanpa kehilangan masukan | T3 |
| K8 | Hasil dan status berubah | Tidak ada layar hasil di SVG | src/useOrders.js refresh dan transition, CustomerHome.vue activeOrders, src/operations/AdminHome.vue needsAttention | Usulkan hasil lokal dengan ID dan pesan sukses. Jangan gunakan declined yang berarti penolakan Mitra. Tunda penambahan status bersama sampai alur disetujui | T3 |
| K9 | Responsif dan keyboard | Desktop 1216, margin 32 dan sela kolom 32 | customer.css media 1023 dan 690, AccountLayout.vue title | Usulkan satu kolom di bawah 1024, ringkasan sebelum alasan dan tombol bertumpuk jika sempit. Pertahankan urutan fokus yang logis | T4 |

### Lima alasan sesuai urutan SVG

1. Ingin mengubah jadwal atau alamat penjemputan
2. Ingin mengganti metode pembayaran
3. Salah memilih jenis layanan setrika
4. Berubah pikiran / tidak jadi memesan
5. Lainnya

Alasan adalah masukan untuk pembatalan. Memilih alasan pertama atau kedua tidak mengubah jadwal, alamat atau metode pembayaran.

## Simulasi lokal dan cara mengulang

1. Masuk sebagai Customer demo. Pada /customer#pesanan-aktif buka detail RPH-1047 berstatus requested, lalu pilih Batalkan Pesanan. Baca ID dari rute dan gunakan sumber pesanan yang sama dengan beranda. Tanpa ID cocok, sembunyikan data dan tombol kirim. Jangan mengambil pesanan pertama sebagai pengganti.
2. Untuk pembanding visual gunakan contoh terisolasi #RPN-1043, Menunggu Pembayaran, belum berangkat, Reguler 5 kg × Rp6.000, total Rp36.000, 19 Desember 2026 pukul 08.00–11.00 WIB dan Jl. Contoh 1. Angka total mengikuti desain. Selisih Rp6.000 tidak dirinci dalam SVG ini. Jangan mengaitkan contoh itu dengan RPH-1043 yang berstatus ironing di kode. Untuk data aplikasi gunakan tarif tersimpan. RPH-1047 memiliki estimasi 3 kg × Rp7.000 ditambah Rp10.000 antar-jemput, total estimasi Rp31.000.
3. Mulai dengan pilihan pertama dan catatan kosong. Saat berpindah alasan, pertahankan catatan. Contoh masukan “Jadwal berubah”. Pangkas spasi luar ketika dikirim. Kembali atau Pesanan Saya menuju daftar tanpa perubahan. Beranda menuju /customer, Bantuan mengikuti aksi=help, avatar membuka profil atau keluar, footer mengulang navigasi dan membuka syarat melalui doc=terms. Keluar dari formulir membuang draf.
4. Ya, Batalkan Pesanan memvalidasi pilihan, ID dan kelayakan terbaru. Tampilkan “Membatalkan…” selama proses. Gunakan pola useDemoFailure dengan usulan `?gagal=batal` untuk menggagalkan percobaan pertama sebelum mengubah hasil. Umumkan kesalahan melalui role=alert, pertahankan draf dan aktifkan coba lagi. Jika status berubah menjadi pickup saat menunggu, batalkan pengiriman dan tawarkan kembali. Abaikan hasil tertunda setelah pengguna meninggalkan halaman.
5. Setelah sukses, catat satu hasil simulasi berisi ID, alasan dan catatan di memori sesi Customer. Tampilkan “Pesanan #RPH-1047 dibatalkan dalam demo” dan fokuskan pesan. Untuk sesi ini keluarkan ID itu dari daftar aktif dan ringkasan Customer, cegah pengiriman ulang lewat URL lama, dan jangan masukkan ke daftar selesai yang dapat diberi rating. Usulan ini tidak mengubah pesanan bersama di [useOrders](../src/useOrders.js), sehingga tab Mitra dan Admin tetap menampilkan data awal. Jelaskan batas tersebut di demo.
6. Selama navigasi dalam tab, hasil tetap terlihat melalui penanda sesi. Refresh atau keluar menghapus draf dan penanda simulasi. Pesanan sumber kembali mengikuti localStorage. Ulangi dari konteks browser bersih dengan data fiktif untuk hasil deterministik. Jangan menghapus penyimpanan pengguna. Tidak ada API, pesan, refund, transaksi, pembatalan operasional atau perubahan backend.

## Tahap setelah izin

| Tahap | ID kebutuhan | Tujuan dan batas | Prasyarat | Berkas atau modul terdampak | Hasil dan kriteria selesai |
| --- | --- | --- | --- | --- | --- |
| T1 | K1, K2 | Akses formulir, ID dan aturan kelayakan | Izin dan keputusan status | src/main.js, CustomerHome, CustomerCancelOrder | Akses berperan Customer, data sesuai ID, kasus terblokir tidak bisa dikirim |
| T2 | K3, K4, K5, K6 | Dua panel, alasan, catatan dan data ringkas | T1 dan contoh visual terisolasi | CustomerCancelOrder dan gaya lokal | Lima alasan eksklusif, catatan opsional dan nominal sesuai sumber |
| T3 | K7, K8 | Simulasi kembali, sukses, gagal dan konflik status | T2 dan keputusan batas sesi | useCancellationDemo, CustomerCancelOrder, CustomerHome | Maksimal satu hasil per ID, tanpa mutasi data bersama |
| T4 | K9 | Aksesibilitas, responsivitas dan regresi | T3 | Gaya formulir, tests/e2e | Formulir terjangkau pada semua viewport dan alur dapat diulang |

## Rencana uji

Sebelum menguji setiap tahap, buat laporan unik di `docs/testing/form-batal-pesanan-customer/` dari [templat](testing/template.md) dan perbarui [indeks sesuai standar](testing/README.md). Isi skenario, prasyarat, langkah dan ekspektasi dahulu. Semua kasus berikut usulan. Gunakan Windows, Node 22.12+, Chrome atau Edge lokal dan Playwright Core atau langkah manual melalui `npm.cmd run dev`. Pastikan Node tersedia karena sebelumnya belum dikenali di PATH.

Bandingkan screenshot halaman penuh pada viewport simulasi 1280 × 900, zoom 100%, dengan SVG setelah koreksi offset. Toleransi usulan ±2 CSS px untuk ukuran utama pada data pendek. Catat penyesuaian teks kebijakan. Pantau jaringan dan perubahan data pada setiap kasus. Harus ada nol permintaan eksternal dan nol penulisan oleh formulir ke pesanan bersama.

| Tahap | ID uji | Kondisi awal dan data fiktif | Langkah atau perintah | Ekspektasi terukur | Bukti yang akan dikumpulkan | Status |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | U01 | Tamu lalu Customer standar | Buka URL langsung, masuk dan buka RPH-1047 dari detail, periksa navigasi | Tamu menuju login, ID sama di rute dan panel, jejak kembali ke daftar | URL dan screenshot | Belum diuji |
| T1 | U02 | ID salah, pickup, payment aktual dan paid | Buka tiap rute, ulang untuk ID standar di demo=kosong yang bersih | Tanpa aksi kirim, tanpa penggantian pesanan, data tidak bocor dari mode standar | Lima keadaan | Belum diuji |
| T2 | U03 | Contoh visual RPN-1043, desktop | Ukur panel, pilihan, textarea dan tombol | Panel 800 dan 384, sela 32, lima baris 56, tombol tinggi 48, total Rp36.000 | Screenshot dan ukuran DOM | Belum diuji |
| T2 | U04 | Pilihan awal dan teks “Jadwal berubah” | Klik seluruh baris bergantian, gunakan panah, pilih Lainnya dan kosongkan catatan | Satu pilihan aktif setiap saat, teks tetap sampai dihapus, catatan kosong valid | Status radio dan teks | Belum diuji |
| T2 | U05 | RPH-1047 dan contoh dengan data tidak lengkap | Bandingkan estimasi, alamat serta jadwal dengan detail asal | Rp31.000 berlabel estimasi, jadwal WIB, data hilang tanpa undefined atau alamat lain | Kedua tampilan | Belum diuji |
| T3 | U06 | Draf berisi alasan kedua | Klik Kembali, buka lagi, lalu kirim Lainnya tanpa catatan dengan klik ganda | Kembali tidak mengubah pesanan. Draf baru kembali awal. Satu sukses, ID hilang dari aktif dan tidak dapat dinilai | Sebelum, sesudah dan jumlah hasil | Belum diuji |
| T3 | U07 | gagal=batal, alasan ketiga dan catatan | Kirim, periksa pesan lalu ulangi | Gagal pertama nol hasil, masukan tetap, percobaan ulang satu hasil sesuai ID | Pesan dan data fiktif | Belum diuji |
| T3 | U08 | Contoh accepted dan aksi ditunda | Simulasikan perubahan ke pickup sebelum selesai. Ulang dengan meninggalkan halaman | Nol hasil sukses pada kedua percobaan, pemberitahuan konflik bila masih di halaman | Urutan status | Belum diuji |
| T3 | U09 | Setelah sukses lokal | Buka URL lama, periksa tab Mitra dan Admin, refresh Customer dan ulang U06 | URL lama tidak dapat mengirim lagi sebelum reset, data bersama tetap, setelah refresh demo dapat diulang | Tiga tampilan dan log penyimpanan tersaring | Belum diuji |
| T4 | U10 | 1023 × 768, 390 × 844 dan 320 × 667 | Gunakan alamat dan alasan panjang, gulir hingga tombol | Semua teks utuh, satu kolom, lebar dokumen tidak melebihi viewport | Screenshot tiap ukuran | Belum diuji |
| T4 | U11 | Keyboard saja | Tab, Shift+Tab, panah, Spasi, Enter di textarea dan aktivasi Kembali | Fokus terlihat, Enter pada textarea membuat baris baru, tidak ada kirim tidak sengaja | Urutan fokus | Belum diuji |
| T4 | U12 | Konteks bersih, direktori bukti baru | Jalankan npm.cmd run build dan node tests/e2e/customer-dashboard.mjs 3. Buka dialog hapus alamat lalu Escape | Kode keluar 0, prioritas kartu dan pembayaran tetap bekerja, alamat tidak berubah | Keluaran tersaring dan screenshot | Belum diuji |

Perintah tersedia di manifes dan [skrip dashboard](../tests/e2e/customer-dashboard.mjs) yang menjalankan Vite sendiri. Arahkan DASHBOARD_EVIDENCE ke folder baru. Simpan bukti tiap ID di `docs/testing/form-batal-pesanan-customer/bukti/<tahap>/`. Catat waktu, penguji, revisi, perubahan lokal, lingkungan aktual, hasil dan status. Tampilkan gambar langsung di laporan dan sertakan keluaran tersaring. Pertahankan kegagalan, hambatan dan uji ulang. Perbarui indeks dan tautkan laporan setelah pelaksanaan.

## Risiko dan keputusan terbuka

- Konfirmasi cakupan pembatalan gratis. Perbedaan paling penting adalah pesanan belum dibayar ketika Mitra sudah berangkat. Penjelasan di aplikasi dan aturan formulir harus konsisten.
- Tentukan apakah formulir langsung dibuka dari detail atau didahului pop-up. Hindari dua konfirmasi final untuk satu tindakan.
- Usulan demo memakai memori sesi Customer. Pembatalan permanen lintas peran memerlukan status baru dan penyesuaian filter di CustomerHome.vue, src/partner/PartnerHome.vue serta src/operations/AdminHome.vue. Pemakaian declined akan keliru mengarahkan pesanan ke penawaran ulang. Integrasi tersebut ditunda.

**Menunggu keputusan pengguna** · Pilih revisi, tunda, izinkan T1 saja atau izinkan T1–T4.
