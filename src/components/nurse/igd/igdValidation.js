// Required-field rules of the IGD assessment form (mirrors the Blade form `required` attributes + controller messages).
const REQUIRED = [
  'mainComplaint', 'orientation',
  'airway', 'obstruction', 'breathSound', 'airwayAnotherComplaint', 'airwayResultCriteria',
  'chestMovement', 'breathingRhythm', 'breathingPattern', 'chestMuscle', 'shortnessBreath', 'breathingAnotherComplaint', 'breathingResultCriteria',
  'pulse', 'cyanosis', 'crt', 'bleeding', 'circulationAnotherComplaint', 'circulationResultCriteria',
  'vsBloodPressure', 'vsPulse', 'vsTemperature', 'vsBodyWeight', 'vsBodyHeight', 'vsOxygenSaturation',
  'eyeOpening', 'verbalResponse', 'motorResponse', 'conclusion', 'therapy',
]

export const IGD_INITIAL = {
  ...Object.fromEntries(REQUIRED.map((k) => [k, ''])),
  additionalDescription: '',
  painLevel: '',
  painPositions: [],
}

const INCOMPLETE = 'Tolong lengkapi semua field yang tersedia!'

/** Returns { errors, message }: message is the toast text (original wording), or null when the form is valid. */
export function validateIgd(values) {
  const errors = {}
  for (const k of REQUIRED) if (!String(values[k] ?? '').trim()) errors[k] = 'Field ini wajib diisi.'
  if (!values.painPositions.length) errors.painPositions = 'Posisi nyeri harus diisi.'
  const noPain = String(values.painLevel).trim() === ''
  if (noPain) errors.painLevel = 'Pengkajian nyeri harus diisi.'
  const others = Object.keys(errors).filter((k) => k !== 'painLevel')
  if (others.length) return { errors, message: INCOMPLETE }
  if (noPain) return { errors, message: 'Anda belum mengisi pengkajian nyeri!' }
  return { errors, message: null }
}
