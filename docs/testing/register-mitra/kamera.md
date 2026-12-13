# Kamera selfie · Pendaftaran Mitra

**Belum diuji.** Target awal 9b338c9 dengan perubahan lokal Tahap 9 dan kamera selfie. Gunakan server lokal, Chromium dengan kamera virtual dan berkas fiktif. Jangan merekam wajah atau mengakses kamera fisik saat otomatisasi.

## Kasus dan hasil terbaru

| ID | Langkah | Harapan | Pengamatan | Status |
| --- | --- | --- | --- | --- |
| CAM-01 | Pada 375 px tekan Ambil Foto, potret, ulangi dan gunakan foto. | Video tanpa audio atau pemilih berkas, JPEG tampil, kamera berhenti. | — | Belum diuji |
| CAM-02 | Di desktop buka kamera dengan foto lama, tutup dengan Escape. | Kamera berhenti, foto lama tetap tersedia dan fokus kembali. | — | Belum diuji |
| CAM-03 | Tolak akses pada 320 px, pilih unggahan alternatif. | Pesan jelas, pemilih berkas hanya terbuka atas permintaan. | — | Belum diuji |
| CAM-04 | Simulasikan kamera tidak ditemukan. | Pesan bantuan muncul tanpa pemilih berkas otomatis. | — | Belum diuji |
| CAM-05 | Coba PDF untuk selfie, kemudian PNG dan PDF identitas. | PDF ditolak hanya untuk selfie, gambar dan identitas tampil. | — | Belum diuji |
| CAM-06 | Tutup saat izin masih tertunda, lalu kembalikan stream. | Stream yang datang terlambat dihentikan. | — | Belum diuji |
| CAM-07 | Jalankan regresi registrasi dan build produksi. | Uji browser dan build sukses. | — | Belum diuji |
