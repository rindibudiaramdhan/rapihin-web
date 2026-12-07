# Login rapih.in

Setiap role punya URL login sendiri. Setelah berhasil masuk, pengguna diarahkan ke beranda role yang sama.

| Role | Halaman login | Beranda | Email demo |
|---|---|---|---|
| Customer | `/customer/login` | `/customer` | `customer@rapih.in.test` |
| Mitra | `/mitra/login` | `/mitra` | `mitra@rapih.in.test` |
| HR | `/hr/login` | `/hr` | `hr@rapih.in.test` |
| Admin | `/admin/login` | `/admin` | `admin@rapih.in.test` |

## Cara mencoba

1. Tambahkan path login ke alamat aplikasi, misalnya `http://localhost:5173/hr/login`.
2. Klik **Gunakan akun demo** atau isi email dari tabel dan kata sandi `Rapih.in123`.
3. Klik **Masuk**. Untuk mencoba role lain di tab yang sama, klik **Keluar** lalu buka URL login role yang dituju.
4. Untuk demo lintas role, buka tab baru lewat browser, lalu ketik URL login role lain. Pakai profil browser dan alamat aplikasi yang sama agar data demo bisa dibagikan.

## Perilaku yang bisa dicek

- Email role lain atau kata sandi yang salah menampilkan pesan validasi.
- Membuka beranda saat belum login mengarahkan pengguna ke halaman login role tersebut.
- Membuka URL role lain saat masih login mengarahkan pengguna kembali ke beranda akun yang aktif.
- Memuat ulang halaman pada tab yang sama mempertahankan sesi. Klik **Keluar** untuk mengakhiri sesi.

Login ini simulasi frontend dengan `sessionStorage`. Gunakan akun demo. Untuk deploy build Vite, arahkan URL aplikasi ke `index.html` agar URL langsung bisa dimuat.
