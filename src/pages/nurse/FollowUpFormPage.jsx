import { useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { blankFields } from '@/components/nurse/EditableResultTable.jsx'
import RecordHeader from '@/components/nurse/RecordHeader.jsx'
import SupportExamForm, { BLOOD_SUGAR_ROWS, ECG_ROWS } from '@/components/nurse/followup/SupportExamForm.jsx'
import { notify, notifyResult } from '@/components/Toast.jsx'
import useForm from '@/hooks/useForm.js'
import { actions, byId, patientById, useClinicState } from '@/store/clinicStore.js'
import { CHECK_STEP } from '@/store/constants.js'

const ROWS = [...BLOOD_SUGAR_ROWS, ...ECG_ROWS]
const EMPTY = Object.fromEntries(ROWS.map((r) => [r.name, '']))

export default function FollowUpFormPage() {
  const { recordId } = useParams()
  const navigate = useNavigate()
  const s = useClinicState()
  const record = useMemo(() => byId(s.medicalRecords, recordId), [s, recordId])
  const patient = useMemo(() => (record ? patientById(s, record.patientId) : null), [s, record])
  const { values, set } = useForm(EMPTY)
  const [invalid, setInvalid] = useState({})
  const [saving, setSaving] = useState(false)

  if (!record || record.checkStep !== CHECK_STEP.FOLLOW_UP) return <Navigate to="/perawat/pasien" replace />

  const onChange = (name, value) => {
    set(name, value)
    setInvalid((i) => ({ ...i, [name]: false }))
  }

  /** checkStep 5 = Ubah Resep (back to the doctor), 6 = Selesai (to the pharmacist). */
  const submit = (checkStep) => {
    const bad = blankFields(ROWS, values)
    setInvalid(bad)
    if (Object.keys(bad).length) return notify.warning('Tolong lengkapi semua field yang tersedia!', 'Gagal')
    setSaving(true)
    const res = actions.saveFollowUpAssessment(record.id, { ...values, checkStep })
    if (notifyResult(res, 'Data Berhasil Disimpan!')) navigate('/perawat/pasien')
    else setSaving(false)
  }

  return (
    <div className="card">
      <RecordHeader title="Pemeriksaan Tindakan Lanjut" patient={patient} />
      <div className="card-body">
        <div className="d-flex flex-column gap-5 w-100">
          <SupportExamForm values={values} onChange={onChange} invalid={invalid} />
          <div className="d-flex align-items-center justify-content-end gap-3 flex-wrap">
            <Link to="/perawat/pasien" className="btn btn-secondary btn-lg rounded-pill">Kembali</Link>
            <button type="button" className="btn btn-warning btn-lg rounded-pill" onClick={() => submit(CHECK_STEP.CHANGE_RECIPE)} disabled={saving}>Ubah Resep</button>
            <button type="button" className="btn btn-success btn-lg rounded-pill" onClick={() => submit(CHECK_STEP.WAITING_PHARMACY)} disabled={saving}>Selesai</button>
          </div>
        </div>
      </div>
    </div>
  )
}
