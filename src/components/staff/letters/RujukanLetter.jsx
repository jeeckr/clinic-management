import LetterShell, { InfoTable, patientRows } from './LetterParts.jsx'

export default function RujukanLetter({ data }) {
  return (
    <LetterShell title="Surat Rujukan" number="/KLINIK/SR/.../20..." data={data}>
      <InfoTable labelWidth="6rem" rows={[['Kepada Yth', data.to], ['Di', data.at]]} />
      <p className="mt-4">Mohon pemeriksaan dan penanganan lebih lanjut terhadap pasien :</p>
      <InfoTable
        labelWidth="10rem"
        rows={[
          ...patientRows(data.patient, ['name', 'age', 'religion', 'job', 'address']),
          ['Anamnesia', data.anamnesia],
          ['Hasil Pemeriksaan', data.checkUpResult],
          ['Diagnosa Sementara', data.provisionalDiagnosis],
          ['Tindakan / Terapi', data.therapy],
          ['Keterangan', data.description],
        ]}
      />
      <p className="mt-4">Atas perhatiannya kami ucapkan terima kasih.</p>
    </LetterShell>
  )
}
