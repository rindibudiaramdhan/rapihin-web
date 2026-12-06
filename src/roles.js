import { BadgeCheck, BriefcaseBusiness, Settings2, UserRound } from '@lucide/vue'

export const roles = {
  customer: {
    label: 'Customer',
    icon: UserRound,
    headline: 'Pakaian rapi, hari lebih ringan.',
    description: 'Masuk ke akun untuk mengakses layanan setrika.',
    name: 'Nadia Putri',
    email: 'customer@setrika.demo',
  },
  mitra: {
    label: 'Mitra',
    icon: BriefcaseBusiness,
    headline: 'Ruang kerja untuk mitra setrika.',
    description: 'Masuk dengan akun mitra untuk mengakses ruang kerja Anda.',
    name: 'Bima Pratama',
    email: 'mitra@setrika.demo',
  },
  hr: {
    label: 'HR',
    icon: BadgeCheck,
    headline: 'Verifikasi calon mitra Setrika.',
    description: 'Masuk dengan akun HR untuk mengakses ruang kerja verifikasi.',
    name: 'Dewi Rahma',
    email: 'hr@setrika.demo',
  },
  admin: {
    label: 'Admin',
    icon: Settings2,
    headline: 'Kelola operasional Setrika.',
    description: 'Masuk dengan akun admin untuk mengakses ruang kerja operasional.',
    name: 'Arif Santoso',
    email: 'admin@setrika.demo',
  },
}
