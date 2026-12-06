// Prescription table ("Daftar Obat") of one visit. Shared by the doctor IGD / outpatient form, change-recipe and detail pages.
// Props:
//   recordId  - medical record id (string | number)
//   editable  - show the "Aksi" column with the delete button (default true); pass false for step 6/7 and detail pages
// Reads the prescription from the store (recipeItems) so it always reflects add/remove actions.
import { useMemo } from 'react'
import { actions, recipeItems, useClinicState } from '@/store/clinicStore.js'
import { notifyResult } from '@/components/Toast.jsx'
import { useConfirm } from '@/components/ConfirmModal.jsx'

export default function RecipeTable({ recordId, editable = true }) {
  const s = useClinicState()
  const confirm = useConfirm()
  const { items } = useMemo(() => recipeItems(s, recordId), [s, recordId])

  const remove = async (item) => {
    if (!(await confirm({ message: `Hapus obat "${item.name}" dari resep?` }))) return
    const res = item.kind === 'optional' ? actions.removeOptionalRecipeDrug(item.id) : actions.removeRecipeDrug(item.id)
    notifyResult(res, 'Obat Berhasil Dihapus!')
  }

  return (
    <div id="drugTable" className="table-responsive">
      <table className="table border">
        <thead>
          <tr>
            <th scope="col" className="border text-center py-2">No</th>
            <th scope="col" className="border text-center py-2">Nama Obat</th>
            <th scope="col" className="border text-center py-2">Satuan</th>
            <th scope="col" className="border text-center py-2">Quantity</th>
            <th scope="col" className="border text-center py-2">Dosis</th>
            <th scope="col" className="border py-2">Catatan</th>
            {editable && <th scope="col" className="border text-center py-2">Aksi</th>}
          </tr>
        </thead>
        <tbody>
          {items.length === 0 && (
            <tr>
              <td colSpan={editable ? 7 : 6} className="border text-center text-muted py-3">Belum ada obat dalam resep.</td>
            </tr>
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
              {editable && (
                <td className="border text-center py-2">
                  <button type="button" className="btn btn-danger btn-sm rounded-2" onClick={() => remove(item)} aria-label="Hapus obat">
                    <i className="ri-delete-bin-line text-white" style={{ fontSize: 18 }} />
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
