import { useMemo, useState } from 'react'
import { Button, Modal } from 'react-bootstrap'
import { FormField } from '@/components/Fields.jsx'
import { useConfirm } from '@/components/ConfirmModal.jsx'
import { notifyResult } from '@/components/Toast.jsx'
import { actions, useClinicState } from '@/store/clinicStore.js'

/** CRUD of drug units (Tablet, Botol...) inside a modal. Props: show, onHide. */
export default function DrugUnitsModal({ show, onHide }) {
  const s = useClinicState()
  const confirm = useConfirm()
  const units = useMemo(() => [...s.drugUnits].sort((a, b) => a.name.localeCompare(b.name)), [s.drugUnits])
  const [name, setName] = useState('')
  const [editId, setEditId] = useState(null)
  const [error, setError] = useState()

  const resetForm = () => { setName(''); setEditId(null); setError(undefined) }

  const submit = (e) => {
    e.preventDefault()
    const res = editId ? actions.updateDrugUnit(editId, { name }) : actions.createDrugUnit({ name })
    if (notifyResult(res, editId ? 'Data Berhasil Diperbarui!' : 'Data Berhasil Ditambahkan!')) resetForm()
    else setError(res.errors?.name)
  }

  const remove = async (u) => {
    if (await confirm({ title: 'Hapus Satuan', message: `Hapus satuan "${u.name}"?` })) {
      notifyResult(actions.deleteDrugUnit(u.id), 'Data Berhasil Dihapus!')
      if (editId === u.id) resetForm()
    }
  }

  return (
    <Modal show={show} onHide={() => { resetForm(); onHide() }} centered backdrop="static">
      <Modal.Header closeButton><Modal.Title as="h5">Satuan Obat</Modal.Title></Modal.Header>
      <Modal.Body>
        <form onSubmit={submit} noValidate className="d-flex gap-2 align-items-start mb-3">
          <div className="flex-grow-1">
            <FormField name="unitName" placeholder="Nama satuan" value={name} className="mb-0" error={error}
              onChange={(e) => { setName(e.target.value); setError(undefined) }} />
          </div>
          <Button type="submit">{editId ? 'Simpan' : 'Tambah'}</Button>
          {editId && <Button type="button" variant="secondary" onClick={resetForm}>Batal</Button>}
        </form>
        <ul className="list-group">
          {units.map((u) => (
            <li key={u.id} className="list-group-item d-flex justify-content-between align-items-center">
              {u.name}
              <span className="d-flex gap-1">
                <Button size="sm" variant="warning" title="Ubah" onClick={() => { setEditId(u.id); setName(u.name); setError(undefined) }}><i className="ri-edit-line" /></Button>
                <Button size="sm" variant="danger" title="Hapus" onClick={() => remove(u)}><i className="ri-delete-bin-line" /></Button>
              </span>
            </li>
          ))}
          {units.length === 0 && <li className="list-group-item text-muted">Belum ada satuan.</li>}
        </ul>
      </Modal.Body>
      <Modal.Footer><Button variant="secondary" onClick={() => { resetForm(); onHide() }}>Tutup</Button></Modal.Footer>
    </Modal>
  )
}
