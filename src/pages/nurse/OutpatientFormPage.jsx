import { useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { blankFields } from '@/components/nurse/EditableResultTable.jsx'
import RecordHeader from '@/components/nurse/RecordHeader.jsx'
import VitalSignForm, { VITAL_ROWS } from '@/components/nurse/outpatient/VitalSignForm.jsx'
import { notify, notifyResult } from '@/components/Toast.jsx'
import useForm from '@/hooks/useForm.js'
import { actions, byId, patientById, useClinicState } from '@/store/clinicStore.js'
import { CARE_TYPE, CHECK_STEP } from '@/store/constants.js'

const EMPTY = { bloodPressure: '', pulse: '', temperature: '', bodyWeight: '', bodyHeight: '', oxygenSaturation: '' }

export default function OutpatientFormPage() {
  const { recordId } = useParams()
  const navigate = useNavigate()
  const s = useClinicState()
  const record = useMemo(() => byId(s.medicalRecords, recordId), [s, recordId])
  const patient = useMemo(() => (record ? patientById(s, record.patientId) : null), [s, record])
  const { values, set } = useForm(EMPTY)
  const [invalid, setInvalid] = useState({})
  const [saving, setSaving] = useState(false)

  if (!record || record.careType !== CARE_TYPE.OUTPATIENT || record.checkStep !== CHECK_STEP.REGISTERED) {
    return <Navigate to="/perawat/pasien" replace />
  }

  const onChange = (name, value) => {
    set(name, value)
    setInvalid((i) => ({ ...i, [name]: false }))
  }

  const submit = () => {
    const bad = blankFields(VITAL_ROWS, values)
    setInvalid(bad)
    if (Object.keys(bad).length) return notify.warning('Tolong lengkapi semua field yang tersedia!', 'Gagal')
    setSaving(true)
    const res = actions.saveOutpatientAssessment(record.id, values)
    if (notifyResult(res, 'Data Berhasil Disimpan!')) navigate('/perawat/pasien')
    else setSaving(false)
  }

  return (
    <div className="card">
      <RecordHeader title="Pemeriksaan Rawat Jalan" patient={patient} />
      <div className="card-body">
        <div className="d-flex flex-column gap-5 w-100">
          <VitalSignForm values={values} onChange={onChange} invalid={invalid} />
          <div className="d-flex align-items-center justify-content-end gap-3">
            <Link to="/perawat/pasien" className="btn btn-secondary btn-lg rounded-pill">Kembali</Link>
            <button type="button" className="btn btn-success btn-lg rounded-pill" onClick={submit} disabled={saving}>Simpan</button>
          </div>
        </div>
      </div>
    </div>
  )
}
