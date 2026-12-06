import { useMemo } from 'react'
import { Col, Row } from 'react-bootstrap'
import { FormField, RadioGroup, SelectField } from '@/components/Fields.jsx'
import { byId, useClinicState } from '@/store/clinicStore.js'
import { genderLabel } from '@/store/format.js'

const YES_NO = [{ value: 'false', label: 'Tidak' }, { value: 'true', label: 'Ya' }]

/** Doctor + patient selects and the read-only patient summary. Props: bind (useForm), values. */
function PatientDoctor({ bind, values }) {
  const s = useClinicState()
  const patients = useMemo(() => [...s.patients].sort((a, b) => a.name.localeCompare(b.name)).map((p) => ({ value: p.id, label: `${p.name} (${p.nik})` })), [s.patients])
  const doctors = s.doctors.map((d) => ({ value: d.id, label: d.name }))
  const p = values.patientId ? byId(s.patients, values.patientId) : null
  const ro = (label, value) => <Col md={6}><FormField label={label} value={value ?? ''} readOnly onChange={() => {}} name={`ro-${label}`} /></Col>
  return (
    <>
      <SelectField label="Dokter" required options={doctors} placeholder="Pilih Dokter" {...bind('doctorId')} />
      <SelectField label="Pasien" required options={patients} placeholder="Pilih Pasien" {...bind('patientId')} />
      <Row>
        {ro('Jenis Kelamin', p ? genderLabel(p.gender) : '')}
        {ro('Usia', p ? `${p.age} Tahun` : '')}
        {ro('Pekerjaan', p ? byId(s.jobs, p.jobId)?.name : '')}
        {ro('Alamat', p?.address)}
      </Row>
    </>
  )
}

const Dokter = ({ bind, values }) => (
  <Row>
    <Col md={4}><FormField label="Durasi (hari)" required type="number" min="1" {...bind('duration')} /></Col>
    <Col md={4}><FormField label="Dari Tanggal" required type="date" {...bind('fromDate')} /></Col>
    <Col md={4}><FormField label="Sampai Tanggal" required type="date" min={values.fromDate} {...bind('untilDate')} /></Col>
  </Row>
)

const Kesehatan = ({ bind }) => (
  <>
    <FormField label="Tanggal" required type="date" {...bind('date')} />
    <Row>
      <Col md={4}><FormField label="Tinggi Badan (cm)" required type="number" {...bind('height')} /></Col>
      <Col md={4}><FormField label="Berat Badan (kg)" required type="number" {...bind('weight')} /></Col>
      <Col md={4}><FormField label="Tekanan Darah (mmHg)" required type="number" {...bind('bloodPressure')} /></Col>
    </Row>
    <Row>
      <Col md={6}><RadioGroup label="Buta Warna *" options={YES_NO} {...bind('isColorBlind')} /></Col>
      <Col md={6}><RadioGroup label="Dinyatakan *" options={[{ value: 'true', label: 'Sehat' }, { value: 'false', label: 'Tidak Sehat' }]} {...bind('isHealthy')} /></Col>
    </Row>
    <FormField label="Keterangan" as="textarea" placeholder="Masukkan Keterangan" {...bind('description')} />
  </>
)

const Rujukan = ({ bind }) => (
  <>
    <Row>
      <Col md={6}><FormField label="Kepada" required {...bind('to')} /></Col>
      <Col md={6}><FormField label="Di" required {...bind('at')} /></Col>
    </Row>
    <FormField label="Anamnesia" as="textarea" {...bind('anamnesia')} />
    <FormField label="Hasil Pemeriksaan" as="textarea" {...bind('checkUpResult')} />
    <FormField label="Diagnosa Sementara" {...bind('provisionalDiagnosis')} />
    <FormField label="Tindakan / Terapi" {...bind('therapy')} />
    <FormField label="Keterangan" as="textarea" {...bind('description')} />
  </>
)

const Kematian = ({ bind }) => (
  <>
    <FormField label="Tanggal Kematian" required type="datetime-local" {...bind('date')} />
    <FormField label="Diagnosa" required as="textarea" {...bind('diagnosis')} />
  </>
)

const SPECIFIC = { dokter: Dokter, kesehatan: Kesehatan, rujukan: Rujukan, kematian: Kematian }

/** All fields of a letter form. Props: type, form (useForm result). */
export default function LetterFormFields({ type, form }) {
  const Specific = SPECIFIC[type]
  return (
    <>
      <PatientDoctor bind={form.bind} values={form.values} />
      <Specific bind={form.bind} values={form.values} />
    </>
  )
}
