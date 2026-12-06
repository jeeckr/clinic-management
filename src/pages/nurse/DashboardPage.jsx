import { useMemo, useState } from 'react'
import { DonutChart } from '@/components/Charts.jsx'
import { PeriodFilter, RankCard, RecentVisitsCard, TodayCards } from '@/components/nurse/DashboardParts.jsx'
import { ageGroupStats, patientTypeStats, recentRecords, topDiseases, topPatients, useClinicState, visitTotals } from '@/store/clinicStore.js'

export default function DashboardPage() {
  const s = useClinicState()
  const [filters, setFilters] = useState({})
  const data = useMemo(() => {
    const age = ageGroupStats(s, filters)
    const type = patientTypeStats(s, filters)
    return {
      totals: visitTotals(s),
      patients: topPatients(s, filters).map((x) => ({ key: x.patient?.id, name: x.patient?.name })),
      diseases: topDiseases(s, filters).map((x) => ({ key: x.disease?.id, name: x.disease?.name })),
      recent: recentRecords(s, filters),
      age, type,
    }
  }, [s, filters])

  return (
    <div className="row">
      <div className="col-12 mb-3"><PeriodFilter onApply={setFilters} /></div>
      <div className="col-12"><TodayCards totals={data.totals} /></div>
      <div className="col-md-6 col-xl-3 mb-4"><RankCard title="Top 10 Pasien" items={data.patients} image="/assets/img/patient.png" alt="Ikon Pasien" /></div>
      <div className="col-md-6 col-xl-3 mb-4"><RankCard title="Top 10 Penyakit" items={data.diseases} image="/assets/img/virus.png" alt="Ikon Penyakit" /></div>
      <div className="col-xl-6 mb-4"><RecentVisitsCard records={data.recent} /></div>
      <div className="col-md-6">
        <div className="card">
          <div className="card-header"><h2 className="text-center mb-0">Grafik Usia</h2></div>
          <div className="card-body">
            <DonutChart labels={data.age.map((x) => x.name)} series={data.age.map((x) => x.value)} totalLabel="Total Pasien" />
          </div>
        </div>
      </div>
      <div className="col-md-6">
        <div className="card">
          <div className="card-header"><h2 className="text-center mb-0">Grafik Jenis Pasien</h2></div>
          <div className="card-body">
            <DonutChart labels={data.type.map((x) => x.name)} series={data.type.map((x) => x.value)} totalLabel="Total Pasien" />
          </div>
        </div>
      </div>
    </div>
  )
}
