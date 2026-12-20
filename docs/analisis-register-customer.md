# Register Customer · Analisis dan rencana demo

20 Desember 2026 · Revisi awal `18f2ae3` · Lima tahap diizinkan berurutan. Hentikan pengerjaan pada kasus gagal pertama. Laporkan bukti, rekomendasi dan tunggu keputusan. Status di sini adalah rencana awal. Lihat [hasil per tahap](testing/README.md) untuk perkembangan.

## Cara mencoba demo

Buka `/customer/login` → **Daftar Sekarang** atau langsung `/customer/register`. Gunakan data fiktif. Coba **Deteksi Lokasi**, lalu buka **Pengaturan demo** untuk simulasi lokasi gagal, pendaftaran gagal sekali atau CS gagal. Setelah gagal kirim, pilih **Coba Daftar Ulang**, periksa isian dan kirim kembali. Setelah berhasil, kembali ke login dan verifikasi nomor yang sama dengan kode di layar. Dashboard memakai profil contoh. Gunakan **Reset demo** pada hasil atau dalam pengaturan formulir untuk menghapus seluruh akun registrasi Customer sementara di tab dan mengulang dari awal.

Laporan mencakup [formulir](testing/register-customer/tahap-1.md), [validasi](testing/register-customer/tahap-2.md), [hasil berhasil](testing/register-customer/tahap-3.md), [pemulihan](testing/register-customer/tahap-4.md) dan [regresi](testing/register-customer/tahap-5.md).

## Acuan visual

Lampiran SVG “Web Apps Customer - Register”, versi tidak dicantumkan. Kanvas 4068 × 1210 memuat tiga frame pada y=219 dengan x=0, 1394 dan 2788. Banner dan sela di luar frame tidak masuk UI. Teks berupa outline, tanpa font teridentifikasi atau gambar eksternal. Gunakan Plus Jakarta Sans lokal dan Lucide Vue. Terjemahkan mask, clipping dan filter menjadi batas kontrol, ikon dan bayangan CSS.

- **Buat Akun Anda**, 1280 × 960. Konten 976 px pada x=152 dan y≈115. Panel manfaat 388 px, sela 32 px, kartu 556 × 730 px dengan inset 33 px. Empat input 490 × 56, radius 8. Tombol 490 × 54, radius 12. Badge gratis, judul Pakaian Rapi Tanpa Repot, dua manfaat, persetujuan dan jaminan di bawah tombol.
- **Pendaftaran Akun Berhasil!**, 1280 × 977. Kartu 672 × 815 pada x=304, y=48. Ikon 80, label menunggu, tiga langkah 40 px, garis aktif setengah, ringkasan 590 × 213 dan dua tombol 289 × 52.
- **Pendaftaran Akun Gagal Diproses**, 1280 × 991. Kartu 672 × 829, dua solusi 287 × 214 berjarak 16, ringkasan 590 × 125, coba ulang dan CS. Kedua hasil memiliki footer dokumen.
- Latar #FAF8FF, kartu putih, judul #131B2E, isi #3F4850, garis #BFC7D2, aksi #16B8A6, panel #F2F3FF, sukses #E2FEF2 dan #00714D, gagal #FFDAD6 dan #BA1A1A.
- Usulan responsif karena SVG hanya desktop. Utamakan formulir di ponsel, satu kolom hingga 880 px dan susun tombol vertikal bila sempit. Uji 320×568, 375×667, 390×844, 412×915, 768×1024, 879/880/881×900, 1024×768, tiga acuan desktop sesuai layar dan 1440×900.

## Pemetaan kode awal

Vue 3, Vue Router, JavaScript dan Vite. Path relatif terhadap src kecuali tests. Login lama mendaftarkan email lalu langsung masuk via OTP. Guard tamu sudah mendukung meta.register. RouterView memakai kunci path sehingga draf perlu bertahan saat berpindah dokumen.

| ID | Bukti atau aksi | Kode dan selisih | Keputusan | Tahap |
|---|---|---|---|---|
| R01 | Halaman terpisah | main.js routes, design/LoginForm.vue join masih inline | Tambah /customer/register dan arahkan URL lama | 1 |
| R02 | Dua kolom | LoginPage.vue, design/customer-login.css khusus login | Layout tersendiri | 1 |
| R03 | Badge dan manfaat | LoginPage.vue intro berbeda | Panel baru | 1 |
| R04 | Empat field | partner/register/RegisterField.vue khusus Mitra | Adaptasi pola label dan error | 1–2 |
| R05 | +62 | auth.js normalizePhone | Pakai ulang | 2 |
| R06 | Deteksi Lokasi | customer/CustomerHome.vue form.address manual | Simulasikan lokal | 2 |
| R07 | Mata sandi | design/LoginForm.vue visible | Pakai pola tombol | 2 |
| R08 | Dua dokumen | customer/CustomerPolicy.vue selectFilter dan breadcrumb lama | Filter dan pulangkan draf | 2 |
| R09 | Daftar | auth.js registerDemo memakai email | Pisahkan nomor Customer dari Mitra | 3 |
| R10 | Progres | partner/register/RegisterResult.vue stages berbeda | Buat hasil Customer | 3 |
| R11 | Nama dan nomor | RegisterResult.vue summary | Ringkasan dinamis kedua hasil | 3–4 |
| R12 | Login | design/LoginForm.vue submit OTP generik | Cocokkan nomor lokal | 3 |
| R13 | Dua solusi | partner/register/RegisterPage.vue failOnce | Adaptasi gagal sekali | 4 |
| R14 | Coba ulang | RegisterResult.vue edit | Kembali ke draf | 4 |
| R15 | CS | customer/CustomerSupport.vue informasi | Dialog lokal dan coba lagi | 3–4 |
| R16 | Responsif dan fokus | design/customer-login.css 880 px | Isolasi CSS dan uji keyboard | 1–5 |
| R17 | Alur lama | tests/e2e/customer-access.mjs T3-4 dan customer-policy.mjs Registrasi | Perbarui ekspektasi, jaga peran lain | 5 |

## Alur, asumsi dan risiko

Login → Daftar Sekarang → data valid dan persetujuan → kirim lokal → menunggu verifikasi → kembali ke login → OTP demo → dashboard. Gagal sekali → ringkasan terakhir → perbaiki draf → kirim kembali. Gunakan Budi Santoso, 81234567890, Jl. Contoh No. 12, Cilandak dan sandi acak. Simulasikan lokasi berhasil atau gagal dengan input manual tetap tersedia. CS menampilkan dialog lokal atau pesan gagal yang dapat dicoba ulang. Tidak ada GPS, pesan, backend, transaksi atau kredensial asli.

Gunakan memori tab. Refresh menghapus draf, hasil dan akun sementara. Reset menghapus state registrasi Customer dan mengulang demo tanpa mengubah data Mitra. Sesi login lama mengikuti sessionStorage. Jangan menyimpan sandi di bukti.

Keputusan untuk demo mengikuti SVG minimal 6 karakter meski registrasi lama 8. Formulir tanpa email sehingga verifikasi cukup menyebut WhatsApp. Tandai simulasi dan hindari klaim enkripsi yang belum dibuktikan. Integrasi alamat checkout, pengiriman dan aktivasi nyata ditunda. Jaga login email, pemulihan, guard empat peran, navigasi dokumen dan alur Mitra.

## Pelaksanaan

| Tahap | ID | Tujuan dan modul | Prasyarat | Kriteria selesai |
|---|---|---|---|---|
| 1 | R01–04, R16 | main.js, LoginForm, CustomerRegister dan register.css | Izin | Formulir responsif dan guard benar |
| 2 | R04–08, R16 | CustomerRegister, CustomerPolicy dan state lokal | 1 lulus | Validasi dan kembali dengan draf |
| 3 | R09–12, R15–16 | CustomerRegisterResult, auth, LoginForm dan bantuan | 2 lulus | Sukses lalu login OTP |
| 4 | R11, R13–16 | Hasil dan simulasi gagal | 3 lulus | Pemulihan tanpa duplikasi |
| 5 | R01–17 | Playwright, CSS, build dan laporan | 4 lulus | Regresi, bukti dan indeks lengkap |

## Rencana awal 32 kasus

Gunakan Windows, Vite lokal dan Playwright Core dengan Edge. Usulan skrip `node tests/e2e/customer-register.mjs N` untuk tahap N. Simpan screenshot UI, ukuran, log jaringan dan hasil perintah tersanitasi sesuai [standar](testing/README.md) dan [templat](testing/template.md).

| ID | Langkah | Ekspektasi | Aktual | Status awal | Bukti |
|---|---|---|---|---|---|
| T1-01 | Klik Daftar Sekarang dari login | /customer/register dan judul Buat Akun Anda | — | Belum diuji | — |
| T1-02 | Ukur formulir 1280×960 | Kolom 388 dan 556, sela 32, empat input 56, tombol 54 px | — | Belum diuji | — |
| T1-03 | Ubah viewport sesuai daftar | Tanpa luapan horizontal atau potongan kontrol | — | Belum diuji | — |
| T1-04 | Tab dari nama, lalu Shift+Tab | Fokus terlihat pada nomor lalu nama | — | Belum diuji | — |
| T1-05 | Buka register dalam sesi Customer | Dialihkan ke /customer | — | Belum diuji | — |
| T2-01 | Kirim kosong | Empat field dan persetujuan invalid, fokus nama | — | Belum diuji | — |
| T2-02 | Coba 08, 8, +62 dan nomor pendek | Tiga format valid, nomor pendek ditolak | — | Belum diuji | — |
| T2-03 | Coba 5 dan 6 karakter dan tombol mata | 5 ditolak, 6 diterima, tipe berganti | — | Belum diuji | — |
| T2-04 | Deteksi lokasi sukses | Alamat contoh dapat diedit | — | Belum diuji | — |
| T2-05 | Simulasikan gagal deteksi | Pesan muncul dan alamat manual tetap | — | Belum diuji | — |
| T2-06 | Buka kedua dokumen dan kembali | Filter tepat, draf tetap | — | Belum diuji | — |
| T2-07 | Kirim tanpa persetujuan lalu tekan Space | Kirim diblokir lalu persetujuan aktif | — | Belum diuji | — |
| T3-01 | Daftar dengan data valid | Berhasil dan menunggu verifikasi, tanpa sesi | — | Belum diuji | — |
| T3-02 | Ukur hasil 1280×977 | Kartu 672, ikon 80, tiga tahap dan dua aksi | — | Belum diuji | — |
| T3-03 | Daftar dengan nama lain | Nama dan nomor sesuai, tanpa sandi | — | Belum diuji | — |
| T3-04 | Kirim dua kali cepat | Satu pengiriman | — | Belum diuji | — |
| T3-05 | Kembali ke login dan verifikasi OTP demo | Dashboard Customer terbuka | — | Belum diuji | — |
| T3-06 | Buka CS dan Escape | Dialog tertutup dan fokus kembali | — | Belum diuji | — |
| T4-01 | Aktifkan gagal sekali lalu daftar | Halaman gagal tanpa akun | — | Belum diuji | — |
| T4-02 | Ukur hasil 1280×991 | Kartu 672 dan dua solusi 287 px | — | Belum diuji | — |
| T4-03 | Coba daftar ulang | Nama, nomor dan alamat tetap | — | Belum diuji | — |
| T4-04 | Kirim lagi | Satu keberhasilan tanpa duplikasi | — | Belum diuji | — |
| T4-05 | Simulasikan CS gagal lalu coba lagi | Bantuan pulih tanpa layanan luar | — | Belum diuji | — |
| T4-06 | Refresh saat gagal | Formulir kosong | — | Belum diuji | — |
| T5-01 | Periksa ketiga layar di semua viewport | Tanpa overflow atau potongan | — | Belum diuji | — |
| T5-02 | Gunakan keyboard pada dokumen, form dan dialog | Fokus dapat diikuti dan kembali | — | Belum diuji | — |
| T5-03 | Reset lalu ulangi sukses dan gagal | Hasil deterministik, isian awal kosong | — | Belum diuji | — |
| T5-04 | Pantau jaringan sepanjang simulasi | Nol permintaan eksternal | — | Belum diuji | — |
| T5-05 | Regresi customer-access tahap 3–5 dan customer-policy | Login, OTP, pemulihan dan dokumen berfungsi | — | Belum diuji | — |
| T5-06 | Jalankan login-customer untuk semua peran | Login dan navigasi empat peran sesuai | — | Belum diuji | — |
| T5-07 | npm.cmd run build | Exit 0 | — | Belum diuji | — |
| T5-08 | Periksa semua laporan dan bukti | ID, jumlah dan tautan konsisten | — | Belum diuji | — |
