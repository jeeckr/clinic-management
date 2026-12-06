import LetterShell, { InfoTable, patientRows } from './LetterParts.jsx'
import { formatDate } from '@/store/dates.js'

export default function KesehatanLetter({ data }) {
  const bool = (v) => v === true || v === 'true' || v === '1' || v === 1
  return (
    <LetterShell title="Surat Keterangan Kesehatan" number="/KLINIK/SKKB/.../20..." data={data}>
      <p>Yang bertanda tangan di bawah ini, menerangkan:</p>
      <InfoTable rows={patientRows(data.patient, ['name', 'age', 'religion', 'job', 'address'])} />
      <p className="mt-4">Pada hari ini, tanggal <b>{formatDate(data.date)}</b> telah diperiksa kesehatannya dan</p>
      <p>Dinyatakan : <strong>{bool(data.isHealthy) ? 'SEHAT' : 'TIDAK SEHAT'}</strong></p>
      <p className="mt-4">Surat keterangan ini dibuat untuk:</p>
      <InfoTable
        rows={[
          ['Tinggi Badan', `${data.height} cm`],
          ['Berat Badan', `${data.weight} kg`],
          ['Tekanan Darah', `${data.bloodPressure} mmHg`],
          ['Buta Warna', bool(data.isColorBlind) ? 'YA' : 'TIDAK'],
          ['Keterangan', data.description],
        ]}
      />
      <p className="mt-4">Demikian surat ini dibuat dengan sesungguhnya agar dapat dipergunakan seperlunya.</p>
    </LetterShell>
  )
}
