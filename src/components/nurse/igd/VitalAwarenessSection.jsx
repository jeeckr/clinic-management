import { DashedBox, Req } from './IgdParts.jsx'
import { Row } from '@/components/doctor/ExamSummary.jsx'
import { FieldError } from '@/components/Fields.jsx'

const VITALS = [
  ['vsBloodPressure', 'Tekanan Darah', 'mmHg', 'text'],
  ['vsPulse', 'Nadi', 'x/Menit', 'number'],
  ['vsTemperature', 'Temperatur', '°C', 'number'],
  ['vsBodyWeight', 'Berat Badan', 'Kg', 'number'],
  ['vsBodyHeight', 'Tinggi Badan', 'Cm', 'number'],
  ['vsOxygenSaturation', 'O2 Saturasi', '%', 'number'],
]

/** Tanda Vital + Tingkat Kesadaran (GCS). Props: f (useForm). */
export default function VitalAwarenessSection({ f }) {
  const { values, set, errors } = f
  return (
    <div className="row g-3">
      <div className="col-md-6">
        <DashedBox title="Tanda Vital">
          <div className="d-flex flex-column gap-2">
            {VITALS.map(([name, label, unit, type]) => (
              <Row key={name} label={<>{label} <Req /></>} center className="mb-1">
                <div className="input-group">
                  <input
                    type={type}
                    step="any"
                    min={type === 'number' ? 0 : undefined}
                    id={name}
                    className={`form-control ${errors[name] ? 'is-invalid' : ''}`}
                    placeholder={name === 'vsBloodPressure' ? '120/80' : ''}
                    value={values[name]}
                    onChange={(e) => set(name, e.target.value)}
                  />
                  <span className="input-group-text">{unit}</span>
                </div>
                <FieldError error={errors[name]} />
              </Row>
            ))}
          </div>
        </DashedBox>
      </div>
      <div className="col-md-6">
        <DashedBox title="Tingkat Kesadaran">
          <div className="form-group mb-2">
            <label className="control-label">Glasgow Coma Scale <Req /></label>
            <div className="d-flex align-items-start gap-3 flex-wrap">
              {[['eyeOpening', 'E'], ['verbalResponse', 'V'], ['motorResponse', 'M']].map(([name, k]) => (
                <div key={name}>
                  <div className="d-flex align-items-center gap-2">
                    <label className="control-label mb-0" htmlFor={name}>{k}</label>
                    <span>:</span>
                    <input type="number" min="0" id={name} className={`form-control ${errors[name] ? 'is-invalid' : ''}`} style={{ width: 90 }} value={values[name]} onChange={(e) => set(name, e.target.value)} />
                  </div>
                  <FieldError error={errors[name]} />
                </div>
              ))}
            </div>
          </div>
          <div className="form-group mb-1">
            <label className="control-label" htmlFor="conclusion">Kesimpulan <Req /></label>
            <textarea id="conclusion" rows={5} className={`form-control py-2 m-0 ${errors.conclusion ? 'is-invalid' : ''}`} placeholder="Masukkan Kesimpulan" value={values.conclusion} onChange={(e) => set('conclusion', e.target.value)} />
            <FieldError error={errors.conclusion} />
          </div>
        </DashedBox>
      </div>
    </div>
  )
}
