import FormRow from '@/components/staff/FormRow.jsx'
import { genderLabel } from '@/store/format.js'
import { formatDate } from '@/store/dates.js'

const Field = ({ id, value, area }) =>
  area ? (
    <textarea id={id} className="form-control py-2" rows={4} value={value ?? ''} disabled readOnly />
  ) : (
    <input id={id} className="form-control py-2" value={value ?? ''} disabled readOnly />
  )

/** Read-only patient information (original staff/patient/detail disabled form). Props: patient (from patientById), parentName (optional). */
export default function PatientReadonlyInfo({ patient: p, employee }) {
  const r = p.responsible || {}
  const e = p.emergencyResponsible || {}
  return (
    <div className="cust-form-elements row">
      <div className="col-md-6">
        {p.parentNik && (
          <FormRow label="NIK Karyawan" name="parentNik"><Field id="parentNik" value={employee ? `${p.parentNik} - ${employee.name}` : p.parentNik} /></FormRow>
        )}
        <FormRow label="NIK" name="nik"><Field id="nik" value={p.nik} /></FormRow>
        <FormRow label="Jenis Pasien" name="type"><Field id="type" value={p.type} /></FormRow>
        <FormRow label="Nama Pasien" name="name"><Field id="name" value={p.name} /></FormRow>
        <FormRow label="Nama Alias" name="aliasName"><Field id="aliasName" value={p.aliasName} /></FormRow>
        <FormRow label="Agama" name="religion"><Field id="religion" value={p.religion?.name} /></FormRow>
        <FormRow label="Tempat Lahir" name="birthPlace"><Field id="birthPlace" value={p.birthPlace} /></FormRow>
        <FormRow label="Tanggal Lahir" name="birthDate"><Field id="birthDate" value={formatDate(p.birthDate)} /></FormRow>
        <FormRow label="Usia" name="age"><Field id="age" value={p.age} /></FormRow>
        <FormRow label="Jenis Kelamin" name="gender"><Field id="gender" value={genderLabel(p.gender)} /></FormRow>
        <FormRow label="Alamat" name="address" top><Field id="address" value={p.address} area /></FormRow>
        <FormRow label="No Telepon" name="phoneNumber"><Field id="phoneNumber" value={p.phoneNumber} /></FormRow>
        <FormRow label="Pekerjaan" name="job"><Field id="job" value={p.job?.name} /></FormRow>
        <FormRow label="Status Bekerja" name="jobStatus"><Field id="jobStatus" value={p.jobStatus} /></FormRow>
        <FormRow label="No Telepon Perusahaan" name="companyPhoneNumber"><Field id="companyPhoneNumber" value={p.companyPhoneNumber} /></FormRow>
      </div>
      <div className="col-md-6">
        <FormRow label="No Kartu BPJS" name="bpjsNumber"><Field id="bpjsNumber" value={p.bpjsNumber} /></FormRow>
        <FormRow label="Nama Penanggung Jawab Pasien" name="responsibleName"><Field id="responsibleName" value={r.name} /></FormRow>
        <FormRow label="Alamat Penanggung Jawab" name="responsibleAddress" top><Field id="responsibleAddress" value={r.address} area /></FormRow>
        <FormRow label="No Telepon Penanggung Jawab" name="responsiblePhone"><Field id="responsiblePhone" value={r.phoneNumber} /></FormRow>
        <FormRow label="Status Bekerja" name="responsibleJobStatus"><Field id="responsibleJobStatus" value={r.jobStatus} /></FormRow>
        <FormRow label="Pekerjaan" name="responsibleJob"><Field id="responsibleJob" value={p.responsibleJob?.name} /></FormRow>
        <FormRow label="Hubungan Dengan Pasien" name="responsibleRel"><Field id="responsibleRel" value={r.relationshipType} /></FormRow>
        <FormRow label="Kontak Darurat" name="emergencyPhone"><Field id="emergencyPhone" value={e.phoneNumber} /></FormRow>
        <FormRow label="Hubungan Dengan Pasien" name="emergencyRel"><Field id="emergencyRel" value={e.relationshipType} /></FormRow>
      </div>
    </div>
  )
}
