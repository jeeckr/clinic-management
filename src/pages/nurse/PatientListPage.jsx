import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import DataTable from '@/components/DataTable.jsx'
import PageCard from '@/components/PageCard.jsx'
import StatusBadge, { CareTypeBadge } from '@/components/StatusBadge.jsx'
import { recordsWithPatient, useClinicState } from '@/store/clinicStore.js'
import { CARE_TYPE, CHECK_STEP } from '@/store/constants.js'
import { formatTime } from '@/store/dates.js'
import { formatDayDate } from '@/components/nurse/DashboardParts.jsx'

const BASE = '/perawat/pasien'

/** Action button of a visit for the nurse: examine (step 1), follow-up (step 4), view (2/3/6/7), none (5). */
function RowAction({ record }) {
  const igd = record.careType === CARE_TYPE.IGD
  const step = record.checkStep
  if (step === CHECK_STEP.REGISTERED) {
    return (
      <Link to={`${BASE}/${igd ? 'igd' : 'rawat-jalan'}/${record.id}/create`} className="btn btn-warning rounded-2 px-3" title="Periksa Pasien" aria-label="Periksa Pasien">
        <i className="ri-microscope-line text-white" style={{ fontSize: 18 }} />
      </Link>
    )
  }
  if (step === CHECK_STEP.FOLLOW_UP) {
    return (
      <Link to={`${BASE}/tindakan-lanjutan/${record.id}/create`} className="btn btn-warning rounded-2 px-3" title="Tindakan Lanjut" aria-label="Tindakan Lanjut">
        <i className="ri-microscope-line text-white" style={{ fontSize: 18 }} />
      </Link>
    )
  }
  if (step === CHECK_STEP.CHANGE_RECIPE) return null
  return (
    <Link to={`${BASE}/${igd ? 'igd' : 'rawat-jalan'}/${record.id}`} className="btn btn-secondary rounded-2 px-3" title="Lihat Detail" aria-label="Lihat Detail">
      <i className="ri-eye-line text-white" style={{ fontSize: 18 }} />
    </Link>
  )
}

export default function PatientListPage() {
  const s = useClinicState()
  const records = useMemo(() => recordsWithPatient(s), [s])

  const columns = [
    { key: 'rm', header: 'No. RM', accessor: (r) => r.patient?.medicalNumber, render: (r) => <span className="fw-bolder">{r.patient?.medicalNumber}</span> },
    { key: 'name', header: 'Nama Pasien', accessor: (r) => r.patient?.name },
    { key: 'date', header: 'Tanggal', accessor: (r) => formatDayDate(r.visitDate), sortValue: (r) => r.visitDate },
    { key: 'time', header: 'Jam', headerClassName: 'text-center', className: 'text-center', accessor: (r) => formatTime(r.visitDate) },
    { key: 'care', header: 'Rawat Jalan / IGD', headerClassName: 'text-center', className: 'text-center', accessor: (r) => r.careType, render: (r) => <CareTypeBadge type={r.careType} /> },
    { key: 'status', header: 'Status', headerClassName: 'text-center', className: 'text-center', accessor: (r) => r.checkStep, searchValue: () => '', render: (r) => <StatusBadge step={r.checkStep} role="nurse" /> },
    { key: 'action', header: 'Aksi', sortable: false, searchable: false, headerClassName: 'text-center', className: 'text-center', render: (r) => <RowAction record={r} /> },
  ]

  return (
    <PageCard title="Data Pasien">
      <DataTable columns={columns} data={records} rowKey="id" searchPlaceholder="Cari nama / No. RM..." />
    </PageCard>
  )
}
