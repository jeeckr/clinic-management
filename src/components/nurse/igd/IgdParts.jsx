// Small building blocks shared by the IGD assessment form sections (look of the original Blade form).
import { FieldError } from '@/components/Fields.jsx'
import { Row } from '@/components/doctor/ExamSummary.jsx'

export const COLORS = { danger: '#de0206', warning: '#eee601', success: '#01e419', secondary: '#d9d9d9' }

export const Req = () => <span className="text-danger">*</span>

/** Coloured title bar of a panel. */
export function Bar({ color, light, children }) {
  return (
    <div className="py-2" style={{ background: COLORS[color] }}>
      <h4 className={`text-center mb-0 ${light ? 'text-white' : ''}`}>{children}</h4>
    </div>
  )
}

/** Bordered white panel; children are columns. */
export const Panel = ({ children }) => (
  <div className="card px-3 mb-0">
    <div className="card-body rounded-3 p-0">
      <div className="row">{children}</div>
    </div>
  </div>
)

export const Half = ({ children }) => <div className="col-md-6 px-0 border">{children}</div>

/** Dashed grey box with a title. */
export const DashedBox = ({ title, children, className = '' }) => (
  <div className={`rounded-2 p-3 h-100 ${className}`} style={{ border: '2px dashed grey' }}>
    <h2 className="mb-3">{title}</h2>
    {children}
  </div>
)

/** Radio row. options: [value, label?][]. f = useForm() result. */
export function RadioRow({ f, name, label, options }) {
  const value = f.values[name]
  return (
    <Row label={<>{label} <Req /></>} center>
      <div className="d-flex align-items-center gap-3 flex-wrap">
        {options.map(([val, text]) => (
          <div key={val} className="form-check form-check-inline m-0 d-flex align-items-center gap-2">
            <input
              type="radio"
              id={`${name}-${val}`}
              name={name}
              className="form-check-input m-0"
              style={{ width: 20, height: 20 }}
              checked={value === val}
              onChange={() => f.set(name, val)}
            />
            <label className="form-check-label" htmlFor={`${name}-${val}`}>{text ?? val}</label>
          </div>
        ))}
      </div>
      <FieldError error={f.errors[name]} />
    </Row>
  )
}

/** Textarea row (label : textarea). */
export function AreaRow({ f, name, label, placeholder, rows = 5, required = true, className = 'mb-1' }) {
  return (
    <Row label={<>{label} {required && <Req />}</>} className={className}>
      <textarea
        className={`form-control py-2 m-0 ${f.errors[name] ? 'is-invalid' : ''}`}
        id={name}
        name={name}
        rows={rows}
        placeholder={placeholder}
        value={f.values[name] ?? ''}
        onChange={(e) => f.set(name, e.target.value)}
      />
      <FieldError error={f.errors[name]} />
    </Row>
  )
}
