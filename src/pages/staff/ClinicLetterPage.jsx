import { useState } from 'react'
import LetterTab from '@/components/staff/letters/LetterTab.jsx'

const TABS = [
  { type: 'kematian', label: 'SK Kematian' },
  { type: 'dokter', label: 'SK Dokter' },
  { type: 'kesehatan', label: 'SK Kesehatan' },
  { type: 'rujukan', label: 'Surat Rujukan' },
]

export default function ClinicLetterPage() {
  const [active, setActive] = useState('kematian')
  return (
    <>
      <ul className="nav nav-pills nav-fill gap-2 mb-3" role="tablist">
        {TABS.map((t) => (
          <li className="nav-item" role="presentation" key={t.type}>
            <button
              type="button" role="tab" aria-selected={active === t.type}
              className={`nav-link rounded-pill py-1 border ${active === t.type ? 'active' : ''}`}
              onClick={() => setActive(t.type)}
            >
              <i className="ri-printer-line me-2" />
              {t.label}
            </button>
          </li>
        ))}
      </ul>
      <LetterTab key={active} type={active} />
    </>
  )
}
