import { useEffect } from 'react'
import FormModal from '@/components/FormModal.jsx'
import { FormField, SelectField } from '@/components/Fields.jsx'
import { notifyResult } from '@/components/Toast.jsx'
import useForm from '@/hooks/useForm.js'
import { actions, drugUnitNames, useClinicState } from '@/store/clinicStore.js'
import { DRUG_CATEGORIES, DRUG_CLASSES } from '@/store/constants.js'

const EMPTY = { name: '', code: '', unit: '', drugClass: '', category: '', price: '', description: '' }

/** Add/edit drug dialog. Props: drug (null = add), show, onHide. Stock is derived from batches (not editable here). */
export default function DrugFormModal({ show, drug, onHide }) {
  const s = useClinicState()
  const { values, bind, errors, setErrors, reset } = useForm(EMPTY)

  useEffect(() => {
    if (show) reset(drug ? { ...EMPTY, ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, drug[k] ?? ''])) } : EMPTY)
  }, [show, drug]) // eslint-disable-line react-hooks/exhaustive-deps

  const submit = () => {
    const form = { ...values }
    if (form.price !== '' && Number(form.price) < 0) return setErrors({ price: 'Harga tidak boleh negatif.' })
    const res = drug ? actions.updateDrug(drug.id, form) : actions.createDrug(form)
    if (notifyResult(res, drug ? 'Data Berhasil Diperbarui!' : 'Data Berhasil Ditambahkan!')) onHide()
    else setErrors(res.errors || {})
  }

  return (
    <FormModal show={show} title={drug ? 'Ubah Obat' : 'Tambah Obat'} onHide={onHide} onSubmit={submit} size="lg">
      <div className="row">
        <div className="col-md-8"><FormField label="Nama Obat" required {...bind('name')} /></div>
        <div className="col-md-4"><FormField label="Kode Obat" required {...bind('code')} /></div>
        <div className="col-md-4"><SelectField label="Satuan" required options={drugUnitNames(s)} {...bind('unit')} /></div>
        <div className="col-md-4"><SelectField label="Golongan Obat" required options={DRUG_CLASSES} {...bind('drugClass')} /></div>
        <div className="col-md-4"><SelectField label="Kategori Obat" required options={DRUG_CATEGORIES} {...bind('category')} /></div>
        <div className="col-md-6"><FormField label="Harga (Rp)" required type="number" min={0} {...bind('price')} /></div>
        <div className="col-md-6">
          <FormField label="Stok" value={drug ? drug.stock : 0} readOnly disabled name="stock" onChange={() => {}} error={errors.stock} help="Stok dihitung otomatis dari batch stok obat." />
        </div>
      </div>
      <FormField label="Deskripsi" as="textarea" {...bind('description')} />
    </FormModal>
  )
}
