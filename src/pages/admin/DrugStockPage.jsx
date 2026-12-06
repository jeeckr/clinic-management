import { useMemo, useState } from 'react'
import { Button } from 'react-bootstrap'
import { Link, useParams } from 'react-router-dom'
import PageCard from '@/components/PageCard.jsx'
import DataTable from '@/components/DataTable.jsx'
import EmptyState from '@/components/EmptyState.jsx'
import FormModal from '@/components/FormModal.jsx'
import { FormField } from '@/components/Fields.jsx'
import { useConfirm } from '@/components/ConfirmModal.jsx'
import { notifyResult } from '@/components/Toast.jsx'
import { RowActions } from '@/components/admin/MasterCrudPage.jsx'
import useForm from '@/hooks/useForm.js'
import { actions, byId, drugStockBatches, useClinicState } from '@/store/clinicStore.js'
import { dateKey, formatDateShort } from '@/store/dates.js'
import { formatNumber } from '@/store/format.js'

const emptyForm = () => ({ date: dateKey(new Date()), quantity: '', expiredDate: '' })

export default function DrugStockPage() {
  const { drugId } = useParams()
  const s = useClinicState()
  const confirm = useConfirm()
  const drug = byId(s.drugs, drugId)
  const rows = useMemo(() => drugStockBatches(s, drugId), [s, drugId])
  const { values, bind, errors, setErrors, reset } = useForm(emptyForm())
  const [editing, setEditing] = useState(null) // null | 'new' | batch
  const today = dateKey(new Date())

  if (!drug) {
    return (
      <PageCard title="Stok Obat">
        <EmptyState title="Obat tidak ditemukan" action={<Link to="/admin/obat" className="btn btn-primary">Kembali ke Master Obat</Link>} />
      </PageCard>
    )
  }

  const openNew = () => { reset(emptyForm()); setEditing('new') }
  const openEdit = (b) => { reset({ date: b.date, quantity: b.quantity, expiredDate: b.expiredDate }); setEditing(b) }

  const submit = () => {
    const isNew = editing === 'new'
    const res = isNew ? actions.addDrugStock(drug.id, values) : actions.updateDrugStock(editing.id, values)
    if (notifyResult(res, isNew ? 'Data Berhasil Ditambahkan!' : 'Data Berhasil Diperbarui!')) setEditing(null)
    else setErrors(res.errors || {})
  }

  const onDelete = async (b) => {
    if (await confirm({ title: 'Hapus Batch Stok', message: 'Hapus batch stok ini? Sisa stok batch akan dikurangi dari total stok obat.' })) {
      notifyResult(actions.deleteDrugStock(b.id), 'Data Berhasil Dihapus!')
    }
  }

  const columns = [
    { key: 'date', header: 'Tanggal Masuk', render: (b) => formatDateShort(b.date) },
    { key: 'expiredDate', header: 'Tanggal Kadaluarsa', render: (b) => formatDateShort(b.expiredDate) },
    { key: 'quantity', header: 'Sisa Stok', className: 'text-end', headerClassName: 'text-end', render: (b) => formatNumber(b.quantity) },
    {
      key: 'status', header: 'Status', sortable: false, searchable: false,
      render: (b) => (b.expiredDate < today
        ? <span className="badge bg-danger">Kadaluarsa</span>
        : b.quantity === 0 ? <span className="badge bg-secondary">Habis</span> : <span className="badge bg-success">Tersedia</span>),
    },
    {
      key: 'actions', header: 'Aksi', sortable: false, searchable: false, className: 'text-center', headerClassName: 'text-center',
      render: (b) => <RowActions onEdit={() => openEdit(b)} onDelete={() => onDelete(b)} />,
    },
  ]

  return (
    <>
      <PageCard
        title={`Stok Obat: ${drug.name}`}
        subtitle={`Kode ${drug.code} | Total stok ${formatNumber(drug.stock)} ${drug.unit}`}
        action={(
          <>
            <Link to="/admin/obat" className="btn btn-outline-secondary"><i className="ri-arrow-left-line me-1" />Kembali</Link>
            <Button onClick={openNew}><i className="ri-add-line me-1" />Tambah Stok</Button>
          </>
        )}
      >
        <DataTable columns={columns} data={rows} initialSort={{ key: 'date', dir: 'desc' }} emptyText="Belum ada batch stok" />
      </PageCard>
      <FormModal show={editing !== null} title={editing === 'new' ? 'Tambah Stok' : 'Ubah Stok'} size="sm" onHide={() => setEditing(null)} onSubmit={submit}>
        <FormField label="Tanggal Masuk" type="date" required {...bind('date')} />
        <FormField label={editing === 'new' ? 'Jumlah' : 'Sisa Stok'} type="number" min={editing === 'new' ? 1 : 0} required {...bind('quantity')} />
        <FormField label="Tanggal Kadaluarsa" type="date" required error={errors.expiredDate} {...bind('expiredDate')} />
      </FormModal>
    </>
  )
}
