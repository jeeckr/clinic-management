import { useMemo } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { actions, employeeOfPatient, patientWithRelations, useClinicState } from '@/store/clinicStore.js'
import { notifyResult } from '@/components/Toast.jsx'
import EmptyState from '@/components/EmptyState.jsx'
import StatusBadge from '@/components/StatusBadge.jsx'
import PatientReadonlyInfo from '@/components/staff/PatientReadonlyInfo.jsx'
import PatientHistoryTable from '@/components/staff/PatientHistoryTable.jsx'

export default function PatientDetailPage() {
  const { id } = useParams()
  const s = useClinicState()
  const navigate = useNavigate()
  const data = useMemo(() => patientWithRelations(s, id), [s, id])

  if (!data) {
    return (
      <div className="card"><div className="card-body">
        <EmptyState title="Pasien tidak ditemukan" action={<Link to="/staff/pasien" className="btn btn-primary btn-sm">Kembali</Link>} />
      </div></div>
    )
  }
  const { patient, openRecord } = data
  const employee = employeeOfPatient(s, patient)

  const register = (careType) => {
    if (notifyResult(actions.registerVisit(patient.id, careType), `Pasien Berhasil Didaftarkan (${careType})!`)) navigate('/staff/pasien')
  }

  return (
    <>
      <div className="card">
        <div className="card-header py-3 d-flex flex-wrap align-items-center gap-3">
          <h3 className="mb-0" style={{ fontSize: 20 }}>No. RM</h3>
          <span>:</span>
          <div className="fw-bold" style={{ fontSize: 20 }}>{patient.medicalNumber}</div>
          {openRecord && (
            <div className="ms-md-auto d-flex align-items-center gap-2">
              <span className="text-muted">Kunjungan aktif:</span>
              <StatusBadge step={openRecord.checkStep} role="general" />
            </div>
          )}
        </div>
        <div className="card-body">
          <div className="border rounded-3 p-3 p-md-5 pt-4">
            <div className="border-bottom mb-3 pb-1"><h2 className="fw-bolder">Informasi Pasien</h2></div>
            <PatientReadonlyInfo patient={patient} employee={employee} />
            {openRecord && (
              <div className="alert alert-warning mt-2" role="alert">
                Pasien masih memiliki kunjungan yang belum selesai ({openRecord.careType}), pendaftaran berobat baru dinonaktifkan.
              </div>
            )}
            <div className="d-flex flex-wrap align-items-center justify-content-end gap-3 mt-2">
              <Link to="/staff/pasien" className="btn btn-secondary btn-lg rounded-pill">Kembali</Link>
              <button type="button" className="btn btn-danger btn-lg rounded-pill" disabled={!!openRecord} onClick={() => register('IGD')}>Daftar IGD</button>
              <button type="button" className="btn btn-primary btn-lg rounded-pill" disabled={!!openRecord} onClick={() => register('Rawat Jalan')}>Daftar Rawat Jalan</button>
            </div>
          </div>
        </div>
      </div>
      <PatientHistoryTable patientId={patient.id} />
    </>
  )
}
