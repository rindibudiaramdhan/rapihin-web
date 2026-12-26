# Rencana Neon PostgreSQL untuk rapih.in

**Usulan 26 Desember 2026.** Pertahankan frontend di Cloudflare dan gunakan Neon di [AWS Singapore](https://neon.com/docs/introduction/regions) sebagai penyimpanan utama. Validasi lebih dahulu melalui alur login dan pesanan di staging. Belum ada perubahan infrastruktur dalam pekerjaan dokumentasi ini.

## Titik awal

[Panduan deploy](deploy-cloudflare.md) melayani Vue/Vite dari `dist` melalui Workers Static Assets. [Login](../src/auth.js) memakai penyimpanan demo dan memori. [Pesanan](../src/useOrders.js) dibaca dari browser. D1 merupakan usulan lama. Konfigurasi akun Cloudflare aktif belum diverifikasi.

Sebelum implementasi, inventarisasi nama Worker, domain, rute, binding, versi yang bisa dipulihkan dan sumber data aktif di dashboard. Jika ada data nyata di layanan lain, hentikan perpindahan sampai pemetaan, salinan cadangan dan rekonsiliasinya disetujui. Jangan mengimpor akun, saldo atau pesanan dari browser sebagai data tepercaya.

## Alur permintaan

| Permintaan | Penanganan yang direncanakan |
|---|---|
| Halaman dan aset | Workers Static Assets tetap melayani SPA, termasuk akses langsung ke halaman Vue. |
| `/api/*` pada domain yang sama | Worker Hono dan TypeScript memvalidasi sesi, hak akses dan input. Rute API yang tidak dikenal menghasilkan 404 JSON. |
| Kueri aplikasi | Worker memakai driver `pg` melalui binding `HYPERDRIVE` menuju PostgreSQL Singapore. |
| Foto dan bukti transfer | Simpan objek privat di R2. PostgreSQL menyimpan kunci objek, pemilik dan relasi pesanan. Periksa izin setiap kali berkas diakses. |

### Persiapan lingkungan

1. Pisahkan proyek Neon produksi dari pengembangan dan staging. Gunakan data fiktif di luar produksi. Samakan versi mayor PostgreSQL dan daftar ekstensi. Buat peran migrasi untuk DDL dan peran aplikasi dengan hak minimum.
2. Buat konfigurasi Hyperdrive per lingkungan memakai endpoint Neon **direct** tanpa `-pooler` melalui TLS. Hyperdrive menangani pooling. Matikan cache kueri pada konfigurasi awal agar pembacaan sesi, status dan saldo selalu terkini. Ikuti [panduan Cloudflare untuk Neon](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/postgres-database-providers/neon/).
3. Tambahkan entry point Worker, kompatibilitas Node.js dan binding sesuai lingkungan. Gunakan `env.HYPERDRIVE.connectionString` di Worker. Simpan URL langsung untuk migrasi di secret CI. Jangan memasukkan kredensial ke Git, variabel `VITE_*`, bundle atau log.
4. Atur [prioritas rute Worker](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/) dengan `assets.run_worker_first` berisi `["/api/*"]`. Pertahankan fallback SPA untuk halaman biasa. Cegah cache HTTP pada respons pribadi.

## Urutan penerapan dan syarat lanjut

Gunakan [model data PRD](../platform_setrika_prd_arsitektur.md) sebagai dasar. Simpan migrasi SQL bernomor di direktori usulan `db/migrations/`. Jalankan sekali melalui CI sebelum merilis kode yang membutuhkannya. Uji pada basis kosong dan salinan skema versi sebelumnya. Tambahkan kolom baru lebih dahulu dan tunda penghapusan kolom lama sampai masa rollback berakhir.

| Tahap | Perubahan | Bukti yang diperlukan |
|---|---|---|
| 1. Koneksi | Worker staging menjalankan `SELECT 1` melalui Hyperdrive. | Pemeriksaan internal berhasil. Gangguan koneksi menghasilkan 503 tanpa detail server. Akses langsung ke `/hr/login` tetap berfungsi. |
| 2. Identitas | Pindahkan akun, sesi, profil, alamat dan verifikasi mitra ke server. Gunakan cookie HttpOnly, Secure, SameSite dan perlindungan CSRF. | Logout mencabut sesi. Customer kedua tidak bisa membaca alamat customer pertama. HR dan admin hanya mengakses operasi yang diizinkan. |
| 3. Pesanan | Ganti penyimpanan demo dengan `POST /api/orders` dan `GET /api/orders`. Hitung harga di server dan simpan salinan harga serta alamat saat pemesanan. | Pesanan tetap tersedia setelah login dari perangkat lain. Dua mitra yang menerima pesanan bersamaan menghasilkan satu penugasan aktif. |
| 4. Pembayaran | Hubungkan konfirmasi QRIS atau transfer, riwayat pembayaran, mutasi dompet dan pencairan mitra. | Konfirmasi berulang hanya mengkredit sekali. Kegagalan di tengah transaksi membatalkan semua perubahan terkait. |
| 5. Produksi | Uji pemulihan, jalankan pilot terbatas dan pantau kesalahan, latensi serta biaya sebelum memperluas akses. | Jumlah pesanan, nilai pembayaran dan saldo sesuai catatan transaksi. Tidak ada kebocoran antar akun. |

Gunakan foreign key, waktu `timestamptz`, rupiah bulat `bigint` dan indeks `orders(customer_id, created_at)`. Buat kunci unik per customer dan kunci idempotensi pesanan, serta per penyedia dan ID kejadian pembayaran. Dalam satu transaksi, validasi perubahan status, tulis riwayat dan catat mutasi terkait. Gunakan satu koneksi untuk seluruh transaksi. Jangan menahan transaksi selama menunggu layanan eksternal.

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
