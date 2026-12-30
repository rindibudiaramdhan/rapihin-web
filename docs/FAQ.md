# FAQ pengembang rapih.in

## Bagaimana menjalankan registrasi di lokal?

Gunakan Node.js 22.12 atau lebih baru dan Docker Desktop dengan kontainer Linux. Buka PowerShell di folder utama proyek. Saat pertama kali menyiapkan proyek, jalankan `npm.cmd ci`. Lalu jalankan perintah berikut satu per satu. Jika ada yang gagal, berhenti dan periksa pesan kesalahannya.

```powershell
npm.cmd run db:up
npm.cmd run db:migrate
npm.cmd run dev:auth
```

Jika PostgreSQL sudah aktif dan migrasi sudah terbaru, cukup jalankan `npm.cmd run dev:auth`. Satu terminal menjalankan Vue di port 5173 dan Worker API di port 8787. Periksa [kesiapan API dan database](http://127.0.0.1:5173/api/ready), lalu pilih formulir berikut.

- [Customer lewat WhatsApp](http://127.0.0.1:5173/customer/register)
- [Customer lewat email](http://127.0.0.1:5173/customer/register/email)
- [Mitra](http://127.0.0.1:5173/mitra/register)

Pengiriman OTP memerlukan [Saga untuk WhatsApp](../README.md#otp-whatsapp-melalui-saga-gateway) atau [Gmail untuk email](../README.md#otp-email-melalui-gmail). Gunakan kontak yang diizinkan untuk pengujian.

Tekan Ctrl+C untuk menghentikan frontend dan backend. Untuk menghentikan PostgreSQL tanpa menghapus data, jalankan `npm.cmd run db:stop`.

## Bagaimana mendaftar ulang dengan nomor atau email yang sama?

Gunakan `db:reset` jika ingin mempertahankan tabel, riwayat migrasi, dan data master seperti wilayah dan tarif. **Reset menghapus seluruh akun semua peran, sesi, OTP, transaksi, chat, dan riwayat di rapihin_dev secara permanen**, termasuk akun penguji lain.

Dengan PostgreSQL aktif, buka terminal kedua di folder proyek dan periksa ringkasan tanpa mengubah data.

```powershell
npm.cmd run db:reset -- --dry-run
```

Jika targetnya `rapihin_dev` dan semua data tersebut boleh dihapus, jalankan perintah berikut.

```powershell
npm.cmd run db:reset
```

Ketik `RESET` untuk melanjutkan atau tekan Enter untuk batal. Setelah reset, muat ulang formulir dan minta OTP baru. Reset tidak mengembalikan kuota WhatsApp.

## Bagaimana menghapus semua tabel aplikasi dan menjalankan migrasi dari awal?

Gunakan cara ini untuk menguji seluruh migrasi dari nol. **Perintah SQL langsung menghapus skema app dan drizzle beserta data, riwayat migrasi, dan objek yang bergantung padanya tanpa meminta konfirmasi.** Cadangkan data yang masih diperlukan. Migrasi hanya mengembalikan data yang didefinisikan dalam berkas migrasi.

Hentikan `dev:auth` dengan Ctrl+C. Jalankan `npm.cmd run db:up`, lalu periksa database di layanan Docker `dev`.

```powershell
docker compose -f compose.local.yaml exec dev psql -U postgres -d rapihin_dev -c "SELECT current_database();"
```

Lanjutkan hanya jika hasilnya `rapihin_dev` di Docker lokal. Blok PowerShell berikut membuat kembali skema dan hak akses yang diperlukan oleh [skrip migrasi](../scripts/migrate-local.mjs).

```powershell
@'
BEGIN;
DROP SCHEMA IF EXISTS app CASCADE;
DROP SCHEMA IF EXISTS drizzle CASCADE;
CREATE SCHEMA app AUTHORIZATION rapihin_dev_migrator;
GRANT USAGE ON SCHEMA app TO rapihin_dev_app;
COMMIT;
'@ | docker compose -f compose.local.yaml exec -T dev psql -X -U postgres -d rapihin_dev -v ON_ERROR_STOP=1
```

Setelah muncul `COMMIT`, jalankan migrasi. Periksa ringkasan jumlah migrasi, tabel, dan peran untuk `rapihin_dev`.

```powershell
npm.cmd run db:migrate
```

Jika migrasi berhasil, jalankan kembali `npm.cmd run dev:auth` dan buka formulir registrasi.
