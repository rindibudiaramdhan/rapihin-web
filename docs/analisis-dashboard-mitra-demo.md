# Dashboard Mitra · Rapiin Web App

![Dashboard desktop Mitra aktif dengan daftar pesanan, pendapatan, performa dan bantuan](referensi-dashboard-mitra-demo.svg)

[Buka SVG ukuran penuh tanpa foto avatar](referensi-dashboard-mitra-demo.svg)

**Menunggu persetujuan · 10 kasus belum diuji**

## Acuan dan temuan

Lampiran SVG pengguna, satu layar desktop tanpa nomor versi. Salinan menghilangkan JPEG avatar 76 × 76 beserta pola dan bidang fotonya karena asal foto belum terverifikasi. Bingkai avatar tetap ada. Tidak ada pratinjau terpisah. [Analisis terdahulu](analisis-dashboard-mitra.md) memakai kanvas berbeda dan menyebut header 74 px. Untuk demo ini gunakan geometri lampiran terbaru.

Kanvas dan viewBox 1291 × 1952 memuat bidang 1280 × 1951 yang digeser (2, 1). Gunakan lebar CSS 1280 sebagai pembanding, abaikan ruang ekspor dan biarkan tinggi mengikuti isi. Latar #FAF8FF, kartu putih bersudut 12, margin 32 dan celah 24 unit. Sembilan grup dengan bayangan dan delapan mask membentuk lapisan visual. Ikon dan tulisan berupa path tanpa teks yang dapat dicari. Font dan salinan label persis belum terkonfirmasi. Pemetaan fungsi mengikuti susunan kartu dan kode. Pertahankan Plus Jakarta Sans, ikon Lucide dan teks HTML yang dapat dibaca pembaca layar.

Revisi `cc84a9c`, Git bersih sebelum dokumentasi. Proyek rapih.in menggunakan JavaScript, Vue 3, Vue Router dan Vite 8 (package.json dan vite.config.js). Tidak ditemukan workflow di .github/workflows. Peta dashboards di src/main.js mengarahkan /mitra ke PartnerHome.vue. Cabang operasional memakai PartnerDashboard.vue dengan CSS scoped. Pertahankan cabang verifikasi dan pelatihan. Playwright Core melalui tests/e2e/mitra.mjs memanggil dashboardTests, orderFlowTests, incomeTests, transferTests dan journeyTests. [Laporan terdahulu](testing/dashboard-mitra/tahap-7.md) hanya menjadi acuan regresi.

## Matriks kebutuhan

Path komponen relatif terhadap src/partner/. D berarti PartnerDashboard.vue dan H berarti PartnerHome.vue.

| ID | Elemen dan bukti SVG | Kode aktif | Selisih dan tindakan | Tahap |
| --- | --- | --- | --- | --- |
| K1 | Header 1280 × 64, lonceng dan avatar 40 | D .top, .avatar, show | Ubah tinggi minimum desktop 73 agar total dengan garis menjadi 64. Pakai inisial dan dialog profil yang ada | T1 |
| K2 | Sapaan 1216 × 110 di y=89, sakelar kanan | D .hello, greeting, H toggleAvailability | Selaraskan posisi setelah header, pertahankan waktu WIB dan jeda tawaran | T1 |
| K3 | Tiga tawaran di x=34 y=223, dua tombol tinggi 44 | D groups, .offers, H respond | Pakai ulang Terima dan Detail, sesuaikan jarak. Batasi alamat sebelum diterima | T2 |
| K4 | Tiga tugas dan tiga riwayat di y=830, kartu 151, aksi abu dan hijau | D priority, H advance, workflow.js tasks | Pertahankan Detail tambahan, status terkunci dan Lihat Semua. Tinggi boleh bertambah | T2 |
| K5 | Panel kanan 493 × 193 di y=223 | D income, openBalance, PartnerPayouts.vue, payouts.js payoutSummary | Rapikan ringkasan, pertahankan label simulasi dan panel pencairan di luar SVG | T3 |
| K6 | Performa 803 × 358 di y=1512, tujuh posisi hari | D days, average, .bars | Pertahankan batang dinamis dan rerata kg, cek label panjang. Bentuk grafik saat kosong belum ditentukan desain | T3 |
| K7 | Bantuan 389 × 358, #E2FEF2, tombol #16B8A6 tinggi 52 | D .help, show | Ganti latar biru #e8f2ff. Pertahankan kontras teks. Tambah dua hasil lokal bila disetujui | T3 |
| K8 | Dua kolom 699/493 dan 803/389, hanya desktop | D .partner-grid, .bottom, media queries | Pakai ulang rasio dan ambang 1199, 1023, 767. Usulkan satu kolom sampai 1023 | T4 |

## Urutan demo lokal

1. Gunakan konteks browser baru di origin lokal. Di /mitra/login buka Hubungi Customer Support, pilih Gunakan akun demo dan masuk seperti tests/e2e/dashboard.mjs. Cek notifikasi, tutup lalu jeda dan aktifkan penerimaan. Profil menyediakan Keluar.
2. Gunakan data fiktif src/orders.js demoOrders. Buka detail RPH-1047 (3 kg), kembali dan terima. Tawaran berpindah dari requested ke accepted, fokus mengikuti tugas dan alamat tersedia. Tolak RPH-1046 dari detail sebagai cabang alternatif. Perluas daftar tugas, mulai setrika RPH-1044 yang sudah dibayar. RPH-1048 menunggu persetujuan pelanggan.
3. Lanjutkan penjemputan, timbang aktual, konfirmasi dan pembayaran simulasi melalui tab Customer, setrika, antar dan serah terima. Periksa detail riwayat, pendapatan bersih dan grafik berdasarkan ironedDay. Buka /mitra?panel=pencairan, simulasikan gagal lalu coba ulang hingga berhasil dan kembali.
4. WhatsApp CS saat ini hanya membuka penjelasan. Usulan pilihan lokal di dialog menampilkan pratinjau bantuan atau pesan gagal dengan tombol coba lagi. Tutup untuk kembali tanpa mengirim pesan atau membuka aplikasi lain.
5. Muat ulang mempertahankan ketersediaan, pesanan dan pencairan saat localStorage tersedia melalui H, src/useOrders.js dan usePayouts.js. Dialog bantuan dan perluasan daftar kembali tertutup. Jika penyimpanan diblokir, perubahan sementara bisa hilang. Untuk reset tutup seluruh konteks demo dan ulangi dari konteks baru tanpa menghapus data pengguna.

Autentikasi produksi, data pelanggan nyata, sinkronisasi server, pembayaran, transfer bank dan pengiriman WhatsApp berada di luar demo. Gunakan data lokal tanpa kredensial nyata.

## Tahapan setelah izin

| Tahap | ID kebutuhan | Tujuan dan batas | Prasyarat | Berkas atau modul terdampak | Hasil dan kriteria selesai |
| --- | --- | --- | --- | --- | --- |
| T1 | K1, K2 | Header dan sapaan Mitra aktif | Izin dan akun demo | D, H | Header 64, sapaan berjarak 24, sakelar dan dialog dapat dioperasikan |
| T2 | K3, K4 | Tata kartu dan aksi sesuai status | T1 | D, H, workflow.js sebagai acuan | Tiga kartu awal per kelompok jika tersedia, perpindahan sekali dan alamat terlindungi |
| T3 | K5, K6, K7 | Ringkasan, grafik dan bantuan lokal | T2 dan pilihan bantuan | D, PartnerPayouts.vue serta usePayouts.js untuk regresi | Saldo konsisten, tujuh hari terbaca dan bantuan tidak mengirim pesan |
| T4 | K8 | Responsivitas dan perjalanan lintas peran | T1–T3 | D, tests/e2e/dashboard.mjs, mitra.mjs | Tidak ada luapan, reset dapat diulang dan regresi terdokumentasi |

## Rencana uji

Sesudah izin, sebelum pengujian buat laporan baru di docs/testing/dashboard-mitra/ dari [templat](testing/template.md) dan tautkan di [indeks](testing/README.md). Catat langkah, revisi, perubahan lokal, penguji, waktu, Node, browser dan viewport simulasi. Gunakan Node 22.12+, Chromium dan npm run dev di localhost port 5173. Kasus manual berikut merupakan usulan. U10 memakai skrip package.json yang sudah ada. Bandingkan screenshot halaman penuh dengan bidang SVG pada 1280 × 900, toleransi geometri utama 2 px pada data ringkas. Pantau Network selama interaksi dan wajibkan nol permintaan eksternal.

| Tahap | ID uji | Kondisi awal dan data fiktif | Langkah atau perintah | Ekspektasi terukur | Bukti yang akan dikumpulkan | Status |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | U01 | Mitra aktif, desktop | Ukur header dan sapaan, Tab dan Enter pada lonceng serta profil, Esc | Tinggi 64, awal sapaan y=88 relatif halaman, lebar 1216, fokus kembali ke pemicu | Screenshot dan ukuran DOM | Belum diuji |
| T1 | U02 | Tiga tawaran | Spasi pada sakelar, muat ulang lalu aktifkan | Jeda bertahan, tugas tetap ada, tiga tawaran kembali | Dua screenshot dan aria-checked | Belum diuji |
| T2 | U03 | RPH-1047 baru | Buka detail, kembali, terima, perluas tugas | Alamat lengkap hanya setelah diterima, dua tawaran tersisa, satu tugas baru terfokus | Sebelum dan sesudah | Belum diuji |
| T2 | U04 | Dua tab Mitra, RPH-1046 | Buka detail di A, tolak di B lalu periksa A | Tawaran hilang atau aksi kedaluwarsa ditolak, nol tugas baru | Kedua tab dan status lokal | Belum diuji |
| T2 | U05 | RPH-1048 review dan RPH-1044 paid | Bandingkan aksi, mulai setrika 1044, buka riwayat 1042 | Hanya 1044 masuk ironing, 1042 tetap delivered | Kartu dan detail | Belum diuji |
| T3 | U06 | Saldo positif, tanpa transfer otomatis tertunda | Catat saldo, simulasikan gagal, coba ulang dan refresh | Gagal memulihkan saldo awal, berhasil mengurangi sekali sebesar nominal, nol panggilan bank | Saldo, riwayat dan Network | Belum diuji |
| T3 | U07 | Data awal tanpa perubahan | Cocokkan tujuh hari dengan ironedDay | Tujuh label, hari ini 4 kg, kemarin 6 kg, satuan pcs dikecualikan | Grafik dan tabel hitung | Belum diuji |
| T3 | U08 | Dialog bantuan, opsi usulan | Pilih gagal, coba lagi, pilih sukses, Esc | Pesan gagal lalu pratinjau lokal, nol tab dan pesan eksternal. Jika hanya informasi, cek penjelasan dan tutup | Dialog dan Network | Belum diuji |
| T4 | U09 | Dashboard, nama panjang | Ulangi Tab dan Enter di 320×568, 767×900, 768×900, 1023×900, 1024×900, 1199×900, 1200×900 dan 1280×900 | Lebar gulir tidak melebihi viewport, fokus terlihat, satu kolom hingga 1023, margin 32 pada 1280 | Screenshot tiap ukuran dan lebar DOM | Belum diuji |
| T4 | U10 | Konteks bersih, Mitra dan Customer | Jalankan urutan demo, reset, ulangi U03, cek akun pelatihan lalu npm run test:mitra dan npm run build | Tiga tawaran setelah reset, satu perpindahan saat diulang, akun pelatihan tetap di alurnya, kedua perintah keluar 0 | Screenshot lintas peran dan keluaran tersanitasi | Belum diuji |

Simpan bukti per ID di subfolder bukti laporan, tampilkan screenshot langsung di Markdown, catat hasil aktual dan status, pertahankan kegagalan, hambatan dan uji ulang. Perbarui indeks dan tautkan laporan setelah pelaksanaan.

## Risiko dan keputusan terbuka

- Perubahan global pada BrandMark, partner.css atau status bersama berisiko mengubah login, pelatihan, Customer dan Admin. Batasi gaya ke D dan pertahankan aturan pesanan bersama.
- Teks putih pada hijau terang berisiko sulit dibaca. Usulan memakai warna lebih gelap untuk tombol bertulisan putih dan mengukur kontras minimal 4,5 banding 1 untuk teks normal.
- Usulan mempertahankan merek rapih.in di aplikasi, avatar inisial, alamat terbatas, tinggi fleksibel dan breakpoint saat ini. Konfirmasi bila Rapiin juga dimaksudkan sebagai perubahan merek.
- Pilih bantuan informatif yang ada atau dua hasil simulasi lokal. Pilih revisi, tunda, izinkan T1 saja atau izinkan seluruh T1–T4.

**Menunggu keputusan pengguna**
