import { formatDate } from '@/store/dates.js'

const Line = ({ label, children }) => (
  <div className="form-group row mb-1">
    <label className="control-label col-sm-4 align-self-center mb-0">{label}</label>
    <span className="col-sm-1 align-self-center text-center mb-0 px-0 d-none d-sm-block">:</span>
    <div className="col-sm-7 ps-sm-0 align-self-center"><span>{children || '-'}</span></div>
  </div>
)

/** "Identitas Pasien" + "Triage" cards on top of the IGD form. Props: patient (patientById result). */
export default function IgdPatientHeader({ patient }) {
  const p = patient || {}
  return (
    <>
      <div className="col-md-7">
        <div className="card">
          <div className="card-header py-3"><h4 className="card-title mb-0">Identitas Pasien</h4></div>
          <div className="card-body">
            <Line label="Nama">{p.name}</Line>
            <Line label="Alamat">{p.address}</Line>
            <Line label="Tempat & Tanggal Lahir">{p.birthPlace ? `${p.birthPlace}, ${formatDate(p.birthDate)}` : ''}</Line>
            <Line label="Usia">{p.age != null ? `${p.age} Tahun` : ''}</Line>
            <Line label="Agama">{p.religion?.name}</Line>
            <Line label="Pekerjaan">{p.job?.name ?? p.jobStatus}</Line>
          </div>
        </div>
      </div>
      <div className="col-md-5">
        <div className="card">
          <div className="card-header py-3"><h4 className="card-title mb-0">Triage</h4></div>
          <div className="card-body">
            <div className="row g-3">
              {['#de0206', '#01e419', '#eee601', '#000'].map((c) => (
                <div key={c} className="col-6"><div className="rounded-3 w-100" style={{ height: 80, background: c }} /></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
