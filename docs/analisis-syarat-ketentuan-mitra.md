# Analisis Syarat & Ketentuan Mitra Rapih.in

**Pembaruan implementasi** — Analisis di bawah mencatat kondisi sebelum integrasi. Dialog singkat sudah digantikan oleh [halaman S&K](../src/partner/register/RegisterTerms.vue). Lihat [hasil pengujian](testing/register-mitra/syarat.md).

Referensi SVG “Web Apps - Syarat & Ketentuan” memuat satu halaman desktop. Halaman ini membantu calon Mitra menilai persyaratan sebelum bergabung dan kembali ke formulir setelah membaca. Isi SVG diperlakukan sebagai draf produk. Analisis ini membahas tampilan, alur dan konsistensi dengan prototipe. Belum ada penetapan kebijakan bisnis atau penilaian hukum.

## Struktur dan hierarki visual

Kanvas berukuran 1280 × 3513 px. Pita judul dan ruang putih di atasnya merupakan bagian papan desain. Halaman aplikasi dimulai pada y = 251 px dengan ukuran acuan 1280 × 3262 px. Gunakan tinggi sesuai isi agar teks yang membungkus tidak terpotong.

| Bagian | Isi dan pengamatan |
| --- | --- |
| Pembuka | Label dokumen, judul, deskripsi dan tanggal pembaruan. Cantumkan status draf hingga isi disetujui. Tanggal mengikuti versi dokumen. |
| Ringkasan | Tiga kartu tentang pendaftaran gratis, pencairan mingguan dan standar kualitas. Calon Mitra juga perlu melihat syarat kelayakan dan potongan pendapatan sebelum membaca detail. |
| Isi utama | Lima bagian bernomor. Bagian standar kualitas memakai empat kartu dalam dua kolom. Bagian pembayaran memisahkan tarif, komisi dan jadwal. |
| Navigasi kanan | Daftar isi lima tautan dan bantuan melalui WhatsApp. Pertahankan akses bantuan selama membaca jika tinggi layar mencukupi. |
| Penutup | Ajakan kembali ke pendaftaran, tautan kebijakan, bantuan dan hak cipta. Bedakan kembali ke formulir dari menyetujui syarat. |

Pada lebar 1280 px, margin kiri dan kanan 24 px, kolom isi sekitar 811 px, sela 32 px dan panel kanan sekitar 389 px. Latar halaman #FAF8FF, kartu putih bersudut 12 px dan padding isi utama 32 px. Panel ringkasan memakai aksen mint. Ikuti [sistem desain Mitra](desain-mitra.md) untuk tipografi dan keterbacaan tombol.

## Lima bagian isi

1. **Persyaratan Mitra** memuat usia, identitas, kendaraan, WhatsApp dan rekening.
2. **Standar kualitas** mencakup area kerja, pilihan pewangi, bahan sensitif, hanger dan lipatan. Materi ini dapat menjadi acuan untuk memperkaya training setelah verifikasi HR.
3. **Penimbangan dan operasional** mencakup penimbangan ulang, pembaruan status dan pengemasan. Jelaskan juga tindakan saat pelanggan meminta peninjauan berat dan kapan Mitra boleh mulai menyetrika.
4. **Pembayaran dan pencairan** berisi jenis tarif, komisi dan jadwal pencairan. Definisikan dasar potongan, perlakuan ongkos antar-jemput dan kapan pesanan dianggap selesai.
5. **Kerusakan, kehilangan dan pengakhiran kemitraan** memuat pelaporan, mediasi dan penonaktifan. Jelaskan kanal pelaporan, pihak yang meninjau dan cara melacak penyelesaian.

## Perbedaan yang memengaruhi produk

| Topik | Isi SVG | Kondisi prototipe dan keputusan yang dibutuhkan |
| --- | --- | --- |
| Usia dan identitas | Minimal 21 tahun dan KTP berlaku | [Langkah 1](../src/partner/register/RegisterAccount.vue) belum memeriksa usia. [Unggahan](../src/partner/register/RegisterUpload.vue) menerima KTP, SIM atau paspor. Tentukan jenis dokumen yang berlaku dan apakah usia diperiksa di formulir atau oleh HR. |
| Kendaraan | Harus memiliki kendaraan | [Langkah 2](../src/partner/register/RegisterAdditional.vue) menerima Ya dan Tidak. [PRD](../platform_setrika_prd_arsitektur.md) masih membuka keputusan ini. Tentukan apakah jawaban Tidak menghentikan pendaftaran atau ditinjau HR. |
| Rekening | Atas nama Mitra | Formulir belum meminta rekening. Usulan awal adalah melengkapinya sebelum pencairan pertama bila kebijakan mengizinkan. |
| Tarif | Per kilogram atau satuan | [Data layanan](../src/orders.js) memakai dua tarif per kg. Jika tarif satuan berlaku, perlukan data jumlah item, jenis barang dan satuan harga yang konsisten di pesanan dan rincian pembayaran. |
| Komisi | Potongan platform 12% | [Perhitungan demo](../src/partner/workflow.js) mengalokasikan 70% dari total setelah ongkos antar-jemput dikurangi. Untuk biaya jasa Rp100.000 di luar ongkir, Mitra menerima Rp70.000 dalam demo atau Rp88.000 jika hanya dipotong 12% dari dasar yang sama. Sisa 30% di demo belum dirinci. |
| Pencairan | Otomatis Jumat pukul 10.00–16.00 WIB tanpa biaya transfer | [Desain dashboard](analisis-dashboard-mitra.md) memuat tombol Cairkan Dana. PRD mengusulkan proses manual untuk MVP. Pilih jadwal otomatis, permintaan manual, atau kombinasi dengan aturan yang jelas. Jika hanya otomatis, gunakan Lihat Jadwal atau Rincian Pencairan. |
| Kerusakan dan kehilangan | Maksimal 10 kali biaya jasa item terkait atau mengikuti mediasi | PRD belum menetapkan pihak penanggung. Tentukan dasar per item untuk pesanan kiloan, cakupan saat penjemputan dan pengantaran, serta mekanisme penyelesaian sebelum memublikasikan angka. |
| Verifikasi | Tidak dijelaskan dalam lima bagian | [Alur pendaftaran](register-mitra.md) mencakup verifikasi HR, revisi, kemungkinan ditolak dan training sebelum aktivasi. Ringkas tahapan itu pada bagian pertama. |

## Navigasi dan persetujuan

Saat ini [halaman registrasi](../src/partner/register/RegisterPage.vue) membuka dialog singkat untuk syarat, sedangkan footer menampilkan kebijakan data demo. Pertahankan akses ke keduanya dengan nama berbeda.

- Dari langkah kedua, buka tampilan baca penuh. Salah satu pilihan adalah memakai path yang sama dan parameter `?dokumen=syarat`, sehingga [RouterView](../src/App.vue) yang memakai kunci path tidak membongkar komponen registrasi. Draf tetap di memori. Jangan menyimpan kata sandi, berkas atau foto di URL maupun penyimpanan permanen.
- Sediakan tombol kembali di awal dan akhir halaman. Kembalikan pengguna ke langkah, posisi gulir, dan fokus pemicu. Tombol Kembali browser perlu memberi hasil yang sama. Jika dokumen dibuka langsung tanpa draf, sediakan tautan menuju awal pendaftaran. Muat ulang tetap mengikuti keterbatasan draf sementara pada demo.
- Gunakan **Kembali ke Pendaftaran** bila tombol hanya menutup dokumen. Biarkan checkbox menjadi tindakan persetujuan eksplisit. Pertahankan nilai sebelumnya. Jangan menganggap membuka dokumen atau mencapai bagian akhir sebagai persetujuan.
- Simpan nomor versi, tanggal berlaku dan tanggal pembaruan di satu sumber. Usulan untuk sistem mendatang adalah mencatat versi yang disetujui dan waktu persetujuan bersama pendaftaran.
- Samakan nama bagian di daftar isi dan judul. Gunakan satu nomor per entri dan sorot bagian yang sedang dibaca. SVG menyorot bagian 5 saat bagian awal masih terlihat. Gunakan tautan jangkar yang bisa dioperasikan dengan keyboard.

## Penyuntingan sebelum mockup

- Ubah “Rapiin” menjadi “Rapih.in” dan “pendaftaran outlet Anda” menjadi “pendaftaran Mitra”.
- Seragamkan bagian 3 menjadi “Penimbangan & Operasional Pesanan” dan bagian 5 menjadi “Kerusakan, Kehilangan & Pengakhiran Kemitraan”.
- Ubah klaim “Tiga komitmen utama” menjadi “Hal penting sebelum bergabung” agar kewajiban Mitra dan manfaat platform terbaca jelas.
- Tanggal 14 Desember 2026 pada SVG masih di masa depan saat analisis 13 Desember 2026. Konfirmasi apakah tanggal tersebut merupakan tanggal berlaku atau tanggal pembaruan. Jika belum final, tampilkan “Draf Kemitraan” pada prototipe.

## Adaptasi mobile dan uji penerimaan

Usulan ponsel memakai satu kolom, margin 16 px, teks isi 16 px dan target sentuh minimal 44 px. Letakkan daftar isi yang dapat dibuka-tutup tepat di bawah judul. Susun kartu ringkasan dan standar kualitas secara vertikal, lalu tampilkan bantuan dan tombol kembali selebar konten. Pastikan navigasi tidak menutupi paragraf. Untuk tablet, pindahkan daftar isi ke atas saat dua kolom membuat paragraf terlalu sempit.

Ketika implementasi dimulai, siapkan laporan sesuai [standar pengujian](testing/README.md). Periksa delapan lebar layar 320–1440 px, tiap tautan dan sorotan bagian, tombol kembali aplikasi dan browser, navigasi keyboard, masuk langsung tanpa draf, serta persistensi isian, foto, berkas dan status centang. Sesuaikan TC-08 dan TC-19 pada [skrip registrasi](../tests/e2e/mitra.mjs) yang masih mengharapkan dialog. Dokumentasikan tampilan dan hasil aktual setelah fitur dibuat.
