// Original: pages/doctor/patient/detail-diagnosis-outpatient.blade.php (PatientController@detailDiagnosisOutpatient).
import { useMemo } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { getMedicalRecordRelation, useClinicState } from '@/store/clinicStore.js'
import { SupportExam } from '@/components/doctor/ExamSummary.jsx'
import VisitHeader from '@/components/doctor/recipe/VisitHeader.jsx'
import DiagnosisFields from '@/components/doctor/recipe/DiagnosisFields.jsx'
import RecordHistory from '@/components/doctor/recipe/RecordHistory.jsx'
import RecipeResult from '@/components/doctor/recipe/RecipeResult.jsx'

export default function OutpatientDetailPage() {
  const { recordId } = useParams()
  const s = useClinicState()
  const rel = useMemo(() => getMedicalRecordRelation(s, recordId), [s, recordId])

  if (!rel || rel.medicalRecord.careType !== 'Rawat Jalan') return <Navigate to="/dokter/pasien" replace />

  const values = {
    complaint: rel.diagnosis?.complaint ?? '',
    icdCodeId: rel.diagnosis?.icdCodeId ?? '',
    diseaseId: rel.medicalRecord.diseaseId ?? '',
    diagnosis: rel.diagnosis?.diagnosis ?? '',
  }
  const bind = (name) => ({ name, value: values[name], onChange: () => {} })

  return (
    <>
      <div className="card">
        <VisitHeader title="Detail Pemeriksaan Rawat Jalan" patient={rel.patient} />
        <div className="card-body">
          <div className="d-flex flex-column gap-5 w-100">
            <SupportExam rel={rel} careType="Rawat Jalan" showVitals />
            <DiagnosisFields title="Hasil Diagnosa & Keluhan" form={{ values, errors: {}, bind }} readOnly />
            <RecipeResult excludeRecordId={recordId} />
            <div className="d-flex align-items-center justify-content-end gap-3">
              <Link to="/dokter/pasien" className="btn btn-secondary btn-lg rounded-pill">Kembali</Link>
            </div>
          </div>
        </div>
      </div>
      <RecordHistory patientId={rel.patient.id} excludeRecordId={recordId} />
    </>
  )
}
