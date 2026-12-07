# Dashboard Admin rapih.in

**Ide.** Admin mulai dari pesanan yang perlu tindak lanjut, lalu membuka detail untuk memeriksa status, pembayaran, dan riwayat sebelum bertindak. Antrean ini memisahkan pekerjaan operasional yang mendesak dari pesanan yang berjalan normal.

## Tampilan dan tindakan

| Bagian | Fungsi |
|---|---|
| Ringkasan operasional | Klik **Perlu tindak lanjut**, **Pesanan aktif**, **Sudah dibayar**, atau **Selesai** untuk memfilter daftar. Kelompok ini bisa saling tumpang tindih. |
| Daftar pesanan | Cari berdasarkan nomor pesanan, layanan, atau area. Lihat jadwal, status, estimasi atau harga final, serta status pembayaran. |
| Detail dan aktivitas | Baca alamat jemput, hasil timbang, metode pembayaran simulasi, catatan serah terima, dan aktivitas yang tercatat. Simpan catatan operasional pada pesanan. |
| Tindak lanjut | Buka ulang tawaran yang ditolak Mitra. Jika Customer meminta peninjauan harga, Admin dapat meminta konfirmasi ulang atas harga final yang tercatat. Kedua tindakan memerlukan catatan. |
| Pembayaran | **Total pembayaran tercatat** menjumlahkan total pesanan yang sudah dibayar di demo. |

## Cara demo

1. Masuk lewat `/admin/login`. Buka `RPH-1047` lewat daftar pesanan. [Cara login](login.md)
2. Di tab Mitra pada browser yang sama, tolak tawaran tersebut. Di Admin, pilih **Perlu tindak lanjut**, isi catatan, lalu klik **Buka ulang tawaran**. Tawaran muncul lagi di dashboard Mitra saat mitra tersedia.
3. Di tab Customer, pilih **Minta tinjau ulang** pada pesanan `RPH-1048`. Di Admin, buka pesanan itu, isi catatan pemeriksaan, lalu klik **Minta konfirmasi ulang**. Customer dapat membuka **Tinjau harga** kembali.
4. Buka detail pesanan untuk memeriksa riwayat tindakan dan catatan Admin.

Dashboard membaca pesanan normal yang sama dengan Customer dan Mitra di browser. Penawaran ulang diarahkan kembali ke akun Mitra demo yang sama. Pembayaran hanya tercatat sebagai simulasi. Pengelolaan tarif, refund, dan pencairan berada di luar implementasi dashboard ini.
