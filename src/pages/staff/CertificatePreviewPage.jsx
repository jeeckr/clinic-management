import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CERTIFICATE_TYPES, certificateById, useClinicState } from '@/store/clinicStore.js'
import { PrintButton } from '@/components/PrintArea.jsx'
import EmptyState from '@/components/EmptyState.jsx'
import DokterLetter from '@/components/staff/letters/DokterLetter.jsx'
import KesehatanLetter from '@/components/staff/letters/KesehatanLetter.jsx'
import RujukanLetter from '@/components/staff/letters/RujukanLetter.jsx'
import KematianLetter from '@/components/staff/letters/KematianLetter.jsx'

const TEMPLATES = { dokter: DokterLetter, kesehatan: KesehatanLetter, rujukan: RujukanLetter, kematian: KematianLetter }

export default function CertificatePreviewPage() {
  const { type, id } = useParams()
  const s = useClinicState()
  const data = useMemo(() => (TEMPLATES[type] ? certificateById(s, type, id) : null), [s, type, id])
  const Template = TEMPLATES[type]

  if (!Template || !data) {
    return (
      <EmptyState
        title="Surat tidak ditemukan"
        description="Surat yang Anda cari tidak ada atau sudah dihapus."
        icon="ri-file-damage-line"
        action={<Link to="/staff/surat-klinik" className="btn btn-primary">Kembali ke Daftar Surat</Link>}
      />
    )
  }

  return (
    <>
      <div className="no-print d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <div>
          <h5 className="mb-0">{CERTIFICATE_TYPES[type].label}</h5>
          <small className="text-muted">Pratinjau surat. Gunakan Cetak / Simpan PDF dari dialog cetak peramban.</small>
        </div>
        <div className="d-flex gap-2">
          <Link to="/staff/surat-klinik" className="btn btn-secondary"><i className="ri-arrow-left-line me-1" />Kembali</Link>
          <PrintButton label="Cetak / Simpan PDF" />
        </div>
      </div>
      <Template data={data} />
    </>
  )
}
