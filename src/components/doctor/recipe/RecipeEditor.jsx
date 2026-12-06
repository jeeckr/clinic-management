// "Buat Resep Obat" block of the doctor diagnosis / change-recipe pages (original component/create-drug + drug-table).
// SHARED prescription pieces (also used by the outpatient pages), all in src/components/doctor/recipe/:
//   RecipeEditor      props: recordId                 left: tabs "Obat Tersedia" / "Obat Tidak Tersedia" forms, right: "Daftar Obat" table
//                                                     (writes straight to the store via actions.addRecipeDrug / addOptionalRecipeDrug / remove*)
//   RecipeTable       props: recordId, editable=true  prescription table only (editable=false hides the "Aksi" column; detail pages)
//   RecipeResult      props: recordId                 "Hasil Resep Obat" read-only card (detail pages)
//   StockDrugForm / OptionalDrugForm   props: recordId
//   DiagnosisFields   props: form (useForm result), readOnly=false, hideDisease=false   "Diagnosa & Keluhan" card
//                     (field keys: complaint, icdCodeId, diseaseId, diagnosis)
//   RecordHistory     props: patientId, excludeRecordId   "Rekam Medik Pasien" table of finished visits (link to the record detail page)
//   VisitHeader       props: title, patient             card header "title + Nama / No. RM badge"
//   useRecipeGuard    hook: useRecipeGuard(recordId, steps) -> { record, rel, ok }  (route guard helper, see useRecipeGuard.js)
import { useState } from 'react'
import StockDrugForm from './StockDrugForm.jsx'
import OptionalDrugForm from './OptionalDrugForm.jsx'
import RecipeTable from './RecipeTable.jsx'

const TABS = [['stock', 'Obat Tersedia'], ['optional', 'Obat Tidak Tersedia']]

export default function RecipeEditor({ recordId }) {
  const [tab, setTab] = useState('stock')
  return (
    <div className="border rounded-3">
      <div className="border-bottom p-3">
        <h2 className="fw-bolder m-0">Buat Resep Obat</h2>
      </div>
      <div className="p-3">
        <div className="row">
          <div className="col-md-5 px-3 mb-4 mb-md-0" style={{ borderRight: '1px solid #dbdfe7' }}>
            <ul className="nav nav-pills nav-fill gap-3 mb-1" role="tablist">
              {TABS.map(([key, label]) => (
                <li key={key} className="nav-item" role="presentation">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === key}
                    className={`nav-link rounded-pill py-1 w-100 border border-1 border-primary ${tab === key ? 'active' : ''}`}
                    onClick={() => setTab(key)}
                  >
                    <span style={{ fontSize: 16 }}>{label}</span>
                  </button>
                </li>
              ))}
            </ul>
            <hr className="border border-1" />
            {tab === 'stock' ? <StockDrugForm recordId={recordId} /> : <OptionalDrugForm recordId={recordId} />}
          </div>
          <div className="col-md-7 px-3">
            <div className="d-flex flex-column gap-1 px-md-3">
              <h4>Daftar Obat</h4>
              <RecipeTable recordId={recordId} editable />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
