# Standar pengujian rapih.in

Setiap perubahan pengembangan wajib memiliki laporan yang bisa dibaca dan diulang oleh orang lain. Mulai dari [templat laporan](template.md). Untuk contoh hasil visual, lihat [perbaikan tombol login](register-mitra/tombol-login.md).

## Indeks laporan

| Perubahan | Status | Cakupan dan bukti |
| --- | --- | --- |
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
