import { useMemo, useRef, useState } from 'react'
import { Button } from 'react-bootstrap'
import PageCard from '@/components/PageCard.jsx'
import DataTable from '@/components/DataTable.jsx'
import FormModal from '@/components/FormModal.jsx'
import { FormField, FieldError } from '@/components/Fields.jsx'
import { useConfirm } from '@/components/ConfirmModal.jsx'
import { notify, notifyResult } from '@/components/Toast.jsx'
import { RowActions } from '@/components/admin/MasterCrudPage.jsx'
import useForm from '@/hooks/useForm.js'
import { actions, usersByRole, useClinicState } from '@/store/clinicStore.js'

const EMPTY = { name: '', nip: '', email: '', password: '', photo: null }
const MAX_BYTES = 1024 * 1024

const Avatar = ({ src, name }) => (src
  ? <img src={src} alt={name} className="rounded-circle" style={{ width: 36, height: 36, objectFit: 'cover' }} />
  : <span className="rounded-circle bg-primary-subtle text-primary d-inline-flex align-items-center justify-content-center fw-bold" style={{ width: 36, height: 36 }}>{name?.[0]?.toUpperCase()}</span>)

/** Photo picker storing the image as a data URL (max 1 MB). */
function PhotoField({ value, onChange, error }) {
  const input = useRef(null)
  const pick = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) return notify.error('File harus berupa gambar.')
    if (file.size > MAX_BYTES) return notify.error('Ukuran foto maksimal 1 MB.')
    const reader = new FileReader()
    reader.onload = () => onChange(reader.result)
    reader.readAsDataURL(file)
    e.target.value = ''
  }
  return (
    <div className="mb-3">
      <label className="form-label d-block">Foto</label>
      <div className="d-flex align-items-center gap-3">
        <Avatar src={value} name="Foto" />
        <input ref={input} type="file" accept="image/*" className="d-none" onChange={pick} />
        <Button type="button" size="sm" variant="outline-primary" onClick={() => input.current?.click()}>Pilih Foto</Button>
        {value && <Button type="button" size="sm" variant="outline-danger" onClick={() => onChange(null)}>Hapus Foto</Button>}
      </div>
      <FieldError error={error} />
    </div>
  )
}

/**
 * Generic account management page for one role. Props: role ('staff'|'nurse'|'doctor'|'pharmacy'), title, label (e.g. "Perawat").
 * Fields: name, nip, email, password (blank on edit = unchanged), optional photo (data URL).
 */
export default function UserCrudPage({ role, title, label }) {
  const s = useClinicState()
  const confirm = useConfirm()
  const rows = useMemo(() => usersByRole(s, role), [s, role])
  const { values, bind, set, errors, setErrors, reset } = useForm(EMPTY)
  const [editing, setEditing] = useState(null)

  const openNew = () => { reset(EMPTY); setEditing('new') }
  const openEdit = (u) => {
    reset({ name: u.name, nip: u.nip || '', email: u.email, password: '', photo: u.photo ?? null })
    setEditing(u)
  }

  const submit = () => {
    const isNew = editing === 'new'
    const errs = {}
    if (isNew && !values.password) errs.password = 'Password wajib diisi.'
    else if (values.password && values.password.length < 6) errs.password = 'Password minimal 6 karakter.'
    if (Object.keys(errs).length) return setErrors(errs)
    const res = isNew ? actions.createUser(role, values) : actions.updateUser(role, editing.id, values)
    if (notifyResult(res, isNew ? 'Data Berhasil Ditambahkan!' : 'Data Berhasil Diperbarui!')) setEditing(null)
    else setErrors(res.errors || {})
  }

  const onDelete = async (u) => {
    if (await confirm({ title: `Hapus ${label}`, message: `Hapus akun ${u.name}? Data yang dihapus tidak dapat dikembalikan.` })) {
      notifyResult(actions.deleteUser(role, u.id), 'Data Berhasil Dihapus!')
    }
  }

  const columns = [
    { key: 'photo', header: 'Foto', sortable: false, searchable: false, render: (u) => <Avatar src={u.photo} name={u.name} /> },
    { key: 'name', header: 'Nama' },
    { key: 'nip', header: 'NIP' },
    { key: 'email', header: 'Email' },
    {
      key: 'actions', header: 'Aksi', sortable: false, searchable: false, className: 'text-center', headerClassName: 'text-center',
      render: (u) => <RowActions onEdit={() => openEdit(u)} onDelete={() => onDelete(u)} />,
    },
  ]

  return (
    <>
      <PageCard title={title} action={<Button onClick={openNew}><i className="ri-add-line me-1" />Tambah {label}</Button>}>
        <DataTable columns={columns} data={rows} initialSort={{ key: 'name', dir: 'asc' }} searchPlaceholder="Cari nama, NIP, email..." />
      </PageCard>
      <FormModal show={editing !== null} title={editing === 'new' ? `Tambah ${label}` : `Ubah ${label}`} onHide={() => setEditing(null)} onSubmit={submit}>
        <FormField label="Nama" required placeholder={`Nama ${label.toLowerCase()}`} {...bind('name')} />
        <FormField label="NIP" placeholder="Nomor induk pegawai" {...bind('nip')} />
        <FormField label="Email" type="email" required placeholder="nama@example.com" {...bind('email')} />
        <FormField
          label="Password" type="password" required={editing === 'new'} autoComplete="new-password" placeholder="Minimal 6 karakter"
          help={editing === 'new' ? undefined : 'Kosongkan jika tidak ingin mengubah password.'} {...bind('password')}
        />
        <PhotoField value={values.photo} onChange={(v) => set('photo', v)} error={errors.photo} />
      </FormModal>
    </>
  )
}
