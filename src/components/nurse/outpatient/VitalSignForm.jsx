import EditableResultTable from '@/components/nurse/EditableResultTable.jsx'

export const VITAL_ROWS = [
  { name: 'bloodPressure', label: 'Tekanan Darah', ref: 'mmHg' },
  { name: 'pulse', label: 'Nadi', ref: 'x/Menit' },
  { name: 'temperature', label: 'Temperatur', ref: '°C' },
  { name: 'bodyWeight', label: 'Berat Badan', ref: 'Kg' },
  { name: 'bodyHeight', label: 'Tinggi Badan', ref: 'Cm' },
  { name: 'oxygenSaturation', label: 'O2 Saturasi', ref: '%' },
]

/** "Pemeriksaan Penunjang : Cek Tanda Vital" block of the outpatient form. Props: values, onChange(name, value), invalid. */
export default function VitalSignForm({ values, onChange, invalid }) {
  return (
    <div className="border rounded-3">
      <div className="border-bottom p-3">
        <h2 className="fw-bolder m-0">Pemeriksaan Penunjang : Cek Tanda Vital</h2>
      </div>
      <div className="p-3">
        <div className="row">
          <div className="col-md-6">
            <EditableResultTable
              title="Cek Tanda Vital"
              cols={['Pemeriksaan', 'Hasil', 'Nilai Rujukan']}
              rows={VITAL_ROWS}
              values={values}
              onChange={onChange}
              invalid={invalid}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
