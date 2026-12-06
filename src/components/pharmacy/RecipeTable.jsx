import { Link } from 'react-router-dom'
import DataTable from '@/components/DataTable.jsx'
import StatusBadge, { CareTypeBadge } from '@/components/StatusBadge.jsx'
import { formatDate, formatTime } from '@/store/dates.js'
import { CHECK_STEP } from '@/store/constants.js'

/** Table of visits waiting for (step 6) or finished by (step 7) the pharmacy. records = pharmacyRecords(s). */
export default function RecipeTable({ records }) {
  const columns = [
    { key: 'rm', header: 'No. RM', className: 'fw-bolder', accessor: (r) => r.patient?.medicalNumber },
    { key: 'name', header: 'Nama Pasien', accessor: (r) => r.patient?.name },
    {
      key: 'date', header: 'Tanggal', accessor: (r) => `${formatDate(r.visitDate)} ${formatTime(r.visitDate)}`, sortValue: (r) => r.visitDate,
      render: (r) => <span className="text-nowrap">{formatDate(r.visitDate)}<small className="text-muted ms-1">{formatTime(r.visitDate)}</small></span>,
    },
    { key: 'disease', header: 'Penyakit', headerClassName: 'text-center', className: 'text-center', accessor: (r) => r.disease?.name ?? '-' },
    { key: 'diagnosis', header: 'Diagnosis', headerClassName: 'text-center', className: 'text-center', accessor: (r) => r.diagnosis?.diagnosis ?? '-' },
    { key: 'care', header: 'Rawat Jalan / IGD', headerClassName: 'text-center', className: 'text-center', accessor: (r) => r.careType, render: (r) => <CareTypeBadge type={r.careType} /> },
    { key: 'status', header: 'Status', headerClassName: 'text-center', className: 'text-center', accessor: (r) => (r.checkStep === CHECK_STEP.DONE ? 'Selesai' : 'Belum Diproses'), render: (r) => <StatusBadge step={r.checkStep} role="pharmacy" /> },
    {
      key: 'action', header: 'Aksi', headerClassName: 'text-center', className: 'text-center', sortable: false, searchable: false,
      render: (r) => {
        const pending = r.checkStep === CHECK_STEP.WAITING_PHARMACY
        return (
          <Link to={`/apoteker/resep-obat/${r.id}`} className={`btn ${pending ? 'btn-warning' : 'btn-secondary'} rounded-2 px-3`} title={pending ? 'Proses Resep' : 'Lihat Detail'}>
            <i className={`${pending ? 'ri-capsule-line' : 'ri-eye-line'} text-white`} style={{ fontSize: 18 }} />
          </Link>
        )
      },
    },
  ]
  return <DataTable columns={columns} data={records} rowKey="id" searchPlaceholder="Cari pasien / No. RM..." />
}
