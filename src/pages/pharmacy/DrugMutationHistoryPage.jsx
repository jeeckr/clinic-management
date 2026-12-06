import { useMemo, useState } from 'react'
import DataTable from '@/components/DataTable.jsx'
import PageCard from '@/components/PageCard.jsx'
import { formatDayDate } from '@/components/nurse/DashboardParts.jsx'
import { drugMutationHistory, useClinicState } from '@/store/clinicStore.js'
import { formatRupiah } from '@/store/format.js'

const TYPES = {
  in: ['Masuk', 'success'],
  out: ['Keluar', 'danger'],
  adjust: ['Penyesuaian', 'warning'],
}

export default function DrugMutationHistoryPage() {
  const s = useClinicState()
  const [type, setType] = useState('')
  const [drugId, setDrugId] = useState('')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')

  const rows = useMemo(
    () => drugMutationHistory(s, { type, drugId }).filter((m) => (!start || m.date.slice(0, 10) >= start) && (!end || m.date.slice(0, 10) <= end)),
    [s, type, drugId, start, end],
  )
  const drugs = useMemo(() => [...s.drugs].sort((a, b) => a.name.localeCompare(b.name)), [s.drugs])

  const columns = [
    { key: 'patient', header: 'Nama Pasien', accessor: (m) => m.patientName ?? '-' },
    { key: 'date', header: 'Tanggal', accessor: (m) => formatDayDate(m.date), sortValue: (m) => m.date },
    { key: 'drug', header: 'Nama Obat', accessor: (m) => m.drugName },
    {
      key: 'type', header: 'Jenis', headerClassName: 'text-center', className: 'text-center', accessor: (m) => TYPES[m.type]?.[0] ?? m.type,
      render: (m) => <span className={`badge bg-${TYPES[m.type]?.[1] ?? 'secondary'} rounded px-3 py-2 fw-normal`}>{TYPES[m.type]?.[0] ?? m.type}</span>,
    },
    { key: 'qty', header: 'Jumlah', headerClassName: 'text-center', className: 'text-center', accessor: (m) => m.quantity, render: (m) => `${m.quantity} ${m.unit}`.trim() },
    { key: 'price', header: 'Harga Per Item', className: 'text-nowrap', accessor: (m) => m.price, render: (m) => formatRupiah(m.price) },
    {
      key: 'total', header: 'Harga Total', className: 'text-nowrap', accessor: (m) => m.price * m.quantity,
      render: (m) => (m.type === 'out' ? formatRupiah(m.price * m.quantity) : '-'),
    },
    { key: 'note', header: 'Catatan', accessor: (m) => m.note || '-' },
  ]

  const reset = () => { setType(''); setDrugId(''); setStart(''); setEnd('') }

  return (
    <PageCard title="Histori Mutasi Obat">
      <div className="row g-2 align-items-end mb-3">
        <div className="col-6 col-md-2">
          <label className="form-label mb-1" htmlFor="mut-type">Jenis</label>
          <select id="mut-type" className="form-select" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">Semua</option>
            {Object.entries(TYPES).map(([k, [label]]) => <option key={k} value={k}>{label}</option>)}
          </select>
        </div>
        <div className="col-6 col-md-3">
          <label className="form-label mb-1" htmlFor="mut-drug">Obat</label>
          <select id="mut-drug" className="form-select" value={drugId} onChange={(e) => setDrugId(e.target.value)}>
            <option value="">Semua obat</option>
            {drugs.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </div>
        <div className="col-6 col-md-2">
          <label className="form-label mb-1" htmlFor="mut-start">Dari tanggal</label>
          <input id="mut-start" type="date" className="form-control" value={start} onChange={(e) => setStart(e.target.value)} />
        </div>
        <div className="col-6 col-md-2">
          <label className="form-label mb-1" htmlFor="mut-end">Sampai tanggal</label>
          <input id="mut-end" type="date" className="form-control" value={end} onChange={(e) => setEnd(e.target.value)} />
        </div>
        <div className="col-12 col-md-auto">
          <button type="button" className="btn btn-outline-secondary" onClick={reset}>Reset Filter</button>
        </div>
      </div>
      <DataTable columns={columns} data={rows} rowKey="id" searchPlaceholder="Cari pasien / obat..." />
    </PageCard>
  )
}
