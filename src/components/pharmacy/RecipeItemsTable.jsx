import { formatRupiah } from '@/store/format.js'

const Th = ({ children }) => <th className="border text-center py-2">{children}</th>

/**
 * "Daftar Obat" table. items = recipeDetail().items; stockOf(drugId) -> available stock (omit to hide the stock column).
 * Not-in-stock and optional drugs are red, in-stock drugs green; a quantity above the stock is flagged.
 */
export default function RecipeItemsTable({ items, totalPrice, stockOf }) {
  const showStock = Boolean(stockOf)
  return (
    <div className="table-responsive">
      <table className="table border mb-0">
        <thead>
          <tr>
            <Th>No</Th><Th>Nama Obat</Th><Th>Quantity</Th><Th>Satuan</Th><Th>Dosis</Th>
            {showStock && <Th>Stok Tersedia</Th>}
            <th className="border py-2">Catatan</th><Th>Harga</Th>
          </tr>
        </thead>
        <tbody>
          {items.map((it, i) => {
            const outside = it.isNotExistStock || it.kind === 'optional'
            const stock = showStock && !outside ? stockOf(it.drugId) : null
            const short = stock != null && stock < it.quantity
            return (
              <tr key={`${it.kind}-${it.id}`}>
                <td className="border text-center py-2">{i + 1}</td>
                <td className="border text-center py-2"><span className={outside ? 'text-danger' : 'text-success'}>{it.name}</span></td>
                <td className="border text-center py-2">{it.quantity ?? 0}</td>
                <td className="border text-center py-2">{it.unit}</td>
                <td className="border text-center py-2">{it.dosis} X Sehari</td>
                {showStock && (
                  <td className="border text-center py-2">
                    {outside ? '-' : <span className={short ? 'text-danger fw-semibold' : ''}>{stock}{short ? ' (kurang)' : ''}</span>}
                  </td>
                )}
                <td className="border py-2">{it.note}</td>
                <td className="border text-end py-2 text-nowrap">{outside ? 'Rp -' : formatRupiah(it.price)}</td>
              </tr>
            )
          })}
          {items.length === 0 && (
            <tr><td colSpan={showStock ? 8 : 7} className="text-center text-muted py-3">Tidak ada obat pada resep ini</td></tr>
          )}
        </tbody>
        <tfoot>
          <tr>
            <th colSpan={showStock ? 7 : 6} className="text-center py-2 bg-secondary"><span className="text-white">TOTAL</span></th>
            <th className="text-end py-2 bg-success text-nowrap"><span className="text-white">{formatRupiah(totalPrice)}</span></th>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
