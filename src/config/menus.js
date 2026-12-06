// Sidebar menus per role (mirrors the original sidebars). Item: { label, to, icon, match? }.
// `match` = extra path prefixes that keep the item highlighted (e.g. detail/form pages of the same module).
// { section: 'Title' } renders a small caption, { divider: true } a horizontal line.
const dashboard = (to) => ({ label: 'Dashboard', to, icon: 'ri-dashboard-3-line', match: [to] })

export const MENUS = {
  admin: [
    dashboard('/admin/dashboard'),
    { divider: true },
    { section: 'Master Data' },
    { label: 'Master Agama', to: '/admin/agama', icon: 'ri-community-line' },
    { label: 'Master Pekerjaan', to: '/admin/pekerjaan', icon: 'ri-briefcase-4-line' },
    { label: 'Master Obat', to: '/admin/obat', icon: 'ri-capsule-line', match: ['/admin/obat'] },
    { label: 'Master Penyakit', to: '/admin/penyakit', icon: 'ri-virus-line' },
    { label: 'Master Tingkat Nyeri', to: '/admin/tingkat-nyeri', icon: 'ri-emotion-unhappy-line' },
    { label: 'Master Posisi Nyeri', to: '/admin/posisi-nyeri', icon: 'ri-body-scan-line' },
    { label: 'Master Kode ICD', to: '/admin/kode-icd', icon: 'ri-file-list-3-line' },
    { divider: true },
    { section: 'Manajemen User' },
    { label: 'Administrasi Klinik', to: '/admin/user/administrasi', icon: 'ri-user-settings-line' },
    { label: 'Perawat', to: '/admin/user/perawat', icon: 'ri-nurse-line' },
    { label: 'Dokter', to: '/admin/user/dokter', icon: 'ri-stethoscope-line' },
    { label: 'Apoteker', to: '/admin/user/apoteker', icon: 'ri-medicine-bottle-line' },
    { divider: true },
  ],
  staff: [
    dashboard('/staff/dashboard'),
    { label: 'Data Pasien', to: '/staff/pasien', icon: 'ri-team-line', match: ['/staff/pasien', '/staff/pendaftaran-pasien'] },
    { label: 'Cetak Surat Klinik', to: '/staff/surat-klinik', icon: 'ri-printer-line', match: ['/staff/surat'] },
  ],
  nurse: [
    dashboard('/perawat/dashboard'),
    { label: 'Data Pasien', to: '/perawat/pasien', icon: 'ri-team-line', match: ['/perawat/pasien'] },
  ],
  doctor: [
    dashboard('/dokter/dashboard'),
    { label: 'Data Pasien', to: '/dokter/pasien', icon: 'ri-team-line', match: ['/dokter/pasien', '/dokter/igd', '/dokter/rawat-jalan'] },
    { label: 'Daftar Obat', to: '/dokter/obat', icon: 'ri-capsule-line', match: ['/dokter/obat'] },
  ],
  pharmacy: [
    dashboard('/apoteker/dashboard'),
    { label: 'Resep Obat', to: '/apoteker/resep-obat', icon: 'ri-file-list-2-line', match: ['/apoteker/resep-obat'] },
    { label: 'Histori Mutasi Obat', to: '/apoteker/histori-mutasi-obat', icon: 'ri-history-line', match: ['/apoteker/histori-mutasi-obat'] },
  ],
}

/** Is a menu item highlighted for the current pathname? */
export const isActive = (item, pathname) => {
  const prefixes = item.match ?? [item.to]
  return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`))
}
