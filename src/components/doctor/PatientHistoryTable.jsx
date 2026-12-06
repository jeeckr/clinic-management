import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import DataTable from '@/components/DataTable.jsx'
import { CareTypeBadge } from '@/components/StatusBadge.jsx'
import { formatDayDate } from '@/components/nurse/DashboardParts.jsx'
import { recipeItems, useClinicState } from '@/store/clinicStore.js'

/** "Rekam Medik Pasien" table (finished visits). Props: records (patientHistory result), patientId (for the detail link). */
export default function PatientHistoryTable({ records, patientId }) {
  const s = useClinicState()
  const drugsOf = useMemo(() => {
    const map = {}
    records.forEach((r) => {
      map[r.id] = recipeItems(s, r.id).items.map((i) => i.name)
    })
    return map
  }, [s, records])

  const columns = [
    { key: 'date', header: 'Tanggal', accessor: (r) => formatDayDate(r.visitDate), sortValue: (r) => r.visitDate },
    { key: 'disease', header: 'Penyakit', headerClassName: 'text-center', className: 'text-center', accessor: (r) => r.disease?.name ?? '-' },
    {
      key: 'drugs',
      header: 'Resep Obat',
      sortable: false,
      accessor: (r) => (drugsOf[r.id] ?? []).join(' '),
      render: (r) =>
        drugsOf[r.id]?.length ? (
          <div className="d-flex flex-column gap-1">
            {drugsOf[r.id].map((name, i) => <span key={i}>{i + 1}. {name}</span>)}
          </div>
        ) : '-',
    },
    { key: 'diagnosis', header: 'Diagnosis', accessor: (r) => r.diagnosis?.diagnosis ?? '-' },
    { key: 'care', header: 'Rawat Jalan / IGD', headerClassName: 'text-center', className: 'text-center', accessor: (r) => r.careType, render: (r) => <CareTypeBadge type={r.careType} /> },
    {
      key: 'action',
      header: 'Aksi',
      sortable: false,
      searchable: false,
      headerClassName: 'text-center',
      className: 'text-center',
      render: (r) => (
        <Link to={`/dokter/pasien/${patientId}/rekam-medik/${r.id}`} className="btn btn-secondary rounded-2 px-3" title="Lihat Rekam Medik" aria-label="Lihat Rekam Medik">
          <i className="ri-eye-line text-white" style={{ fontSize: 18 }} />
        </Link>
      ),
    },
  ]

  return <DataTable columns={columns} data={records} rowKey="id" showNumber={false} searchPlaceholder="Cari rekam medik..." emptyText="Belum ada rekam medik." />
}
