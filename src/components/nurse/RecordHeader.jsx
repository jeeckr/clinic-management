// Card header of the nurse exam pages: title on the left, "Nama / No. RM" pill on the right (as in the Blade views).
export default function RecordHeader({ title, patient }) {
  return (
    <div className="card-header py-3">
      <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap">
        <h1 className="mb-0 fw-bold">{title}</h1>
        <div className="badge bg-primary d-flex align-items-center justify-content-start gap-3 gap-md-5 py-2 px-3 rounded-3 flex-wrap">
          <div className="d-flex align-items-center gap-3">
            <h3 className="mb-0 text-white" style={{ fontSize: 16 }}>Nama</h3>
            <span>:</span>
            <div className="fw-semibold" style={{ fontSize: 16 }}>{patient?.name}</div>
          </div>
          <div className="d-flex align-items-center gap-3">
            <h3 className="mb-0 text-white" style={{ fontSize: 16 }}>No. RM</h3>
            <span>:</span>
            <div className="fw-semibold" style={{ fontSize: 16 }}>{patient?.medicalNumber}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
