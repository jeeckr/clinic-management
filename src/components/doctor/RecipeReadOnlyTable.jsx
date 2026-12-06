/** Read-only prescription table (original drug-table without the action column). Props: items (recipeItems(...).items). */
export default function RecipeReadOnlyTable({ items }) {
  return (
    <div className="table-responsive">
      <table className="table border">
        <thead>
          <tr>
            <th className="border text-center py-2">No</th>
            <th className="border text-center py-2">Nama Obat</th>
            <th className="border text-center py-2">Satuan</th>
            <th className="border text-center py-2">Quantity</th>
            <th className="border text-center py-2">Dosis</th>
            <th className="border py-2">Catatan</th>
          </tr>
        </thead>
        <tbody>
          {items.length === 0 && (
            <tr><td colSpan={6} className="border text-center text-muted py-3">Tidak ada resep obat.</td></tr>
          )}
          {items.map((item, i) => (
            <tr key={`${item.kind}-${item.id}`}>
              <td className="border text-center py-2">{i + 1}</td>
              <td className="border text-center py-2">
                <span className={item.isNotExistStock ? 'text-danger' : 'text-success'}>{item.name}</span>
              </td>
              <td className="border text-center py-2">{item.unit}</td>
              <td className="border text-center py-2">{item.quantity ?? 0}</td>
              <td className="border text-center py-2">{item.dosis} X Sehari</td>
              <td className="border py-2">{item.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
