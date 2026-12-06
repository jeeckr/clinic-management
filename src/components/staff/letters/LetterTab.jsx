import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CERTIFICATE_TYPES, actions, certificatesByType, useClinicState } from '@/store/clinicStore.js'
import { notifyResult } from '@/components/Toast.jsx'
import { useConfirm } from '@/components/ConfirmModal.jsx'
import DataTable from '@/components/DataTable.jsx'
import FormModal from '@/components/FormModal.jsx'
import PageCard from '@/components/PageCard.jsx'
import useForm from '@/hooks/useForm.js'
import LetterFormFields from './LetterFormFields.jsx'
import { EMPTY_FORM, LETTER_COLUMNS, actionColumnProps, fromForm, toForm } from './letterConfig.jsx'

/** One tab: list + create/edit modal + delete. Props: type (dokter|kesehatan|rujukan|kematian). */
export default function LetterTab({ type }) {
  const s = useClinicState()
  const confirm = useConfirm()
  const label = CERTIFICATE_TYPES[type].label
  const rows = useMemo(() => certificatesByType(s, type), [s, type])
  const form = useForm(EMPTY_FORM[type]())
  const [modal, setModal] = useState(null) // null | { id? }

  const openCreate = () => { form.reset(EMPTY_FORM[type]()); setModal({}) }
  const openEdit = (c) => { form.reset(toForm(type, c)); setModal({ id: c.id }) }

  const submit = () => {
    const data = fromForm(type, form.values)
    const res = modal.id ? actions.updateCertificate(type, modal.id, data) : actions.createCertificate(type, data)
    if (notifyResult(res, modal.id ? 'Surat Berhasil Diperbarui!' : 'Surat Berhasil Ditambahkan!')) setModal(null)
    else form.setErrors(res.errors || {})
  }

  const remove = async (c) => {
    if (await confirm({ title: 'Hapus Surat', message: 'Apa anda yakin menghapus surat ini ?', confirmText: 'Hapus' })) {
      notifyResult(actions.deleteCertificate(type, c.id), 'Surat Berhasil Dihapus!')
    }
  }

  const columns = [
    ...LETTER_COLUMNS[type],
    {
      key: 'actions', header: 'Aksi', ...actionColumnProps,
      render: (c) => (
        <div className="d-flex align-items-center justify-content-center gap-2">
          <Link to={`/staff/surat/${type}/${c.id}/preview`} className="btn btn-secondary btn-sm px-3" title="Pratinjau / Cetak">
            <i className="ri-eye-line" />
          </Link>
          <button type="button" className="btn btn-warning btn-sm px-3" title="Ubah" onClick={() => openEdit(c)}><i className="ri-edit-line" /></button>
          <button type="button" className="btn btn-danger btn-sm px-3" title="Hapus" onClick={() => remove(c)}><i className="ri-delete-bin-line" /></button>
        </div>
      ),
    },
  ]

  return (
    <>
      <PageCard
        title={label}
        action={<button type="button" className="btn btn-primary" onClick={openCreate}><i className="ri-add-line me-1" />Tambah Surat</button>}
      >
        <DataTable columns={columns} data={rows} emptyText="Belum ada surat" />
      </PageCard>
      <FormModal
        show={Boolean(modal)} size="lg" title={`${modal?.id ? 'Edit' : 'Tambah'} ${label}`}
        onHide={() => setModal(null)} onSubmit={submit} submitText={modal?.id ? 'Perbarui' : 'Simpan'}
      >
        <LetterFormFields type={type} form={form} />
      </FormModal>
    </>
  )
}
