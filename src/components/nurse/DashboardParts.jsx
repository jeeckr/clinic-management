import { useState } from 'react'
import DataTable from '@/components/DataTable.jsx'
import EmptyState from '@/components/EmptyState.jsx'
import { CareTypeBadge } from '@/components/StatusBadge.jsx'
import { formatDate } from '@/store/dates.js'

const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']

/** "Senin, 06 Desember 2026" (original translatedFormat('l, d F Y')). */
export const formatDayDate = (v) => {
  const d = new Date(v)
  return Number.isNaN(d.getTime()) ? '-' : `${DAYS[d.getDay()]}, ${formatDate(v)}`
}

/** "Periode [date] - [date] [Filter]" form of the role dashboards. onApply({ startDate, endDate }). */
export function PeriodFilter({ onApply }) {
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [error, setError] = useState('')
  const submit = (e) => {
    e.preventDefault()
    if (start && end && end < start) {
      setError('Tanggal akhir harus sama atau setelah tanggal mulai.')
      return
    }
    setError('')
    onApply({ startDate: start || undefined, endDate: end || undefined })
  }
  return (
    <form onSubmit={submit} className="d-flex flex-wrap align-items-center justify-content-md-end gap-2 gap-md-3">
      <h4 className="mb-0">Periode</h4>
      <input type="date" className="form-control bg-white w-auto" aria-label="Tanggal mulai" value={start} onChange={(e) => setStart(e.target.value)} />
      <h4 className="mb-0">-</h4>
      <input type="date" className="form-control bg-white w-auto" aria-label="Tanggal akhir" value={end} onChange={(e) => setEnd(e.target.value)} />
      <button type="submit" className="btn btn-primary rounded-2 px-4">Filter</button>
      {error && <div className="invalid-feedback d-block text-md-end">{error}</div>}
    </form>
  )
}

const TodayCard = ({ color, icon, value, title }) => (
  <div className="col-md-6 col-lg-4">
    <div className={`card bg-${color}-subtle`}>
      <div className="card-body">
        <div className="d-flex align-items-center justify-content-between gap-2">
          <div className={`rounded-circle card-icon bg-${color} flex-shrink-0`}><i className={`${icon} text-white`} /></div>
          <div className="text-end">
            <h2 className={`mb-0 text-${color}`}><span className="counter display-6 fw-semibold">{value}</span></h2>
            <h5 className={`text-${color} mb-0`}>{title}</h5>
          </div>
        </div>
      </div>
    </div>
  </div>
)

/** The three "today" counters (Total / Rawat Jalan / IGD). totals = visitTotals(s). */
export function TodayCards({ totals }) {
  const today = formatDate(new Date())
  return (
    <div className="row">
      <TodayCard color="warning" icon="ri-women-fill" value={totals.today} title={`Total Pasien (${today})`} />
      <TodayCard color="primary" icon="ri-user-fill" value={totals.outpatientToday} title={`Pasien Rawat Jalan (${today})`} />
      <TodayCard color="danger" icon="ri-group-fill" value={totals.igdToday} title={`Pasien IGD (${today})`} />
    </div>
  )
}

/** "Top 10 ..." numbered list with an illustration. items: [{ key, name }]. */
export function RankCard({ title, items, image, alt }) {
  return (
    <div className="card h-100">
      <div className="card-header"><h4 className="card-title mb-0">{title}</h4></div>
      <div className="card-body">
        {items.length === 0 ? (
          <EmptyState title="Belum ada data" />
        ) : (
          <ul className="patient-progress m-0 p-0 list-unstyled">
            {items.map((item, i) => (
              <li key={item.key} className="border-bottom mb-3 pb-3 d-flex align-items-center gap-3">
                <h5 className="mb-0">{i + 1}.</h5>
                <img src={image} width="40" alt={alt} />
                <h5 className="mb-0 text-break">{item.name}</h5>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

/** "Data Pasien 7 Hari Terakhir" table. records = recentRecords(s, filters). */
export function RecentVisitsCard({ records }) {
  const columns = [
    { key: 'name', header: 'Nama Pasien', accessor: (r) => r.patient?.name },
    { key: 'care', header: 'Rawat Jalan / IGD', headerClassName: 'text-center', className: 'text-center', accessor: (r) => r.careType, render: (r) => <CareTypeBadge type={r.careType} /> },
    { key: 'date', header: 'Tanggal', headerClassName: 'text-center', className: 'text-center', accessor: (r) => formatDayDate(r.visitDate), sortValue: (r) => r.visitDate },
  ]
  return (
    <div className="card h-100">
      <div className="card-header"><h4 className="card-title mb-0">Data Pasien 7 Hari Terakhir</h4></div>
      <div className="card-body">
        <DataTable columns={columns} data={records} rowKey="id" initialPageSize={10} />
      </div>
    </div>
  )
}
