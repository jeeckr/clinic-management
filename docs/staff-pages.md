
## Pasien (PatientList, PatientDetail, PatientEdit, PatientRegistration)

| View asli | Rute | Catatan |
|---|---|---|
| `staff/patient/index` | `/staff/pasien` | `DataTable` (cari No. RM/NIK/nama). Aksi: IGD / RJ (daftar berobat via `registerVisit`, dengan konfirmasi; nonaktif bila masih ada kunjungan aktif), ubah, detail, hapus (aturan asli di `deletePatient`). |
| `staff/patient/detail` | `/staff/pasien/:id` | Data pasien read-only (`PatientReadonlyInfo`), tombol Daftar IGD / Rawat Jalan (`registerVisit`), tabel "Rekam Medik Pasien" (`patientHistory`, `PatientHistoryTable`). |
| `staff/patient/edit` | `/staff/pasien/:id/ubah` | `PatientForm mode="edit"` diisi dari `patientToForm`. |
| `staff/patient-registration/index` | `/staff/pendaftaran-pasien` | `PatientForm mode="create"`: tombol Daftar IGD / Daftar Rawat Jalan (`registerPatient`). Jenis Keluarga -> pilih karyawan (`employeesForSelect`, dengan kotak cari), NIK otomatis `<nik>-N`; usia dihitung dari tanggal lahir. |

Komponen: `src/components/staff/{PatientForm, FormRow, PatientReadonlyInfo, PatientHistoryTable}.jsx`. Upload gambar kartu BPJS hanya tampilan (tidak disimpan di demo).

## Surat Klinik (`ClinicLetterPage`, `CertificatePreviewPage`)

- Asli: `staff/clinic-letter/index` + `tabs/*` -> `/staff/surat-klinik` (4 tab: SK Kematian, SK Dokter, SK Kesehatan, Surat Rujukan; tab pill di state lokal).
  Asli: `export/template-sk-*` + route `*.preview`/`*.export` -> `/staff/surat/:type/:id/preview`.
- Satu `LetterTab` generik (`src/components/staff/letters/LetterTab.jsx`) per jenis: DataTable + modal tambah/ubah (`LetterFormFields`) + hapus (konfirmasi).
  Kolom dan nilai awal form per jenis ada di `letterConfig.jsx`. Info pasien (jenis kelamin, usia, pekerjaan, alamat) read-only mengikuti pilihan pasien.
- Template cetak: `DokterLetter`, `KesehatanLetter`, `RujukanLetter`, `KematianLetter` di `src/components/staff/letters/`, memakai `LetterShell`
  (kop dari `LetterHead`/`CLINIC`, nomor surat placeholder, tanda tangan dokter berupa SVG gambar, bukan tanda tangan asli).
- "Export" aslinya unduh PDF; di demo diganti `PrintButton` (cetak peramban / Simpan sebagai PDF). Style cetak di `styles/app.css` menyembunyikan sidebar, navbar, footer, dan `.no-print`.
- Input `datetime-local` untuk surat kematian (tanggal + jam), disimpan ISO.
