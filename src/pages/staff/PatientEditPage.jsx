import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { byId, employeeOfPatient, patientToForm, useClinicState } from '@/store/clinicStore.js'
import PatientForm from '@/components/staff/PatientForm.jsx'
import EmptyState from '@/components/EmptyState.jsx'

export default function PatientEditPage() {
  const { id } = useParams()
  const s = useClinicState()
  const patient = useMemo(() => byId(s.patients, id), [s, id])
  // The form keeps its own state, so it is mounted once with the values loaded from the store.
  const initial = useMemo(() => {
    if (!patient) return null
    const employee = employeeOfPatient(s, patient)
    return { ...patientToForm(patient), employeeSelect: employee ? String(employee.id) : '' }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patient?.id])

  if (!patient) {
    return (
      <div className="card"><div className="card-body">
        <EmptyState title="Pasien tidak ditemukan" action={<Link to="/staff/pasien" className="btn btn-primary btn-sm">Kembali</Link>} />
      </div></div>
    )
  }
  return <PatientForm key={patient.id} mode="edit" patientId={patient.id} initial={initial} />
}
