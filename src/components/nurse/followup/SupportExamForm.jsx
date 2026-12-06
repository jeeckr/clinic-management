import EditableResultTable from '@/components/nurse/EditableResultTable.jsx'

export const BLOOD_SUGAR_ROWS = [
  { name: 'gds', label: 'GDS', ref: '<200' },
  { name: 'gdp', label: 'GDP', ref: '<100' },
  { name: 'gd2jpp', label: 'GD2JPP', ref: '<140' },
  { name: 'gout', label: 'Asam Urat', ref: 'L:<7:P:<6' },
  { name: 'cholesterol', label: 'Kolesterol', ref: '<200' },
]

// Original EKG inputs: Irama Jantung and Heart Rate are number inputs, Keterangan / Kesimpulan are text spanning two columns.
export const ECG_ROWS = [
  { name: 'heartRhythm', label: 'Irama Jantung', ref: 'Reguler / Irreguler' },
  { name: 'heartRate', label: 'Heart Rate', ref: 'Kali / Menit' },
  { name: 'description', label: 'Keterangan', type: 'text', wide: true },
  { name: 'conclusion', label: 'Kesimpulan', type: 'text', wide: true },
]

/** "Pemeriksaan Penunjang : EKG, Cek Gula Darah, Dll" block of the follow-up form. Props: values, onChange(name, value), invalid. */
export default function SupportExamForm({ values, onChange, invalid }) {
  return (
    <div className="border rounded-3">
      <div className="border-bottom p-3">
        <h2 className="fw-bolder m-0">Pemeriksaan Penunjang : EKG, Cek Gula Darah, Dll</h2>
      </div>
      <div className="p-3">
        <div className="row g-3">
          <div className="col-md-6">
            <EditableResultTable
              title="Cek Gula Darah"
              cols={['Pemeriksaan', 'Hasil (Mg/dL)', 'Nilai Rujukan (Mg/dL)']}
              rows={BLOOD_SUGAR_ROWS}
              values={values}
              onChange={onChange}
              invalid={invalid}
            />
          </div>
          <div className="col-md-6">
            <EditableResultTable
              title="EKG"
              cols={['Pemeriksaan', 'Hasil', 'Nilai Rujukan']}
              rows={ECG_ROWS}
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
