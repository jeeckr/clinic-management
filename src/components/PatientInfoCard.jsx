import { formatDate } from '@/store/dates.js'
import { genderLabel } from '@/store/format.js'

const Row = ({ label, children }) => (
  <div className="col-md-6 col-lg-4 mb-2">
    <small className="text-muted d-block">{label}</small>
    <span className="fw-medium">{children || '-'}</span>
  </div>
)

/**
 * Patient summary card used on the nurse/doctor/staff pages.
 * Props: patient (from patientById/patientView so `job` and `religion` are objects), record (optional visit: shows visit date + care type),
 * title='Data Pasien', children (extra content in the footer area).
 */
export default function PatientInfoCard({ patient, record, title = 'Data Pasien', children }) {
  if (!patient) return null
  return (
    <div className="card">
      <div className="card-header d-flex align-items-center gap-3">
        <img src="/assets/img/patient.png" alt="" style={{ width: 48, height: 48, objectFit: 'contain' }} />
        <div>
          <h5 className="mb-0">{patient.name}</h5>
          <small className="text-muted">{title} - No. RM {patient.medicalNumber}</small>
        </div>
      </div>
      <div className="card-body">
        <div className="row">
          <Row label="NIK">{patient.nik}</Row>
          <Row label="Jenis Pasien">{patient.type}</Row>
          <Row label="No. BPJS">{patient.bpjsNumber}</Row>
          <Row label="Jenis Kelamin">{genderLabel(patient.gender)}</Row>
          <Row label="Tempat, Tanggal Lahir">{`${patient.birthPlace}, ${formatDate(patient.birthDate)}`}</Row>
          <Row label="Usia">{`${patient.age} tahun`}</Row>
          <Row label="Agama">{patient.religion?.name}</Row>
          <Row label="Pekerjaan">{patient.job?.name}</Row>
          <Row label="No. Telepon">{patient.phoneNumber}</Row>
          <div className="col-12 mb-2">
            <small className="text-muted d-block">Alamat</small>
            <span className="fw-medium">{patient.address || '-'}</span>
          </div>
          {record && (
            <>
              <Row label="Tanggal Kunjungan">{formatDate(record.visitDate)}</Row>
              <Row label="Jenis Perawatan">{record.careType}</Row>
            </>
          )}
        </div>
        {children}
      </div>
    </div>
  )
}
