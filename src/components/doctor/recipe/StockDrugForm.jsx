// Tab "Obat Tersedia": pick a drug of the clinic stock, quantity, dose, note -> actions.addRecipeDrug.
// Props: recordId.
import { useMemo } from 'react'
import { actions, drugsWithStock, useClinicState } from '@/store/clinicStore.js'
import useForm from '@/hooks/useForm.js'
import { notifyResult } from '@/components/Toast.jsx'
import { FieldError } from '@/components/Fields.jsx'
import { DoseSelect, DrugRow } from './DoseField.jsx'

const EMPTY = { drugId: '', quantity: '', dosis: '', note: '' }
const NO_STOCK_NOTE = 'Silahkan melakukan penebusan di apotik terdekat'

export default function StockDrugForm({ recordId }) {
  const s = useClinicState()
  const drugs = useMemo(() => drugsWithStock(s), [s])
  const { values, set, bind, errors, setErrors, reset } = useForm(EMPTY)
  const selected = drugs.find((d) => String(d.id) === String(values.drugId))

  const pick = (e) => {
    const drug = drugs.find((d) => String(d.id) === e.target.value)
    set('drugId', e.target.value)
    if (drug && drug.stock <= 0) set('note', NO_STOCK_NOTE)
    else if (values.note === NO_STOCK_NOTE) set('note', '')
  }

  const submit = () => {
    const res = actions.addRecipeDrug(recordId, values)
    if (notifyResult(res, 'Obat Berhasil Ditambahkan!')) reset(EMPTY)
    else setErrors(res.errors || {})
  }

  return (
    <div>
      <select className={`form-select form-control my-2 w-100 ${errors.drugId ? 'is-invalid' : ''}`} name="drugId" value={values.drugId} onChange={pick}>
        <option value="">Pilih Obat</option>
        {drugs.map((d) => (
          <option key={d.id} value={d.id}>{d.name} (stok {d.stock})</option>
        ))}
      </select>
      <FieldError error={errors.drugId} />
      <DrugRow label="Nama Obat" required><input type="text" className="form-control my-2 text-center" value={selected?.name ?? ''} placeholder="Nama Obat" disabled /></DrugRow>
      <DrugRow label="Satuan" required><input type="text" className="form-control my-2 text-center" value={selected?.unit ?? ''} placeholder="Satuan" disabled /></DrugRow>
      <DrugRow label="Stok" required><input type="text" className="form-control my-2 text-center" value={selected?.stock ?? ''} placeholder="Stok" disabled /></DrugRow>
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
