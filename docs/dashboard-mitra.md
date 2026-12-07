# Dashboard Mitra rapih.in

Beranda `/mitra` menempatkan tawaran dan tindakan pengerjaan di bagian utama. Ringkasan pendapatan dan riwayat tugas ada di bagian samping pada desktop dan di bawah tugas pada HP. [Cara login](login.md)

| Bagian | Fungsi |
|---|---|
| Ketersediaan | Saat sakelar dimatikan, tawaran baru disembunyikan. Tugas berjalan tetap bisa dikerjakan. |
| Tawaran tugas | Mitra bisa menerima atau menolak berdasarkan area, jadwal, jenis layanan, estimasi berat, dan estimasi pendapatan. Alamat lengkap muncul setelah diterima. |
| Tugas berjalan | Tindakan berubah sesuai status. Hasil timbang dikirim ke Customer untuk ditinjau. Tombol mulai setrika baru muncul setelah pembayaran simulasi berhasil. |
| Pendapatan dan riwayat | Pendapatan masuk setelah serah terima. Riwayat menampilkan tanggal, catatan penerima jika tersedia, dan pendapatan tiap tugas. |

## Skenario demo

1. Coba sakelar ketersediaan, lalu terima `RPH-1047`. Klik **Mulai penjemputan** dan **Catat berat aktual**.
2. Di tab Customer, buka pesanan yang sama, setujui harga, lalu simulasikan pembayaran. Jika Customer meminta tinjau ulang, Mitra dapat memperbarui berat aktual.
3. Kembali ke Mitra. Klik **Mulai setrika**, **Tandai selesai disetrika**, lalu **Mulai antar balik**.
4. Isi catatan penerima melalui **Catat serah terima**. Pesanan masuk ke riwayat dan saldo simulasi bertambah.
5. Untuk mencoba penolakan, buat pesanan baru sebagai Customer lalu klik **Tolak** pada tawaran Mitra. Admin bisa membuka tawaran itu kembali.

## Skenario calon mitra

- `/mitra?calon=ayu` membuka profil demo Ayu yang terhubung ke dashboard HR. Saat HR minta revisi, isi pengalaman dan kirim ulang. Setelah HR menyetujui, selesaikan checklist training dan lihat status berubah menjadi **Aktif** di HR.
- `/mitra?calon=dian` membuka calon mitra demo yang sudah berada di tahap training.
- `/mitra?demo=verifikasi`, `/mitra?demo=revisi`, dan `/mitra?demo=training` membuka skenario tampilan terpisah untuk presentasi.

Pendapatan simulasi dihitung sebagai 70% dari biaya setrika di luar ongkos antar-jemput. Saldo merupakan ringkasan demo dan belum bisa dicairkan. Tawaran operasional menggunakan satu akun Mitra demo.
