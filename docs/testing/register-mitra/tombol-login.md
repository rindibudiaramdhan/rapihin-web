# Register Mitra — Tombol kembali ke login

**Arsip · 4 dari 4 ukuran lulus uji ulang.** Laporan ini merangkum pengujian terdahulu, terpisah dari [Tahap 9](tahap-9.md).

## Temuan UI-01

Pada layar berhasil, ikon dan teks tombol hampir menyentuh tepi. Aturan tautan umum menghapus padding. Perbaikan mengecualikan tautan bergaya tombol dari aturan tersebut dan menyesuaikan ukuran teks pada layar di bawah 360 px. Perubahan ukuran teks tercatat di `2701042`.

Pengujian terdahulu menggunakan Playwright dan Chromium tanpa jendela. Versi browser dan revisi persis saat eksekusi tidak dicatat. Gambar awal berasal dari percakapan dan tidak tersedia sebagai berkas proyek. Empat gambar setelah perbaikan di bawah ini disalin dari hasil pengujian lokal.

## Cara mengulang

Selesaikan pendaftaran demo, buka halaman berhasil, lalu ukur padding kiri dan kanan tautan `.result-actions a` melalui gaya terhitung browser. Periksa ikon dan teks pada setiap lebar. Klik tombol dan pastikan halaman login terbuka.

| ID | Lebar | Ekspektasi kiri / kanan | Hasil aktual | Status |
| --- | --- | --- | --- | --- |
| UI-01-320 | 320 px | 16 / 16 px | 16 / 16 px, teks satu baris | Lulus |
| UI-01-375 | 375 px | 16 / 16 px | 16 / 16 px, teks satu baris | Lulus |
| UI-01-768 | 768 px | 28 / 28 px | 28 / 28 px, teks satu baris | Lulus |
| UI-01-1280 | 1280 px | 28 / 28 px | 28 / 28 px, teks satu baris | Lulus |

## Bukti setelah perbaikan

**UI-01-320 · 320 px**

![Tombol kembali ke login pada lebar 320 px](bukti/tombol-login/UI-01-320.png)

**UI-01-375 · 375 px**

![Tombol kembali ke login pada lebar 375 px](bukti/tombol-login/UI-01-375.png)

**UI-01-768 · 768 px**

![Tombol kembali ke login pada lebar 768 px](bukti/tombol-login/UI-01-768.png)

**UI-01-1280 · 1280 px**

![Tombol kembali ke login pada lebar 1280 px](bukti/tombol-login/UI-01-1280.png)

Keempat ukuran menunjukkan ruang di kedua sisi tombol. Navigasi kembali ke login juga berhasil pada akhir pengujian.
