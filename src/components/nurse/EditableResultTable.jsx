// Editable "Pemeriksaan / Hasil / Nilai Rujukan" table used by the nurse outpatient and follow-up forms.
// rows: [{ name, label, ref?, type?: 'number'|'text', wide?: boolean (result cell spans result + reference columns) }]
// Mirrors the Blade tables: borderless centred inputs, invalid (empty required) cells get a red outline.
const cellInput = (bad) => ({
  border: 'none',
  background: 'transparent',
  outline: bad ? '2px solid #dc3545' : 'none',
  borderRadius: 4,
})

export default function EditableResultTable({ title, cols, rows, values, onChange, invalid = {} }) {
  return (
    <div className="d-flex flex-column gap-3">
      <div className="d-flex align-items-center gap-3 px-2">
        <h5 className="m-0" style={{ fontWeight: 600 }}>{title}</h5>
      </div>
      <div className="table-responsive">
        <table className="table border mb-0">
          <thead>
            <tr>
              {cols.map((c) => (
                <th key={c} scope="col" className="border text-center py-1">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name}>
                <td className="border text-center py-1">{r.label}</td>
                <td className="border text-center py-1" colSpan={r.wide ? 2 : 1}>
                  <input
                    type={r.type || 'number'}
                    min={r.type === 'text' ? undefined : 0}
                    id={r.name}
                    name={r.name}
                    className="text-center w-100"
                    style={cellInput(invalid[r.name])}
                    value={values[r.name] ?? ''}
                    onChange={(e) => onChange(r.name, e.target.value)}
                    aria-label={r.label}
                  />
                </td>
                {!r.wide && <td className="border text-center py-1">{r.ref}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/** Returns { name: true } for every row whose value is blank (original validateForm: all fields required). */
export function blankFields(rows, values) {
  const out = {}
  rows.forEach((r) => {
    if (!String(values[r.name] ?? '').trim()) out[r.name] = true
  })
  return out
}
