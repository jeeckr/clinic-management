import PrintArea, { LetterHead } from '@/components/PrintArea.jsx'
import { CLINIC } from '@/config/clinic.js'
import { formatDate } from '@/store/dates.js'

/** Drawn (fictional) signature placeholder. */
export function SignatureSvg() {
  return (
    <svg width="140" height="56" viewBox="0 0 140 56" role="img" aria-label="Tanda tangan (contoh)" style={{ display: 'block', margin: '0 auto' }}>
      <path d="M8 40 C 20 8, 34 6, 30 30 S 44 48, 56 22 S 70 10, 74 30 S 92 44, 104 18 S 118 24, 132 34"
        fill="none" stroke="#1f3a8a" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M20 48 C 60 42, 100 50, 128 44" fill="none" stroke="#1f3a8a" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

/** "Label : value" rows. rows = [[label, value], ...] */
export function InfoTable({ rows, labelWidth = '9rem' }) {
  return (
    <table className="letter-table">
      <tbody>
        {rows.map(([label, value]) => (
          <tr key={label}>
            <td style={{ width: labelWidth, verticalAlign: 'top' }}>{label}</td>
            <td style={{ width: '1rem', verticalAlign: 'top' }}>:</td>
            <td style={{ verticalAlign: 'top' }}>{value || '-'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Patient rows shared by the letters. */
export const patientRows = (p, keys) => {
  const all = {
    name: ['Nama', p?.name],
    age: ['Umur', `${p?.age ?? '-'} Tahun`],
    gender: ['Jenis Kelamin', p?.gender === 'male' ? 'Laki-Laki' : 'Perempuan'],
    religion: ['Agama', p?.religion?.name],
    job: ['Pekerjaan', p?.job?.name],
    nik: ['Bagian / NIK', p?.nik],
    address: ['Alamat', p?.address],
  }
  return keys.map((k) => all[k])
}

/** Letter page: letterhead, title, number line, body, signature block. Props: title, number, data (certificate), children. */
export default function LetterShell({ title, number, data, children }) {
  return (
    <PrintArea className="letter-sheet">
      <style>{`
        .letter-sheet { background:#fff; color:#000; font-family:'Times New Roman',serif; font-size:14px; line-height:1.5; padding:32px 40px; max-width:820px; margin:0 auto; border:1px solid #dee2e6; }
        .letter-sheet .letter-table td { padding:1px 4px 1px 0; }
        .letter-sheet p { margin:6px 0; }
        @media print { .letter-sheet { border:0; max-width:none; padding:0; } }
      `}</style>
      <LetterHead />
      <div className="text-center fw-bold text-decoration-underline text-uppercase">{title}</div>
      <div className="text-center mb-4">Nomor: <u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{number}</u></div>
      <div className="letter-body">{children}</div>
      <div className="d-flex justify-content-end mt-5">
        <div className="text-center" style={{ minWidth: 240 }}>
          <div>Kota Contoh, {formatDate(data.createdAt || data.date || new Date())}</div>
          <div style={{ height: 70, paddingTop: 8 }}><SignatureSvg /></div>
          <div className="fw-bold" style={{ borderBottom: '1px solid #000' }}>{data.doctor?.name || '-'}</div>
          <div>NIP. {data.doctor?.nip || '-'}</div>
          <div className="small text-muted">{CLINIC.name}</div>
        </div>
      </div>
    </PrintArea>
  )
}
