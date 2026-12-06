import { useMemo, useState } from 'react'
import { DonutChart } from '@/components/Charts.jsx'
import { PeriodFilter, RankCard, RecentVisitsCard, TodayCards } from '@/components/nurse/DashboardParts.jsx'
import { ExpiringDrugsCard, TopPatientCostCard } from '@/components/pharmacy/DashboardParts.jsx'
import {
  ageGroupStats, expiringDrugs, patientTypeStats, recentRecords, topDrugs, topPatientCosts, topPatients, useClinicState, visitTotals,
} from '@/store/clinicStore.js'

export default function DashboardPage() {
  const s = useClinicState()
  const [filters, setFilters] = useState({})
  const data = useMemo(() => ({
    totals: visitTotals(s),
    patients: topPatients(s, filters).map((x) => ({ key: x.patient?.id, name: x.patient?.name })),
    drugs: topDrugs(s, filters).map((x) => ({ key: x.drug?.id, name: x.name })),
    costs: topPatientCosts(s, filters),
    recent: recentRecords(s, filters),
    expiring: expiringDrugs(s, 6),
    age: ageGroupStats(s, filters),
    type: patientTypeStats(s, filters),
  }), [s, filters])

  return (
    <div className="row">
      <div className="col-12 mb-3"><PeriodFilter onApply={setFilters} /></div>
      <div className="col-12"><TodayCards totals={data.totals} /></div>
      <div className="col-md-6 col-xl-3 mb-4"><RankCard title="Top 10 Pasien" items={data.patients} image="/assets/img/patient.png" alt="Ikon Pasien" /></div>
      <div className="col-md-6 col-xl-3 mb-4"><RankCard title="Top 10 Obat" items={data.drugs} image="/assets/img/pills.png" alt="Ikon Obat" /></div>
      <div className="col-xl-6 mb-4"><TopPatientCostCard items={data.costs} /></div>
      <div className="col-xl-6 mb-4"><RecentVisitsCard records={data.recent} /></div>
      <div className="col-xl-6 mb-4"><ExpiringDrugsCard items={data.expiring} /></div>
      <div className="col-md-6 mb-4">
        <div className="card h-100">
          <div className="card-header"><h2 className="text-center mb-0">Grafik Usia</h2></div>
          <div className="card-body">
            <DonutChart labels={data.age.map((x) => x.name)} series={data.age.map((x) => x.value)} totalLabel="Total Pasien" />
          </div>
        </div>
      </div>
      <div className="col-md-6 mb-4">
        <div className="card h-100">
          <div className="card-header"><h2 className="text-center mb-0">Grafik Jenis Pasien</h2></div>
          <div className="card-body">
            <DonutChart labels={data.type.map((x) => x.name)} series={data.type.map((x) => x.value)} totalLabel="Total Pasien" />
          </div>
        </div>
      </div>
    </div>
  )
}
