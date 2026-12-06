import { useCallback, useState } from 'react'

/**
 * Tiny form state helper.
 *   const { values, bind, errors, setErrors, set, reset, setValues } = useForm({ name: '' })
 *   <FormField label="Nama" {...bind('name')} />
 * bind(name) -> { name, value, onChange, error } (works with FormField / SelectField / checkboxes).
 * After a failed action call setErrors(res.errors) to show the messages under the fields.
 */
export default function useForm(initial = {}) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState({})

  const set = useCallback((name, value) => {
    setValues((v) => ({ ...v, [name]: value }))
    setErrors((e) => (e[name] ? { ...e, [name]: undefined } : e))
  }, [])

  const bind = (name) => ({
    name,
    value: values[name] ?? '',
    error: errors[name],
    onChange: (e) => {
      const t = e.target
      set(name, t.type === 'checkbox' ? t.checked : t.value)
    },
  })

  const reset = useCallback((next = initial) => {
    setValues(next)
    setErrors({})
  }, [initial])

  return { values, setValues, set, bind, errors, setErrors, reset }
}
