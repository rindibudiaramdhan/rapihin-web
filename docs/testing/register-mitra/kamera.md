# Kamera selfie · Pendaftaran Mitra

**7 dari 7 kasus lulus.** Enam skenario kamera virtual dan satu pemeriksaan regresi beserta build. [Panduan penggunaan](../../register-mitra.md) · [Log otomatis](bukti/kamera/akhir/results.json)

## Kasus dan hasil terbaru

| ID | Langkah | Harapan | Pengamatan | Status |
| --- | --- | --- | --- | --- |
| CAM-01 | Pada 375 px tekan Ambil Foto, potret, ulangi dan gunakan foto. | Video tanpa audio atau pemilih berkas, JPEG tampil, kamera berhenti. | 2 potret, 2 track ended, 0 audio, 0 pemilih berkas. JPEG tampil. [Bukti](#cam-01) | Lulus |
| CAM-02 | Di desktop buka kamera dengan foto lama, tutup dengan Escape. | Kamera berhenti, foto lama tetap tersedia dan fokus kembali. | Escape menutup kamera, track ended, foto lama dan fokus kembali. [Bukti](#cam-02) | Lulus |
| CAM-03 | Tolak akses pada 320 px, pilih unggahan alternatif. | Pesan jelas, pemilih berkas hanya terbuka atas permintaan. | Izin ditolak, pemilih hanya muncul setelah Unggah Foto ditekan. [Bukti](#cam-03) | Lulus |
| CAM-04 | Simulasikan kamera tidak ditemukan. | Pesan bantuan muncul tanpa pemilih berkas otomatis. | Kamera tidak ditemukan, 0 pemilih berkas. [Bukti](#cam-04) | Lulus |
| CAM-05 | Coba PDF untuk selfie, kemudian PNG dan PDF identitas. | PDF ditolak hanya untuk selfie, gambar dan identitas tampil. | PDF selfie ditolak, PDF identitas dan PNG diterima. [Bukti](#cam-05) | Lulus |
| CAM-06 | Tutup saat izin masih tertunda, lalu kembalikan stream. | Stream yang datang terlambat dihentikan. | Dialog tertutup dan track yang datang terlambat berstatus ended. [Bukti](#cam-06) | Lulus |
| CAM-07 | Jalankan regresi registrasi dan build produksi. | Uji browser dan build sukses. | 32 tampilan, 19 kasus fungsi dan 2 simulasi pendukung lulus. [Build](bukti/kamera/build.txt) selesai dengan kode 0. | Lulus |

## Riwayat pelaksanaan

Codex · 13 Desember 2026 WIB · Windows, Node 24.2.0, Playwright Core 1.66.0. Acuan eksekusi `0464516` dengan perubahan lokal pada unggahan selfie, kamera dan [skrip](../../../tests/e2e/mitra.mjs). Kamera sintetis Chrome menghasilkan pola hijau. Tidak ada kamera pengguna yang diakses.

| Waktu | Lingkungan | Hasil |
| --- | --- | --- |
| 11.18 | Chromium Headless Shell 160.0.8195.19 | [Percobaan awal](bukti/kamera/awal/results.json) mencatat kegagalan CAM-01, 02, 03 dan 06. CAM-04 dan 05 lulus. |
| 11.19 | Headless Shell, CAM-01 dan CAM-03 | [Diagnosis](bukti/kamera/diagnosis/results.json) menunjukkan `NotSupportedError` saat meminta kamera. [Tampilan awal](bukti/kamera/diagnosis/CAM-01-diagnosis.png). |
| 11.19 | Chrome lengkap 158.0.8127.108, tanpa jendela | [Enam skenario lulus](bukti/kamera/chrome/results.json) menggunakan perangkat video virtual. |
| 11.20 | Chrome lengkap, setelah menambahkan pemeriksaan draf dan pesan browser tidak didukung | [Hasil akhir per kasus](bukti/kamera/akhir/results.json) dan [log build](bukti/kamera/build.txt). |

## Bukti visual

### CAM-01

| Kamera | Tinjau atau ulangi | Foto dipakai |
| --- | --- | --- |
| ![Video kamera sintetis](bukti/kamera/akhir/CAM-01-kamera.png) | ![Tinjauan sebelum menyimpan](bukti/kamera/akhir/CAM-01-tinjau.png) | ![Foto di formulir](bukti/kamera/akhir/CAM-01-foto.png) |

### CAM-02

![Kamera pada desktop](bukti/kamera/akhir/CAM-02-kamera.png)

[Foto lama setelah menutup kamera](bukti/kamera/akhir/CAM-02-batal.png)

### CAM-03

![Izin kamera ditolak](bukti/kamera/akhir/CAM-03-pesan.png)

[Foto yang dipilih melalui Unggah Foto](bukti/kamera/akhir/CAM-03-alternatif.png)

### CAM-04

![Perangkat kamera tidak ditemukan](bukti/kamera/akhir/CAM-04-pesan.png)

### CAM-05

![PDF ditolak untuk selfie](bukti/kamera/akhir/CAM-05-pdf.png)

[PDF identitas dan gambar selfie valid](bukti/kamera/akhir/CAM-05-valid.png)

### CAM-06

![Menunggu izin kamera](bukti/kamera/akhir/CAM-06-izin.png)

## Temuan dan batas pengujian

Headless Shell tidak menyediakan kamera virtual yang dibutuhkan di lingkungan ini. [Panduan otomatisasi](../../../tests/e2e/README.md) kini menggunakan browser lengkap. Dialog menjelaskan jika browser tidak mendukung kamera. Izin ditolak diuji melalui izin konteks Chrome, perangkat hilang disimulasikan dengan `NotFoundError`, dan keterlambatan respons diuji dengan menunda permintaan.

Hasil ini berlaku untuk kamera virtual pada localhost. Pemilihan lensa depan bergantung pada perangkat. Pengujian kamera fisik dan pemilih galeri bawaan pada [Tahap 9](tahap-9.md) tetap terpisah.
