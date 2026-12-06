import { formatDate } from '@/store/dates.js'
import { genderLabel } from '@/store/format.js'

const center = { className: 'text-center', headerClassName: 'text-center' }
const patient = (key, header, fn) => ({ key, header, accessor: (c) => fn(c.patient) ?? '-' })
const name = patient('name', 'Nama', (p) => p?.name)
const gender = patient('gender', 'Jenis Kelamin', (p) => genderLabel(p?.gender))
const age = patient('age', 'Usia', (p) => (p ? `${p.age} Tahun` : null))
const job = patient('job', 'Pekerjaan', (p) => p?.job?.name)
const date = (key, header) => ({ key, header, accessor: (c) => c[key], render: (c) => formatDate(c[key]) })

/** DataTable columns (before the action column) per letter type. */
export const LETTER_COLUMNS = {
  dokter: [
    name, gender, age, patient('nik', 'Bagian / NIK', (p) => p?.nik),
    { key: 'duration', header: 'Durasi', accessor: (c) => c.duration, render: (c) => `${c.duration} Hari` },
    date('fromDate', 'Dari Tanggal'), date('untilDate', 'Sampai Tanggal'),
  ],
  kesehatan: [
    name, age, patient('religion', 'Agama', (p) => p?.religion?.name), job,
    patient('address', 'Alamat', (p) => p?.address), date('date', 'Tanggal'),
  ],
  rujukan: [name, gender, age, job, { key: 'to', header: 'Kepada' }, { key: 'at', header: 'Di' }],
  kematian: [name, gender, age, job, patient('address', 'Alamat', (p) => p?.address), date('date', 'Tanggal Kematian')],
}

export const actionColumnProps = { sortable: false, searchable: false, ...center }

const today = () => new Date().toISOString().slice(0, 10)
const nowLocal = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)

/** Empty form values per type. */
export const EMPTY_FORM = {
  dokter: () => ({ doctorId: '', patientId: '', duration: '', fromDate: today(), untilDate: today() }),
  kesehatan: () => ({ doctorId: '', patientId: '', date: today(), height: '', weight: '', bloodPressure: '', isColorBlind: 'false', isHealthy: 'true', description: '' }),
  rujukan: () => ({ doctorId: '', patientId: '', to: '', at: '', anamnesia: '', checkUpResult: '', provisionalDiagnosis: '', therapy: '', description: '' }),
  kematian: () => ({ doctorId: '', patientId: '', date: nowLocal(), diagnosis: '' }),
}

/** Convert a stored certificate into form values (strings for inputs). */
export const toForm = (type, c) => {
  const base = { ...EMPTY_FORM[type](), ...c, patientId: String(c.patientId), doctorId: String(c.doctorId) }
  if (type === 'kesehatan') { base.isColorBlind = String(c.isColorBlind); base.isHealthy = String(c.isHealthy) }
  if (type === 'kematian') {
    const d = new Date(c.date)
    base.date = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
  }
  delete base.patient
  delete base.doctor
  return base
}

/** Convert form values to what the store expects. */
export const fromForm = (type, v) => {
  const out = { ...v }
  if (type === 'kesehatan') { out.isColorBlind = v.isColorBlind === 'true'; out.isHealthy = v.isHealthy === 'true' }
  if (type === 'kematian' && v.date) out.date = new Date(v.date).toISOString()
  return out
}
