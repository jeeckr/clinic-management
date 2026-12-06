import { useMemo, useState } from 'react'
import { Button } from 'react-bootstrap'
import PageCard from '@/components/PageCard.jsx'
import DataTable from '@/components/DataTable.jsx'
import FormModal from '@/components/FormModal.jsx'
import { FormField, SelectField } from '@/components/Fields.jsx'
import { useConfirm } from '@/components/ConfirmModal.jsx'
import { notifyResult } from '@/components/Toast.jsx'
import useForm from '@/hooks/useForm.js'
import { useClinicState } from '@/store/clinicStore.js'

export const RowActions = ({ onEdit, onDelete, extra }) => (
  <div className="d-flex gap-1 justify-content-center flex-nowrap">
    {extra}
    <Button size="sm" variant="warning" title="Ubah" onClick={onEdit}><i className="ri-edit-line" /></Button>
    <Button size="sm" variant="danger" title="Hapus" onClick={onDelete}><i className="ri-delete-bin-line" /></Button>
  </div>
)

/**
 * Generic master-data page: DataTable + add/edit modal + delete confirm.
 * config: { title, singular, list(s) -> rows, columns (data columns), fields [{ name, label, type, as, options, required, placeholder, help }],
 *           create(form), update(id, form), remove(id), initialSort, searchPlaceholder, modalSize }
 */
export default function MasterCrudPage({ config }) {
  const { title, singular, list, columns, fields, create, update, remove, initialSort, searchPlaceholder, modalSize } = config
  const s = useClinicState()
  const confirm = useConfirm()
  const rows = useMemo(() => list(s), [s, list])
  const empty = useMemo(() => Object.fromEntries(fields.map((f) => [f.name, ''])), [fields])
  const { values, bind, setErrors, reset } = useForm(empty)
  const [editing, setEditing] = useState(null) // null | 'new' | row
  const [loading, setLoading] = useState(false)

  const openNew = () => { reset(empty); setEditing('new') }
  const openEdit = (row) => {
    reset(Object.fromEntries(fields.map((f) => [f.name, row[f.name] ?? ''])))
    setEditing(row)
  }

  const submit = () => {
    setLoading(true)
    const res = editing === 'new' ? create(values) : update(editing.id, values)
    setLoading(false)
    if (notifyResult(res, editing === 'new' ? 'Data Berhasil Ditambahkan!' : 'Data Berhasil Diperbarui!')) setEditing(null)
    else setErrors(res.errors || {})
  }

  const onDelete = async (row) => {
    if (await confirm({ title: `Hapus ${singular}`, message: `Hapus ${singular.toLowerCase()} ini? Data yang dihapus tidak dapat dikembalikan.` })) {
      notifyResult(remove(row.id), 'Data Berhasil Dihapus!')
    }
  }

  const cols = [
    ...columns,
    {
      key: 'actions', header: 'Aksi', sortable: false, searchable: false, className: 'text-center', headerClassName: 'text-center',
      render: (row) => <RowActions onEdit={() => openEdit(row)} onDelete={() => onDelete(row)} />,
    },
  ]

  return (
    <>
      <PageCard
        title={title}
        action={<Button onClick={openNew}><i className="ri-add-line me-1" />Tambah {singular}</Button>}
      >
        <DataTable columns={cols} data={rows} initialSort={initialSort} searchPlaceholder={searchPlaceholder} />
      </PageCard>
      <FormModal
        show={editing !== null}
        title={editing === 'new' ? `Tambah ${singular}` : `Ubah ${singular}`}
        size={modalSize}
        loading={loading}
        onHide={() => setEditing(null)}
        onSubmit={submit}
      >
        {fields.map((f) => (f.options
          ? <SelectField key={f.name} label={f.label} required={f.required} options={f.options} {...bind(f.name)} />
          : <FormField key={f.name} label={f.label} required={f.required} type={f.type} as={f.as} placeholder={f.placeholder} help={f.help} min={f.min} max={f.max} {...bind(f.name)} />
        ))}
      </FormModal>
    </>
  )
}

