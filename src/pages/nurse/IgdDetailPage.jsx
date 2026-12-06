import { Link, useParams } from 'react-router-dom'
import PageCard from '@/components/PageCard.jsx'
import { IgdAssessment } from '@/components/doctor/ExamSummary.jsx'
import IgdPatientHeader from '@/components/nurse/igd/IgdPatientHeader.jsx'
import { getMedicalRecordRelation, useClinicState } from '@/store/clinicStore.js'

const LIST = '/perawat/pasien'

export default function IgdDetailPage() {
  const { recordId } = useParams()
  const s = useClinicState()
  const rel = getMedicalRecordRelation(s, recordId)

  if (!rel) {
    return (
      <PageCard title="Detail Pemeriksaan IGD">
        <p>Data kunjungan tidak ditemukan.</p>
        <Link to={LIST} className="btn btn-secondary rounded-pill">Kembali</Link>
      </PageCard>
    )
  }

  return (
    <div className="row">
      <IgdPatientHeader patient={rel.patient} />
      <div className="col-md-12">
        <div className="card">
          <div className="card-header py-3"><h4 className="card-title mb-0">Pengkajian</h4></div>
          <div className="card-body d-flex flex-column gap-4">
            {rel.general ? (
              <IgdAssessment rel={rel} s={s} />
            ) : (
              <p className="mb-0 text-muted">Pengkajian IGD belum diisi.</p>
            )}
            <div className="d-flex justify-content-end">
              <Link to={LIST} className="btn btn-secondary btn-lg rounded-pill">Kembali</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
