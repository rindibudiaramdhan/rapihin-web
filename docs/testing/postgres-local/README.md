# PostgreSQL 18 lokal

**Status keseluruhan — Lulus** · 5/5 lulus, 0 gagal, 0 terhambat, 0 belum diuji.

## Rencana

Codex, Windows, Docker Desktop dan Node.js, revisi dasar `1af6075` dengan perubahan dokumentasi yang sudah di-stage dan pekerjaan lokal database. Uji akses melalui loopback dengan data fiktif, tanpa menyentuh Neon.

| ID | Langkah | Hasil yang diharapkan |
|---|---|---|
| L1 | Jalankan `npm run db:up` dan periksa port Compose | Dua instance PostgreSQL 18 sehat, hanya di 127.0.0.1 pada port 5432 dan 5433 |
| L2 | Jalankan `npm run test:db` | Nama, versi, peran, pemisahan instance dan akses data sesuai. Aplikasi ditolak membuat tabel. |
| L3 | Hentikan dan nyalakan lagi kedua layanan, ulangi L2 | Volume dan identitas cluster tetap, autentikasi tetap berhasil |
| L4 | Periksa Git, jalankan build dan periksa dist | Rahasia diabaikan dan tidak ditemukan dalam hasil build |
| L5 | Jalankan `npm run test:unit` | Regresi unit lulus |

## Hasil dan riwayat

28 Desember 2026, 07.36–07.41 WIB, Codex. Windows, Docker Desktop Linux Engine 28.0.4, Compose v2.34.0, PostgreSQL 18.7, Node.js 22.17.0. HEAD awal `1af6075` dengan dokumentasi di staging Git, kemudian `bfa23e6` setelah commit dokumentasi saat pekerjaan berlangsung. Pengujian memakai perubahan lokal Compose, SQL, skrip, pg dan Vite. Tidak ada perubahan tampilan.

| ID | Pengamatan dan uji ulang | Status |
|---|---|---|
| L1 | Pada persiapan, akses konfigurasi Docker dibatasi dan engine belum aktif. CLI melaporkan sudah berjalan, tetapi pipe belum ada. Setelah Docker Desktop dijalankan langsung, status sempat 500 saat starting. Engine kemudian siap. Kedua layanan sehat di port yang ditentukan. | Lulus |
| L2 | Dua pengujian [akses database](../../../tests/integration/local-db.test.mjs) lulus. Role aplikasi membaca nilai 42 setelah grant, gagal sebelum grant dan ditolak untuk DELETE maupun CREATE. Database pasangan tidak ada di cluster masing-masing. | Lulus |
| L3 | Identitas sistem kedua cluster berbeda dan masing-masing tetap sama setelah stop/start. L2 diulang dan lulus 2/2. | Lulus |
| L4 | Tidak ada berkas rahasia terlacak. Pemeriksaan awal untuk berkas aplikasi, backup dan metadata Neon menerima HTTP 403. [Uji otomatis](../../../tests/integration/local-build.test.mjs) memeriksa ulang enam berkas rahasia lokal dan satu cadangan, seluruhnya ditolak. Tidak ada kecocokan nilai yang diuji di 62 aset. | Lulus |
| L5 | Enam tes unit berhasil tanpa kegagalan. | Lulus |

## Bukti dan batasan

[Perintah dan keluaran tersaring](bukti/setup/hasil.txt). Belum menguji jalur API, migrasi bisnis, CI atau koneksi staging. Uji persistensi menggunakan stop/start dengan volume tetap, tanpa penghapusan volume.
