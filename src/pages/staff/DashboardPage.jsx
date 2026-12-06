import { useMemo, useState } from 'react'
import { useClinicState, visitTotals, topPatients, recentRecords, ageGroupStats, patientTypeStats } from '@/store/clinicStore.js'
import { formatNumber } from '@/store/format.js'
import { formatDate } from '@/store/dates.js'
import { DonutChart } from '@/components/Charts.jsx'
import DataTable from '@/components/DataTable.jsx'
import { CareTypeBadge } from '@/components/StatusBadge.jsx'
import { notify } from '@/components/Toast.jsx'

const WEEKDAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
const longDate = (v) => `${WEEKDAYS[new Date(v).getDay()]}, ${formatDate(v)}`

function Counter({ color, icon, value, label }) {
  return (
    <div className="col-md-6 col-lg-4">
      <div className={`card bg-${color}-subtle`}>
        <div className="card-body">
          <div className="d-flex align-items-center justify-content-between gap-2">
            <div className={`rounded-circle card-icon bg-${color} d-flex align-items-center justify-content-center`} style={{ width: 56, height: 56, fontSize: 26 }}>
              <i className={`${icon} text-white`} />
            </div>
            <div className="text-end">
              <h2 className={`mb-0 text-${color}`}><span className="counter display-6 fw-semibold">{formatNumber(value)}</span></h2>
              <h5 className={`text-${color} mb-0`}>{label}</h5>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const columns = [
  { key: 'name', header: 'Nama Pasien', accessor: (r) => r.patient?.name },
  { key: 'careType', header: 'Rawat Jalan / IGD', className: 'text-center', headerClassName: 'text-center', render: (r) => <CareTypeBadge type={r.careType} /> },
  { key: 'visitDate', header: 'Tanggal', className: 'text-center', headerClassName: 'text-center', accessor: (r) => r.visitDate, render: (r) => longDate(r.visitDate) },
]

export default function DashboardPage() {
  const s = useClinicState()
  const [draft, setDraft] = useState({ startDate: '', endDate: '' })
  const [filters, setFilters] = useState({})

  const totals = useMemo(() => visitTotals(s, filters), [s, filters])
  const top = useMemo(() => topPatients(s, filters, 10), [s, filters])
  const recent = useMemo(() => recentRecords(s, filters), [s, filters])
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

      <div className="col-sm-12">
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
          <div className="col-md-4">
            <div className="card">
              <div className="card-header"><h4 className="card-title mb-0">Top 10 Pasien</h4></div>
              <div className="card-body">
                <ul className="patient-progress m-0 p-0 list-unstyled">
                  {top.map((item, i) => (
                    <li key={item.patient?.id ?? i} className="d-flex align-items-center gap-3 border-bottom mb-3 pb-3">
                      <h5 className="mb-0">{i + 1}.</h5>
                      <img src="/assets/img/patient.png" width="40" alt="Ikon Pasien" />
                      <h5 className="mb-0">{item.patient?.name}</h5>
                    </li>
                  ))}
                  {top.length === 0 && <li className="text-muted text-center">Belum ada data</li>}
                </ul>
              </div>
            </div>
          </div>
          <div className="col-md-8">
            <div className="card">
              <div className="card-header"><h4 className="card-title mb-0">Data Pasien 7 Hari Terakhir</h4></div>
              <div className="card-body">
                <DataTable columns={columns} data={recent} rowKey="id" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="col-md-6">
        <div className="card">
          <div className="card-header"><h1 className="text-center mb-0 h2">Grafik Usia</h1></div>
          <div className="card-body">
            <DonutChart labels={ages.map((a) => a.name)} series={ages.map((a) => a.value)} height={400} totalLabel="Jumlah Pasien" />
          </div>
        </div>
      </div>
      <div className="col-md-6">
        <div className="card">
          <div className="card-header"><h1 className="text-center mb-0 h2">Grafik Jenis Pasien</h1></div>
          <div className="card-body">
            <DonutChart labels={types.map((a) => a.name)} series={types.map((a) => a.value)} height={400} totalLabel="Jumlah Pasien" />
          </div>
        </div>
      </div>
    </div>
  )
}
