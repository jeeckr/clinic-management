import { useState } from 'react'
import { monthKey } from '@/store/dates.js'
import { formatNumber } from '@/store/format.js'
import { notify } from '@/components/Toast.jsx'
import { downloadCsvFile } from '@/lib/csv.js'
import { REPORTS } from '@/lib/adminReports.js'
import { useClinicState } from '@/store/clinicStore.js'

/** Coloured counter card of the dashboard. */
export function Counter({ color, icon, value, label }) {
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

/** "Top 10 ..." card: numbered list with an illustration. `items` = [{ key, name }]. */
export function TopList({ title, image, alt, items }) {
  return (
    <div className="col-md-4">
      <div className="card">
        <div className="card-header"><h4 className="card-title mb-0">{title}</h4></div>
        <div className="card-body">
          <ul className="patient-progress m-0 p-0 list-unstyled">
            {items.map((item, i) => (
              <li key={item.key} className="d-flex align-items-center gap-3 border-bottom mb-3 pb-3">
                <h5 className="mb-0">{i + 1}.</h5>
                <img src={image} width="40" alt={alt} />
                <h5 className="mb-0">{item.name}</h5>
              </li>
            ))}
            {items.length === 0 && <li className="text-muted text-center">Belum ada data</li>}
          </ul>
        </div>
      </div>
    </div>
  )
}

/** "Cetak Laporan" card: month filter + 7 CSV exports built in the browser from the store. */
export function ReportCard() {
  const s = useClinicState()
  const [month, setMonth] = useState(monthKey())

  const run = (report) => {
    if (!month) {
      notify.warning('Filter tidak boleh kosong!', 'Export gagal!')
      return
    }
    const { filename, rows } = report.build(s, month)
    downloadCsvFile(filename, rows)
    notify.success(`${report.label} diunduh.`)
  }

  return (
    <div className="card">
      <div className="card-header d-flex flex-wrap align-items-center justify-content-between gap-2">
        <h4 className="card-title mb-0">Cetak Laporan</h4>
        <input type="month" className="form-control bg-white w-auto my-0" aria-label="Bulan laporan" value={month} onChange={(e) => setMonth(e.target.value)} />
      </div>
      <div className="card-body d-flex flex-column gap-3">
        {REPORTS.map((r) => (
          <div key={r.key} className="d-flex align-items-center justify-content-between gap-3">
            <h5 className="mb-0">{r.label}</h5>
            <button type="button" className="btn btn-success w-auto rounded-2 flex-shrink-0" onClick={() => run(r)}>
              <i className="ri-download-2-line me-1" />Export
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
