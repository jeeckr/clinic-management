import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import DataTable from '@/components/DataTable.jsx'
import PageCard from '@/components/PageCard.jsx'
import StatusBadge, { CareTypeBadge } from '@/components/StatusBadge.jsx'
import { formatDayDate } from '@/components/nurse/DashboardParts.jsx'
import { recordsWithPatient, useClinicState } from '@/store/clinicStore.js'
import { CARE_TYPE, CHECK_STEP } from '@/store/constants.js'
import { formatTime } from '@/store/dates.js'

// Visits the doctor can see (original getAllMedicalRecord([2..7])).
const STEPS = [2, 3, 4, 5, 6, 7]

const ActionLink = ({ to, variant, icon, title }) => (
  <Link to={to} className={`btn btn-${variant} rounded-2 px-3`} title={title} aria-label={title}>
    <i className={`${icon} text-white`} style={{ fontSize: 18 }} />
  </Link>
)

/** Doctor action per step: diagnose (2/3), change recipe (5), view (6/7), none (1/4 are not shown or wait for the nurse). */
function RowAction({ record }) {
  const igd = record.careType === CARE_TYPE.IGD
  const kind = igd ? 'igd' : 'rawat-jalan'
  switch (record.checkStep) {
    case CHECK_STEP.NURSE_DONE_IGD:
    case CHECK_STEP.NURSE_DONE_OUTPATIENT:
      return <ActionLink to={`/dokter/${kind}/${record.id}/create`} variant="warning" icon="ri-microscope-line" title="Diagnosa Pasien" />
    case CHECK_STEP.CHANGE_RECIPE:
      return <ActionLink to={`/dokter/${kind}/ubah-resep/${record.id}`} variant="warning" icon="ri-microscope-line" title="Ubah Resep" />
    case CHECK_STEP.WAITING_PHARMACY:
    case CHECK_STEP.DONE:
      return <ActionLink to={`/dokter/${kind}/${record.id}`} variant="secondary" icon="ri-eye-line" title="Lihat Detail" />
    default:
      return null
  }
}

export default function PatientListPage() {
  const s = useClinicState()
  const records = useMemo(() => recordsWithPatient(s, { steps: STEPS }), [s])

  const columns = [
    { key: 'rm', header: 'No. RM', accessor: (r) => r.patient?.medicalNumber, render: (r) => <span className="fw-bolder">{r.patient?.medicalNumber}</span> },
    {
      key: 'name',
      header: 'Nama Pasien',
      accessor: (r) => r.patient?.name,
      render: (r) => <Link to={`/dokter/pasien/${r.patientId}`} className="text-body" title="Lihat riwayat pasien">{r.patient?.name}</Link>,
    },
    { key: 'date', header: 'Tanggal', accessor: (r) => formatDayDate(r.visitDate), sortValue: (r) => r.visitDate },
    { key: 'time', header: 'Jam', headerClassName: 'text-center', className: 'text-center', accessor: (r) => formatTime(r.visitDate) },
    { key: 'care', header: 'Rawat Jalan / IGD', headerClassName: 'text-center', className: 'text-center', accessor: (r) => r.careType, render: (r) => <CareTypeBadge type={r.careType} /> },
    { key: 'status', header: 'Status', headerClassName: 'text-center', className: 'text-center', accessor: (r) => r.checkStep, searchValue: () => '', render: (r) => <StatusBadge step={r.checkStep} role="doctor" /> },
    { key: 'action', header: 'Aksi', sortable: false, searchable: false, headerClassName: 'text-center', className: 'text-center', render: (r) => <RowAction record={r} /> },
  ]

  return (
    <PageCard title="Data Pasien">
      <DataTable columns={columns} data={records} rowKey="id" searchPlaceholder="Cari nama / No. RM..." />
    </PageCard>
  )
}
