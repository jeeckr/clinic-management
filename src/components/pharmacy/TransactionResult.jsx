import { formatDateTime } from '@/store/dates.js'
import { formatRupiah } from '@/store/format.js'

/** Transaction created when the recipe was processed. transaction = recipeDetail().transaction (with items). */
export default function TransactionResult({ transaction, highlight = false }) {
  if (!transaction) return null
  return (
    <div className={`border rounded-3 ${highlight ? 'border-success' : ''}`}>
      <div className="border-bottom p-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
        <h2 className="fw-bolder m-0">Transaksi Resep</h2>
        <span className="text-muted">{formatDateTime(transaction.date)}</span>
      </div>
      <div className="p-3">
        {highlight && (
          <div className="alert alert-success"><i className="ri-checkbox-circle-fill me-2" />Resep berhasil diproses. Stok obat telah dikurangi.</div>
        )}
        <div className="table-responsive">
          <table className="table border mb-0">
            <thead>
              <tr>
                <th className="border text-center py-2" style={{ width: 56 }}>No</th>
                <th className="border py-2">Nama Obat</th>
                <th className="border text-center py-2">Jumlah</th>
                <th className="border text-end py-2">Harga Per Item</th>
                <th className="border text-end py-2">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {transaction.items.map((it, i) => (
                <tr key={it.id}>
                  <td className="border text-center py-2">{i + 1}</td>
                  <td className="border py-2">{it.name}</td>
                  <td className="border text-center py-2">{it.quantity}</td>
                  <td className="border text-end py-2 text-nowrap">{formatRupiah(it.price)}</td>
                  <td className="border text-end py-2 text-nowrap">{formatRupiah(it.price * it.quantity)}</td>
                </tr>
              ))}
              {transaction.items.length === 0 && (
                <tr><td colSpan={5} className="text-center text-muted py-3">Tidak ada obat yang dikeluarkan</td></tr>
              )}
            </tbody>
            <tfoot>
              <tr>
                <th colSpan={4} className="text-center py-2 bg-secondary"><span className="text-white">TOTAL</span></th>
                <th className="text-end py-2 bg-success text-nowrap"><span className="text-white">{formatRupiah(transaction.totalPrice)}</span></th>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  )
}
