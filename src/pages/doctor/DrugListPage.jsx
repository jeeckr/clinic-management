import { useMemo } from 'react'
import DataTable from '@/components/DataTable.jsx'
import PageCard from '@/components/PageCard.jsx'
import { drugsWithStock, useClinicState } from '@/store/clinicStore.js'
import { formatDate } from '@/store/dates.js'
import { formatNumber } from '@/store/format.js'

function StockBadge({ stock }) {
  const color = stock <= 0 ? 'danger' : stock <= 10 ? 'warning' : 'success'
  return <span className={`badge bg-${color}-subtle text-${color} border border-${color} rounded px-3`}>{formatNumber(stock)}</span>
}

export default function DrugListPage() {
  const s = useClinicState()
  const drugs = useMemo(() => drugsWithStock(s), [s])

  const columns = [
    { key: 'name', header: 'Nama Obat', accessor: (d) => d.name, render: (d) => <span className="fw-semibold">{d.name}</span> },
    { key: 'code', header: 'Kode', accessor: (d) => d.code },
    { key: 'unit', header: 'Satuan', accessor: (d) => d.unit },
    { key: 'drugClass', header: 'Golongan', accessor: (d) => d.drugClass },
    { key: 'category', header: 'Kategori', accessor: (d) => d.category },
    { key: 'stock', header: 'Stok', headerClassName: 'text-center', className: 'text-center', accessor: (d) => d.stock, searchValue: () => '', render: (d) => <StockBadge stock={d.stock} /> },
    {
      key: 'expiry',
      header: 'Kedaluwarsa Terdekat',
      headerClassName: 'text-center',
      className: 'text-center',
      accessor: (d) => (d.nearestExpiry ? formatDate(d.nearestExpiry) : '-'),
      sortValue: (d) => d.nearestExpiry ?? '9999',
      searchValue: () => '',
    },
  ]

  return (
    <PageCard title="Daftar Obat">
      <DataTable columns={columns} data={drugs} rowKey="id" searchPlaceholder="Cari nama obat..." />
    </PageCard>
  )
}
