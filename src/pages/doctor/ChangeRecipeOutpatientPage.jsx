// Original: pages/doctor/patient/create-change-receipt.blade.php (PatientController@createChangeRecipe / DrugRecipeController).
import { useEffect, useMemo, useRef } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { actions, getMedicalRecordRelation, recipeItems, useClinicState } from '@/store/clinicStore.js'
import { CHECK_STEP } from '@/store/constants.js'
import { notify, notifyResult } from '@/components/Toast.jsx'
import useForm from '@/hooks/useForm.js'
import { SupportExam } from '@/components/doctor/ExamSummary.jsx'
import VisitHeader from '@/components/doctor/recipe/VisitHeader.jsx'
import DiagnosisFields from '@/components/doctor/recipe/DiagnosisFields.jsx'
import RecordHistory from '@/components/doctor/recipe/RecordHistory.jsx'
import RecipeEditor from '@/components/doctor/recipe/RecipeEditor.jsx'

export default function ChangeRecipeOutpatientPage() {
  const { recordId } = useParams()
  const navigate = useNavigate()
  const s = useClinicState()
  const rel = useMemo(() => getMedicalRecordRelation(s, recordId), [s, recordId])
  const form = useForm({ complaint: '', icdCodeId: '', diseaseId: '', diagnosis: '' })
  const { values, setValues, setErrors } = form
  const loaded = useRef(false)

  // prefill with the saved diagnosis once the record is available
  useEffect(() => {
    if (loaded.current || !rel) return
    loaded.current = true
    setValues({
      complaint: rel.diagnosis?.complaint ?? '',
      icdCodeId: rel.diagnosis?.icdCodeId ?? '',
      diseaseId: rel.medicalRecord.diseaseId ?? '',
      diagnosis: rel.diagnosis?.diagnosis ?? '',
    })
  }, [rel, setValues])

  if (!rel || rel.medicalRecord.careType !== 'Rawat Jalan' || rel.medicalRecord.checkStep !== CHECK_STEP.CHANGE_RECIPE) {
    return <Navigate to="/dokter/pasien" replace />
  }

  const submit = () => {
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
    const res = actions.changeRecipe(recordId, values)
    if (!res.ok && res.errors) setErrors(res.errors)
    if (notifyResult(res, 'Data berhasil disimpan!')) navigate('/dokter/pasien')
  }

  return (
    <>
      <form className="card" onSubmit={(e) => e.preventDefault()} noValidate>
        <VisitHeader title="Perubahan Resep Obat - Rawat Jalan" patient={rel.patient} />
        <div className="card-body">
          <div className="d-flex flex-column gap-5 w-100">
            <SupportExam rel={rel} careType="Rawat Jalan" showVitals title="Pemeriksaan Penunjang : EKG, Cek Gula Darah, Dll" />
            <DiagnosisFields form={form} />
            <RecipeEditor excludeRecordId={recordId} />
            <div className="d-flex align-items-center justify-content-end gap-3 flex-wrap">
              <Link to="/dokter/pasien" className="btn btn-secondary btn-lg rounded-pill">Kembali</Link>
              <button type="button" className="btn btn-success btn-lg rounded-pill" onClick={submit}>Selesai</button>
            </div>
          </div>
        </div>
      </form>
      <RecordHistory patientId={rel.patient.id} excludeRecordId={recordId} />
    </>
  )
}
