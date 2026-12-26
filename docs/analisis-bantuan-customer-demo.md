# Pusat Bantuan & Layanan Pelanggan · Demo Customer

![Halaman desktop dengan kontak cepat dan FAQ di kiri serta formulir pesan di kanan](referensi-bantuan-customer.svg)

[Buka desain ukuran penuh](referensi-bantuan-customer.svg)

**Demo lokal selesai · 26 Desember 2026 · 10/10 kasus lulus**

[Ringkasan dan bukti per tahap](testing/komunikasi/README.md) · [Uji ulang demo](testing/komunikasi/demo.md)

Pemetaan kode di bawah mencatat kondisi sebelum implementasi. Hasil dan perubahan setelah pengujian tercantum dalam laporan.

## Acuan dan kondisi awal

Satu ekspor SVG desktop dari pengguna, tanpa nomor versi. Pratinjau memperlihatkan Customer masuk, Bantuan aktif, FAQ pertama terbuka dan formulir kosong. Tidak ada acuan seluler, daftar opsi, jawaban lain atau layar hasil.

- Ukuran dan viewBox 1284 × 1227. Bidang 1280 × 1226 bergeser lewat translate(2 1). Gunakan bidang itu sebagai pembanding pada lebar 1280 CSS px. Biarkan tinggi mengikuti isi.
- Header putih 64, latar #FAF8FF, margin 32, dua kolom 592 dengan sela 32. Kartu telepon dan email masing-masing 288 dengan sela 16. Sudut kartu 12, tombol WhatsApp hijau #006C49, aksen #16B8A6.
- Ada 14 grup, 4 mask, 3 clipPath dan 11 filter. Teks berupa outline sehingga jenis huruf tidak pasti. Gunakan Plus Jakarta Sans proyek dan ikon Lucide untuk chat, headset, telepon, surat serta chevron. JPEG avatar tertanam melalui pattern dan use internal. Gunakan avatar profil saat implementasi.
- Revisi ae1dd06. Perubahan lokal sebelumnya pada README.md, docs/deploy-cloudflare.md, platform_setrika_prd_arsitektur.md dan docs/rencana-neon.md di luar lingkup. Prototipe JavaScript Vue 3, Vue Router 4, Vite 8 dan Playwright Core sesuai package.json dan vite.config.js. Tidak ditemukan halaman khusus pada rute aktif src/main.js atau komponen src/customer. Rencana ini mengacu pada kode aktif.

## Matriks kebutuhan

Lokasi komponen relatif terhadap src/customer kecuali disebut lain.

| ID | Bukti dan aksi | Kode aktif dan selisih | Keputusan | Tahap |
| --- | --- | --- | --- | --- |
| K1 | Bantuan aktif, breadcrumb, footer | CustomerHome.vue:39,148,205,261 membuka dialog. AccountLayout.vue:17 dan OrderLayout.vue:13 memakai aksi=help | Tambah /customer/bantuan di src/main.js dengan meta.role customer dan scroll ke atas. Ubah pintu masuk dan alihkan URL lama dengan replace | T1 |
| K2 | Beranda, Pesanan Saya, Buat Pesanan, avatar, judul dan jam 07.00–21.00 WIB | CustomerHeader.vue:20–32 memakai hash lokal dan aria-haspopup dialog. CustomerHome.vue:201 punya footer | Gunakan slot account, avatar dan logout. Buat navigasi lintas halaman dan tata letak CustomerHelp.vue dengan gaya lokal | T1 |
| K3 | WhatsApp dengan label respons, telepon dan email | CustomerSupport.vue hanya memberi info jam dan nomor belum tersedia | Tambah kartu lokal dengan penanda simulasi. Pertahankan komponen login dan kebijakan | T2 |
| K4 | Empat FAQ tentang timbang ulang, pembatalan gratis, pembayaran dan klaim 24 jam | CustomerHome.vue:261 memakai details dengan topik berbeda | Pakai pola details dan summary, ganti isi sesuai acuan | T2 |
| K5 | Kategori, nomor pesanan opsional, nama, WhatsApp dan deskripsi | CustomerHelp.vue belum ada. useCustomerProfile.customer dipakai header | Tambah form kosong dengan label dan validasi lokal, tanpa mengubah profil | T3 |
| K6 | Kirim Pesan ke CS | CustomerFailed.vue:42 mencontohkan dialog simulasi. Hasil kirim tidak terlihat di SVG | Tambah status lokal, coba lagi dan reset | T3 |
| K7 | Dua kolom desktop dan navigasi keyboard | customer.css dipakai bersama. tests/e2e/customer-dashboard.mjs:99–113 mengharapkan dialog | Batasi CSS ke halaman, sesuaikan tes dashboard dan periksa regresi | T4 |

## Alur demo yang diusulkan

1. Dari Beranda, profil atau pesanan pilih Bantuan. Pertahankan konteks demo yang relevan. Beranda dan breadcrumb menuju /customer, Pesanan Saya menuju /customer#pesanan-aktif, Buat Pesanan memakai /customer?aksi=create. Syarat menuju /customer/syarat-kebijakan. Bantuan aktif memakai aria-current page. Pertahankan merek proyek meski sisi kiri header acuan tampak kosong.
2. Tampilkan kontak contoh yang jelas berlabel demo dengan nomor tersamarkan dan bantuan@example.invalid. Klik setiap kanal hanya menampilkan hasil lokal. Label respons kurang dari lima menit merupakan contoh. FAQ membuka satu jawaban sekaligus dan boleh ditutup semua. Salin makna jawaban pertama tentang timbangan digital dan rincian berat. Tandai tiga jawaban lain sebagai ilustrasi sampai teks disetujui.
3. Pilih kategori usulan Pesanan, Pembayaran, Klaim atau Lainnya. Contoh data Dita Demo, 080000000000, #RPN-1043, “Berat cucian perlu diperiksa”. Pangkas spasi, wajibkan semua selain nomor pesanan, terima 10–15 digit WhatsApp. Fokuskan kesalahan pertama dan hubungkan pesan ke kolom.
4. Gunakan kontrol skenario demo terpisah dari tampilan acuan, default sukses atau gagal untuk kontak dan form. Kirim valid mengunci tombol selama 500 ms lalu mengumumkan “Simulasi selesai, pesan tidak dikirim” atau “Simulasi gagal, coba lagi”. Saat gagal pertahankan isian. Saat sukses kosongkan form. Jangan buat tiket, membuka aplikasi eksternal atau memakai API.
5. Simpan status hanya di memori komponen. Muat ulang atau keluar lalu kembali untuk mengulang dari keadaan awal termasuk skenario sukses. Batalkan timer saat keluar. Sesi, profil dan pesanan tetap utuh. Integrasi CS nyata, penyimpanan tiket, verifikasi pesanan dan jaminan waktu respons ditunda.

## Tahapan setelah izin

Untuk pengembangan bersama, ikuti [urutan prioritas Chat dan Bantuan CS](analisis-chat-mitra-customer-demo.md#urutan-prioritas-gabungan). CS T1–T4 disarankan setelah demo teks Chat T2 dan sebelum lampiran Chat T3. CS tetap dapat dibuat mandiri. Jika chat sudah tersedia, pada U1 periksa juga menu Bantuan di header dan footer chat. Pastikan percakapan tidak ikut disalin dan tombol Hubungi CS di detail tetap membuka simulasi kontekstual.

| Tahap | ID kebutuhan | Tujuan dan batas | Prasyarat | Berkas atau modul terdampak | Hasil dan kriteria selesai |
| --- | --- | --- | --- | --- | --- |
| T1 | K1, K2 | Halaman dan navigasi tanpa aksi kontak | Izin T1 | src/main.js, CustomerHelp.vue baru, CustomerHeader, CustomerHome, AccountLayout, OrderLayout, customer-dashboard.mjs | Semua pintu masuk membuka satu halaman terlindungi dan navigasi keluar berfungsi |
| T2 | K3, K4 | Kontak dan FAQ lokal | T1 | CustomerHelp dan gaya lokal | Tiga kanal dapat diperagakan dan empat jawaban dapat dibuka |
| T3 | K5, K6 | Form dan hasil simulasi | T2 | CustomerHelp dan kontrol skenario | Kesalahan dapat diperbaiki, satu hasil per kiriman dan reset konsisten |
| T4 | K7 | Penyesuaian responsif dan regresi | T1–T3 | Gaya halaman dan tests/e2e/customer-help.mjs usulan | Pemeriksaan visual, keyboard, isolasi dan alur ulang terdokumentasi |

## Rencana uji

Sebelum pengujian tiap tahap, buat laporan dari [templat](testing/template.md) sesuai [standar dan indeks](testing/README.md). Catat skenario, langkah dan ekspektasi dahulu. Gunakan npm run dev dan npm run build dari package.json setelah izin. Jalankan kasus manual berikut pada Chromium dengan sesi Customer fiktif kecuali dinyatakan lain. Otomasi tambahan masih usulan. Simpan revisi, lingkungan, hasil aktual, screenshot langsung dalam Markdown dan keluaran tersanitasi. Pertahankan kegagalan, hambatan dan uji ulang per ID. Perbarui indeks serta tautkan laporan.

| Tahap | ID uji | Kondisi awal dan data fiktif | Langkah atau perintah | Ekspektasi terukur | Bukti yang akan dikumpulkan | Status |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | U1 | Dita di Beranda, profil dan pesanan | Klik setiap menu dan footer, buka /customer?aksi=help lalu Back | Satu halaman Bantuan aktif tanpa dialog atau loop | URL dan screenshot | Lulus |
| T1 | U2 | Tamu, Mitra lalu Dita | Buka rute langsung, lalu sebagai Dita coba breadcrumb, Pesanan Saya, Buat Pesanan dan logout | Tamu ke login, Mitra ke dashboard sendiri, Dita mencapai tujuan sesuai alur | Rekaman URL dan gambar | Lulus |
| T2 | U3 | FAQ awal | Tab, Enter dan Spasi pada keempat judul | Pertama terbuka awalnya, maksimum satu terbuka, fokus terlihat | Gambar awal dan akhir | Lulus |
| T2 | U4 | Sukses lalu gagal | Aktifkan tiga kontak pada kedua mode sambil memantau jaringan dan tab | Enam hasil sesuai kanal dan mode, nol permintaan eksternal atau tab baru | Log jaringan dan gambar hasil | Lulus |
| T3 | U5 | Form kosong | Kirim, coba nama spasi dan WA 9 lalu 16 digit, perbaiki dengan data contoh tanpa nomor pesanan | Empat kesalahan awal, fokus kategori, WA tidak valid ditolak, nomor pesanan boleh kosong | Gambar validasi dan sukses | Lulus |
| T3 | U6 | Data contoh lengkap, gagal | Klik kirim dua kali, ubah ke sukses dan ulangi | Satu hasil gagal, isian utuh, satu sukses lalu kosong, nol request pengiriman | Gambar status dan log jaringan | Lulus |
| T3 | U7 | Gagal dan FAQ kedua terbuka | Refresh, ulangi U6, keluar saat kirim lalu kembali | Awal pulih, hasil dapat diulang, tanpa status tertinggal atau perubahan profil dan pesanan | Gambar sebelum dan sesudah | Lulus |
| T4 | U8 | Halaman awal 1280×1226 dan 1440×900 | Bandingkan screenshot penuh dengan bidang SVG, ukur header, kolom dan sela | Pada 1280 ukuran 64, 592 dan 32 dengan toleransi 2 CSS px. Pada 1440 konten terpusat | Gambar berdampingan dan ukuran DOM | Lulus |
| T4 | U9 | 900×900, 899×900, 390×844 dan 320×740 | Tab dan Shift+Tab hingga footer, buka FAQ dan isi form | Di bawah 900 satu kolom kontak, FAQ lalu form. Tidak ada luapan horizontal, fokus terlihat dan semua aksi terjangkau | Screenshot dan lebar dokumen | Lulus |
| T4 | U10 | Sesi baru | Jalankan npm run build, ulangi U1, cek bantuan login, registrasi, kebijakan, pelacakan dan pembayaran gagal | Build keluar 0, dialog kontekstual atau bagian bantuan semula tetap berfungsi | Keluaran build dan gambar tiap layar | Lulus |

## Risiko dan keputusan terbuka

- Perubahan header bersama dapat mengganggu hash pesanan dan fokus. Usulan hanya mengganti menu Bantuan umum. Pertahankan Hubungi CS pada pelacakan dan pembayaran gagal sampai ada keputusan mengenai pengisian nomor otomatis.
- Konfirmasi breakpoint 900, urutan seluler, merek header, teks FAQ, kategori dan aturan nomor. Semua merupakan asumsi demo. Kontak contoh dan label simulasi sengaja berbeda dari acuan agar tidak disangka layanan aktif.


Implementasi memakai Buat Pesanan langsung ke /customer/pesanan/baru. Pengiriman formulir dan kontak tetap lokal.
