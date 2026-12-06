import { useMemo } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { SupportExam } from '@/components/doctor/ExamSummary.jsx'
import RecordHeader from '@/components/nurse/RecordHeader.jsx'
import { getMedicalRecordRelation, useClinicState } from '@/store/clinicStore.js'

export default function OutpatientDetailPage() {
  const { recordId } = useParams()
  const s = useClinicState()
  const rel = useMemo(() => getMedicalRecordRelation(s, recordId), [s, recordId])

  if (!rel) return <Navigate to="/perawat/pasien" replace />

  return (
    <div className="card">
      <RecordHeader title="Detail Pemeriksaan Rawat Jalan" patient={rel.patient} />
      <div className="card-body">
        <div className="d-flex flex-column gap-5 w-100">
          <SupportExam rel={rel} careType="Rawat Jalan" showVitals />
          <div className="d-flex align-items-center justify-content-end gap-3">
            <Link to="/perawat/pasien" className="btn btn-secondary btn-lg rounded-pill">Kembali</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
