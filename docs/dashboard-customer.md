# Dashboard Customer rapih.in

Beranda `/customer` membantu pengguna membuat pesanan dan melihat tindakan berikutnya untuk pesanan yang berjalan. [Cara login](login.md)

| Bagian | Fungsi |
|---|---|
| Profil & Alamat Saya | Pilih avatar lalu buka `/customer/profil` untuk menyunting profil, menambah, mengubah atau menghapus alamat sekunder, dan memilih alamat utama. Data demo kembali ke kondisi awal saat refresh atau keluar. [Panduan dan laporan uji](testing/profil-customer/README.md) |
| Ubah Foto | Di profil, pilih **Ambil Foto** melalui HTTPS atau localhost, lalu **Potret** dan **Gunakan Foto**. Atau pilih **Unggah Gambar** untuk JPEG, PNG atau WebP hingga 5.000.000 byte. Periksa potongan tengah dan tekan **Simpan Perubahan**. Foto hanya tersimpan di memori tab sampai halaman dimuat ulang atau pengguna keluar. [Alur dan desain](analisis-profil-alamat-customer-demo.md#rencana-demo-ubah-foto-profil) |
| Pesan setrika | Pilih jenis layanan, estimasi berat, parfum, alamat, tanggal dan jam jemput, lalu tambahkan foto opsional. Harga yang tampil saat checkout adalah estimasi. |
| Pesanan aktif | Lihat progres, jadwal, serta harga final setelah mitra mencatat berat aktual. Tombol kartu mengikuti status, misalnya **Tinjau harga** dan **Bayar sekarang**. |
| Riwayat pesanan | Lihat pesanan selesai, total, dan tanggal serah terima. Pilih **Beri rating** untuk menilai pesanan selesai sekali dengan 1–5 bintang. Rating tersimpan di browser dan tampil di riwayat serta detail pesanan. |
| Bantuan | Buka panduan penjemputan, harga dan pembayaran, serta kondisi pakaian. |

## Demo penugasan mitra

1. Buka tab Customer, Mitra, dan Admin di profil browser dan alamat aplikasi yang sama. Pastikan Mitra tersedia. Buat pesanan baru di Customer dan buka **Lihat detail**. Statusnya **Mencari mitra**.
2. Di tab Mitra, klik **Tolak** pada nomor pesanan tersebut. Kartu dan detail di Customer berubah menjadi **Menunggu penawaran ulang**.
3. Di tab Admin, buka **Perlu tindak lanjut**, pilih pesanan yang sama, isi catatan, lalu klik **Buka ulang tawaran**. Status di Customer kembali menjadi **Mencari mitra**.
4. Di tab Mitra, klik **Terima**. Customer melihat status **Mitra menerima pesanan**.

## Skenario demo

1. Masuk sebagai Customer dan buka pesanan contoh `RPH-1048` lewat **Tinjau harga**.
2. Bandingkan estimasi 3 kg senilai Rp31.000 dengan berat aktual 4 kg senilai Rp38.000. Pilih **Setujui harga** untuk melanjutkan atau **Minta tinjau ulang** jika perhitungan perlu diperiksa.
3. Setelah harga disetujui, klik **Bayar sekarang**, pilih QRIS atau Virtual Account, lalu klik **Simulasikan pembayaran**. Status menjadi **Pembayaran diterima**. Mitra kemudian bisa mulai setrika.
4. Untuk mencoba checkout, buat pesanan baru di `/customer`. Pesanan akan muncul sebagai tawaran di dashboard Mitra.
5. Buka **Riwayat pesanan**, pilih **Beri rating** pada `RPH-1042` atau pada pesanan yang baru diserahterimakan Mitra. Pilih jumlah bintang dan klik **Simpan rating**. Muat ulang halaman untuk melihat rating yang tersimpan.
6. Untuk melihat tampilan tanpa pesanan contoh, buka `/customer?demo=kosong` setelah login. Pesanan pada mode itu disimpan terpisah dari dashboard Mitra dan Admin.

Demo memakai area Cilandak, ongkos antar-jemput Rp10.000, dan minimum tagihan 1 kg. Foto dan pesanan tersimpan di browser. Pembayaran dan jadwal disimulasikan. Bantuan saat ini berupa panduan di aplikasi.
