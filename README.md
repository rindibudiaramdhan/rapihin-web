# rapih.in

Prototipe login terpisah untuk Customer, Mitra, HR, dan Admin. Beranda Customer menyediakan pemesanan, status pesanan aktif, riwayat, dan panduan bantuan.

## Menjalankan

Gunakan Node.js 22.12+ yang masih didukung. Dari folder proyek di Linux atau macOS:

```bash
npm ci
npm run dev
```

Di PowerShell, gunakan `npm.cmd ci` dan `npm.cmd run dev`. Buka URL yang ditampilkan Vite, biasanya `http://localhost:5173`. Untuk build produksi frontend, jalankan `npm run build`.

## Mencoba login

| Peran | Halaman login | Beranda | Email demo |
|---|---|---|---|
| Customer | `/customer/login` | `/customer` | `customer@rapih.in.test` |
| Mitra | `/mitra/login` | `/mitra` | `mitra@rapih.in.test` |
| HR | `/hr/login` | `/hr` | `hr@rapih.in.test` |
| Admin | `/admin/login` | `/admin` | `admin@rapih.in.test` |

Buka URL login sesuai peran dari tabel. Kata sandi demo keempat akun adalah `Rapih.in123`. Tombol **Gunakan akun demo** mengisi form untuk halaman yang sedang dibuka. Untuk mencoba peran lain setelah masuk, klik **Keluar** lalu buka URL login peran tersebut.

Coba login dengan email peran lain atau kata sandi yang salah untuk melihat pesan validasi. Coba juga akses URL beranda saat belum login. Setelah login, URL beranda peran lain mengarahkan kembali ke beranda akun yang aktif.

Autentikasi disimulasikan di frontend dan sesi tersimpan di tab browser. Gunakan kredensial demo. Jika hasil build di-host, arahkan URL aplikasi ke `index.html` agar tautan login langsung dapat dimuat.

## Mencoba beranda Customer

1. Masuk dari `/customer/login`. Buka **Tinjau harga** pada pesanan contoh untuk melihat estimasi dan berat aktual, lalu setujui harga atau minta tinjau ulang.
2. Setelah harga disetujui, buka **Bayar sekarang** dan pilih QRIS atau Virtual Account. Tombol **Simulasikan pembayaran** membuka tindakan **Mulai setrika** untuk Mitra.
3. Gunakan **Pesan setrika** untuk mencoba checkout. Pesanan baru muncul dengan jadwal penjemputan. Dari riwayat, pilih **Lihat semua pesanan** dan buka salah satu detail.
4. Untuk mencoba beranda tanpa data contoh, buka `/customer?demo=kosong` setelah login. Pesanan dari mode kosong disimpan terpisah.

## Mencoba dashboard Mitra

1. Masuk dari `/mitra/login`. Coba sakelar **Tersedia menerima tugas**. Tawaran disembunyikan saat sakelar mati, sedangkan tugas yang sudah diterima tetap terlihat.
2. Terima tugas contoh `RPH-1047`, pilih **Mulai penjemputan**, lalu isi hasil timbang. Alamat lengkap muncul setelah tawaran diterima.
3. Untuk menyetujui harga dan membayar, buka `/customer/login` di tab baru pada browser dan profil yang sama, atau keluar dari akun Mitra terlebih dahulu. Lanjutkan pesanan yang sama di Customer.
4. Kembali ke Mitra. Pilih **Mulai setrika**, **Tandai selesai disetrika**, **Mulai antar balik**, lalu isi catatan penerima. Tugas berpindah ke riwayat, saldo simulasi bertambah, dan Customer melihat status **Selesai**.
5. Untuk melihat tampilan calon mitra, buka `/mitra?demo=verifikasi`, `/mitra?demo=revisi`, atau `/mitra?demo=training` setelah masuk sebagai Mitra.

Pesanan normal dan foto tersimpan di browser dan dipakai bersama oleh Customer dan Mitra. Mode Customer kosong menyimpan pesanan terpisah. Area pilot demo adalah Cilandak, penugasan tampil sebagai tawaran untuk satu akun Mitra, dan pendapatan simulasi sebesar 70% dari biaya setrika di luar antar-jemput. Pembayaran, verifikasi, dan nilai saldo masih simulasi. Belum ada pencairan dana atau koneksi ke Admin dan HR.
