# Login rapih.in

Gunakan [mode autentikasi lokal](../README.md#login-dengan-postgresql-lokal) untuk menguji OTP dan sesi PostgreSQL. Akun demo di bawah hanya berlaku pada mode demo.

## Mode demo

[Keputusan desain dan rencana login Customer](analisis-login-customer.md) mencakup [desain syarat dan kebijakan pelanggan](referensi-syarat-customer.svg). [Tahap 1](testing/login-customer/tahap-1.md) sudah merekam tampilan awal. Panduan di bawah menjelaskan aplikasi saat ini.

Setiap role punya URL login sendiri. Setelah berhasil masuk, pengguna diarahkan ke beranda role yang sama.

| Role | Halaman login | Beranda | Email demo |
|---|---|---|---|
| Customer | `/customer/login` | `/customer` | `customer@rapih.in.test` |
| Mitra | `/mitra/login` | `/mitra` | `mitra@rapih.in.test` |
| HR | `/hr/login` | `/hr` | `hr@rapih.in.test` |
| Admin | `/admin/login` | `/admin` | `admin@rapih.in.test` |

## Cara mencoba

Di login Customer, **Syarat & Kebijakan** membuka `/customer/syarat-kebijakan` tanpa perlu masuk. Pilih semua dokumen, ketentuan layanan atau privasi dan gunakan daftar isi untuk berpindah bagian. Jika dokumen dibuka dari pendaftaran, tautan **Registrasi** mengembalikan draf selama tab belum dimuat ulang. **Hubungi Customer Support** menampilkan jam layanan. Nomor resmi belum tersedia. Angka 1.200+ pelanggan dan ketentuan layanan merupakan contoh untuk demo.

Customer dapat membuka `/customer/login?method=email` atau memilih **Nomor WhatsApp / HP** dan mencoba `812-3456-7890`. Tekan **Masuk dengan OTP WhatsApp** lalu salin kode dari layar ke kolom verifikasi.

1. Tambahkan path login ke alamat aplikasi, misalnya `http://localhost:5173/hr/login`.
2. Pada Customer, buka **Bantuan masuk** lalu pilih **Gunakan akun demo**. Pada [Login Mitra](analisis-login-mitra-demo.md), buka **Hubungi Customer Support** di bagian bawah lalu pilih **Gunakan akun demo**. Pada HR dan Admin, pilih **Gunakan akun demo** langsung di formulir. Untuk mengisi manual, pilih Email jika tersedia, masukkan alamat dari tabel dan kata sandi `Rapih.in123`.
3. Klik **Masuk** untuk Customer atau **Masuk sebagai** sesuai peran lain. Untuk mencoba peran lain di tab yang sama, klik **Keluar** lalu buka URL login peran tersebut.
4. Untuk demo lintas role, buka tab baru lewat browser, lalu ketik URL login role lain. Pakai profil browser dan alamat aplikasi yang sama agar data demo bisa dibagikan.

## Simulasi tanpa layanan eksternal

Gunakan data fiktif. Prototipe tidak mengirim WhatsApp atau email dan tidak terhubung ke server autentikasi. Profil, saldo, dan pesanan pada dashboard adalah contoh bersama.

- **WhatsApp** tersedia untuk Customer dan Mitra. Nomor Mitra yang terdaftar di memori tab membuka profil terkait. Nomor valid lainnya membuka profil bawaan. Kode enam digit muncul di layar, berlaku 120 detik dan dapat diminta ulang setelah 30 detik.
- **Daftar Mitra Sekarang** membuka [formulir dua langkah dan simulasi hasil](register-mitra.md) di `/mitra/register`. Gunakan data fiktif dan dua berkas contoh. Pendaftaran berhasil membuat akun demo dan memasukkan profil kerja ke antrean HR. Email dan nomor WhatsApp diperiksa terhadap akun dalam memori tab.
- **Daftar Sekarang** membuka [pendaftaran Customer](analisis-register-customer.md) di `/customer/register`. Isi nama, WhatsApp, alamat dan kata sandi fiktif minimal enam karakter. Centang persetujuan dan daftar. Kembali ke login lalu gunakan nomor yang sama dan OTP demo. Sandi hanya untuk simulasi validasi formulir. Dashboard tetap memakai profil contoh.
- Untuk **Coba demo verifikasi HR** di menu **Hubungi Customer Support** pada login Mitra, isi email fiktif dan kata sandi contoh minimal delapan karakter. Masukkan kode yang tampil di layar untuk membuka profil fiktif.
- **Verifikasi Mitra** dapat dicoba dengan membuka `/hr/login` di tab terpisah pada alamat aplikasi yang sama. Masuk sebagai HR, cari nama yang tertera di tab Mitra dan setujui pelatihan. Kembali ke tab Mitra, centang materi pelatihan, selesaikan, lalu buka dashboard demo. Formulir dua langkah membutuhkan penyimpanan lokal untuk menambahkan profil HR.
- **Lupa kata sandi** tersedia di formulir email semua peran. Gunakan email dari tabel atau akun yang baru didaftarkan. Verifikasi kode, simpan kata sandi baru, lalu coba masuk kembali.

Akun baru dan perubahan kata sandi hanya berlaku di memori halaman. Untuk menguji login ulang, klik **Keluar** dan masuk di tab yang sama tanpa memuat ulang. Memuat ulang mengembalikan kredensial bawaan. Sesi aktif tetap tersedia melalui `sessionStorage`. Profil fiktif untuk HR dan pesanan demo tetap tersimpan di `localStorage` tanpa email, nomor telepon, kode OTP, atau kata sandi dari formulir login.

## Perilaku yang bisa dicek

- Email role lain atau kata sandi yang salah menampilkan pesan validasi.
- Membuka beranda saat belum login mengarahkan pengguna ke halaman login role tersebut.
- Membuka URL role lain saat masih login mengarahkan pengguna kembali ke beranda akun yang aktif.
- Memuat ulang halaman pada tab yang sama mempertahankan sesi. Klik **Keluar** untuk mengakhiri sesi.

Login ini simulasi frontend dengan `sessionStorage`. Gunakan akun demo. Untuk deploy build Vite, arahkan URL aplikasi ke `index.html` agar URL langsung bisa dimuat.
