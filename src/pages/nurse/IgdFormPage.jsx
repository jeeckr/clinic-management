import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import useForm from '@/hooks/useForm.js'
import { notify, notifyResult } from '@/components/Toast.jsx'
import PageCard from '@/components/PageCard.jsx'
import IgdPatientHeader from '@/components/nurse/igd/IgdPatientHeader.jsx'
import GeneralSection from '@/components/nurse/igd/GeneralSection.jsx'
import { AirwaySection, BreathingSection, CirculationSection } from '@/components/nurse/igd/AbcSections.jsx'
import VitalAwarenessSection from '@/components/nurse/igd/VitalAwarenessSection.jsx'
import PainSection from '@/components/nurse/igd/PainSection.jsx'
import { IGD_INITIAL, validateIgd } from '@/components/nurse/igd/igdValidation.js'
import { actions, byId, painLevelsSorted, painPositionsSorted, patientById, useClinicState } from '@/store/clinicStore.js'
import { CHECK_STEP } from '@/store/constants.js'

const LIST = '/perawat/pasien'

export default function IgdFormPage() {
  const { recordId } = useParams()
  const navigate = useNavigate()
  const s = useClinicState()
  const f = useForm(IGD_INITIAL)
  const [saving, setSaving] = useState(false)
  const record = byId(s.medicalRecords, recordId)
  const patient = record ? patientById(s, record.patientId) : null
  const levels = useMemo(() => painLevelsSorted(s), [s])
  const positions = useMemo(() => painPositionsSorted(s), [s])

  if (!record || record.careType !== 'IGD' || record.checkStep !== CHECK_STEP.REGISTERED) {
    return (
      <PageCard title="Pemeriksaan Pasien IGD">
        <p>{record?.checkStep > CHECK_STEP.REGISTERED ? 'Pemeriksaan pasien ini sudah pernah disimpan.' : 'Data kunjungan IGD tidak ditemukan.'}</p>
        <Link to={LIST} className="btn btn-secondary rounded-pill">Kembali</Link>
      </PageCard>
    )
  }

  const submit = (e) => {
    e.preventDefault()
    const { errors, message } = validateIgd(f.values)
    if (message) {
      f.setErrors(errors)
      notify.warning(message)
      return
    }
    setSaving(true)
    const res = actions.saveIgdAssessment(record.id, f.values)
    if (res.errors) f.setErrors(res.errors)
    setSaving(false)
    if (notifyResult(res, 'Data Berhasil Disimpan!')) navigate(LIST)
  }

  return (
    <form className="row" onSubmit={submit} noValidate>
      <IgdPatientHeader patient={patient} />
      <div className="col-md-12">
        <div className="card">
          <div className="card-header py-3"><h4 className="card-title mb-0">Pengkajian</h4></div>
          <div className="card-body d-flex flex-column gap-4">
            <GeneralSection f={f} />
            <AirwaySection f={f} />
            <BreathingSection f={f} />
            <CirculationSection f={f} />
            <VitalAwarenessSection f={f} />
            <PainSection f={f} levels={levels} positions={positions} />
            <div className="d-flex align-items-center justify-content-end gap-3 flex-wrap">
              <Link to={LIST} className="btn btn-secondary btn-lg rounded-pill">Kembali</Link>
              <button type="submit" className="btn btn-success btn-lg rounded-pill" disabled={saving}>Simpan</button>
            </div>
          </div>
        </div>
      </div>
    </form>
  )
}
