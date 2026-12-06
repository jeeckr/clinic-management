// Small date helpers (no library). Locale: Indonesian.
const pad = (n) => String(n).padStart(2, '0')

/** Local date as YYYY-MM-DD. */
export const dateKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

/** Local month as YYYY-MM. */
export const monthKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`

/** New date n days after d (negative = before). */
export const addDays = (d, n) => {
  const r = new Date(d)
  r.setDate(r.getDate() + n)
  return r
}

/** Date n days ago at hh:mm as ISO string (used by the seed). */
export const daysAgoISO = (n, hour = 9, minute = 0) => {
  const d = addDays(new Date(), -n)
  d.setHours(hour, minute, 0, 0)
  return d.toISOString()
}

/** Date n days from now as YYYY-MM-DD (negative = past). */
export const daysFromNowKey = (n) => dateKey(addDays(new Date(), n))

/** Age in whole years for a YYYY-MM-DD birth date. */
export const ageFromBirth = (birth, ref = new Date()) => {
  const b = new Date(birth)
  let age = ref.getFullYear() - b.getFullYear()
  const m = ref.getMonth() - b.getMonth()
  if (m < 0 || (m === 0 && ref.getDate() < b.getDate())) age -= 1
  return Math.max(age, 0)
}

export const MONTH_NAMES = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
export const MONTH_SHORT = MONTH_NAMES.map((m) => m.slice(0, 3))

const valid = (v) => {
  if (!v) return null
  const d = new Date(v)
  return Number.isNaN(d.getTime()) ? null : d
}

/** "06 Desember 2026" */
export const formatDate = (v) => {
  const d = valid(v)
  return d ? `${pad(d.getDate())} ${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}` : '-'
}

/** "06 Des 2026" */
export const formatDateShort = (v) => {
  const d = valid(v)
  return d ? `${pad(d.getDate())} ${MONTH_SHORT[d.getMonth()]} ${d.getFullYear()}` : '-'
}

/** "09:30" */
export const formatTime = (v) => {
  const d = valid(v)
  return d ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : '-'
}

/** "06 Desember 2026 09:30" */
export const formatDateTime = (v) => (valid(v) ? `${formatDate(v)} ${formatTime(v)}` : '-')
