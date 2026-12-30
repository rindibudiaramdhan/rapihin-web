# Tahapan menuju rilis produksi rapih.in

**Lanjutkan dari [catatan serah terima M07.4](lanjutkan-proyek.md)** untuk diagnosis login lokal dan daftar pemeriksaan staging yang masih terbuka.

**Penilaian 29 Desember 2026 · belum siap menerima transaksi nyata.** API lokal berhasil mengakses PostgreSQL. [Checkout](../README.md#checkout-lokal) dan [penugasan](../README.md#penugasan-lokal) sudah diuji lokal. [Penjemputan dan harga aktual](../README.md#penjemputan-dan-harga-aktual) telah diuji sampai status menunggu pembayaran. [Pembayaran simulasi](../README.md#pembayaran-simulasi-lokal) sudah diuji hingga kuitansi. [Penyelesaian pesanan lokal](../README.md#penyelesaian-pesanan-lokal) sudah diuji hingga pelepasan kapasitas dan pendapatan tertahan. Pembayaran nyata, integrasi cloud dan alur produksi belum diuji secara terpadu.

## M06.6 · Keputusan staging

**Lulus lokal untuk alur M06. Staging belum siap.** Uji browser dan pemeriksaan PostgreSQL mencocokkan rating, riwayat komplain, foto, [pesan](../README.md#percakapan-lokal), pembayaran, pencairan serta refund simulasi. Hasil ini tidak mengesahkan tahap rilis cloud. Penilaian berdasarkan kode lokal, tanpa inspeksi ulang akun cloud.

1. Pertahankan [koneksi lokal](../server/db/local.ts) hanya untuk development dan tes. Siapkan Worker staging dan database Neon staging terpisah. Implementasikan koneksi dan runner migrasi khusus staging dengan pemeriksaan tujuan, lalu verifikasi identitas database dan hak akses sebelum memuat data fiktif.
2. [Router autentikasi](../server/auth/routes.ts) masih dibatasi ke local dan test. Pisahkan simulator, pasang OTP uji, sesi HTTPS dan kontrol akses staf. Jangan membuka akses cloud dengan sekadar menghapus pembatas lingkungan.
3. Sebelum menerima berkas nyata, siapkan R2 privat, migrasi referensi berkas, retensi dan penghapusan foto serta pesan. Batas tampilan 30 hari tidak menghapus pesan lama.
4. Sebelum pilot, tetapkan petugas eskalasi dan tenggat respons. Verifikasi refund melalui sandbox penyedia, rekonsiliasi eksternal, audit, alarm, pemulihan data, dan penanggung biaya. Uji migrasi atas riwayat lama, pagination moderasi dan saldo gabungan beberapa pesanan.

## M07 · Rencana staging setelah M06

**30 Desember 2026 · M07.1–M07.3 selesai dalam cakupan di bawah. M07.4 sedang diverifikasi.** Satu pelanggan uji harus dapat masuk, menyimpan profil, memuat ulang dan keluar melalui Vue, Hono, Hyperdrive dan Neon staging. Pertahankan pembatasan operator. Transaksi dan unggahan belum aktif.

Pemeriksaan metadata baca-saja pada akun yang tersedia menunjukkan satu Worker bernama `rapihin-web` dengan aset dan tanpa binding, nol konfigurasi Hyperdrive, serta satu proyek Neon `rapihin-web` (`dry-lake-10512710`, PostgreSQL 18, Singapore). Belum terlihat Worker atau proyek Neon staging terpisah. Status aktivasi R2, pemicu Git dan isi database cloud tidak diperiksa ulang. Inventaris ini berasal dari 29 Desember 2026. Periksa ulang sebelum M07.2.

### M07.1 · Pisahkan build dan konfigurasi secara lokal

**Verifikasi lokal 30 Desember 2026.** [Halaman status Vue](../staging/Status.vue) menggunakan komponen merek bersama dan memeriksa API tanpa login. `npm run build:staging` menghasilkan `dist-staging/`. Build demo `npm run build` dan pengembangan `npm run dev:auth` tetap terpisah.

- [Worker staging](../server/staging.ts) hanya melayani health dan readiness. [Konfigurasi Wrangler](../server/wrangler.staging.jsonc) memprioritaskan `/api` dan `/api/*`. Rute API asing mengembalikan 404 JSON. Reload `/status` berhasil. Tanpa database, readiness memberi 503. Lingkungan salah dan binding yang belum disetujui ditolak.
- [Pemilihan database lokal](../server/db/target.ts) terbatas ke dev dan tes. Worker staging tidak mengimpor router lokal. Pisahkan simulator dari [router autentikasi](../server/auth/routes.ts) sebelum memakai kembali rute bisnis di cloud.
- [Pemeriksaan CI](../.github/workflows/local-staging.yml) mencakup tipe, migrasi, unit, API, browser, build demo dan staging, pemindaian aset dan dry-run. Dua PostgreSQL sementara dari kosong dan dari `0011` mencapai 15 migrasi dan 41 tabel. Tes browser memakai port terpisah dan origin khusus tes. [Langkah verifikasi lokal](instalasi-cloudflare-neon.md#verifikasi-lokal-sebelum-menghubungkan-hyperdrive) tidak memerlukan kredensial cloud.

Workflow belum dijalankan di GitHub Actions. Verifikasi hasil CI di cabang kerja sebelum deploy. Belum ada koneksi Neon atau deploy staging dari tahap ini.

### M07.2 · Siapkan lingkungan terisolasi

**M07.2.1–2 · 30 Desember 2026.** Proyek staging `proud-shape-36088417` berada di Singapura, PostgreSQL 18.7. Migrator memiliki skema `app`. Peran aplikasi mendapat izin per tabel dan kolom sejak M07.3. Hak TEMP bawaan PUBLIC masih berlaku.

**M07.2.3 · proteksi anonim terverifikasi 30 Desember 2026.** [Staging](https://rapihin-web-staging.budiaramdhanrindi.workers.dev) memakai aplikasi Access `rapihin-staging` dan satu kebijakan `rapihin-staging-operators` untuk satu email, sesi 8 jam. Penyedia login adalah Cloudflare. Akses anonim ke `/`, `/api/health` dan `/api/ready` dialihkan ke login. Preview nonaktif. Produksi `rapihin-web` tetap pada versi `a182f0c1` dengan 100% trafik.

**M07.2.4 · konfigurasi terpasang 30 Desember 2026.** Log Access mengonfirmasi login operator. Peran `rapihin_staging_app` sudah LOGIN dan lolos kueri identitas langsung di Neon. Migrator tetap NOLOGIN. Worker staging memiliki `APP_ENV=staging` dan binding `HYPERDRIVE` ke `rapihin-staging-db`, memakai endpoint langsung dan cache kueri nonaktif. Hyperdrive memakai [TLS bawaan](https://developers.cloudflare.com/hyperdrive/configuration/tls-ssl-certificates-for-hyperdrive/).

**M07.2.5–M07.2.6 · staging aktif 30 Desember 2026.** Revisi `baeb84a` diterbitkan ke `rapihin-web-staging`. Versi `ee3ed488-09ef-4abf-a392-c37fedca0b20` menerima 100% trafik staging. Versi sebelumnya `3c692309-be70-4796-b71e-83dda6dc71b6` hanya menjawab 503. Produksi tetap `a182f0c1`. Pada [halaman status](https://rapihin-web-staging.budiaramdhanrindi.workers.dev/status), operator mengonfirmasi API terhubung dan database siap setelah pemeriksaan ulang. [Kueri kesiapan](../server/db/staging.mjs) memeriksa identitas database dan hak peran aplikasi.

Tiga jalur anonim tetap dialihkan ke Access. Sesuai persetujuan pemilik, penolakan email lain disimulasikan berdasarkan kebijakan aktif karena tidak ada akun kedua. Gangguan dan pemulihan diuji di PostgreSQL sementara melalui Hono dengan identitas Neon sintetis. Belum ada percobaan memutus koneksi cloud. Ulangi dengan akun kedua bila tersedia dan latih pemulihan cloud di target terisolasi sebelum pilot. Skema staging dilanjutkan pada M07.3.

[Pemeriksaan target](../scripts/staging-target.mjs) menggunakan [daftar tujuan](../server/staging-target.json) yang sudah memuat ID Hyperdrive. Proses deploy dan migrasi cloud otomatis belum terhubung ke pemeriksaan ini. Ikuti [urutan aktivasi](instalasi-cloudflare-neon.md#aktivasi-staging-m072).

- Ikuti [pemisahan lingkungan](instalasi-cloudflare-neon.md#1-inventarisasi-dan-pemisahan-lingkungan). Gunakan proyek Neon `rapihin-staging` yang sudah dibuat dan Worker `rapihin-web-staging` dengan data sintetis. Hindari menyalin data pengguna. Batasi akses staging ke tim uji dan pastikan tidak ada URL alternatif yang membuka akses publik.
- Terapkan pemeriksaan tujuan sebelum migrasi atau deploy. Cocokkan akun, Worker, ID proyek Neon, cabang, host, database dan peran dengan daftar target staging. Tolak `dry-lake-10512710` dan `rapihin-web`. Nama database `neondb` saja tidak membuktikan lingkungan. Gunakan kredensial migrator khusus di pekerjaan migrasi terpisah.
- Hubungkan [Hyperdrive ke endpoint Neon langsung](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/postgres-database-providers/neon/) dengan peran aplikasi terbatas. [Nonaktifkan cache kueri](https://developers.cloudflare.com/hyperdrive/concepts/query-caching/) untuk pembacaan sesi, izin dan saldo. Simpan rahasia runtime di Worker sesuai lingkungan. Verifikasi tujuan build dan deploy secara eksplisit sebelum mengaktifkan pemicu otomatis.

**Lulus bila** endpoint kesiapan terbatas operator membuktikan koneksi ke database dan peran staging, gangguan menghasilkan 503 tanpa detail rahasia, dan deployment produksi tetap sama.

### M07.3 · Latih migrasi dan pemulihan

**Selesai 30 Desember 2026.** [Baseline staging](../db/cloud/0000_staging.sql) diterapkan dua kali dalam transaksi terpisah pada cabang `br-aged-poetry-bs8xxfib`. Hasilnya 39 tabel aplikasi, empat peran bisnis, satu entri riwayat versi 0. Belum ada pengguna atau tarif. Lihat [perbedaan dengan lokal](rencana-database.md#baseline-staging-m073).

- [Uji database](../tests/integration/cloud-baseline.test.mjs) membuat ulang skema, menolak target produksi dan checksum berubah, lalu membandingkan hasil `pg_dump` dan `pg_restore` pada database terpisah di satu kontainer PostgreSQL 18 sementara. Ini belum mencakup pemulihan titik waktu Neon.
- Latihan rollback memakai Worker terisolasi `rapihin-rollback-drill` tanpa URL publik, preview atau binding. Cloudflare mengonfirmasi perpindahan A → B → A → B dan penghapusan Worker latihan. Staging tetap `ee3ed488` dan produksi tetap `a182f0c1`.
- Berikutnya M07.4. Pertahankan pembatasan akses operator selama persiapan OTP dan sesi pelanggan uji. Jangan aktifkan alur transaksi hanya karena tabelnya tersedia.

### M07.4 · Uji login dan profil nyata di staging

**Deploy staging f96f755e.** [Login pelanggan staging](instalasi-cloudflare-neon.md#login-pelanggan-staging-m074) memakai One-time PIN khusus operator. Pada versi 04ad52b7 operator menemukan 404 di `/status` dan Neon belum mencatat profil atau sesi. Build baru menyertakan berkas HTML untuk kedua halaman. [Alur lokal](instalasi-cloudflare-neon.md#demo-pelanggan-lokal) lulus otomatis dengan PostgreSQL sementara dan JWT sintetis. Enam jalur anonim dialihkan ke Access. Tunda M07.5 sampai operator memverifikasi versi baru dan data staging cocok dengan hasil browser.

Gunakan penyedia OTP mode uji dengan penerima terbatas, sesi HTTPS, proteksi lintas origin, pembatasan permintaan dan pencabutan sesi. Hubungkan satu alur pelanggan dari UI ke database. Verifikasi persistensi dari sesi baru, penolakan lintas akun dan peran, logout, serta log tanpa OTP atau data pribadi. Pastikan tampilan dashboard yang belum terhubung tidak menyatakan transaksi tersimpan.

### M07.5 · Perluas per fitur setelah alur pertama lulus

Hubungkan aktivasi mitra dan HR, pesanan, lalu pembayaran sandbox. Aktifkan foto hanya setelah R2 privat dan penghapusan teruji. Terapkan retensi pesan dan petugas eskalasi. Untuk pencairan serta refund, tetapkan penanggung biaya dan buktikan rekonsiliasi dengan penyedia. Jalankan kembali [syarat rilis](#urutan-kerja-dan-syarat-lanjut) sebelum membuka pilot. Promosikan revisi kode yang sama, tanpa membawa data dan kredensial staging.

## Titik awal sebelum M07 (riwayat)

**Kemajuan lokal.** Dua instance PostgreSQL, 15 migrasi hingga M06 dan [API autentikasi lokal](../README.md#api-autentikasi-lokal) sudah diuji. [Login Vue lokal](../README.md#login-dengan-postgresql-lokal) sudah diuji dengan sesi server. [Profil dan aktivasi lokal](../README.md#profil-dan-aktivasi-lokal) sudah diuji sampai konfirmasi materi contoh. Dashboard bisnis masih memakai akun demo. Belum ada penyedia OTP nyata atau migrasi cloud.

| Area | Bukti terakhir | Konsekuensi |
|---|---|---|
| Neon | [Verifikasi CLI dan MCP](testing/neon/README.md), PostgreSQL 18 Singapore. [Inventaris tabel](rencana-database.md) kosong pada database yang diperiksa. | Periksa target setiap migrasi. Jangan memakai URL lokal yang menunjuk produksi untuk pengembangan. |
| Cloudflare | Pembacaan MCP pada 28 Desember menemukan aset aktif di `rapihin-web`, binding kosong, observability aktif, nol konfigurasi Hyperdrive dan belum ada `rapihin-web-staging`. API R2 mengembalikan 403 kode 10042 dan meminta aktivasi. | Siapkan staging terpisah. Aktifkan penyimpanan privat sebelum mengumpulkan berkas nyata. |
| Repositori | [Skrip npm](../package.json) menyediakan `dev:api`, `test:api` dan `test:db`. `test:integration` menjalankan regresi browser. | Masukkan pemeriksaan API dan database ke CI yang terisolasi sebelum rilis. |

## Keputusan yang mendahului implementasi

Catat pengambil keputusan, tanggal, contoh perhitungan dan kasus pengecualian pada [PRD bagian 10](../platform_setrika_prd_arsitektur.md). Nilai dari demo dipakai untuk contoh pengujian sampai kebijakan disetujui.

| Penanggung jawab yang disarankan | Keputusan | Batas waktu |
|---|---|---|
| Produk dan operasional | Metode identitas per peran, persetujuan HR, training wajib, bukti dokumen, retensi | Sebelum M01–M02 |
| Operasional dan produk | Terima manual atau otomatis, batas waktu tawaran, kapasitas mitra, area, pembatalan dan bukti antar balik | Sebelum M03 |
| Produk dan keuangan | Tarif per kg atau potong, minimum, ongkir, komisi, revisi berat dan harga, kapan wajib bayar | Sebelum M03 |
| Keuangan dan layanan pelanggan | Penyedia pembayaran, sengketa, kerusakan, refund, waktu hak cair, transfer tertunda dan rekonsiliasi | Sebelum M04–M05 |
| Tim teknis dan pemilik layanan | Target ketersediaan, kehilangan data maksimum (RPO), waktu pulih maksimum (RTO), anggaran dan petugas insiden | Sebelum uji pemulihan |

## Urutan kerja dan syarat lanjut

Gunakan [kelompok migrasi M01–M06](rencana-database.md) dan [panduan instalasi](instalasi-cloudflare-neon.md). Kolom terakhir berisi bukti yang harus dikumpulkan. Tahap rilis cloud masih menunggu verifikasi.

| Tahap | Pekerjaan | Syarat lanjut |
|---|---|---|
| 0 · Isolasi | Siapkan PostgreSQL 18 lokal dan instance tes sementara. Keluarkan kredensial produksi dari lingkungan development. Setelah lokal lulus, buat proyek Neon staging dan Worker staging terpisah. Pertahankan proyek produksi. | Alur development berjalan tanpa internet setelah instalasi. Proses lokal menolak URL cloud. CI menolak target di luar instance tes. Peran aplikasi dan migrasi terpisah. |
| 1 · Koneksi | Tambahkan Hono, TypeScript, Wrangler, Drizzle, `pg` dan Hyperdrive staging. Pasang `GET /api/health` tanpa detail internal dan pemeriksaan kesiapan database terbatas untuk operator. | Build bersih, pemeriksaan tipe dan dry-run lulus. `SELECT 1` melalui Worker staging berhasil. Gangguan database menghasilkan 503 tersaring pada pemeriksaan kesiapan. SPA dapat dimuat ulang dan API asing memberi 404 JSON. |
| 2 · Identitas dan aktivasi | M01–M02. Uji daftar mitra, revisi HR, training, aktivasi, logout dan pencabutan akses. Aktifkan R2 privat jika berkas wajib. | Sesi berlaku lintas muat ulang, staf diuji per peran, keputusan ganda ditolak, pengguna lain tidak bisa mengambil profil atau dokumen. Status bertahan setelah berganti perangkat. |
| 3 · Pesanan | M03. Ganti data browser dengan API untuk customer dan mitra. Kunci kontrak request, response dan galat. Jalankan perhitungan harga di server. | Dua permintaan identik membuat satu order. Dua mitra berebut menghasilkan satu penugasan. Revisi harga lama ditolak. Alamat lama tetap benar sesudah profil berubah. |
| 4 · Transaksi sandbox | M04–M05. Integrasikan penyedia uji, bukti lunas, penyelesaian pekerjaan, pengembalian, dompet dan pencairan. | Notifikasi berulang atau tidak berurutan, kegagalan transaksi dan timeout transfer tidak menggandakan dana. Total pesanan, penyedia, pendapatan, pencairan dan saldo cocok sampai rupiah terakhir. |
| 5 · Operasional | M06 sesuai fitur pilot. Sediakan kanal komplain, jalur eskalasi, audit, alarm dan latihan insiden. Matikan fitur yang belum siap. | Ada petugas, prosedur gangguan dan hasil uji alarm. Akses lintas peran ditolak. Pemulihan ke database terisolasi terbukti memenuhi RPO dan RTO. |
| 6 · Pilot | Rilis revisi staging yang lulus ke satu area dengan batas pengguna dan transaksi yang disepakati. Pantau per hari sampai satu siklus pencairan lengkap. | Tidak ada akses tidak sah, selisih saldo atau transaksi ganda. Target latensi, biaya dan dukungan tercapai. Catat persetujuan sebelum memperluas area. |

## Daftar periksa sebelum pilot

- [ ] Revisi Git, versi Worker yang bisa dipulihkan, target database, versi migrasi, penanggung jawab dan waktu rilis tercatat. Pastikan hanya satu proses deploy per lingkungan.
- [ ] Tes regresi UI, unit API, integrasi PostgreSQL, migrasi dari kosong dan versi sebelumnya, serta kompatibilitas Worker lama lulus pada revisi kandidat.
- [ ] Akun dan sandi demo, simulasi OTP, bypass peran, QR demo dan tombol pelunasan simulasi tidak tersedia dalam build produksi. Uji akses langsung ke API dengan identitas salah, sesi kedaluwarsa dan peran yang dicabut.
- [ ] Uji pembatasan percobaan login, proteksi CSRF, akses objek privat dan validasi notifikasi penyedia. Verifikasi log tidak memuat nomor telepon, alamat lengkap, berkas atau token.
- [ ] Uji [target latensi dan biaya](rencana-neon.md#validasi-untuk-pengguna-di-jawa). Usulan p95 saat aktif di bawah 200 ms untuk daftar pesanan dan 500 ms untuk pembuatan. Laporkan waktu akses pertama secara terpisah.
- [ ] Pantau rasio 5xx, waktu kueri, pembayaran tertunda, antrean outbox, transfer tidak pasti, selisih saldo dan biaya. Uji alarm ke petugas dan catat siapa yang dapat menghentikan penerimaan order atau pencairan.
- [ ] Jalankan latihan rollback Worker dan pemulihan database serta bukti R2. Rekonsiliasi data keuangan terhadap penyedia. Simpan hasil tanpa rahasia di [indeks laporan](testing/README.md).

## Jika pilot bermasalah

Hentikan perluasan bila terjadi kebocoran data, pembayaran ganda, selisih saldo atau kegagalan pemulihan. Batasi operasi terdampak, pertahankan pencatatan notifikasi pembayaran dengan aman dan cegah transfer ulang otomatis. Pulihkan Worker sebelumnya jika masih kompatibel. Untuk korupsi data, ikuti [prosedur pemulihan](rencana-neon.md#pemulihan-dan-perpindahan-penyedia) dan cocokkan transaksi baru sebelum membuka penulisan. Catat insiden, koreksi dan bukti uji ulang.

## Cakupan lokal dan keputusan yang tersisa

[Alamat dan ketersediaan](../README.md#alamat-dan-ketersediaan-lokal) sudah diuji lokal. [Dompet simulasi M05](../README.md#dompet-simulasi-lokal) sudah diuji hingga pengembalian saldo, percobaan ulang dan finalisasi. [Rating dan komplain M06](../README.md#rating-dan-komplain-lokal) sudah diuji lokal sampai penutupan oleh admin dan pelepasan blokir dana. [M06.1](../README.md#statistik-dan-moderasi-rating-lokal) menambahkan statistik mitra dan moderasi yang dapat diaudit. Tentukan pedoman moderasi dan pengaruh rating terhadap penugasan sebelum pilot. [Foto bukti M06.2](../README.md#foto-komplain-lokal) tersimpan di PostgreSQL lokal dengan akses terbatas. Sebelum menerima foto nyata, uji akses R2 privat per lingkungan dan kebijakan retensi. [Riwayat komplain M06.3](../README.md#riwayat-komplain-lokal) mendukung eskalasi manual dan pembukaan ulang. [M06.4](../README.md#refund-simulasi-lokal) menguji pengaduan saat dana direservasi dan setelah pencairan, termasuk refund penuh simulasi. Kebijakan penanggung biaya nyata belum diputuskan. Sebelum pilot, tetapkan tenggat pengaduan, kewenangan petugas, bukti, eskalasi dan kompensasi. Aturan sementara satu komplain per pesanan dan penahanan sebelum reservasi perlu persetujuan bisnis. Tetapkan komisi, masa tahan dan kebijakan sengketa sebelum mengaktifkan saldo tersedia atau pencairan. Sebelum pembayaran nyata, lengkapi M04 dengan rekonsiliasi, refund, outbox dan integrasi penyedia. Tetapkan batas waktu mulai jemput, bukti serah terima, jumlah revisi dan proses eskalasi sengketa sebelum pilot. Tentukan penanganan pesanan yang tidak mendapat mitra sebelum slot dimulai. Sepakati wilayah nyata, tarif, batas waktu tawaran dan batas pesanan bersamaan. Tetapkan syarat dokumen dan kelulusan pelatihan sebelum aktivasi nyata. Sebelum staging, pilih penyedia OTP, kebijakan sesi staf, pemulihan akun, pembatasan per sumber, retensi audit dan pengelolaan rahasia. Uji isolasi CI serta konfigurasi cookie HTTPS. Jangan menjalankan migrasi produksi selama tahap ini.
