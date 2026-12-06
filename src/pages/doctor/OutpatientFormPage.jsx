// Original: pages/doctor/patient/create-diagnosis-outpatient.blade.php (PatientController@createDiagnosisOutpatient / storeDiagnosis).
import { useMemo } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { actions, getMedicalRecordRelation, recipeItems, useClinicState } from '@/store/clinicStore.js'
import { CHECK_STEP } from '@/store/constants.js'
import { notify, notifyResult } from '@/components/Toast.jsx'
import useForm from '@/hooks/useForm.js'
import { OutpatientVitals } from '@/components/doctor/ExamSummary.jsx'
import VisitHeader from '@/components/doctor/recipe/VisitHeader.jsx'
import DiagnosisFields from '@/components/doctor/recipe/DiagnosisFields.jsx'
import RecordHistory from '@/components/doctor/recipe/RecordHistory.jsx'
import RecipeEditor from '@/components/doctor/recipe/RecipeEditor.jsx'

export default function OutpatientFormPage() {
  const { recordId } = useParams()
  const navigate = useNavigate()
  const s = useClinicState()
  const rel = useMemo(() => getMedicalRecordRelation(s, recordId), [s, recordId])
  const form = useForm({ complaint: '', icdCodeId: '', diseaseId: '', diagnosis: '' })
  const { values, setErrors } = form

  if (!rel || rel.medicalRecord.careType !== 'Rawat Jalan' || rel.medicalRecord.checkStep !== CHECK_STEP.NURSE_DONE_OUTPATIENT) {
    return <Navigate to="/dokter/pasien" replace />
  }

  const submit = (checkStep) => {
    const missing = ['complaint', 'icdCodeId', 'diseaseId', 'diagnosis'].filter((k) => !String(values[k] ?? '').trim())
    if (missing.length) {
      setErrors(Object.fromEntries(missing.map((k) => [k, 'Wajib diisi.'])))
      notify.warning('Tolong lengkapi semua field yang tersedia!', 'Gagal')
      return
    }
    if (recipeItems(s, recordId).items.length === 0) {
      notify.warning('Anda belum membuat resep obat!', 'Gagal')
      return
    }
    const res = actions.saveDiagnosis(recordId, { ...values, checkStep })
    if (!res.ok && res.errors) setErrors(res.errors)
    if (notifyResult(res, 'Data berhasil disimpan!')) navigate('/dokter/pasien')
  }

  return (
    <>
      <form className="card" onSubmit={(e) => e.preventDefault()} noValidate>
        <VisitHeader title="Pemeriksaan Rawat Jalan" patient={rel.patient} />
        <div className="card-body">
          <div className="d-flex flex-column gap-5 w-100">
            <OutpatientVitals vitalSign={rel.vitalSign} />
            <DiagnosisFields form={form} />
            <RecipeEditor excludeRecordId={recordId} />
            <div className="d-flex align-items-center justify-content-end gap-3 flex-wrap">
              <Link to="/dokter/pasien" className="btn btn-secondary btn-lg rounded-pill">Kembali</Link>
              <button type="button" className="btn btn-warning btn-lg rounded-pill" onClick={() => submit(CHECK_STEP.FOLLOW_UP)}>Tindakan Lanjut</button>
              <button type="button" className="btn btn-success btn-lg rounded-pill" onClick={() => submit(CHECK_STEP.WAITING_PHARMACY)}>Selesai</button>
            </div>
          </div>
        </div>
      </form>
      <RecordHistory patientId={rel.patient.id} excludeRecordId={recordId} />
    </>
  )
}
