// Route guard helper for the doctor visit pages.
//   const { s, rel, status } = useRecipeGuard(recordId, [2])   // status: 'ok' | 'missing' | 'wrong-step'
// `rel` is getMedicalRecordRelation(s, recordId) (null when missing). Pages render <Navigate to="/dokter/pasien" replace /> unless status === 'ok'.
import { useMemo } from 'react'
import { getMedicalRecordRelation, useClinicState } from '@/store/clinicStore.js'

export default function useRecipeGuard(recordId, steps, careType) {
  const s = useClinicState()
  const rel = useMemo(() => getMedicalRecordRelation(s, recordId), [s, recordId])
  let status = 'ok'
  if (!rel) status = 'missing'
  else if (!steps.includes(rel.medicalRecord.checkStep) || (careType && rel.medicalRecord.careType !== careType)) status = 'wrong-step'
  return { s, rel, status }
}
