# Pesanan Saya · Detail penjemputan Mitra dalam perjalanan

![Detail penjemputan dengan peta, kontak pelanggan dan tombol timbang](referensi-penjemputan-mitra.svg)

[Buka SVG ukuran penuh](referensi-penjemputan-mitra.svg)

**Menunggu persetujuan** · 26 Desember 2026 · 3 tahap · 8 kasus belum diuji

## Interpretasi

Lampiran SVG pengguna tanpa nomor versi. Judul Detail Penjemputan Pesanan, Chat Pelanggan dan aksi Tiba di Lokasi & Timbang Pakaian menunjukkan peran Mitra. Di aplikasi, status pickup juga tampil di sisi Customer. Pertahankan pelacakan Customer di src/customer/CustomerTracking.vue dan gunakan Manajemen Pesanan sesuai navigasi SVG untuk Mitra.

Kontur teks menunjukkan tiga ID berbeda di breadcrumb, judul dan gambar peta. Gunakan satu ID dari tugas terpilih. Gambar peta bahkan memuat tombol Terima Pesanan dan alamat lain. Buat peta ilustratif lokal berlabel Simulasi dengan dua penanda dan garis perjalanan. Jangan menyalin antarmuka di dalam JPEG, kontak atau avatar contoh ke aplikasi.

Ukuran dan viewBox 1284 × 1280, kanvas 1280 × 1279 bergeser (2,1). Pada lebar CSS 1280, header 64, margin 32, kartu judul 1216 × 130, jeda 24, kolom 699 dan 493, peta 633 × 420, tombol utama tinggi 52. Footer mengikuti isi. Panel putih radius 12 di atas #FAF8FF, garis #BFC7D2, badge #E5FFFC, blok #F2F3FF dan aksi #16B8A6. Ada 5 grup, 44 path, 4 mask, 5 filter dan dua pola JPEG internal (avatar 76 × 76 dan peta 512 × 279 dengan pemotongan horizontal). Font tidak tersimpan sebagai teks. Gunakan Plus Jakarta Sans dan ikon Lucide untuk jam, peta, chat dan catatan. Satu kolom di bawah 900 px adalah usulan karena hanya desktop tersedia.

## Pemetaan

Revisi 7723e86, Vue 3, Vue Router 4, JavaScript, Vite 8 dan Playwright Core. Pertahankan perubahan yang sudah di-stage pada src/main.js, src/partner/PartnerDashboard.vue, tests/e2e/board.mjs dan tests/e2e/order-flow.mjs. Jalur relatif komponen Mitra berikut berawal di src/partner/.

| ID | Bukti dan kebutuhan | Kode aktif dan selisih | Keputusan | Tahap |
| --- | --- | --- | --- | --- |
| M1 | Breadcrumb, judul, tanggal dan badge Menuju Lokasi | PartnerDashboard.vue mengirim detail ke PartnerHome.vue openOrder yang membuka dialog | Gunakan query penjemputan di /mitra untuk Detail saat pickup, pertahankan dialog lain dan pintasan timbang | T1 |
| M2 | Peta kiri dan kartu pelanggan, alamat, catatan, layanan dan jadwal kanan | PartnerHome.vue task-details hanya berupa daftar, src/orders.js menyediakan serviceName, amountOf dan unitOf | Tambah PartnerPickup.vue bergaya lokal, gunakan tanggal aktivitas pembuatan atau tanda kosong, pertahankan header dan navigasi dashboard | T1 |
| M3 | Chat Pelanggan | Dialog detail PartnerHome.vue belum punya chat, src/customer/CustomerChat.vue untuk peran lain | Tambah dialog simulasi lokal per pesanan dengan pesan gagal dan coba ulang | T2 |
| M4 | Tiba di Lokasi & Timbang Pakaian | workflow.js pickup dan PartnerHome.vue runTask, saveWeight sudah menangani formulir | Pakai ulang validasi, harga dan transisi src/useOrders.js, kembali ke tugas setelah berhasil | T3 |

## Alur simulasi

Di profil browser bersih, masuk sebagai Mitra demo, terima pesanan fiktif lalu Mulai penjemputan atau gunakan tugas pickup RPH-1041. Klik Detail, periksa posisi ilustratif dan informasi tugas. Kembali lewat breadcrumb atau riwayat browser. ID hilang atau status berubah menutup akses kontak dan menampilkan jalan kembali. Refresh membaca pesanan dari localStorage dan query. Dialog dan percakapan sementara hilang saat refresh atau pindah tugas.

Chat menerima teks nonkosong. Usulan sakelar gagal sekali di dialog demo mempertahankan draf lalu coba ulang memberi balasan lokal. Tombol tiba hanya membuka formulir. Batal mempertahankan pickup. Simpan valid mengubah pickup menjadi review untuk ditinjau Customer. Reset dengan konteks browser baru. GPS, rute aktual, pengiriman pesan, otorisasi server dan transaksi nyata di luar demo.

## Tahapan

| Tahap | ID kebutuhan | Tujuan dan batas | Prasyarat | Berkas atau modul terdampak | Hasil dan kriteria selesai |
| --- | --- | --- | --- | --- | --- |
| T1 | M1, M2 | Navigasi dan tampilan, aksi baru belum aktif | Tugas pickup | PartnerHome, PartnerDashboard, PartnerPickup | U1–U3 lulus, data satu tugas dan tata letak responsif |
| T2 | M3 | Dialog chat | T1 lulus | PartnerPickup | U4–U5 lulus, pesan terisolasi |
| T3 | M4 | Timbang dan regresi | T2 lulus | PartnerHome, PartnerPickup, tests/e2e | U6–U8 lulus, status konsisten |

## Rencana uji

Gunakan npm run dev dan npm run build dari package.json. Siapkan Node sesuai engines dan Chromium sebelum pelaksanaan karena node belum ditemukan di PATH sesi analisis. Usulan skrip baru tests/e2e/partner-pickup.mjs mengikuti pola board.mjs dengan konteks terisolasi dan pencatatan permintaan eksternal. Data uji tambahan berupa Pelanggan Demo, 5 kg, alamat dan catatan panjang.

| Tahap | ID uji | Kondisi awal dan data fiktif | Langkah atau perintah | Ekspektasi terukur | Bukti yang akan dikumpulkan | Status |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | U1 | RPH-1041 pickup | Buka Detail via Enter, refresh, kembali | ID sama di judul dan breadcrumb, badge menuju lokasi, daftar kembali | Screenshot dan URL | Belum diuji |
| T1 | U2 | Contoh 5 kg | Bandingkan detail dengan SVG di 1280×1279, 900×900, 390×844 dan 320×667, Tab ke aksi | Margin desktop 32 ±2 px, peta dan kartu terbaca, tanpa gulir horizontal, fokus terlihat pada kontrol aktif | Screenshot dan ukuran | Belum diuji |
| T1 | U3 | ID palsu lalu status requested | Buka query langsung dan kembali | Tidak ada kontak atau tombol timbang, daftar dapat dibuka | Screenshot | Belum diuji |
| T2 | U4 | Tugas pickup | Buka chat, kirim spasi lalu Halo, Esc dan refresh | Spasi ditolak, satu balasan untuk Halo, fokus kembali, riwayat kosong setelah refresh | Screenshot dan log jaringan | Belum diuji |
| T2 | U5 | Gagal sekali aktif | Kirim Halo, coba ulang, ganti tugas | Draf bertahan, satu pesan berhasil, tugas lain kosong, nol permintaan eksternal pada U4 dan U5 | Screenshot dan log | Belum diuji |
| T3 | U6 | Pickup 5 kg | Buka timbang, isi 0, batal, buka lagi dan simpan 6 kg | 0 ditolak, batal tetap pickup, Customer melihat review 6 kg setelah simpan | Screenshot dua peran | Belum diuji |
| T3 | U7 | Dua tab pickup sama | Simpan di tab kedua lalu coba simpan dari tab lama | Satu transisi, nilai pertama tetap, detail kedaluwarsa tidak dapat mengirim | Screenshot dan aktivitas | Belum diuji |
| T3 | U8 | Sesi baru | Buka detail tawaran, cek pintasan timbang dan pelacakan Customer, jalankan npm run build | Alamat tawaran tersembunyi, formulir dan lima tahap Customer tersedia, build berhasil | Screenshot dan keluaran | Belum diuji |

Setelah izin, gunakan [standar dan indeks](testing/README.md) serta [templat](testing/template.md) sebelum menguji. Catat revisi, waktu, lingkungan, hasil, riwayat perbaikan dan screenshot langsung di docs/testing/penjemputan-mitra/. Setelah T3 ulangi alur terima sampai review, termasuk chat gagal, pemulihan, batal dan perubahan lintas tab dari sesi bersih dengan bukti baru.

## Risiko dan keputusan terbuka

Query harus menjaga parameter demo dan panel lain. Perubahan dialog bersama bisa mengganggu timbang ulang dan tugas satuan. Konfirmasi sasaran Mitra, peta ilustratif, chat sementara dan penggunaan formulir timbang lama. Pilih revisi, tunda, izin T1 saja atau izin seluruh tahap.

**Menunggu keputusan pengguna**
