# Validasi registrasi dan akses HR

[Kembali ke laporan tahap 7](tahap-7.md) · 19 skenario · 19 eksekusi · 13 Desember 2026 WIB

## TC-01

**Lulus** · 375×667 · 19:50:51 WIB · [Log](bukti/tahap-7/regresi/results.json)

6 pesan, fokus di Nama Lengkap.

![TC-01](bukti/tahap-7/regresi/TC-01.png)

## TC-02

**Lulus** · 375×667 · 19:50:52 WIB · [Log](bukti/tahap-7/regresi/results.json)

Masukkan alamat email yang valid (maksimal 120 karakter).

![TC-02](bukti/tahap-7/regresi/TC-02.png)

## TC-03

**Lulus** · 375×667 · 19:50:52 WIB · [Log](bukti/tahap-7/regresi/results.json)

Masukkan nomor WhatsApp, misalnya 81234567890.

![TC-03](bukti/tahap-7/regresi/TC-03.png)

## TC-04

**Lulus** · 375×667 · 19:50:53 WIB · [Log](bukti/tahap-7/regresi/results.json)

Gunakan minimal 8 karakter.

![TC-04](bukti/tahap-7/regresi/TC-04.png)

## TC-05

**Lulus** · 375×667 · 19:50:54 WIB · [Log](bukti/tahap-7/regresi/results.json)

5246494 byte ditolak, PNG pengganti tampil.

![TC-05 · ditolak](bukti/tahap-7/regresi/TC-05-ditolak.png)

![TC-05 · valid](bukti/tahap-7/regresi/TC-05-valid.png)

## TC-06

**Lulus** · 375×667 · 19:50:55 WIB · [Log](bukti/tahap-7/regresi/results.json)

JPG palsu ditolak, halaman PDF terlukis di kanvas dan PNG tampil.

![TC-06 · ditolak](bukti/tahap-7/regresi/TC-06-ditolak.png)

![TC-06 · valid](bukti/tahap-7/regresi/TC-06-valid.png)

## TC-07

**Lulus** · 375×667 · 19:50:56 WIB · [Log](bukti/tahap-7/regresi/results.json)

4 isian akun, kedua berkas, alamat, pilihan >70 kg dan persetujuan tetap ada.

![TC-07 · kembali](bukti/tahap-7/regresi/TC-07-kembali.png)

![TC-07 · lanjut](bukti/tahap-7/regresi/TC-07-lanjut.png)

## TC-08

**Lulus** · 375×667 · 19:50:57 WIB · [Log](bukti/tahap-7/regresi/results.json)

Posisi kembali dalam 1 px, validasi, alamat, 4 isian, PDF dan foto utuh. Belum dicentang.

![TC-08 · syarat](bukti/tahap-7/regresi/TC-08-syarat.png)

![TC-08](bukti/tahap-7/regresi/TC-08.png)

![TC-08 · akun](bukti/tahap-7/regresi/TC-08-akun.png)

## TC-09

**Lulus** · 375×667 · 19:50:58 WIB · [Log](bukti/tahap-7/regresi/results.json)

5 nilai sesuai, tanpa sandi atau berkas. HR +1 menunggu verifikasi.

![TC-09 · hasil](bukti/tahap-7/regresi/TC-09-hasil.png)

![TC-09 · hr](bukti/tahap-7/regresi/TC-09-hr.png)

## TC-10

**Lulus** · 375×667 · 19:51:08 WIB · [Log](bukti/tahap-7/regresi/results.json)

Layar gagal. Profil HR tetap 3.

![TC-10 · gagal](bukti/tahap-7/regresi/TC-10-gagal.png)

![TC-10 · hr](bukti/tahap-7/regresi/TC-10-hr.png)

## TC-11

**Lulus** · 375×667 · 19:51:20 WIB · [Log](bukti/tahap-7/regresi/results.json)

Nama berubah menjadi Rini Contoh pada ringkasan dan satu profil HR.

![TC-11 · gagal](bukti/tahap-7/regresi/TC-11-gagal.png)

![TC-11 · hasil](bukti/tahap-7/regresi/TC-11-hasil.png)

![TC-11 · hr](bukti/tahap-7/regresi/TC-11-hr.png)

## TC-12

**Lulus** · 375×667 · 19:51:34 WIB · [Log](bukti/tahap-7/regresi/results.json)

Tombol terkunci saat klik ganda. HR +1 setelah kirim ulang.

![TC-12 · gagal](bukti/tahap-7/regresi/TC-12-gagal.png)

![TC-12 · proses](bukti/tahap-7/regresi/TC-12-proses.png)

![TC-12 · hasil](bukti/tahap-7/regresi/TC-12-hasil.png)

![TC-12 · hr](bukti/tahap-7/regresi/TC-12-hr.png)

## TC-13

**Lulus** · 375×667 · 19:51:47 WIB · [Log](bukti/tahap-7/regresi/results.json)

Email sudah terdaftar. Silakan masuk.

![TC-13](bukti/tahap-7/regresi/TC-13.png)

## TC-14

**Lulus** · 375×667 · 19:52:05 WIB · [Log](bukti/tahap-7/regresi/results.json)

Nomor WhatsApp sudah terdaftar. Silakan masuk.

![TC-14](bukti/tahap-7/regresi/TC-14.png)

## TC-15

**Lulus** · 375×667 · 19:52:23 WIB · [Log](bukti/tahap-7/regresi/results.json)

Menunggu → training → Aktif di HR. Dashboard menyapa Sari Contoh.

![TC-15 · awal](bukti/tahap-7/regresi/TC-15-awal.png)

![TC-15 · training](bukti/tahap-7/regresi/TC-15-training.png)

![TC-15 · dashboard](bukti/tahap-7/regresi/TC-15-dashboard.png)

![TC-15 · hr](bukti/tahap-7/regresi/TC-15-hr.png)

## TC-16

**Lulus** · 375×667 · 19:52:36 WIB · [Log](bukti/tahap-7/regresi/results.json)

Catatan terbaca, HR melihat Dua tahun dan Menunggu verifikasi.

![TC-16 · awal](bukti/tahap-7/regresi/TC-16-awal.png)

![TC-16 · revisi](bukti/tahap-7/regresi/TC-16-revisi.png)

![TC-16 · hr](bukti/tahap-7/regresi/TC-16-hr.png)

## TC-17

**Lulus** · 375×667 · 19:52:48 WIB · [Log](bukti/tahap-7/regresi/results.json)

OTP membuka profil yang tepat. Alasan terlihat, dashboard operasional tersembunyi.

![TC-17 · awal](bukti/tahap-7/regresi/TC-17-awal.png)

![TC-17 · ditolak](bukti/tahap-7/regresi/TC-17-ditolak.png)

## TC-18

**Lulus** · 375×667 · 19:53:05 WIB · [Log](bukti/tahap-7/regresi/results.json)

Penulisan ditolak lalu dipulihkan. 5 nilai tetap dan HR +1.

![TC-18 · diblokir](bukti/tahap-7/regresi/TC-18-diblokir.png)

![TC-18 · hasil](bukti/tahap-7/regresi/TC-18-hasil.png)

![TC-18 · hr](bukti/tahap-7/regresi/TC-18-hr.png)

## TC-19

**Lulus** · 375×667 · 19:53:16 WIB · [Log](bukti/tahap-7/regresi/results.json)

Kembali browser memulihkan fokus dan centang. Pengiriman dengan keyboard berhasil.

![TC-19 · fokus](bukti/tahap-7/regresi/TC-19-fokus.png)

![TC-19 · kembali](bukti/tahap-7/regresi/TC-19-kembali.png)

![TC-19 · hasil](bukti/tahap-7/regresi/TC-19-hasil.png)
