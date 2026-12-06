import { Button } from 'react-bootstrap'
import { CLINIC } from '@/config/clinic.js'

/**
 * Wrap printable content (letters, receipts). Only `.print-area` is visible when printing (see styles/app.css);
 * anything with the `no-print` class (buttons, toolbars) is hidden. Props: className, children.
 */
export default function PrintArea({ className = '', children }) {
  return <div className={`print-area ${className}`}>{children}</div>
}

/** Button calling window.print(). Props: label='Cetak', variant='primary', className. */
export function PrintButton({ label = 'Cetak', variant = 'primary', className = '' }) {
  return (
    <Button variant={variant} className={`no-print ${className}`} onClick={() => window.print()}>
      <i className="ri-printer-line me-1" />
      {label}
    </Button>
  )
}

/** Clinic letterhead (logo, name, address) for official letters. Props: title (optional bold heading under the line), subtitle. */
export function LetterHead({ title, subtitle }) {
  return (
    <div className="letter-head text-center mb-4">
      <div className="d-flex align-items-center justify-content-center gap-3 mb-2">
        <img src={CLINIC.logo} alt={CLINIC.name} style={{ height: 56 }} />
      </div>
      <p className="mb-0 small">{CLINIC.address}</p>
      <p className="mb-0 small">Telp. {CLINIC.phone} - {CLINIC.email}</p>
      <hr className="border-dark border-2 opacity-100 mt-2" />
      {title && <h5 className="text-decoration-underline text-uppercase mb-1">{title}</h5>}
      {subtitle && <p className="mb-0">{subtitle}</p>}
    </div>
  )
}
