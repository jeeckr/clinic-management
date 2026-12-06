
## Rawat jalan & tindakan lanjutan (perawat)

| Halaman | Rute | View asli |
|---|---|---|
| `OutpatientFormPage` | `/perawat/pasien/rawat-jalan/:recordId/create` | `nurse/patient/create-diagnosis-outpatient.blade.php` |
| `OutpatientDetailPage` | `/perawat/pasien/rawat-jalan/:recordId` | `detail-diagnosis-outpatient.blade.php` |
| `FollowUpFormPage` | `/perawat/pasien/tindakan-lanjutan/:recordId/create` | `create-diagnosis-follow-up.blade.php` |
| `FollowUpDetailPage` | `/perawat/pasien/tindakan-lanjutan/:recordId` | (view `diagnosis-follow-up` pada aplikasi asli tidak ada) |

Keputusan:
- Komponen: `components/nurse/EditableResultTable.jsx` (tabel Pemeriksaan/Hasil/Nilai Rujukan, input tanpa border), `RecordHeader.jsx` (judul + pil Nama/No. RM), `outpatient/VitalSignForm.jsx`, `followup/SupportExamForm.jsx` (gula darah + EKG).
- Validasi seperti aslinya: semua kolom wajib; bila ada yang kosong tampil toast peringatan "Tolong lengkapi semua field yang tersedia!" dan kolom kosong diberi garis merah.
- Form rawat jalan: `saveOutpatientAssessment` (step 1 -> 3), tombol Kembali / Simpan. Tindakan lanjut: `saveFollowUpAssessment` dengan `checkStep` 5 (tombol kuning "Ubah Resep", kembali ke dokter) atau 6 (tombol hijau "Selesai", ke apoteker).
- Guard: kunjungan tidak ada / step atau jenis perawatan tidak sesuai -> redirect ke `/perawat/pasien`.
- Detail rawat jalan memakai `SupportExam` (dokter/ExamSummary). Detail tindakan lanjut memakai tampilan yang sama (gula darah + EKG + tanda vital bila rawat jalan) karena view asli tidak ada.
- Dashboard dan daftar pasien perawat sudah sesuai aplikasi asli (kartu hari ini, top 10, grafik, tabel dengan aksi per step); tidak diubah.

## Pemeriksaan IGD (form + detail)

Asli: `nurse/patient/create-diagnosis-igd.blade.php` -> `/perawat/pasien/igd/:recordId/create` (`pages/nurse/IgdFormPage.jsx`);
`detail-diagnosis-igd.blade.php` -> `/perawat/pasien/igd/:recordId` (`pages/nurse/IgdDetailPage.jsx`).

- Form dipecah di `src/components/nurse/igd/`: `IgdPatientHeader` (identitas + triage), `GeneralSection`, `AbcSections` (Airway/Breathing/Circulation),
  `VitalAwarenessSection` (tanda vital + GCS), `PainSection` (tingkat nyeri, lokasi, terapi), `IgdParts` (komponen kecil), `igdValidation.js`. Satu state `useForm`.
- Validasi: semua field bertanda `*` wajib (seperti atribut `required` Blade); toast "Tolong lengkapi semua field yang tersedia!", atau
  "Anda belum mengisi pengkajian nyeri!"; pesan controller "Posisi nyeri harus diisi." / "Pengkajian nyeri harus diisi." di bawah field.
- Simpan -> `actions.saveIgdAssessment` (step 1 -> 2), toast sukses, redirect ke `/perawat/pasien`. Form hanya bisa dibuka untuk kunjungan IGD step 1.
- Detail memakai `IgdAssessment` dari `components/doctor/ExamSummary.jsx` (read-only) di bawah header pasien yang sama.
- Perbedaan: tombol submit berlabel "Simpan" (asli "Buat Resep"); input RR tidak ada (sama dengan asli, RR hanya opsi radio).
