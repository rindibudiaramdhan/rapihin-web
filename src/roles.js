import { BadgeCheck, BriefcaseBusiness, Settings2, UserRound, Truck, Wallet, Headset, ReceiptText, MapPin, GraduationCap, ClipboardList, Users } from '@lucide/vue'

export const roles = {
  customer: {
    label: 'Customer',
    icon: UserRound,
    publicLogin: true,
    headline: 'Pakaian rapi, tanpa repot',
    description: 'Pesan layanan setrika dan pantau pesanan Anda.',
    intro: 'Atur jadwal penjemputan dari rumah. Kami bantu merapikan pakaian dan mengantarkannya kembali.',
    benefits: [
      [Truck, 'Jemput dan antar', 'Pilih jadwal yang sesuai dengan kegiatan Anda.'],
      [ReceiptText, 'Harga transparan', 'Tinjau berat dan harga sebelum membayar.'],
      [MapPin, 'Status pesanan', 'Ikuti proses dari penjemputan hingga pengantaran.'],
    ],
    name: 'Rindi Budiaramdhan',
    email: 'customer@rapih.in.test',
  },
  mitra: {
    label: 'Mitra',
    icon: BriefcaseBusiness,
    publicLogin: true,
    headline: 'Kelola pesanan setrika lebih mudah dan teratur',
    description: 'Pantau pesanan masuk dan pendapatan Anda.',
    intro: 'Terima tugas di sekitar Anda, atur waktu penjemputan, dan pantau setiap pekerjaan sampai selesai.',
    benefits: [
      [Truck, 'Pesanan terjadwal', 'Lihat waktu dan area jemput sebelum menerima tugas.'],
      [Wallet, 'Pendapatan transparan', 'Cek estimasi pendapatan, saldo, dan riwayat tugas.'],
      [Headset, 'Dukungan mitra', 'Ikuti pelatihan dan lihat catatan dari tim HR.'],
    ],
    name: 'Ramadhani',
    email: 'mitra@rapih.in.test',
  },
  hr: {
    label: 'HR',
    icon: BadgeCheck,
    headline: 'Bangun jaringan mitra berkualitas',
    description: 'Tinjau pendaftaran dan pelatihan calon mitra.',
    intro: 'Dampingi calon mitra dari pemeriksaan profil sampai siap menerima tugas pertama.',
    benefits: [
      [Users, 'Profil calon mitra', 'Cari pendaftar berdasarkan nama dan area.'],
      [BadgeCheck, 'Verifikasi', 'Tinjau pengalaman dan kirim catatan revisi.'],
      [GraduationCap, 'Pelatihan', 'Pantau kemajuan dan status aktivasi.'],
    ],
    name: 'Sandi Yudha',
    email: 'hr@rapih.in.test',
  },
  admin: {
    label: 'Admin',
    icon: Settings2,
    headline: 'Kelola operasional dalam satu tempat',
    description: 'Tinjau pesanan dan transaksi rapih.in.',
    intro: 'Temukan pesanan yang perlu ditindaklanjuti dan periksa detail layanan dari satu dasbor.',
    benefits: [
      [ClipboardList, 'Pesanan aktif', 'Pantau pekerjaan yang sedang berlangsung.'],
      [Users, 'Customer dan mitra', 'Lihat pihak yang terlibat dalam setiap pesanan.'],
      [ReceiptText, 'Transaksi', 'Periksa rincian biaya dan status pembayaran.'],
    ],
    name: 'Rizkia Miftah',
    email: 'admin@rapih.in.test',
  },
}
