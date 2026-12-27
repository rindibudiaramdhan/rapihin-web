# Demo sistem desain, logo dan ikon rapih.in

**Menunggu persetujuan** · 3 tahap · 7 kasus belum diuji

![Papan identitas rapih.in dengan logo rumah, palet, enam ikon layanan serta dua varian ikon rumah](referensi-identitas-rapihin.svg)

[Buka papan asli ukuran penuh](referensi-identitas-rapihin.svg)

## Sumber dan cakupan

Pengguna mengirim satu SVG sebagai teks tanpa nomor versi. Salinan di atas mempertahankan isi asli. Papan ini menjelaskan identitas lintas layanan. Tidak ada layar aplikasi, urutan klik atau pembagian peran dalam desain. Usulan demo memakai halaman publik yang sudah ada di `/mitra/desain` untuk membandingkan identitas lama dan baru tanpa masuk akun.

Revisi awal `2428a32f5313e10c88309ba2b87fd3e7da8b3dd2`, status Git bersih sebelum dokumentasi. [README](../README.md) dan [manifes](../package.json) menunjukkan prototipe Vue 3 dengan JavaScript, Vite, Vue Router 4, CSS dan Playwright Core. Tidak ditemukan konfigurasi CI dalam berkas terlacak. [Panduan Mitra](desain-mitra.md) masih menyebut ikon setrika.

## Pembacaan desain

- Ukuran dan `viewBox` 3079 × 3897 dengan titik awal (0, 0). Dua bilah teal setinggi 116, radius 16, berada di y=0 dan 1908. Dua panel 1500 × 1500 dimulai di y=262 dengan jarak 79. Angka ini memakai satuan papan. Tata letak web perlu menyesuaikan ruang yang tersedia.
- Ada 11 persegi panjang, 8 path putih untuk tulisan berbentuk outline, 9 pola dengan referensi internal dan 4 PNG tertanam. Tidak ada grup, mask, teks hidup, deklarasi font, skrip atau aset eksternal. Transformasi skala pola menormalkan gambar dari sisi 1500, 900 dan 709. Pemeriksaan visual memakai empat PNG di dalam SVG. Tidak ada pratinjau pembanding terpisah.
- Panel kiri menampilkan rumah putih dengan kilau kuning di kanan atas pada ubin teal. Nama **rapih.in** memakai akhiran **in** kuning. Versi navy menyertakan **PRAKTIS & RAPI**, versi terang dan teal lebih ringkas. Label palet menyebut teal `#16B8A6`, kuning `#FFD166`, navy `#14213D`, off-white `#F8FAF9`.
- Panel kanan berurutan dari kiri atas memuat Setrika, Cuci Motor, Cukur Rambut, Bersih Rumah, Rapikan Lemari dan Taman. Setiap ubin memakai simbol putih dan aksen kuning. Nama dan enam simbol menyatu dalam satu PNG.
- Bagian bawah memakai ulang rumah teal 900 × 900 pada sisi 700, 480, 120, 80, 64 dan 48. Versi dengan ubin putih dan rumah teal berasal dari PNG 709 × 709 pada sisi 700. Untuk perbandingan di browser, pilih 120, 80 dan 48 px sesuai label panel kiri. Tampilkan ukuran lain sebagai informasi sumber.

## Pemetaan kebutuhan

| ID | Elemen dan bukti | Kode aktif | Selisih dan tindakan | Tahap |
| --- | --- | --- | --- | --- |
| K1 | Tiga latar dan empat warna panel kiri | `src/design/mitra.css` bagian `:root`, `src/design/MitraGuide.vue` bagian `palette` | Pakai ulang kuning `--sun`. Tambah palet lokal karena `--brand` kini #14AB97, `--ink` #001D31 dan latar #FAF8FF. Pertahankan warna aksi dan teks lama. | T1 |
| K2 | Rumah, kilau, nama dan slogan panel kiri | `src/BrandMark.vue:3–4`, `public/logo.svg`, `index.html:5` | Logo 39 px dan favicon memakai setrika. Pertahankan keduanya sebagai pembanding. Tambah contoh tiga komposisi dari panel asli dan dua aset rumah terpisah di panduan. | T1 |
| K3 | Contoh ukuran rumah di bawah papan | `src/design/MitraGuide.vue:7–10,21`, `src/style.css` bagian `.brand` | Tambah pilihan ukuran dan latar dengan state lokal seperti pemilih kondisi contoh. Pakai rasio 1 banding 1 dan ruang bebas minimal 8 px menurut panduan proyek. | T2 |
| K4 | Enam ikon pada panel kanan | `src/LoginPage.vue:44–48`, `src/customer/CustomerHome.vue:164`, `src/design/customer-iron.svg` | Login Customer dan Mitra memakai setrika putih 64 px, kartu Setrika memakai 24 px. Tambah galeri enam contoh dari potongan panel dengan label HTML. Tidak ditemukan enam aset lepas di `src/design` atau `public`. | T2 |
| K5 | Batas demo dan pengulangan, usulan tanpa layar acuan | `src/main.js:68–70,85`, `src/App.vue` RouterView, `src/design/MitraGuide.vue` method dan state | Pakai ulang rute publik dan contoh login. Tambah reset khusus galeri, lindungi tampilan lain dari aturan CSS baru. | T3 |

## Alur lokal yang diusulkan

1. Pengunjung membuka panduan. Header lama tetap terlihat. Bagian baru menampilkan tiga contoh logo, empat warna berlabel dan pratinjau rumah 120 px pada navy.
2. Pilih terang untuk melihat ubin teal atau pilih teal untuk melihat ubin putih. Ubah ukuran ke 80 lalu 48 px. Ukuran dan latar aktif terlihat pada kontrol. Nama dan slogan pada potongan asli tetap proporsional. Gunakan Plus Jakarta Sans yang tersedia untuk teks antarmuka.
3. Pilih salah satu dari enam layanan untuk memperbesar ikonnya beserta nama. Pilihan awal Setrika. Memilih Taman hanya mengubah contoh. Tidak ada transaksi, pesan, permintaan API, pembuatan akun atau tambahan layanan operasional.
4. Tombol Reset galeri mengembalikan navy, 120 px dan Setrika. Muat ulang mengembalikan seluruh panduan ke awal, termasuk WhatsApp dan Normal. Simpan pilihan dalam `ref` tanpa menyentuh sesi di `src/auth.js`. Ulangi pilihan setelah reset.

## Tahap setelah izin

| Tahap | ID kebutuhan | Tujuan dan batas | Prasyarat | Berkas atau modul terdampak | Hasil dan kriteria selesai |
| --- | --- | --- | --- | --- | --- |
| T1 | K1, K2 | Sajikan acuan merek di samping identitas lama | Izin T1 dan SVG asli | `src/design/MitraGuide.vue`, usulan `src/design/BrandPreview.vue` dan aset lokal di `src/design/brand/` | Empat nilai warna, tiga komposisi terbaca dan dua varian rumah tersedia. Favicon tetap. |
| T2 | K3, K4 | Buat kontrol ukuran, latar dan galeri | T1 dan potongan ikon yang diperiksa | `BrandPreview.vue` dan aset lokal T1 | Tiga ukuran, tiga latar dan enam layanan dapat dipilih dengan keyboard. |
| T3 | K5 | Lengkapi reset dan periksa pengaruh lintas layar | T2 | `BrandPreview.vue`, `MitraGuide.vue`, laporan di `docs/testing/` | Reset dan muat ulang konsisten. Contoh login, sesi dan halaman di luar panduan tetap berfungsi. |

## Rencana pengujian

Setelah izin, ikuti [standar dan indeks](testing/README.md). Buat laporan dari [templat](testing/template.md) sebelum pengujian dan tautkan dari indeks. Catat revisi, waktu, lingkungan, hasil aktual dan bukti tiap ID. Simpan kegagalan, hambatan serta uji ulang. Tampilkan screenshot langsung di laporan dan saring keluaran nonvisual.

Langkah manual usulan memakai Chromium pada 390 × 844 dan 1280 × 1132, zoom 100%, sesi tamu fiktif. Jalankan `npm.cmd run dev` sesuai manifes lalu buka `/mitra/desain`. Bandingkan dengan panel SVG terkait pada kedua viewport. Ambil tampilan awal sebelum perubahan untuk regresi. `tests/e2e/login-mitra.mjs` memakai Playwright Core untuk login. Belum ada skrip khusus galeri yang ditemukan di `tests/e2e`.

| Tahap | ID uji | Kondisi awal dan data fiktif | Langkah | Ekspektasi terukur | Bukti yang akan dikumpulkan | Status |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | U1 | Tamu, panduan awal | Periksa warna terhitung dan label terhadap panel kiri | Keempat kode cocok, warna tombol lama tetap | Screenshot dan nilai CSS | Belum diuji |
| T1 | U2 | Tamu, aset lokal tersedia | Bandingkan tiga komposisi dan kedua rumah dengan sumber | Slogan hanya pada komposisi navy, kilau kanan atas, dua ikon persegi tanpa potongan | Screenshot detail dan dimensi | Belum diuji |
| T2 | U3 | Navy, 120 px | Gunakan Tab dan Enter atau Spasi untuk mencoba setiap kombinasi ukuran dan latar | 9 kombinasi, lebar sama dengan tinggi 120, 80 atau 48 px, fokus terlihat, ruang bebas ≥8 px, tanpa gulir horizontal | Screenshot fokus dan ukuran DOM | Belum diuji |
| T2 | U4 | Setrika aktif | Pilih keenam ikon berurutan dengan keyboard lalu kembali ke Setrika | Enam nama cocok dengan panel kanan, satu pilihan aktif, URL tetap | Screenshot galeri dan pilihan | Belum diuji |
| T2 | U5 | Tamu, blokir aset Taman lokal di DevTools | Pilih Taman, pindah ke Setrika, buka blokir dan muat ulang | Nama dan pesan aset tidak tersedia terbaca, kontrol lain tetap bekerja, gambar pulih setelah dipilih ulang | Screenshot galat dan pemulihan | Belum diuji |
| T3 | U6 | Tamu, rekam jaringan dan sesi | Pilih teal, 48 px, Taman. Reset, ulangi pilihan, muat ulang dan ulangi lagi | Kedua cara kembali ke navy, 120 px, Setrika. Pilihan dapat diulang, sesi tetap, nol permintaan eksternal atau API dari galeri | Screenshot urutan dan log tersaring | Belum diuji |
| T3 | U7 | Tamu, contoh email demo@example.test | Pilih Email dan Galat, reset galeri, coba Nonaktif. Buka /mitra/login dan /customer/login | Reset mempertahankan Email dan Galat, Nonaktif menonaktifkan input, kedua login mempertahankan setrika 64 px, favicon tetap /logo.svg | Screenshot sebelum dan sesudah serta atribut DOM | Belum diuji |

## Risiko dan keputusan terbuka

- Potongan raster membatasi ketajaman saat diperbesar. Logo teks dan ikon layanan vektor terpisah belum tersedia. Hindari menebak font logo. Letakkan label kuning di atas bidang kontras dan gunakan teks navy untuk keterangan di latar terang.
- Penggantian global `BrandMark` akan memengaruhi `CustomerHeader`, `CustomerReceipt`, `OrderLayout`, `PartnerHome` dan `OpsLayout`. Login Customer dan Mitra memakai jalur aset terpisah serta teks “Home Care & Services”. Perubahan itu ditunda bersama keputusan tentang favicon dan slogan di luar contoh.
- Usulan awal membatasi pratinjau pada panduan Mitra. Susunan satu kolom pada ponsel dan tiga kolom layanan saat cukup ruang merupakan asumsi. Papan tidak menetapkan breakpoint. Layanan baru memerlukan keputusan produk tersendiri.

**Menunggu keputusan pengguna** — revisi, tunda, izinkan T1 saja atau izinkan seluruh T1–T3.
