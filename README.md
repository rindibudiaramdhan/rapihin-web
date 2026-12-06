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
2. Setelah harga disetujui, buka **Bayar sekarang** dan pilih QRIS atau Virtual Account. Tombol **Simulasikan pembayaran** mengubah status menjadi **Sedang disetrika**.
3. Gunakan **Pesan setrika** untuk mencoba checkout. Pesanan baru muncul dengan jadwal penjemputan. Dari riwayat, pilih **Lihat semua pesanan** dan buka salah satu detail.
4. Untuk mencoba beranda tanpa data contoh, buka `/customer?demo=kosong` setelah login. Pesanan dari mode kosong disimpan terpisah.

Pesanan dan foto tersimpan di browser. Tarif, penjadwalan, dan pembayaran hanya simulasi. Status pesanan baru belum terhubung ke Mitra atau Admin.
