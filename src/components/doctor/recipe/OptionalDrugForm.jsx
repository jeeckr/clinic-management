// Tab "Obat Tidak Tersedia": free-text drug that is not in the clinic stock -> actions.addOptionalRecipeDrug.
// Props: recordId.
import { useMemo } from 'react'
import { actions, drugUnitNames, useClinicState } from '@/store/clinicStore.js'
import useForm from '@/hooks/useForm.js'
import { notifyResult } from '@/components/Toast.jsx'
import { FieldError } from '@/components/Fields.jsx'
import { DoseSelect, DrugRow } from './DoseField.jsx'

const EMPTY = { name: '', unit: '', quantity: '', dosis: '', note: '' }

export default function OptionalDrugForm({ recordId }) {
  const s = useClinicState()
  const units = useMemo(() => drugUnitNames(s), [s])
  const { values, bind, errors, setErrors, reset } = useForm(EMPTY)

  const submit = () => {
    const res = actions.addOptionalRecipeDrug(recordId, values)
    if (notifyResult(res, 'Obat Berhasil Ditambahkan!')) reset(EMPTY)
    else setErrors(res.errors || {})
  }

  return (
    <div>
      <DrugRow label="Nama Obat" required>
        <input type="text" className={`form-control my-2 text-center bg-white ${errors.name ? 'is-invalid' : ''}`} placeholder="Nama Obat" {...{ name: 'name', value: values.name, onChange: bind('name').onChange }} />
        <FieldError error={errors.name} />
      </DrugRow>
      <DrugRow label="Satuan" required>
        <select className={`form-control form-select my-2 bg-white ${errors.unit ? 'is-invalid' : ''}`} name="unit" value={values.unit} onChange={bind('unit').onChange}>
          <option value="">Pilih Satuan</option>
          {units.map((u) => <option key={u} value={u}>{u}</option>)}
        </select>
        <FieldError error={errors.unit} />
      </DrugRow>
      <DrugRow label="Quantity" required>
        <input type="number" min="1" className={`form-control my-2 text-center bg-white ${errors.quantity ? 'is-invalid' : ''}`} placeholder="QTY" {...{ name: 'quantity', value: values.quantity, onChange: bind('quantity').onChange }} />
        <FieldError error={errors.quantity} />
      </DrugRow>
      <DrugRow label="Dosis Obat" required><DoseSelect name="dosis" value={values.dosis} onChange={bind('dosis').onChange} error={errors.dosis} /></DrugRow>
      <DrugRow label="Catatan" top>
        <textarea className="form-control my-2 bg-white" rows={5} placeholder="Catatan..." name="note" value={values.note} onChange={bind('note').onChange} />
      </DrugRow>
      <div className="mt-3">
        <button type="button" className="btn btn-primary btn-lg rounded-pill py-2 w-100" onClick={submit}>Submit</button>
      </div>
    </div>
  )
}
