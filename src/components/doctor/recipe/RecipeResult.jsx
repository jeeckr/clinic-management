// "Hasil Resep Obat" read-only card for detail pages. Props: recordId.
import RecipeTable from './RecipeTable.jsx'

export default function RecipeResult({ recordId }) {
  return (
    <div className="border rounded-3">
      <div className="border-bottom p-3">
        <h2 className="fw-bolder m-0">Hasil Resep Obat</h2>
      </div>
      <div className="p-3">
        <RecipeTable recordId={recordId} editable={false} />
      </div>
    </div>
  )
}
