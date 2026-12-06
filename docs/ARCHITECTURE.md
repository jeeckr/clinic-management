# Arsitektur - Klinik Sehat Bersama (demo manajemen klinik)

Demo **frontend saja** (Vite + React 19 JSX, React Router 7, React Bootstrap). Tidak ada backend: seluruh data ada di satu
store `localStorage` (`clinic-management-demo-v1`) yang disinkronkan antar tab. Semua data fiktif (klinik "Klinik Sehat Bersama",
perusahaan "PT Nusa Contoh", NIK `9999...`, telepon `0812-0000-xxxx`, email `@example.com`). UI berbahasa Indonesia.

```
src/
  App.jsx                 routes: public + 5 grup role (RequireRole -> AppLayout -> Outlet) + NotFound
  main.jsx                BrowserRouter, remixicon, styles/app.css
  config/clinic.js        CLINIC (nama, alamat, logo), ROLE_LABEL
  config/menus.js         menu sidebar per role + isActive()
  store/                  seed.js, clinicStore.js, constants.js, dates.js, format.js
  hooks/                  useAuth, useForm
  components/             AppLayout, Sidebar, Navbar, Footer, Preloader, RequireRole, + primitif (lihat bawah)
  routes/                 public, admin, staff, nurse, doctor, pharmacy (React.lazy per halaman)
  pages/<role>/*.jsx      satu file per halaman (path file = KONTRAK, jangan diganti nama)
  styles/app.css          override tema (sidebar off-canvas, preloader, DataTable, print)
public/assets/css         theme.min.css + custom.min.css + core/libs.min.css (tema admin, sudah mengandung Bootstrap 5; JANGAN import bootstrap.css)
public/assets/img         ilustrasi (doctor.png, nurse.png, patient.png, pharmacist.png, pills.png, receptionist.png, recipient.png, virus.png, icon-body.png, delete.png, emote/*)
```

CSS tema di-link dari `index.html` (bukan di-import dari JS). Ikon: **remixicon** (`<i className="ri-eye-line" />`). Ikon `uil-*` milik aplikasi asli
tidak tersedia, pakai padanan `ri-*`.

## Role, rute, dan halaman

Login satu pintu `/login` (role dideteksi dari akun). `/` -> `/login` atau home role. Role yang salah diarahkan ke home miliknya sendiri.

| Role (`user.role`) | Prefix | Home | Halaman (file di `src/pages/<folder>/`) |
|---|---|---|---|
| `admin` | `/admin` | `/admin/dashboard` | `admin/`: Dashboard, `agama` Religion, `pekerjaan` Job, `obat` Drug, `obat/:drugId/stok` DrugStock, `penyakit` Disease, `tingkat-nyeri` PainLevel, `posisi-nyeri` PainPosition, `kode-icd` IcdCode, `user/administrasi` StaffUser, `user/perawat` NurseUser, `user/dokter` DoctorUser, `user/apoteker` PharmacyUser |
| `staff` | `/staff` | `/staff/dashboard` | `staff/`: Dashboard, `pasien` PatientList, `pasien/:id` PatientDetail, `pasien/:id/ubah` PatientEdit, `pendaftaran-pasien` PatientRegistration, `surat-klinik` ClinicLetter (4 tab surat), `surat/:type/:id/preview` CertificatePreview (type = `dokter`/`kesehatan`/`rujukan`/`kematian`) |
| `nurse` | `/perawat` | `/perawat/dashboard` | `nurse/`: Dashboard, `pasien` PatientList, `pasien/igd/:recordId/create` IgdForm, `pasien/igd/:recordId` IgdDetail, `pasien/rawat-jalan/:recordId/create` OutpatientForm, `pasien/rawat-jalan/:recordId` OutpatientDetail, `pasien/tindakan-lanjutan/:recordId/create` FollowUpForm, `pasien/tindakan-lanjutan/:recordId` FollowUpDetail |
| `doctor` | `/dokter` | `/dokter/dashboard` | `doctor/`: Dashboard, `pasien` PatientList, `pasien/:id` PatientDetail, `pasien/:patientId/rekam-medik/:recordId` MedicalRecordDetail, `igd/:recordId/create` IgdForm, `igd/:recordId` IgdDetail, `rawat-jalan/:recordId/create` OutpatientForm, `rawat-jalan/:recordId` OutpatientDetail, `igd/ubah-resep/:recordId` ChangeRecipeIgd, `rawat-jalan/ubah-resep/:recordId` ChangeRecipeOutpatient, `obat` DrugList |
| `pharmacy` | `/apoteker` | `/apoteker/dashboard` | `pharmacy/`: Dashboard, `resep-obat` RecipeList, `resep-obat/:recordId` RecipeDetail, `histori-mutasi-obat` DrugMutationHistory |

Catatan: role "Gudang" sengaja tidak dibuat. Menu "Daftar Obat" dokter ditambahkan di sidebar (di aplikasi asli halamannya ada tapi tidak ada link menu).
`useParams()` selalu string; semua selector/aksi menerima id string atau angka.
Ekspor 7 laporan admin (CSV/cetak) dikerjakan dari dashboard admin; helper: `downloadCsv()` di `store/format.js`, data: `reportRecords`, `drugsWithStock`, dst.

## Alur `check_step` (kunjungan = `medicalRecords[]`)

Konstanta: `CHECK_STEP` di `src/store/constants.js`. Label per role: `STEP_LABEL` (dipakai `<StatusBadge>`).

| step | Konstanta | Arti | Aksi yang memindahkan | Siapa |
|---|---|---|---|---|
| 1 | `REGISTERED` | Terdaftar, menunggu perawat | `registerPatient` / `registerVisit` | Administrasi |
| 2 | `NURSE_DONE_IGD` | IGD sudah dikaji perawat, menunggu dokter | `saveIgdAssessment` (1 -> 2) | Perawat |
| 3 | `NURSE_DONE_OUTPATIENT` | Tanda vital rawat jalan selesai, menunggu dokter | `saveOutpatientAssessment` (1 -> 3) | Perawat |
| 4 | `FOLLOW_UP` | Tindakan lanjutan (gula darah + EKG) | `saveDiagnosis` dengan `checkStep: 4` (2/3 -> 4) | Dokter |
| 5 | `CHANGE_RECIPE` | Dokter harus ubah diagnosa/resep | `saveFollowUpAssessment` dengan `checkStep: 5` (4 -> 5) | Perawat |
| 6 | `WAITING_PHARMACY` | Resep siap, menunggu apoteker | `saveDiagnosis` `checkStep: 6` (2/3 -> 6), `saveFollowUpAssessment` `checkStep: 6` (4 -> 6), `changeRecipe` (5 -> 6) | Dokter / Perawat |
| 7 | `DONE` | Selesai (transaksi + mutasi stok dibuat) | `processRecipe` (6 -> 7) | Apoteker |

```
registrasi(1) -> perawat: IGD(2) | rawat jalan(3) -> dokter: selesai(6) | tindakan lanjut(4) -> perawat: selesai(6) | ubah resep(5) -> dokter: ubah resep(6) -> apoteker(7)
```

Tombol/aksi per step di tabel pasien (mengikuti aplikasi asli):
- Perawat: step 1 -> form periksa (IGD/rawat jalan sesuai `careType`); step 2/3/6/7 -> lihat detail; step 4 -> form tindakan lanjutan; step 5 -> tidak ada aksi.
- Dokter: step 2 -> form diagnosa IGD; step 3 -> form diagnosa rawat jalan; step 5 -> ubah resep (IGD/rawat jalan); step 6/7 -> detail. Dokter hanya melihat step 2-7.
- Apoteker: step 6 -> proses resep; step 7 -> detail. Apoteker hanya melihat step 6-7.
- Resep (`diagnosisDrugs`, `diagnosisDrugOptionals`) boleh diubah saat step 2-5 saja.
- Pasien hanya boleh dihapus bila punya 1 kunjungan dan belum selesai (aturan asli).

## Model data (state store)

Semua id numerik (auto increment per koleksi). `s` = state dari `useClinicState()`.

| Koleksi | Field penting |
|---|---|
| `religions`, `jobs`, `drugUnits` | `id, name` |
| `drugs` | `id, name, code, unit, drugClass, category, description, price, stock` (stock = jumlah seluruh batch, otomatis) |
| `drugStocks` (batch) | `id, drugId, quantity (sisa), date (masuk), expiredDate` |
| `drugMutations` | `id, drugId, stockId, type 'in'/'out'/'adjust', quantity, date, note, medicalRecordId, transactionId` |
| `diseases` | `id, name, code, type, classification, description` |
| `icdCodes` | `id, code, description` |
| `painLevels` / `painPositions` | `id, title, level, icon` / `id, sequence, position` |
| `admins, staff, nurses, doctors, pharmacies` | `id, name, nip, email, password ('demo1234'), photo` (+ `signature` untuk dokter) |
| `patients` | `id, jobId, religionId, medicalNumber, type (Karyawan/Keluarga/Pensiunan/Direksi/Dewas/Umum), name, aliasName, gender ('male'/'female'), phoneNumber, address, birthPlace, birthDate, age, nik, parentNik, bpjsNumber, jobStatus, companyPhoneNumber, responsible {jobId, jobStatus, name, phoneNumber, address, relationshipType}, emergencyResponsible {relationshipType, phoneNumber}, createdAt` |
| `medicalRecords` | `id, patientId, doctorId, diseaseId, careType ('IGD'/'Rawat Jalan'), visitDate (ISO), checkStep, createdAt, updatedAt` |
| `examinationGenerals/Airways/Breathings/Circulations` | `medicalRecordId` + field IGD (lihat JSDoc `saveIgdAssessment`) |
| `vitalSigns` | `medicalRecordId, bloodPressure, pulse, temperature, bodyWeight, bodyHeight, oxygenSaturation` |
| `awarenessLevels` | `medicalRecordId, eyeOpening, verbalResponse, motorResponse, conclusion` |
| `medicalPainLevels` | `medicalRecordId, painLevelId, therapy, positionIds[]` |
| `bloodSugars` | `medicalRecordId, gds, gdp, gd2jpp, gout, cholesterol` |
| `ecgs` | `medicalRecordId, heartRhythm, heartRate, description, conclusion` |
| `diagnoses` | `medicalRecordId, doctorId, icdCodeId, complaint, diagnosis` |
| `diagnosisDrugs` | `medicalRecordId, drugId, quantity, dosis, isNotExistStock, note` |
| `diagnosisDrugOptionals` | `medicalRecordId, name, unit, quantity, dosis, note` (obat di luar stok) |
| `transactions` / `transactionItems` | `medicalRecordId, totalPrice, date` / `transactionId, name, price, quantity` |
| `medicalCertificates` (dokter) | `patientId, doctorId, duration, fromDate, untilDate` |
| `healthCertificates` (kesehatan) | `patientId, doctorId, date, height, weight, bloodPressure, isHealthy, isColorBlind, description` |
| `referenceCertificates` (rujukan) | `patientId, doctorId, to, at, anamnesia, checkUpResult, provisionalDiagnosis, therapy, description` |
| `deathCertificates` (kematian) | `patientId, doctorId, date, diagnosis` |
| `session` | `{ role, userId }` atau `null` |

Seed (`seed.js`, deterministik, tanggal relatif ke hari ini): 26 pasien (karyawan, keluarga terhubung via `parentNik`, pensiunan, dll), 44 kunjungan
(26 selesai tersebar 90 hari terakhir, sisanya di setiap step 1-6 dan sebagian besar hari ini), 32 obat dengan batch (beberapa stok rendah/0, satu batch kedaluwarsa,
beberapa mendekati kedaluwarsa), 21 penyakit + kode ICD, 6 tingkat nyeri, 10 posisi nyeri, transaksi + mutasi, 15 surat. Reset: `actions.resetDemo()`
(atau hapus key `clinic-management-demo-v1` di localStorage).

Akun demo (password `demo1234`): `admin@example.com`, `administrasi@example.com`, `perawat@example.com`, `dokter@example.com`, `apoteker@example.com`
(plus `administrasi2`, `perawat2/3`, `dokter2/3`, `apoteker2`).

## Store API (`@/store/clinicStore.js`)

Hook: `useClinicState()` -> seluruh state (re-render saat berubah). Selector = fungsi murni `(s, ...)`; panggil di dalam `useMemo(() => selector(s, ...), [s])`.
Aksi (`actions.*`) mengembalikan `{ ok: true, data }` atau `{ ok: false, message, errors }` (`errors` = `{ namaField: 'pesan' }` untuk ditampilkan di bawah field).
Aksi menulis state sinkron dan langsung memicu render.

### Selector
- Umum: `byId(list, id)`, `currentUser(s)`, `allAccounts(s)`, `usersByRole(s, role)`, `CERTIFICATE_TYPES`
- Master: `drugUnitNames`, `painLevelsSorted`, `painPositionsSorted`, `icdCodesSorted`, `drugsWithStock` (batch, expiredStock, nearestExpiry), `drugStockBatches(s, drugId)`, `lowStockDrugs(s, threshold)`, `expiringDrugs(s, months)`
- Pasien: `patientById`, `patientView`, `patientsList(s, search)` (visitCount, lastVisit, openRecord), `patientWithRelations(s, id)` ({ patient, openRecord, medicalRecords }), `employeesForSelect(s, keyword)`, `employeeOfPatient`, `patientToForm(patient)`
- Kunjungan: `recordView`, `recordsWithPatient(s, { steps, careType, patientId, search, startDate, endDate })`, `getMedicalRecordRelation(s, id)` (seluruh hasil pemeriksaan), `patientHistory(s, patientId, excludeRecordId)`, `recipeItems(s, recordId)`
- Apoteker: `pharmacyRecords`, `recipeDetail(s, recordId)`, `drugMutationHistory(s, { type, drugId })`, `transactionsWithItems(s, filters)`
- Surat: `certificatesByType(s, type)`, `certificateById(s, type, id)`
- Statistik (filters = `{ startDate, endDate }` opsional): `visitTotals`, `visitsPerMonth(s, months)`, `ageGroupStats`, `patientTypeStats`, `topPatients`, `topDiseases`, `topDrugs`, `topPatientCosts`, `recentRecords`, `stepCounts`, `reportRecords`

### Aksi
- Auth: `login(email, password)`, `logout()`, `resetDemo()`
- Pasien (staff): `registerPatient(form)`, `updatePatient(id, form)`, `deletePatient(id)`, `registerVisit(patientId, careType)`
- Perawat: `saveIgdAssessment(recordId, form)` (1->2), `saveOutpatientAssessment(recordId, form)` (1->3), `saveFollowUpAssessment(recordId, { ..., checkStep: 5|6 })`
- Dokter: `saveDiagnosis(recordId, { diseaseId, icdCodeId, complaint, diagnosis, checkStep: 4|6 })`, `addRecipeDrug`, `addOptionalRecipeDrug`, `removeRecipeDrug(id)`, `removeOptionalRecipeDrug(id)`, `changeRecipe(recordId, { icdCodeId, complaint, diagnosis })` (5->6)
- Apoteker: `processRecipe(recordId)` - potong stok FEFO dari batch yang belum kedaluwarsa, tulis mutasi `out` per batch, buat transaksi + item (hanya obat yang tersedia), step -> 7
- Master (admin): `create/update/delete` untuk `Religion`, `Job`, `DrugUnit`, `Drug`, `Disease`, `IcdCode`, `PainLevel`, `PainPosition`. Hapus ditolak bila masih dipakai. Obat baru stoknya 0; stok masuk lewat batch.
- Stok obat: `addDrugStock(drugId, { date, quantity, expiredDate })`, `updateDrugStock(stockId, form)`, `deleteDrugStock(stockId)` (menulis mutasi `in`/`adjust`)
- User: `createUser(role, form)`, `updateUser(role, id, form)` (password kosong = tidak diubah), `deleteUser(role, id)`
- Surat: `createCertificate(type, form)`, `updateCertificate(type, id, form)`, `deleteCertificate(type, id)` (`type` = `dokter|kesehatan|rujukan|kematian`)

Form pendaftaran pasien memakai key flat camelCase: `type, name, aliasName, gender, birthPlace, birthDate, age, nik, employeeSelect, religionId, jobId, jobStatus, phoneNumber, companyPhoneNumber, address, bpjsNumber, careType, responsibleName, responsibleJobId, responsibleJobStatus, responsiblePhoneNumber, responsibleAddress, responsibleRelationshipType, emergencyRelationshipType, emergencyPhoneNumber`.
Untuk `type: 'Keluarga'`, `employeeSelect` = id karyawan; NIK menjadi `<nikKaryawan>-N` (aturan asli).

Helper lain: `store/constants.js` (CHECK_STEP, STEP_LABEL, PATIENT_TYPES, DRUG_CLASSES, DRUG_CATEGORIES, DISEASE_TYPES, RELATIONSHIPS, GENDERS, ROLE_HOME, AGE_GROUPS, DEMO_ACCOUNTS),
`store/dates.js` (`formatDate`, `formatDateShort`, `formatTime`, `formatDateTime`, `dateKey`, `ageFromBirth`, `addDays`, `MONTH_NAMES`),
`store/format.js` (`formatRupiah`, `formatNumber`, `genderLabel`, `downloadCsv`).

## Komponen bersama (`@/components/*`)

| Komponen | Props |
|---|---|
| `PageCard` | `title, subtitle, action` (node di kanan header), `className, bodyClassName, children` |
| `DataTable` | `columns` (`[{ key, header, accessor?(row), render?(row, i), sortable?, searchable?, sortValue?(row), searchValue?(row), className, headerClassName }]`), `data`, `rowKey='id'`, `showNumber=true`, `pageSizes=[10,25,50,100]`, `initialPageSize`, `initialSort={key,dir}`, `searchPlaceholder`, `toolbar` (node), `emptyText`, `onRowClick(row)`, `rowClassName(row)`, `striped`. Pencarian, urutan, halaman dikelola di dalam komponen (client-side). Kolom aksi: beri `sortable: false`. |
| `ConfirmModal` | `show, title, message \| children, confirmText='Ya, Hapus', cancelText='Batal', variant='danger', loading, onConfirm, onCancel` |
| `useConfirm()` + `<ConfirmProvider>` (sudah terpasang di App) | `const confirm = useConfirm(); if (await confirm({ title, message, confirmText, variant })) {...}` |
| `FormModal` | `show, title, onHide, onSubmit(e)` (preventDefault otomatis), `submitText='Simpan', cancelText, size, loading, submitVariant, footerExtra, children` |
| `notify`, `notifyResult`, `ToastHost` (`Toast.jsx`) | `notify.success/error/warning/info(message, title?)`; `notifyResult(res, 'Data Berhasil Disimpan!')` menampilkan toast sukses/gagal dari hasil aksi dan mengembalikan `res.ok` |
| `StatusBadge` | `step` (1-7), `role` (`'nurse' \| 'doctor' \| 'pharmacy' \| 'general'`); named export `CareTypeBadge({ type })` |
| `FormField` | `label, name, value, onChange, error, type, as ('textarea'), rows, required, placeholder, help, className` + prop native input |
| `SelectField` | `label, name, value, onChange, error, options ([{value,label}] atau string), placeholder='Pilih...' (null = tanpa), required, className` |
| `RadioGroup` | `label, name, value, onChange, options, error, inline=true`; `CheckField({ label, name, checked, onChange, error })`; `FieldError({ error })` |
| `useForm(initial)` (`@/hooks/useForm.js`) | `{ values, setValues, set(name, value), bind(name) -> { name, value, onChange, error }, errors, setErrors, reset }` |
| `PatientInfoCard` | `patient` (dari `patientById`), `record?`, `title`, `children` |
| `PrintArea`, `PrintButton`, `LetterHead` | `PrintArea({ className, children })` hanya area ini yang tercetak; `PrintButton({ label, variant, className })` memanggil `window.print()`; `LetterHead({ title, subtitle })` kop surat klinik. Beri class `no-print` pada tombol/toolbar. |
| `BarChart`, `DonutChart`, `LineChart` (`Charts.jsx`, lazy) | Bar: `categories, series [{name,data}], height, horizontal, stacked, colors, formatter`; Donut: `labels, series [number], height, colors, totalLabel`; Line: `categories, series, height, colors, area, formatter`. Palet `CHART_COLORS`. |
| `StatCard` | `title, value, icon (ri-*), color, image, subtitle, to` |
| `EmptyState` | `title, description, icon, action` |
| `AppLayout`, `Sidebar`, `Navbar`, `Footer`, `Preloader`, `RequireRole` | Dipakai di `App.jsx`; halaman tidak perlu memasangnya. |

## Konvensi untuk agen halaman

1. **Ganti isi stub**, jangan ganti nama/lokasi file. Export default satu komponen halaman. Halaman dirender di dalam `AppLayout` (sudah ada judul navbar, footer, guard role); jangan bungkus lagi.
2. **Data**: `const s = useClinicState()` lalu selector di `useMemo`. Jangan baca/tulis `localStorage` langsung dan jangan simpan salinan data store di `useState` (simpan hanya state form/UI).
3. **Menulis**: panggil `actions.*`, lalu `notifyResult(res, 'pesan sukses')`. Pada form, `if (!res.ok) setErrors(res.errors)` agar pesan muncul di bawah field (`useForm`). Setelah sukses pindah halaman dengan `useNavigate()`.
4. **Hapus**: `const confirm = useConfirm(); if (await confirm({ message: 'Hapus data ini?' })) notifyResult(actions.deleteX(id), 'Data Berhasil Dihapus!')`.
5. **Form**: state lokal dengan `useForm`, komponen `FormField/SelectField/RadioGroup`, dialog dengan `FormModal`. Label dan teks Indonesia, pertahankan label aplikasi asli.
6. **Tabel**: selalu `DataTable` (pencarian + urut + paginasi bawaan). Status kunjungan: `<StatusBadge step role />`, jenis perawatan `<CareTypeBadge />`.
7. **Id dari URL**: `const { recordId } = useParams()`; selector menerima string. Bila data tidak ditemukan tampilkan `EmptyState` atau `<Navigate>` ke daftar.
8. **Guard step**: bila step kunjungan tidak sesuai halaman (mis. form IGD tapi step bukan 1), arahkan kembali ke daftar - aksi store juga menolak dengan pesan.
9. **Cetak**: bungkus dalam `PrintArea`, tombol `PrintButton`; ekspor CSV pakai `downloadCsv(filename, rows)`.
10. **Data fiktif saja**: tidak ada data nyata, URL/API/key, atau nama merek di kode, seed, atau aset. Email `@example.com`, NIK `9999...`, telepon `0812-0000-xxxx`.
11. Ikon `ri-*` (remixicon), warna lewat class Bootstrap (`btn-warning`, `text-success`...); tombol aksi tabel mengikuti aplikasi asli (kuning = periksa/diagnosa, abu = lihat).
12. Setelah selesai jalankan `npm run lint` dan `npm run build`.
