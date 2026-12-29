# Standar pengujian rapih.in

Setiap perubahan pengembangan wajib memiliki laporan yang bisa dibaca dan diulang oleh orang lain. Mulai dari [templat laporan](template.md). Untuk contoh hasil visual, lihat [perbaikan tombol login](register-mitra/tombol-login.md).

## Indeks laporan

[Backend lokal Hono dan Drizzle](backend-local/README.md) · 4/4 lulus

[PostgreSQL lokal](postgres-local/README.md) · 5/5 lulus

[Koneksi lokal Neon](neon/README.md) · 3/3 lulus

[Skrip pengujian npm](skrip/npm.md) · 7/7 lulus
[Withdraw Mitra](withdraw-mitra/README.md) · 10/10 lulus · [Demo 10/10](withdraw-mitra/demo.md)

[Detail selesai Mitra](selesai/README.md) · T1–T3 · 6/6 lulus · [Demo 6/6](selesai/demo.md)

[Setrika Mitra](setrika/README.md) · T1–T3 7/7 lulus · regresi 109/109 · [Demo 7/7](setrika/demo.md)

[Customer · Sedang Menimbang](customer-menimbang/README.md) · 7/7 lulus · [Demo 6/6](customer-menimbang/demo.md)

[Dashboard Mitra desktop · 10/10](dashboard-mitra/desktop.md#ringkasan-akhir) · [Demo akhir 2/2](dashboard-mitra/desktop-demo.md)

[Registrasi Mitra · 11/11](registrasi-mitra/README.md) · [T1](registrasi-mitra/T1.md) · [T2](registrasi-mitra/T2.md) · [T3](registrasi-mitra/T3.md) · [T4](registrasi-mitra/T4.md) · [Demo 11/11](registrasi-mitra/demo.md)

[Login Mitra · OTP dan Email](login-mitra/README.md) · [T1](login-mitra/tahap-1.md) · [T2](login-mitra/tahap-2.md) · [T3](login-mitra/tahap-3.md) · [T4](login-mitra/tahap-4.md) · 9/9 lulus · [Demo 9/9](login-mitra/demo.md)

[Chat Mitra dan Bantuan CS](komunikasi/README.md)

[Web Apps Customer · Pesanan — tahapan, bukti dan uji ulang](web-apps-customer-pesanan/README.md)

[Ringkasan dan galeri foto profil Customer](foto-profil-customer/README.md) · 23 dari 24 lulus. Kamera fisik terhambat.

| Perubahan | Status | Cakupan dan bukti |
| --- | --- | --- |
| [Foto profil · F4](foto-profil-customer/tahap-4.md) | Terhambat · 4/5 | Integrasi dan regresi |
| [Foto profil · F3](foto-profil-customer/tahap-3.md) | Lulus · 5/5 | Simpan dan sinkronkan |
| [Foto profil · F2](foto-profil-customer/tahap-2.md) | Lulus · 10/10 | Kamera dan pratinjau |
| [Foto profil · F1](foto-profil-customer/tahap-1.md) | Lulus · 4/4 | Pilihan sumber |
| [Profil Customer · Ringkasan](profil-customer/README.md) | 40/40 dan 2/2 uji ulang lulus | Panduan demo, perbaikan dan bukti tujuh tahap |
| [Profil Customer · Alur demo](profil-customer/demo.md) | Lulus · 2/2 | Uji ulang alur demo |
| [Profil Customer · T7](profil-customer/tahap-7.md) | Lulus · 6/6 | Integrasi dan regresi |
| [Profil Customer · T6](profil-customer/tahap-6.md) | Lulus · 6/6 | Konfirmasi hapus |
| [Profil Customer · T5](profil-customer/tahap-5.md) | Lulus · 7/7 | Ubah alamat |
| [Profil Customer · T4](profil-customer/tahap-4.md) | Lulus · 7/7 | Tambah alamat |
| [Profil Customer · T3](profil-customer/tahap-3.md) | Lulus · 4/4 | Daftar alamat dan alamat utama |
| [Profil Customer · T2](profil-customer/tahap-2.md) | Lulus · 6/6 | Profil dan keamanan |
| [Profil Customer · T1](profil-customer/tahap-1.md) | Lulus · 4/4 | Kerangka akun dan akses |
| [Register Customer · Tahap 5](register-customer/tahap-5.md) | 8 lulus | Regresi dan penyelesaian |
| [Register Customer · Tahap 4](register-customer/tahap-4.md) | 6 lulus, 0 gagal, 0 belum diuji | Gagal dan coba ulang |
| [Register Customer · Tahap 3](register-customer/tahap-3.md) | 6 lulus, 0 gagal, 0 belum diuji | Pendaftaran berhasil |
| [Register Customer · Tahap 2](register-customer/tahap-2.md) | 7 lulus, 0 gagal, 0 belum diuji | Validasi dan interaksi |
| [Register Customer · Tahap 1](register-customer/tahap-1.md) | 5 lulus setelah uji ulang | Chrome, petunjuk alamat dan 11 viewport |
| [Dashboard Customer · Tahap 3](dashboard-customer/tahap-3.md) | 5 lulus, 1 gagal, 1 belum diuji | T3-06 gagal membuka tab Mitra di Playwright |
| [Dashboard Customer · Tahap 2](dashboard-customer/tahap-2.md) | 6 lulus | Hero dan checkout |
| [Dashboard Customer · Tahap 1](dashboard-customer/tahap-1.md) | 5 lulus | Header, navigasi, profil dan regresi login |
| [Skill desain global](skills/global.md) | 2 lulus (statis) | Instalasi dan portabilitas |
| [Skill rencana desain](skills/rencana-desain.md) | 3 lulus (manual dan statis) | Metadata dan simulasi manual dua mode |
| [Login Customer · Tahap 3–5](login-customer/tahap-3-5.md) | 12 lulus | [Formulir, aksesibilitas dan regresi](login-customer/tahap-3-5.md#bukti) |
| [Customer · Tahap 2B](login-customer/tahap-2b.md) | 10 lulus | [Dokumen, bantuan, regresi dan Git](login-customer/tahap-2b.md#bukti) |
| [Login Customer · Tahap 2A](login-customer/tahap-2a.md) | 12 lulus setelah uji ulang | [Panel layanan, footer dan regresi](login-customer/tahap-2a.md#bukti) |
| [Login Customer · Tahap 1](login-customer/tahap-1.md) | 8 lulus setelah uji ulang | [Acuan dua metode dan empat peran](login-customer/tahap-1.md#bukti) |
| [Mitra · Tahap 7](dashboard-mitra/tahap-7.md) | 116 lulus | [Dua perjalanan Mitra](dashboard-mitra/tahap-7-perjalanan.md), regresi, uji logika dan build |
| [Simulasi pencairan · Tahap 6C](dashboard-mitra/tahap-6c.md) | 16 lulus setelah uji ulang | [Bukti visual](dashboard-mitra/tahap-6c.md#bukti-visual), otomatis, gagal, coba ulang dan dua tab |
| [Saldo dan riwayat · Tahap 6B](dashboard-mitra/tahap-6b.md) | 14 lulus | [Bukti 8 ukuran layar](dashboard-mitra/tahap-6b.md#bukti-visual), jadwal, filter dan saldo lintas tab |
| [Pendapatan Mitra · Tahap 6A](dashboard-mitra/tahap-6a.md) | 13 lulus | [Rincian 8 ukuran layar](dashboard-mitra/tahap-6a.md#bukti-visual), komisi, saldo, alur dua tab dan build |
| [Alur pesanan · Tahap 5](dashboard-mitra/tahap-5.md) | 6 lulus | [Bukti dua tab](dashboard-mitra/tahap-5.md#bukti-visual), timbang ulang, pembayaran gagal, serah terima dan build |
| [Dashboard Mitra](dashboard-mitra/tahap-4.md) | 14 lulus | [8 ukuran layar](dashboard-mitra/tahap-4.md#bukti-visual), status lintas tab, simulasi saldo, pelatihan dan build |
| [Persyaratan pendaftaran](register-mitra/persyaratan.md) | 23 lulus | [Kedua langkah pada 8 ukuran](register-mitra/persyaratan.md#bukti-visual), KTP, kendaraan dan rekening |
| [Syarat & Ketentuan Mitra](register-mitra/syarat.md) | 11 lulus setelah uji ulang | [8 ukuran layar](register-mitra/syarat.md#bukti-visual), navigasi, draf registrasi dan build |
| [Kamera selfie](register-mitra/kamera.md) | 7 lulus | Kamera virtual, izin, unggah alternatif, regresi dan build. [Bukti visual](register-mitra/kamera.md#bukti-visual) |
| [Register Mitra · Tahap 9](register-mitra/tahap-9.md) | 52 lulus, 2 terhambat | [32 tampilan](register-mitra/galeri-visual.md), [alur dan HR](register-mitra/galeri-fungsi.md), [build](register-mitra/bukti/tahap-9/TC-22.txt). Menunggu ponsel fisik. |
| [Tombol kembali ke login](register-mitra/tombol-login.md) | Lulus uji ulang | Arsip 4 screenshot dari pengujian sebelumnya |

## Sebelum menguji

1. Salin templat ke `docs/testing/<fitur>/<perubahan>.md`. Gunakan nama yang unik, misalnya nomor isu atau tanggal dan nama perbaikan. Tambahkan tautan di indeks ini.
2. Catat tujuan, risiko, batasan, versi target, prasyarat, data contoh, dan lingkungan. Pilih skenario normal, kesalahan, serta regresi fitur terkait. Untuk perbaikan bug sertakan langkah reproduksi.
3. Beri ID setiap skenario. Tulis langkah dan hasil yang diharapkan sebelum menjalankannya. Mulai dengan status **Belum diuji**. Untuk UI tentukan layar, ukuran, serta acuan desain yang akan dibandingkan.

## Saat menguji

- Catat tanggal, penguji, revisi yang benar-benar dijalankan, perubahan lokal, versi browser atau perangkat, serta perintah atau langkah manual. Bedakan simulasi viewport dari perangkat fisik.
- Catat apa yang terlihat atau terukur, bukan hanya kata “sesuai”. Misalnya, “padding kiri dan kanan 16 px, label satu baris pada lebar 320 px”.
- Simpan bukti di `docs/testing/<fitur>/bukti/<perubahan>/`. Gunakan nama seperti `UI-01-375x667-ulang-1.png`. Gunakan tautan relatif agar bukti tetap terbaca setelah repositori disalin.
- **UI** — Tampilkan screenshot dengan sintaks `![ID, layar dan ukuran](jalur-relatif.png)` di bagian bukti. Hubungkan setiap kasus ke bukti terkait. Sertakan gambar sebelum dan sesudah untuk perbaikan visual bila tersedia. Jika gambar awal tidak tersedia, tulis alasannya. Video atau GIF dapat melengkapi interaksi.
- **Logika, API, dan build** — Sertakan perintah, keluaran relevan, perbandingan nilai, atau log tersanitasi. Untuk alur lintas layar sertakan kondisi awal dan akhir. Simpan skrip otomatis yang dapat dijalankan ulang di `tests/` beserta cara menjalankannya.
- Gunakan data fiktif. Jangan simpan kredensial, OTP, token, dokumen identitas asli, atau data pelanggan dalam bukti. Hindari tautan ke folder sementara.

## Setelah menguji

| Status kasus | Arti |
| --- | --- |
| Belum diuji | Belum ada percobaan pada versi ini. |
| Lulus | Pengamatan memenuhi ekspektasi dan bukti tersedia. |
| Gagal | Ada perbedaan. Catat dampak, langkah reproduksi, dan ID temuan. |
| Terhambat | Ada penghalang konkret. Catat penyebab dan cara melanjutkan. |

Simpan setiap percobaan di riwayat, termasuk hasil gagal sebelum perbaikan. Catat perbaikan dan bukti uji ulang dengan ID kasus yang sama. Hitung hanya status terakhir per ID pada ringkasan. Jangan menggabungkan hasil versi lama ke pengujian baru.

Sebelum menutup pekerjaan, pastikan jumlah status sama dengan jumlah kasus, seluruh bukti dapat dibuka, dan setiap kegagalan atau hambatan dijelaskan. Perbarui indeks dan tautkan laporan dari dokumentasi fitur serta ringkasan pekerjaan. Nyatakan **Lulus** untuk keseluruhan cakupan hanya jika semua kasus yang direncanakan lulus.

[Penjemputan Mitra](penjemputan-mitra/README.md) · 8/8 lulus · [Demo 2/2](penjemputan-mitra/demo.md)

[Identitas rapih.in](identitas/README.md) · 7/7 lulus · [Demo](identitas/demo.md) 7/7 lulus
