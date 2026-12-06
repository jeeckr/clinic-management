import { STEP_LABEL } from '@/store/constants.js'

/**
 * Badge for a visit's check_step. Props: step (1..7), role ('nurse'|'doctor'|'pharmacy'|'general', default 'general').
 * The wording differs per role exactly like the original tables (see STEP_LABEL in store/constants.js).
 */
export default function StatusBadge({ step, role = 'general' }) {
  const [label, color] = STEP_LABEL[role]?.[step] ?? STEP_LABEL.general[step] ?? ['-', 'secondary']
  return (
    <span className={`badge border border-${color} text-${color} bg-transparent rounded px-3 py-2 fw-normal`} style={{ fontSize: 13 }}>
      {label}
    </span>
  )
}

/** Coloured badge for the care type: 'IGD' (red) or 'Rawat Jalan' (blue). */
export function CareTypeBadge({ type }) {
  return <span className={`badge ${type === 'IGD' ? 'bg-danger' : 'bg-info'} rounded px-3 py-2 fw-normal`} style={{ fontSize: 13 }}>{type}</span>
}
