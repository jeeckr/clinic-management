import { useMemo } from 'react'
import PageCard from '@/components/PageCard.jsx'
import RecipeTable from '@/components/pharmacy/RecipeTable.jsx'
import { pharmacyRecords, useClinicState } from '@/store/clinicStore.js'

export default function RecipeListPage() {
  const s = useClinicState()
  const records = useMemo(() => pharmacyRecords(s), [s])
  return (
    <PageCard title="Daftar Pembuatan Resep Obat">
      <RecipeTable records={records} />
    </PageCard>
  )
}
