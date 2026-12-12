# Sistem desain Mitra rapih.in

Buka [panduan interaktif](http://localhost:5173/mitra/desain) saat Vite berjalan. Halaman ini publik dan hanya memakai contoh. Pilih WhatsApp atau email, lalu coba keadaan normal, galat, dan nonaktif. Gunakan Tab untuk memeriksa fokus. Tombol uji selalu menampilkan contoh galat tanpa memeriksa atau mengirim input.

## Identitas

Gunakan `BrandMark.vue` untuk ikon setrika dan nama rapih.in. Jaga rasio ikon 1:1 dan ruang kosong minimal 8 px. Gunakan foto layanan asli dengan potongan yang mempertahankan objek utama. Foto pada panduan berasal dari SVG referensi.

Nilai di [mitra.css](../src/design/mitra.css) menjadi acuan. Router mengatur `data-role="mitra"` di elemen HTML. Gunakan variabel sesuai fungsi agar komponen mengikuti tema.

| Fungsi | Variabel CSS | Pemakaian |
|---|---|---|
| Identitas | `--brand`, `--aqua`, `--lagoon` | Gradasi dekoratif dari teal ke biru kehijauan |
| Panel dengan teks putih | `--hero` | Gradasi dengan lapisan navy agar teks terbaca |
| Aksen | `--sun` | Latar ikon dengan simbol gelap |
| Aksi utama | `--role-strong`, `--role-mid` | Tombol dengan teks putih, lebih gelap saat disorot |
| Teks | `--ink`, `--muted` | Judul dan isi, lalu keterangan |
| Permukaan | `--role-background`, `--surface`, `--field` | Halaman, kartu, dan kolom masukan |
| Status | `--role-soft`, `--pending-bg`, `--danger-bg` | Selesai, menunggu, dan gagal. Sertakan label yang jelas |

## Tipografi dan ukuran

Gunakan Plus Jakarta Sans dari paket lokal. Ukuran berikut dalam piksel pada ukuran dasar browser 16 px.

| Elemen | Ukuran | Bobot |
|---|---|---|
| Judul utama | 28–36 | 700 |
| Judul bagian | 24 | 700 |
| Isi dan input | 16 | 400 |
| Tombol | 16 | 600 |
| Label | 14 | 600 |
| Keterangan | 13 | 400 |

Gunakan tinggi baris 1,25 untuk judul dan 1,5 untuk isi. Skala jarak berbasis 4 px. Gunakan 4–8 px di dalam kelompok, 12–16 px antarbidang, 24–40 px antarbagian. Radius kontrol 8 px, kartu 12 px, panel 16 px.

## Komponen

- Gunakan `.button.primary` satu kali per tugas. Gunakan `.button.secondary` untuk tindakan lain. Tinggi tombol dan input 48 px, area tekan ikon minimal 44 px.
- Gunakan `.field` dengan label yang terhubung ke input. Tampilkan petunjuk format nomor Indonesia. Saat gagal, hubungkan pesan ke input melalui `aria-describedby`, beri `aria-invalid`, dan jelaskan perbaikannya. Pertahankan nilai yang sudah benar.
- Gunakan `<LoginMethod v-model="method" />` dari [LoginMethod.vue](../src/design/LoginMethod.vue) dengan nilai `whatsapp` atau `email`. Hubungkan hanya metode yang tersedia di portal. Saat mengirim, cegah pengiriman ganda dan tampilkan teks “Memproses…” hingga ada hasil.
- Gunakan `.mitra-card` untuk kelompok konten dan `.mitra-badge` untuk status. Tambahkan `.waiting` atau `.failed` sesuai keadaan. Sertakan teks pada setiap status.
- Gunakan ikon Lucide 16–20 px bersama label. Sembunyikan ikon dekoratif dari pembaca layar. Beri nama aksesibel pada tombol yang hanya berisi ikon.

## Tata letak login

Di atas 880 px, tempatkan panel informasi di kiri dan kartu formulir di kanan. Batasi lebar keseluruhan hingga 1184 px. Pada 880 px ke bawah, tampilkan merek dan judul singkat, formulir, lalu manfaat layanan. Hindari tinggi tetap agar pesan galat, papan ketik layar, dan pembesaran teks tidak menutup tombol.

Gunakan kalimat singkat seperti “Pantau pesanan dan pendapatan Anda”. Hindari klaim jumlah mitra, waktu dukungan, dan pencairan otomatis sebelum dikonfirmasi. Periksa lebar 320, 375, 768, 1024, dan 1280 px, fokus keyboard, serta kontras teks normal minimal 4,5 banding 1.

Portal Mitra dan Customer menawarkan OTP WhatsApp dan email. HR dan Admin menggunakan email. Semua metode berupa simulasi lokal. Lihat [panduan login](login.md) untuk menguji setiap alur.
