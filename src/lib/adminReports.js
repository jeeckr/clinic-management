// Builders of the 7 admin report exports (original ExportController + exports/*.blade.php + app/Exports/*).
// Each builder takes (state, 'YYYY-MM') and returns { filename, rows } - rows are arrays of cells for downloadCsvFile().
import { CLINIC } from '@/config/clinic.js'
import { drugsWithStock, reportRecords, employeeOfPatient } from '@/store/clinicStore.js'
import { formatDate } from '@/store/dates.js'
import { parsePeriod, percent, signatureRows, typeBucket } from './reportCommon.js'
import { diseaseMonthlyReport, visitCountReport } from './adminReportsLb.js'

const rp = (n) => `Rp. ${Math.round(n).toLocaleString('id-ID')}`
const dash = (n, text) => (n === 0 ? '-' : text)
const inMonth = (iso, p) => iso.slice(0, 10) >= p.startDate && iso.slice(0, 10) <= p.endDate

/** Stock movement of every drug for the month: start balance, received (stock-in mutations), issued (finished prescriptions). */
const drugMovements = (s, p) => {
  const finishedIds = new Set(reportRecords(s, { startDate: p.startDate, endDate: p.endDate }).map((r) => r.id))
  return drugsWithStock(s).map((d) => {
    const stockIn = s.drugMutations.filter((m) => m.drugId === d.id && m.type === 'in' && inMonth(m.date, p)).reduce((t, m) => t + m.quantity, 0)
    const stockOut = s.diagnosisDrugs.filter((x) => x.drugId === d.id && finishedIds.has(x.medicalRecordId)).reduce((t, x) => t + x.quantity, 0)
    const start = d.stock - stockIn + stockOut
    return { drug: d, stockIn, stockOut, start, end: start + stockIn - stockOut }
  })
}

/** 1. Laporan Stok Obat (DrugReportExport): Laporan Penerimaan dan Pengeluaran Obat. */
export const drugReport = (s, month) => {
  const p = parsePeriod(month)
  const moves = drugMovements(s, p)
  const total = { start: 0, in: 0, out: 0, end: 0 }
  const body = moves.map((m, i) => {
    const price = m.drug.price
    total.start += m.start * price
    total.in += m.stockIn * price
    total.out += m.stockOut * price
    total.end += m.end * price
    const cells = (qty) => [String(qty), dash(qty, rp(price)), dash(qty, rp(qty * price))]
    return [i + 1, m.drug.name, m.drug.unit, ...cells(m.start), ...cells(m.stockIn), ...cells(m.stockOut), ...cells(m.end)]
  })
  return {
    filename: 'Laporan Stok Obat.csv',
    rows: [
      ['Laporan Penerimaan dan Pengeluaran Obat'], [CLINIC.name], [`Bulan ${p.monthName} ${p.year}`], [],
      ['No', 'Nama Obat', 'Satuan', 'Saldo Awal', '', '', 'Penerimaan', '', '', 'Pengeluaran', '', '', 'Saldo Akhir', '', ''],
      ['', '', '', ...Array.from({ length: 4 }, () => ['Banyak Barang', 'Harga Satuan', 'Jumlah Harga']).flat()],
      ...body,
      ['JUMLAH', '', '', '', '', rp(total.start), '', '', rp(total.in), '', '', rp(total.out), '', '', rp(total.end)],
      ...signatureRows(10, 'Pembuat Daftar'),
    ],
  }
}

/** 2. Laporan Persediaan Obat (DrugStockReportExport): Laporan Pemasukan dan Pengeluaran Obat. */
export const drugStockReport = (s, month) => {
  const p = parsePeriod(month)
  const body = drugMovements(s, p).map((m, i) => [i === 0 ? 'Bahan Farmasi' : '', i + 1, m.drug.name, m.drug.unit, String(m.start), String(m.stockIn), String(m.stockOut), String(m.end), '-'])
  return {
    filename: 'Laporan Persediaan Obat.csv',
    rows: [
      ['Laporan Pemasukan dan Pengeluaran Obat'], [CLINIC.name], [`Bulan ${p.monthName} ${p.year}`], [],
      ['Mata Anggaran', 'Uraian', '', '', 'Saldo Awal', `Mutasi Bulan ${p.monthName} ${p.year}`, '', 'Saldo Akhir', 'Keterangan'],
      ['', 'No', 'Nama Obat', 'Satuan', '', 'Penerimaan', 'Pengeluaran', '', ''],
      ...body,
      ...signatureRows(7, 'Dibuat oleh,'),
    ],
  }
}

/** 3. Laporan Pengobatan Pasien (patient-report): patients with a finished visit in the month, most visits first. */
export const patientReport = (s, month) => {
  const p = parsePeriod(month)
  const counts = new Map()
  reportRecords(s, { startDate: p.startDate, endDate: p.endDate }).forEach((r) => {
    if (r.patient) counts.set(r.patient.id, { patient: r.patient, count: (counts.get(r.patient.id)?.count ?? 0) + 1 })
  })
  const body = [...counts.values()]
    .sort((a, b) => b.count - a.count || a.patient.name.localeCompare(b.patient.name))
    .map(({ patient: x }, i) => [i + 1, x.type, x.nik, x.medicalNumber, employeeOfPatient(s, x)?.name ?? '-', x.name, formatDate(x.birthDate), x.age, x.address])
  return {
    filename: `Laporan Pengobatan Pasien-${p.month}-${p.year}.csv`,
    rows: [
      [`LAPORAN PENGOBATAN PASIEN ${CLINIC.name.toUpperCase()}`], [`BULAN ${p.label} TAHUN ${p.year}`], [],
      ['NO', 'KATEGORI PASIEN', 'NIK KTP', 'NOMOR REKAM MEDIS', 'NAMA KARYAWAN', 'NAMA PASIEN', 'TANGGAL LAHIR', 'USIA', 'ALAMAT'],
      ...body,
    ],
  }
}

/** 4. Laporan Jumlah Penyakit (disease-count-report): 10 most frequent diagnoses + "Lainnya". */
export const diseaseCountReport = (s, month) => {
  const p = parsePeriod(month)
  const counts = new Map()
  reportRecords(s, { startDate: p.startDate, endDate: p.endDate }).filter((r) => r.diseaseId).forEach((r) => counts.set(r.diseaseId, (counts.get(r.diseaseId) ?? 0) + 1))
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1])
  const top = sorted.slice(0, 10)
  const total = top.reduce((t, [, c]) => t + c, 0)
  const other = sorted.slice(10).reduce((t, [, c]) => t + c, 0)
  const name = (id) => s.diseases.find((d) => d.id === id)?.name ?? '-'
  return {
    filename: `Laporan Jumlah Penyakit-${p.month}-${p.year}.csv`,
    rows: [
      [`LAPORAN JUMLAH 10 PENYAKIT TERBANYAK ${CLINIC.name.toUpperCase()}`], [`BULAN ${p.label} TAHUN ${p.year}`], [],
      ['NO', 'DIAGNOSA', 'JUMLAH', 'PROSENTASE'],
      ...top.map(([id, c], i) => [i + 1, name(id), c, `${percent(c, total)}%`]),
      ['', 'Lainnya', other, `${percent(other, total)}%`],
      ['', 'Jumlah', total, '100%'],
      ...signatureRows(2, 'Manajer K3 & Penggajian'),
    ],
  }
}

/** 7. Laporan Jumlah Kunjungan Pasien Berdasarkan Diagnosa (visit-diagnosis-report). */
export const visitDiagnosisReport = (s, month) => {
  const p = parsePeriod(month)
  const records = reportRecords(s, { startDate: p.startDate, endDate: p.endDate })
  const keys = ['karyawan', 'keluarga', 'pensiunan', 'lainnya', 'umum']
  const total = { karyawan: 0, keluarga: 0, pensiunan: 0, lainnya: 0, umum: 0, jumlah: 0 }
  const body = [...s.diseases].sort((a, b) => a.name.localeCompare(b.name)).map((d, i) => {
    const c = { karyawan: 0, keluarga: 0, pensiunan: 0, lainnya: 0, umum: 0 }
    records.filter((r) => r.diseaseId === d.id).forEach((r) => { c[typeBucket(r.patient?.type)] += 1 })
    const sum = keys.reduce((t, k) => t + c[k], 0)
    keys.forEach((k) => { total[k] += c[k] })
    total.jumlah += sum
    return [i + 1, d.name, c.karyawan, c.keluarga, c.pensiunan, c.lainnya, c.umum, sum]
  })
  return {
    filename: `Laporan Jumlah Kunjungan Pasien Berdasarkan Diagnosis-${p.month}-${p.year}.csv`,
    rows: [
      [`LAPORAN JUMLAH KUNJUNGAN PASIEN DENGAN DIAGNOSA PENYAKIT ${CLINIC.name.toUpperCase()}`], [`BULAN ${p.label} TAHUN ${p.year}`], [],
      ['NO', 'DIAGNOSA', 'PASIEN KARYAWAN', 'PASIEN KELUARGA KARYAWAN', 'PASIEN PENSIUNAN', 'PASIEN RPP, TKWT, dan LAINNYA', 'PASIEN UMUM', 'JUMLAH PASIEN'],
      ...body,
      ['Jumlah', '', total.karyawan, total.keluarga, total.pensiunan, total.lainnya, total.umum, total.jumlah],
      ...signatureRows(6, 'Manajer K3 & Penggajian'),
    ],
  }
}

/** The 7 exports in the order of the original "Cetak Laporan" card. */
export const REPORTS = [
  { key: 'drug', label: 'Laporan Stok Obat', build: drugReport },
  { key: 'drug-stock', label: 'Laporan Persediaan Obat', build: drugStockReport },
  { key: 'patient', label: 'Laporan Pengobatan Pasien', build: patientReport },
  { key: 'disease-count', label: 'Laporan Jumlah Penyakit', build: diseaseCountReport },
  { key: 'disease', label: 'Laporan Bulanan Penyakit', build: diseaseMonthlyReport },
  { key: 'visit', label: 'Laporan Jumlah Kunjungan Pasien', build: visitCountReport },
  { key: 'visit-diagnosis', label: 'Laporan Jumlah Kunjungan Pasien Berdasarkan Diagnosa', build: visitDiagnosisReport },
]
