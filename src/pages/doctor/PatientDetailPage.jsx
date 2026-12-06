import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import EmptyState from '@/components/EmptyState.jsx'
import PageCard from '@/components/PageCard.jsx'
import PatientInfoCard from '@/components/PatientInfoCard.jsx'
import StatusBadge, { CareTypeBadge } from '@/components/StatusBadge.jsx'
import PatientHistoryTable from '@/components/doctor/PatientHistoryTable.jsx'
import { formatDayDate } from '@/components/nurse/DashboardParts.jsx'
import { patientById, patientHistory, recordsWithPatient, useClinicState } from '@/store/clinicStore.js'
import { CARE_TYPE, CHECK_STEP } from '@/store/constants.js'

/** Link target of a visit that still needs the doctor (or can be viewed). */
function visitLink(r) {
  const kind = r.careType === CARE_TYPE.IGD ? 'igd' : 'rawat-jalan'
  if (r.checkStep === CHECK_STEP.NURSE_DONE_IGD || r.checkStep === CHECK_STEP.NURSE_DONE_OUTPATIENT) return [`/dokter/${kind}/${r.id}/create`, 'Diagnosa']
  if (r.checkStep === CHECK_STEP.CHANGE_RECIPE) return [`/dokter/${kind}/ubah-resep/${r.id}`, 'Ubah Resep']
  if (r.checkStep >= CHECK_STEP.WAITING_PHARMACY) return [`/dokter/${kind}/${r.id}`, 'Lihat Detail']
  return null
}

export default function PatientDetailPage() {
  const { id } = useParams()
  const s = useClinicState()
  const patient = useMemo(() => patientById(s, id), [s, id])
  const history = useMemo(() => patientHistory(s, id), [s, id])
  const openVisits = useMemo(
    () => recordsWithPatient(s, { patientId: id, steps: [2, 3, 4, 5, 6] }),
    [s, id],
  )

  if (!patient) {
    return (
      <PageCard title="Detail Pasien">
        <EmptyState title="Pasien tidak ditemukan" action={<Link to="/dokter/pasien" className="btn btn-warning rounded-pill px-4">Kembali</Link>} />
      </PageCard>
    )
  }

  return (
    <div className="d-flex flex-column gap-4">
      <PatientInfoCard patient={patient} />

      {openVisits.length > 0 && (
        <PageCard title="Kunjungan Berjalan">
          <div className="d-flex flex-column gap-2">
            {openVisits.map((r) => {
              const link = visitLink(r)
              return (
                <div key={r.id} className="d-flex flex-wrap align-items-center justify-content-between gap-2 border rounded-3 p-3">
                  <div className="d-flex flex-wrap align-items-center gap-3">
                    <span className="fw-semibold">{formatDayDate(r.visitDate)}</span>
                    <CareTypeBadge type={r.careType} />
                    <StatusBadge step={r.checkStep} role="doctor" />
                  </div>
                  {link && <Link to={link[0]} className="btn btn-warning rounded-2 px-3">{link[1]}</Link>}
                </div>
              )
            })}
          </div>
        </PageCard>
      )}

      <PageCard title="Rekam Medik Pasien">
        <PatientHistoryTable records={history} patientId={patient.id} />
      </PageCard>

      <div className="d-flex justify-content-end">
        <Link to="/dokter/pasien" className="btn btn-warning btn-lg rounded-pill">Kembali</Link>
      </div>
    </div>
  )
}
