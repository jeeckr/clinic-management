import { FieldError } from '@/components/Fields.jsx'

/** One row of the original horizontal patient form: label | ':' | control. */
export default function FormRow({ label, name, required, error, children, top = false }) {
  return (
    <div className="form-group row mb-3">
      <label className={`control-label col-sm-5 mb-0 ${top ? '' : 'align-self-center'}`} htmlFor={name}>
        {label} {required && <span className="text-danger">*</span>}
      </label>
      <span className={`col-sm-1 d-none d-sm-block text-end mb-0 px-0 ${top ? '' : 'align-self-center'}`}>:</span>
      <div className="col-sm-6">
        {children}
        <FieldError error={error} />
      </div>
    </div>
  )
}
