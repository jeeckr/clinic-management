
## Dasbor, daftar pasien, detail pasien, rekam medik, daftar obat

| Tampilan asli | Rute | Catatan |
|---|---|---|
| `doctor/dashboard/index` | `/dokter/dashboard` | Sama dengan dasbor perawat: filter periode, 3 kartu hari ini, Top 10 pasien/penyakit, 7 hari terakhir, 2 grafik donat. Memakai `components/nurse/DashboardParts.jsx`. |
| `doctor/patient/index` + `component/patient-table` | `/dokter/pasien` | Kunjungan step 2-7. Aksi: step 2/3 diagnosa (IGD/rawat jalan), step 5 ubah resep, step 6/7 lihat detail; step 4 (menunggu perawat) tanpa aksi. Nama pasien menaut ke riwayat pasien. |
| `doctor/patient/detail` | `/dokter/pasien/:id` | Di aplikasi asli `:id` = id kunjungan; di demo `:id` = id pasien: kartu data pasien, kunjungan berjalan (dengan tombol aksi sesuai step), tabel "Rekam Medik Pasien" (kunjungan selesai: penyakit, resep, diagnosis). Form diagnosa/detail kunjungan ada di halaman IGD/rawat jalan. |
| `doctor/medical-record/detail` | `/dokter/pasien/:patientId/rekam-medik/:recordId` | Data rekam medik, hasil pengkajian IGD (`ExamSummary` mode compact), pemeriksaan penunjang, hasil resep. Kunjungan yang bukan milik pasien di URL menampilkan "tidak ditemukan". |
| `DrugController@index` (JSON) | `/dokter/obat` | Tabel stok obat dengan pencarian: nama, kode, satuan, golongan, kategori, stok (badge merah/kuning/hijau), kedaluwarsa terdekat. |

Komponen baru: `components/doctor/PatientHistoryTable.jsx`, `components/doctor/RecipeReadOnlyTable.jsx`.

## Alur IGD dokter (form diagnosa, detail, ubah resep) + komponen resep bersama

| Tampilan asli | Rute | Catatan |
|---|---|---|
| `create-diagnosis-igd` | `/dokter/igd/:recordId/create` | Hanya step 2 IGD (selain itu dialihkan ke daftar). Pengkajian perawat (read only, `ExamSummary.IgdAssessment`), "Diagnosa & Keluhan", "Buat Resep Obat", riwayat rekam medik. Tombol: Kembali, Tindakan Lanjut (`saveDiagnosis` step 4), Selesai (step 6). Validasi: field wajib ("Tolong lengkapi semua field yang tersedia!") lalu resep tidak boleh kosong ("Anda belum membuat resep obat!"). |
| `detail-diagnosis-igd` | `/dokter/igd/:recordId` | Step 4-7 IGD, semua read only: pengkajian, pemeriksaan penunjang, hasil diagnosa, hasil resep (tanpa kolom Aksi). |
| `create-change-receipt-igd` | `/dokter/igd/ubah-resep/:recordId` | Hanya step 5. Form terisi dari diagnosa tersimpan + pemeriksaan penunjang perawat; Selesai -> `changeRecipe` (step 6). |

Komponen bersama `components/doctor/recipe/` (props didokumentasikan di komentar atas `RecipeEditor.jsx`): `RecipeEditor` (tab Obat Tersedia / Tidak Tersedia + tabel Daftar Obat), `RecipeTable`, `RecipeResult`, `StockDrugForm`, `OptionalDrugForm`, `DiagnosisFields`, `RecordHistory`, `VisitHeader`, `useRecipeGuard`.
Keputusan: select2 asli diganti `<select>` biasa berisi nama obat + stok; obat stok 0 otomatis diberi catatan "Silahkan melakukan penebusan di apotik terdekat" (seperti aslinya) dan ditandai merah di tabel; hapus obat memakai konfirmasi. Perubahan store (aditif): `actions.changeRecipe` kini juga menyimpan `diseaseId` bila dikirim (form ubah resep asli memuat pilihan penyakit).

## Rawat jalan dokter: form, detail, ubah resep

| Halaman | Rute | Asli |
|---|---|---|
| `OutpatientFormPage` | `/dokter/rawat-jalan/:recordId/create` | `create-diagnosis-outpatient.blade.php` |
| `OutpatientDetailPage` | `/dokter/rawat-jalan/:recordId` | `detail-diagnosis-outpatient.blade.php` |
| `ChangeRecipeOutpatientPage` | `/dokter/rawat-jalan/ubah-resep/:recordId` | `create-change-receipt.blade.php` |

- Form: hanya untuk kunjungan Rawat Jalan step 3 (selain itu diarahkan ke `/dokter/pasien`). Menampilkan tanda vital perawat (`OutpatientVitals`), `DiagnosisFields`, `RecipeEditor`, dan `RecordHistory` (semua dipakai bersama dari `src/components/doctor/recipe/`). Tombol "Tindakan Lanjut" (`saveDiagnosis` checkStep 4) dan "Selesai" (checkStep 6). Validasi: semua field wajib, resep tidak boleh kosong (pesan sama dengan aslinya).
- Detail: `SupportExam` (gula darah, EKG, tanda vital), diagnosa read-only, `RecipeResult`, riwayat. Dapat dibuka untuk semua step.
- Ubah resep: hanya step 5; diagnosa terisi dari data tersimpan; tombol "Selesai" memanggil `changeRecipe` (5 -> 6). Catatan: `changeRecipe` di store tidak menyimpan perubahan penyakit (`diseaseId`), hanya ICD, keluhan, diagnosa.
