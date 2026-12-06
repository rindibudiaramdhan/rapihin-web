# rapih.in

Prototipe login terpisah untuk Customer, Mitra, HR, dan Admin. Setiap akun masuk ke beranda sesuai perannya.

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
