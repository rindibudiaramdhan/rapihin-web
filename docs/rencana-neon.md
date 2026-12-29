# Rencana Neon PostgreSQL untuk rapih.in

**Usulan 26 Desember 2026.** Pertahankan frontend di Cloudflare dan gunakan Neon di [AWS Singapore](https://neon.com/docs/introduction/regions) sebagai penyimpanan utama. Validasi lebih dahulu melalui alur login dan pesanan di staging. Belum ada perubahan infrastruktur dalam pekerjaan dokumentasi ini.

Untuk menyiapkan lingkungan, ikuti [panduan instalasi Vue, Worker dan Neon](instalasi-cloudflare-neon.md). Panduan tersebut mencakup penyesuaian deploy frontend yang sudah ada, dependensi, konfigurasi per lingkungan, migrasi dan verifikasi.

## Titik awal

Lihat [rancangan database](rencana-database.md) untuk hasil inventaris Neon, diagram relasi, kamus data dan kelompok migrasi M01–M06. Gunakan [tahapan rilis produksi](kesiapan-produksi.md) untuk keputusan bisnis, uji staging dan kriteria pilot.

[Panduan deploy](deploy-cloudflare.md) melayani Vue/Vite dari `dist` melalui Workers Static Assets. [Login](../src/auth.js) memakai penyimpanan demo dan memori. [Pesanan](../src/useOrders.js) dibaca dari browser. D1 merupakan usulan lama. Pemeriksaan Cloudflare pada 28 Desember 2026 menemukan Worker produksi `rapihin-web` tanpa binding atau konfigurasi Hyperdrive.

Sebelum implementasi, inventarisasi nama Worker, domain, rute, binding, versi yang bisa dipulihkan dan sumber data aktif di dashboard. Jika ada data nyata di layanan lain, hentikan perpindahan sampai pemetaan, salinan cadangan dan rekonsiliasinya disetujui. Jangan mengimpor akun, saldo atau pesanan dari browser sebagai data tepercaya.

## Struktur repositori yang diusulkan

**Revisi 28 Desember 2026.** Pertahankan satu repositori, satu `package.json` dan satu `package-lock.json` di akar proyek. Frontend Vue tetap di `src/` dengan JavaScript. Tambahkan API TypeScript di `server/` secara bertahap. Satu Worker per lingkungan melayani aset dan API pada domain yang sama.

Pohon ini menampilkan bagian yang relevan. Tanda `+` menunjukkan folder atau file yang belum ada.

```text
setrika/
├── src/
│   ├── customer/
│   ├── partner/
│   ├── operations/
│   ├── design/
│   ├── api/                 + Klien HTTP untuk /api/*
│   ├── auth.js
│   ├── useOrders.js
│   └── main.js
├── server/                  +
│   ├── index.ts             + Entry point Worker dan registrasi Hono
│   ├── routes/              + Metode, URL dan middleware per rute
│   ├── middleware/          + Sesi, peran, CSRF dan penanganan galat
│   ├── controllers/         + Validasi input dan respons HTTP
│   ├── services/            + Aturan bisnis, izin atas data dan transaksi
│   ├── repositories/        + Kueri PostgreSQL per modul
│   └── db/                  + Koneksi dan definisi skema Drizzle
├── shared/                  + Kontrak permintaan, respons dan galat
├── compose.local.yaml       PostgreSQL 18 development dan tes
├── db/
│   ├── local/init.sql       Peran dan skema kosong pada volume baru
│   ├── migrations/          + Migrasi SQL bernomor dan metadata
│   └── seeds/               + Data fiktif untuk pengembangan dan pengujian
├── tests/
│   ├── *.test.mjs           Tes unit yang sudah ada
│   ├── e2e/                 Regresi browser yang sudah ada
│   ├── run.mjs              Pelaksana regresi
│   ├── frontend/            + Tes baru untuk klien API dan komponen
│   ├── backend/             + Tes aturan bisnis dan handler HTTP
│   └── integration/         Uji akses PostgreSQL lokal dan proteksi berkas
├── public/
├── docs/
├── package.json
├── package-lock.json
├── vite.config.js
├── drizzle.config.ts        + Sumber skema dan lokasi migrasi
├── wrangler.jsonc           + Konfigurasi Worker, aset dan binding
└── tsconfig.json            + Pemeriksaan tipe server dan kontrak bersama
```

### Batas antarbagian

- **Frontend.** Komponen memanggil fungsi di `src/api/` melalui modul seperti `src/useOrders.js`. Saat satu fitur beralih ke API, hentikan pembacaan dan penulisan data demo untuk fitur tersebut. Tampilkan kegagalan API kepada pengguna. Jangan mengimpor kode dari `server/` atau `db/` ke frontend.
- **Kontrak bersama.** Simpan tipe dan aturan validasi yang aman untuk browser di `shared/`. Frontend JavaScript dapat merujuk tipe lewat JSDoc. Server tetap memvalidasi setiap permintaan. Hindari ketergantungan `shared/` pada Vue, Hono, binding Worker atau skema tabel.
- **Backend.** Gunakan nama modul dari [PRD bagian 4](../platform_setrika_prd_arsitektur.md), misalnya `orders.ts` di setiap lapisan yang diperlukan. Controller menerjemahkan HTTP ke pemanggilan service. Service menentukan hak atas objek dan meneruskan transaksi yang sama ke semua repository yang terlibat.
- **Database.** Sesuai PRD, gunakan Drizzle ORM dengan driver `pg` langsung ke PostgreSQL lokal selama development dan melalui Hyperdrive di staging serta produksi. Definisikan skema di `server/db/schema.ts`, hasilkan migrasi SQL di `db/migrations/`, lalu tinjau dan sertakan keduanya dalam perubahan yang sama. CI menerapkan migrasi lewat koneksi langsung. Worker hanya memakai peran aplikasi. Jalankan seed terpisah dari migrasi produksi.

### Contoh alur pembuatan pesanan

1. `src/useOrders.js` memanggil `src/api/orders.js` untuk mengirim `POST /api/orders` sesuai kontrak `shared/orders.ts`.
2. `server/index.ts` memasang `server/routes/orders.ts`. Middleware memeriksa sesi, peran dan CSRF. `server/controllers/orders.ts` memvalidasi isi permintaan.
3. `server/services/orders.ts` mengambil identitas customer dari sesi, memeriksa kepemilikan alamat dan menghitung harga. Melalui `server/repositories/orders.ts`, service menyimpan pesanan, rincian dan riwayat awal dalam satu transaksi.
4. Setelah transaksi berhasil, controller mengirim data pesanan sesuai kontrak. Frontend memperbarui tampilan dari respons server.

### Pengembangan, pengujian dan rilis

Saat ini `npm run dev` dan `npm run build` hanya menjalankan Vite. Setelah API tersedia, gunakan proxy `/api/*` dari Vite ke Wrangler lokal. Jalankan PostgreSQL 18, penyimpanan berkas dan simulasi layanan eksternal di komputer pengembang. Di staging dan produksi arahkan `main` ke `server/index.ts` dan `assets.directory` ke `./dist`. Pertahankan fallback SPA dari [panduan deploy](deploy-cloudflare.md).

Pertahankan tes lama. Saat ini `npm run test:integration` menjalankan [skenario browser](../tests/run.mjs). Jalankan `npm run test:db` terpisah setelah `npm run db:up` sesuai [laporan lokal](testing/postgres-local/README.md). Saat CI memiliki PostgreSQL sementara, tambahkan uji migrasi, isolasi data antar akun, rollback transaksi dan penerimaan pesanan bersamaan ke alur regresi.

Urutan rilis per lingkungan adalah pemeriksaan tipe dan tes, build frontend, migrasi yang kompatibel dengan Worker lama, deploy Worker beserta aset, lalu verifikasi rute SPA dan API. Lakukan di staging sebelum produksi.

## Alur permintaan

| Permintaan | Penanganan yang direncanakan |
|---|---|
| Halaman dan aset | Workers Static Assets tetap melayani SPA, termasuk akses langsung ke halaman Vue. |
| `/api/*` pada domain yang sama | Worker Hono dan TypeScript memvalidasi sesi, hak akses dan input. Rute API yang tidak dikenal menghasilkan 404 JSON. |
| Kueri aplikasi | Driver `pg` terhubung langsung ke PostgreSQL lokal selama development. Di staging dan produksi gunakan binding `HYPERDRIVE` masing-masing menuju proyek Neon Singapore yang berbeda. |
| Foto dan bukti transfer | Gunakan penyimpanan lokal selama development dan R2 privat per lingkungan cloud. PostgreSQL menyimpan kunci objek, pemilik dan relasi pesanan. Periksa izin setiap kali berkas diakses. |

### Persiapan lingkungan

1. Development dan tes menggunakan PostgreSQL lokal tanpa Neon. Gunakan dua proyek Neon terpisah untuk staging dan produksi sesuai [pemetaan lingkungan dan kuota](instalasi-cloudflare-neon.md#kapasitas-neon-free). Samakan versi mayor PostgreSQL dan ekstensi. Pisahkan peran migrasi dari peran aplikasi. Gunakan data fiktif di luar produksi.
2. Buat konfigurasi Hyperdrive terpisah untuk staging dan produksi memakai endpoint Neon **direct** tanpa `-pooler` melalui TLS. Hyperdrive menangani pooling. Matikan cache kueri pada konfigurasi awal agar pembacaan sesi, status dan saldo selalu terkini. Ikuti [panduan Cloudflare untuk Neon](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/postgres-database-providers/neon/).
3. Tambahkan entry point Worker, kompatibilitas Node.js dan binding sesuai lingkungan. Gunakan `env.HYPERDRIVE.connectionString` hanya di Worker staging dan produksi. Simpan URL langsung untuk migrasi di secret CI. Jangan memasukkan kredensial ke Git, variabel `VITE_*`, bundle atau log.
4. Atur [prioritas rute Worker](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/) dengan `assets.run_worker_first` berisi `["/api/*"]`. Pertahankan fallback SPA untuk halaman biasa. Cegah cache HTTP pada respons pribadi.

## Urutan penerapan dan syarat lanjut

Gunakan [model data PRD](../platform_setrika_prd_arsitektur.md) sebagai dasar. Simpan migrasi SQL bernomor di direktori usulan `db/migrations/`. Jalankan sekali melalui CI sebelum merilis kode yang membutuhkannya. Uji pada basis kosong dan salinan skema versi sebelumnya. Tambahkan kolom baru lebih dahulu dan tunda penghapusan kolom lama sampai masa rollback berakhir.

| Tahap | Perubahan | Bukti yang diperlukan |
|---|---|---|
| 1. Koneksi | Uji API tanpa internet dengan `rapihin_dev`, kemudian jalankan `SELECT 1` di staging melalui Hyperdrive. | Aplikasi lokal tidak menghubungi Neon. Staging mencapai proyek staging. Gangguan koneksi menghasilkan 503 tanpa detail server. Akses langsung ke `/hr/login` tetap berfungsi. |
| 2. Identitas | Pindahkan akun, sesi, profil, alamat dan verifikasi mitra ke server. Gunakan cookie HttpOnly, Secure, SameSite dan perlindungan CSRF. | Logout mencabut sesi. Customer kedua tidak bisa membaca alamat customer pertama. HR dan admin hanya mengakses operasi yang diizinkan. |
| 3. Pesanan | Ganti penyimpanan demo dengan `POST /api/orders` dan `GET /api/orders`. Hitung harga di server dan simpan salinan harga serta alamat saat pemesanan. | Pesanan tetap tersedia setelah login dari perangkat lain. Dua mitra yang menerima pesanan bersamaan menghasilkan satu penugasan aktif. |
| 4. Pembayaran | Hubungkan konfirmasi QRIS atau transfer, riwayat pembayaran, mutasi dompet dan pencairan mitra. | Konfirmasi berulang hanya mengkredit sekali. Kegagalan di tengah transaksi membatalkan semua perubahan terkait. |
| 5. Produksi | Uji pemulihan, jalankan pilot terbatas dan pantau kesalahan, latensi serta biaya sebelum memperluas akses. | Jumlah pesanan, nilai pembayaran dan saldo sesuai catatan transaksi. Tidak ada kebocoran antar akun. |

Gunakan foreign key, waktu `timestamptz`, rupiah bulat `bigint` dan indeks `orders(customer_id, created_at)`. Untuk pembuatan pesanan, terapkan `UNIQUE (customer_id, idempotency_key)`. Customer yang sama dapat membuat pesanan lain dengan kunci baru. Untuk kejadian pembayaran, pastikan pasangan penyedia dan ID kejadian unik. Dalam satu transaksi, validasi perubahan status, tulis riwayat dan catat mutasi terkait. Gunakan satu koneksi untuk seluruh transaksi. Jangan menahan transaksi selama menunggu layanan eksternal.

## Keputusan yang masih terbuka

| Sebelum tahap | Hal yang perlu ditetapkan | Hasil yang diharapkan |
|---|---|---|
| Koneksi | Konfirmasi domain staging dan koordinasi migrasi CI dengan Workers Builds | Bukti dari checkout bersih bahwa prosedur instalasi, migrasi dan tes database dapat diulang di staging |
| Identitas | Metode login per peran, masa berlaku sesi dan perilaku saat sesi berakhir | Kontrak login, logout dan galat akses yang disepakati FE dan BE |
| Pesanan | Bentuk JSON, format nilai rupiah, lokasi kunci idempotensi dan respons saat kunci dipakai ulang | Contoh permintaan dan respons untuk sukses, pengiriman ulang dan konflik isi pesanan |
| Pembayaran | Penyedia, verifikasi notifikasi dan penanganan kejadian yang datang di luar urutan | Aturan perubahan status dan skenario rekonsiliasi saldo |
| Produksi | Batas kehilangan data, waktu pemulihan dan anggaran | Target terukur dan bukti simulasi pemulihan sebelum pilot |

## Validasi untuk pengguna di Jawa

Lokasi database tidak menjamin lokasi eksekusi Worker. Bandingkan penempatan bawaan dengan [Workers Placement](https://developers.cloudflare.com/workers/configuration/placement/) dekat `aws:ap-southeast-1`. Gunakan data, jumlah permintaan dan beban yang sama. Pilih berdasarkan waktu respons pengguna.

- Dari Jakarta, Semarang dan Surabaya, ukur lewat jaringan seluler dan Wi-Fi. Jalankan sedikitnya 100 permintaan per skenario dan lokasi. Pisahkan permintaan pertama setelah compute tidur dari kondisi aktif.
- Catat p50, p95, persentase gagal, durasi akses database dan jumlah kueri per permintaan. Target awal p95 dari klien saat aktif di bawah 200 ms untuk daftar pesanan dan 500 ms untuk pembuatan pesanan. Angka ini belum diukur.
- Jika target terlewat, cek kueri berulang, indeks dan penempatan Worker. Jika hanya permintaan pertama lambat, bandingkan biaya compute terus aktif dengan toleransi pengguna terhadap waktu tunggu.
- Sebelum pilot, catat proyeksi biaya bulanan dari jam compute, penyimpanan, transfer, kueri Hyperdrive dan permintaan Workers. Tetapkan anggaran dan peringatan pemakaian bersama pemilik aplikasi.

## Pemulihan dan perpindahan penyedia

Sepakati batas kehilangan data dan waktu pemulihan sebelum produksi. Sesuaikan retensi pemulihan Neon dengan batas tersebut. Buat cadangan terenkripsi di lokasi terpisah dan batasi aksesnya. Uji pemulihan ke database terisolasi sebelum pilot dan secara berkala. Catat waktu aktual, jumlah baris, total pembayaran dan saldo per mitra.

Jika rilis bermasalah, hentikan penulisan yang terdampak dan kembalikan versi Worker yang kompatibel dengan skema. Pertahankan transaksi yang sudah masuk. Jangan beralih otomatis ke penyimpanan demo. Jika data rusak, pulihkan ke target terpisah dan rekonsiliasi transaksi setelah titik pemulihan sebelum mengalihkan koneksi.

Untuk pindah ke PostgreSQL enterprise, periksa versi, peran dan ekstensi. Gunakan [pg_dump dan pg_restore](https://neon.com/docs/import/migrate-from-postgres) lewat koneksi langsung bila jeda layanan memungkinkan. Untuk jeda pendek, uji [replikasi logis](https://neon.com/docs/guides/logical-replication-guide) dan tangani skema serta sequence secara terpisah. Hentikan penulisan, tunggu sinkronisasi, cocokkan data, lalu ganti binding Hyperdrive dan uji baca sebelum membuka penulisan. Setelah target menerima transaksi baru, sinkronkan kembali perubahan sebelum kembali ke sumber lama.

Dokumentasikan bukti setiap tahap sesuai [standar pengujian](testing/README.md). Semua skenario implementasi di atas masih berupa rencana.
