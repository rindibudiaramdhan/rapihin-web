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
3. Klik **Masuk sebagai** sesuai peran. Untuk mencoba role lain di tab yang sama, klik **Keluar** lalu buka URL login role yang dituju.
4. Untuk demo lintas role, buka tab baru lewat browser, lalu ketik URL login role lain. Pakai profil browser dan alamat aplikasi yang sama agar data demo bisa dibagikan.

## Simulasi tanpa layanan eksternal

Gunakan data fiktif. Prototipe tidak mengirim WhatsApp atau email dan tidak terhubung ke server autentikasi. Profil, saldo, dan pesanan pada dashboard adalah contoh bersama.

- **WhatsApp** tersedia untuk Customer dan Mitra. Coba nomor `81234567890` atau `081234567890`. Setiap nomor dengan format valid membuka profil demo bawaan setelah verifikasi. Kode enam digit muncul di layar, berlaku 120 detik dan dapat diminta ulang setelah 30 detik.
- **Daftar Mitra** membuka [formulir dua langkah dan simulasi hasil](register-mitra.md) di `/mitra/register`. Gunakan data fiktif dan dua berkas contoh. Langkah kedua menyediakan opsi gagal kirim untuk mencoba edit dan kirim ulang. Simulasi ini belum membuat akun.
- Untuk demo akun, pilih **Daftar Customer** atau **Coba demo verifikasi HR** di login Mitra. Isi email fiktif dan kata sandi contoh minimal delapan karakter. Masukkan kode yang tampil di layar. Customer masuk ke dashboard contoh. Mitra mendapat profil fiktif untuk verifikasi.
- **Verifikasi Mitra** dapat dicoba dengan membuka `/hr/login` di tab terpisah pada alamat aplikasi yang sama. Masuk sebagai HR, cari nama Mitra Demo yang tertera di tab Mitra dan setujui pelatihan. Kembali ke tab Mitra, centang materi pelatihan, selesaikan, lalu buka dashboard demo. Jika penyimpanan lokal diblokir, hanya contoh status menunggu yang tersedia.
- **Lupa kata sandi** tersedia di formulir email semua peran. Gunakan email dari tabel atau akun yang baru didaftarkan. Verifikasi kode, simpan kata sandi baru, lalu coba masuk kembali.

Akun baru dan perubahan kata sandi hanya berlaku di memori halaman. Untuk menguji login ulang, klik **Keluar** dan masuk di tab yang sama tanpa memuat ulang. Memuat ulang mengembalikan kredensial bawaan. Sesi aktif tetap tersedia melalui `sessionStorage`. Profil fiktif untuk HR dan pesanan demo tetap tersimpan di `localStorage` tanpa email, nomor telepon, kode OTP, atau kata sandi dari formulir login.

## Perilaku yang bisa dicek

- Email role lain atau kata sandi yang salah menampilkan pesan validasi.
- Membuka beranda saat belum login mengarahkan pengguna ke halaman login role tersebut.
- Membuka URL role lain saat masih login mengarahkan pengguna kembali ke beranda akun yang aktif.
- Memuat ulang halaman pada tab yang sama mempertahankan sesi. Klik **Keluar** untuk mengakhiri sesi.

Login ini simulasi frontend dengan `sessionStorage`. Gunakan akun demo. Untuk deploy build Vite, arahkan URL aplikasi ke `index.html` agar URL langsung bisa dimuat.
