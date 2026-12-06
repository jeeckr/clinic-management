// "Diagnosa & Keluhan" card (complaint, ICD code, disease, diagnosis). Props: form (useForm result with keys complaint, icdCodeId,
// diseaseId, diagnosis), readOnly=false (detail pages: disabled fields), title='Diagnosa & Keluhan'.
import { useMemo } from 'react'
import { icdCodesSorted, useClinicState } from '@/store/clinicStore.js'
import { FieldError } from '@/components/Fields.jsx'

function Row({ label, required, center, error, children }) {
  const align = center ? 'align-self-center' : ''
  return (
    <div className="form-group row mb-3">
      <label className={`control-label col-sm-3 mb-0 ${align}`}>{label} {required && <span className="text-danger">*</span>}</label>
      <span className={`col-sm-1 mb-0 px-0 text-end d-none d-sm-block ${align}`}>:</span>
      <div className="col-sm-8">{children}<FieldError error={error} /></div>
    </div>
  )
}

export default function DiagnosisFields({ form, readOnly = false, title = 'Diagnosa & Keluhan' }) {
  const s = useClinicState()
  const codes = useMemo(() => icdCodesSorted(s), [s])
  const diseases = useMemo(() => [...s.diseases].sort((a, b) => a.name.localeCompare(b.name)), [s])
  const { bind, errors } = form
  const cls = (name) => `${errors[name] ? 'is-invalid' : ''}`
  return (
    <div className="border rounded-3">
      <div className="border-bottom p-3">
        <h2 className="fw-bolder m-0">{title}</h2>
      </div>
      <div className="p-3">
        <div className="row">
          <div className="col-md-6">
            <Row label="Keluhan" required={!readOnly} error={errors.complaint}>
              <textarea className={`form-control py-2 m-0 ${cls('complaint')}`} rows={5} placeholder="Masukkan Keluhan" disabled={readOnly} {...bind('complaint')} />
            </Row>
            <Row label="Kode ICD-10" required={!readOnly} center error={errors.icdCodeId}>
              <select className={`form-select py-3 ${cls('icdCodeId')}`} disabled={readOnly} {...bind('icdCodeId')}>
                <option value="">Pilih Kode ICD</option>
                {codes.map((c) => <option key={c.id} value={c.id}>{c.code}</option>)}
              </select>
            </Row>
            <Row label="Penyakit" required={!readOnly} center error={errors.diseaseId}>
              <select className={`form-select py-3 ${cls('diseaseId')}`} disabled={readOnly} {...bind('diseaseId')}>
                <option value="">Pilih Penyakit</option>
                {diseases.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </Row>
          </div>
          <div className="col-md-6">
            <Row label="Diagnosa" required={!readOnly} error={errors.diagnosis}>
              <textarea className={`form-control py-2 m-0 ${cls('diagnosis')}`} rows={5} placeholder="Masukkan Diagnosa" disabled={readOnly} {...bind('diagnosis')} />
            </Row>
          </div>
        </div>
      </div>
    </div>
  )
}
