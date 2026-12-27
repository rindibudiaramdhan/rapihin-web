# Mitra App · Withdraw — Pencairan Dana Mitra

**Rencana demo menunggu persetujuan. Semua 10 kasus belum diuji.**

![Pencairan Dana Mitra desktop dengan pilihan Rp1.000.000 dan tiga riwayat](referensi-withdraw-mitra.svg)

[Buka desain ukuran penuh](referensi-withdraw-mitra.svg)

Sumber tunggal berupa SVG teks dari pengguna, tanpa nomor versi. Analisis 27 Desember 2026 pada revisi `fe35a0a`, pohon kerja awal bersih. Satu layar desktop Mitra memperlihatkan keadaan sebelum pengajuan. Tidak ada ekspor seluler, dialog, hasil pengajuan atau pratinjau terpisah.

## Keputusan utama yang diusulkan

Tambahkan **Demo tarik saldo** di samping akses Rincian Pencairan. Buka `/mitra?panel=withdraw` dengan saldo contoh tersendiri dan penanda simulasi yang terlihat. Pertahankan `?panel=pencairan` untuk simulasi berbasis pesanan. Dengan begitu pengguna bisa menarik Rp1.000.000 dari Rp1.450.000 dan melihat sisa Rp450.000 tanpa menandai satu pun pesanan sebagai lunas. Jelaskan di pintu masuk bahwa saldo contoh terpisah dari saldo dashboard.

## Pembacaan desain

- Kanvas dan `viewBox` 1284 × 1578. Bidang halaman 1280 × 1319 bergeser melalui `translate(2 1)`. Footer mulai y=1253 dan berakhir y=1320. Sisa 258 unit di bawahnya berada di luar bidang. Gunakan lebar CSS 1280 px sebagai pembanding, tinggi mengikuti isi.
- Header putih 64, Beranda aktif, avatar 38 dalam bingkai 40. Breadcrumb Beranda › Pencairan Dana. Kartu judul di (34,141) berukuran 1216 × 130. Kolom mulai y=295 dengan lebar 699,33 dan 492,67, sela 24, margin halaman 32. Tinggi luar 917 dan 741. Kartu dalam berjarak 33 dari tepi luar. Radius 12, pilihan dan tombol 8. Input sekitar 583 × 56 dan tombol utama 583 × 52. Angka ini dalam unit SVG.
- Latar #FAF8FF, kartu putih, teks #131B2E dan #3F4850, garis #BFC7D2, ringkasan #F2F3FF, aksen #16B8A6, pilihan aktif #F7FFFE. Status hijau #6CF8BB dan biru #CCE5FF disertai ikon dan teks. Periksa kontras teks putih pada tombol toska sebelum menetapkan warna akhir.
- Label dibaca dari bentuk vektor. Ada 80 path, tanpa elemen teks atau metadata font. Pakai Plus Jakarta Sans Variable sebagai pendekatan dari `src/design/mitra.css`. Sembilan grup mencakup delapan filter bayangan dan klip input. Lima mask membentuk garis aktif dan pemisah. Avatar memakai pola JPEG internal 76 × 76. Tidak ada dependensi gambar luar. Gunakan ikon Lucide untuk dompet, uang, bank, info, kirim, status dan bantuan, serta label HTML yang bisa dibaca pembaca layar.

## Temuan kode dan matriks

`README.md`, `package.json` dan `vite.config.js` menunjukkan satu prototipe JavaScript Vue 3, Vue Router dan Vite. `src/main.js` memasangkan Mitra dengan `PartnerHome`. Setelah gerbang akun dan pelatihan, komponen itu memasang `PartnerDashboard`. Playwright Core menjalankan Chromium lewat `tests/e2e/mitra.mjs` dan `dashboardTests`. Tes logika memakai Node. Tidak ditemukan konfigurasi GitHub Actions. PRD di `platform_setrika_prd_arsitektur.md` menjelaskan review dan transfer manual untuk MVP. Tahapan admin itu di luar demo.

Di `src/partner/payouts.js`, `payoutSummary` menyisihkan seluruh ID pesanan yang telah dicadangkan. `startTransfer` menolak transaksi lain selama ada yang Diproses. `usePayouts.js` menjalankan jadwal Jumat 10.00–16.00 WIB, Web Locks dan sinkronisasi localStorage. Form nominal parsial dan pemilih rekening belum ditemukan di dashboard, PartnerPayouts maupun modul tersebut. Jalur baru di bawah ini masih usulan. Path singkat komponen dan logika mengacu ke `src/partner/`.

| ID | Interaksi dan bukti SVG | Kode aktif | Selisih dan tindakan | Tahap |
| --- | --- | --- | --- | --- |
| W1 | Header, Beranda aktif, breadcrumb, judul dan footer | `src/main.js:102`, `PartnerHome.vue:245`, `PartnerDashboard.vue:38–51`, `PartnerIroningResult.vue:67–72` | Tambah cabang panel setelah gerbang akun, tiru navigasi dan pemulihan fokus. Header lama menandai Manajemen Pesanan pada hasil setrika | T1 |
| W2 | Saldo Siap Dicairkan Rp1.450.000 dan dua kolom | `PartnerDashboard.vue:132`, `PartnerPayouts.vue` section balance | Tambah halaman khusus dengan data contoh dan tata letak lokal. Pertahankan saldo pesanan lama | T1 |
| W3 | Input Rp, minimum Rp50.000, empat pilihan, Rp1.000.000 aktif | `src/orders.js:51` money, `PartnerPayouts.vue` calculation | Pakai format rupiah, tambah input dan validasi nominal bulat | T2 |
| W4 | Rekening BCA, Ubah Rekening, ringkasan gratis | `PartnerPayouts.vue` account dan calculation | Rekening lama konstan. Tambah pemilih contoh dan hitung total dari nominal | T2 |
| W5 | Ajukan Pencairan Dana dan status Diproses atau Berhasil | `payouts.js` startTransfer dan settleTransfer, `usePayouts.js` update | Adaptasi status dan pengunci klik dalam memori terpisah. Tambah hasil gagal dan reset | T3 |
| W6 | Tiga kartu riwayat, nomor WD, bank, jam WIB, Lihat Semua | `PartnerPayouts.vue` history dan filter | Tambah tiga entri acuan dan daftar lengkap lokal, simpan rekening per transaksi | T3 |
| W7 | Informasi 1×24 jam kerja, Hubungi CS Mitra, profil dan tautan bawah | `PartnerDashboard.vue` show dan partner-dialog, `PartnerIroningResult.vue` footer | Ikuti pola dialog lokal, tanpa pesan keluar. Sediakan navigasi sempit | T3 |

## Alur simulasi yang diusulkan

1. Dari akun demo Mitra aktif buka Demo tarik saldo. Hanya panel ini yang dipasang saat masuk langsung. Tampilkan penanda “Simulasi · tidak mengirim uang”. Beranda dan Manajemen Pesanan menuju dashboard mengikuti pola hasil setrika. Kembali dari panel memulihkan fokus pemicu. URL langsung kembali ke /mitra. Pertahankan prioritas detail pesanan bila query bertabrakan.
2. Isi awal Rp1.000.000. Pilih Rp250.000, Rp500.000, Rp1.000.000 atau Tarik Semua. Input manual menerima digit rupiah dan menampilkan pemisah ribuan. Sorotan mengikuti nominal, dengan prioritas Tarik Semua jika saldo sama dengan preset. Tolak nilai kosong, pecahan, negatif, huruf, nilai di bawah minimum atau di atas saldo. Tampilkan alasan dan nonaktifkan pengajuan. Jika saldo di bawah minimum, tampilkan saldo dan nonaktifkan semua pilihan yang tidak tersedia.
3. Ubah Rekening membuka dua pilihan fiktif BCA •••• 7890 dan Bank Demo •••• 4821. Samarkan nomor di UI dan bukti. Simpan atau batalkan tanpa mengubah nominal. Biaya Rp0, total diterima sama dengan nominal valid. Untuk nilai tidak valid tampilkan tanda pisah pada total.
4. Gunakan bilangan bulat rupiah. Saat diajukan, kunci aksi, salin nominal serta rekening, sisipkan satu ID unik di atas dan kurangi saldo tersedia sekali. Setelah 2 detik, ubah Diproses menjadi Berhasil tanpa potongan kedua. Kontrol demo “Gagal berikutnya” mengubah hasil satu kali menjadi Gagal dan mengembalikan cadangan sekali. Pengajuan ulang mendapat ID baru. Umumkan perubahan melalui area status.
5. Riwayat awal BCA berturut-turut #WD-20240514 Rp850.000 Berhasil, #WD-20240510 Rp1.200.000 Berhasil, #WD-20240505 Rp500.000 Diproses, dengan tanggal dan jam WIB sesuai SVG. Ketiganya arsip visual yang sudah diperhitungkan dalam saldo awal. Hanya pengajuan baru yang mengunci form. Lihat Semua membuka seluruh daftar, sedangkan panel utama menampilkan tiga terbaru. Profil, Bantuan, CS dan Syarat membuka dialog lokal yang bisa ditutup dengan Escape.
6. State per tab berada di memori komponen. Reset, muat ulang atau keluar dari halaman membatalkan timer dan mengembalikan kondisi awal saat dibuka kembali. Tidak ada sinkronisasi demo baru antar-tab. Ulangi langkah 1–4 setelah reset. Jangan membaca rekening pendaftaran, menulis ke kunci `rapih.in.mitra.payouts.v1`, memanggil API, mengirim pesan atau melakukan transfer.

## Tahap pelaksanaan setelah izin

| Tahap | ID kebutuhan | Tujuan dan batas | Prasyarat | Berkas atau modul terdampak | Hasil dan kriteria selesai |
| --- | --- | --- | --- | --- | --- |
| T1 | W1, W2 | Akses, kerangka dan data statis desktop serta seluler | Persetujuan akses dan saldo terpisah | src/main.js, PartnerHome.vue, PartnerDashboard.vue, PartnerWithdraw.vue baru | Panel bisa dibuka dan ditutup, ukuran acuan cocok, panel lama tetap tersedia |
| T2 | W3, W4 | Form, pilihan rekening dan perhitungan lokal | T1 | PartnerWithdraw.vue, withdrawDemo.js baru, src/orders.js sebagai impor | Batas nominal tepat, rekening bisa diganti, ringkasan sinkron tanpa transfer |
| T3 | W5, W6, W7 | Simulasi hasil, riwayat, bantuan, reset dan regresi | T2 | PartnerWithdraw.vue, withdrawDemo.js, usulan tests/e2e/withdraw.mjs dan integrasi tests/e2e/mitra.mjs | Hasil deterministik, saldo konsisten, tidak ada efek eksternal, alur lama terjaga |

## Rencana uji

Sebelum eksekusi buat laporan per tahap dari [templat](testing/template.md) di `docs/testing/withdraw-mitra/` dan tautkan di [indeks](testing/README.md). Ikuti standar untuk revisi, perubahan lokal, tanggal, penguji, lingkungan, hasil aktual, screenshot langsung, log tersanitasi dan riwayat kegagalan, hambatan serta uji ulang. Belum ada laporan pelaksanaan.

Rencana lingkungan Windows, Node 22.12+, Chromium Playwright, Vite melalui `npm.cmd run dev`. Masuk dari /mitra/login → Hubungi Customer Support → Gunakan akun demo → masuk, mengikuti `tests/e2e/dashboard.mjs`. Default 1280 × 900 dengan tangkapan halaman penuh. Bandingkan posisi relatif terhadap titik (2,1) SVG dan toleransi usulan 2 px untuk kotak utama. Semua langkah baru manual sampai otomasi usulan tersedia.

| Tahap | ID uji | Kondisi awal dan data fiktif | Langkah atau perintah | Ekspektasi terukur | Bukti yang akan dikumpulkan | Status |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | U01 | W1, Mitra aktif | Tab dan Enter dari dashboard, kembali, buka URL langsung lalu Beranda | Satu judul Pencairan Dana Mitra terfokus, fokus kembali ke pemicu bila ada, URL langsung kembali ke dashboard | Screenshot fokus dan URL | Belum diuji |
| T1 | U02 | W2, saldo awal, 1280 × 1319 | Bandingkan halaman penuh dengan SVG | Header 64, konten 1216, sela 24, kolom 699 dan 493, tanpa ruang ekstra 258 px | Screenshot dan ukuran DOM | Belum diuji |
| T1 | U03 | W1, W2, 1024 × 768, 1023 × 768, 390 × 844 dan 320 × 568 | Ubah lebar, gulir ke footer dan telusuri Tab | Dua kolom mulai 1024 bila muat, satu di bawahnya, form sebelum riwayat, tanpa gulir horizontal atau teks terpotong | Screenshot tiap ukuran dan scrollWidth | Belum diuji |
| T2 | U04 | W3, W4, saldo awal | Pilih empat opsi berurutan lalu ketik 50000 | Nilai 250.000, 500.000, 1.000.000, 1.450.000 dan 50.000, total selalu sama, biaya nol, maksimal satu opsi aktif | Screenshot dan tabel nilai | Belum diuji |
| T2 | U05 | W3, saldo awal | Kosongkan, coba -1, 1,5, abc, 49999, 1450001 lalu Enter tiap kasus | Pesan terkait input, nol pengajuan, saldo tetap, total tidak menampilkan nominal lama | Screenshot dan log state | Belum diuji |
| T2 | U06 | W4, BCA, 390 × 844 | Ubah melalui keyboard, Escape, buka lagi, pilih Bank Demo dan simpan | Batal mempertahankan BCA, simpan menampilkan 4821, nominal tetap, fokus kembali | Screenshot dialog dan hasil | Belum diuji |
| T3 | U07 | W5, W6, awal, pantau jaringan | Klik Ajukan dua kali, tunggu 2 detik, buka Lihat Semua, ganti rekening | Satu ID baru Diproses lalu Berhasil, saldo 450.000, tiga kartu dan empat entri lengkap, bank lama tetap, nol permintaan eksternal | Screenshot kedua status, daftar dan log jaringan | Belum diuji |
| T3 | U08 | W5, awal, pantau jaringan | Aktifkan gagal, Tarik Semua, ajukan, tunggu hasil lalu ulangi sukses | Saldo 0 lalu 1.450.000 lalu 0, dua ID berbeda, aksi terkunci saat saldo habis, nol permintaan eksternal | Urutan saldo, status dan log jaringan | Belum diuji |
| T3 | U09 | W5, W7, 320 × 568 | Reset saat Diproses, tunggu 3 detik, ulangi U07, refresh, buka dialog bantuan, CS, profil dan syarat dengan keyboard | Reset memulihkan tiga arsip dan 1.450.000 tanpa efek timer lama, ulang sukses menyisakan 450.000, refresh kembali awal, Escape memulihkan fokus, nol pesan keluar | Screenshot, fokus dan log jaringan | Belum diuji |
| T3 | U10 | W1–W7, dua tab, di luar jadwal Jumat | Ulangi U07 di satu tab, periksa tab lain dan panel lama. Jalankan `node --test tests/payouts.test.mjs tests/transfer.test.mjs`, `npm.cmd run test:mitra` dengan Vite aktif dan `npm.cmd run build` | Tab lain tetap awal, storage pencairan lama identik, Rincian Pencairan dan detail setrika tetap dapat diakses, ketiga kode keluar 0 | Perbandingan tersanitasi, screenshot dan keluaran perintah | Belum diuji |

## Risiko dan keputusan terbuka

- Apakah akses terpisah dan saldo contoh disetujui, atau perlu revisi untuk mengganti Rincian Pencairan? Penggantian memerlukan keputusan tentang alokasi parsial per pesanan dan jadwal Jumat. Perubahan header bersama berisiko mengubah layar setrika dan penjemputan.
- Apakah arsip Diproses tetap pasif, pengajuan langsung tanpa konfirmasi, dua rekening contoh, dan reset saat keluar sesuai kebutuhan demo? SVG hanya menunjukkan keadaan awal. Estimasi 1×24 jam kerja adalah salinan desain simulasi. Verifikasi rekening, persetujuan admin, rekonsiliasi dan pencairan nyata ditunda.
- Ambang 1024 px, susunan satu kolom, avatar inisial, nomor tersamar dan kontrol simulasi tambahan merupakan usulan. Periksa ruang pilihan nominal di tablet dan kontras tombol. Jika sempit, bungkus pilihan menjadi dua baris.

**Menunggu keputusan pengguna** — revisi, tunda, izinkan T1 saja, atau izinkan T1–T3.
