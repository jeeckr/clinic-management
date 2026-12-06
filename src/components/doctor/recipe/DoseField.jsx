// "Dosis Obat" select (1-3 X Sehari) + labelled row used by both drug forms.
// Props: label, children (row content). Also exports <DoseSelect value onChange error />.
import { FieldError } from '@/components/Fields.jsx'

/** "Label : content" form row (stacks on small screens). */
export function DrugRow({ label, required = false, top = false, children }) {
  const align = top ? 'align-self-start pt-2' : 'align-self-center'
  return (
    <div className="form-group row mb-0 mt-2">
      <label className={`control-label col-sm-3 mb-0 ${align}`}>
        {label} {required && <span className="text-danger">*</span>}
      </label>
      <span className={`col-sm-1 text-end mb-0 px-0 d-none d-sm-block ${align}`}>:</span>
      <div className="col-sm-8">{children}</div>
    </div>
  )
}

export function DoseSelect({ name, value, onChange, error }) {
  return (
    <>
      <div className="input-group">
        <select className={`form-select form-control bg-white ${error ? 'is-invalid' : ''}`} name={name} value={value} onChange={onChange}>
          <option value="">Pilih Dosis</option>
          <option value="1">1</option>
          <option value="2">2</option>
          <option value="3">3</option>
        </select>
        <span className="input-group-text">X Sehari</span>
      </div>
      <FieldError error={error} />
    </>
  )
}
