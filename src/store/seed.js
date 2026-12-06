// Demo data. Everything here is fictional (names, NIK, BPJS, phones, addresses, e-mails @example.com).
// The generator is deterministic (seeded PRNG) and dates are relative to "now", so the demo always
// shows visits spread over the last 90 days with a few still in progress today.
import { ageFromBirth, daysAgoISO, daysFromNowKey, dateKey } from './dates.js'
import { CHECK_STEP, DEMO_PASSWORD } from './constants.js'

export { DEMO_PASSWORD }

// ---------- tiny deterministic PRNG ----------
const makeRng = (seed) => {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const pad = (n, l = 4) => String(n).padStart(l, '0')

// ---------- master data ----------
const RELIGIONS = ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu']

const JOBS = [
  'Staf Administrasi', 'Teknisi', 'Operator Produksi', 'Supervisor', 'Manajer', 'Petugas Keamanan',
  'Pengemudi', 'Wiraswasta', 'Ibu Rumah Tangga', 'Pelajar / Mahasiswa', 'Pensiunan', 'Pegawai Swasta',
]

const DRUG_UNITS = ['Tablet', 'Kapsul', 'Botol', 'Strip', 'Tube', 'Ampul', 'Sachet', 'Box']

// [name, code, unit, class, category, price, batches: [[qty, entryDaysAgo, expiryDaysFromNow]]]
const DRUG_DEFS = [
  ['Paracetamol 500 mg', 'OBT-001', 'Tablet', 'Obat Bebas', 'Obat Untuk Resep', 1500, [[400, 120, 500], [300, 40, 640]]],
  ['Amoxicillin 500 mg', 'OBT-002', 'Kapsul', 'Obat Keras', 'Obat Untuk Resep', 3500, [[250, 100, 420], [150, 30, 700]]],
  ['Ibuprofen 400 mg', 'OBT-003', 'Tablet', 'Obat Bebas Terbatas', 'Obat Untuk Resep', 2500, [[200, 90, 380]]],
  ['Cetirizine 10 mg', 'OBT-004', 'Tablet', 'Obat Bebas Terbatas', 'Obat Untuk Resep', 2000, [[180, 85, 450]]],
  ['Loratadine 10 mg', 'OBT-005', 'Tablet', 'Obat Bebas Terbatas', 'Obat Untuk Resep', 2200, [[120, 60, 520]]],
  ['Omeprazole 20 mg', 'OBT-006', 'Kapsul', 'Obat Keras', 'Obat Untuk Resep', 4000, [[150, 70, 150], [100, 20, 600]]],
  ['Antasida DOEN', 'OBT-007', 'Tablet', 'Obat Bebas', 'Obat Untuk Resep', 1000, [[500, 110, 300]]],
  ['Metformin 500 mg', 'OBT-008', 'Tablet', 'Obat Keras', 'Obat Untuk Resep', 1800, [[300, 95, 480]]],
  ['Amlodipine 5 mg', 'OBT-009', 'Tablet', 'Obat Keras', 'Obat Untuk Resep', 2200, [[260, 80, 560]]],
  ['Captopril 25 mg', 'OBT-010', 'Tablet', 'Obat Keras', 'Obat Untuk Resep', 1200, [[8, 100, 330]]],
  ['Simvastatin 20 mg', 'OBT-011', 'Tablet', 'Obat Keras', 'Obat Untuk Resep', 3000, [[140, 75, 500]]],
  ['Ambroxol 30 mg', 'OBT-012', 'Tablet', 'Obat Bebas Terbatas', 'Obat Untuk Resep', 1500, [[220, 88, 400]]],
  ['Salbutamol 2 mg', 'OBT-013', 'Tablet', 'Obat Keras', 'Obat Untuk Resep', 1300, [[5, 100, 90]]],
  ['Dexamethasone 0,5 mg', 'OBT-014', 'Tablet', 'Obat Keras', 'Obat Untuk Resep', 800, [[300, 70, 600]]],
  ['Vitamin C 500 mg', 'OBT-015', 'Tablet', 'Obat Bebas', 'Obat Untuk Resep', 1000, [[600, 60, 700]]],
  ['Vitamin B Kompleks', 'OBT-016', 'Tablet', 'Obat Bebas', 'Obat Untuk Resep', 900, [[450, 55, 650]]],
  ['Asam Mefenamat 500 mg', 'OBT-017', 'Tablet', 'Obat Keras', 'Obat Untuk Resep', 1700, [[260, 90, 410]]],
  ['Natrium Diklofenak 50 mg', 'OBT-018', 'Tablet', 'Obat Keras', 'Obat Untuk Resep', 2100, [[180, 65, 470]]],
  ['Ciprofloxacin 500 mg', 'OBT-019', 'Tablet', 'Obat Keras', 'Obat Untuk Resep', 4500, [[3, 100, -20], [60, 25, 380]]],
  ['Cefadroxil 500 mg', 'OBT-020', 'Kapsul', 'Obat Keras', 'Obat Untuk Resep', 5200, [[110, 50, 460]]],
  ['Azithromycin 500 mg', 'OBT-021', 'Tablet', 'Obat Keras', 'Obat Untuk Resep', 12000, [[40, 45, 120]]],
  ['Domperidone 10 mg', 'OBT-022', 'Tablet', 'Obat Keras', 'Obat Untuk Resep', 1700, [[200, 78, 440]]],
  ['Loperamide 2 mg', 'OBT-023', 'Tablet', 'Obat Bebas Terbatas', 'Obat Untuk Resep', 1400, [[90, 62, 390]]],
  ['Oralit', 'OBT-024', 'Sachet', 'Obat Bebas', 'Obat Untuk Resep', 2500, [[160, 58, 600]]],
  ['Zinc 20 mg', 'OBT-025', 'Tablet', 'Obat Bebas Terbatas', 'Obat Untuk Resep', 1600, [[130, 50, 500]]],
  ['Salep Hidrokortison 1%', 'OBT-026', 'Tube', 'Obat Keras', 'Obat Untuk Resep', 9500, [[45, 72, 350]]],
  ['Povidone Iodine 10%', 'OBT-027', 'Botol', 'Obat Bebas Terbatas', 'Obat Untuk Tindakan Lanjut', 11000, [[35, 66, 500]]],
  ['Allopurinol 100 mg', 'OBT-028', 'Tablet', 'Obat Keras', 'Obat Untuk Resep', 1500, [[0, 100, 300]]],
  ['Glimepiride 2 mg', 'OBT-029', 'Tablet', 'Obat Keras', 'Obat Untuk Resep', 3200, [[120, 40, 540]]],
  ['Lidokain Ampul 2%', 'OBT-030', 'Ampul', 'Obat Keras', 'Obat Untuk Tindakan Lanjut', 14000, [[30, 35, 75], [20, 10, 400]]],
  ['Cairan Infus NaCl 0,9%', 'OBT-031', 'Botol', 'Obat Keras', 'Obat Untuk Tindakan Lanjut', 18000, [[24, 30, 480]]],
  ['Plester Luka Steril', 'OBT-032', 'Box', 'Obat Bebas', 'Obat Untuk Tindakan Lanjut', 15000, [[2, 90, 700]]],
]

// [name, code, type, classification, description, icd, complaints[], diagnosis text, drug codes]
const DISEASE_DEFS = [
  ['Infeksi Saluran Pernapasan Akut', 'DS-001', 'Fisik', 'Menular', 'Infeksi pada saluran napas atas atau bawah.', 'J06.9', ['Batuk dan pilek sejak 3 hari', 'Demam, batuk, nyeri tenggorokan'], 'ISPA ringan', ['OBT-001', 'OBT-012', 'OBT-015']],
  ['Hipertensi Esensial', 'DS-002', 'Fisik', 'Tidak Menular', 'Tekanan darah tinggi tanpa penyebab sekunder.', 'I10', ['Pusing dan tengkuk terasa berat', 'Kontrol tekanan darah rutin'], 'Hipertensi derajat 1', ['OBT-009', 'OBT-010']],
  ['Diabetes Melitus Tipe 2', 'DS-003', 'Fisik', 'Tidak Menular', 'Gangguan metabolisme gula darah kronik.', 'E11.9', ['Sering haus dan lemas', 'Kontrol gula darah'], 'DM tipe 2 terkontrol sedang', ['OBT-008', 'OBT-029']],
  ['Gastritis', 'DS-004', 'Fisik', 'Tidak Menular', 'Peradangan lapisan lambung.', 'K29.7', ['Nyeri ulu hati dan mual', 'Perut perih setelah makan'], 'Gastritis akut', ['OBT-006', 'OBT-007', 'OBT-022']],
  ['Dispepsia', 'DS-005', 'Fisik', 'Tidak Menular', 'Gangguan pencernaan bagian atas.', 'K30', ['Perut kembung dan begah', 'Mual tanpa muntah'], 'Dispepsia fungsional', ['OBT-007', 'OBT-022']],
  ['Nasofaringitis Akut (Common Cold)', 'DS-006', 'Fisik', 'Menular', 'Pilek dan radang hidung-tenggorokan ringan.', 'J00', ['Pilek, hidung tersumbat', 'Bersin-bersin dan lemas'], 'Common cold', ['OBT-001', 'OBT-004', 'OBT-015']],
  ['Faringitis Akut', 'DS-007', 'Fisik', 'Menular', 'Radang tenggorokan akut.', 'J02.9', ['Nyeri menelan', 'Tenggorokan gatal dan sakit'], 'Faringitis akut', ['OBT-002', 'OBT-001']],
  ['Diare Akut', 'DS-008', 'Fisik', 'Menular', 'Buang air besar cair lebih dari 3 kali sehari.', 'A09', ['BAB cair 4 kali sejak kemarin', 'Mulas dan lemas'], 'Gastroenteritis akut', ['OBT-024', 'OBT-025', 'OBT-023']],
  ['Demam Tidak Spesifik', 'DS-009', 'Fisik', 'Menular', 'Demam tanpa sumber infeksi yang jelas.', 'R50.9', ['Demam 2 hari', 'Demam naik turun dan menggigil'], 'Observasi febris', ['OBT-001', 'OBT-015']],
  ['Cephalgia (Sakit Kepala)', 'DS-010', 'Fisik', 'Tidak Menular', 'Nyeri kepala berulang.', 'R51', ['Sakit kepala berdenyut', 'Nyeri kepala sejak pagi'], 'Tension headache', ['OBT-001', 'OBT-003']],
  ['Myalgia', 'DS-011', 'Fisik', 'Tidak Menular', 'Nyeri otot.', 'M79.1', ['Pegal-pegal seluruh badan', 'Nyeri otot punggung'], 'Myalgia akibat aktivitas fisik', ['OBT-018', 'OBT-016']],
  ['Dermatitis', 'DS-012', 'Fisik', 'Tidak Menular', 'Peradangan kulit.', 'L30.9', ['Gatal dan kemerahan di kulit', 'Ruam di lengan'], 'Dermatitis kontak', ['OBT-004', 'OBT-026']],
  ['Konjungtivitis', 'DS-013', 'Fisik', 'Menular', 'Radang selaput mata.', 'H10.9', ['Mata merah dan berair', 'Mata gatal dan belekan'], 'Konjungtivitis akut', ['OBT-004']],
  ['Asma Bronkial', 'DS-014', 'Fisik', 'Tidak Menular', 'Penyempitan saluran napas yang berulang.', 'J45.9', ['Sesak napas dan mengi', 'Batuk malam hari'], 'Asma intermiten', ['OBT-013', 'OBT-014']],
  ['Artritis Gout', 'DS-015', 'Fisik', 'Tidak Menular', 'Nyeri sendi akibat asam urat.', 'M10.9', ['Nyeri sendi jempol kaki', 'Sendi bengkak dan panas'], 'Gout akut', ['OBT-018', 'OBT-028']],
  ['Hiperkolesterolemia', 'DS-016', 'Fisik', 'Tidak Menular', 'Kolesterol darah tinggi.', 'E78.0', ['Hasil MCU kolesterol tinggi', 'Kontrol kolesterol'], 'Hiperkolesterolemia murni', ['OBT-011']],
  ['Vertigo', 'DS-017', 'Fisik', 'Tidak Menular', 'Rasa berputar pada kepala.', 'R42', ['Pusing berputar', 'Pusing saat berubah posisi'], 'Vertigo perifer', ['OBT-022', 'OBT-016']],
  ['Luka Robek', 'DS-018', 'Fisik', 'Tidak Menular', 'Luka terbuka pada kulit.', 'T14.1', ['Luka di tangan akibat pekerjaan', 'Tergores benda tajam'], 'Vulnus laceratum', ['OBT-027', 'OBT-002', 'OBT-017']],
  ['Infeksi Saluran Kemih', 'DS-019', 'Fisik', 'Menular', 'Infeksi pada saluran kemih.', 'N39.0', ['Nyeri saat buang air kecil', 'Sering berkemih'], 'ISK tanpa komplikasi', ['OBT-019', 'OBT-001']],
  ['Rinitis Alergi', 'DS-020', 'Fisik', 'Tidak Menular', 'Peradangan hidung akibat alergi.', 'J30.4', ['Bersin pagi hari dan hidung gatal', 'Pilek berulang'], 'Rinitis alergi', ['OBT-004', 'OBT-005']],
  ['Gangguan Cemas', 'DS-021', 'Mental', 'Tidak Menular', 'Rasa cemas berlebihan.', 'F41.9', ['Sulit tidur dan cemas', 'Jantung berdebar karena stres'], 'Gangguan cemas ringan', ['OBT-016']],
]

const PAIN_LEVELS = [
  ['Tidak Nyeri', 0, '/assets/img/emote/emote-1.png'],
  ['Nyeri Ringan', 2, '/assets/img/emote/emote-2.png'],
  ['Nyeri Sedang', 4, '/assets/img/emote/emote-3.png'],
  ['Nyeri Berat', 6, '/assets/img/emote/emote-4.png'],
  ['Nyeri Sangat Berat', 8, '/assets/img/emote/emote-5.png'],
  ['Nyeri Terburuk', 10, '/assets/img/emote/emote-6.png'],
]

const PAIN_POSITIONS = [
  'Kepala', 'Leher', 'Dada', 'Perut', 'Punggung', 'Pinggang', 'Lengan Kanan', 'Lengan Kiri', 'Tungkai Kanan', 'Tungkai Kiri',
]

const FIRST_M = ['Andi', 'Budi', 'Dedi', 'Eko', 'Fajar', 'Gilang', 'Hadi', 'Indra', 'Joko', 'Kurniawan', 'Lukman', 'Maman', 'Nanda', 'Oki', 'Prasetyo', 'Rizal', 'Surya', 'Taufik', 'Wahyu', 'Yusuf']
const FIRST_F = ['Ani', 'Bunga', 'Citra', 'Dewi', 'Endah', 'Fitri', 'Gita', 'Hesti', 'Intan', 'Juwita', 'Kartika', 'Lestari', 'Mira', 'Novi', 'Putri', 'Rina', 'Sari', 'Tuti', 'Wulan', 'Yuni']
const LAST = ['Pratama', 'Santoso', 'Wijaya', 'Saputra', 'Hartono', 'Nugroho', 'Kusuma', 'Permana', 'Lestari', 'Rahayu', 'Setiawan', 'Maulana', 'Hidayat', 'Firmansyah', 'Anggraini', 'Utami']

const COMPLAINT_IGD = ['Nyeri dada mendadak', 'Sesak napas', 'Kecelakaan kerja, luka di tangan', 'Pingsan di tempat kerja', 'Demam tinggi dan kejang ringan', 'Nyeri perut hebat', 'Muntah berulang dan lemas']

// ---------- seed builder ----------
export const seedState = () => {
  const rnd = makeRng(20260101)
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)]
  const between = (a, b) => a + Math.floor(rnd() * (b - a + 1))
  const chance = (p) => rnd() < p

  const ids = {}
  const next = (k) => (ids[k] = (ids[k] || 0) + 1)

  const religions = RELIGIONS.map((name) => ({ id: next('religion'), name }))
  const jobs = JOBS.map((name) => ({ id: next('job'), name }))
  const drugUnits = DRUG_UNITS.map((name) => ({ id: next('unit'), name }))

  // drugs + stock batches + mutation history ("in")
  const drugs = []
  const drugStocks = []
  const drugMutations = []
  DRUG_DEFS.forEach(([name, code, unit, drugClass, category, price, batches]) => {
    const drug = { id: next('drug'), name, code, unit, drugClass, category, description: `${name} - stok klinik.`, price, stock: 0 }
    batches.forEach(([quantity, entryAgo, expiryIn]) => {
      const date = dateKey(new Date(Date.now() - entryAgo * 86400000))
      const stock = { id: next('stock'), drugId: drug.id, quantity, date, expiredDate: daysFromNowKey(expiryIn) }
      drugStocks.push(stock)
      drug.stock += quantity
      drugMutations.push({
        id: next('mutation'), drugId: drug.id, stockId: stock.id, type: 'in', quantity,
        date: daysAgoISO(entryAgo, 8, 30), note: 'Stok masuk', medicalRecordId: null, transactionId: null,
      })
    })
    drugs.push(drug)
  })
  const drugByCode = Object.fromEntries(drugs.map((d) => [d.code, d]))

  const diseases = DISEASE_DEFS.map(([name, code, type, classification, description]) => ({
    id: next('disease'), name, code, type, classification, description,
  }))
  const icdCodes = DISEASE_DEFS.map(([name, , , , , icd]) => ({ id: next('icd'), code: icd, description: name }))
  const painLevels = PAIN_LEVELS.map(([title, level, icon]) => ({ id: next('painLevel'), title, level, icon }))
  const painPositions = PAIN_POSITIONS.map((position, i) => ({ id: next('painPos'), sequence: i + 1, position }))

  // users
  const mkUser = (name, email, n, extra = {}) => ({
    id: next('user'), name, email, password: DEMO_PASSWORD, nip: `NIP-${pad(n)}`, photo: null, ...extra,
  })
  const admins = [mkUser('Admin Klinik', 'admin@example.com', 1)]
  const staff = [
    mkUser('Sari Wulandari', 'administrasi@example.com', 101),
    mkUser('Rudi Hermawan', 'administrasi2@example.com', 102),
  ]
  const nurses = [
    mkUser('Ns. Lilis Handayani', 'perawat@example.com', 201),
    mkUser('Ns. Agus Setyawan', 'perawat2@example.com', 202),
    mkUser('Ns. Dian Puspita', 'perawat3@example.com', 203),
  ]
  const doctors = [
    mkUser('dr. Raka Aditya', 'dokter@example.com', 301, { signature: null }),
    mkUser('dr. Maya Kusumawati', 'dokter2@example.com', 302, { signature: null }),
    mkUser('dr. Bagas Prakoso', 'dokter3@example.com', 303, { signature: null }),
  ]
  const pharmacies = [
    mkUser('Apt. Nadia Rahmawati', 'apoteker@example.com', 401),
    mkUser('Apt. Hendra Gunawan', 'apoteker2@example.com', 402),
  ]

  // ---------- patients ----------
  const patients = []
  let nikCounter = 1000
  let phoneCounter = 1
  const mkNik = () => `9999${pad(++nikCounter, 4)}${pad(between(0, 99999999), 8)}`
  const mkPhone = () => `0812-0000-${pad(phoneCounter++, 4)}`
  const used = new Set()
  const mkName = (gender) => {
    for (let i = 0; i < 50; i++) {
      const n = `${pick(gender === 'male' ? FIRST_M : FIRST_F)} ${pick(LAST)}`.toUpperCase()
      if (!used.has(n)) {
        used.add(n)
        return n
      }
    }
    return `PASIEN ${used.size}`
  }
  const mkBirth = (age) => {
    const d = new Date()
    d.setFullYear(d.getFullYear() - age, between(0, 11), between(1, 28))
    return dateKey(d)
  }
  const addPatient = (type, age, gender, parent = null, jobName = null) => {
    const id = next('patient')
    const name = mkName(gender)
    const birthDate = mkBirth(age)
    const nik = parent ? `${parent.nik}-${patients.filter((p) => p.parentNik === parent.nik).length + 1}` : mkNik()
    const job = jobs.find((j) => j.name === jobName) || pick(jobs)
    const respJob = pick(jobs)
    const p = {
      id,
      jobId: job.id,
      religionId: pick(religions).id,
      medicalNumber: `RM${nik.slice(4, 7)}${pad(1000 + id * 37 + between(0, 30), 4)}`,
      type,
      name,
      aliasName: name.split(' ')[0],
      gender,
      phoneNumber: mkPhone(),
      address: `Jl. Contoh No. ${between(1, 99)}, RT 0${between(1, 9)}/RW 0${between(1, 5)}, Kota Contoh`,
      birthPlace: pick(['Kota Contoh', 'Kota Sampel', 'Kabupaten Uji', 'Kota Demo']),
      birthDate,
      age: ageFromBirth(birthDate),
      nik,
      parentNik: parent ? parent.nik : null,
      bpjsNumber: chance(0.8) ? `0009${pad(between(0, 999999999), 9)}` : null,
      bpjsImage: null,
      jobStatus: type === 'Pensiunan' || age < 17 || jobName === 'Ibu Rumah Tangga' ? 'Tidak Bekerja' : 'Bekerja',
      companyPhoneNumber: type === 'Karyawan' ? `(021) 5550-${pad(between(1, 9999), 4)}` : null,
      responsible: {
        jobId: respJob.id,
        jobStatus: 'Bekerja',
        name: mkName(chance(0.5) ? 'male' : 'female'),
        phoneNumber: mkPhone(),
        address: `Jl. Contoh No. ${between(1, 99)}, Kota Contoh`,
        relationshipType: pick(['Keluarga', 'Saudara', 'Teman']),
      },
      emergencyResponsible: { relationshipType: pick(['Keluarga', 'Saudara', 'Teman']), phoneNumber: mkPhone() },
      createdAt: daysAgoISO(between(0, 100), 8, 0),
    }
    patients.push(p)
    return p
  }

  const employees = []
  const employeeJobs = ['Staf Administrasi', 'Teknisi', 'Operator Produksi', 'Supervisor', 'Manajer', 'Petugas Keamanan', 'Pengemudi', 'Pegawai Swasta']
  for (let i = 0; i < 12; i++) {
    employees.push(addPatient('Karyawan', between(24, 55), i % 3 === 0 ? 'female' : chance(0.5) ? 'male' : 'female', null, employeeJobs[i % employeeJobs.length]))
  }
  // family members (linked through parentNik like the original)
  ;[
    [0, 'female', 38], [0, 'male', 9], [1, 'female', 33], [1, 'female', 6], [2, 'male', 14], [3, 'female', 41],
    [4, 'male', 4], [5, 'female', 27], [6, 'male', 66],
  ].forEach(([ei, g, age]) => addPatient('Keluarga', age, g, employees[ei], age < 17 ? 'Pelajar / Mahasiswa' : 'Ibu Rumah Tangga'))
  addPatient('Pensiunan', 63, 'male', null, 'Pensiunan')
  addPatient('Pensiunan', 68, 'female', null, 'Pensiunan')
  addPatient('Direksi', 52, 'male', null, 'Manajer')
  addPatient('Umum', 29, 'female', null, 'Wiraswasta')
  addPatient('Dewas', 58, 'male', null, 'Manajer')

  // ---------- medical records ----------
  const exams = {
    medicalRecords: [], examinationGenerals: [], examinationAirways: [], examinationBreathings: [], examinationCirculations: [],
    vitalSigns: [], awarenessLevels: [], medicalPainLevels: [], bloodSugars: [], ecgs: [],
    diagnoses: [], diagnosisDrugs: [], diagnosisDrugOptionals: [], transactions: [], transactionItems: [],
  }

  // [daysAgo, hour, step, careType]. Finished visits are spread (denser in recent months), open ones are fresh.
  const plan = []
  const finishedDays = [88, 84, 80, 77, 73, 70, 66, 62, 59, 55, 52, 48, 45, 41, 38, 34, 30, 27, 23, 19, 15, 11, 8, 5, 3, 2]
  finishedDays.forEach((d, i) => plan.push([d, 8 + (i % 8), CHECK_STEP.DONE, i % 4 === 1 ? 'IGD' : 'Rawat Jalan']))
  plan.push([2, 10, 6, 'Rawat Jalan'], [1, 9, 6, 'IGD'], [1, 11, 6, 'Rawat Jalan'], [0, 8, 6, 'Rawat Jalan'])
  plan.push([1, 13, 5, 'Rawat Jalan'], [0, 9, 5, 'IGD'])
  plan.push([1, 14, 4, 'Rawat Jalan'], [0, 10, 4, 'Rawat Jalan'], [0, 11, 4, 'Rawat Jalan'])
  plan.push([0, 10, 3, 'Rawat Jalan'], [0, 11, 3, 'Rawat Jalan'], [0, 12, 3, 'Rawat Jalan'])
  plan.push([0, 9, 2, 'IGD'], [0, 12, 2, 'IGD'])
  plan.push([0, 13, 1, 'Rawat Jalan'], [0, 13, 1, 'IGD'], [0, 14, 1, 'Rawat Jalan'], [0, 14, 1, 'Rawat Jalan'])

  const diseaseWeights = [9, 8, 5, 6, 4, 8, 5, 4, 5, 4, 3, 3, 2, 3, 3, 2, 2, 2, 2, 3, 1]
  const weightedDisease = () => {
    const total = diseaseWeights.reduce((a, b) => a + b, 0)
    let r = rnd() * total
    for (let i = 0; i < diseaseWeights.length; i++) {
      r -= diseaseWeights[i]
      if (r <= 0) return i
    }
    return 0
  }
  const patientWeights = patients.map((p, i) => (i < 6 ? 3 : 2))
  const weightedPatient = () => {
    const total = patientWeights.reduce((a, b) => a + b, 0)
    let r = rnd() * total
    for (let i = 0; i < patients.length; i++) {
      r -= patientWeights[i]
      if (r <= 0) return patients[i]
    }
    return patients[0]
  }

  const todayBusy = new Set()
  plan.forEach(([daysAgo, hour, step, careType]) => {
    // an open (not finished) visit uses a patient who has no other open visit
    let patient = weightedPatient()
    if (step < 7) {
      let guard = 0
      while (todayBusy.has(patient.id) && guard++ < 50) patient = pick(patients)
      todayBusy.add(patient.id)
    }
    const visitDate = daysAgoISO(daysAgo, hour, between(0, 55))
    const rec = {
      id: next('record'), patientId: patient.id, doctorId: null, diseaseId: null, careType,
      visitDate, checkStep: step, createdAt: visitDate, updatedAt: visitDate,
    }
    const rid = rec.id
    exams.medicalRecords.push(rec)

    const vital = () => ({
      id: next('vital'), medicalRecordId: rid,
      bloodPressure: `${between(100, 150)}/${between(60, 95)}`, pulse: between(62, 105),
      temperature: between(36, 39), bodyWeight: between(45, 95), bodyHeight: between(148, 182), oxygenSaturation: between(94, 100),
    })

    if (step >= 2 && careType === 'IGD') {
      exams.examinationGenerals.push({
        id: next('gen'), medicalRecordId: rid, mainComplaint: pick(COMPLAINT_IGD), orientation: chance(0.85) ? 'Ya' : 'Tidak',
        additionalDescription: chance(0.5) ? 'Pasien datang diantar rekan kerja.' : '',
      })
      exams.examinationAirways.push({
        id: next('air'), medicalRecordId: rid, airway: 'Paten', obstruction: pick(['Lidah', 'Cairan', 'Benda Asing']), breathSound: 'Paten',
        anotherComplaint: '', resultCriteria: 'Jalan napas bebas',
      })
      exams.examinationBreathings.push({
        id: next('breath'), medicalRecordId: rid, chestMovement: 'Simetris', breathingRhythm: pick(['Cepat', 'Dangkal', 'Normal']),
        breathingPattern: 'Teratur', chestMuscle: 'N/A', shortnessBreath: chance(0.3) ? 'Ada' : 'N/A', respiratoryRate: between(16, 28),
        anotherComplaint: '', resultCriteria: 'Pernapasan adekuat',
      })
      exams.examinationCirculations.push({
        id: next('circ'), medicalRecordId: rid, pulse: 'Teraba', cyanosis: 'Tidak', crt: '< 2', bleeding: chance(0.2) ? 'Ya' : 'Tidak Ada',
        anotherComplaint: '', resultCriteria: 'Sirkulasi stabil',
      })
      exams.vitalSigns.push(vital())
      exams.awarenessLevels.push({
        id: next('aware'), medicalRecordId: rid, eyeOpening: 4, verbalResponse: 5, motorResponse: 6, conclusion: 'Compos mentis (GCS 15)',
      })
      const pl = pick(painLevels)
      exams.medicalPainLevels.push({
        id: next('pain'), medicalRecordId: rid, painLevelId: pl.id, therapy: pl.level >= 6 ? 'Kompres dan analgetik' : 'Istirahat dan observasi',
        positionIds: [pick(painPositions).id, pick(painPositions).id].filter((v, i, a) => a.indexOf(v) === i),
      })
    } else if (step >= 3 && careType !== 'IGD') {
      exams.vitalSigns.push(vital())
    }

    // follow-up (nurse blood sugar + ECG) when the visit went through step 4/5 (or randomly for some finished ones)
    const hadFollowUp = step === 5 || (step >= 6 && chance(0.2))
    if (hadFollowUp) {
      exams.bloodSugars.push({
        id: next('bs'), medicalRecordId: rid, gds: between(90, 220), gdp: between(80, 140), gd2jpp: between(110, 200),
        gout: Number((between(30, 90) / 10).toFixed(1)), cholesterol: between(150, 260),
      })
      exams.ecgs.push({
        id: next('ecg'), medicalRecordId: rid, heartRhythm: 'Sinus', heartRate: `${between(60, 100)} x/menit`,
        description: 'Gelombang P-QRS-T normal.', conclusion: 'EKG dalam batas normal',
      })
    }

    // doctor diagnosis + prescription
    if (step >= 4) {
      const di = weightedDisease()
      const [, , , , , , complaints, diagnosisText, drugCodes] = DISEASE_DEFS[di]
      const doctor = pick(doctors)
      rec.doctorId = doctor.id
      rec.diseaseId = diseases[di].id
      exams.diagnoses.push({
        id: next('diag'), medicalRecordId: rid, doctorId: doctor.id, icdCodeId: icdCodes[di].id,
        complaint: careType === 'IGD' && chance(0.4) ? pick(COMPLAINT_IGD) : pick(complaints), diagnosis: diagnosisText,
      })
      const items = []
      drugCodes.slice(0, between(1, drugCodes.length)).forEach((code) => {
        const drug = drugByCode[code]
        const outOfStock = drug.stock <= 0
        const quantity = pick([6, 10, 10, 14, 15, 20, 30])
        const dosis = pick([1, 2, 3])
        const row = {
          id: next('dd'), medicalRecordId: rid, drugId: drug.id, quantity, dosis, isNotExistStock: outOfStock,
          note: pick(['Sesudah makan', 'Sebelum makan', '3 x sehari', 'Jika perlu', '']),
        }
        exams.diagnosisDrugs.push(row)
        items.push([row, drug])
      })
      if (chance(0.15)) {
        exams.diagnosisDrugOptionals.push({
          id: next('ddo'), medicalRecordId: rid, name: pick(['Madu Herbal', 'Masker Medis', 'Minyak Kayu Putih']), unit: pick(['Botol', 'Box']),
          quantity: 1, dosis: 1, note: 'Obat di luar stok klinik, beli di apotek lain',
        })
      }

      // pharmacy done: transaction + stock mutation
      if (step === 7) {
        const date = new Date(new Date(visitDate).getTime() + between(30, 120) * 60000).toISOString()
        const tx = { id: next('tx'), medicalRecordId: rid, totalPrice: 0, date }
        items.filter(([row]) => !row.isNotExistStock).forEach(([row, drug]) => {
          tx.totalPrice += drug.price * row.quantity
          exams.transactionItems.push({
            id: next('txi'), transactionId: tx.id, name: drug.name, price: drug.price, quantity: row.quantity,
          })
          drugMutations.push({
            id: next('mutation'), drugId: drug.id, stockId: null, type: 'out', quantity: row.quantity, date,
            note: 'Resep obat', medicalRecordId: rid, transactionId: tx.id,
          })
        })
        exams.transactions.push(tx)
        rec.updatedAt = date
      }
    }
  })
  drugMutations.sort((a, b) => a.date.localeCompare(b.date))
  drugMutations.forEach((m, i) => { m.id = i + 1 })

  // ---------- certificates ----------
  const certPatient = (i) => patients[i % patients.length]
  const medicalCertificates = [0, 3, 6, 9, 12].map((i) => {
    const from = daysFromNowKey(-(30 - i * 4))
    const duration = between(1, 4)
    return {
      id: next('mc'), patientId: certPatient(i + 2).id, doctorId: doctors[i % 3].id, duration,
      fromDate: from, untilDate: dateKey(new Date(new Date(from).getTime() + (duration - 1) * 86400000)),
    }
  })
  const healthCertificates = [1, 4, 7, 10, 13].map((i) => ({
    id: next('hc'), patientId: certPatient(i).id, doctorId: doctors[i % 3].id, date: daysFromNowKey(-(40 - i * 3)),
    height: between(155, 180), weight: between(50, 90), bloodPressure: between(110, 130), isHealthy: i !== 10, isColorBlind: false,
    description: i !== 10 ? 'Dalam keadaan sehat untuk keperluan administrasi kerja.' : 'Perlu kontrol tekanan darah.',
  }))
  const referenceCertificates = [2, 5, 8].map((i) => ({
    id: next('rc'), patientId: certPatient(i + 5).id, doctorId: doctors[i % 3].id, to: 'Sp. Penyakit Dalam', at: 'RS Contoh Medika',
    anamnesia: 'Keluhan berulang sejak 2 minggu.', checkUpResult: 'TD 150/95, nadi 88 x/menit.',
    provisionalDiagnosis: pick(['Hipertensi', 'Dispepsia kronik', 'Vertigo']), therapy: 'Obat simptomatik', description: 'Mohon pemeriksaan lanjutan.',
  }))
  const deathCertificates = [4, 11].map((i, k) => ({
    id: next('dc'), patientId: certPatient(i + 20).id, doctorId: doctors[k].id, date: daysAgoISO(20 + k * 17, 14, 0),
    diagnosis: k === 0 ? 'Henti jantung' : 'Gagal napas',
  }))

  return {
    version: 1,
    seededAt: new Date().toISOString(),
    session: null,
    religions, jobs, drugUnits, drugs, drugStocks, drugMutations, diseases, icdCodes, painLevels, painPositions,
    admins, staff, nurses, doctors, pharmacies,
    patients,
    ...exams,
    medicalCertificates, healthCertificates, referenceCertificates, deathCertificates,
  }
}
