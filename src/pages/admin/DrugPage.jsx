import { useMemo, useState } from 'react'
import { Button } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import PageCard from '@/components/PageCard.jsx'
import DataTable from '@/components/DataTable.jsx'
import { useConfirm } from '@/components/ConfirmModal.jsx'
import { notifyResult } from '@/components/Toast.jsx'
import { RowActions } from '@/components/admin/MasterCrudPage.jsx'
import DrugFormModal from '@/components/admin/DrugFormModal.jsx'
import DrugUnitsModal from '@/components/admin/DrugUnitsModal.jsx'
import { actions, drugsWithStock, useClinicState } from '@/store/clinicStore.js'
import { formatDateShort } from '@/store/dates.js'
import { formatNumber, formatRupiah } from '@/store/format.js'

export default function DrugPage() {
  const s = useClinicState()
  const confirm = useConfirm()
  const rows = useMemo(() => drugsWithStock(s), [s])
  const [editing, setEditing] = useState(null) // null | 'new' | drug
  const [unitsOpen, setUnitsOpen] = useState(false)

  const onDelete = async (d) => {
    if (await confirm({ title: 'Hapus Obat', message: `Hapus obat "${d.name}" beserta seluruh batch stok dan mutasinya?` })) {
      notifyResult(actions.deleteDrug(d.id), 'Data Berhasil Dihapus!')
    }
  }

  const columns = [
    { key: 'code', header: 'Kode' },
    { key: 'name', header: 'Nama Obat' },
    { key: 'drugClass', header: 'Golongan' },
    { key: 'category', header: 'Kategori' },
    { key: 'unit', header: 'Satuan' },
    { key: 'price', header: 'Harga', render: (d) => formatRupiah(d.price), className: 'text-end', headerClassName: 'text-end' },
    {
      key: 'stock', header: 'Stok', className: 'text-end', headerClassName: 'text-end',
      render: (d) => <span className={d.stock <= 10 ? 'text-danger fw-bold' : ''}>{formatNumber(d.stock)}</span>,
    },
    {
      key: 'nearestExpiry', header: 'Kadaluarsa Terdekat',
      render: (d) => (d.nearestExpiry ? formatDateShort(d.nearestExpiry) : '-'),
    },
    {
      key: 'actions', header: 'Aksi', sortable: false, searchable: false, className: 'text-center', headerClassName: 'text-center',
      render: (d) => (
        <RowActions
          onEdit={() => setEditing(d)}
          onDelete={() => onDelete(d)}
          extra={<Button as={Link} to={`/admin/obat/${d.id}/stok`} size="sm" variant="info" title="Stok Obat"><i className="ri-archive-line" /></Button>}
        />
      ),
    },
  ]

  return (
    <>
      <PageCard
        title="Master Obat"
        action={(
          <>
            <Button variant="outline-primary" onClick={() => setUnitsOpen(true)}><i className="ri-medicine-bottle-line me-1" />Satuan Obat</Button>
            <Button onClick={() => setEditing('new')}><i className="ri-add-line me-1" />Tambah Obat</Button>
          </>
        )}
      >
        <DataTable columns={columns} data={rows} initialSort={{ key: 'name', dir: 'asc' }} searchPlaceholder="Cari obat..." />
      </PageCard>
      <DrugFormModal show={editing !== null} drug={editing === 'new' ? null : editing} onHide={() => setEditing(null)} />
      <DrugUnitsModal show={unitsOpen} onHide={() => setUnitsOpen(false)} />
    </>
  )
}
