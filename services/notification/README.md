# Belajar microservice dengan OTP WhatsApp

Jalankan `npm.cmd run dev:auth` dari root setelah [menyiapkan PostgreSQL dan Saga](../../README.md#otp-whatsapp-melalui-saga-gateway). [Skrip lokal](../../scripts/dev-api.mjs) menyalakan API dan, jika kunci Saga tersedia, Worker notifikasi. Keduanya memakai satu repositori dan proses build terpisah. Staging dan produksi belum berubah.

```mermaid
sequenceDiagram
    participant U as Pengguna
    participant A as API Hono
    participant D as PostgreSQL
    participant N as Worker notifikasi
    participant S as Saga
    U->>A: Minta OTP dengan nomor HP
    A->>D: Batasi permintaan dan simpan challenge
    A->>N: POST /v1/otp melalui service binding
    N->>S: Kirim satu pesan WhatsApp
    alt Saga menerima pesan
        S-->>N: 200 dan konfirmasi
        N-->>A: 202
        A-->>U: 202, challengeId, delivery, expiresIn
        U->>A: Masukkan kode dari WhatsApp
        A->>D: Verifikasi kode dan peran, konsumsi sekali
    else Gagal atau hasil tidak pasti
        N-->>A: 503
        A->>D: Tutup challenge
        A-->>U: 503 otp_unavailable
    end
```

## Batas tanggung jawab

- [Auth](../../server/auth/service.ts) memiliki data akun, pembuatan dan verifikasi kode, batas tiga permintaan per kontak dalam sepuluh menit serta masa berlaku lima menit. Hak HR dan Admin tetap diperiksa saat verifikasi.
- [Klien API](../../server/auth/notifications.ts) memakai binding `NOTIFICATIONS`. Alamat internal hanya membentuk objek Request. Browser tidak memanggil Worker notifikasi. Token acak per proses melindungi port lokal Worker.
- [Worker notifikasi](index.ts) menerima JSON berisi `phone` dalam format +628 dan `code` berupa string enam digit. Worker memvalidasi input dan memanggil [adapter Saga](saga.ts). Hanya Worker ini yang menerima kunci Saga. Worker tidak memerlukan akses database.
- Status 202 berarti pesan masuk antrean penyedia. Pesan bisa belum tiba di ponsel. Jika respons hilang, mengulang otomatis berisiko mengirim dua pesan. Karena itu API menunggu hasil pengiriman dan menutup challenge yang gagal. Jangan mencatat isi permintaan atau kredensial.

## Latihan lokal tanpa mengirim WhatsApp

1. Jalankan `npm.cmd run db:up` lalu `npm.cmd run test:notification`. Tes menggunakan database terpisah `rapihin_test`. Tidak perlu kunci Saga asli.
2. Baca [tes integrasi](../../tests/integration/saga-otp.mjs). Tes pertama menghubungkan dua Worker lewat binding dengan Saga simulasi. Tes berikutnya memeriksa redirect, kemudian menguji Hono dan database dengan transport simulasi. Tampilan Edge menggunakan respons API tiruan.
3. Ikuti cabang timeout. Perhatikan bahwa challenge sudah disimpan sebelum panggilan jaringan sehingga kegagalan tetap dihitung untuk pembatasan permintaan. Periksa hasil replay 401 setelah verifikasi berhasil.

Tanpa konfigurasi Saga, permintaan OTP di aplikasi lokal menghasilkan 503. Email ditolak dengan 400. Akun yang hanya memiliki email perlu nomor terverifikasi untuk memakai OTP. Admin masih bisa masuk dengan kata sandi. Tes regresi lama memakai kode deterministik khusus database tes tanpa mencetak kode.

## Sebelum deployment

Konfigurasi ini untuk pengembangan lokal. Siapkan binding terpisah per lingkungan, simpan rahasia di Worker yang memerlukannya, dan uji dengan nomor yang diizinkan sebelum mengalihkan trafik. Pertahankan versi kontrak selama API lama masih memakainya. Pemisahan berikutnya bisa dilakukan setelah ada kebutuhan operasional yang jelas.
