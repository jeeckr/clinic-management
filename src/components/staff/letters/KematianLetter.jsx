import LetterShell, { InfoTable, patientRows } from './LetterParts.jsx'
import { CLINIC } from '@/config/clinic.js'
import { formatDate, formatTime } from '@/store/dates.js'

export default function KematianLetter({ data }) {
  return (
    <LetterShell title="Surat Keterangan Kematian" number="/KLINIK/SKM/.../20..." data={data}>
      <p>Yang bertanda tangan di bawah ini, Dokter {CLINIC.name} menerangkan bahwa:</p>
      <InfoTable rows={patientRows(data.patient, ['name', 'age', 'gender', 'job', 'address'])} />
      <p className="mt-4">
        Telah meninggal dunia pada tanggal <b>{formatDate(data.date)}</b>, pukul <b>{formatTime(data.date)}</b> WIB.
      </p>
      <InfoTable rows={[['Diagnosa', data.diagnosis]]} />
      <p className="mt-4">Demikian Surat Keterangan Kematian ini dibuat dengan sebenar-benarnya, dan dapat dipergunakan seperlunya.</p>
    </LetterShell>
  )
}
