# Dashboard HR rapih.in

**Ide.** HR memulai dari antrean calon mitra yang menunggu verifikasi. Ringkasan status membantu menemukan kandidat yang perlu ditinjau, dan keputusan dibuat dari detail profil agar konteksnya tetap terlihat.

## Tampilan dan tindakan

| Bagian | Fungsi |
|---|---|
| Ringkasan status | Klik jumlah **Menunggu verifikasi**, **Perlu revisi**, **Training**, atau **Aktif** untuk memfilter daftar. |
| Daftar mitra | Cari berdasarkan nama atau area. Pilihan status juga mencakup **Ditolak**. |
| Detail profil | Baca area layanan, kendaraan, pengalaman, catatan HR, dan riwayat perubahan. |
| Keputusan verifikasi | HR dapat menyetujui kandidat untuk training, meminta revisi, atau menolak. Revisi dan penolakan memerlukan catatan. |
| Pemantauan training | Setelah checklist training diselesaikan di sisi Mitra, HR melihat status **Aktif** di daftar dan riwayat. |

## Cara demo

Untuk menguji pendaftar baru, ikuti [pendaftaran dan verifikasi lintas tab](register-mitra.md). Detail HR memuat nama contoh, area, kepemilikan kendaraan, kapasitas, dan pengalaman. Untuk memakai profil bawaan, ikuti langkah berikut.

1. Masuk lewat `/hr/login`, lalu buka detail **Ayu Lestari**. [Cara login](login.md)
2. Isi alasan pada **Catatan HR**, lalu klik **Minta revisi**.
3. Dari tab Mitra pada browser yang sama, buka `/mitra?calon=ayu`. Isi pengalaman menyetrika, lalu klik **Kirim revisi**.
4. Kembali ke HR dan buka detail Ayu. Klik **Setujui untuk training**.
5. Di tab Mitra, centang seluruh materi dan klik **Selesaikan training**. Pastikan HR melihat **Aktif**.
6. Untuk mencoba penolakan, mulai dari kandidat yang masih **Menunggu verifikasi** dan isi alasan sebelum memilih **Tolak calon mitra**.

Profil, keputusan, dan riwayat demo tersimpan di browser. Training berupa checklist simulasi dan tampilan calon mitra memakai profil contoh.
