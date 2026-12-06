// Doctor: read-only detail of an IGD visit (original detail-diagnosis-igd). Steps 4-7.
import { Link, Navigate, useParams } from 'react-router-dom'
import useForm from '@/hooks/useForm.js'
import { IgdAssessment, SupportExam } from '@/components/doctor/ExamSummary.jsx'
import DiagnosisFields from '@/components/doctor/recipe/DiagnosisFields.jsx'
import RecipeResult from '@/components/doctor/recipe/RecipeResult.jsx'
import RecordHistory from '@/components/doctor/recipe/RecordHistory.jsx'
import VisitHeader from '@/components/doctor/recipe/VisitHeader.jsx'
import useRecipeGuard from '@/components/doctor/recipe/useRecipeGuard.js'

export default function IgdDetailPage() {
  const { recordId } = useParams()
  const { s, rel, status } = useRecipeGuard(recordId, [4, 5, 6, 7], 'IGD')
  const form = useForm({
    complaint: rel?.diagnosis?.complaint ?? '',
    icdCodeId: rel?.diagnosis?.icdCodeId ?? '',
    diseaseId: rel?.medicalRecord.diseaseId ?? '',
    diagnosis: rel?.diagnosis?.diagnosis ?? '',
  })

  if (status !== 'ok') return <Navigate to="/dokter/pasien" replace />

  return (
    <>
      <div className="card">
        <VisitHeader title="Detail Pemeriksaan IGD" patient={rel.patient} />
        <div className="card-body">
          <div className="d-flex flex-column gap-5 w-100">
            <IgdAssessment rel={rel} s={s} />
            <SupportExam rel={rel} careType="IGD" />
            <DiagnosisFields form={form} readOnly title="Hasil Diagnosa & Keluhan" />
            <RecipeResult recordId={recordId} />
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
