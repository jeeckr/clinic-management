import { Form } from 'react-bootstrap'

/** Red validation message under a field. Props: error (string | undefined). */
export function FieldError({ error }) {
  return error ? <div className="invalid-feedback d-block">{error}</div> : null
}

/**
 * Labelled input. Props: label, name, value, onChange(event), error, type='text', as ('textarea'|'input'), rows, required, placeholder,
 * help (small hint), className (wrapper), plus any native input prop (min, max, step, disabled, readOnly...).
 * Spread useForm().bind(name) into it: <FormField label="Nama" {...bind('name')} />
 */
export function FormField({ label, name, value, onChange, error, type = 'text', as, rows = 3, required, placeholder, help, className = 'mb-3', ...rest }) {
  return (
    <Form.Group className={className} controlId={`f-${name}`}>
      {label && (
        <Form.Label>
          {label} {required && <span className="text-danger">*</span>}
        </Form.Label>
      )}
      <Form.Control
        as={as}
        rows={as === 'textarea' ? rows : undefined}
        type={as === 'textarea' ? undefined : type}
        name={name}
        value={value ?? ''}
        onChange={onChange}
        placeholder={placeholder}
        isInvalid={Boolean(error)}
        {...rest}
      />
      {help && <Form.Text className="text-muted">{help}</Form.Text>}
      <FieldError error={error} />
    </Form.Group>
  )
}

const toOptions = (options) => options.map((o) => (typeof o === 'object' ? o : { value: o, label: o }))

/**
 * Labelled select. Props: label, name, value, onChange, error, options ([{ value, label }] or plain strings),
 * placeholder='Pilih...' (disabled empty option, pass null to hide), required, className.
 */
export function SelectField({ label, name, value, onChange, error, options = [], placeholder = 'Pilih...', required, className = 'mb-3', ...rest }) {
  return (
    <Form.Group className={className} controlId={`f-${name}`}>
      {label && (
        <Form.Label>
          {label} {required && <span className="text-danger">*</span>}
        </Form.Label>
      )}
      <Form.Select name={name} value={value ?? ''} onChange={onChange} isInvalid={Boolean(error)} {...rest}>
        {placeholder !== null && <option value="">{placeholder}</option>}
        {toOptions(options).map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </Form.Select>
      <FieldError error={error} />
    </Form.Group>
  )
}

/**
 * Group of radio buttons. Props: label, name, value, onChange, options (strings or { value, label }), error, inline=true.
 */
export function RadioGroup({ label, name, value, onChange, options = [], error, inline = true, className = 'mb-3' }) {
  return (
    <Form.Group className={className}>
      {label && <Form.Label className="d-block">{label}</Form.Label>}
      {toOptions(options).map((o) => (
        <Form.Check
          key={o.value}
          type="radio"
          inline={inline}
          id={`${name}-${o.value}`}
          name={name}
          label={o.label}
          value={o.value}
          checked={String(value) === String(o.value)}
          onChange={onChange}
        />
      ))}
      <FieldError error={error} />
    </Form.Group>
  )
}

/** Single checkbox. Props: label, name, checked, onChange, error. (useForm().bind gives `value`; pass checked={values[name]}.) */
export function CheckField({ label, name, checked, onChange, error, className = 'mb-3' }) {
  return (
    <Form.Group className={className}>
      <Form.Check type="checkbox" id={`c-${name}`} name={name} label={label} checked={Boolean(checked)} onChange={onChange} />
      <FieldError error={error} />
    </Form.Group>
  )
}
