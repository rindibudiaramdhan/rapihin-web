# Standar penyelesaian pekerjaan rapih.in

Berlaku untuk setiap fitur, perbaikan bug, perubahan UI, dan refaktor di seluruh proyek.

- Sebelum pengujian, ikuti [standar pengujian](docs/testing/README.md). Buat atau perbarui laporan perubahan dari [templat](docs/testing/template.md). Tulis skenario, langkah, dan ekspektasi terlebih dahulu.
- Jalankan pengujian yang relevan. Simpan hasil aktual, lingkungan, revisi, status, serta bukti di repositori. Untuk UI tampilkan screenshot langsung di Markdown. Untuk perubahan nonvisual sertakan perintah dan keluaran yang relevan. Gunakan data fiktif dan hilangkan rahasia dari bukti.
- Catat kegagalan dan uji ulang tanpa menghapus hasil awal. Tandai pengujian yang belum dijalankan atau terhambat beserta alasannya. Jangan menyatakan lulus tanpa bukti.
- Simpan laporan dan bukti baru di `docs/testing/` secara lokal, perbarui indeks lokal `docs/testing/INDEX.local.md` dan tautkan laporan dalam jawaban akhir. Jangan menambahkan dokumentasi pengujian baru ke Git atau menautkannya dari dokumen yang dilacak Git. Pekerjaan pengembangan belum selesai sampai hasil dan bukti terdokumentasi. Untuk perubahan dokumentasi saja, periksa tautan, gambar, dan konsistensi isi, lalu laporkan pemeriksaannya dalam jawaban akhir.
