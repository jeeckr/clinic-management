import { useMemo } from 'react'
import { patientHistory, recipeItems, useClinicState } from '@/store/clinicStore.js'
import { formatDate } from '@/store/dates.js'
import DataTable from '@/components/DataTable.jsx'
import { CareTypeBadge } from '@/components/StatusBadge.jsx'

/** "Rekam Medik Pasien" card: finished visits of one patient (patientHistory). */
export default function PatientHistoryTable({ patientId }) {
  const s = useClinicState()
  const rows = useMemo(
    () => patientHistory(s, patientId).map((r) => ({ ...r, drugs: recipeItems(s, r.id).items })),
    [s, patientId],
  )
  const columns = [
    { key: 'visitDate', header: 'Tanggal', render: (r) => formatDate(r.visitDate), searchValue: (r) => formatDate(r.visitDate) },
    { key: 'disease', header: 'Penyakit', className: 'text-center', headerClassName: 'text-center', accessor: (r) => r.disease?.name ?? '-' },
    {
      key: 'drugs', header: 'Resep Obat', sortable: false, searchValue: (r) => r.drugs.map((d) => d.name).join(' '),
      render: (r) => (r.drugs.length ? (
        <div className="d-flex flex-column gap-1">{r.drugs.map((d, i) => <span key={`${d.kind}${d.id}`}>{i + 1}. {d.name}</span>)}</div>
      ) : '-'),
    },
    { key: 'diagnosis', header: 'Diagnosis', accessor: (r) => r.diagnosis?.diagnosis ?? '-' },
    { key: 'careType', header: 'Rawat Jalan / IGD', className: 'text-center', headerClassName: 'text-center', render: (r) => <CareTypeBadge type={r.careType} /> },
  ]
  return (
    <div className="card">
      <div className="card-header"><h4 className="card-title mb-0">Rekam Medik Pasien</h4></div>
      <div className="card-body">
        <DataTable columns={columns} data={rows} showNumber={false} emptyText="Belum ada riwayat pemeriksaan." />
      </div>
    </div>
  )
}
