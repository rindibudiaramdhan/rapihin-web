# rapih.in

[Strategi deployment frontend, API Gateway dan microservice untuk lokal, staging dan production](docs/strategi-deployment.md)

Prototipe layanan setrika dengan login dan dashboard terpisah untuk Customer, Mitra, HR, dan Admin.

[FAQ pengembang tentang registrasi lokal, reset data, dan migrasi ulang](docs/FAQ.md)

## Menjalankan

Gunakan Node.js 22.12+ yang masih didukung. Dari folder proyek di Linux atau macOS:

```bash
npm ci
npm run dev
```

Di PowerShell, gunakan `npm.cmd ci` dan `npm.cmd run dev`. Buka URL yang ditampilkan Vite, biasanya `http://localhost:5173`. Untuk build produksi frontend, jalankan `npm run build`.

## PostgreSQL lokal

Setelah `npm ci`, nyalakan Docker Desktop dengan kontainer Linux lalu jalankan `npm run db:up` dan `npm run test:db`. Database development tersedia di `127.0.0.1:5432/rapihin_dev` dan database tes di `127.0.0.1:5433/rapihin_test`. Hentikan keduanya dengan `npm run db:stop` tanpa menghapus volume. Frontend demo masih berjalan mandiri. Lihat [panduan lokal](docs/instalasi-cloudflare-neon.md#development-sepenuhnya-lokal) dan [laporan pengujian](docs/testing/postgres-local/README.md).

## Migrasi database lokal

Setelah `npm run db:up`, jalankan `npm run db:check`, lalu `npm run test:identity`. Jika lulus, jalankan `npm run db:migrate` untuk development. Migrasi menyiapkan 41 tabel M01–M06 dan empat peran tanpa membuat akun. Mode default memakai akun demo. Lihat [panduan migrasi lokal](docs/instalasi-cloudflare-neon.md#5-migrasi-dan-pengembangan-lokal).

### Reset sebelum menguji registrasi ulang

Untuk memakai kembali nomor yang sama di browser, jalankan `npm run db:reset` dari root proyek saat PostgreSQL lokal aktif. Periksa target `rapihin_dev`, ketik `RESET` lalu tekan Enter. Tekan Enter tanpa mengetik untuk membatalkan. Setelah selesai, muat ulang halaman registrasi dan minta OTP baru.

**Semua akun lokal termasuk Mitra, HR dan Admin, sesi, OTP, alamat, pesanan, pembayaran, chat dan riwayat pada database tersebut dihapus permanen.** Struktur tabel, migrasi, daftar peran, materi pelatihan, wilayah, layanan, tarif, pilihan parfum dan konfigurasi Saga tetap ada. Reset tidak mengembalikan kuota WhatsApp. Jangan jalankan saat pengujian lain memakai database yang sama.

Untuk melihat ringkasan tanpa mengubah data, jalankan `npm run db:reset -- --dry-run`. Perintah terpisah `npm run db:reset:test` hanya untuk `rapihin_test` pada port 5433. Reset tidak dijalankan otomatis saat aplikasi dimulai.

## Backend lokal

Setelah PostgreSQL aktif, jalankan `npm run dev:api` dan `npm run dev` di terminal terpisah. Buka `/api/health` dan `/api/ready` melalui alamat Vite. Worker memakai role aplikasi lokal. Login dan pesanan masih menggunakan data demo.

Untuk pengujian otomatis, hentikan Worker interaktif terlebih dahulu agar port 8787 tersedia. Jalankan `npm run typecheck`, `npm run db:check` dan `npm run test:api`. Pengujian ini terpisah dari `test:all`. Lihat [laporan backend](docs/testing/backend-local/README.md).

### Login dengan PostgreSQL lokal

Setelah migrasi hingga 0017, kosongkan port 5173 dan 8787. Jalankan `npm run dev:auth` untuk memulai Vue dan Worker sekaligus.

1. Buka [registrasi customer](http://127.0.0.1:5173/customer/register) atau [registrasi mitra](http://127.0.0.1:5173/mitra/register). Untuk WhatsApp, siapkan Saga. Untuk email, pilih **Daftar via email** di halaman login Customer atau masukkan email pada formulir Mitra. Gunakan kontak milik penguji dengan izin.
2. Minta OTP dan masukkan enam digit dari email atau WhatsApp dalam lima menit.
3. Setelah verifikasi, pilih **Buka Akun Saya** untuk customer. Muat ulang halaman akun untuk memeriksa sesi, lalu keluar dan masuk kembali. HR dan admin hanya bisa masuk dengan izin yang sudah diberikan di database.

Formulir Customer lewat WhatsApp menggunakan nama lengkap, nomor WhatsApp, alamat utama dan kata sandi. Setelah OTP valid, Worker menyimpan akun, hash sandi scrypt dan alamat utama dalam satu transaksi. Login tetap menggunakan OTP. Jika alamat tidak memuat satu nama wilayah aktif sebagai bagian tersendiri yang dipisahkan koma, wilayah belum terkonfirmasi. Perbarui alamat melalui profil sebelum memesan. Registrasi ini juga dapat diakses lewat `npm run dev` jika `npm run dev:api` berjalan, dengan akun backend di `/customer/akun`. Untuk menguji alur lengkap, gunakan `npm run db:migrate:test` lalu `node tests/integration/customer-registration.mjs`.

Setelah login, fitur profil mengikuti peran akun. Dashboard bisnis tetap di demo (`npm run dev` dan `npm run build`). Hentikan kedua server dengan Ctrl+C sebelum menjalankan `npm run test:auth-ui` dengan Edge dan PostgreSQL tes.

### API login Admin dan tarif Setrika Reguler

Untuk membuat akun lokal, jalankan `npm run db:migrate` lalu `npm run seed:admin`. Seeder membuat username `admin` dan kata sandi acak di `.local-db/admin.local.json`. Simpan file tersebut secara privat. Seeder tidak mengganti kata sandi atau memulihkan hak yang dicabut saat dijalankan ulang. Jika file hilang, jangan menganggap file baru otomatis cocok dengan akun lama.

Di `npm run dev:auth`, buka `/admin/login` dan pilih **Kata sandi**. Login OTP tetap tersedia untuk akun admin dengan email atau nomor WhatsApp terverifikasi. Untuk API, kirim `POST /api/auth/admin/login/password` dengan `{"username":"admin","password":"<kata sandi lokal>"}`. Respons sukses 200 langsung membuat sesi dan cookie HttpOnly. Lima kegagalan dalam sepuluh menit membatasi percobaan pada akun tersebut hingga jendela waktu berakhir.

#### Penerapan API Admin di staging

1. Gunakan baseline staging yang telah diverifikasi dan kredensial khusus staging. Sediakan `STAGING_OWNER_PASSWORD` untuk koneksi migrasi sementara ke target yang ditetapkan di `server/staging-target.json`, `STAGING_ADMIN_USERNAME` (3–64 karakter huruf kecil, angka, titik, garis bawah atau tanda hubung, diawali huruf atau angka) dan `STAGING_ADMIN_PASSWORD` (16–128 karakter, unik). Jangan menaruh ketiganya di frontend atau Git.
2. Jalankan `npm run seed:admin:staging` di lingkungan migrasi. Seeder memeriksa identitas Neon sebelum menambahkan kolom login dan membuat admin. Bersihkan variabel rahasia setelahnya.
3. Lindungi `/api/auth/*` dengan aplikasi Cloudflare Access khusus admin dan simpan audience aplikasi sebagai secret Worker `ADMIN_ACCESS_AUD`. Deploy Worker staging sesuai prosedur proyek. Tanpa audience khusus, rute mengembalikan 404.
4. Untuk sesi Access yang sah, gunakan login kata sandi, `GET /api/auth/me` dan `POST /api/auth/logout` melalui [Postman](postman/README.md). Sesi aplikasi staging berlaku 30 menit dan terikat pada identitas Access. Portal Admin Vue, OTP dan tarif masih berjalan di lingkungan lokal.

#### Endpoint lokal

Buka `/admin/login` dalam mode `dev:auth`. API ini aktif di lingkungan lokal dan tes. Gunakan akun terverifikasi yang sudah memiliki peran admin. Kirim POST dengan `Content-Type: application/json`, `X-Rapihin-Request: 1` dan Origin aplikasi lokal seperti `http://127.0.0.1:5173`.

| Metode dan jalur | Contoh data JSON | Hasil |
| --- | --- | --- |
| `POST /api/auth/admin/login` | `{"identifier":"<email atau nomor WhatsApp Admin>"}` | 202 beserta `challengeId` dan waktu kedaluwarsa. Belum ada sesi. |
| `POST /api/auth/verify-otp` | `{"identifier":"<email atau nomor WhatsApp Admin>","challengeId":"<UUID>","code":"<6 digit>"}` | 200 dan cookie sesi HttpOnly setelah OTP dan hak admin terverifikasi. |
| `GET /api/auth/admin/tariffs` | Tanpa body | 200 dan daftar tarif aktif berisi `id`, `name` wilayah dan `rate` dalam rupiah per kg. |
| `POST /api/auth/admin/tariffs` | `{"id":"<UUID tarif>","previous":"7000","rate":7500}` | 204 tanpa body. Berlaku untuk pesanan baru. |

Gunakan cookie sesi yang sama untuk kedua permintaan tarif. Ambil `previous` dari nilai teks `rate` pada GET dan kirim harga baru sebagai bilangan bulat positif. Jika menerima 409, baca ulang tarif dan periksa perubahan sebelum menyimpan lagi. Permintaan tarif tanpa sesi mendapat 401 dan akun tanpa peran admin mendapat 403. Jalur lama `/api/auth/tariffs` memakai pemeriksaan yang sama.

### OTP email melalui Gmail

Jalankan `npm.cmd run dev:auth` lalu buka [login Customer](http://127.0.0.1:5173/customer/login). Pilih **Daftar via email** untuk membuat akun baru. Akun email dan nomor telepon yang didaftarkan terpisah tetap menjadi dua akun. Login lokal Customer, Mitra, HR dan Admin menerima email atau nomor WhatsApp terverifikasi sesuai peran.

[Konfigurasi lokal](scripts/notification-mail.mjs) membaca `../kresekin-api/.env` saat startup atau berkas yang ditunjuk `RAPIHIN_MAIL_ENV`. Jalankan `node tests/integration/smtp-check.mjs` untuk memeriksa autentikasi Gmail tanpa mengirim pesan. Lihat [konfigurasi Worker dan staging](services/notification/README.md#email-dan-staging) sebelum deploy.

### OTP WhatsApp melalui Saga Gateway

Pelajari [alur dua Worker dan cara mengujinya](services/notification/README.md).

Ikuti [panduan layanan Saga](https://api.saga-gateway.id/docs/send-message#description/introduction). Ambil `api_key` UUID dari `POST /auth/login` menggunakan akun Saga. Pastikan akun dan langganan aktif, kuota mencukupi dan `GET /whatsapp/statistic` mengembalikan `data.status_device` bernilai `open`. Bila belum tertaut, gunakan QR atau pairing pada akun Saga.

Simpan hanya `SAGA_API_KEY=<api_key>` di `.local-db/saga.env` pada mesin backend. File ini dikecualikan dari Git dan akses Vite. Jangan gunakan prefiks `VITE_`, simpan kata sandi Saga di aplikasi, atau mencatat isi pesan. Mulai ulang Worker setelah perubahan. Gunakan `npm run dev:auth` untuk registrasi dan login Customer dengan backend. Jika Vite dijalankan terpisah, `npm run dev:api` melayani registrasi, sedangkan halaman login bawaan `npm run dev` tetap terpisah.

Jika konfigurasi suatu kanal hilang atau tidak valid, permintaan pada kanal itu gagal (503). Hanya Worker notifikasi yang memanggil Saga. Respons 200 menandakan antrean. Periksa `GET /message-logs` di sisi Saga untuk mengetahui hasil akhir sebelum memutuskan mengulang. Hindari pengiriman ganda karena penyedia tidak memiliki kunci idempotensi. Integrasi ini tidak mengubah deployment staging atau produksi.

### Profil dan aktivasi lokal

Customer dapat menyimpan nama panggilan. Di `/mitra`, kirim pengalaman menyetrika dan kendaraan. Di sesi browser terpisah, petugas berizin membuka `/hr` untuk meminta revisi, menolak, atau menyetujui pengajuan ke tahap pelatihan. Setiap keputusan memerlukan catatan. Pilih **Muat ulang status** di akun mitra untuk melihat keputusan. Setelah membaca dan mengonfirmasi materi contoh, periksa status **Mitra aktif**.

Belum ada akun HR bawaan. Jalankan `npm run test:auth-ui` dengan kedua server interaktif dihentikan untuk mencoba seluruh alur otomatis dengan petugas sementara di `rapihin_test`. Lihat [batas implementasi M02](docs/rencana-database.md).

### Alamat dan ketersediaan lokal

Di `/customer`, tambahkan alamat dengan nomor HP Indonesia fiktif. Alamat pertama otomatis menjadi utama. Pilih alamat utama lain sebelum menghapus alamat lama. Penghapusan mengarsipkan alamat.

Di `/mitra`, setelah aktivasi pilih Cilandak atau Pasar Minggu (area contoh), centang **Siap menerima pesanan** dan simpan. Hilangkan centang dan simpan untuk menjeda tanpa menghapus cakupan. Mitra yang sedang menangani satu tugas tidak dapat mengambil tugas kedua.

### Checkout lokal

Jalankan `npm run dev:auth`. Setelah masuk sebagai customer dan menambahkan alamat, pilih **Pesan setrika** di `/customer`. Pilih layanan, jumlah, parfum dan waktu jemput. Pilih **Hitung estimasi** lalu **Konfirmasi pesanan**. Contoh reguler 0,5 kg dikenai minimum 1 kg sehingga estimasinya Rp17.000 termasuk antar jemput.

Jika respons terputus, ulangi konfirmasi di formulir yang sama. Jika sudah memuat ulang halaman, periksa **Pesanan saya** sebelum membuka formulir baru. **Rincian dan riwayat** menampilkan perubahan status. Pembatalan tersedia saat menunggu mitra dan setelah diterima sebelum penjemputan. Foto dan layanan pembayaran nyata belum terhubung.

### Penugasan lokal

Buka dua sesi browser terpisah. Pesan sebagai customer dengan jadwal mendatang. Masuk sebagai mitra aktif dan tersedia di wilayah yang sama. Di `/mitra` pilih **Perbarui tugas** lalu **Terima tugas** atau **Tolak**. Alamat dan kontak pelanggan muncul setelah penerimaan. Di `/customer` buka **Pesanan saya** untuk melihat status atau membatalkan. Setelah pembatalan, tugas hilang dari daftar aktif mitra saat sinkronisasi berikutnya.

Tampilan aktif memeriksa pembaruan setiap 15 detik. Gunakan **Perbarui pesanan** atau **Perbarui tugas** untuk mengecek langsung. Pada simulasi lokal, tawaran berlaku maksimal lima menit sampai awal slot. Tawaran kedaluwarsa bisa diterbitkan ulang saat mitra memperbarui daftar. Penolakan berlaku untuk pesanan itu bagi mitra tersebut.

### Penjemputan dan harga aktual

Di `/mitra` pilih **Mulai penjemputan** setelah menerima tugas. Pembatalan customer ditutup sejak tahap ini. Simulasi lokal mengizinkan mulai sebelum jam jemput agar alur bisa diuji. Setelah menerima pakaian, masukkan berat aktual (0,5 hingga 30 kg dengan langkah 0,1 kg) atau jumlah potong bulat positif. Pilih **Kirim hasil pengukuran**.

Di `/customer` periksa rincian jasa dan ongkir. Untuk koreksi pilih **Minta tinjauan ulang** dan isi alasan. Mitra melihat alasan itu dan mengirim hasil baru. Customer dapat membuka riwayat harga lalu menyetujui total terbaru. Setelah disetujui, status berubah menjadi **Menunggu pembayaran**. Tugas menempati kapasitas mitra sampai serah terima selesai.

### Pembayaran simulasi lokal

Gunakan `npm run dev:auth`. Setelah menyetujui harga di `/customer`, pilih **Buat tagihan QRIS** atau **Buat tagihan Virtual Account**. Server membuat referensi fiktif yang berlaku 15 menit. Simulasi tidak menghasilkan kode yang dapat dibayar, menghubungi bank, atau memindahkan uang.

- Pilih **Simulasikan gagal** untuk mencoba lagi dengan metode lain. Setelah tenggat lewat, perbarui pesanan untuk membuat tagihan baru.
- Pilih **Simulasikan berhasil** untuk melihat kuitansi dan riwayat pembayaran. Perbarui tugas di `/mitra` untuk memeriksa status lunas simulasi.
- Jika koneksi terputus, perbarui pesanan sebelum mencoba lagi. Setelah status lunas, mitra dapat melanjutkan tugas.

### Penyelesaian pesanan lokal

Sesudah pembayaran simulasi terkonfirmasi, di `/mitra` pilih **Mulai menyetrika**, **Selesai menyetrika**, lalu **Mulai pengantaran**. Setelah pakaian diserahkan, isi nama penerima dan catatan opsional. Pilih **Konfirmasi serah terima**. Gunakan data fiktif.

Di `/customer`, perbarui pesanan untuk melihat status **Selesai**, penerima, waktu, catatan, riwayat dan kuitansi. Di sisi mitra, kapasitas kembali tersedia sesuai pengaturan wilayah dan kesiapan. Lima tugas selesai terbaru menampilkan pendapatan bersih beserta status terbarunya.

### Dompet simulasi lokal

Setelah serah terima pertama, buka **Dompet simulasi** di akun mitra aktif. Pilih **Lepas dana** untuk memindahkan seluruh pendapatan tertahan yang belum diajukan ke saldo tersedia. Pilih **Cairkan** untuk mengajukan seluruh saldo ke tujuan fiktif `SIM-LOCAL`. Tidak ada uang yang dikirim.

Pilih **Hasil belum pasti** untuk menahan dana sampai ada konfirmasi. **Transfer gagal** mengembalikan saldo agar bisa diajukan ulang. **Transfer berhasil** menyelesaikan pencairan. Periksa **Mutasi terbaru** dan **Perbarui dompet** jika koneksi terputus. Lihat [aturan M05](docs/rencana-database.md#m05--pendapatan-dan-pencairan).

### Rating dan komplain lokal

Di `/customer`, buka pesanan selesai untuk memberi nilai 1–5 dan memilih **Ajukan komplain**. Keduanya opsional dan masing-masing hanya bisa dikirim sekali. Gunakan data fiktif. Pilih **Perbarui pesanan** untuk membaca jawaban admin.

Di `/admin`, staf dengan peran admin yang tidak terlibat dalam pesanan bisa memperbarui daftar, mengisi catatan untuk pelanggan dan memilih **Selesaikan komplain**. Pendaftaran admin publik tetap ditutup.

Di akun mitra, pilih **Perbarui dompet**. Selama komplain terbuka, dana pesanan yang belum diajukan ikut tertahan. Penyelesaian admin menghapus blokir komplain. Pendapatan yang belum pernah dilepas tetap memerlukan **Lepas dana**. Transfer yang sudah diajukan perlu ditinjau manual. Lihat [aturan M06](docs/rencana-database.md#m06--kualitas-dan-dukungan).

### Statistik dan moderasi rating lokal

Mitra aktif dapat memilih **Perbarui penilaian** untuk melihat rata-rata, jumlah dan sebaran bintang dari seluruh pesanan yang dinilai. Identitas pelanggan tidak ditampilkan. Jika semua rating disembunyikan atau belum ada rating, rata-rata tidak ditampilkan.

Di `/admin`, buka **Moderasi rating**. Periksa kode pesanan dan nama mitra, isi alasan internal, lalu pilih **Sembunyikan rating** atau **Pulihkan rating**. Daftar menampilkan sepuluh rating per halaman. Admin yang menjadi pelanggan atau mitra pesanan tersebut tidak bisa memoderasinya. Nilai asli tetap terlihat oleh pelanggan. Moderasi tidak mengubah penugasan, komplain atau saldo.

### Foto komplain lokal

Saat mengajukan komplain, pilih satu JPEG atau PNG opsional hingga 5 MiB. Tinjau pratinjau sebelum mengirim. Jika penggantian gagal, foto sebelumnya tetap dipilih. Gunakan **Hapus foto** untuk mengirim tanpa lampiran. Sisi terpanjang disusutkan hingga maksimal 512 piksel. Pelapor dan admin independen bisa memilih **Lihat foto bukti**. Gunakan gambar fiktif tanpa data pribadi.

### Riwayat komplain lokal

Admin dapat mengisi catatan lalu memilih **Eskalasi komplain** atau **Selesaikan komplain**. Pelanggan dapat mengisi alasan dan memilih **Buka kembali komplain** setelah kasus ditutup. Buka **Riwayat komplain** untuk membaca catatan dari awal.

### Refund simulasi lokal

Setelah mitra menerima pencairan simulasi, pelanggan dapat membuka kembali kasus. Admin independen mengisi catatan, memilih **Simulasikan refund penuh** dan memeriksa jumlah sebelum konfirmasi. Pelanggan melihat pengembalian termasuk ongkir setelah memperbarui pesanan. Simulasi mengasumsikan platform menanggung seluruh biaya. Tidak ada uang yang berpindah.

### Percakapan lokal

Selama tugas aktif, buka **Pesan penugasan** pada pesanan atau tugas untuk menghubungi pihak lainnya. Jika komplain terbuka, pelanggan dan admin bisa memakai **Pesan dukungan**. Tekan **Perbarui pesan** untuk membaca balasan. Gunakan teks fiktif tanpa data pribadi.

### API autentikasi lokal

Sesudah migrasi M01, jalankan API dan Vite pada port 8787 dan 5173. Gunakan nomor penguji dengan izin. Dari konsol browser pada halaman Vite di `http://localhost:5173` atau `http://127.0.0.1:5173`, jalankan contoh berikut.

```js
const post = (path, body) => fetch('/api/auth/' + path, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'X-Rapihin-Request': '1' },
  body: JSON.stringify(body),
})
const identifier = prompt('Nomor WhatsApp penguji yang menyetujui pengiriman')
const { challengeId } = await (await post('register', { identifier, role: 'customer' })).json()
console.log(challengeId)
```

Masukkan kode dari WhatsApp di konsol browser yang sama. Jangan menyimpan kode dalam log atau laporan.

```js
await post('verify-otp', { identifier, challengeId, code: prompt('OTP WhatsApp'), displayName: 'Contoh' })
await (await fetch('/api/auth/me')).json()
await post('logout', {})
```

Untuk masuk kembali gunakan `post('login', { identifier, role: 'customer' })`, lalu verifikasi ID baru. Gunakan email atau nomor WhatsApp Indonesia. Pendaftaran hanya untuk `customer` dan `mitra`. Login `hr` dan `admin` mensyaratkan keanggotaan yang telah diberikan. Semua permintaan POST memerlukan JSON, header khusus dan Origin lokal yang diizinkan.

Backend lokal membatasi penerbitan menjadi tiga tantangan per kontak dalam sepuluh menit. Setiap kode berlaku lima menit dengan lima percobaan. Cookie sesi HttpOnly dan SameSite Strict berlaku delapan jam. Perintah `npm run test:auth` memakai instance tes. Pengiriman WhatsApp Customer memerlukan [konfigurasi Saga](#otp-whatsapp-customer-melalui-saga-gateway). Jangan aktifkan simulator di staging atau produksi.

## Pengujian

Setelah `npm ci`, jalankan `npx playwright-core install chromium` untuk tes browser. Jalankan `npm run test:all` untuk seluruh kelompok regresi atau pilih `test:unit`, `test:mitra`, `test:customer` dan `test:integration` secara terpisah. Lihat [cakupan dan contoh perintah](tests/e2e/README.md) serta [laporan skrip npm](docs/testing/skrip/npm.md).

## Dokumentasi

Setiap pengembangan wajib menyertakan [laporan pengujian dan bukti](docs/testing/README.md). Siapkan skenario sebelum pengujian dan catat hasil aktual saat menjalankannya.

| Panduan | Isi |
|---|---|
| [Sistem desain Mitra](docs/desain-mitra.md) | Warna, tipografi, komponen dan pratinjau interaktif di `/mitra/desain`. |
| [Login setiap role](docs/login.md) | URL, akun demo, sesi, dan pengalihan setelah masuk. |
| [Pendaftaran Mitra](docs/register-mitra.md) | Formulir dua langkah, simulasi gagal kirim, login dan keputusan HR lintas tab. |
| [Pendaftaran Customer](#login-dengan-postgresql-lokal) | Deteksi lokasi, verifikasi OTP, penyimpanan akun dan alamat utama. |
| [Dashboard Customer](docs/dashboard-customer.md) | Checkout, pesanan aktif, harga final, pembayaran, riwayat, dan bantuan. |
| [Dashboard Mitra](docs/dashboard-mitra.md) | Ketersediaan, tawaran, pengerjaan, serah terima, pendapatan, dan training. |
| [Dashboard HR](docs/dashboard-hr.md) | Ide dashboard, verifikasi, revisi, dan pemantauan training. |
| [Dashboard Admin](docs/dashboard-admin.md) | Ide dashboard, pemantauan pesanan, pembayaran, dan tindak lanjut. |
| [Deploy ke Cloudflare](docs/deploy-cloudflare.md) | Build, konfigurasi SPA, deploy, dan pengujian URL langsung. |
| [Lingkungan aplikasi](docs/instalasi-cloudflare-neon.md) | Development sepenuhnya lokal dengan PostgreSQL 18, proyek Neon terpisah untuk staging dan produksi, serta kuota Free. |
| [Rencana Neon PostgreSQL](docs/rencana-neon.md) | Integrasi Workers, skema, pengujian latensi di Jawa, pemulihan dan migrasi. |
| [Rancangan database](docs/rencana-database.md) | Diagram relasi, kamus data, migrasi M01–M06, transaksi dan indeks. |
| [M07 · Persiapan staging](docs/kesiapan-produksi.md#m07--rencana-staging-setelah-m06) | Pemisahan build, lingkungan uji, migrasi dan login sebelum pilot. |
| [Kesiapan produksi](docs/kesiapan-produksi.md) | Keputusan bisnis, urutan implementasi, syarat pilot dan pemulihan. |

Untuk demo lintas role, buka masing-masing URL login di tab tersendiri pada browser dan alamat aplikasi yang sama. Login dan pembayaran disimulasikan. Data pesanan dan verifikasi tersimpan di browser.
