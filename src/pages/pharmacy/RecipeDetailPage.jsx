import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import EmptyState from '@/components/EmptyState.jsx'
import PatientInfoCard from '@/components/PatientInfoCard.jsx'
import RecipeItemsTable from '@/components/pharmacy/RecipeItemsTable.jsx'
import TransactionResult from '@/components/pharmacy/TransactionResult.jsx'
import StatusBadge from '@/components/StatusBadge.jsx'
import { useConfirm } from '@/components/ConfirmModal.jsx'
import { notifyResult } from '@/components/Toast.jsx'
import { actions, patientById, recipeDetail, useClinicState } from '@/store/clinicStore.js'
import { CHECK_STEP } from '@/store/constants.js'
import { dateKey } from '@/store/dates.js'

export default function RecipeDetailPage() {
  const { recordId } = useParams()
  const s = useClinicState()
  const confirm = useConfirm()
  const [justProcessed, setJustProcessed] = useState(false)
  const [saving, setSaving] = useState(false)
  const detail = useMemo(() => recipeDetail(s, recordId), [s, recordId])
  const patient = useMemo(() => (detail ? patientById(s, detail.record.patientId) : null), [s, detail])

  if (!detail || ![CHECK_STEP.WAITING_PHARMACY, CHECK_STEP.DONE].includes(detail.record.checkStep)) {
    return (
      <div className="card"><div className="card-body">
        <EmptyState title="Resep tidak ditemukan atau belum siap diproses" />
        <div className="text-center"><Link to="/apoteker/resep-obat" className="btn btn-secondary rounded-pill">Kembali</Link></div>
      </div></div>
    )
  }

  const { record, items, totalPrice, transaction } = detail
  const done = record.checkStep === CHECK_STEP.DONE
  const today = dateKey()
  const stockOf = (drugId) =>
    s.drugStocks.filter((b) => b.drugId === drugId && b.expiredDate >= today).reduce((t, b) => t + b.quantity, 0)
  const lacking = items.filter((it) => it.kind === 'stock' && !it.isNotExistStock && stockOf(it.drugId) < it.quantity)
  const outside = items.filter((it) => it.kind === 'optional' || it.isNotExistStock)

  const process = async () => {
    const msg = lacking.length
      ? `Stok ${lacking.map((x) => x.name).join(', ')} tidak mencukupi, hanya sisa stok yang akan dikeluarkan. Lanjutkan proses resep?`
      : 'Proses resep ini dan keluarkan obat dari stok?'
    if (!(await confirm({ title: 'Proses Resep', message: msg, confirmText: 'Ya, Selesai', variant: 'success' }))) return
    setSaving(true)
    const res = actions.processRecipe(recordId)
    setSaving(false)
    if (notifyResult(res, 'Resep Berhasil Diproses!')) setJustProcessed(true)
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div className="card">
        <div className="card-header py-3 d-flex flex-wrap align-items-center justify-content-between gap-3">
          <h1 className="mb-0 fw-bold h2">{done ? 'Detail Resep Obat' : 'Tebus Resep Obat'}</h1>
          <div className="d-flex align-items-center gap-2">
            <StatusBadge step={record.checkStep} role="pharmacy" />
            <div className="badge bg-primary d-flex flex-wrap align-items-center gap-3 py-2 px-3 rounded-3 fs-6 fw-normal">
              <span>Nama : <strong>{record.patient?.name}</strong></span>
              <span>No. RM : <strong>{record.patient?.medicalNumber}</strong></span>
            </div>
          </div>
        </div>
        <div className="card-body d-flex flex-column gap-4">
          <PatientInfoCard patient={patient} record={record} />

          {record.diagnosis && (
            <div className="border rounded-3 p-3">
              <small className="text-muted d-block">Diagnosis{record.disease ? ` - ${record.disease.name}` : ''}</small>
              <span className="fw-medium">{record.diagnosis.diagnosis || '-'}</span>
            </div>
          )}

          {!done && lacking.length > 0 && (
            <div className="alert alert-warning mb-0">
              <i className="ri-alert-fill me-2" />Stok tidak mencukupi untuk: <strong>{lacking.map((x) => x.name).join(', ')}</strong>.
            </div>
          )}
          {!done && outside.length > 0 && (
            <div className="alert alert-info mb-0">
              <i className="ri-information-fill me-2" />{outside.length} obat berwarna merah berada di luar stok klinik dan tidak dihitung dalam transaksi.
            </div>
          )}

          <div className="border rounded-3">
            <div className="border-bottom p-3"><h2 className="fw-bolder m-0">Daftar Obat</h2></div>
            <div className="p-3">
              <RecipeItemsTable items={items} totalPrice={totalPrice} stockOf={done ? undefined : stockOf} />
            </div>
          </div>

          {done && <TransactionResult transaction={transaction} highlight={justProcessed} />}

          <div className="d-flex align-items-center justify-content-end gap-3">
            <Link to="/apoteker/resep-obat" className="btn btn-secondary btn-lg rounded-pill">Kembali</Link>
            {!done && (
              <button type="button" className="btn btn-success btn-lg rounded-pill" onClick={process} disabled={saving}>Selesai</button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
