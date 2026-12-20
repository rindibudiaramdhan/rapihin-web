import { BadgeCheck, BriefcaseBusiness, Settings2, UserRound, Truck, Wallet, Headset, ReceiptText, Banknote, GraduationCap, ClipboardList, Users } from '@lucide/vue'

export const roles = {
  customer: {
    label: 'Customer',
    icon: UserRound,
    publicLogin: true,
    headline: 'Pakaian Rapi & Harum tanpa repot',
    description: 'Pesan layanan setrika dan pantau pesanan Anda.',
    intro: 'Nikmati waktu luang Anda bersama keluarga. Biarkan tim profesional kami merawat pakaian Anda dengan standar higienis terbaik.',
    benefits: [
      [Truck, 'Tepat Waktu', 'Mitra datang dan mengerjakan pesanan setrika pakaian Anda tepat waktu.'],
      [Banknote, 'Harga Transparan', 'Tinjau berat dan harga sebelum membayar.'],
      [Headset, 'Status Pesanan', 'Ikuti proses dari pemesanan hingga selesai disetrika.'],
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
