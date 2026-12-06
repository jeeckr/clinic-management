// Doctor: diagnosis form of an IGD visit (original create-diagnosis-igd). Step 2 only.
// Nurse examination (read only) + diagnosis + prescription; save -> step 4 (Tindakan Lanjut) or step 6 (Selesai).
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { actions, recipeItems } from '@/store/clinicStore.js'
import useForm from '@/hooks/useForm.js'
import { notify, notifyResult } from '@/components/Toast.jsx'
import { IgdAssessment } from '@/components/doctor/ExamSummary.jsx'
import DiagnosisFields from '@/components/doctor/recipe/DiagnosisFields.jsx'
import RecipeEditor from '@/components/doctor/recipe/RecipeEditor.jsx'
import RecordHistory from '@/components/doctor/recipe/RecordHistory.jsx'
import VisitHeader from '@/components/doctor/recipe/VisitHeader.jsx'
import useRecipeGuard from '@/components/doctor/recipe/useRecipeGuard.js'
import { CHECK_STEP } from '@/store/constants.js'

const EMPTY = { complaint: '', icdCodeId: '', diseaseId: '', diagnosis: '' }

export default function IgdFormPage() {
  const { recordId } = useParams()
  const navigate = useNavigate()
  const { s, rel, status } = useRecipeGuard(recordId, [CHECK_STEP.NURSE_DONE_IGD], 'IGD')
  const form = useForm(EMPTY)

  if (status !== 'ok') return <Navigate to="/dokter/pasien" replace />

  const submit = (checkStep) => {
    if (recipeItems(s, recordId).items.length === 0) {
      notify.warning('Anda belum membuat resep obat!', 'Gagal')
      return
    }
    const res = actions.saveDiagnosis(recordId, { ...form.values, checkStep })
    if (notifyResult(res, 'Data berhasil disimpan!')) navigate('/dokter/pasien')
    else {
      form.setErrors(res.errors || {})
      if (res.errors?.complaint || res.errors?.icdCodeId || res.errors?.diseaseId || res.errors?.diagnosis) notify.warning('Tolong lengkapi semua field yang tersedia!', 'Gagal')
    }
  }

  return (
    <>
      <div className="card">
        <VisitHeader title="Pemeriksaan IGD" patient={rel.patient} />
        <div className="card-body">
          <div className="d-flex flex-column gap-5 w-100">
            <IgdAssessment rel={rel} s={s} />
            <DiagnosisFields form={form} />
            <RecipeEditor recordId={recordId} />
            <div className="d-flex align-items-center justify-content-end gap-3 flex-wrap">
              <Link to="/dokter/pasien" className="btn btn-secondary btn-lg rounded-pill">Kembali</Link>
              <button type="button" className="btn btn-warning btn-lg rounded-pill" onClick={() => submit(CHECK_STEP.FOLLOW_UP)}>Tindakan Lanjut</button>
              <button type="button" className="btn btn-success btn-lg rounded-pill" onClick={() => submit(CHECK_STEP.WAITING_PHARMACY)}>Selesai</button>
            </div>
          </div>
        </div>
      </div>
      <RecordHistory patientId={rel.patient.id} excludeRecordId={recordId} />
    </>
  )
}
