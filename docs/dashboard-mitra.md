# Dashboard Mitra rapih.in

[Pengujian tahap 7](testing/dashboard-mitra/tahap-7.md) mengikuti akun baru dari pendaftaran dan persetujuan HR hingga pencairan pesanan yang dibuat lewat tab pelanggan. Angka saldo awal berasal dari pesanan demo bersama.

Di `/mitra/login`, buka **Hubungi Customer Support** di bagian bawah, pilih **Gunakan akun demo** lalu **Masuk sebagai Mitra**. Di layar kecil, pendapatan dan tugas berjalan didahulukan. Gunakan ikon profil untuk keluar. [Cara login](login.md) · [Laporan pengujian tahap 4](testing/dashboard-mitra/tahap-4.md)

Profil browser baru menampilkan tiga tawaran, lima tugas berjalan dan tiga pesanan selesai. Data demo awal juga dipakai Customer dan Admin. Data yang sudah tersimpan tetap dipertahankan sehingga jumlah, nama, tanggal dan grafik bisa berbeda. Untuk melihat contoh awal tanpa mengubah data lama, gunakan jendela privat baru.

## Asumsi tahap 4

Lihat [konfirmasi bisnis](konfirmasi-bisnis-mitra.md). Jam pada tawaran adalah slot jemput WIB (M-24). Alamat lengkap dan foto tersedia setelah penerimaan (M-23). Lihat Semua muncul jika daftar melebihi tiga item. Grafik menjumlahkan berat aktual berdasarkan hari selesai setrika, termasuk hari ini dan hari bernilai nol (M-26). Data lama tanpa tanggal selesai setrika tidak dihitung. Pendapatan hari ini mengikuti serah terima (M-09, M-25).

Tombol Rincian Pencairan membuka halaman saldo dan jadwal Jumat dari draf S&K (M-10). Tombol WhatsApp membuka penjelasan demo (M-34).

| Bagian | Fungsi |
|---|---|
| Ketersediaan | Saat sakelar dimatikan, tawaran baru disembunyikan. Tugas berjalan tetap bisa dikerjakan. |
| Tawaran tugas | Mitra bisa menerima atau menolak berdasarkan area, jadwal, jenis layanan, estimasi berat, dan estimasi pendapatan. Alamat lengkap muncul setelah diterima. |
| Tugas berjalan | Tindakan berubah sesuai status. Hasil timbang dikirim ke Customer untuk ditinjau. Tombol mulai setrika baru aktif setelah pembayaran simulasi berhasil. |
| Pendapatan dan riwayat | Pendapatan masuk setelah serah terima. Riwayat menampilkan tanggal, catatan penerima jika tersedia, dan pendapatan tiap tugas. |

## Tahap 5 · Simulasi di dua tab

Gunakan dua tab pada profil browser yang sama. Izinkan penyimpanan situs agar status tersinkronisasi. Pesanan terakhir yang diproses Mitra diprioritaskan di daftar berjalan sampai selesai atau halaman dimuat ulang. [Hasil pengujian dan screenshot](testing/dashboard-mitra/tahap-5.md)

1. Coba sakelar ketersediaan, lalu terima `RPH-1047`. Klik **Mulai penjemputan** dan **Catat berat aktual**.
2. Masukkan 4 kg, periksa kenaikan Rp7.000 dari estimasi 3 kg dan pilih **Simpan berat**. Di **Detail**, pilih **Buka demo pelanggan di tab baru** lalu masuk dengan akun demo Customer.
3. Di tab Customer, pilih **Tinjau harga** pada nomor yang sama. Untuk mencoba revisi, pilih **Minta tinjau ulang**. Kembali ke tab Mitra untuk memperbarui berat menjadi 2 kg. Pelanggan kini melihat Rp24.000, turun Rp7.000 dari estimasi awal.
4. Di tab Customer, pilih **Setujui harga**, lalu **Bayar sekarang**. Pilih **Simulasikan pembayaran** atau coba **Simulasikan pembayaran gagal** lalu **Coba lagi**. Kegagalan hanya ditampilkan di dialog pembayaran dan status tetap menunggu pembayaran.
5. Di tab Mitra, pilih **Mulai setrika**, **Tandai selesai disetrika** dan **Mulai antar balik**. Pilih **Catat serah terima**, isi penerima fiktif dan selesaikan tugas. Buka **Riwayat status** di detail kedua peran untuk membandingkan aktivitas.
6. Untuk mencoba penolakan, buat pesanan baru sebagai Customer lalu klik **Lihat Detail** dan **Tolak** pada tawaran Mitra. Admin bisa membuka tawaran itu kembali.

Aturan demo sementara M-05, M-07 dan M-08 menggunakan 0,5–30 kg dengan satu angka desimal, tagihan minimal 1 kg, persetujuan eksplisit setiap hasil timbang dan pembayaran sebelum mulai. M-09 memakai catatan penerima saat serah terima. Riwayat menampilkan kejadian yang tercatat sejak pesanan dibuat atau contoh pertama kali diperbarui.

## Skenario calon mitra

- `/mitra?calon=ayu` membuka profil demo Ayu yang terhubung ke dashboard HR. Saat HR minta revisi, isi pengalaman dan kirim ulang. Setelah HR menyetujui, selesaikan checklist training dan lihat status berubah menjadi **Aktif** di HR.
- `/mitra?calon=dian` membuka calon mitra demo yang sudah berada di tahap training.
- `/mitra?demo=verifikasi`, `/mitra?demo=revisi`, dan `/mitra?demo=training` membuka skenario tampilan terpisah untuk presentasi.

## Tahap 6A · Rincian pendapatan

Buka **Riwayat Pesanan → Detail Pesanan** pada RPH-1042. Rincian yang sama tersedia sebagai pratinjau ketika Mitra mencatat serah terima. Pada tawaran, angka bersih masih berupa estimasi. [Laporan dan screenshot](testing/dashboard-mitra/tahap-6a.md)

| Komponen | Contoh RPH-1042 |
| --- | ---: |
| Jasa setrika 4 kg × Rp7.000 | Rp28.000 |
| Antar-jemput | Rp10.000 |
| Total bayar pelanggan | Rp38.000 |
| Komisi 12% dari jasa setrika | Rp3.360 |
| Pendapatan bersih Mitra | Rp24.640 |

Sesuai draf S&K bagian 4, simulasi memotong komisi 12%. Sambil menunggu keputusan M-06, dasar komisi hanya jasa setrika dan potongan dibulatkan ke rupiah terdekat per pesanan. Ongkir tetap masuk tagihan pelanggan. Demo belum memodelkan voucher atau potongan lain. Pendapatan dihitung ulang dari total yang tercatat, termasuk pada riwayat demo lama. Laporan tahap 4 dan 5 mencatat angka versi sebelumnya.

Setelah serah terima (M-09), pendapatan bersih masuk ke angka hari ini berdasarkan WIB dan ke saldo simulasi bersama. Pada profil baru, tiga pesanan selesai menghasilkan saldo Rp60.720.

## Tahap 6B · Saldo dan riwayat pencairan

Pada kartu pendapatan pilih **Rincian Pencairan** untuk membuka `/mitra?panel=pencairan`. Saldo berasal dari pesanan selesai tanpa penanda pencairan. Pilih pesanan untuk membuka rincian tahap 6A. Contoh saldo awal terdiri atas Rp69.000 jasa dikurangi Rp8.280 komisi, tanpa biaya admin transfer. [Laporan pengujian dan gambar](testing/dashboard-mitra/tahap-6b.md)

Jadwal mengikuti Jumat pukul 10.00–16.00 WIB. Mulai Jumat pukul 16.00 WIB atau setelah percobaan Jumat itu, tampilan beralih ke pekan berikutnya. Batas rekap dan hari libur masih menunggu keputusan M-27.

Rekening Bank Demo hanya menampilkan empat digit contoh (M-17). Filter **Semua**, **Diproses**, **Berhasil** dan **Gagal** membatasi daftar riwayat. Buka setiap baris untuk memeriksa ID, biaya, hasil dan alasan. Transaksi TRF adalah contoh periode sebelumnya, terpisah dari saldo saat ini.

## Tahap 6C · Simulasi pencairan otomatis

Untuk mencoba kedua hasil dalam satu sesi, buka **Rincian Pencairan** dan mulai dengan **Simulasikan gagal**. [Hasil pengujian](testing/dashboard-mitra/tahap-6c.md)

1. Selama sekitar lima detik, status SIM menjadi **Diproses**. Dana dipisahkan dari saldo tersedia. Pendapatan hari ini tetap.
2. Saat **Gagal**, saldo dikembalikan. Pilih **Coba ulang** untuk membuat transaksi baru khusus pesanan yang gagal. Pesanan yang baru selesai tetap tersedia. Percobaan ulang demo disimulasikan berhasil.
3. Setelah **Berhasil**, periksa nomor pesanan dan nilai terkirim dalam riwayat. Pesanan itu tidak masuk pencairan berikutnya. **Simulasikan berhasil** memproses seluruh saldo tersedia tanpa menunggu Jumat.
4. Jika saldo kosong, selesaikan serah terima pesanan lain atau gunakan profil privat baru untuk mengulangi dari data awal.

Asumsi M-10 dan M-27 dalam prototipe adalah satu siklus otomatis pada Jumat pukul 10.00 hingga sebelum 16.00 WIB. Pemeriksaan berjalan saat dashboard Mitra aktif dibuka, kembali mendapat fokus dan setiap 30 detik. Jika ada saldo dan belum ada percobaan Jumat itu, hasil otomatis disimulasikan berhasil. Simulasi manual Jumat juga dihitung sebagai percobaan hari tersebut. Tidak ada pemrosesan jadwal yang terlewat ketika dashboard tertutup.

Riwayat SIM disimpan bersama pada browser yang sama. Web Locks mengatur giliran perubahan antartab. Gunakan localhost atau HTTPS dengan penyimpanan browser aktif. Proses yang terputus diselesaikan saat dashboard dibuka kembali. Tidak ada transaksi bank, pemrosesan server, atau jaminan sinkronisasi antarperangkat.
