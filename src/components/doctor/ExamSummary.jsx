// Read-only view of the nurse's examination (IGD assessment, vital signs, supporting examination). Mirrors the disabled fields
// of the original doctor Blade pages (create-diagnosis-*, detail-diagnosis-*, medical-record/detail).
import { painPositionsSorted } from '@/store/clinicStore.js'

const COLOR = { danger: '#de0206', warning: '#eee601', success: '#01e419', secondary: '#d9d9d9', grey: '#6c757d' }

/** Coloured panel title bar used by the assessment blocks. */
function Bar({ color, light, children }) {
  return (
    <div className="py-2" style={{ background: COLOR[color] }}>
      <h4 className={`text-center mb-0 ${light ? 'text-white' : ''}`}>{children}</h4>
    </div>
  )
}

/** "Label : value" row (label, colon, content) that stacks on small screens. */
export function Row({ label, children, center = false, className = 'mb-3' }) {
  return (
    <div className={`form-group row ${className}`}>
      <label className={`control-label col-sm-3 mb-0 ${center ? 'align-self-center' : ''}`}>{label}</label>
      <span className={`col-sm-1 text-end mb-0 px-0 d-none d-sm-block ${center ? 'align-self-center' : ''}`}>:</span>
      <div className="col-sm-8">{children}</div>
    </div>
  )
}

const Radios = ({ options, value }) => (
  <div className="d-flex align-items-center gap-3 flex-wrap">
    {options.map(([val, label]) => (
      <div key={val} className="form-check form-check-inline m-0 d-flex align-items-center gap-2">
        <input type="radio" className="form-check-input m-0" checked={value === val} disabled readOnly />
        <span className="form-check-label">{label ?? val}</span>
      </div>
    ))}
  </div>
)

const Area = ({ value, rows = 5, placeholder }) => (
  <textarea className="form-control py-2 m-0" rows={rows} value={value ?? ''} placeholder={placeholder} readOnly />
)

const Unit = ({ value, unit }) => (
  <div className="input-group">
    <input type="text" className="form-control" value={value ?? ''} readOnly />
    <span className="input-group-text">{unit}</span>
  </div>
)

const Panel = ({ children }) => (
  <div className="card px-3 mb-0">
    <div className="card-body rounded-3 p-0">
      <div className="row">{children}</div>
    </div>
  </div>
)

const Half = ({ children }) => <div className="col-md-6 px-0 border">{children}</div>

/** Number input styled like the original borderless table cell. */
const Cell = ({ value }) => <input type="text" className="text-center w-100" style={{ border: 'none', background: 'transparent' }} value={value ?? ''} readOnly />

const THead = ({ cols }) => (
  <thead>
    <tr>
      {cols.map((c) => (
        <th key={c} scope="col" className="border text-center py-1">{c}</th>
      ))}
    </tr>
  </thead>
)

function ResultTable({ cols, rows }) {
  return (
    <div className="table-responsive">
      <table className="table border mb-0">
        <THead cols={cols} />
        <tbody>
          {rows.map(([name, value, ref]) => (
            <tr key={name}>
              <td className="border text-center py-1">{name}</td>
              <td className="border text-center py-1"><Cell value={value} /></td>
              <td className="border text-center py-1">{ref}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Outpatient vital signs table (Cek Tanda Vital). Props: vitalSign. */
export function VitalSignTable({ vitalSign }) {
  const v = vitalSign || {}
  return (
    <ResultTable
      cols={['Pemeriksaan', 'Hasil', 'Nilai Rujukan']}
      rows={[
        ['Tekanan Darah', v.bloodPressure, 'mmHg'],
        ['Nadi', v.pulse, 'x/Menit'],
        ['Temperatur', v.temperature, '°C'],
        ['Berat Badan', v.bodyWeight, 'Kg'],
        ['Tinggi Badan', v.bodyHeight, 'Cm'],
        ['O2 Saturasi', v.oxygenSaturation, '%'],
      ]}
    />
  )
}

/**
 * "Pemeriksaan Penunjang" block. Props: rel (getMedicalRecordRelation result), careType, title (optional override),
 * showVitals (outpatient vital signs table; default true for Rawat Jalan). Renders nothing when there is nothing to show.
 */
export function SupportExam({ rel, careType, title, showVitals }) {
  const { bloodSugar, ecg, vitalSign } = rel
  const vitals = showVitals ?? (careType === 'Rawat Jalan' && Boolean(vitalSign))
  if (!bloodSugar && !ecg && !vitals) return null
  const heading = title ?? (bloodSugar || ecg ? 'Pemeriksaan Penunjang : EKG, Cek Gula Darah, Dll' : 'Pemeriksaan Penunjang : Cek Tanda Vital')
  return (
    <div className="border rounded-3">
      <div className="border-bottom p-3">
        <h2 className="fw-bolder m-0">{heading}</h2>
      </div>
      <div className="p-3">
        <div className="row g-3">
          {bloodSugar && (
            <div className="col-md-6">
              <h5 className="px-2 mb-3" style={{ fontWeight: 600 }}>Cek Gula Darah</h5>
              <ResultTable
                cols={['Pemeriksaan', 'Hasil (Mg/dL)', 'Nilai Rujukan (Mg/dL)']}
                rows={[
                  ['GDS', bloodSugar.gds, '<200'],
                  ['GDP', bloodSugar.gdp, '<100'],
                  ['GD2JPP', bloodSugar.gd2jpp, '<140'],
                  ['Asam Urat', bloodSugar.gout, 'L:<7:P:<6'],
                  ['Kolesterol', bloodSugar.cholesterol, '<200'],
                ]}
              />
            </div>
          )}
          {ecg && (
            <div className="col-md-6">
              <h5 className="px-2 mb-3" style={{ fontWeight: 600 }}>EKG</h5>
              <ResultTable
                cols={['Pemeriksaan', 'Hasil', 'Nilai Rujukan']}
                rows={[
                  ['Irama Jantung', ecg.heartRhythm, 'Reguler / Irreguler'],
                  ['Heart Rate', ecg.heartRate, 'Kali / Menit'],
                  ['Keterangan', ecg.description, ''],
                  ['Kesimpulan', ecg.conclusion, ''],
                ]}
              />
            </div>
          )}
          {vitals && (
            <div className="col-md-6">
              <h5 className="px-2 mb-3" style={{ fontWeight: 600 }}>Cek Tanda Vital</h5>
              <VitalSignTable vitalSign={vitalSign} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/** Outpatient-only block shown on the diagnosis form: vital signs recorded by the nurse. */
export function OutpatientVitals({ vitalSign }) {
  return (
    <div className="border rounded-3">
      <div className="border-bottom p-3">
        <h2 className="fw-bolder m-0">Hasil Pemeriksaan Penunjang : Cek Tanda Vital</h2>
      </div>
      <div className="p-3">
        <div className="row">
          <div className="col-md-6">
            <VitalSignTable vitalSign={vitalSign} />
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Full IGD assessment recorded by the nurse (General Impression, Airway, Breathing, Circulation, Tanda Vital, Tingkat Kesadaran,
 * Pengkajian Nyeri, Lokasi Nyeri, Terapi). Props: rel (getMedicalRecordRelation result), s (store state, for the pain position list),
 * compact (medical-record detail layout: pain level + positions side by side in coloured bars).
 */
export function IgdAssessment({ rel, s, compact = false }) {
  const { general, airway, breathing, circulation, vitalSign, awarenessLevel, painLevel, painPositions } = rel
  const allPositions = painPositionsSorted(s)
  const picked = new Set(painPositions.map((p) => p.id))
  const level = painLevel?.level
  return (
    <div className="d-flex flex-column gap-4">
      <Panel>
        <div className="col-md-12 px-0"><Bar color="secondary">GENERAL IMPRESSION</Bar></div>
        <div className="col-md-6 border p-3">
          <Row label="Keluhan Utama" className="mb-1"><Area value={general?.mainComplaint} placeholder="Masukkan Keluhan Utama Pasien" /></Row>
        </div>
        <div className="col-md-6 border p-3">
          <div className="form-group row mb-1">
            <label className="control-label col-sm-12 mb-2">Orientasi (Tempat, Waktu dan Orang)</label>
            <div className="col-sm-4 mb-2 mb-sm-0"><Radios options={[['Ya'], ['Tidak']]} value={general?.orientation} /></div>
            <div className="col-sm-8"><Area value={general?.additionalDescription} placeholder="Masukkan Orientasi" /></div>
          </div>
        </div>
      </Panel>

      <Panel>
        <Half>
          <Bar color="danger" light>AIRWAY</Bar>
          <div className="p-3">
            <Row label="Jalan Nafas" center><Radios options={[['Paten'], ['Tidak Paten']]} value={airway?.airway} /></Row>
            <Row label="Obstruksi" center><Radios options={[['Lidah'], ['Cairan'], ['Benda Asing']]} value={airway?.obstruction} /></Row>
            <Row label="Suara Nafas" center><Radios options={[['Paten'], ['Gurgling']]} value={airway?.breathSound} /></Row>
            <Row label="Keluhan Lainnya" className="mb-0"><Area value={airway?.anotherComplaint} placeholder="Masukkan Keluhan Lainnya" /></Row>
          </div>
        </Half>
        <Half>
          <Bar color="danger" light>Diagnosa</Bar>
          <div className="p-3">
            <Row label="Kriteria Hasil" className="mb-1"><Area value={airway?.resultCriteria} placeholder="Masukkan Kriteria Hasil" /></Row>
          </div>
        </Half>
      </Panel>

      <Panel>
        <Half>
          <Bar color="warning" light>BREATHING</Bar>
          <div className="p-3">
            <Row label="Gerakan Dada" center><Radios options={[['Simetris'], ['Asimetris']]} value={breathing?.chestMovement} /></Row>
            <Row label="Irama Nafas" center><Radios options={[['Cepat'], ['Dangkal'], ['Normal']]} value={breathing?.breathingRhythm} /></Row>
            <Row label="Pola Nafas" center><Radios options={[['Teratur'], ['Tidak Teratur']]} value={breathing?.breathingPattern} /></Row>
            <Row label="Reaksi Otot Dada" center><Radios options={[['Ada'], ['N/A']]} value={breathing?.chestMuscle} /></Row>
            <Row label="Sesak Nafas" center>
              <Radios options={[['Ada'], ['N/A'], ['RR']]} value={breathing?.shortnessBreath} />
              {breathing?.shortnessBreath === 'RR' && breathing?.respiratoryRate != null && (
                <small className="text-muted d-block mt-1">RR: {breathing.respiratoryRate} x/menit</small>
              )}
            </Row>
            <Row label="Keluhan Lainnya" className="mb-0"><Area value={breathing?.anotherComplaint} placeholder="Masukkan Keluhan Lainnya" /></Row>
          </div>
        </Half>
        <Half>
          <Bar color="warning" light>Diagnosa</Bar>
          <div className="p-3">
            <Row label="Kriteria Hasil" className="mb-1"><Area value={breathing?.resultCriteria} placeholder="Masukkan Kriteria Hasil" /></Row>
          </div>
        </Half>
      </Panel>

      <Panel>
        <Half>
          <Bar color="success" light>CIRCULATION</Bar>
          <div className="p-3">
            <Row label="Nadi" center><Radios options={[['Teraba'], ['Tidak Teraba']]} value={circulation?.pulse} /></Row>
            <Row label="Sianosis" center><Radios options={[['Ya'], ['Tidak']]} value={circulation?.cyanosis} /></Row>
            <Row label="CRT" center><Radios options={[['< 2', '< 2 Detik'], ['> 2', '> 2 Detik']]} value={circulation?.crt} /></Row>
            <Row label="Pendarahan" center><Radios options={[['Ya'], ['Tidak Ada']]} value={circulation?.bleeding} /></Row>
            <Row label="Keluhan Lainnya" className="mb-0"><Area value={circulation?.anotherComplaint} placeholder="Masukkan Keluhan Lainnya" /></Row>
          </div>
        </Half>
        <Half>
          <Bar color="success" light>Diagnosa</Bar>
          <div className="p-3">
            <Row label="Kriteria Hasil" className="mb-1"><Area value={circulation?.resultCriteria} placeholder="Masukkan Kriteria Hasil" /></Row>
          </div>
        </Half>
      </Panel>

      <div className="row g-3">
        <div className="col-md-6">
          <div className="border-dashed rounded-2 p-3 h-100" style={{ border: '2px dashed grey' }}>
            <h2 className="mb-3">Tanda Vital</h2>
            <div className="d-flex flex-column gap-2">
              <Row label="Tekanan Darah" center className="mb-1"><Unit value={vitalSign?.bloodPressure} unit="mmHg" /></Row>
              <Row label="Nadi" center className="mb-1"><Unit value={vitalSign?.pulse} unit="x/Menit" /></Row>
              <Row label="Temperatur" center className="mb-1"><Unit value={vitalSign?.temperature} unit={'°C'} /></Row>
              <Row label="Berat Badan" center className="mb-1"><Unit value={vitalSign?.bodyWeight} unit="Kg" /></Row>
              <Row label="Tinggi Badan" center className="mb-1"><Unit value={vitalSign?.bodyHeight} unit="Cm" /></Row>
              <Row label="O2 Saturasi" center className="mb-1"><Unit value={vitalSign?.oxygenSaturation} unit="%" /></Row>
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="border-dashed rounded-2 p-3 h-100" style={{ border: '2px dashed grey' }}>
            <h2 className="mb-3">Tingkat Kesadaran</h2>
            <div className="form-group mb-2">
              <label className="control-label">Glasgow Coma Scale</label>
              <div className="d-flex align-items-center gap-3 flex-wrap">
                {[['E', awarenessLevel?.eyeOpening], ['V', awarenessLevel?.verbalResponse], ['M', awarenessLevel?.motorResponse]].map(([k, v]) => (
                  <div key={k} className="d-flex align-items-center gap-2">
                    <label className="control-label mb-0">{k}</label>
                    <span>:</span>
                    <input type="text" className="form-control" style={{ width: 80 }} value={v ?? ''} readOnly />
                  </div>
                ))}
              </div>
            </div>
            <div className="form-group mb-1">
              <label className="control-label">Kesimpulan</label>
              <Area value={awarenessLevel?.conclusion} rows={3} placeholder="Masukkan Kesimpulan" />
            </div>
          </div>
        </div>
      </div>

      {compact ? (
        <div className="row g-0">
          <div className="col-md-4 border">
            <div className="py-2" style={{ background: COLOR.grey }}><h4 className="text-center text-white mb-0">Tingkat Nyeri</h4></div>
            <PainFace level={level} />
          </div>
          <div className="col-md-8 border">
            <div className="py-2" style={{ background: COLOR.grey }}><h4 className="text-center text-white mb-0">Lokasi Nyeri</h4></div>
            <div className="p-3 pb-0"><PainPositions all={allPositions} picked={picked} /></div>
          </div>
        </div>
      ) : (
        <>
          <Panel>
            <div className="col-md-12 px-0"><Bar color="secondary">PENGKAJIAN NYERI</Bar></div>
            <div className="col-md-10 border p-3">
              <div className="d-flex align-items-center justify-content-between px-md-3 h-100 flex-wrap gap-2">
                {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                  <h1 key={n} className="mb-0" style={{ fontSize: 34, opacity: level && n <= level.level ? 1 : 0.35 }}>{n}</h1>
                ))}
              </div>
            </div>
            <div className="col-md-2 border p-3"><PainFace level={level} /></div>
          </Panel>
          <div className="row g-3">
            <div className="col-md-8">
              <div className="rounded-2 p-3 h-100" style={{ border: '2px dashed grey' }}>
                <h2 className="mb-3">Lokasi Nyeri</h2>
                <PainPositions all={allPositions} picked={picked} />
              </div>
            </div>
            <div className="col-md-4">
              <div className="rounded-2 p-3 h-100" style={{ border: '2px dashed grey' }}>
                <h2 className="mb-3">Terapi / Tindakan</h2>
                <Area value={painLevel?.therapy} rows={8} placeholder="Masukkan Terapi / Tindakan" />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function PainFace({ level }) {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center gap-2 py-2">
      {level?.icon && <img src={level.icon} style={{ width: 70 }} alt="Emote" />}
      <h1 className="mb-0 text-center" style={{ fontSize: 16 }}>{level?.title ?? '-'}</h1>
    </div>
  )
}

function PainPositions({ all, picked }) {
  return (
    <div className="row">
      {all.map((p) => (
        <div key={p.id} className="col-sm-6 col-lg-4 col-xl-3 form-group d-flex align-items-center gap-2 mb-3">
          <input type="checkbox" className="form-check-input m-0" checked={picked.has(p.id)} disabled readOnly />
          <span className="form-check-label">{p.position}</span>
        </div>
      ))}
    </div>
  )
}
