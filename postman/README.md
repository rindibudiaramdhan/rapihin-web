# rapih.in · Postman Admin

Impor ketiga file JSON lewat **Import** di Postman. Pilih **rapih.in | Local** atau **rapih.in | Staging**. Biarkan cookie jar aktif. Simpan nilai akun dan OTP hanya di lingkungan lokal Postman. Jangan bagikan environment yang sudah diisi.

## Lokal

Jalankan API dengan `npm run dev:api` setelah database lokal siap dan migrasi 0017 terpasang. Koleksi mengakses Worker di `http://127.0.0.1:8787`. Periksa **Koneksi → Health** dan **Ready**.

Untuk login dengan kata sandi, jalankan `npm run seed:admin`. Isi `admin_username` dan `admin_password` dari `.local-db/admin.local.json` hanya pada nilai lokal Postman. Jalankan **Alternatif login Admin → Masuk dengan username dan kata sandi**, lalu lanjutkan ke **03**. Skrip mengosongkan variabel kata sandi setelah respons. Hindari menyimpan atau membagikan riwayat permintaan berisi kredensial.

Kirim request dalam folder **Admin** satu per satu. Langkah 05 mengubah harga untuk pesanan baru.

1. Isi `admin_identifier` dengan email atau nomor HP admin. Kirim **01**. Koleksi menyimpan `challenge_id`.
2. Di terminal proyek, jalankan `npm run auth:otp -- <challengeId>` dengan ID dari respons 01. Isi `otp` dengan enam digit termasuk nol di awal. Kirim **02**. Postman menyimpan cookie sesi dan skrip mengosongkan OTP.
3. Kirim **03** untuk memastikan sesi memiliki peran admin.
4. Kirim **04** untuk melihat daftar tarif. Isi `area_name` persis seperti nama wilayah, misalnya `Cilandak`, lalu kirim **04** lagi. Pastikan `selected_area`, `tariff_id` dan `previous_rate` sesuai.
5. Jika ingin mengubah harga, isi `new_rate` dengan angka rupiah bulat tanpa pemisah, misalnya `7500`, lalu kirim **05**. Respons 204 menandakan berhasil. Kirim **04** untuk memeriksa harga terbaru. Bila menerima 409, baca ulang tarif dan periksa perubahan sebelum mengisi harga baru.
6. Kirim **06** untuk keluar.

## Staging

Environment menggunakan hostname dari [konfigurasi staging](../server/staging-target.json). Setelah [penerapan staging](../README.md#penerapan-api-admin-di-staging), gunakan sesi Cloudflare Access admin yang sah, kredensial khusus staging, login kata sandi, **03** dan **06**. OTP dan tarif hanya tersedia di lokal. Environment tidak mengaktifkan rute atau mengubah deployment.
