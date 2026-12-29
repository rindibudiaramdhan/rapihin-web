# Tahapan menuju rilis produksi rapih.in

**Penilaian 29 Desember 2026 · belum siap menerima transaksi nyata.** API lokal berhasil mengakses PostgreSQL. [Checkout](../README.md#checkout-lokal) dan [penugasan](../README.md#penugasan-lokal) sudah diuji lokal. [Penjemputan dan harga aktual](../README.md#penjemputan-dan-harga-aktual) telah diuji sampai status menunggu pembayaran. [Pembayaran simulasi](../README.md#pembayaran-simulasi-lokal) sudah diuji hingga kuitansi. [Penyelesaian pesanan lokal](../README.md#penyelesaian-pesanan-lokal) sudah diuji hingga pelepasan kapasitas dan pendapatan tertahan. Pembayaran nyata, integrasi cloud dan alur produksi belum diuji secara terpadu.

## M06.6 · Keputusan staging

**Lulus lokal untuk alur M06. Staging belum siap.** Uji browser dan pemeriksaan PostgreSQL mencocokkan rating, riwayat komplain, foto, [pesan](../README.md#percakapan-lokal), pembayaran, pencairan serta refund simulasi. Hasil ini tidak mengesahkan tahap rilis cloud. Penilaian berdasarkan kode lokal, tanpa inspeksi ulang akun cloud.

1. Pertahankan [koneksi lokal](../server/db/local.ts) hanya untuk development dan tes. Siapkan Worker staging dan database Neon staging terpisah. Implementasikan koneksi dan runner migrasi khusus staging dengan pemeriksaan tujuan, lalu verifikasi identitas database dan hak akses sebelum memuat data fiktif.
2. [Router autentikasi](../server/auth/routes.ts) masih dibatasi ke local dan test. Pisahkan simulator, pasang OTP uji, sesi HTTPS dan kontrol akses staf. Jangan membuka akses cloud dengan sekadar menghapus pembatas lingkungan.
3. Sebelum menerima berkas nyata, siapkan R2 privat, migrasi referensi berkas, retensi dan penghapusan foto serta pesan. Batas tampilan 30 hari tidak menghapus pesan lama.
4. Sebelum pilot, tetapkan petugas eskalasi dan tenggat respons. Verifikasi refund melalui sandbox penyedia, rekonsiliasi eksternal, audit, alarm, pemulihan data, dan penanggung biaya. Uji migrasi atas riwayat lama, pagination moderasi dan saldo gabungan beberapa pesanan.

## Titik awal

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

## Paket kerja pertama

[Alamat dan ketersediaan](../README.md#alamat-dan-ketersediaan-lokal) sudah diuji lokal. [Dompet simulasi M05](../README.md#dompet-simulasi-lokal) sudah diuji hingga pengembalian saldo, percobaan ulang dan finalisasi. [Rating dan komplain M06](../README.md#rating-dan-komplain-lokal) sudah diuji lokal sampai penutupan oleh admin dan pelepasan blokir dana. [M06.1](../README.md#statistik-dan-moderasi-rating-lokal) menambahkan statistik mitra dan moderasi yang dapat diaudit. Tentukan pedoman moderasi dan pengaruh rating terhadap penugasan sebelum pilot. [Foto bukti M06.2](../README.md#foto-komplain-lokal) tersimpan di PostgreSQL lokal dengan akses terbatas. Sebelum menerima foto nyata, uji akses R2 privat per lingkungan dan kebijakan retensi. [Riwayat komplain M06.3](../README.md#riwayat-komplain-lokal) mendukung eskalasi manual dan pembukaan ulang. [M06.4](../README.md#refund-simulasi-lokal) menguji pengaduan saat dana direservasi dan setelah pencairan, termasuk refund penuh simulasi. Kebijakan penanggung biaya nyata belum diputuskan. Sebelum pilot, tetapkan tenggat pengaduan, kewenangan petugas, bukti, eskalasi dan kompensasi. Aturan sementara satu komplain per pesanan dan penahanan sebelum reservasi perlu persetujuan bisnis. Tetapkan komisi, masa tahan dan kebijakan sengketa sebelum mengaktifkan saldo tersedia atau pencairan. Sebelum pembayaran nyata, lengkapi M04 dengan rekonsiliasi, refund, outbox dan integrasi penyedia. Tetapkan batas waktu mulai jemput, bukti serah terima, jumlah revisi dan proses eskalasi sengketa sebelum pilot. Tentukan penanganan pesanan yang tidak mendapat mitra sebelum slot dimulai. Sepakati wilayah nyata, tarif, batas waktu tawaran dan batas pesanan bersamaan. Tetapkan syarat dokumen dan kelulusan pelatihan sebelum aktivasi nyata. Sebelum staging, pilih penyedia OTP, kebijakan sesi staf, pemulihan akun, pembatasan per sumber, retensi audit dan pengelolaan rahasia. Uji isolasi CI serta konfigurasi cookie HTTPS. Jangan menjalankan migrasi produksi selama tahap ini.
