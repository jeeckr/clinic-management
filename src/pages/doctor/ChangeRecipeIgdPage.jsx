// Doctor: change diagnosis / prescription of an IGD visit after the follow-up action (original create-change-receipt-igd). Step 5 only -> 6.
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { actions, recipeItems } from '@/store/clinicStore.js'
import useForm from '@/hooks/useForm.js'
import { notify, notifyResult } from '@/components/Toast.jsx'
import { IgdAssessment, SupportExam } from '@/components/doctor/ExamSummary.jsx'
import DiagnosisFields from '@/components/doctor/recipe/DiagnosisFields.jsx'
import RecipeEditor from '@/components/doctor/recipe/RecipeEditor.jsx'
import RecordHistory from '@/components/doctor/recipe/RecordHistory.jsx'
import VisitHeader from '@/components/doctor/recipe/VisitHeader.jsx'
import useRecipeGuard from '@/components/doctor/recipe/useRecipeGuard.js'
import { CHECK_STEP } from '@/store/constants.js'

export default function ChangeRecipeIgdPage() {
  const { recordId } = useParams()
  const navigate = useNavigate()
  const { s, rel, status } = useRecipeGuard(recordId, [CHECK_STEP.CHANGE_RECIPE], 'IGD')
  const form = useForm({
    complaint: rel?.diagnosis?.complaint ?? '',
    icdCodeId: rel?.diagnosis?.icdCodeId ?? '',
    diseaseId: rel?.medicalRecord.diseaseId ?? '',
    diagnosis: rel?.diagnosis?.diagnosis ?? '',
  })

  if (status !== 'ok') return <Navigate to="/dokter/pasien" replace />

  const submit = () => {
    const errors = {}
    ;[['complaint', 'Keluhan'], ['icdCodeId', 'Kode ICD'], ['diseaseId', 'Penyakit'], ['diagnosis', 'Diagnosa']].forEach(([k, label]) => {
      if (String(form.values[k] ?? '').trim() === '') errors[k] = `${label} harus diisi.`
    })
    if (Object.keys(errors).length) {
      form.setErrors(errors)
      notify.warning('Tolong lengkapi semua field yang tersedia!', 'Gagal')
      return
    }
    if (recipeItems(s, recordId).items.length === 0) {
      notify.warning('Anda belum membuat resep obat!', 'Gagal')
      return
    }
    const res = actions.changeRecipe(recordId, form.values)
    if (notifyResult(res, 'Data berhasil disimpan!')) navigate('/dokter/pasien')
  }

  return (
    <>
      <div className="card">
        <VisitHeader title="Perubahan Resep Obat - IGD" patient={rel.patient} />
        <div className="card-body">
          <div className="d-flex flex-column gap-5 w-100">
            <IgdAssessment rel={rel} s={s} />
            <SupportExam rel={rel} careType="IGD" />
            <DiagnosisFields form={form} />
            <RecipeEditor recordId={recordId} />
            <div className="d-flex align-items-center justify-content-end gap-3">
              <Link to="/dokter/pasien" className="btn btn-secondary btn-lg rounded-pill">Kembali</Link>
              <button type="button" className="btn btn-success btn-lg rounded-pill" onClick={submit}>Selesai</button>
            </div>
          </div>
        </div>
      </div>
      <RecordHistory patientId={rel.patient.id} excludeRecordId={recordId} />
    </>
  )
}
