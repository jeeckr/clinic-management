// Option lists and the check_step workflow (see docs/ARCHITECTURE.md for the diagram).

/**
 * medical_records.checkStep - where a visit is in the clinic workflow.
 *
 * | step | constant              | meaning                                   | how it moves on                                                  |
 * |------|-----------------------|-------------------------------------------|------------------------------------------------------------------|
 * | 1    | REGISTERED            | registered, waiting for the nurse         | nurse saves IGD assessment -> 2, outpatient vitals -> 3          |
 * | 2    | NURSE_DONE_IGD        | IGD assessed, waiting for the doctor      | doctor saves diagnosis: "Tindakan Lanjut" -> 4, "Selesai" -> 6   |
 * | 3    | NURSE_DONE_OUTPATIENT | vitals done, waiting for the doctor       | same as 2                                                        |
 * | 4    | FOLLOW_UP             | follow-up action (blood sugar / ECG)      | nurse saves it: "Ubah Resep" -> 5, "Selesai" -> 6                |
 * | 5    | CHANGE_RECIPE         | doctor must revise diagnosis/prescription | doctor saves the changed prescription -> 6                       |
 * | 6    | WAITING_PHARMACY      | prescription ready, waiting for pharmacy  | pharmacist processes the recipe -> 7                             |
 * | 7    | DONE                  | finished (transaction + stock mutation)   | -                                                                |
 */
export const CHECK_STEP = {
  REGISTERED: 1,
  NURSE_DONE_IGD: 2,
  NURSE_DONE_OUTPATIENT: 3,
  FOLLOW_UP: 4,
  CHANGE_RECIPE: 5,
  WAITING_PHARMACY: 6,
  DONE: 7,
}

/** [label, bootstrap colour] per step as seen by each role (the original words differ per role). */
export const STEP_LABEL = {
  nurse: {
    1: ['Belum Diperiksa', 'secondary'],
    2: ['Sudah Diperiksa', 'success'],
    3: ['Sudah Diperiksa', 'success'],
    4: ['Tindakan Lanjut', 'warning'],
    5: ['Ubah Resep', 'warning'],
    6: ['Sudah Diperiksa', 'success'],
    7: ['Sudah Diperiksa', 'success'],
  },
  doctor: {
    1: ['Menunggu Perawat', 'secondary'],
    2: ['Belum Diperiksa', 'secondary'],
    3: ['Belum Diperiksa', 'secondary'],
    4: ['Tindakan Lanjut', 'warning'],
    5: ['Ubah Resep', 'info'],
    6: ['Sudah Diperiksa', 'success'],
    7: ['Selesai', 'success'],
  },
  pharmacy: {
    1: ['Pendaftaran', 'secondary'],
    2: ['Menunggu Dokter', 'info'],
    3: ['Menunggu Dokter', 'info'],
    4: ['Tindakan Lanjut', 'warning'],
    5: ['Ubah Resep', 'warning'],
    6: ['Belum Diproses', 'warning'],
    7: ['Selesai', 'success'],
  },
  general: {
    1: ['Pendaftaran', 'secondary'],
    2: ['Menunggu Dokter', 'info'],
    3: ['Menunggu Dokter', 'info'],
    4: ['Tindakan Lanjut', 'warning'],
    5: ['Ubah Resep', 'warning'],
    6: ['Menunggu Apoteker', 'primary'],
    7: ['Selesai', 'success'],
  },
}

export const CARE_TYPE = { IGD: 'IGD', OUTPATIENT: 'Rawat Jalan' }

export const PATIENT_TYPES = ['Karyawan', 'Keluarga', 'Pensiunan', 'Direksi', 'Dewas', 'Umum']
export const JOB_STATUSES = ['Bekerja', 'Tidak Bekerja']
export const RELATIONSHIPS = ['Keluarga', 'Saudara', 'Teman']
export const GENDERS = [
  { value: 'male', label: 'Laki-laki' },
  { value: 'female', label: 'Perempuan' },
]
export const DRUG_CLASSES = ['Obat Bebas', 'Obat Bebas Terbatas', 'Obat Keras']
export const DRUG_CATEGORIES = ['Obat Untuk Resep', 'Obat Untuk Tindakan Lanjut']
export const DISEASE_TYPES = ['Fisik', 'Mental']
export const DISEASE_CLASSIFICATIONS = ['Menular', 'Tidak Menular']

export const ROLES = ['admin', 'staff', 'nurse', 'doctor', 'pharmacy']

/** Where each role lands after login. */
export const ROLE_HOME = {
  admin: '/admin/dashboard',
  staff: '/staff/dashboard',
  nurse: '/perawat/dashboard',
  doctor: '/dokter/dashboard',
  pharmacy: '/apoteker/dashboard',
}

/** Collection key in the store for each role's accounts. */
export const ROLE_COLLECTION = {
  admin: 'admins',
  staff: 'staff',
  nurse: 'nurses',
  doctor: 'doctors',
  pharmacy: 'pharmacies',
}

export const DEMO_PASSWORD = 'demo1234'

/** Accounts offered by the "Akun demo" panel on the login page. */
export const DEMO_ACCOUNTS = [
  { role: 'admin', label: 'Admin', email: 'admin@example.com' },
  { role: 'staff', label: 'Administrasi Klinik', email: 'administrasi@example.com' },
  { role: 'nurse', label: 'Perawat', email: 'perawat@example.com' },
  { role: 'doctor', label: 'Dokter', email: 'dokter@example.com' },
  { role: 'pharmacy', label: 'Apoteker', email: 'apoteker@example.com' },
]

/** Age groups of the admin dashboard donut: [label, min, max]. */
export const AGE_GROUPS = [
  ['Usia 1 - 10 Tahun', 1, 10],
  ['Usia 11 - 20 Tahun', 11, 20],
  ['Usia 21 - 30 Tahun', 21, 30],
  ['Usia 31 - 40 Tahun', 31, 40],
  ['Usia 41 - 50 Tahun', 41, 50],
  ['Usia 51 - 60 Tahun', 51, 60],
  ['Usia > 61 Tahun', 61, 200],
]
