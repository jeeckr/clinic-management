// The original follow-up "show" route points at a view that does not exist; this page shows the saved follow-up results
// (blood sugar + ECG, plus the vital signs of an outpatient visit) in the same layout as the outpatient detail.
import { useMemo } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { SupportExam } from '@/components/doctor/ExamSummary.jsx'
import RecordHeader from '@/components/nurse/RecordHeader.jsx'
import { getMedicalRecordRelation, useClinicState } from '@/store/clinicStore.js'

export default function FollowUpDetailPage() {
  const { recordId } = useParams()
  const s = useClinicState()
  const rel = useMemo(() => getMedicalRecordRelation(s, recordId), [s, recordId])

  if (!rel) return <Navigate to="/perawat/pasien" replace />

  return (
    <div className="card">
      <RecordHeader title="Detail Pemeriksaan Tindakan Lanjut" patient={rel.patient} />
      <div className="card-body">
        <div className="d-flex flex-column gap-5 w-100">
          {rel.bloodSugar || rel.ecg || rel.vitalSign ? (
            <SupportExam rel={rel} careType={rel.medicalRecord.careType} />
          ) : (
            <p className="text-muted mb-0">Belum ada hasil pemeriksaan tindakan lanjut.</p>
          )}
          <div className="d-flex align-items-center justify-content-end gap-3">
            <Link to="/perawat/pasien" className="btn btn-secondary btn-lg rounded-pill">Kembali</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
