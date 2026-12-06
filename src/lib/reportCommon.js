// Shared pieces of the admin report builders (period parsing, signature block, age/type buckets).
import { CLINIC } from '@/config/clinic.js'
import { MONTH_NAMES, dateKey, formatDate } from '@/store/dates.js'

/** 'YYYY-MM' -> { year, month ('MM'), monthName ('Mei'), label ('MEI'), startDate, endDate, key, prevValue: 'YYYY-MM' of the month before }. */
export const parsePeriod = (value) => {
  const [y, m] = String(value).split('-')
  const year = Number(y)
  const mon = Number(m)
  const last = new Date(year, mon, 0).getDate()
  const pad = (n) => String(n).padStart(2, '0')
  const prevDate = new Date(year, mon - 2, 1)
  return {
    year,
    month: pad(mon),
    monthName: MONTH_NAMES[mon - 1],
    label: MONTH_NAMES[mon - 1].toUpperCase(),
    startDate: `${year}-${pad(mon)}-01`,
    endDate: `${year}-${pad(mon)}-${pad(last)}`,
    key: `${pad(mon)}-${year}`,
    prevValue: `${prevDate.getFullYear()}-${pad(prevDate.getMonth() + 1)}`,
  }
}

/** Signature block at the bottom of a report. `col` = index of the column where the block starts. */
export const signatureRows = (col, title = 'Manajer Administrasi') => {
  const pad = Array.from({ length: col }, () => '')
  return [
    [],
    [...pad, `${CLINIC.address.split(',')[1]?.trim() || 'Kota Contoh'}, ${formatDate(dateKey())}`],
    [...pad, title],
    [],
    [],
    [],
    [...pad, 'Nama Penanggung Jawab'],
    [...pad, 'NIK. 9999 0000 0001'],
  ]
}

export const AGE_BUCKETS = [
  ['0-5', 0, 5], ['6-11', 6, 11], ['12-16', 12, 16], ['17-25', 17, 25], ['26-35', 26, 35],
  ['36-45', 36, 45], ['46-55', 46, 55], ['56-65', 56, 65], ['> 65', 66, 999],
]

/** Age bucket key for an age (missing age counts as 0 like the original). */
export const ageBucket = (age) => AGE_BUCKETS.find(([, min, max]) => (age ?? 0) >= min && (age ?? 0) <= max)?.[0] ?? '> 65'

/** Patient type -> report column key: karyawan | keluarga | pensiunan | umum | lainnya. */
export const typeBucket = (type) => {
  const t = String(type || '').toLowerCase()
  if (t === 'keluarga' || t === 'keluarga karyawan') return 'keluarga'
  return ['karyawan', 'pensiunan', 'umum'].includes(t) ? t : 'lainnya'
}

/** Percentage like the original getPercentage(): rounded to 2 decimals, 0 when total is 0. */
export const percent = (count, total) => (total ? Math.round((count / total) * 10000) / 100 : 0)
