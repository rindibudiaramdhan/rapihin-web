# Login rapih.in

Ikuti [panduan autentikasi PostgreSQL](../README.md#login-dengan-postgresql-lokal) untuk menyiapkan API dan pengiriman OTP. Jalankan npm run dev:auth lalu buka portal sesuai peran.

| Peran | Login | Beranda |
|---|---|---|
| Customer | /customer/login | /customer |
| Mitra | /mitra/login | /mitra |
| HR | /hr/login | /hr |
| Admin | /admin/login | /admin |

Customer dan Mitra bisa mendaftar dari halaman login. HR dan Admin memerlukan izin pada akun terdaftar. Sesi diperiksa melalui API. Jika layanan tidak dapat dihubungi, periksa koneksi dan pilih **Coba lagi**.
