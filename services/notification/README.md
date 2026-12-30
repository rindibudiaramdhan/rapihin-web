# Belajar microservice dengan OTP WhatsApp dan email

Jalankan `npm.cmd run dev:auth` dari root setelah [menyiapkan PostgreSQL dan Saga](../../README.md#otp-whatsapp-melalui-saga-gateway). [Skrip lokal](../../scripts/dev-api.mjs) menyalakan API dan, jika ada konfigurasi Saga atau Gmail, Worker notifikasi. Keduanya memakai satu repositori dan proses build terpisah. Diagram berikut menunjukkan jalur WhatsApp lokal.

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
- [Worker notifikasi](index.ts) menerima JSON berisi salah satu dari `phone` dalam format +628 atau `email`, serta `code` berupa string enam digit. Worker memvalidasi input dan memilih [adapter Saga](saga.ts) atau [SMTP](smtp.mjs). Hanya Worker ini yang menerima kunci Saga. Worker tidak memerlukan akses database.
- Status 202 berarti pesan masuk antrean penyedia. Pesan bisa belum tiba di ponsel. Jika respons hilang, mengulang otomatis berisiko mengirim dua pesan. Karena itu API menunggu hasil pengiriman dan menutup challenge yang gagal. Jangan mencatat isi permintaan atau kredensial.

## Latihan lokal tanpa mengirim WhatsApp

1. Jalankan `npm.cmd run db:up` lalu `npm.cmd run test:notification`. Tes menggunakan database terpisah `rapihin_test`. Tidak perlu kunci Saga asli.
2. Baca [tes integrasi](../../tests/integration/saga-otp.mjs). Tes pertama menghubungkan dua Worker lewat binding dengan Saga simulasi. Tes berikutnya memeriksa redirect, kemudian menguji Hono dan database dengan transport simulasi. Tampilan Edge menggunakan respons API tiruan.
3. Ikuti cabang timeout. Perhatikan bahwa challenge sudah disimpan sebelum panggilan jaringan sehingga kegagalan tetap dihitung untuk pembatasan permintaan. Periksa hasil replay 401 setelah verifikasi berhasil.

Jika kanal pilihan gagal, API mengembalikan 503 tanpa mengirim lewat kanal lain. Admin masih bisa masuk dengan kata sandi. Tes regresi lama memakai kode deterministik khusus database tes tanpa mencetak kode.

## Email dan staging

- Lokal membaca konfigurasi SMTP Gmail port 587 dengan STARTTLS. [Launcher](../../scripts/notification-mail.mjs) hanya meneruskan MAIL_USERNAME, MAIL_PASSWORD dan MAIL_FROM_ADDRESS ke Worker notifikasi. Pengirim menggunakan nama rapih.in. Hindari menyalin file lingkungan lengkap atau memakai prefiks VITE_.
- Untuk staging, gunakan Worker privat `rapihin-notification-staging` dari [konfigurasi](wrangler.jsonc) dengan `--env staging`. Atur tiga nilai MAIL tersebut sebagai secret Worker notifikasi dari sumber yang sama. Siapkan NOTIFICATION_TOKEN berupa nilai acak khusus staging minimal 32 karakter pada Worker notifikasi dan API `rapihin-web-staging`. Gunakan pengelola secret, jangan masukkan nilainya ke Git atau argumen CLI. API sudah menunjuk Worker melalui binding NOTIFICATIONS. Siapkan Worker notifikasi dan secret sebelum mengaktifkan versi API ini.
- [API Customer staging](../../server/auth/staging-routes.ts) tetap memeriksa JWT Access. POST /customer/api/session dengan {} mengirim kode hanya ke alamat dalam JWT dan menghasilkan 202. Kirim ulang ke endpoint yang sama dengan challengeId dan code untuk membuat sesi. Batas tiga permintaan dalam sepuluh menit, lima percobaan per kode dan masa berlaku lima menit. Tanpa binding atau secret, login gagal tertutup. Login Admin staging tetap menggunakan Access dan kata sandi.
- Jalankan `npm.cmd run build:staging` lalu `npm.cmd run test:staging-customer` dengan Docker aktif untuk menguji alur staging lokal memakai identitas dan kotak surat tiruan. Demo manual lokal mengisi kode simulasi otomatis.

## Sebelum deployment

Siapkan binding terpisah per lingkungan, simpan rahasia di Worker yang memerlukannya, dan uji dengan nomor yang diizinkan sebelum mengalihkan trafik. Pertahankan versi kontrak selama API lama masih memakainya. Pemisahan berikutnya bisa dilakukan setelah ada kebutuhan operasional yang jelas.
