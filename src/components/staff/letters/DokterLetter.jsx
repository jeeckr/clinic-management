import LetterShell, { InfoTable, patientRows } from './LetterParts.jsx'
import { CLINIC } from '@/config/clinic.js'
import { formatDate } from '@/store/dates.js'

export default function DokterLetter({ data }) {
  return (
    <LetterShell title="Surat Keterangan Dokter" number="/KLINIK/SKD/.../20..." data={data}>
      <p>Yang bertanda tangan di bawah ini, Dokter {CLINIC.name} menerangkan bahwa:</p>
      <InfoTable rows={patientRows(data.patient, ['name', 'age', 'gender', 'job', 'nik', 'address'])} />
      <p className="mt-4">
        Orang tersebut di atas perlu istirahat selama <b>{data.duration}</b> hari, dari tanggal {formatDate(data.fromDate)} s/d{' '}
        {formatDate(data.untilDate)} karena <strong>SAKIT</strong>.
      </p>
      <p>Demikian yang berkepentingan agar maklum.</p>
    </LetterShell>
  )
}
