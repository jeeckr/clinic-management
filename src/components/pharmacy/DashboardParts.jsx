import DataTable from '@/components/DataTable.jsx'
import { DonutChart } from '@/components/Charts.jsx'
import EmptyState from '@/components/EmptyState.jsx'
import { formatDayDate } from '@/components/nurse/DashboardParts.jsx'
import { dateKey } from '@/store/dates.js'
import { formatRupiah } from '@/store/format.js'

/** "Data Obat Mendekati Kadaluarsa (Kurang Dari 6 Bulan)" table. items = expiringDrugs(s, 6). */
export function ExpiringDrugsCard({ items }) {
  const today = dateKey()
  const columns = [
    { key: 'name', header: 'Nama Obat', accessor: (x) => x.drug.name },
    {
      key: 'date', header: 'Tanggal Kadaluarsa', headerClassName: 'text-center', className: 'text-center',
      accessor: (x) => formatDayDate(x.stock.expiredDate), sortValue: (x) => x.stock.expiredDate,
      render: (x) => (
        <span className={x.stock.expiredDate < today ? 'text-danger fw-semibold' : ''}>
          {formatDayDate(x.stock.expiredDate)}{x.stock.expiredDate < today ? ' (Kadaluarsa)' : ''}
        </span>
      ),
    },
  ]
  return (
    <div className="card h-100">
      <div className="card-header"><h4 className="card-title mb-0">Data Obat Mendekati Kadaluarsa (Kurang Dari 6 Bulan)</h4></div>
      <div className="card-body">
        <DataTable columns={columns} data={items} rowKey={(x) => x.stock.id} initialPageSize={10} />
      </div>
    </div>
  )
}

/** Donut of the patients with the highest drug cost. items = topPatientCosts(s, filters). */
export function TopPatientCostCard({ items }) {
  return (
    <div className="card h-100">
      <div className="card-header"><h4 className="card-title mb-0">Top 10 Pasien (Biaya Tertinggi)</h4></div>
      <div className="card-body">
        {items.length === 0 ? (
          <EmptyState title="Belum ada data" />
        ) : (
          <>
            <DonutChart labels={items.map((x) => x.name)} series={items.map((x) => x.value)} totalLabel="Total Biaya" height={380} />
            <p className="text-muted small text-center mb-0 mt-2">Tertinggi: {items[0].name} ({formatRupiah(items[0].value)})</p>
          </>
        )}
      </div>
    </div>
  )
}
