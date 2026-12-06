// "Rekam Medik Pasien" card: finished visits of a patient. Props: patientId, excludeRecordId (optional).
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { patientHistory, recipeItems, useClinicState } from '@/store/clinicStore.js'
import { formatDate } from '@/store/dates.js'
import DataTable from '@/components/DataTable.jsx'
import PageCard from '@/components/PageCard.jsx'
import { CareTypeBadge } from '@/components/StatusBadge.jsx'

export default function RecordHistory({ patientId, excludeRecordId }) {
  const s = useClinicState()
  const rows = useMemo(
    () => patientHistory(s, patientId, excludeRecordId).map((r) => ({ ...r, drugs: recipeItems(s, r.id).items })),
    [s, patientId, excludeRecordId],
  )
  const columns = [
    { key: 'visitDate', header: 'Tanggal', accessor: (r) => r.visitDate, render: (r) => formatDate(r.visitDate) },
    { key: 'disease', header: 'Penyakit', accessor: (r) => r.disease?.name ?? '-', className: 'text-center', headerClassName: 'text-center' },
    {
      key: 'drugs', header: 'Resep Obat', accessor: (r) => r.drugs.map((d) => d.name).join(' '),
      render: (r) => (r.drugs.length ? <div className="d-flex flex-column gap-1">{r.drugs.map((d, i) => <span key={`${d.kind}-${d.id}`}>{i + 1}. {d.name}</span>)}</div> : '-'),
    },
    { key: 'diagnosis', header: 'Diagnosis', accessor: (r) => r.diagnosis?.diagnosis ?? '-' },
    { key: 'careType', header: 'Rawat Jalan / IGD', className: 'text-center', headerClassName: 'text-center', render: (r) => <CareTypeBadge type={r.careType} /> },
    {
      key: 'actions', header: 'Aksi', sortable: false, className: 'text-center', headerClassName: 'text-center',
      render: (r) => (
        <Link to={`/dokter/pasien/${patientId}/rekam-medik/${r.id}`} target="_blank" className="btn btn-secondary rounded-2 px-3" aria-label="Lihat rekam medik">
          <i className="ri-eye-line text-white" style={{ fontSize: 18 }} />
        </Link>
      ),
    },
  ]
  return (
    <PageCard title="Rekam Medik Pasien">
      <DataTable columns={columns} data={rows} initialSort={{ key: 'visitDate', dir: 'desc' }} searchPlaceholder="Cari rekam medik..." />
    </PageCard>
  )
}
