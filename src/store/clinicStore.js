// Frontend-only "backend" of the clinic demo. The whole app state lives in one object that is persisted in
// localStorage (key `clinic-management-demo-v1`) and synchronised between browser tabs.
//
// Usage in pages:
//   const s = useClinicState()                       // re-renders on every change
//   const rows = useMemo(() => recordsWithPatient(s, { steps: [6, 7] }), [s])
//   const res = actions.saveDiagnosis(id, form)      // -> { ok, data?, message?, errors? }
//
// Entities use numeric ids. Route params are strings, every selector/action accepts either (String-compared).
// All people/ids/phones are fictional (see seed.js). Workflow constants live in constants.js (CHECK_STEP).
import { useSyncExternalStore } from 'react'
import { addDays, ageFromBirth, dateKey, monthKey, MONTH_SHORT } from './dates.js'
import { seedState } from './seed.js'
import { AGE_GROUPS, CHECK_STEP, DEMO_PASSWORD, PATIENT_TYPES, ROLE_COLLECTION, ROLES } from './constants.js'

const KEY = 'clinic-management-demo-v1'
const VERSION = 1

const load = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    if (saved && saved.version === VERSION && saved.patients) return saved
  } catch {
    /* ignore corrupted storage */
  }
  return seedState()
}

let state = load()
const listeners = new Set()

const persist = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* storage full / blocked: keep in memory */
  }
}

const setState = (updater) => {
  state = typeof updater === 'function' ? updater(state) : updater
  persist()
  listeners.forEach((l) => l())
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY && e.newValue) {
      state = JSON.parse(e.newValue)
      listeners.forEach((l) => l())
    }
  })
}

const subscribe = (l) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

/** The whole state object; pass it to the selectors below (derive inside useMemo if the work is heavy). */
export const useClinicState = () => useSyncExternalStore(subscribe, () => state)

// ---------- small helpers ----------
const nowISO = () => new Date().toISOString()
const nextId = (list) => list.reduce((m, x) => Math.max(m, x.id), 0) + 1
const same = (a, b) => String(a) === String(b)
const ok = (data = null) => ({ ok: true, data })
const fail = (message, errors = {}) => ({ ok: false, message, errors })
const blank = (v) => v === undefined || v === null || String(v).trim() === ''
const numOrNull = (v) => (blank(v) ? null : Number(v))
const todayKey = () => dateKey()

/** Find a row of a collection by id (id may be a string from the URL). Returns null if missing. */
export const byId = (list, id) => (list || []).find((x) => same(x.id, id)) ?? null

const required = (form, fields) => {
  const errors = {}
  fields.forEach(([key, label]) => {
    if (blank(form[key])) errors[key] = `${label} harus diisi.`
  })
  return errors
}

const inRange = (iso, filters = {}) => {
  const d = dateKey(new Date(iso))
  if (filters.startDate && d < filters.startDate) return false
  if (filters.endDate && d > filters.endDate) return false
  return true
}

// =====================================================================================================
// SELECTORS (pure functions of the state)
// =====================================================================================================

// ---------- auth ----------
/** Logged-in account as { ...user, role } or null. */
export const currentUser = (s) => {
  if (!s.session) return null
  const user = byId(s[ROLE_COLLECTION[s.session.role]], s.session.userId)
  return user ? { ...user, role: s.session.role } : null
}

/** Every account of the system with its role (used by login). */
export const allAccounts = (s) => ROLES.flatMap((role) => (s[ROLE_COLLECTION[role]] || []).map((u) => ({ ...u, role })))

/** Accounts of one role (admin | staff | nurse | doctor | pharmacy), sorted by name. */
export const usersByRole = (s, role) => [...(s[ROLE_COLLECTION[role]] || [])].sort((a, b) => a.name.localeCompare(b.name))

// ---------- master data ----------
/** Drug unit names ("Tablet", "Botol"...) sorted. */
export const drugUnitNames = (s) => s.drugUnits.map((u) => u.name).sort()

/** Pain levels sorted by level ascending (0..10). */
export const painLevelsSorted = (s) => [...s.painLevels].sort((a, b) => a.level - b.level)

/** Pain positions sorted by sequence. */
export const painPositionsSorted = (s) => [...s.painPositions].sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0))

/** Drugs with batch details: { ...drug, batches[], expiredStock (qty already expired), nearestExpiry }. */
export const drugsWithStock = (s) => {
  const today = todayKey()
  return [...s.drugs]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((d) => {
      const batches = s.drugStocks.filter((x) => x.drugId === d.id).sort((a, b) => a.expiredDate.localeCompare(b.expiredDate))
      const live = batches.filter((b) => b.quantity > 0)
      return {
        ...d,
        batches,
        expiredStock: batches.filter((b) => b.expiredDate < today).reduce((t, b) => t + b.quantity, 0),
        nearestExpiry: live[0]?.expiredDate ?? null,
      }
    })
}

/** Stock batches of one drug (newest entry first) - the "Stok Obat" page. */
export const drugStockBatches = (s, drugId) =>
  s.drugStocks.filter((x) => same(x.drugId, drugId)).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)

/** Drugs whose total stock is <= threshold (default 10), lowest first. */
export const lowStockDrugs = (s, threshold = 10) => s.drugs.filter((d) => d.stock <= threshold).sort((a, b) => a.stock - b.stock)

/** Drugs having a batch that expires within `months` (default 6) or is already expired: [{ drug, stock }] nearest first (admin dashboard). */
export const expiringDrugs = (s, months = 6) => {
  const limit = new Date()
  limit.setMonth(limit.getMonth() + months)
  const limitKey = dateKey(limit)
  return s.drugs
    .map((drug) => {
      const stocks = s.drugStocks.filter((x) => x.drugId === drug.id && x.quantity > 0 && x.expiredDate <= limitKey)
      return { drug, stock: stocks.sort((a, b) => a.expiredDate.localeCompare(b.expiredDate))[0] ?? null }
    })
    .filter((x) => x.stock)
    .sort((a, b) => a.stock.expiredDate.localeCompare(b.stock.expiredDate))
}

/** ICD codes sorted by code. */
export const icdCodesSorted = (s) => [...s.icdCodes].sort((a, b) => a.code.localeCompare(b.code))

// ---------- patients ----------
/** Patient joined with job and religion names. */
export const patientView = (s, p) =>
  p && {
    ...p,
    job: byId(s.jobs, p.jobId),
    religion: byId(s.religions, p.religionId),
    responsibleJob: byId(s.jobs, p.responsible?.jobId),
  }

/** One patient (joined) by id or null. */
export const patientById = (s, id) => patientView(s, byId(s.patients, id))

/** All patients newest first, with `lastVisit`, `visitCount` and `openRecord` (a visit with checkStep < 7). Optional text filter. */
export const patientsList = (s, search = '') => {
  const q = search.trim().toLowerCase()
  return [...s.patients]
    .filter((p) => !q || [p.name, p.medicalNumber, p.nik].some((v) => String(v || '').toLowerCase().includes(q)))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id)
    .map((p) => {
      const recs = s.medicalRecords.filter((r) => r.patientId === p.id).sort((a, b) => b.visitDate.localeCompare(a.visitDate))
      return { ...p, visitCount: recs.length, lastVisit: recs[0]?.visitDate ?? null, openRecord: recs.find((r) => r.checkStep < CHECK_STEP.DONE) ?? null }
    })
}

/** Patient detail bundle: { patient, openRecord (visit today not yet finished), medicalRecords (finished, newest first) }. */
export const patientWithRelations = (s, id) => {
  const patient = patientById(s, id)
  if (!patient) return null
  const recs = s.medicalRecords.filter((r) => same(r.patientId, id))
  const today = todayKey()
  return {
    patient,
    openRecord: recs.find((r) => r.checkStep < CHECK_STEP.DONE && dateKey(new Date(r.visitDate)) === today) ?? recs.find((r) => r.checkStep < CHECK_STEP.DONE) ?? null,
    medicalRecords: recs.filter((r) => r.checkStep === CHECK_STEP.DONE).sort((a, b) => b.visitDate.localeCompare(a.visitDate)).map((r) => recordView(s, r)),
  }
}

/** Employees (type Karyawan) for the "pilih karyawan" select, with `relationCount` of linked family members. */
export const employeesForSelect = (s, keyword = '') => {
  const q = keyword.trim().toLowerCase()
  return s.patients
    .filter((p) => p.type === 'Karyawan' && (!q || p.name.toLowerCase().includes(q)))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((p) => ({ ...p, relationCount: s.patients.filter((x) => x.parentNik === p.nik).length }))
}

/** The employee a family patient belongs to (via parentNik) or null. */
export const employeeOfPatient = (s, patient) => (patient?.parentNik ? s.patients.find((p) => p.nik === patient.parentNik) ?? null : null)

/** Flat form values (same keys registerPatient/updatePatient accept) for editing a patient. */
export const patientToForm = (p) =>
  p && {
    type: p.type, name: p.name, aliasName: p.aliasName, gender: p.gender, birthPlace: p.birthPlace, birthDate: p.birthDate, age: p.age,
    nik: p.nik, employeeSelect: '', religionId: p.religionId ?? '', jobId: p.jobId ?? '', jobStatus: p.jobStatus, phoneNumber: p.phoneNumber ?? '',
    companyPhoneNumber: p.companyPhoneNumber ?? '', address: p.address ?? '', bpjsNumber: p.bpjsNumber ?? '',
    responsibleName: p.responsible?.name ?? '', responsibleJobId: p.responsible?.jobId ?? '', responsibleJobStatus: p.responsible?.jobStatus ?? '',
    responsiblePhoneNumber: p.responsible?.phoneNumber ?? '', responsibleAddress: p.responsible?.address ?? '',
    responsibleRelationshipType: p.responsible?.relationshipType ?? '',
    emergencyRelationshipType: p.emergencyResponsible?.relationshipType ?? '', emergencyPhoneNumber: p.emergencyResponsible?.phoneNumber ?? '',
  }

// ---------- medical records ----------
/** Medical record joined with { patient, doctor, disease, diagnosis (+icdCode) }. */
export const recordView = (s, r) => {
  if (!r) return null
  const diagnosis = s.diagnoses.find((d) => d.medicalRecordId === r.id) ?? null
  return {
    ...r,
    patient: byId(s.patients, r.patientId),
    doctor: byId(s.doctors, r.doctorId ?? diagnosis?.doctorId),
    disease: byId(s.diseases, r.diseaseId),
    diagnosis: diagnosis && { ...diagnosis, icdCode: byId(s.icdCodes, diagnosis.icdCodeId), doctor: byId(s.doctors, diagnosis.doctorId) },
  }
}

/**
 * Medical records joined with patient/doctor/disease/diagnosis, newest first.
 * opts: { steps: [..] checkSteps to include, careType, patientId, search (patient name / RM), startDate, endDate }.
 */
export const recordsWithPatient = (s, opts = {}) => {
  const q = (opts.search || '').trim().toLowerCase()
  return s.medicalRecords
    .filter((r) => !opts.steps || opts.steps.includes(r.checkStep))
    .filter((r) => !opts.careType || r.careType === opts.careType)
    .filter((r) => !opts.patientId || same(r.patientId, opts.patientId))
    .filter((r) => inRange(r.visitDate, opts))
    .map((r) => recordView(s, r))
    .filter((r) => !q || [r.patient?.name, r.patient?.medicalNumber].some((v) => String(v || '').toLowerCase().includes(q)))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id)
}

/** Full examination bundle of one visit (original getMedicalRecordRelation) or null: record, patient, diagnosis, general, airway, breathing, circulation, vitalSign, awarenessLevel, painLevel(+level), painPositions[], bloodSugar, ecg, drugRecipes, optionalDrugs, transaction. */
export const getMedicalRecordRelation = (s, id) => {
  const record = byId(s.medicalRecords, id)
  if (!record) return null
  const pick = (list) => list.find((x) => x.medicalRecordId === record.id) ?? null
  const pain = pick(s.medicalPainLevels)
  return {
    medicalRecord: recordView(s, record),
    patient: patientById(s, record.patientId),
    diagnosis: recordView(s, record).diagnosis,
    general: pick(s.examinationGenerals),
    airway: pick(s.examinationAirways),
    breathing: pick(s.examinationBreathings),
    circulation: pick(s.examinationCirculations),
    vitalSign: pick(s.vitalSigns),
    awarenessLevel: pick(s.awarenessLevels),
    painLevel: pain && { ...pain, level: byId(s.painLevels, pain.painLevelId) },
    painPositions: pain ? pain.positionIds.map((pid) => byId(s.painPositions, pid)).filter(Boolean) : [],
    bloodSugar: pick(s.bloodSugars),
    ecg: pick(s.ecgs),
    drugRecipes: recipeItems(s, id).items,
    optionalDrugs: s.diagnosisDrugOptionals.filter((x) => x.medicalRecordId === record.id),
    transaction: pick(s.transactions) && { ...pick(s.transactions), items: s.transactionItems.filter((i) => i.transactionId === pick(s.transactions).id) },
  }
}

/** Finished visits (step 7) of a patient, newest first, optionally excluding one record (history panel of the doctor pages). */
export const patientHistory = (s, patientId, excludeRecordId = null) =>
  recordsWithPatient(s, { patientId, steps: [CHECK_STEP.DONE] }).filter((r) => !excludeRecordId || !same(r.id, excludeRecordId))

/** Prescription of a visit: { items: [{ id, kind: 'stock'|'optional', name, unit, quantity, dosis, note, price, subtotal, isNotExistStock, drug? }], totalPrice (stock items only) }. */
export const recipeItems = (s, recordId) => {
  const stockItems = s.diagnosisDrugs
    .filter((x) => same(x.medicalRecordId, recordId))
    .map((x) => {
      const drug = byId(s.drugs, x.drugId)
      return {
        ...x, kind: 'stock', name: drug?.name ?? '-', unit: drug?.unit ?? '', price: drug?.price ?? 0, drug,
        subtotal: x.isNotExistStock ? 0 : (drug?.price ?? 0) * x.quantity,
      }
    })
    .sort((a, b) => Number(a.isNotExistStock) - Number(b.isNotExistStock) || a.id - b.id)
  const optional = s.diagnosisDrugOptionals
    .filter((x) => same(x.medicalRecordId, recordId))
    .map((x) => ({ ...x, kind: 'optional', isNotExistStock: true, price: 0, subtotal: 0 }))
  return { items: [...stockItems, ...optional], totalPrice: stockItems.reduce((t, x) => t + x.subtotal, 0) }
}

// ---------- pharmacy ----------
/** Pharmacy worklist: steps 6 (to process) first then 7 (done), oldest update first, joined with patient. */
export const pharmacyRecords = (s) =>
  recordsWithPatient(s, { steps: [CHECK_STEP.WAITING_PHARMACY, CHECK_STEP.DONE] }).sort(
    (a, b) => Number(a.checkStep === 7) - Number(b.checkStep === 7) || a.updatedAt.localeCompare(b.updatedAt),
  )

/** Pharmacy recipe detail: { record, items, totalPrice, transaction } or null. */
export const recipeDetail = (s, recordId) => {
  const record = recordView(s, byId(s.medicalRecords, recordId))
  if (!record) return null
  const { items, totalPrice } = recipeItems(s, recordId)
  const tx = s.transactions.find((t) => same(t.medicalRecordId, recordId)) ?? null
  return { record, items, totalPrice, transaction: tx && { ...tx, items: s.transactionItems.filter((i) => i.transactionId === tx.id) } }
}

/** Drug mutation history rows (newest first): { id, drugId, drugName, unit, type 'in'|'out'|'adjust', quantity, date, note, patientName, medicalNumber, price }. */
export const drugMutationHistory = (s, opts = {}) =>
  s.drugMutations
    .filter((m) => !opts.type || m.type === opts.type)
    .filter((m) => !opts.drugId || same(m.drugId, opts.drugId))
    .map((m) => {
      const drug = byId(s.drugs, m.drugId)
      const rec = m.medicalRecordId ? byId(s.medicalRecords, m.medicalRecordId) : null
      const patient = rec ? byId(s.patients, rec.patientId) : null
      return {
        ...m, drugName: drug?.name ?? '-', unit: drug?.unit ?? '', price: drug?.price ?? 0,
        patientName: patient?.name ?? null, medicalNumber: patient?.medicalNumber ?? null,
      }
    })
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)

/** Transactions joined with record, patient and items, newest first. */
export const transactionsWithItems = (s, filters = {}) =>
  s.transactions
    .filter((t) => inRange(t.date, filters))
    .map((t) => {
      const record = byId(s.medicalRecords, t.medicalRecordId)
      return { ...t, record, patient: byId(s.patients, record?.patientId), items: s.transactionItems.filter((i) => i.transactionId === t.id) }
    })
    .sort((a, b) => b.date.localeCompare(a.date))

// ---------- certificates ----------
export const CERTIFICATE_TYPES = {
  dokter: { collection: 'medicalCertificates', label: 'Surat Keterangan Dokter' },
  kesehatan: { collection: 'healthCertificates', label: 'Surat Keterangan Kesehatan' },
  rujukan: { collection: 'referenceCertificates', label: 'Surat Rujukan' },
  kematian: { collection: 'deathCertificates', label: 'Surat Keterangan Kematian' },
}

/** Certificates of a type (dokter|kesehatan|rujukan|kematian) joined with patient (+job, religion) and doctor, newest first. */
export const certificatesByType = (s, type) => {
  const col = CERTIFICATE_TYPES[type]?.collection
  return [...(s[col] || [])]
    .sort((a, b) => b.id - a.id)
    .map((c) => ({ ...c, patient: patientById(s, c.patientId), doctor: byId(s.doctors, c.doctorId) }))
}

/** One certificate (joined) by type and id, or null. */
export const certificateById = (s, type, id) => certificatesByType(s, type).find((c) => same(c.id, id)) ?? null

// ---------- dashboard statistics ----------
const finished = (s, filters) => s.medicalRecords.filter((r) => r.checkStep === CHECK_STEP.DONE && inRange(r.visitDate, filters))

/** Visit counters: { total, igd, outpatient, today, igdToday, outpatientToday } (filters: { startDate, endDate }). */
export const visitTotals = (s, filters = {}) => {
  const all = s.medicalRecords.filter((r) => inRange(r.visitDate, filters))
  const today = s.medicalRecords.filter((r) => dateKey(new Date(r.visitDate)) === todayKey())
  return {
    total: all.length,
    igd: all.filter((r) => r.careType === 'IGD').length,
    outpatient: all.filter((r) => r.careType === 'Rawat Jalan').length,
    today: today.length,
    igdToday: today.filter((r) => r.careType === 'IGD').length,
    outpatientToday: today.filter((r) => r.careType === 'Rawat Jalan').length,
  }
}

/** Visits per month for the last `months` (default 12): { labels: ['Jan'..], igd: [], outpatient: [], total: [] }. */
export const visitsPerMonth = (s, months = 12) => {
  const keys = []
  const d = new Date()
  d.setDate(1)
  for (let i = months - 1; i >= 0; i--) {
    const x = new Date(d.getFullYear(), d.getMonth() - i, 1)
    keys.push(monthKey(x))
  }
  const count = (key, care) => s.medicalRecords.filter((r) => monthKey(new Date(r.visitDate)) === key && (!care || r.careType === care)).length
  return {
    labels: keys.map((k) => `${MONTH_SHORT[Number(k.slice(5)) - 1]} ${k.slice(2, 4)}`),
    igd: keys.map((k) => count(k, 'IGD')),
    outpatient: keys.map((k) => count(k, 'Rawat Jalan')),
    total: keys.map((k) => count(k)),
  }
}

/** Finished visits per patient age group: [{ name, value }] (AGE_GROUPS). */
export const ageGroupStats = (s, filters = {}) => {
  const patients = finished(s, filters).map((r) => byId(s.patients, r.patientId)).filter(Boolean)
  return AGE_GROUPS.map(([name, min, max]) => ({ name, value: patients.filter((p) => p.age >= min && p.age <= max).length }))
}

/** Finished visits per patient type (Karyawan, Keluarga...): [{ name, value }]. */
export const patientTypeStats = (s, filters = {}) => {
  const patients = finished(s, filters).map((r) => byId(s.patients, r.patientId)).filter(Boolean)
  return PATIENT_TYPES.map((name) => ({ name, value: patients.filter((p) => p.type === name).length }))
}

const topN = (map, n) => [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, n)

/** Top patients by number of finished visits: [{ patient, count }]. */
export const topPatients = (s, filters = {}, n = 10) => {
  const m = new Map()
  finished(s, filters).forEach((r) => m.set(r.patientId, (m.get(r.patientId) || 0) + 1))
  return topN(m, n).map(([id, count]) => ({ patient: byId(s.patients, id), count }))
}

/** Top diseases by finished visits: [{ disease, count }]. */
export const topDiseases = (s, filters = {}, n = 10) => {
  const m = new Map()
  finished(s, filters).filter((r) => r.diseaseId).forEach((r) => m.set(r.diseaseId, (m.get(r.diseaseId) || 0) + 1))
  return topN(m, n).map(([id, count]) => ({ disease: byId(s.diseases, id), count }))
}

/** Top drugs by number of prescriptions in finished visits: [{ drug, name, total }]. */
export const topDrugs = (s, filters = {}, n = 10) => {
  const ids = new Set(finished(s, filters).map((r) => r.id))
  const m = new Map()
  s.diagnosisDrugs.filter((x) => ids.has(x.medicalRecordId)).forEach((x) => m.set(x.drugId, (m.get(x.drugId) || 0) + 1))
  return topN(m, n).map(([id, total]) => ({ drug: byId(s.drugs, id), name: byId(s.drugs, id)?.name ?? '-', total }))
}

/** Top patients by total drug cost (transactions): [{ patient, name, value }]. */
export const topPatientCosts = (s, filters = {}, n = 10) => {
  const m = new Map()
  s.transactions.filter((t) => inRange(t.date, filters)).forEach((t) => {
    const rec = byId(s.medicalRecords, t.medicalRecordId)
    if (rec) m.set(rec.patientId, (m.get(rec.patientId) || 0) + t.totalPrice)
  })
  return topN(m, n).map(([id, value]) => ({ patient: byId(s.patients, id), name: byId(s.patients, id)?.name ?? '-', value }))
}

/** Visits of the last 7 days (or of the filter range), joined, newest first. */
export const recentRecords = (s, filters = {}) => {
  const hasRange = filters.startDate && filters.endDate
  const since = dateKey(addDays(new Date(), -7))
  return recordsWithPatient(s, hasRange ? filters : {}).filter((r) => hasRange || dateKey(new Date(r.visitDate)) >= since)
}

/** Number of visits per check step (1..7) - used by role dashboards: { 1: n, ... }. */
export const stepCounts = (s) => {
  const out = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 }
  s.medicalRecords.forEach((r) => { out[r.checkStep] += 1 })
  return out
}

/** Flat finished-visit rows for report exports: record + patient + disease + diagnosis + drug names + transaction total. */
export const reportRecords = (s, filters = {}) =>
  finished(s, filters)
    .map((r) => {
      const v = recordView(s, r)
      const tx = s.transactions.find((t) => t.medicalRecordId === r.id)
      return { ...v, drugs: recipeItems(s, r.id).items, totalPrice: tx?.totalPrice ?? 0 }
    })
    .sort((a, b) => a.visitDate.localeCompare(b.visitDate))

// =====================================================================================================
// ACTIONS (every write operation of the original controllers) - they return { ok, data } | { ok:false, message, errors }
// =====================================================================================================
const patchRecord = (st, id, patch) => ({
  ...st,
  medicalRecords: st.medicalRecords.map((r) => (same(r.id, id) ? { ...r, ...patch, updatedAt: nowISO() } : r)),
})

const syncStock = (st) => ({
  ...st,
  drugs: st.drugs.map((d) => ({ ...d, stock: st.drugStocks.filter((x) => x.drugId === d.id).reduce((t, x) => t + x.quantity, 0) })),
})

const addMutation = (st, m) => ({ ...st, drugMutations: [...st.drugMutations, { id: nextId(st.drugMutations), date: nowISO(), note: '', stockId: null, medicalRecordId: null, transactionId: null, ...m }] })

const mustBeStep = (record, steps, message) => (!record ? fail('Data kunjungan tidak ditemukan.') : steps.includes(record.checkStep) ? null : fail(message))

// ----- generic master CRUD factory -----
const master = (collection, label, requiredFields, opts = {}) => ({
  create(form) {
    const errors = required(form, requiredFields)
    if (Object.keys(errors).length) return fail('Data gagal ditambahkan!', errors)
    const dup = opts.unique && opts.unique.find((k) => state[collection].some((x) => !blank(form[k]) && String(x[k]).toLowerCase() === String(form[k]).toLowerCase()))
    if (dup) return fail('Data gagal ditambahkan!', { [dup]: `${dup === 'code' ? 'Kode' : 'Nama'} sudah digunakan.` })
    const row = { ...(opts.defaults || {}), ...form, id: nextId(state[collection]) }
    if (opts.coerce) opts.coerce(row)
    setState((st) => ({ ...st, [collection]: [...st[collection], row] }))
    return ok(row)
  },
  update(id, form) {
    const current = byId(state[collection], id)
    if (!current) return fail('Data tidak ditemukan.')
    const errors = required({ ...current, ...form }, requiredFields)
    if (Object.keys(errors).length) return fail('Data gagal diperbarui!', errors)
    const dup = opts.unique && opts.unique.find((k) => !blank(form[k]) && state[collection].some((x) => !same(x.id, id) && String(x[k]).toLowerCase() === String(form[k]).toLowerCase()))
    if (dup) return fail('Data gagal diperbarui!', { [dup]: `${dup === 'code' ? 'Kode' : 'Nama'} sudah digunakan.` })
    const row = { ...current, ...form, id: current.id }
    if (opts.coerce) opts.coerce(row)
    setState((st) => ({ ...st, [collection]: st[collection].map((x) => (same(x.id, id) ? row : x)) }))
    return ok(row)
  },
  remove(id) {
    if (!byId(state[collection], id)) return fail('Data tidak ditemukan.')
    const used = opts.inUse && opts.inUse(state, id)
    if (used) return fail(`${label} tidak dapat dihapus karena masih digunakan (${used}).`)
    setState((st) => {
      let next = { ...st, [collection]: st[collection].filter((x) => !same(x.id, id)) }
      if (opts.cascade) next = opts.cascade(next, id)
      return next
    })
    return ok()
  },
})

const cnt = (list, fn) => list.filter(fn).length
const usedBy = (n, what) => (n ? `${n} ${what}` : null)

const religion = master('religions', 'Agama', [['name', 'Nama agama']], { unique: ['name'], inUse: (s, id) => usedBy(cnt(s.patients, (p) => same(p.religionId, id)), 'pasien') })
const job = master('jobs', 'Pekerjaan', [['name', 'Nama pekerjaan']], {
  unique: ['name'],
  inUse: (s, id) => usedBy(cnt(s.patients, (p) => same(p.jobId, id) || same(p.responsible?.jobId, id)), 'pasien'),
})
const drugUnit = master('drugUnits', 'Satuan', [['name', 'Nama satuan']], { unique: ['name'], inUse: (s, id) => usedBy(cnt(s.drugs, (d) => d.unit === byId(s.drugUnits, id)?.name), 'obat') })
const drug = master(
  'drugs', 'Obat',
  [['name', 'Nama obat'], ['code', 'Kode obat'], ['unit', 'Satuan'], ['drugClass', 'Golongan obat'], ['category', 'Kategori obat'], ['price', 'Harga']],
  {
    unique: ['code'],
    defaults: { stock: 0, description: '' },
    coerce: (row) => { row.price = Number(row.price) || 0 },
    inUse: (s, id) => usedBy(cnt(s.diagnosisDrugs, (x) => same(x.drugId, id)), 'resep'),
    cascade: (s, id) => ({
      ...s,
      drugStocks: s.drugStocks.filter((x) => !same(x.drugId, id)),
      drugMutations: s.drugMutations.filter((x) => !same(x.drugId, id)),
    }),
  },
)
const disease = master('diseases', 'Penyakit', [['name', 'Nama penyakit'], ['code', 'Kode penyakit'], ['type', 'Jenis penyakit'], ['classification', 'Klasifikasi']], {
  unique: ['code'],
  defaults: { description: '' },
  inUse: (s, id) => usedBy(cnt(s.medicalRecords, (r) => same(r.diseaseId, id)), 'kunjungan'),
})
const icdCode = master('icdCodes', 'Kode ICD', [['code', 'Kode ICD']], { unique: ['code'], inUse: (s, id) => usedBy(cnt(s.diagnoses, (d) => same(d.icdCodeId, id)), 'diagnosa') })
const painLevel = master('painLevels', 'Tingkat nyeri', [['title', 'Judul'], ['level', 'Level']], {
  coerce: (row) => { row.level = Number(row.level) },
  inUse: (s, id) => usedBy(cnt(s.medicalPainLevels, (p) => same(p.painLevelId, id)), 'pemeriksaan'),
})
const painPosition = master('painPositions', 'Posisi nyeri', [['position', 'Posisi nyeri']], {
  defaults: { sequence: null },
  coerce: (row) => { row.sequence = numOrNull(row.sequence) },
  inUse: (s, id) => usedBy(cnt(s.medicalPainLevels, (p) => p.positionIds.some((x) => same(x, id))), 'pemeriksaan'),
})

const emailTaken = (email, exceptRole, exceptId) =>
  allAccounts(state).some((u) => u.email.toLowerCase() === String(email).toLowerCase() && !(u.role === exceptRole && same(u.id, exceptId)))

const certFields = {
  dokter: [['patientId', 'Pasien'], ['doctorId', 'Dokter'], ['duration', 'Lama istirahat'], ['fromDate', 'Dari tanggal'], ['untilDate', 'Sampai tanggal']],
  kesehatan: [['patientId', 'Pasien'], ['doctorId', 'Dokter'], ['date', 'Tanggal'], ['height', 'Tinggi badan'], ['weight', 'Berat badan'], ['bloodPressure', 'Tekanan darah']],
  rujukan: [['patientId', 'Pasien'], ['doctorId', 'Dokter'], ['to', 'Ditujukan kepada'], ['at', 'Di']],
  kematian: [['patientId', 'Pasien'], ['doctorId', 'Dokter'], ['date', 'Tanggal'], ['diagnosis', 'Diagnosa']],
}

export const actions = {
  // ---------- auth ----------
  /** Log in with e-mail + password; the role is detected from the account. Returns { ok, data: { role } }. */
  login(email, password) {
    const acc = allAccounts(state).find((u) => u.email.toLowerCase() === String(email || '').trim().toLowerCase())
    if (!acc || acc.password !== password) return fail('Email atau password salah.')
    setState((st) => ({ ...st, session: { role: acc.role, userId: acc.id } }))
    return ok({ role: acc.role })
  },
  /** Clear the session. */
  logout() {
    setState((st) => ({ ...st, session: null }))
  },
  /** Throw away all changes and restore the seed data (also logs out). */
  resetDemo() {
    setState(seedState())
  },

  // ---------- patients (staff) ----------
  /**
   * Register a new patient + responsible persons + a new visit (checkStep 1). Flat form keys: type, name, aliasName, gender, birthPlace,
   * birthDate, age, nik, employeeSelect (employee id, for type Keluarga: nik becomes "<employeeNik>-N"), religionId, jobId, jobStatus,
   * phoneNumber, companyPhoneNumber, address, bpjsNumber, careType ('IGD'|'Rawat Jalan'), responsibleName/JobId/JobStatus/PhoneNumber/Address/
   * RelationshipType, emergencyRelationshipType, emergencyPhoneNumber.
   */
  registerPatient(form) {
    const errors = required(form, [
      ['type', 'Jenis pasien'], ['name', 'Nama'], ['gender', 'Jenis kelamin'], ['birthPlace', 'Tempat lahir'], ['birthDate', 'Tanggal lahir'],
      ['religionId', 'Agama'], ['jobId', 'Pekerjaan'], ['jobStatus', 'Status pekerjaan'], ['address', 'Alamat'], ['careType', 'Jenis perawatan'],
      ['responsibleName', 'Nama penanggung jawab'], ['responsiblePhoneNumber', 'No. telepon penanggung jawab'],
      ['emergencyRelationshipType', 'Hubungan kontak darurat'], ['emergencyPhoneNumber', 'No. telepon kontak darurat'],
    ])
    const employee = form.type === 'Keluarga' || !blank(form.employeeSelect) ? byId(state.patients, form.employeeSelect) : null
    if (form.type === 'Keluarga' && !employee) errors.employeeSelect = 'Pilih karyawan terkait.'
    if (!employee && blank(form.nik)) errors.nik = 'NIK harus diisi.'
    if (!blank(form.bpjsNumber) && state.patients.some((p) => p.bpjsNumber === form.bpjsNumber)) errors.bpjsNumber = 'Nomor BPJS sudah terdaftar.'
    if (Object.keys(errors).length) return fail('Pendaftaran gagal, periksa kembali isian.', errors)

    const id = nextId(state.patients)
    const nik = employee ? `${employee.nik}-${state.patients.filter((p) => p.parentNik === employee.nik).length + 1}` : String(form.nik).trim()
    let medicalNumber
    do medicalNumber = `RM${nik.slice(0, 3)}${String(Math.floor(1000 + Math.random() * 9000))}`
    while (state.patients.some((p) => p.medicalNumber === medicalNumber))
    const name = form.name.trim().toUpperCase()
    const patient = {
      id, jobId: Number(form.jobId), religionId: Number(form.religionId), medicalNumber, type: form.type, name,
      aliasName: (form.aliasName || name.split(' ')[0]).toUpperCase(), gender: form.gender, phoneNumber: form.phoneNumber || null,
      address: form.address, birthPlace: form.birthPlace, birthDate: form.birthDate, age: blank(form.age) ? ageFromBirth(form.birthDate) : Number(form.age),
      nik, parentNik: employee?.nik ?? null, bpjsNumber: blank(form.bpjsNumber) ? null : form.bpjsNumber, bpjsImage: null,
      jobStatus: form.jobStatus, companyPhoneNumber: form.companyPhoneNumber || null,
      responsible: {
        jobId: numOrNull(form.responsibleJobId), jobStatus: form.responsibleJobStatus || 'Bekerja', name: form.responsibleName.trim().toUpperCase(),
        phoneNumber: form.responsiblePhoneNumber, address: form.responsibleAddress || '', relationshipType: form.responsibleRelationshipType || 'Keluarga',
      },
      emergencyResponsible: { relationshipType: form.emergencyRelationshipType, phoneNumber: form.emergencyPhoneNumber },
      createdAt: nowISO(),
    }
    const now = nowISO()
    const record = { id: nextId(state.medicalRecords), patientId: id, doctorId: null, diseaseId: null, careType: form.careType, visitDate: now, checkStep: CHECK_STEP.REGISTERED, createdAt: now, updatedAt: now }
    setState((st) => ({ ...st, patients: [...st.patients, patient], medicalRecords: [...st.medicalRecords, record] }))
    return ok({ patient, record })
  },
  /** Update a patient (same flat form as registerPatient except careType; NIK of family members is re-derived from employeeSelect). */
  updatePatient(id, form) {
    const current = byId(state.patients, id)
    if (!current) return fail('Pasien tidak ditemukan.')
    const errors = required(form, [
      ['type', 'Jenis pasien'], ['name', 'Nama'], ['gender', 'Jenis kelamin'], ['birthPlace', 'Tempat lahir'], ['birthDate', 'Tanggal lahir'],
      ['religionId', 'Agama'], ['jobId', 'Pekerjaan'], ['address', 'Alamat'],
    ])
    if (!blank(form.bpjsNumber) && state.patients.some((p) => !same(p.id, id) && p.bpjsNumber === form.bpjsNumber)) errors.bpjsNumber = 'Nomor BPJS sudah terdaftar.'
    if (Object.keys(errors).length) return fail('Data gagal diperbarui!', errors)
    const employee = !blank(form.employeeSelect) ? byId(state.patients, form.employeeSelect) : null
    const nik = employee && employee.nik !== current.parentNik ? `${employee.nik}-${state.patients.filter((p) => p.parentNik === employee.nik).length + 1}` : blank(form.nik) ? current.nik : String(form.nik).trim()
    const name = form.name.trim().toUpperCase()
    const patient = {
      ...current, jobId: Number(form.jobId), religionId: Number(form.religionId), type: form.type, name,
      aliasName: (form.aliasName || name.split(' ')[0]).toUpperCase(), gender: form.gender, phoneNumber: form.phoneNumber || null,
      address: form.address, birthPlace: form.birthPlace, birthDate: form.birthDate, age: blank(form.age) ? ageFromBirth(form.birthDate) : Number(form.age),
      nik, parentNik: employee ? employee.nik : current.parentNik, bpjsNumber: blank(form.bpjsNumber) ? null : form.bpjsNumber,
      jobStatus: form.jobStatus, companyPhoneNumber: form.companyPhoneNumber || null,
      responsible: {
        ...current.responsible, jobId: numOrNull(form.responsibleJobId), jobStatus: form.responsibleJobStatus || current.responsible?.jobStatus,
        name: (form.responsibleName || current.responsible?.name || '').toUpperCase(), phoneNumber: form.responsiblePhoneNumber ?? current.responsible?.phoneNumber,
        address: form.responsibleAddress ?? current.responsible?.address, relationshipType: form.responsibleRelationshipType || current.responsible?.relationshipType,
      },
      emergencyResponsible: {
        relationshipType: form.emergencyRelationshipType || current.emergencyResponsible?.relationshipType,
        phoneNumber: form.emergencyPhoneNumber ?? current.emergencyResponsible?.phoneNumber,
      },
    }
    setState((st) => ({ ...st, patients: st.patients.map((p) => (same(p.id, id) ? patient : p)) }))
    return ok(patient)
  },
  /** Delete a patient - only allowed while they have a single, unfinished visit (original rule). */
  deletePatient(id) {
    const recs = state.medicalRecords.filter((r) => same(r.patientId, id))
    if (recs.length > 1 || recs.some((r) => r.checkStep >= CHECK_STEP.DONE)) {
      return fail('Pasien ini tidak bisa dihapus karena sudah pernah melakukan pemeriksaan.')
    }
    const recIds = new Set(recs.map((r) => r.id))
    setState((st) => ({
      ...st,
      patients: st.patients.filter((p) => !same(p.id, id)),
      medicalRecords: st.medicalRecords.filter((r) => !recIds.has(r.id)),
    }))
    return ok()
  },
  /** Register a new visit (checkStep 1) for an existing patient; fails if they still have an unfinished visit. */
  registerVisit(patientId, careType) {
    if (!byId(state.patients, patientId)) return fail('Pasien tidak ditemukan.')
    if (state.medicalRecords.some((r) => same(r.patientId, patientId) && r.checkStep < CHECK_STEP.DONE)) return fail('Pasien masih memiliki kunjungan yang belum selesai.')
    const now = nowISO()
    const record = { id: nextId(state.medicalRecords), patientId: Number(patientId), doctorId: null, diseaseId: null, careType, visitDate: now, checkStep: CHECK_STEP.REGISTERED, createdAt: now, updatedAt: now }
    setState((st) => ({ ...st, medicalRecords: [...st.medicalRecords, record] }))
    return ok(record)
  },

  // ---------- nurse ----------
  /**
   * Nurse saves the IGD assessment -> checkStep 2. form: mainComplaint, orientation, additionalDescription, airway, obstruction, breathSound,
   * airwayAnotherComplaint, airwayResultCriteria, chestMovement, breathingRhythm, breathingPattern, chestMuscle, shortnessBreath, respiratoryRate,
   * breathingAnotherComplaint, breathingResultCriteria, pulse, cyanosis, crt, bleeding, circulationAnotherComplaint, circulationResultCriteria,
   * vsBloodPressure, vsPulse, vsTemperature, vsBodyWeight, vsBodyHeight, vsOxygenSaturation, eyeOpening, verbalResponse, motorResponse, conclusion,
   * painLevel (id), painPositions (ids[]), therapy.
   */
  saveIgdAssessment(recordId, form) {
    const record = byId(state.medicalRecords, recordId)
    const bad = mustBeStep(record, [CHECK_STEP.REGISTERED], 'Pemeriksaan sudah pernah disimpan.')
    if (bad) return bad
    const errors = {}
    if (blank(form.painLevel)) errors.painLevel = 'Pengkajian nyeri harus diisi.'
    if (!form.painPositions || form.painPositions.length < 1) errors.painPositions = 'Pilih minimal satu posisi nyeri.'
    if (Object.keys(errors).length) return fail(errors.painLevel || errors.painPositions, errors)
    const rid = record.id
    setState((st) => {
      let n = {
        ...st,
        examinationGenerals: [...st.examinationGenerals, { id: nextId(st.examinationGenerals), medicalRecordId: rid, mainComplaint: form.mainComplaint || '', orientation: form.orientation || '', additionalDescription: form.additionalDescription || '' }],
        examinationAirways: [...st.examinationAirways, { id: nextId(st.examinationAirways), medicalRecordId: rid, airway: form.airway || '', obstruction: form.obstruction || '', breathSound: form.breathSound || '', anotherComplaint: form.airwayAnotherComplaint || '', resultCriteria: form.airwayResultCriteria || '' }],
        examinationBreathings: [...st.examinationBreathings, { id: nextId(st.examinationBreathings), medicalRecordId: rid, chestMovement: form.chestMovement || '', breathingRhythm: form.breathingRhythm || '', breathingPattern: form.breathingPattern || '', chestMuscle: form.chestMuscle || '', shortnessBreath: form.shortnessBreath || '', respiratoryRate: numOrNull(form.respiratoryRate), anotherComplaint: form.breathingAnotherComplaint || '', resultCriteria: form.breathingResultCriteria || '' }],
        examinationCirculations: [...st.examinationCirculations, { id: nextId(st.examinationCirculations), medicalRecordId: rid, pulse: form.pulse || '', cyanosis: form.cyanosis || '', crt: form.crt || '', bleeding: form.bleeding || '', anotherComplaint: form.circulationAnotherComplaint || '', resultCriteria: form.circulationResultCriteria || '' }],
        vitalSigns: [...st.vitalSigns, { id: nextId(st.vitalSigns), medicalRecordId: rid, bloodPressure: form.vsBloodPressure || null, pulse: numOrNull(form.vsPulse), temperature: numOrNull(form.vsTemperature), bodyWeight: numOrNull(form.vsBodyWeight), bodyHeight: numOrNull(form.vsBodyHeight), oxygenSaturation: numOrNull(form.vsOxygenSaturation) }],
        awarenessLevels: [...st.awarenessLevels, { id: nextId(st.awarenessLevels), medicalRecordId: rid, eyeOpening: numOrNull(form.eyeOpening), verbalResponse: numOrNull(form.verbalResponse), motorResponse: numOrNull(form.motorResponse), conclusion: form.conclusion || '' }],
        medicalPainLevels: [...st.medicalPainLevels, { id: nextId(st.medicalPainLevels), medicalRecordId: rid, painLevelId: Number(form.painLevel), therapy: form.therapy || '', positionIds: form.painPositions.map(Number) }],
      }
      n = patchRecord(n, rid, { checkStep: CHECK_STEP.NURSE_DONE_IGD })
      return n
    })
    return ok()
  },
  /** Nurse saves outpatient vital signs -> checkStep 3. form: bloodPressure, pulse, temperature, bodyWeight, bodyHeight, oxygenSaturation. */
  saveOutpatientAssessment(recordId, form) {
    const record = byId(state.medicalRecords, recordId)
    const bad = mustBeStep(record, [CHECK_STEP.REGISTERED], 'Pemeriksaan sudah pernah disimpan.')
    if (bad) return bad
    setState((st) => patchRecord(
      { ...st, vitalSigns: [...st.vitalSigns, { id: nextId(st.vitalSigns), medicalRecordId: record.id, bloodPressure: form.bloodPressure || null, pulse: numOrNull(form.pulse), temperature: numOrNull(form.temperature), bodyWeight: numOrNull(form.bodyWeight), bodyHeight: numOrNull(form.bodyHeight), oxygenSaturation: numOrNull(form.oxygenSaturation) }] },
      record.id, { checkStep: CHECK_STEP.NURSE_DONE_OUTPATIENT },
    ))
    return ok()
  },
  /** Nurse saves the follow-up action (blood sugar + ECG). form: gds, gdp, gd2jpp, gout, cholesterol, heartRhythm, heartRate, description, conclusion, checkStep (5 = Ubah Resep | 6 = Selesai). */
  saveFollowUpAssessment(recordId, form) {
    const record = byId(state.medicalRecords, recordId)
    const bad = mustBeStep(record, [CHECK_STEP.FOLLOW_UP], 'Tindakan lanjutan tidak dapat disimpan pada status ini.')
    if (bad) return bad
    const step = Number(form.checkStep)
    if (![CHECK_STEP.CHANGE_RECIPE, CHECK_STEP.WAITING_PHARMACY].includes(step)) return fail('Status tindakan tidak valid.')
    setState((st) => patchRecord({
      ...st,
      bloodSugars: [...st.bloodSugars, { id: nextId(st.bloodSugars), medicalRecordId: record.id, gds: numOrNull(form.gds), gdp: numOrNull(form.gdp), gd2jpp: numOrNull(form.gd2jpp), gout: numOrNull(form.gout), cholesterol: numOrNull(form.cholesterol) }],
      ecgs: [...st.ecgs, { id: nextId(st.ecgs), medicalRecordId: record.id, heartRhythm: form.heartRhythm || '', heartRate: form.heartRate || '', description: form.description || '', conclusion: form.conclusion || '' }],
    }, record.id, { checkStep: step }))
    return ok()
  },

  // ---------- doctor ----------
  /**
   * Doctor saves diagnosis (IGD or outpatient). form: diseaseId, icdCodeId, complaint, diagnosis, checkStep (4 = Tindakan Lanjut | 6 = Selesai).
   * Needs the logged-in doctor; moves a visit from step 2/3 on.
   */
  saveDiagnosis(recordId, form) {
    const record = byId(state.medicalRecords, recordId)
    const bad = mustBeStep(record, [CHECK_STEP.NURSE_DONE_IGD, CHECK_STEP.NURSE_DONE_OUTPATIENT], 'Diagnosa tidak dapat disimpan pada status ini.')
    if (bad) return bad
    const errors = required(form, [['diseaseId', 'Penyakit'], ['icdCodeId', 'Kode ICD'], ['complaint', 'Keluhan'], ['diagnosis', 'Diagnosa']])
    const step = Number(form.checkStep)
    if (![CHECK_STEP.FOLLOW_UP, CHECK_STEP.WAITING_PHARMACY].includes(step)) errors.checkStep = 'Status tidak valid.'
    if (Object.keys(errors).length) return fail('Data gagal disimpan, periksa kembali isian.', errors)
    const user = currentUser(state)
    const doctorId = user?.role === 'doctor' ? user.id : state.doctors[0]?.id ?? null
    setState((st) => patchRecord({
      ...st,
      diagnoses: [...st.diagnoses, { id: nextId(st.diagnoses), medicalRecordId: record.id, doctorId, icdCodeId: Number(form.icdCodeId), complaint: form.complaint, diagnosis: form.diagnosis }],
    }, record.id, { diseaseId: Number(form.diseaseId), doctorId, checkStep: step }))
    return ok()
  },
  /** Add a stock drug to the prescription (merges quantity if present; flagged isNotExistStock when the drug has no stock). form: drugId, quantity, dosis, note. */
  addRecipeDrug(recordId, form) {
    const record = byId(state.medicalRecords, recordId)
    const bad = mustBeStep(record, [2, 3, 4, 5], 'Resep tidak dapat diubah pada status ini.')
    if (bad) return bad
    const errors = required(form, [['drugId', 'Obat'], ['quantity', 'Jumlah'], ['dosis', 'Dosis']])
    if (!blank(form.quantity) && Number(form.quantity) < 1) errors.quantity = 'Jumlah minimal 1.'
    if (Object.keys(errors).length) return fail('Data gagal ditambahkan!', errors)
    const drugRow = byId(state.drugs, form.drugId)
    if (!drugRow) return fail('Obat tidak ditemukan.', { drugId: 'Obat tidak ditemukan.' })
    const qty = Number(form.quantity)
    setState((st) => {
      const existing = st.diagnosisDrugs.find((x) => same(x.medicalRecordId, recordId) && same(x.drugId, form.drugId))
      if (existing) {
        return { ...st, diagnosisDrugs: st.diagnosisDrugs.map((x) => (x.id === existing.id ? { ...x, quantity: x.quantity + qty, dosis: Number(form.dosis), note: form.note || '' } : x)) }
      }
      return {
        ...st,
        diagnosisDrugs: [...st.diagnosisDrugs, { id: nextId(st.diagnosisDrugs), medicalRecordId: record.id, drugId: drugRow.id, quantity: qty, dosis: Number(form.dosis), isNotExistStock: drugRow.stock <= 0, note: form.note || '' }],
      }
    })
    return ok()
  },
  /** Add a free-text drug that is not in the clinic stock to the prescription. form: name, unit, quantity, dosis, note. */
  addOptionalRecipeDrug(recordId, form) {
    const record = byId(state.medicalRecords, recordId)
    const bad = mustBeStep(record, [2, 3, 4, 5], 'Resep tidak dapat diubah pada status ini.')
    if (bad) return bad
    const errors = required(form, [['name', 'Nama obat'], ['unit', 'Satuan'], ['quantity', 'Jumlah'], ['dosis', 'Dosis']])
    if (Object.keys(errors).length) return fail('Data gagal ditambahkan!', errors)
    setState((st) => {
      const existing = st.diagnosisDrugOptionals.find((x) => same(x.medicalRecordId, recordId) && x.name.toLowerCase() === form.name.trim().toLowerCase())
      const row = { name: form.name.trim(), unit: form.unit, quantity: Number(form.quantity), dosis: Number(form.dosis), note: form.note || '' }
      if (existing) return { ...st, diagnosisDrugOptionals: st.diagnosisDrugOptionals.map((x) => (x.id === existing.id ? { ...x, ...row } : x)) }
      return { ...st, diagnosisDrugOptionals: [...st.diagnosisDrugOptionals, { id: nextId(st.diagnosisDrugOptionals), medicalRecordId: record.id, ...row }] }
    })
    return ok()
  },
  /** Remove a stock drug row (diagnosisDrug id) from the prescription. */
  removeRecipeDrug(diagnosisDrugId) {
    if (!byId(state.diagnosisDrugs, diagnosisDrugId)) return fail('Data tidak ditemukan.')
    setState((st) => ({ ...st, diagnosisDrugs: st.diagnosisDrugs.filter((x) => !same(x.id, diagnosisDrugId)) }))
    return ok()
  },
  /** Remove a free-text drug row (diagnosisDrugOptional id) from the prescription. */
  removeOptionalRecipeDrug(optionalId) {
    if (!byId(state.diagnosisDrugOptionals, optionalId)) return fail('Data tidak ditemukan.')
    setState((st) => ({ ...st, diagnosisDrugOptionals: st.diagnosisDrugOptionals.filter((x) => !same(x.id, optionalId)) }))
    return ok()
  },
  /** Doctor saves the changed diagnosis/prescription of a visit in "Ubah Resep" (step 5) -> step 6. form: icdCodeId, complaint, diagnosis. */
  changeRecipe(recordId, form) {
    const record = byId(state.medicalRecords, recordId)
    const bad = mustBeStep(record, [CHECK_STEP.CHANGE_RECIPE], 'Resep tidak dapat diubah pada status ini.')
    if (bad) return bad
    setState((st) => patchRecord({
      ...st,
      diagnoses: st.diagnoses.map((d) => (same(d.medicalRecordId, recordId)
        ? { ...d, icdCodeId: blank(form.icdCodeId) ? d.icdCodeId : Number(form.icdCodeId), complaint: form.complaint ?? d.complaint, diagnosis: form.diagnosis ?? d.diagnosis }
        : d)),
    }, record.id, { checkStep: CHECK_STEP.WAITING_PHARMACY, ...(blank(form.diseaseId) ? {} : { diseaseId: Number(form.diseaseId) }) }))
    return ok()
  },

  // ---------- pharmacy ----------
  /**
   * Pharmacist processes the recipe of a step-6 visit: deducts stock first-expired-first-out from non-expired batches, writes a mutation
   * ("out") per batch used, creates the transaction + items for stock drugs, and sets checkStep 7. Returns { ok, data: transaction }.
   */
  processRecipe(recordId) {
    const record = byId(state.medicalRecords, recordId)
    const bad = mustBeStep(record, [CHECK_STEP.WAITING_PHARMACY], 'Resep sudah diproses.')
    if (bad) return bad
    const today = todayKey()
    let transaction = null
    setState((st) => {
      let n = { ...st }
      const date = nowISO()
      const txId = nextId(st.transactions)
      const items = []
      st.diagnosisDrugs.filter((x) => same(x.medicalRecordId, recordId) && !x.isNotExistStock).forEach((row) => {
        const drugRow = byId(n.drugs, row.drugId)
        let need = row.quantity
        const batches = n.drugStocks.filter((b) => b.drugId === row.drugId && b.quantity > 0 && b.expiredDate >= today).sort((a, b) => a.expiredDate.localeCompare(b.expiredDate))
        batches.forEach((b) => {
          if (need <= 0) return
          const take = Math.min(need, b.quantity)
          need -= take
          n = { ...n, drugStocks: n.drugStocks.map((x) => (x.id === b.id ? { ...x, quantity: x.quantity - take } : x)) }
          n = addMutation(n, { drugId: row.drugId, stockId: b.id, type: 'out', quantity: take, date, note: 'Resep obat', medicalRecordId: record.id, transactionId: txId })
        })
        const dispensed = row.quantity - need
        if (dispensed > 0) items.push({ name: drugRow?.name ?? '-', price: drugRow?.price ?? 0, quantity: dispensed })
      })
      transaction = { id: txId, medicalRecordId: record.id, totalPrice: items.reduce((t, i) => t + i.price * i.quantity, 0), date }
      let baseId = nextId(n.transactionItems)
      n = {
        ...n,
        transactions: [...n.transactions, transaction],
        transactionItems: [...n.transactionItems, ...items.map((i) => ({ id: baseId++, transactionId: txId, ...i }))],
      }
      return patchRecord(syncStock(n), record.id, { checkStep: CHECK_STEP.DONE })
    })
    return ok(transaction)
  },

  // ---------- master data (admin) ----------
  /** Add a religion { name }. */ createReligion: religion.create,
  /** Update a religion. */ updateReligion: religion.update,
  /** Delete a religion (blocked while patients use it). */ deleteReligion: religion.remove,
  /** Add a job { name }. */ createJob: job.create,
  /** Update a job. */ updateJob: job.update,
  /** Delete a job (blocked while patients use it). */ deleteJob: job.remove,
  /** Add a drug unit { name }. */ createDrugUnit: drugUnit.create,
  /** Update a drug unit. */ updateDrugUnit: drugUnit.update,
  /** Delete a drug unit (blocked while drugs use it). */ deleteDrugUnit: drugUnit.remove,
  /** Add a drug { name, code, unit, drugClass, category, price, description } (stock starts at 0; add batches via addDrugStock). */ createDrug: drug.create,
  /** Update a drug (stock is derived from batches, not editable). */ updateDrug: (id, form) => {
    const { stock: _stock, ...rest } = form
    return drug.update(id, rest)
  },
  /** Delete a drug with its batches/mutations (blocked while prescriptions use it). */ deleteDrug: drug.remove,
  /** Add a disease { name, code, type, classification, description }. */ createDisease: disease.create,
  /** Update a disease. */ updateDisease: disease.update,
  /** Delete a disease (blocked while visits use it). */ deleteDisease: disease.remove,
  /** Add an ICD code { code, description? }. */ createIcdCode: icdCode.create,
  /** Update an ICD code. */ updateIcdCode: icdCode.update,
  /** Delete an ICD code (blocked while diagnoses use it). */ deleteIcdCode: icdCode.remove,
  /** Add a pain level { title, level, icon (image path) }. */ createPainLevel: painLevel.create,
  /** Update a pain level. */ updatePainLevel: painLevel.update,
  /** Delete a pain level (blocked while examinations use it). */ deletePainLevel: painLevel.remove,
  /** Add a pain position { position, sequence }. */ createPainPosition: painPosition.create,
  /** Update a pain position. */ updatePainPosition: painPosition.update,
  /** Delete a pain position (blocked while examinations use it). */ deletePainPosition: painPosition.remove,

  // ---------- drug stock batches (admin) ----------
  /** Add a stock batch to a drug { date, quantity, expiredDate }; raises drug.stock and writes an "in" mutation. */
  addDrugStock(drugId, form) {
    const errors = required(form, [['date', 'Tanggal masuk'], ['quantity', 'Jumlah'], ['expiredDate', 'Tanggal kadaluarsa']])
    if (!blank(form.quantity) && Number(form.quantity) < 1) errors.quantity = 'Jumlah minimal 1.'
    if (Object.keys(errors).length) return fail('Data gagal ditambahkan!', errors)
    if (!byId(state.drugs, drugId)) return fail('Obat tidak ditemukan.')
    const row = { id: nextId(state.drugStocks), drugId: Number(drugId), quantity: Number(form.quantity), date: form.date, expiredDate: form.expiredDate }
    setState((st) => syncStock(addMutation({ ...st, drugStocks: [...st.drugStocks, row] }, { drugId: row.drugId, stockId: row.id, type: 'in', quantity: row.quantity, note: 'Stok masuk' })))
    return ok(row)
  },
  /** Edit a stock batch { date, quantity, expiredDate }; writes an "adjust" mutation with the difference. */
  updateDrugStock(stockId, form) {
    const cur = byId(state.drugStocks, stockId)
    if (!cur) return fail('Data tidak ditemukan.')
    const errors = required({ ...cur, ...form }, [['date', 'Tanggal masuk'], ['quantity', 'Jumlah'], ['expiredDate', 'Tanggal kadaluarsa']])
    if (Object.keys(errors).length) return fail('Data gagal diperbarui!', errors)
    const qty = Number(form.quantity ?? cur.quantity)
    const diff = qty - cur.quantity
    setState((st) => {
      let n = { ...st, drugStocks: st.drugStocks.map((x) => (x.id === cur.id ? { ...x, date: form.date ?? x.date, quantity: qty, expiredDate: form.expiredDate ?? x.expiredDate } : x)) }
      if (diff !== 0) n = addMutation(n, { drugId: cur.drugId, stockId: cur.id, type: 'adjust', quantity: diff, note: 'Koreksi stok' })
      return syncStock(n)
    })
    return ok()
  },
  /** Delete a stock batch; writes an "adjust" mutation with the removed quantity. */
  deleteDrugStock(stockId) {
    const cur = byId(state.drugStocks, stockId)
    if (!cur) return fail('Data tidak ditemukan.')
    setState((st) => {
      let n = { ...st, drugStocks: st.drugStocks.filter((x) => x.id !== cur.id) }
      if (cur.quantity > 0) n = addMutation(n, { drugId: cur.drugId, stockId: null, type: 'adjust', quantity: -cur.quantity, note: 'Stok dihapus' })
      return syncStock(n)
    })
    return ok()
  },

  // ---------- users (admin) ----------
  /** Create an account of a role (staff|nurse|doctor|pharmacy|admin). form: name, nip, email, password (default demo1234), photo?, signature? (doctor). */
  createUser(role, form) {
    const col = ROLE_COLLECTION[role]
    if (!col) return fail('Peran tidak dikenal.')
    const errors = required(form, [['name', 'Nama'], ['email', 'Email']])
    if (!blank(form.email) && emailTaken(form.email, null, null)) errors.email = 'Email sudah digunakan.'
    if (!blank(form.nip) && state[col].some((u) => u.nip === form.nip)) errors.nip = 'NIP sudah digunakan.'
    if (Object.keys(errors).length) return fail('Data gagal ditambahkan!', errors)
    const row = { id: nextId(state[col]), name: form.name.trim(), email: form.email.trim(), password: blank(form.password) ? DEMO_PASSWORD : form.password, nip: form.nip || '', photo: form.photo ?? null, ...(role === 'doctor' ? { signature: form.signature ?? null } : {}) }
    setState((st) => ({ ...st, [col]: [...st[col], row] }))
    return ok(row)
  },
  /** Update an account (blank password keeps the old one). */
  updateUser(role, id, form) {
    const col = ROLE_COLLECTION[role]
    const cur = col && byId(state[col], id)
    if (!cur) return fail('Data tidak ditemukan.')
    const errors = required({ ...cur, ...form }, [['name', 'Nama'], ['email', 'Email']])
    if (!blank(form.email) && emailTaken(form.email, role, id)) errors.email = 'Email sudah digunakan.'
    if (!blank(form.nip) && state[col].some((u) => !same(u.id, id) && u.nip === form.nip)) errors.nip = 'NIP sudah digunakan.'
    if (Object.keys(errors).length) return fail('Data gagal diperbarui!', errors)
    const row = { ...cur, ...form, id: cur.id, password: blank(form.password) ? cur.password : form.password }
    setState((st) => ({ ...st, [col]: st[col].map((u) => (same(u.id, id) ? row : u)) }))
    return ok(row)
  },
  /** Delete an account (not your own; doctors who already diagnosed or issued certificates cannot be deleted). */
  deleteUser(role, id) {
    const col = ROLE_COLLECTION[role]
    if (!col || !byId(state[col], id)) return fail('Data tidak ditemukan.')
    if (state.session && state.session.role === role && same(state.session.userId, id)) return fail('Anda tidak dapat menghapus akun yang sedang digunakan.')
    if (role === 'doctor') {
      const used = state.diagnoses.some((d) => same(d.doctorId, id)) || ['medicalCertificates', 'healthCertificates', 'referenceCertificates', 'deathCertificates'].some((c) => state[c].some((x) => same(x.doctorId, id)))
      if (used) return fail('Dokter tidak dapat dihapus karena sudah memiliki diagnosa atau surat.')
    }
    setState((st) => ({ ...st, [col]: st[col].filter((u) => !same(u.id, id)) }))
    return ok()
  },

  // ---------- certificates (staff) ----------
  /** Create a clinic letter of type dokter|kesehatan|rujukan|kematian (fields per type, see ARCHITECTURE.md). */
  createCertificate(type, form) {
    const def = CERTIFICATE_TYPES[type]
    if (!def) return fail('Jenis surat tidak dikenal.')
    const errors = required(form, certFields[type])
    if (Object.keys(errors).length) return fail('Surat gagal ditambahkan, periksa kembali isian.', errors)
    const row = { ...form, id: nextId(state[def.collection]), patientId: Number(form.patientId), doctorId: Number(form.doctorId), createdAt: nowISO() }
    setState((st) => ({ ...st, [def.collection]: [...st[def.collection], row] }))
    return ok(row)
  },
  /** Update a clinic letter. */
  updateCertificate(type, id, form) {
    const def = CERTIFICATE_TYPES[type]
    const cur = def && byId(state[def.collection], id)
    if (!cur) return fail('Surat tidak ditemukan.')
    const errors = required({ ...cur, ...form }, certFields[type])
    if (Object.keys(errors).length) return fail('Surat gagal diperbarui, periksa kembali isian.', errors)
    const row = { ...cur, ...form, id: cur.id, patientId: Number(form.patientId ?? cur.patientId), doctorId: Number(form.doctorId ?? cur.doctorId) }
    setState((st) => ({ ...st, [def.collection]: st[def.collection].map((x) => (same(x.id, id) ? row : x)) }))
    return ok(row)
  },
  /** Delete a clinic letter. */
  deleteCertificate(type, id) {
    const def = CERTIFICATE_TYPES[type]
    if (!def || !byId(state[def.collection], id)) return fail('Surat tidak ditemukan.')
    setState((st) => ({ ...st, [def.collection]: st[def.collection].filter((x) => !same(x.id, id)) }))
    return ok()
  },
}
