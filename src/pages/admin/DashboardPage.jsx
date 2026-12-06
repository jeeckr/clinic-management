import { useMemo, useState } from 'react'
import {
  useClinicState, visitTotals, topPatients, topDiseases, topDrugs, topPatientCosts, recentRecords, expiringDrugs, ageGroupStats, patientTypeStats,
} from '@/store/clinicStore.js'
import { formatDate } from '@/store/dates.js'
import { formatRupiah } from '@/store/format.js'
import { DonutChart } from '@/components/Charts.jsx'
import DataTable from '@/components/DataTable.jsx'
import { CareTypeBadge } from '@/components/StatusBadge.jsx'
import { notify } from '@/components/Toast.jsx'
import { Counter, ReportCard, TopList } from '@/components/admin/DashboardParts.jsx'

const WEEKDAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
const longDate = (v) => `${WEEKDAYS[new Date(v).getDay()]}, ${formatDate(v)}`
const center = { className: 'text-center', headerClassName: 'text-center' }

const recentColumns = [
  { key: 'name', header: 'Nama Pasien', accessor: (r) => r.patient?.name },
  { key: 'careType', header: 'Rawat Jalan / IGD', ...center, render: (r) => <CareTypeBadge type={r.careType} /> },
  { key: 'visitDate', header: 'Tanggal', ...center, accessor: (r) => r.visitDate, render: (r) => longDate(r.visitDate) },
]

const expiringColumns = [
  { key: 'name', header: 'Nama Obat', accessor: (r) => r.drug.name },
  { key: 'date', header: 'Tanggal', ...center, accessor: (r) => r.stock.expiredDate, render: (r) => longDate(r.stock.expiredDate) },
]

const ChartCard = ({ title, col = 'col-md-6', children }) => (
  <div className={col}>
    <div className="card">
      <div className="card-header"><h4 className="card-title mb-0">{title}</h4></div>
      <div className="card-body">{children}</div>
    </div>
  </div>
)

export default function DashboardPage() {
  const s = useClinicState()
  const [draft, setDraft] = useState({ startDate: '', endDate: '' })
  const [filters, setFilters] = useState({})

  const totals = useMemo(() => visitTotals(s, filters), [s, filters])
  const patients = useMemo(() => topPatients(s, filters, 10), [s, filters])
  const diseases = useMemo(() => topDiseases(s, filters, 10), [s, filters])
  const drugs = useMemo(() => topDrugs(s, filters, 10), [s, filters])
  const costs = useMemo(() => topPatientCosts(s, filters, 10), [s, filters])
  const recent = useMemo(() => recentRecords(s, filters), [s, filters])
  const expiring = useMemo(() => expiringDrugs(s, 6), [s])
  const ages = useMemo(() => ageGroupStats(s, filters), [s, filters])
  const types = useMemo(() => patientTypeStats(s, filters), [s, filters])
  const today = formatDate(new Date())

  const applyFilter = (e) => {
    e.preventDefault()
    if (draft.startDate && draft.endDate && draft.endDate < draft.startDate) {
      notify.error('Tanggal akhir harus sama dengan atau setelah tanggal mulai.')
      return
    }
    setFilters(draft.startDate && draft.endDate ? draft : {})
  }

  return (
    <div className="row">
      <div className="col-lg-12 mb-3">
        <form onSubmit={applyFilter} className="d-flex flex-wrap align-items-center justify-content-lg-end gap-2 gap-md-3">
          <h4 className="mb-0">Periode</h4>
          <input type="date" className="form-control bg-white w-auto" aria-label="Tanggal mulai" value={draft.startDate} onChange={(e) => setDraft({ ...draft, startDate: e.target.value })} />
          <h4 className="mb-0">-</h4>
          <input type="date" className="form-control bg-white w-auto" aria-label="Tanggal akhir" value={draft.endDate} onChange={(e) => setDraft({ ...draft, endDate: e.target.value })} />
          <button type="submit" className="btn btn-primary rounded-2">Filter</button>
        </form>
      </div>

      <div className="col-lg-12">
        <div className="row">
          <Counter color="warning" icon="ri-women-fill" value={totals.total} label="Total Pasien" />
          <Counter color="primary" icon="ri-user-fill" value={totals.outpatient} label="Total Pasien Rawat Jalan" />
          <Counter color="danger" icon="ri-group-fill" value={totals.igd} label="Total Pasien IGD" />
          <Counter color="warning" icon="ri-women-fill" value={totals.today} label={`Total Pasien (${today})`} />
          <Counter color="primary" icon="ri-user-fill" value={totals.outpatientToday} label={`Pasien Rawat Jalan (${today})`} />
          <Counter color="danger" icon="ri-group-fill" value={totals.igdToday} label={`Pasien IGD (${today})`} />
        </div>
      </div>

      <div className="col-lg-12">
        <div className="row">
          <TopList title="Top 10 Pasien" image="/assets/img/patient.png" alt="Ikon Pasien" items={patients.map((x) => ({ key: x.patient?.id, name: x.patient?.name }))} />
          <TopList title="Top 10 Penyakit" image="/assets/img/virus.png" alt="Ikon Penyakit" items={diseases.map((x) => ({ key: x.disease?.id, name: x.disease?.name }))} />
          <TopList title="Top 10 Obat" image="/assets/img/pills.png" alt="Ikon Obat" items={drugs.map((x) => ({ key: x.drug?.id, name: x.name }))} />

          <ChartCard title="Top 10 Pasien (Biaya Tertinggi)">
            <DonutChart labels={costs.map((c) => c.name)} series={costs.map((c) => c.value)} height={400} totalLabel="Total Biaya" valueFormatter={formatRupiah} />
          </ChartCard>

          <div className="col-md-6"><ReportCard /></div>

          <ChartCard title="Data Pasien 7 Hari Terakhir"><DataTable columns={recentColumns} data={recent} rowKey="id" /></ChartCard>
          <ChartCard title="Data Obat Mendekati Kadaluarsa (Kurang Dari 6 Bulan)"><DataTable columns={expiringColumns} data={expiring} rowKey={(r) => r.stock.id} /></ChartCard>
        </div>
      </div>

      <ChartCard title="Grafik Usia"><DonutChart labels={ages.map((a) => a.name)} series={ages.map((a) => a.value)} height={400} totalLabel="Jumlah Pasien" /></ChartCard>
      <ChartCard title="Grafik Umum & PJT"><DonutChart labels={types.map((a) => a.name)} series={types.map((a) => a.value)} height={400} totalLabel="Jumlah Pasien" /></ChartCard>
    </div>
  )
}
