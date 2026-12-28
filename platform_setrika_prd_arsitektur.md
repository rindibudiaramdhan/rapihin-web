# Dokumentasi Produk dan Arsitektur — rapih.in

**Status:** Draft perencanaan (4 Desember 2026)  
**Target:** Website responsive, mobile-first; MVP berbiaya infrastruktur serendah mungkin.  
**Dasar:** Tiga diagram alur yang diberikan dan keputusan/rekomendasi yang dibahas dalam percakapan.

> **Legenda:** **[Sumber]** berasal dari diagram; **[Usulan]** adalah rancangan yang perlu disetujui; **[Belum diputuskan]** memerlukan keputusan bisnis.

## 1. Ringkasan produk

Platform menghubungkan customer yang memesan jasa setrika dengan mitra yang telah melewati onboarding, verifikasi HR, dan training. Platform mengelola pemesanan, pencocokan mitra, penimbangan berat aktual, pembayaran, pelacakan, rating, serta penarikan pendapatan mitra.

### Aktor

| Aktor | Tanggung jawab |
|---|---|
| Customer | Membuat pesanan, memilih opsi layanan, membayar, memantau, memberi rating |
| Calon Mitra/Mitra | Mendaftar, mengikuti training, menerima dan mengerjakan order, menarik pendapatan |
| HR | Memverifikasi kelayakan calon mitra |
| Admin | Mengelola layanan, harga, area, materi training, order, komplain, dan transaksi |

## 2. Alur bisnis dari diagram

### 2.1 Mitra Onboarding [Sumber]

`Daftar → Data Diri → Verifikasi HR → Training → Aktif sebagai Mitra`

- **Data Diri:** area layanan.
- **Verifikasi HR:** pengalaman setrika, kepemilikan kendaraan pribadi, alamat domisili.
- **Training:** menerima pakaian, menghitung berat, standar kualitas setrika, menangani pakaian sensitif, packaging, komunikasi dengan customer, prosedur komplain.
- **Hasil:** mitra yang memenuhi persyaratan dapat aktif.

**[Usulan]** Status: `REGISTERED`, `PROFILE_COMPLETED`, `HR_REVIEW`, `REVISION_REQUIRED`, `HR_APPROVED`, `HR_REJECTED`, `TRAINING`, `TRAINING_FAILED`, `ACTIVE`, `SUSPENDED`.

### 2.2 Customer Journey [Sumber]

`Pesan Layanan → Pilih Jenis Pakaian/Non Pakaian → Masukkan Estimasi Berat → Pilih Aroma Parfum → Foto Pakaian → Checkout → Order Confirm → Mitra Timbang Berat → Payment → Tracking → Selesai → Rating`

Pilihan parfum: formula racik sendiri, kemasan sachet, dan opsi menggunakan parfum favorit customer. Metode pembayaran yang tercantum: payment gateway QRIS/VA atau QRIS statis.

Status tracking yang tercantum: order dibuat, mitra menerima order, mitra dalam perjalanan, sedang disetrika, selesai disetrika, selesai.

### 2.3 Mitra Journey [Sumber]

`Order Confirm → Cocokkan Mitra oleh Platform → Pesanan Diterima → Dalam Perjalanan → Timbang Berat → Setrika → Selesai → Withdraw`

Kriteria matching pada diagram: **aktif**, **tersedia/idle**, dan **rating bagus**.

### 2.4 Sinkronisasi antarlalur [Usulan]

1. Customer mengonfirmasi order; platform memilih mitra yang eligible.
2. Mitra menerima tugas; customer melihat progres yang sama.
3. Mitra menimbang berat aktual; sistem menghitung harga final.
4. Customer mengonfirmasi selisih harga jika diwajibkan aturan bisnis; pembayaran dilakukan.
5. Setelah pembayaran tervalidasi, mitra menyelesaikan pekerjaan.
6. Order selesai; customer dapat memberikan rating.
7. Pendapatan mitra dibukukan dan dapat ditarik setelah memenuhi syarat pencairan.

**Catatan konflik alur:** Diagram customer menempatkan pembayaran setelah penimbangan; diagram mitra menempatkan setrika langsung setelah penimbangan. **[Belum diputuskan]** apakah setrika boleh dimulai sebelum pembayaran berhasil. Usulan aman: tunggu pembayaran atau persetujuan administratif sebelum proses.

## 3. Cakupan fitur

| Modul | Customer | Mitra | HR/Admin |
|---|---|---|---|
| Akun dan autentikasi | Daftar/login | Daftar/login | Login dengan role |
| Onboarding | — | Isi profil, pantau verifikasi, training | Verifikasi, revisi/tolak, kelola training |
| Katalog dan pemesanan | Jenis barang, estimasi berat, parfum, foto, checkout | Lihat detail pesanan | Kelola layanan, tarif, area |
| Matching | Pantau penugasan | Status tersedia, terima/tolak | Pantau dan intervensi penugasan |
| Pengerjaan | Tracking | Perjalanan, timbang, setrika, selesai | Monitoring dan komplain |
| Pembayaran | Bayar dan lihat status | Lihat pendapatan | Rekonsiliasi dan audit |
| Wallet | — | Saldo, riwayat, withdraw | Review pencairan |
| Rating | Beri rating | Lihat rating | Moderasi/monitoring |

## 4. Arsitektur teknis berbiaya rendah [Usulan]

**Pola:** modular monolith serverless, satu aplikasi web dengan tampilan sesuai role, satu API, satu database SQL.

```mermaid
flowchart TB
  U[Customer / Mitra / HR / Admin] --> FE[Workers Static Assets: Vue 3 + Vite + Tailwind]
  FE --> API[Cloudflare Workers: Hono + TypeScript]
  API --> HD[Hyperdrive] --> DB[(Neon PostgreSQL Singapore)]
  API --> OBJ[Cloudflare R2: foto dan dokumen]
  API --> BOT[Cloudflare Turnstile]
  API --> PG[Payment Gateway - integrasi eksternal]
  API --> MSG[Notifikasi eksternal - opsional]
```

| Lapisan | Pilihan | Alasan |
|---|---|---|
| Frontend | Vue 3, Vite, Tailwind CSS | Responsive, mobile-first |
| Hosting frontend | Workers Static Assets | Sesuai panduan deploy SPA |
| API | Cloudflare Workers + Hono (TypeScript) | Tanpa VPS, sesuai runtime edge |
| Database | PostgreSQL 18 lokal saat development. Staging dan produksi masing-masing memakai proyek Neon dan Hyperdrive terpisah. | [Pemetaan lingkungan](docs/instalasi-cloudflare-neon.md) |
| ORM/migrasi | Drizzle ORM | Skema dan migrasi terstruktur |
| Object storage | Cloudflare R2 | Foto pakaian dan berkas onboarding |
| Proteksi bot | Cloudflare Turnstile | Proteksi registrasi/login |
| Auth | Cookie `HttpOnly`, `Secure`, `SameSite` dengan sesi di PostgreSQL | Kendali sesi server-side |
| CI/CD | GitHub Actions / integrasi Git | Deploy otomatis |

**Tidak digunakan pada MVP:** VPS, Kubernetes, Kafka, Redis, microservices, aplikasi mobile native. Laravel tidak dipilih untuk target Workers karena runtime utamanya bukan PHP.

### Modul backend

`auth`, `onboarding`, `training`, `customers`, `partners`, `services`, `orders`, `matching`, `pricing`, `payments`, `tracking`, `wallet`, `withdrawals`, `ratings`, `notifications`, `admin`.

## 5. Model data awal [Usulan]

Lihat [rancangan database](docs/rencana-database.md) untuk relasi, kelompok migrasi dan pemetaan status ke frontend. Bagian 6 menyimpan usulan awal. Demo saat ini sudah memodelkan peninjauan harga, antar balik dan serah terima. Sepakati cakupan produksi melalui [tahapan rilis](docs/kesiapan-produksi.md).

| Domain | Tabel utama |
|---|---|
| Identitas | `users`, `roles`, `sessions` |
| Mitra | `partner_profiles`, `service_areas`, `partner_service_areas`, `hr_verifications`, `partner_availability` |
| Training | `training_materials`, `training_progress`, `training_assessments` |
| Customer dan layanan | `customer_profiles`, `services`, `perfume_options` |
| Pesanan | `orders`, `order_items`, `order_photos`, `order_assignments`, `order_weight_records`, `order_status_histories` |
| Pembayaran | `payments`, `payment_events` |
| Keuangan mitra | `wallets`, `wallet_transactions`, `withdrawals` |
| Kualitas dan audit | `ratings`, `complaints`, `audit_logs` |

**Prinsip penting:** uang disimpan dalam satuan integer terkecil (misalnya rupiah), transaksi pembayaran dan wallet harus idempotent, dan setiap mutasi saldo memiliki catatan ledger yang dapat diaudit. Jangan mengandalkan satu field saldo yang diubah tanpa riwayat.

## 6. State dan aturan operasional [Usulan]

**Mitra:** `PENDING_ONBOARDING → HR_REVIEW → TRAINING → ACTIVE`; cabang `REVISION_REQUIRED`, `REJECTED`, `SUSPENDED`.

**Order:** `CREATED → CONFIRMED → MATCHING → ASSIGNED → ACCEPTED → ON_THE_WAY → WEIGHED → AWAITING_PAYMENT → IN_PROGRESS → COMPLETED → DELIVERED`.

**Payment:** `PENDING → AWAITING_PAYMENT → PAID`; cabang `FAILED`, `EXPIRED`, `REFUNDED`.

**Withdrawal:** `REQUESTED → UNDER_REVIEW → APPROVED → PAID`; cabang `REJECTED`, `FAILED`.

Status `DELIVERED` dan proses pengantaran balik **belum ada dalam diagram asli**; perlu diputuskan apakah layanan melibatkan antar-jemput atau hanya penjemputan.

**Matching:** filter mitra `ACTIVE`, `IDLE`, area layanan sesuai, lalu urutkan berdasarkan kriteria rating dan faktor tambahan yang disepakati. Gunakan update bersyarat/transaksi untuk mencegah satu order diambil ganda. Siapkan timeout, penolakan, reassign, dan fallback manual.

**Harga:** estimasi berat adalah informasi awal; berat aktual dari mitra menjadi dasar perhitungan akhir sesuai tarif. Perubahan harga yang material perlu mekanisme persetujuan customer.

## 7. Strategi penghematan biaya

| Area | Strategi |
|---|---|
| Frontend | Workers Static Assets dengan cache seperlunya |
| API | Endpoint ringkas, pagination, hindari polling berlebihan |
| Tracking | Polling 15–30 detik hanya ketika halaman tracking aktif; optimasi berdasarkan trafik |
| Foto | Kompres dan batasi ukuran sebelum upload; lifecycle/retensi |
| Database | Index, query efisien, arsip data lama sesuai kebijakan |
| Training | Materi teks/gambar dahulu; hindari hosting video besar |
| Notifikasi | In-app terlebih dahulu; WhatsApp/SMS nanti |
| Lokasi | Alamat dan tautan peta sebelum integrasi Maps API |
| Withdraw | Persetujuan dan transfer manual saat MVP, dengan rekonsiliasi |
| Domain | Gunakan subdomain bawaan saat pengembangan |

### Free tier: asumsi perencanaan, wajib verifikasi sebelum produksi

Batas yang **sebelumnya dicatat dalam diskusi** (bukan hasil pemeriksaan harga langsung pada dokumen ini):

| Layanan | Angka referensi yang perlu dicek ulang |
|---|---|
| Workers Free | 100.000 request/hari |
| Neon dan Hyperdrive | Periksa jam compute, penyimpanan, transfer dan jumlah kueri |
| R2 | 10 GB-month, 1 juta operasi Class A, 10 juta Class B per bulan |

Periksa harga [Workers](https://developers.cloudflare.com/workers/platform/pricing/), [Neon](https://neon.com/pricing), [Hyperdrive](https://developers.cloudflare.com/hyperdrive/platform/pricing/) dan [R2](https://developers.cloudflare.com/r2/pricing/).

**Biaya awal infrastruktur bisa Rp0 selama dalam batas gratis**, tetapi domain khusus, biaya payment gateway, notifikasi, transfer bank, serta operasional bisnis tidak otomatis gratis. Free tier juga tidak menjamin tidak ada pembatasan request atau gangguan saat kuota habis.

### Simulasi kasar (bukan capacity planning)

50 order/hari × 30 request/order = **1.500 request/hari** hanya untuk alur order; 3 foto/order × 200 KB × 50 order/hari × 30 hari ≈ **900 MB foto/bulan**. Belum termasuk login, polling, dashboard, HR, training, dan overhead penyimpanan. Uji beban diperlukan sebelum menetapkan kapasitas.

## 8. Keamanan, privasi, dan reliabilitas

- Terapkan RBAC dan pemeriksaan kepemilikan data pada setiap endpoint.
- Gunakan password hashing yang kuat, cookie aman, proteksi CSRF sesuai model autentikasi, rate limiting, Turnstile, dan validasi upload.
- Dokumen identitas dan foto pakaian bersifat privat; akses melalui otorisasi dan URL sementara, bukan bucket publik.
- Minimalkan data pribadi yang dikumpulkan, tetapkan retensi dan mekanisme penghapusan sesuai kebutuhan hukum dan bisnis.
- Verifikasi webhook pembayaran menggunakan signature penyedia dan idempotency key; jangan percaya status pembayaran dari frontend.
- Untuk wallet/withdrawal: audit trail, kontrol akses admin, rekonsiliasi, perlindungan double-spend, dan proses pemulihan kegagalan.
- Uji pemulihan PostgreSQL, pantau kesalahan dan kuota, lalu validasi transaksi bersamaan sesuai rencana Neon.

## 9. Tahapan implementasi

| Fase | Lingkup | Kriteria selesai ringkas |
|---|---|---|
| 0. Discovery | Finalisasi aturan bisnis, wireframe, acceptance criteria, model harga | Keputusan penting terdokumentasi |
| 1. Fondasi | Repo, Workers Static Assets, Workers API, Hyperdrive, Neon, R2, auth, role, responsive layout | Login dan otorisasi berjalan |
| 2. Onboarding | Profil, area, HR verification, training | Mitra dapat mencapai status ACTIVE |
| 3. Customer ordering | Katalog, estimasi, parfum, foto, checkout | Customer dapat membuat order |
| 4. Matching dan eksekusi | Assignment, accept/reject, perjalanan, timbang, setrika, selesai | Satu order diproses end-to-end oleh satu mitra |
| 5. Pembayaran dan tracking | Harga final, gateway, webhook, status | Pembayaran tervalidasi dan progres terlihat |
| 6. Wallet, rating, komplain | Ledger, withdrawal, rating, admin | Transaksi tercatat dan dapat direkonsiliasi |

**MVP awal yang paling kecil:** autentikasi + onboarding sampai HR verification; **MVP operasional end-to-end:** fase 1–5 dengan pembayaran dan proses mitra yang benar-benar dapat diuji. Jadwal sprint baru dapat diestimasi setelah scope dan kapasitas tim jelas.

## 10. Keputusan terbuka (prioritas)

| Prioritas | Pertanyaan |
|---|---|
| P0 | Apakah mitra menerima order otomatis, harus klik terima, atau keduanya? Berapa timeout? |
| P0 | Apakah customer wajib membayar sebelum mitra mulai setrika? |
| P0 | Bagaimana rumus tarif, minimum order, ongkos antar-jemput, dan pembagian hasil? |
| P0 | Bagaimana konfirmasi jika berat aktual berbeda dari estimasi? |
| P0 | Siapa yang menanggung pembatalan, refund, komplain, dan kerusakan pakaian? |
| P0 | Bagaimana bukti pekerjaan selesai dan kapan pendapatan mitra menjadi withdrawable? |
| P1 | Registrasi via email, telepon, atau WhatsApp? |
| P1 | Apakah kendaraan dan pengalaman setrika syarat wajib? |
| P1 | Apakah training memerlukan ujian dan nilai minimum? |
| P1 | Apakah satu mitra bisa melayani lebih dari satu order bersamaan? |
| P1 | Apakah tersedia penjemputan sekaligus pengantaran kembali? |
| P1 | Apakah parfum racik sendiri memerlukan input formula khusus? |
| P1 | Berapa lama foto pakaian dan dokumen mitra disimpan? |
| P2 | Apakah rating menjadi syarat minimum matching atau hanya faktor ranking? |
| P2 | Kapan memakai notifikasi WhatsApp dan peta terintegrasi? |

## 11. Langkah berikutnya

1. Selesaikan keputusan P0 bersama pemilik bisnis.
2. Buat wireframe mobile-first untuk customer, mitra, HR, dan admin.
3. Susun PRD per modul dan acceptance criteria per status/transisi.
4. Buat ERD dan kontrak API dari aturan bisnis yang sudah disetujui.
5. Bangun vertical slice pertama: daftar mitra → verifikasi HR → aktif.
6. Uji alur pesanan lengkap dengan pembayaran sandbox sebelum menerima uang sungguhan.

---

**Status dokumen:** Konsolidasi catatan dan rekomendasi; belum menjadi spesifikasi final atau estimasi biaya terverifikasi. Semua item **[Usulan]** dan **[Belum diputuskan]** harus disetujui sebelum implementasi produksi.
