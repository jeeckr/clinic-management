import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import EmptyState from '@/components/EmptyState.jsx'
import PageCard from '@/components/PageCard.jsx'
import { IgdAssessment, Row, SupportExam } from '@/components/doctor/ExamSummary.jsx'
import RecipeReadOnlyTable from '@/components/doctor/RecipeReadOnlyTable.jsx'
import { getMedicalRecordRelation, useClinicState } from '@/store/clinicStore.js'
import { CARE_TYPE } from '@/store/constants.js'
import { formatDate } from '@/store/dates.js'

const Section = ({ title, children }) => (
  <div className="border rounded-3">
    <div className="border-bottom p-3"><h2 className="fw-bolder m-0">{title}</h2></div>
    <div className="p-3">{children}</div>
  </div>
)

export default function MedicalRecordDetailPage() {
  const { patientId, recordId } = useParams()
  const s = useClinicState()
  const rel = useMemo(() => getMedicalRecordRelation(s, recordId), [s, recordId])
  const back = `/dokter/pasien/${patientId}`

  if (!rel || String(rel.patient?.id) !== String(patientId)) {
    return (
      <PageCard title="Detail Rekam Medik">
        <EmptyState title="Rekam medik tidak ditemukan" action={<Link to="/dokter/pasien" className="btn btn-warning rounded-pill px-4">Kembali</Link>} />
      </PageCard>
    )
  }

  const { medicalRecord: record, patient, diagnosis } = rel
  const igd = record.careType === CARE_TYPE.IGD

  return (
    <div className="card">
      <div className="card-header py-3">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
          <h1 className="mb-0 fw-bold">Detail Rekam Medik</h1>
          <div className="badge bg-primary d-flex flex-wrap align-items-center gap-3 gap-md-5 py-2 px-3 rounded-3 text-white">
            <div className="d-flex align-items-center gap-2">
              <span style={{ fontSize: 16 }}>Nama</span><span>:</span>
              <span className="fw-semibold" style={{ fontSize: 16 }}>{patient.name}</span>
            </div>
            <div className="d-flex align-items-center gap-2">
              <span style={{ fontSize: 16 }}>No. RM</span><span>:</span>
              <span className="fw-semibold" style={{ fontSize: 16 }}>{patient.medicalNumber}</span>
            </div>
          </div>
        </div>
      </div>
      <div className="card-body">
        <div className="d-flex flex-column gap-5 w-100">
          <Section title="Data Rekam Medik">
            <div className="row">
              <div className="col-md-6">
                <Row label="Jenis Pemeriksaan" className="mb-1"><span>{record.careType ?? '-'}</span></Row>
                <Row label="Tanggal" className="mb-1"><span>{formatDate(record.visitDate)}</span></Row>
                <Row label="Kode ICD-10" className="mb-1"><span>{diagnosis?.icdCode?.code ?? '-'}</span></Row>
                <Row label="Penyakit" className="mb-1"><span>{record.disease?.name ?? '-'}</span></Row>
              </div>
              <div className="col-md-6">
                <Row label="Keluhan" className="mb-1"><span>{diagnosis?.complaint ?? '-'}</span></Row>
                <Row label="Diagnosa" className="mb-1"><span>{diagnosis?.diagnosis ?? '-'}</span></Row>
              </div>
            </div>
          </Section>

          {igd && (
            <Section title="Hasil Pengkajian">
              <IgdAssessment rel={rel} s={s} compact />
            </Section>
          )}

          <SupportExam rel={rel} careType={record.careType} />

          <Section title="Hasil Resep Obat">
            <RecipeReadOnlyTable items={[...rel.drugRecipes]} />
          </Section>

          <div className="d-flex justify-content-end">
            <Link to={back} className="btn btn-warning btn-lg rounded-pill">Kembali</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
