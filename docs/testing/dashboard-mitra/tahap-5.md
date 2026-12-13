# Pengujian tahap 5 · Alur pesanan Mitra dan pelanggan

**Status keseluruhan — Lulus**

| Total | Lulus | Gagal | Terhambat | Belum diuji |
| --- | --- | --- | --- | --- |
| 6 | 6 | 0 | 0 | 0 |

## Rencana

Periksa risiko pesanan hilang saat berganti status, salah harga, proses sebelum pembayaran, penimpaan data dan pencatatan pendapatan ganda. Acuan [dashboard](../../analisis-dashboard-mitra.md), [alur demo](../../dashboard-mitra.md) dan draf S&K bagian 3–4. Target 05e71bd dengan perubahan lokal tahap 3–5. Gunakan Windows, Chrome desktop dalam viewport simulasi, data contoh RPH-1047 dan RPH-1041, tanpa transaksi nyata.

Jalankan Vite pada localhost port 5173. Atur CHROMIUM_PATH ke Chrome dan QA_DIR ke folder bukti baru. Jalankan `node tests/e2e/mitra.mjs "^(AL-|DM-0[12]$)"`. [Skrip utama](../../../tests/e2e/mitra.mjs) menjalankan [skenario dashboard](../../../tests/e2e/dashboard.mjs) dan [alur dua tab](../../../tests/e2e/order-flow.mjs) di konteks terpisah. AL-01 dan AL-02 memakai antarmuka kedua peran tanpa menyunting penyimpanan.

## Kasus dan hasil terbaru

| ID | Langkah | Harapan | Aktual | Status | Bukti |
| --- | --- | --- | --- | --- | --- |
| AL-01 | 1280×800. Terima RPH-1047, jemput, timbang 4 kg, buka tab pelanggan dari detail, setujui, bayar, setrika, antar dan catat penerima. | Rp31.000 menjadi Rp38.000. Grafik +4 kg dan pendapatan +Rp19.600 saat serah terima. Riwayat sama di kedua tab. | 9 status sama, +4 kg saat setrika selesai dan +Rp19.600 setelah serah terima. | Lulus | [AL-01](#al-01) |
| AL-02 | 320×568. Ulangi alur lewat dua tab, minta timbang ulang 4 menjadi 2 kg, simulasikan gagal bayar lalu coba lagi. | Penurunan Rp7.000 terhadap estimasi. Terkunci hingga lunas, grafik +2 kg, pendapatan +Rp9.800. Catatan kosong ditolak. | 11 status sama, +2 kg saat setrika selesai dan +Rp9.800 setelah serah terima. | Lulus | [AL-02](#al-02) |
| AL-03 | 390×844. Masukkan berat kosong, 0, 0,4, 1,23 dan 31 kg. Periksa 0,5, 3 dan 30 kg. Ubah status lewat tab Mitra kedua. | Batas dan presisi terjaga. Harga minimum Rp17.000. Formulir lama tidak bisa menimpa hasil terbaru. | Lima nilai ditolak, tiga diterima. Rp17.000 minimum. Formulir lama terkunci. | Lulus | [AL-03](#al-03) |
| DM-01 | 375×667. Jeda, tolak lalu terima pesanan, periksa detail. | Alamat baru terlihat setelah diterima dan empat tahap tampil. | Jeda mempertahankan tugas, 3 → 2 → 1 tawaran. Alamat terbuka setelah diterima. | Lulus | [DM-01](#dm-01) |
| DM-02 | 1280×800. Timbang, ubah status di penyimpanan dari tab kedua, antar dan selesaikan. | Terkunci hingga lunas, grafik dan saldo bertambah. | Pembayaran mengaktifkan tindakan. Grafik +4 kg, pendapatan Rp 19.600 → Rp 39.200 | Lulus | [DM-02](#dm-02) |
| BUILD | Jalankan npm.cmd run build. | Build produksi selesai. | Build selesai dalam 9,17 detik. | Lulus | [BUILD](#build) |

## Riwayat pelaksanaan

| Percobaan | Waktu dan penguji | Revisi dan lingkungan | Hasil | Bukti |
| --- | --- | --- | --- | --- |
| Semua ID · 1 | 13 Desember 2026, 16.30 WIB · Codex | 05e71bd dengan perubahan lokal tahap 3–5 · Windows, Node v24.2.0, Chrome 159.0.8154.58, Playwright Core | 5 kasus browser dan 1 build lulus | [Log browser](bukti/tahap-5/results.json) dan [build](#build) |

## Bukti visual

Gambar menunjukkan dialog atau komponen pada ukuran layar yang disebutkan. Di ponsel, dialog panjang dapat digulir. Bukti riwayat memperlihatkan bagian akhir. Skrip membandingkan seluruh daftar status, pelaku dan waktu di kedua tab.

### DM-01

![DM-01 375 × 667 · DM-01-jeda](bukti/tahap-5/DM-01-jeda.png)

![DM-01 375 × 667 · DM-01-area](bukti/tahap-5/DM-01-area.png)

![DM-01 375 × 667 · DM-01-alamat](bukti/tahap-5/DM-01-alamat.png)

### DM-02

![DM-02 1280 × 800 · DM-02-payment](bukti/tahap-5/DM-02-payment.png)

![DM-02 1280 × 800 · DM-02-paid](bukti/tahap-5/DM-02-paid.png)

![DM-02 1280 × 800 · DM-02-selesai](bukti/tahap-5/DM-02-selesai.png)

### AL-01

![AL-01 1280 × 800 · AL-01-timbang](bukti/tahap-5/AL-01-timbang.png)

![AL-01 1280 × 800 · AL-01-persetujuan](bukti/tahap-5/AL-01-persetujuan.png)

![AL-01 1280 × 800 · AL-01-antar](bukti/tahap-5/AL-01-antar.png)

![AL-01 1280 × 800 · AL-01-riwayat](bukti/tahap-5/AL-01-riwayat.png)

![AL-01 1280 × 800 · AL-01-pelanggan](bukti/tahap-5/AL-01-pelanggan.png)

### AL-02

![AL-02 320 × 568 · AL-02-timbang](bukti/tahap-5/AL-02-timbang.png)

![AL-02 320 × 568 · AL-02-timbang-ulang](bukti/tahap-5/AL-02-timbang-ulang.png)

![AL-02 320 × 568 · AL-02-persetujuan](bukti/tahap-5/AL-02-persetujuan.png)

![AL-02 320 × 568 · AL-02-gagal](bukti/tahap-5/AL-02-gagal.png)

![AL-02 320 × 568 · AL-02-antar](bukti/tahap-5/AL-02-antar.png)

![AL-02 320 × 568 · AL-02-riwayat](bukti/tahap-5/AL-02-riwayat.png)

![AL-02 320 × 568 · AL-02-pelanggan](bukti/tahap-5/AL-02-pelanggan.png)

### AL-03

![AL-03 390 × 844 · AL-03-invalid](bukti/tahap-5/AL-03-invalid.png)

![AL-03 390 × 844 · AL-03-berubah](bukti/tahap-5/AL-03-berubah.png)

### BUILD

Perintah `npm.cmd run build` selesai dengan keluaran `✓ built in 9.17s`. Vite juga melaporkan durasi pemrosesan plugin CSS.

## Temuan dan uji ulang

Tidak ada kasus gagal. Kegagalan pembayaran AL-02 merupakan kondisi simulasi yang disengaja. Mitra tetap menunggu pembayaran hingga pelanggan menekan Coba lagi. AL-03 memakai dua tab Mitra dan memeriksa bahwa formulir lama terkunci setelah tab lain menyimpan hasil.

## Kesimpulan

Enam kasus lulus. Pengujian mencakup viewport Chrome desktop dan ponsel simulasi dengan penyimpanan bersama pada satu browser. Perangkat fisik, transaksi nyata, sinkronisasi antarperangkat, dan penyelesaian konflik serentak di server berada di luar cakupan.
