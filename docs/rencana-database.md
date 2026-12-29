# Rancangan PostgreSQL rapih.in

**Usulan 28 Desember 2026 · dasar kode `cf0a6b4`.** Target pertama adalah satu alur yang bisa diuji dari pendaftaran mitra hingga aktivasi oleh HR dan penyelesaian training. Pembayaran riil menunggu rekonsiliasi dan pemulihan teruji. Lihat [urutan rilis](kesiapan-produksi.md).

## Baseline staging M07.3

Pada 30 Desember 2026, [versi cloud 0000](../db/cloud/0000_staging.sql) merangkum perubahan lokal 0000–0014. Riwayat Drizzle lokal tetap utuh. Dari 41 tabel lokal, 39 dipakai di staging. Nama dan tipe kolom, nullability, kunci primer, relasi, batas unik serta aturan eksklusi dicocokkan melalui katalog PostgreSQL.

| Sumber lokal | Keputusan staging |
|---|---|
| 0000–0002 | Simpan hanya empat kode peran. Jangan isi training, area atau akun. RLS registrasi membatasi peran baru ke customer. Izin aplikasi mencakup identitas, audit append-only dan profil pelanggan. |
| 0003–0005 | Pertahankan eksklusi masa tarif dengan `btree_gist` di `public`. Jangan salin katalog layanan, parfum, zona atau tarif contoh. |
| 0006–0008 | Provider harus eksplisit. Tolak `local` dan tujuan `SIM-LOCAL`. Tidak ada pengisian ulang saldo. Aplikasi belum mendapat hak transaksi. |
| 0009–0012 | Pertahankan ulasan dan riwayat komplain. Tunda `complaint_files` sampai desain objek privat dan retensi tersedia. Jangan menyimpan RGB di Neon. |
| 0013–0014 | Tunda `refunds` khusus simulasi sampai kontrak penyedia siap. Struktur chat tersedia tanpa hak akses runtime. |

[Pembentuk transaksi](../scripts/staging-migration.mjs) memeriksa target sebelum menghasilkan pernyataan SQL. Jalankan hasilnya berurutan dalam satu transaksi, melalui koneksi pemilik staging yang disetujui. Pemeriksaan di server mencocokkan proyek, cabang, endpoint, database dan hak pemilik. Pemilik menyiapkan ekstensi dan skema riwayat. `SET LOCAL ROLE rapihin_staging_migrator` membatasi DDL aplikasi dan `rapihin.app_role` menentukan penerima izin. Jangan menjalankan SQL baseline secara terpisah.

`rapihin_migrations.history` berada di luar 39 tabel aplikasi. Jangan sunting versi 0000 setelah diterapkan. Migrasi cloud berikutnya dimulai dari 0001. Perluas runner dan verifikasi checksum versi lama sebelum menambahkan versi baru. Saat ini runner menolak versi asing. Nomor versi lokal berikutnya adalah 0015. Jangan menjalankan seluruh riwayat lokal pada Neon.

## Kondisi awal dan batasan

- Pemeriksaan metadata Neon MCP `get_database_tables` untuk `neondb` di cabang `production` mengembalikan `[]`. Tidak ada tabel yang terlihat di database tersebut. Pemeriksaan ini tidak mencakup database lain atau isi baris.
- [neon.ts](../neon.ts) mengatur layanan dan kebijakan cabang. Per 29 Desember 2026 [skema Drizzle M01](../server/db/schema/identity.ts) dan [migrasi pertama](../db/migrations/0000_m01_identity.sql) sudah diterapkan di PostgreSQL lokal. [PRD bagian 5 dan 6](../platform_setrika_prd_arsitektur.md) memuat model awal.
- [Login](../src/auth.js), [pendaftaran mitra](../src/applicants.js), [pesanan](../src/useOrders.js), [percobaan bayar](../src/customer/paymentAttempt.js), [pencairan](../src/partner/usePayouts.js) dan [chat](../src/customer/useDemoChat.js) masih memakai memori atau penyimpanan browser. Mulai database dengan data referensi yang disetujui. Jangan impor akun, identitas, status bayar, riwayat atau saldo demo. Jika ada data operasional di luar repo, inventarisasi dan rekonsiliasi lebih dahulu.
- `rapihin_dev` dan `rapihin_test` memiliki enam tabel M01, sembilan tabel M02, sebelas tabel M03, tiga tabel M04, lima tabel M05, tujuh tabel M06 serta katalog empat peran. Cakupan lokal M06 sudah tersedia. Layanan eksternal dan aturan pilot masih memerlukan verifikasi. Neon staging memakai baseline terpisah. Produksi tidak diubah. Ikuti [panduan lokal](instalasi-cloudflare-neon.md#5-migrasi-dan-pengembangan-lokal).

## Relasi inti

Diagram menampilkan jalur utama. Satu pesanan dapat memiliki beberapa versi harga dan percobaan pembayaran. Satu pencairan dapat mencakup pendapatan dari banyak pesanan.

```mermaid
erDiagram
    users ||--o{ user_roles : memiliki
    roles ||--o{ user_roles : memberi
    users ||--o| customer_profiles : pelanggan
    users ||--o| partner_profiles : mitra
    partner_profiles ||--o{ hr_verifications : ditinjau
    partner_profiles ||--o{ training_progress : belajar
    customer_profiles ||--o{ addresses : menyimpan
    customer_profiles ||--o{ orders : memesan
    orders ||--|{ order_items : berisi
    orders ||--o{ order_assignments : ditugaskan
    partner_profiles ||--o{ order_assignments : menerima
    orders ||--o{ order_quotes : dihitung
    order_quotes ||--o{ payments : ditagih
    payments ||--o{ payment_events : dikonfirmasi
    payments ||--o| refunds : dikembalikan
    complaints ||--o| refunds : mendasari
    orders ||--o| handovers : diserahkan
    orders ||--o| earnings : menghasilkan
    handovers ||--o| ratings : dinilai
    ratings ||--o{ rating_moderations : dimoderasi
    handovers ||--o| complaints : dilaporkan
    complaints ||--o| complaint_files : melampirkan
    complaints ||--|{ complaint_events : mencatat
    complaints ||--o{ chat_messages : dukungan
    order_assignments ||--o{ chat_messages : koordinasi
    users ||--o{ complaints : melaporkan
    partner_profiles ||--o| wallets : memiliki
    wallets ||--o{ wallet_transactions : mencatat
    wallets ||--o{ withdrawals : mencairkan
    withdrawals ||--|{ withdrawal_items : mencakup
    earnings ||--o{ withdrawal_items : dialokasikan
```

## Konvensi dan sumber skema

- Gunakan satu skema aplikasi `app`. `server/db/schema.ts` mengekspor modul `server/db/schema/*.ts`. Drizzle Kit menghasilkan SQL bernomor dan metadata di `db/migrations/`. Catat versi yang sudah diterapkan secara terpisah dari tabel aplikasi. Bekukan migrasi yang sudah dirilis.
- Gunakan `id uuid` sebagai PK internal kecuali kunci gabungan dan profil berkunci `user_id`. Semua referensi menggunakan FK bertipe sama dengan target. Gunakan `created_at timestamptz`, `updated_at` untuk baris yang bisa berubah, serta `version integer` untuk perubahan bersaing. Tampilkan waktu di `Asia/Jakarta`. Nomor publik `RPH-…` berasal dari sequence unik server.
- Kolom wajib memakai `NOT NULL`. Kolom waktu kejadian yang belum berlangsung boleh kosong. Kode status dibatasi `CHECK` atau tabel referensi. Batasi penghapusan induk transaksi dengan `RESTRICT`. Riwayat dan mutasi hanya boleh ditambah. Koreksi dengan entri baru yang merujuk entri lama.
- Simpan rupiah sebagai `bigint`. Kirim sebagai string desimal di JSON dan konversi secara eksplisit di klien. Nilai tagihan positif, biaya tidak negatif, mutasi bertanda. Simpan berat dalam gram bulat dan jumlah potong sebagai bilangan bulat. Batasi JSON ke salinan data yang perlu dipertahankan dengan versi format.

## Kelompok migrasi dan kamus data

M01–M06 adalah kelompok pekerjaan. Setiap kelompok boleh terdiri dari beberapa migrasi bernomor. Nama kolom berikut mencakup data utama dan aturan yang perlu diuji.

### M01 · Identitas dan audit

**Skema lokal sudah diterapkan.** [API autentikasi lokal](../README.md#api-autentikasi-lokal) mencakup registrasi setelah verifikasi, login, sesi dan logout. Penyedia OTP nyata dan mekanisme pemberian peran staf masih perlu dikembangkan.

- Status awal `pending`. `active` memerlukan satu kontak terverifikasi. Status lain adalah `suspended` dan `disabled`. Perubahan kontak membatalkan verifikasi kontak itu, menaikkan versi dan memperbarui waktu perubahan. Bila kontak terakhir yang terverifikasi diganti, ubah status menjadi `pending` dalam transaksi yang sama.
- Kebijakan baris `user_roles` membatasi INSERT role aplikasi pada `customer` dan `mitra` tanpa pengesahan staf. Peran mitra belum berarti lolos HR. API nantinya wajib memeriksa pemilik data dan otorisasi tiap permintaan. Pembacaan lintas akun belum dibatasi per pengguna oleh database.
- `token_hash` dan `destination_hash` berupa 64 digit heksadesimal kecil. Server harus menghasilkan nilai terlindungi, menyaring data audit dan memeriksa sesi aktif. Tantangan memakai referensi penyedia unik, kanal `phone` atau `email` dan batas percobaan yang diberikan server. Masa berlaku dan batas numerik belum ditetapkan sebagai kebijakan produk.
- Trigger, GRANT, serta pengisian katalog peran disertakan dalam SQL migrasi. Jangan mengganti SQL yang sudah diterapkan dengan hasil generate baru. Buat migrasi berikutnya untuk perubahan.

| Tabel | Kolom dan aturan |
|---|---|
| `users` | `phone_e164` dan `email_normalized` unik saat terisi, minimal satu wajib. Simpan waktu verifikasi, `display_name` dan `status`. Jangan menggabungkan akun otomatis dari data demo. |
| `roles`, `user_roles` | `roles.code` unik untuk customer, mitra, HR dan admin. PK gabungan `(user_id, role_id)`, simpan pemberi dan waktu pemberian. Pendaftaran publik tidak dapat memberi peran staf. |
| `sessions` | FK pengguna, `token_hash` unik, `expires_at`, `revoked_at`. Periksa masa berlaku, akun dan peran pada server. Logout mencabut sesi. |
| `auth_challenges` | Tujuan, identitas terproteksi, batas percobaan, kedaluwarsa, waktu pakai dan referensi penyedia OTP. Tetapkan metode login sebelum finalisasi. Jangan menyimpan kode mentah. |
| `audit_logs` | Aktor atau proses sistem, tindakan, jenis dan ID objek, waktu, `request_id`, hasil dan alasan tersaring. Catat perubahan izin dan tindakan staf tanpa token atau isi dokumen. |

### M02 · Profil, wilayah dan aktivasi

**Tersedia lokal.** [Migrasi 0001](../db/migrations/0001_m02_profiles.sql) menerapkan `customer_profiles` (nama panggilan), `partner_profiles`, `hr_verifications`, `training_materials` dan `training_progress`. [API profil](../server/auth/profiles.ts) memakai sesi M01. GET dan POST di `/api/auth/profiles/customer` serta `/mitra` mengakses profil sendiri. Di bawah prefiks yang sama, `/hr` menyediakan antrean dan keputusan per revisi. POST `/training` mencatat konfirmasi materi wajib dan mengaktifkan mitra jika seluruh materi wajib sudah selesai. Perubahan dan audit berada dalam satu transaksi. Pengajuan awal mengirim revisi 0. Konflik versi atau status menghasilkan HTTP 409.

[Migrasi 0002](../db/migrations/0002_m02_areas.sql) menambah empat tabel area dan alamat. [API area](../server/auth/areas.ts) memakai prefiks `/api/auth/profiles`. GET `/areas` mengembalikan wilayah aktif. GET dan POST `/addresses` dibatasi ke customer pemilik sesi. Aksi `save`, `main` dan `archive` memakai kunci transaksi per customer dan indeks unik parsial. Alamat mengacu ke `users.id` agar tidak perlu menyimpan nama panggilan lebih dulu.

GET `/coverage` mengembalikan cakupan, ketersediaan dan `eligibleAreas` milik mitra. POST mengganti seluruh cakupan dan ketersediaan secara atomik untuk profil aktif. Kelayakan awal mensyaratkan akun dan profil aktif, peran mitra, status tersedia dan area yang masih aktif. Selama ada penugasan aktif, daftar area yang memenuhi syarat kosong.

**Batas lokal.** Satu materi contoh dengan konfirmasi baca. Belum ada ujian, antarmuka penangguhan, pengelolaan wilayah oleh admin atau berkas privat. Profil mitra menyimpan isian terkini dan riwayat keputusan HR per revisi. Rincian target lengkap ada di bawah.

| Tabel | Kolom dan aturan |
|---|---|
| `customer_profiles`, `addresses` | Profil memakai PK sekaligus FK `user_id → users.id`. Alamat memuat `customer_id`, area, penerima, kontak, alamat dan petunjuk. Maksimal satu alamat utama aktif per customer. |
| `partner_profiles`, `hr_verifications` | PK profil `user_id`. Simpan pengalaman, kendaraan, status dan revisi profil. Setiap keputusan menyimpan mitra, petugas HR, revisi yang dilihat, keputusan, alasan dan waktu. Unik per mitra dan revisi. |
| `service_areas`, `partner_service_areas`, `partner_availability` | Kode area unik, PK pasangan mitra dan area. Satu baris ketersediaan per mitra dengan `available` dan waktu perubahan. Ketersediaan berbeda dari kelulusan. |
| `training_materials`, `training_progress`, `training_assessments` | Materi unik per kode dan versi, penanda wajib. Progres unik per mitra dan versi materi. Simpan nomor percobaan dan nilai bila ujian diwajibkan. |
| `files`, `partner_documents` | Kunci objek R2 privat unik, pemilik, jenis, ukuran, status pemeriksaan dan batas retensi. Kaitkan dokumen dengan mitra, jenis dokumen dan revisi. Otorisasi setiap unduhan. |

Usulan transisi mengikuti [status pelamar](../src/applicants.js). `verifikasi → revisi → verifikasi` menaikkan revisi saat dikirim ulang. HR dapat memilih `ditolak` atau `training`. Sistem hanya mengubah `training → aktif` setelah seluruh kewajiban terpenuhi. Penangguhan menutup akses menerima tugas. Catat keputusan dan perubahan profil dalam transaksi yang sama.

### M03 · Katalog dan pesanan

**Checkout lokal.** [Migrasi 0003](../db/migrations/0003_m03_orders.sql) menerapkan layanan, parfum, tarif, pesanan, satu item per pesanan dan riwayat status. Tarif aktif saat checkout berlaku untuk area alamat. Periode tarif memakai batas awal inklusif dan akhir eksklusif. Data contoh Cilandak dan Pasar Minggu memakai tarif sama, reguler Rp7.000/kg, hanger Rp8.000/kg dan bahan sensitif Rp15.000/potong. Minimum 1 kg atau 1 potong. Ongkir Rp10.000 dan komisi sementara 0. Slot tiga jam dimulai 08.00, 13.00 atau 16.00 WIB sesuai formulir demo. Angka dan jadwal ini belum disetujui untuk produksi.

[API lokal](../server/auth/orders.ts) memakai sesi customer di `/api/auth/orders`. GET `/catalog` memuat tarif dan opsi aktif. POST `/estimate` menerima `address`, `tariff`, `perfume` (UUID), `amount` (gram atau potong), `day` (YYYY-MM-DD) dan `slot` (HH:mm). Server menghitung estimasi rupiah dan mengirim `fingerprint`. POST `/create` menambahkan fingerprint serta `key` UUID. Server memeriksa ulang estimasi dan alamat, menyimpan salinan data serta audit atomik. Pengulangan identik mengembalikan kode pesanan semula. Kunci sama dengan payload berbeda atau estimasi kedaluwarsa menghasilkan 409. Kunci baru berlaku untuk pesanan baru.

GET `/list` hanya menampilkan pesanan sendiri. POST `/cancel` menerima `code` untuk membatalkan `requested` atau `accepted`. Pembatalan menutup tawaran tertunda dan penugasan aktif serta menulis riwayat dalam satu transaksi.

**Penugasan lokal.** [Migrasi 0004](../db/migrations/0004_m03_dispatch.sql) menambahkan dua tabel dengan indeks unik parsial untuk satu tugas aktif per pesanan dan per mitra. [API mitra](../server/auth/dispatch.ts) memakai POST `/api/auth/dispatch/sync` untuk mencari pesanan pihak lain yang masih `requested` dan belum memasuki slot. Saat sinkronisasi, mitra aktif, tersedia, bebas tugas dan sesuai area mendapat tawaran selama maksimal lima menit. Tawaran kedaluwarsa diganti dengan ID baru selama masih memenuhi syarat. Tidak ada proses latar saat semua browser tutup.

POST `/api/auth/dispatch/respond` menerima `id` tawaran dan `decision` (`accept` atau `decline`). Penolakan mengakhiri tawaran bagi mitra itu. Server mengunci profil dan pesanan serta memeriksa kelayakan dan tenggat. Penerimaan menutup tawaran lain dan menulis status `accepted`, penugasan, riwayat dan audit. Konflik menghasilkan 409. Kontak hanya dikembalikan kepada mitra yang memegang tugas aktif. Batas kapasitas dan durasi bersifat sementara. Urutan prioritas mitra, eskalasi pesanan tanpa mitra dan batas waktu mulai jemput masih perlu ditetapkan.

**Pengukuran dan persetujuan lokal.** [Migrasi 0005](../db/migrations/0005_m03_quotes.sql) mengaitkan item dengan pengukuran dan revisi harga pada pesanan yang sama. Indeks unik membatasi satu revisi terbuka dan satu persetujuan per pesanan. Keputusan tersimpan tidak dapat ditimpa. [API harga](../server/auth/quotes.ts) menggunakan POST di bawah `/api/auth/quotes` dengan `code` dan `version` pesanan. Ambil versi terkini dari daftar customer atau sinkronisasi tugas. Konflik versi atau status menghasilkan 409. Perbarui data sebelum mencoba kembali.

- `/pickup` mengubah `accepted` menjadi `pickup`. Hanya mitra aktif yang ditugaskan dapat memulai dan mengukur. Simulasi belum mengunci waktu mulai berdasarkan slot.
- `/measure` menerima `amount` dalam gram atau potong sesuai unit item. Server memakai tarif, minimum dan ongkir yang disalin saat checkout, membulatkan jasa ke rupiah terdekat lalu menambahkan ongkir. Pengukuran dari `pickup` atau `disputed` selalu membuat revisi baru dan membawa status ke `review`.
- `/decide` hanya untuk customer pemilik saat `review`. Kirim `revision` harga dan `decision`. Nilai `dispute` mengharuskan `reason` 1–300 karakter dan memindahkan status ke `disputed`. Nilai `approve` menyetujui revisi terbuka dan memindahkan status ke `payment`. Hasil pengukuran, harga, alasan dan waktu tersedia di `quotes` kedua pihak. Tiap perubahan status menulis riwayat dan audit dalam transaksi yang sama.

**Penyelesaian lokal.** [API penugasan](../server/auth/dispatch.ts) menerima POST `/api/auth/dispatch/progress` dengan `code`, `version` dan `next`. Hanya mitra aktif yang sedang ditugaskan dapat melanjutkan urutan `paid → ironing → ready → returning → delivered`. Server mengunci baris penugasan dan pesanan, memeriksa pembayaran yang diterapkan terhadap harga disetujui, dan menolak versi lama atau loncatan tahap dengan 409.

Langkah `delivered` meminta `recipient` (1–100 karakter) dan menerima `note` opsional (maksimal 180). Mitra mencatat penerima. Belum ada verifikasi independen lewat OTP atau foto. Satu transaksi mencatat serah terima, menutup penugasan, menulis pendapatan tertahan, status, riwayat serta audit. Customer melihat `handover` pada daftar pesanannya. Sinkronisasi mitra memberi lima ringkasan tugas selesai terbaru tanpa alamat dan kontak.

| Tabel | Kolom dan aturan |
|---|---|
| `services`, `perfume_options`, `tariffs` | Kode katalog unik. Tarif per layanan, area, unit, tarif satuan, minimum, ongkir, komisi dalam basis poin dan masa berlaku. Cegah dua periode berlaku tumpang tindih untuk kombinasi sama. |
| `orders` | `public_code` unik, `customer_id`, `area_id`, `address_id`, salinan alamat dan kontak, opsi parfum, awal dan akhir slot, status, versi, `idempotency_key`, `request_hash`. Pastikan awal sebelum akhir dan alamat milik customer. |
| `order_items` | FK order, layanan dan tarif. Bekukan nama, unit, tarif, minimum dan jumlah estimasi. MVP membuat satu baris per order. Jangan menerima harga dari browser. |
| `order_offers`, `order_assignments` | Tawaran menyimpan order, mitra, waktu habis dan jawaban. Penugasan menyimpan order, mitra, waktu diterima, waktu berakhir dan alasan. Hanya satu penugasan aktif per order. |
| `order_weight_records`, `order_quotes` | Pengukuran per item dan revisi, pembuat, gram atau potong. Penawaran harga per order dan revisi merujuk pengukuran, ongkir, nilai jasa, total, keputusan customer serta waktu. Satu revisi disetujui per order. |
| `order_status_histories`, `order_photos`, `handovers` | Riwayat unik `(order_id, version)` berisi asal, tujuan, aktor, waktu dan alasan. Foto menghubungkan order, tahap dan file. Serah terima unik per order dengan penerima, mitra, waktu dan bukti sesuai kebijakan. |

Ikuti [status customer](../src/orders.js) dan [tugas mitra](../src/partner/workflow.js) sebagai kontrak awal. Aktivitas mencari mitra berada di `order_offers` selama order berstatus `requested`. Hindari menyimpan dua rangkaian status paralel dari PRD dan UI.

| Perpindahan | Aktor dan prasyarat |
|---|---|
| `requested → accepted → pickup` | Mitra aktif menerima tawaran yang belum habis lalu memulai penjemputan. |
| `pickup → review → disputed → review` | Mitra mencatat hasil aktual. Jika customer meminta tinjauan, buat revisi baru dan pertahankan versi lama. |
| `review → payment → paid` | Customer menyetujui revisi terbaru. Hanya konfirmasi pembayaran terverifikasi yang dapat menandai lunas. |
| `paid → ironing → ready → returning → delivered` | Mitra yang ditugaskan melaporkan setiap tahap. Serah terima wajib dicatat sebelum penutupan. |
| `requested / accepted → cancelled` | Usulan awal sebelum penjemputan. Batalkan tawaran dan tutup penugasan secara atomik. Finalisasi biaya pembatalan dan aturan sengketa sebelum pilot. |

**Contoh uji dari demo.** Untuk layanan reguler 0,5 kg dengan minimum tagihan 1 kg, tarif Rp7.000/kg dan ongkir Rp10.000, estimasi Rp17.000. Hasil aktual 1,2 kg menghasilkan Rp18.400. Layanan `pcs` hanya menerima jumlah potong bulat positif. Batas input kg demo 500–30.000 gram kelipatan 100 gram. Uji kembali minimum, pembulatan dan batas dengan pemilik bisnis sebelum menjadikannya aturan produksi.

### M04 · Pembayaran dan pengembalian dana

**Tersedia lokal.** [Migrasi 0006](../db/migrations/0006_m04_payments.sql) menambah `payments`, `payment_events` serta `receipts`. [API simulasi](../server/auth/payments.ts) hanya tersedia dalam mode local dan test. Tabel di bawah juga mencakup rancangan lanjutan. Refund nyata, outbox, rekonsiliasi operasional, kredensial dan webhook penyedia nyata belum diterapkan.

- POST `/api/auth/payments/issue` menerima `code` dan `method` (`QRIS` atau `VA`). Server memeriksa pemilik, mengunci pesanan dan menyalin total IDR dari revisi disetujui. Satu tagihan aktif per pesanan. Pengulangan metode sama mengembalikan referensi yang sama. Ganti metode setelah gagal atau lewat tenggat 15 menit. Daftar pesanan menampilkan status kedaluwarsa dari jam server. Baris lama diperbarui saat penerbitan berikutnya.
- POST `/api/auth/payments/simulate` menerima `reference` dan `kind` (`paid` atau `failed`) milik customer. Simulator membentuk dan menandatangani notifikasi lokal di server. Hanya mode test membuka POST `/api/auth/payments/webhook` untuk menguji handler yang sama dengan tanda tangan atas isi permintaan. Protokol ini khusus simulasi.
- Notifikasi yang lolos verifikasi dicatat satu kali per ID kejadian. Referensi asing dan rincian yang tidak cocok dicatat untuk ditinjau. Pembayaran berhasil pada tagihan yang sudah gagal atau kedaluwarsa masuk `reconcile`. Hanya pelunasan yang diterapkan mengubah pesanan menjadi `paid` dan membuat satu kuitansi dalam transaksi yang sama. Tidak ada pencairan otomatis. GET `/api/auth/orders/list` memuat riwayat percobaan dan kuitansi milik customer.

| Tabel | Kolom dan aturan |
|---|---|
| `payments` | Satu baris per percobaan berisi order, revisi harga yang disetujui, metode, penyedia, ID eksternal, nilai, status, kedaluwarsa dan waktu lunas. Unik per penyedia dan ID eksternal. Maksimal satu pembayaran yang diterapkan ke order. |
| `payment_events` | Unik `(provider, event_id)`. Simpan referensi pembayaran jika sudah ditemukan, jenis, waktu terima, hasil verifikasi dan status pemrosesan. Tandai kejadian yang belum cocok untuk diperiksa. |
| `receipts`, `refunds` | Nomor kuitansi unik, satu per pembayaran sah dengan salinan rincian. Pengembalian dana menyimpan pembayaran, jumlah, alasan, pengesah, status dan kunci idempotensi unik. Kunci pembayaran sebelum mengecek batas total refund. |
| `outbox_events` | Jenis, ID objek, kunci deduplikasi unik, waktu siap, jumlah percobaan dan hasil. Tulis bersama transaksi bisnis. Proses pengiriman ke layanan luar setelah commit. |

Ganti [timer pembayaran browser](../src/customer/payment.js) dengan `expires_at` server. Perpanjangan membuat percobaan baru. Jika dua percobaan sama-sama dibayar, catat keduanya dan arahkan kelebihan ke rekonsiliasi. Gunakan `applied_at` sebagai penanda penerapan yang tetap ada setelah refund. Jangan menurunkan status lunas karena notifikasi kedaluwarsa yang terlambat.

### M05 · Pendapatan dan pencairan

**Dasar lokal.** [Migrasi 0007](../db/migrations/0007_fulfillment.sql) menambahkan `handovers` dan `earnings`. Setiap pesanan selesai memiliki satu catatan pendapatan yang terikat pada mitra penerima tugas. Komisi dibulatkan ke rupiah terdekat dari nilai jasa disetujui tanpa ongkir dikalikan `commission_bps` saat checkout, dibagi 10.000. Tarif lokal masih 0 basis poin. Contoh 12% di bawah hanya ilustrasi. Pendapatan mulai dalam status `held` dengan `eligible_at` kosong. [Migrasi 0008](../db/migrations/0008_m05_wallet.sql) mengisi mutasi untuk pendapatan lama dan memasang trigger kredit saat serah terima baru. Role aplikasi hanya bisa menambah dan membaca mutasi.

**API simulasi lokal** di [wallet.ts](../server/auth/wallet.ts) menggunakan sesi mitra aktif pada `/api/auth/wallet`. Kunci baris profil yang sama dengan serah terima mengurutkan perubahan per mitra. Setiap perubahan dan audit disimpan dalam satu transaksi.

- `GET /summary` menghitung saldo dari seluruh mutasi, menampilkan 30 mutasi dan 10 pencairan terbaru. Nilai rupiah berupa string bilangan bulat. Saldo tertahan mencakup pendapatan yang belum dilepas dan dana yang sedang diproses. Komplain M06 juga memindahkan bagian saldo tersedia yang diblokir ke tampilan tertahan. Jika saldo berbeda dari total pendapatan menurut status atau detail transfer tidak cocok, `consistent=false` dan perubahan diblokir.
- `POST /release` dengan `{}` melepas semua pendapatan positif berstatus `held` menjadi `available` dan mencatat waktu kelayakan. Tombol ini menggantikan aturan masa tahan selama simulasi.
- `POST /withdraw` menerima `key` UUID dan `amount` sebesar seluruh saldo tersedia. Pengulangan kunci dan nominal mengembalikan ID yang sama. Maksimal satu pengajuan terbuka per dompet. Pendapatan menjadi `reserved`.
- `POST /simulate` menerima `id` dan `outcome`. Dari `pending`, hasil `unknown` mempertahankan reservasi. Dari kedua status terbuka, `paid` menuntaskan pembayaran dan `failed` mengembalikan dana ke `available`. Percobaan baru setelah gagal memerlukan kunci baru. Produksi memerlukan konfirmasi dari penyedia dan otorisasi terpisah. Jangan aktifkan simulator di cloud.

| Tabel | Kolom dan aturan |
|---|---|
| `earnings` | `order_id` unik, mitra, nilai jasa, persentase komisi yang dibekukan, komisi, nilai bersih, waktu layak cair dan status penahanan. Nilai bersih = jasa dikurangi komisi. |
| `wallets`, `wallet_transactions` | Satu dompet per mitra dalam IDR. Mutasi mencatat dompet, jenis, sumber, kunci unik per kejadian bisnis dan perubahan saldo tersedia serta tertahan. Hitung saldo dari jumlah mutasi. Rencana koreksi memerlukan referensi pembalik. |
| `withdrawals`, `withdrawal_items` | Simulasi manual menyimpan dompet, jumlah, tujuan tetap `SIM-LOCAL`, status, kunci permintaan dan referensi transfer unik. Otomatisasi, tujuan terproteksi dan tautan antarpercobaan masih direncanakan. Detail memakai PK `(withdrawal_id, earning_id)` serta `released_at` untuk alokasi yang gagal definitif. |

Contoh sebelumnya menghasilkan jasa Rp8.400. Dengan rumus [komisi demo](../src/partner/workflow.js) 12% per pesanan di luar ongkir, komisi Rp1.008 dan pendapatan Rp7.392. [Jadwal Jumat dan retry](../src/partner/payouts.js) masih simulasi. Tentukan otoritas persetujuan, masa tahan, hari libur dan penanganan refund setelah pencairan.

| Kejadian | Δ tersedia | Δ tertahan | Perlindungan |
|---|---:|---:|---|
| Serah terima | 0 | +7.392 | Satu kredit per pesanan |
| Pendapatan layak cair | +7.392 | −7.392 | Satu pelepasan per pendapatan |
| Pencairan diajukan | −7.392 | +7.392 | Kunci profil dan alokasi pendapatan |
| Transfer berhasil | 0 | −7.392 | Finalisasi satu kali |
| Alternatif jika gagal definitif | +7.392 | −7.392 | Lepas alokasi satu kali, simpan percobaan lama |

Jika hasil transfer belum pasti, pertahankan dana tertahan sampai rekonsiliasi. Jangan mengirim ulang hanya karena timeout. Cocokkan nilai transfer dengan total detail dan mitra pemilik dompet.

### M06 · Kualitas dan dukungan

[Migrasi 0009](../db/migrations/0009_m06_quality.sql) mengaitkan `ratings` dan `complaints` ke `handovers` dengan kunci primer `order_id`. [API lokal](../server/auth/quality.ts) di `/api/auth/quality` mencatat audit pada transaksi yang sama.

- `POST /rate` menerima `code` dan `score` bulat 1–5. `POST /report` menerima `code`, `category` (`quality`, `damage`, `missing` atau `other`) dan `detail` 1–500 karakter. Hanya pemilik pesanan selesai dapat mengirim sekali per jenis. `GET /api/auth/orders/list` menyertakan nilai, laporan dan jawaban untuk pemilik.
- `GET /queue` menampilkan komplain terbuka terlama lebih dahulu bagi admin. `POST /resolve` menerima `code`, `version` terakhir dan `resolution` 1–500 karakter. Pelanggan dan mitra terkait tidak dapat menutup komplain meski berperan admin. Status berubah sekali dari `open` ke `resolved` dengan petugas dan waktu penyelesaian.
- Kunci profil mitra mengurutkan pembukaan dan penyelesaian komplain terhadap pelepasan dan reservasi. Selama terbuka, `held` tidak dapat dilepas dan `available` tidak dapat direservasi untuk pesanan itu. `disputed` pada ringkasan dompet menunjukkan bagian dana yang diblokir. Pembatasan dihitung saat membaca saldo tanpa mutasi kas baru. Pesanan lain tetap dapat dicairkan.
- Jika pencairan sudah `reserved` atau `paid`, admin perlu meninjau transfer secara manual. Bila transfer gagal saat komplain terbuka, dana yang kembali tetap diblokir. Tidak ada refund otomatis.
#### M06.1 · Statistik dan moderasi rating

[Migrasi 0010](../db/migrations/0010_rating_moderation.sql) menyimpan setiap keputusan di `rating_moderations`. Peran aplikasi hanya memiliki akses baca dan tambah pada tabel ini. Rating tanpa keputusan berlaku sebagai versi 0 dan masuk statistik. Semua endpoint berikut memakai awalan `/api/auth/quality`.

- `GET /stats` mengembalikan jumlah per skor untuk pesanan mitra aktif dalam sesi. Hanya rating yang ditampilkan yang dihitung. Antarmuka menghitung rata-rata tertimbang dari jumlah per bintang, tanpa membagikan rincian pelanggan.
- `GET /ratings?page=0` menampilkan sepuluh rating terbaru per halaman untuk admin, termasuk status dan alasan terakhir. Pesanan yang melibatkan admin tersebut dikecualikan dari pembacaan maupun moderasi.
- `POST /moderate` menerima `code`, `version` saat ini, `hidden` boolean dan `reason` internal sepanjang 1–300 karakter. Perubahan status dan audit dicatat dalam satu transaksi. Kunci primer `(order_id, version)` menolak keputusan bersamaan untuk versi berikutnya. Versi usang atau status sama menghasilkan 409. Skor pelanggan tidak berubah.
- Rating belum menentukan kelayakan atau urutan penugasan. Keputusan bisnis mengenai batas nilai masih terbuka.

#### M06.2 · Bukti komplain

[Migrasi 0011](../db/migrations/0011_complaint_files.sql) menambahkan `complaint_files`. `POST /report` menyimpan satu foto opsional dalam transaksi komplain. Browser memeriksa format, ukuran dan dekode, lalu mengirim `photo` berisi `width`, `height` dan `rgb` base64 tanpa metadata. Server memvalidasi dimensi 1–512 dan panjang empat karakter per piksel. Hanya endpoint laporan menerima hingga 1.052.672 byte. `GET /photo/:code` memeriksa akses pelapor atau admin independen, mencatat audit dan meminta agar respons tidak disimpan di cache. Penyimpanan PostgreSQL ini khusus lokal. Sebelum menggunakan foto nyata, tetapkan retensi dan siapkan migrasi lanjutan untuk menyimpan referensi objek sesuai [rencana penyimpanan privat](rencana-neon.md).

#### M06.3 · Riwayat komplain

[Migrasi 0012](../db/migrations/0012_complaint_events.sql) mencatat pengajuan dan penyelesaian lama di `complaint_events`. Setiap tindakan menambah satu versi beserta pelaku, waktu dan catatan. Riwayat yang terlihat pelanggan tidak menyertakan ID pelaku.

Admin independen dapat mengirim `POST /escalate` untuk menandai komplain terbuka yang perlu ditinjau. Status tetap terbuka dan dana tetap diblokir. Pelapor dapat mengirim `POST /reopen` setelah penyelesaian. Keduanya menerima `code`, `version` terakhir dan `note` 1–500 karakter. Versi kedaluwarsa ditolak dengan 409. Pembukaan ulang mempertahankan bukti dan kembali memblokir pendapatan yang belum direservasi. Eskalasi lokal belum mengirim notifikasi eksternal.

#### M06.4 · Refund penuh simulasi

[Migrasi 0013](../db/migrations/0013_simulated_refunds.sql) mencatat maksimal satu refund per transaksi dan per komplain. Admin independen mengirim `POST /api/auth/quality/refund` dengan `code`, `version`, `key` UUID, `amount` rupiah string dan `note`. Server mengunci profil dan pembayaran, mencocokkan kuitansi, nominal penuh, alokasi pendapatan, mutasi keluar dan saldo. Transfer yang belum pasti tidak memenuhi syarat. Hasil simulasi, audit dan penutupan komplain dicatat bersama. Permintaan identik dengan kunci yang sama dapat diulang. Kunci baru tidak dapat mengembalikan dana dua kali. Pembayaran asli dan saldo mitra tetap utuh. Belum mendukung refund parsial atau penyedia nyata.

#### M06.5 · Percakapan lokal

[Migrasi 0014](../db/migrations/0014_chat_messages.sql) menyimpan pesan teks di `chat_messages`. Setiap pesan terkait tepat satu penugasan atau komplain. ID penugasan atau komplain berfungsi sebagai ID percakapan sehingga tidak diperlukan tabel percakapan tambahan.

`POST /api/auth/chat/sync` menerima `code` dan `thread` berupa UUID penugasan aktif atau `support` untuk komplain terbuka. Hanya pelanggan dan mitra yang ditugaskan dapat mengakses percakapan penugasan. Pelapor dan admin independen dapat mengakses dukungan. Membuka ulang kasus memulihkan akses ke percakapan dukungan yang sama. Untuk mengirim sertakan `message` 1–500 karakter dan `key` UUID unik per pengirim dan percakapan. Respons berisi 50 pesan terbaru dalam 30 hari tanpa ID pengirim. Jangka baca ini tidak menghapus data. Tetapkan retensi dan pembersihan sebelum data nyata.

#### Dukungan lanjutan

- [Chat demo](../src/customer/useDemoChat.js) tetap terpisah dari pesan di portal lokal. Jangan salin riwayat demo ke database.
- Komplain dan eskalasi wajib tersedia saat pilot, setidaknya melalui prosedur manual yang tercatat. Sembunyikan chat dan rating bila belum siap.

## Integritas dan akses konkuren

Pastikan data yang ditautkan benar-benar berasal dari transaksi yang sama. Tambahkan kunci unik pasangan di tabel induk sebelum membuat FK gabungan berikut.

| Tabel anak | Referensi | Kesalahan yang dicegah |
|---|---|---|
| `orders(customer_id, address_id)` | `addresses(customer_id, id)` | Customer memakai alamat akun lain |
| `order_weight_records(order_id, item_id)` | `order_items(order_id, id)` | Hasil timbang tersimpan pada pesanan lain |
| `order_quotes(order_id, measurement_id)` | `order_weight_records(order_id, id)` | Harga dihitung dari pengukuran pesanan lain |
| `payments(order_id, quote_id)` | `order_quotes(order_id, id)` | Pembayaran dikaitkan ke penawaran pesanan lain |

Model satu pengukuran per revisi harga berlaku untuk MVP satu item per pesanan. Sebelum mendukung beberapa item, tambahkan rincian per revisi untuk mengaitkan setiap item dengan pengukuran dan subtotal yang disetujui.

Contoh indeks inti untuk diterjemahkan ke Drizzle setelah nama kolom disepakati. Ini potongan desain, belum menjadi migrasi.

```sql
CREATE UNIQUE INDEX orders_request ON app.orders (customer_id, idempotency_key);
CREATE INDEX orders_customer_page ON app.orders (customer_id, created_at DESC, id DESC);
CREATE UNIQUE INDEX active_assignment ON app.order_assignments (order_id)
  WHERE ended_at IS NULL;
CREATE UNIQUE INDEX accepted_quote ON app.order_quotes (order_id)
  WHERE decision = 'approved';
CREATE UNIQUE INDEX applied_payment ON app.payments (order_id)
  WHERE applied_at IS NOT NULL;
CREATE UNIQUE INDEX allocated_earning ON app.withdrawal_items (earning_id)
  WHERE released_at IS NULL;
CREATE INDEX wallet_history ON app.wallet_transactions (wallet_id, created_at DESC, id DESC);
```

- **Buat order.** `POST /api/orders` wajib membawa `Idempotency-Key`. Gunakan identitas sesi, simpan hash isi permintaan yang dinormalisasi, order, item dan riwayat awal dalam satu transaksi. Kunci sama dan isi sama mengembalikan order lama. Isi berbeda menghasilkan HTTP 409.
- **Terima tugas.** Kunci order, periksa area, tawaran, ketersediaan dan versi. Ubah status bersyarat, buat penugasan, tutup tawaran lain dan tulis riwayat. Satu transaksi menang, pesaing menerima 409. Jika kapasitas mitra dibatasi satu tugas, tambahkan indeks unik parsial serupa pada `partner_id`.
- **Bayar.** Validasi notifikasi penyedia, cocokkan mata uang, nominal dan referensi. Kunci order lalu pembayaran. Catat kejadian, terapkan pembayaran, terbitkan kuitansi dan perbarui riwayat dalam transaksi yang sama. Duplikat kejadian yang telah diproses tidak boleh menggandakan dampak. Pisahkan penerimaan pembayaran dari hak pencairan.
- **Cairkan.** Kunci dompet lalu pendapatan menurut ID yang terurut. Tolak saldo negatif atau pendapatan teralokasi. Simpan reservasi, detail dan perintah transfer secara atomik. Pakai kunci transfer stabil pada penyedia. Koreksi dengan mutasi pembalik yang dapat ditelusuri.
- **Uji indeks.** Tambahkan indeks untuk FK yang sering dicari, tawaran per mitra dan status, tenggat pembayaran serta antrean outbox. Ukur dengan `EXPLAIN ANALYZE` pada data fiktif representatif di staging. Tinjau rencana kueri sebelum menambah indeks lain.

## Kriteria penerimaan migrasi

1. Jalankan SQL yang sama dari database kosong dan versi sebelumnya. Eksekusi ulang tidak menambah objek atau data. Uji kegagalan di tengah proses dan pastikan rilis berhenti. Pisahkan seed referensi dari data uji.
2. Jalankan tes lintas akun, keputusan HR bersamaan, revisi harga basi, penugasan paralel, duplikasi webhook, pembayaran terlambat, refund berlebih dan pencairan bersamaan. Periksa jumlah baris, perubahan status dan total rupiah.
3. Pastikan peran Worker tidak bisa mengubah skema, menghapus audit atau mengedit mutasi lama. Pisahkan kredensial migrasi dan akses baca operasional. Tentukan retensi serta prosedur penghapusan data pribadi, salinan alamat, bukti dan cadangan.
4. Setiap perubahan skema harus tetap bisa dibaca Worker versi sebelumnya selama masa pemulihan. Tambahkan struktur, isi data bertahap, validasi lalu pindahkan pembaca. Hapus kolom lama dalam rilis terpisah setelah masa rollback berakhir.
5. Simpan skenario sebelum pengujian dan bukti aktual menurut [standar pengujian](testing/README.md). Lihat [evaluasi staging](kesiapan-produksi.md) untuk batas verifikasi lokal.
