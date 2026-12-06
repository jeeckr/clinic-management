// Report builders with the wide layouts: Laporan Bulanan Penyakit (LB1) and Laporan Jumlah Kunjungan Pasien.
import { CLINIC } from '@/config/clinic.js'
import { reportRecords } from '@/store/clinicStore.js'
import { formatDate } from '@/store/dates.js'
import { AGE_BUCKETS, ageBucket, parsePeriod, signatureRows, typeBucket } from './reportCommon.js'

const TYPE_KEYS = ['karyawan', 'keluarga', 'pensiunan', 'lainnya', 'umum']
const genderKey = (g) => (g === 'male' || g === 'female' ? g : null)

/** 5. Laporan Bulanan Penyakit (LB1): per disease, new cases by age/gender, new + old cases, grouped by disease type. */
export const diseaseMonthlyReport = (s, month) => {
  const p = parsePeriod(month)
  const prev = parsePeriod(p.prevValue)
  const current = reportRecords(s, { startDate: p.startDate, endDate: p.endDate })
  const previous = reportRecords(s, { startDate: prev.startDate, endDate: prev.endDate })

  const rowFor = (disease) => {
    const age = Object.fromEntries(AGE_BUCKETS.map(([k]) => [k, { male: 0, female: 0 }]))
    const fresh = { male: 0, female: 0 }
    const old = { male: 0, female: 0 }
    current.filter((r) => r.diseaseId === disease.id).forEach((r) => {
      const g = genderKey(r.patient?.gender)
      if (g && r.patient.age != null) { age[ageBucket(r.patient.age)][g] += 1; fresh[g] += 1 }
    })
    previous.filter((r) => r.diseaseId === disease.id).forEach((r) => {
      const g = genderKey(r.patient?.gender)
      if (g) old[g] += 1
    })
    return { disease, age, fresh, old }
  }

  const total = { age: Object.fromEntries(AGE_BUCKETS.map(([k]) => [k, { male: 0, female: 0 }])), fresh: { male: 0, female: 0 }, old: { male: 0, female: 0 } }
  const cells = (r) => [
    ...AGE_BUCKETS.flatMap(([k]) => [r.age[k].male, r.age[k].female]),
    r.fresh.male, r.fresh.female, r.fresh.male + r.fresh.female,
    r.old.male, r.old.female, r.old.male + r.old.female,
    r.fresh.male + r.fresh.female + r.old.male + r.old.female, 0,
  ]

  const body = []
  let no = 1
  const types = [...new Set(s.diseases.map((d) => d.type))].sort()
  types.forEach((type) => {
    body.push(['', '', type, ...Array.from({ length: 26 }, () => '')])
    s.diseases.filter((d) => d.type === type).sort((a, b) => a.code.localeCompare(b.code)).forEach((d) => {
      const r = rowFor(d)
      AGE_BUCKETS.forEach(([k]) => { total.age[k].male += r.age[k].male; total.age[k].female += r.age[k].female })
      ;['male', 'female'].forEach((g) => { total.fresh[g] += r.fresh[g]; total.old[g] += r.old[g] })
      body.push([no++, d.code, d.name, ...cells(r)])
    })
  })

  const ageHead = AGE_BUCKETS.flatMap(([k]) => [`${k} th`, ''])
  return {
    filename: `Laporan Bulanan Penyakit-${p.month}-${p.year}.csv`,
    rows: [
      [`LAPORAN BULANAN PENYAKIT (LB1) ${CLINIC.name.toUpperCase()}`], [`BULAN ${p.label} TAHUN ${p.year}`], [],
      ['No Urut', 'Kode ICD - 10', 'Jenis Penyakit', ...ageHead, 'Kasus Baru', '', '', 'Kasus Lama', '', '', 'Total Kasus', 'Peserta Gakin'],
      ['', '', '', ...AGE_BUCKETS.flatMap(() => ['L', 'P']), 'L', 'P', 'JML', 'L', 'P', 'JML', '', ''],
      Array.from({ length: 29 }, (_, i) => i + 1),
      ...body,
      ['JUMLAH', '', '', ...cells(total)],
      ...signatureRows(24, 'Manajer K3 & Penggajian'),
    ],
  }
}

/** 6. Laporan Jumlah Kunjungan Pasien: one row per day (original quirk: a patient is counted once, on their latest visit of the month). */
export const visitCountReport = (s, month) => {
  const p = parsePeriod(month)
  const latest = new Map()
  reportRecords(s, { startDate: p.startDate, endDate: p.endDate }).forEach((r) => {
    if (r.patient && (!latest.has(r.patient.id) || r.visitDate > latest.get(r.patient.id).visitDate)) latest.set(r.patient.id, r)
  })
  const days = new Map()
  latest.forEach((r) => {
    const key = r.visitDate.slice(0, 10)
    days.set(key, [...(days.get(key) ?? []), r.patient])
  })

  const sum = { male: 0, female: 0, age: Object.fromEntries(AGE_BUCKETS.map(([k]) => [k, 0])), type: Object.fromEntries(TYPE_KEYS.map((k) => [k, 0])), total: 0 }
  const body = [...days.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([key, group], i) => {
    const male = group.filter((x) => x.gender === 'male').length
    const female = group.filter((x) => x.gender === 'female').length
    const age = Object.fromEntries(AGE_BUCKETS.map(([k]) => [k, 0]))
    const type = Object.fromEntries(TYPE_KEYS.map((k) => [k, 0]))
    group.forEach((x) => { age[ageBucket(x.age)] += 1; type[typeBucket(x.type)] += 1 })
    sum.male += male; sum.female += female; sum.total += group.length
    AGE_BUCKETS.forEach(([k]) => { sum.age[k] += age[k] })
    TYPE_KEYS.forEach((k) => { sum.type[k] += type[k] })
    return [i + 1, formatDate(key), male, female, ...AGE_BUCKETS.map(([k]) => age[k]), ...['karyawan', 'keluarga', 'pensiunan', 'lainnya', 'umum'].map((k) => type[k]), group.length]
  })

  return {
    filename: `Laporan Jumlah Kunjungan Pasien-${p.month}-${p.year}.csv`,
    rows: [
      [`LAPORAN JUMLAH KUNJUNGAN PASIEN ${CLINIC.name.toUpperCase()}`], [`BULAN ${p.label} TAHUN ${p.year}`], [],
      ['No', 'Tanggal', 'Jenis Kelamin', '', 'Usia', '', '', '', '', '', '', '', '', 'Jenis Pasien', '', '', '', '', 'Jumlah Pasien'],
      ['', '', 'L', 'P', ...AGE_BUCKETS.map(([k]) => `${k} th`), 'Pasien Karyawan', 'Pasien Keluarga Karyawan', 'Pasien Pensiunan', 'Pasien RPP, TKWT, dan lainya', 'Pasien Umum', ''],
      ...body,
      ['Jumlah', '', sum.male, sum.female, ...AGE_BUCKETS.map(([k]) => sum.age[k]), ...['karyawan', 'keluarga', 'pensiunan', 'lainnya', 'umum'].map((k) => sum.type[k]), sum.total],
      ...signatureRows(17, 'Manajer K3 & Penggajian'),
    ],
  }
}
