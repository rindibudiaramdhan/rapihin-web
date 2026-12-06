import { BadgeCheck, BriefcaseBusiness, Settings2, UserRound } from '@lucide/vue'

export const roles = {
  customer: {
    label: 'Customer',
    icon: UserRound,
    headline: 'Pakaian rapi, hari lebih ringan.',
    description: 'Masuk ke akun untuk mengakses layanan setrika.',
    name: 'Rindi Budiaramdhan',
    email: 'customer@rapih.in.test',
  },
  mitra: {
    label: 'Mitra',
    icon: BriefcaseBusiness,
    headline: 'Ruang kerja untuk mitra setrika.',
    description: 'Masuk dengan akun mitra untuk mengakses ruang kerja Anda.',
    name: 'Ramadhani',
    email: 'mitra@rapih.in.test',
  },
  hr: {
    label: 'HR',
    icon: BadgeCheck,
    headline: 'Verifikasi calon mitra rapih.in',
    description: 'Masuk dengan akun HR untuk mengakses ruang kerja verifikasi.',
    name: 'Sandi Yudha',
    email: 'hr@rapih.in.test',
  },
  admin: {
    label: 'Admin',
    icon: Settings2,
    headline: 'Kelola operasional rapih.in',
    description: 'Masuk dengan akun admin untuk mengakses ruang kerja operasional.',
    name: 'Rizkia Miftah',
    email: 'admin@rapih.in.test',
  },
}
