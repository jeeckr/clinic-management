import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { actions, employeesForSelect, useClinicState } from '@/store/clinicStore.js'
import { GENDERS, JOB_STATUSES, PATIENT_TYPES, RELATIONSHIPS } from '@/store/constants.js'
import { ageFromBirth } from '@/store/dates.js'
import { notify, notifyResult } from '@/components/Toast.jsx'
import useForm from '@/hooks/useForm.js'
import FormRow from '@/components/staff/FormRow.jsx'

export const EMPTY_PATIENT_FORM = {
  type: '', name: '', aliasName: '', gender: '', birthPlace: '', birthDate: '', age: '', nik: '', employeeSelect: '', religionId: '', jobId: '',
  jobStatus: '', phoneNumber: '', companyPhoneNumber: '', address: '', bpjsNumber: '', careType: '',
  responsibleName: '', responsibleJobId: '', responsibleJobStatus: '', responsiblePhoneNumber: '', responsibleAddress: '', responsibleRelationshipType: '',
  emergencyRelationshipType: '', emergencyPhoneNumber: '',
}

// Fields the original browser `required` attributes enforced (the store itself is more lenient on these).
const LOCAL_REQUIRED = [
  ['aliasName', 'Nama alias'], ['phoneNumber', 'No telepon'], ['responsibleAddress', 'Alamat penanggung jawab'],
  ['responsibleJobId', 'Pekerjaan penanggung jawab'], ['responsibleJobStatus', 'Status bekerja penanggung jawab'],
  ['responsibleRelationshipType', 'Hubungan dengan pasien'],
]

const Row = FormRow

/**
 * Patient registration / edit form (original staff/patient-registration and staff/patient/edit views).
 * Props: mode 'create' | 'edit', initial (form values), patientId (edit only).
 */
export default function PatientForm({ mode = 'create', initial = EMPTY_PATIENT_FORM, patientId }) {
  const s = useClinicState()
  const navigate = useNavigate()
  const { values, set, bind, errors, setErrors } = useForm(initial)
  const [keyword, setKeyword] = useState('')
  const edit = mode === 'edit'

  const employees = useMemo(() => employeesForSelect(s, keyword), [s, keyword])
  const family = values.type === 'Keluarga'
  const selectedEmployee = s.patients.find((p) => String(p.id) === String(values.employeeSelect))
  const familyNik = selectedEmployee && !edit ? `${selectedEmployee.nik}-${s.patients.filter((p) => p.parentNik === selectedEmployee.nik).length + 1}` : null

  const cls = (name, base) => `${base} py-2 ${errors[name] ? 'is-invalid' : ''}`
  const input = (name, extra = {}) => {
    const b = bind(name)
    return <input id={name} className={cls(name, 'form-control')} name={name} value={b.value} onChange={b.onChange} {...extra} />
  }
  const area = (name, placeholder) => {
    const b = bind(name)
    return <textarea id={name} className={cls(name, 'form-control')} rows={5} placeholder={placeholder} name={name} value={b.value} onChange={b.onChange} />
  }
  const select = (name, options, placeholder) => {
    const b = bind(name)
    return (
      <select id={name} className={cls(name, 'form-select')} name={name} value={b.value} onChange={b.onChange}>
        <option value="" disabled>{placeholder}</option>
        {options.map((o) => (typeof o === 'object' ? <option key={o.value} value={o.value}>{o.label}</option> : <option key={o} value={o}>{o}</option>))}
      </select>
    )
  }
  const jobOptions = s.jobs.map((j) => ({ value: j.id, label: j.name }))
  const religionOptions = s.religions.map((r) => ({ value: r.id, label: r.name }))

  const changeType = (e) => {
    const type = e.target.value
    set('type', type)
    if (type !== 'Keluarga' && !edit) {
      set('employeeSelect', '')
      set('nik', '')
    }
  }
  const changeBirth = (e) => {
    set('birthDate', e.target.value)
    set('age', e.target.value ? ageFromBirth(e.target.value) : 0)
  }

  const submit = (careType) => () => {
    const form = { ...values, careType }
    const local = {}
    LOCAL_REQUIRED.forEach(([k, l]) => {
      if (edit && k.startsWith('responsible')) return
      if (!String(form[k] ?? '').trim()) local[k] = `${l} harus diisi.`
    })
    if (Object.keys(local).length) {
      setErrors(local)
      notify.error('Periksa kembali isian yang wajib diisi.')
      return
    }
    const res = edit ? actions.updatePatient(patientId, form) : actions.registerPatient(form)
    if (!res.ok) {
      setErrors(res.errors || {})
      notifyResult(res)
      return
    }
    notifyResult(res, edit ? 'Data Berhasil Diperbarui!' : `Pasien Berhasil Didaftarkan (${careType})!`)
    navigate('/staff/pasien')
  }

  return (
    <div className="card">
      <div className="card-body">
        <div className="border rounded-3 p-3 p-md-5 pt-4">
          <div className="border-bottom mb-3 pb-1">
            <h2 className="fw-bolder">Informasi Pasien</h2>
          </div>
          <form className="cust-form-elements row" onSubmit={(e) => e.preventDefault()} noValidate>
            <div className="col-md-6">
              {family && (
                <Row label="Karyawan" name="employeeSelect" required error={errors.employeeSelect}>
                  <input type="search" className="form-control form-control-sm mb-2" placeholder="Cari karyawan..." aria-label="Cari karyawan" value={keyword} onChange={(e) => setKeyword(e.target.value)} />
                  <select id="employeeSelect" className={cls('employeeSelect', 'form-select')} name="employeeSelect" value={values.employeeSelect} onChange={(e) => set('employeeSelect', e.target.value)}>
                    <option value="" disabled>Pilih karyawan</option>
                    {selectedEmployee && !employees.some((x) => x.id === selectedEmployee.id) && <option value={selectedEmployee.id}>{selectedEmployee.name} ({selectedEmployee.nik})</option>}
                    {employees.map((emp) => <option key={emp.id} value={emp.id}>{emp.name} ({emp.nik})</option>)}
                  </select>
                </Row>
              )}
              <Row label="Masukkan NIK / Kosongkan" name="nik" error={errors.nik}>
                {input('nik', { placeholder: 'Masukkan NIK', disabled: family && !edit, ...(familyNik ? { value: familyNik } : {}) })}
              </Row>
              <Row label="Jenis Pasien" name="type" required error={errors.type}>
                <select id="type" className={cls('type', 'form-select')} name="type" value={values.type} onChange={changeType}>
                  <option value="" disabled>Pilih Jenis Pasien</option>
                  {[...PATIENT_TYPES].sort().map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </Row>
              <Row label="Nama Pasien" name="name" required error={errors.name}>{input('name', { placeholder: 'Masukkan Nama Pasien' })}</Row>
              <Row label="Nama Alias" name="aliasName" required error={errors.aliasName}>{input('aliasName', { placeholder: 'Masukkan Nama Alias' })}</Row>
              <Row label="Agama" name="religionId" required error={errors.religionId}>{select('religionId', religionOptions, 'Pilih Agama')}</Row>
              <Row label="Tempat Lahir" name="birthPlace" required error={errors.birthPlace}>{input('birthPlace', { placeholder: 'Masukkan Tempat Lahir' })}</Row>
              <Row label="Tanggal Lahir" name="birthDate" required error={errors.birthDate}>
                {input('birthDate', { type: 'date', onChange: changeBirth })}
              </Row>
              <Row label="Usia" name="age" required error={errors.age}>
                {input('age', { type: 'number', min: 0, placeholder: 'Masukkan Usia', readOnly: !edit })}
              </Row>
              <Row label="Jenis Kelamin" name="gender" required error={errors.gender}>{select('gender', GENDERS, 'Pilih Jenis Kelamin')}</Row>
              <Row label="Alamat" name="address" required error={errors.address} top>{area('address', 'Masukkan Alamat Pasien')}</Row>
              <Row label="No Telepon" name="phoneNumber" required error={errors.phoneNumber}>{input('phoneNumber', { placeholder: 'Masukkan No Telepon' })}</Row>
              <Row label="Status Bekerja" name="jobStatus" required error={errors.jobStatus}>{select('jobStatus', JOB_STATUSES, 'Pilih Status Pekerjaan')}</Row>
              <Row label="Pekerjaan" name="jobId" required error={errors.jobId}>{select('jobId', jobOptions, 'Pilih Pekerjaan')}</Row>
              <Row label="No Telepon Perusahaan" name="companyPhoneNumber" error={errors.companyPhoneNumber}>{input('companyPhoneNumber', { placeholder: 'Masukkan No Telepon Perusahaan' })}</Row>
            </div>

            <div className="col-md-6">
              <Row label="No Kartu BPJS" name="bpjsNumber" error={errors.bpjsNumber}>{input('bpjsNumber', { placeholder: 'jika memiliki BPJS' })}</Row>
              <Row label="Nama Penanggung Jawab Pasien" name="responsibleName" required error={errors.responsibleName}>{input('responsibleName', { placeholder: 'Masukkan Nama Penanggung Jawab' })}</Row>
              <Row label="Alamat Penanggung Jawab" name="responsibleAddress" required error={errors.responsibleAddress} top>{area('responsibleAddress', 'Masukkan Alamat Penanggung Jawab')}</Row>
              <Row label="No Telepon Penanggung Jawab" name="responsiblePhoneNumber" required error={errors.responsiblePhoneNumber}>{input('responsiblePhoneNumber', { placeholder: 'Masukkan No Telepon Penanggung Jawab' })}</Row>
              <Row label="Status Bekerja" name="responsibleJobStatus" required error={errors.responsibleJobStatus}>{select('responsibleJobStatus', JOB_STATUSES, 'Pilih Status Bekerja')}</Row>
              <Row label="Pekerjaan" name="responsibleJobId" required error={errors.responsibleJobId}>{select('responsibleJobId', jobOptions, 'Pilih Pekerjaan')}</Row>
              <Row label="Hubungan Dengan Pasien" name="responsibleRelationshipType" required error={errors.responsibleRelationshipType}>{select('responsibleRelationshipType', RELATIONSHIPS, 'Pilih Hubungan')}</Row>
              <Row label="Kartu BPJS" name="bpjsImage">
                <input id="bpjsImage" type="file" className="form-control py-2" accept="image/*" />
              </Row>
              <Row label="Kontak Darurat" name="emergencyPhoneNumber" required error={errors.emergencyPhoneNumber}>{input('emergencyPhoneNumber', { placeholder: 'Masukkan Kontak Darurat' })}</Row>
              <Row label="Hubungan Dengan Pasien" name="emergencyRelationshipType" required error={errors.emergencyRelationshipType}>{select('emergencyRelationshipType', RELATIONSHIPS, 'Pilih Hubungan')}</Row>
            </div>

            <div className="col-md-12">
              <div className="d-flex flex-wrap align-items-center justify-content-end gap-3">
                {edit ? (
                  <>
                    <Link to="/staff/pasien" className="btn btn-secondary btn-lg rounded-pill">Kembali</Link>
                    <button type="button" className="btn btn-success btn-lg rounded-pill" onClick={submit('')}>Simpan</button>
                  </>
                ) : (
                  <>
                    <button type="button" className="btn btn-danger btn-lg rounded-pill" onClick={submit('IGD')}>Daftar IGD</button>
                    <button type="button" className="btn btn-primary btn-lg rounded-pill" onClick={submit('Rawat Jalan')}>Daftar Rawat Jalan</button>
                  </>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
