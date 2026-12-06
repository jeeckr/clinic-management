
## Master data and user pages (admin)

Shared pieces in `src/components/admin/`:
- `MasterCrudPage.jsx` - config-driven page (`title, singular, list(s), columns, fields, create/update/remove, initialSort`): DataTable + add/edit `FormModal` + `useConfirm` delete. Store errors are shown under the fields; delete-blocking messages (record still in use) come from the store and appear as an error toast. Also exports `RowActions` (edit/delete buttons, `extra` slot).
- `UserCrudPage.jsx` - account CRUD for one role (name, NIP, email, password, optional photo stored as a data URL, max 1 MB). Blank password on edit keeps the old one; the store blocks deleting your own account and doctors that already have diagnoses/letters.
- `DrugFormModal.jsx`, `DrugUnitsModal.jsx` - drug add/edit dialog and drug-unit CRUD dialog.

| Original view -> route | Page | Notes |
|---|---|---|
| master agama -> `/admin/agama` | `ReligionPage` | MasterCrudPage |
| master pekerjaan -> `/admin/pekerjaan` | `JobPage` | MasterCrudPage |
| master penyakit -> `/admin/penyakit` | `DiseasePage` | code, name, type, classification, description |
| master tingkat nyeri -> `/admin/tingkat-nyeri` | `PainLevelPage` | level 0-10, icon chosen from the 6 bundled emote images |
| master posisi nyeri -> `/admin/posisi-nyeri` | `PainPositionPage` | position + sequence |
| master kode ICD -> `/admin/kode-icd` | `IcdCodePage` | code + description |
| master obat -> `/admin/obat` | `DrugPage` | price, unit, class, category, read-only stock, nearest expiry; "Satuan Obat" button opens unit CRUD; stock button links to batches |
| stok obat -> `/admin/obat/:drugId/stok` | `DrugStockPage` | batch list (entry date, expiry, remaining qty, status) with add/edit/delete; writes in/adjust mutations via the store |
| user administrasi/perawat/dokter/apoteker -> `/admin/user/*` | `StaffUserPage`, `NurseUserPage`, `DoctorUserPage`, `PharmacyUserPage` | thin wrappers over UserCrudPage |

Decisions: drug stock is never edited directly (derived from batches); doctor signature is preserved on edit (not editable here); new password must be at least 6 characters.

## Dashboard admin (`/admin/dashboard`, `src/pages/admin/DashboardPage.jsx`)
Asal: `resources/views/pages/admin/dashboard/index.blade.php` + `component/chart-*.blade.php`. Komponen bantu: `src/components/admin/DashboardParts.jsx` (Counter, TopList, ReportCard).
- Filter periode (tanggal mulai/akhir) memengaruhi 6 kartu hitung, Top 10 pasien/penyakit/obat, donut biaya tertinggi, tabel 7 hari terakhir, donut usia dan jenis pasien. Tabel obat mendekati kedaluwarsa (<6 bulan) tidak terfilter (sama seperti aslinya).
- Grafik ECharts diganti donut ApexCharts (`DonutChart`); `DonutChart` mendapat prop opsional `valueFormatter` (tambahan, tidak merusak pemakaian lama) untuk format Rupiah.

## Cetak Laporan (7 ekspor)
Asal: `ExportController` + `resources/views/exports/*` + `app/Exports/*`. Excel diganti CSV (pemisah `;`, BOM UTF-8) yang dibuat di browser dari data store. Filter: input bulan (default bulan ini); kosong -> toast "Filter tidak boleh kosong!".
- `src/lib/csv.js` (`toCsv`, `downloadCsvFile`), `src/lib/reportCommon.js` (periode, tanda tangan, kelompok usia/jenis pasien), `src/lib/adminReports.js` (stok obat, persediaan obat, pengobatan pasien, jumlah penyakit, kunjungan per diagnosa, daftar `REPORTS`), `src/lib/adminReportsLb.js` (bulanan penyakit LB1, jumlah kunjungan pasien). Tiap builder: `(state, 'YYYY-MM') -> { filename, rows }`.
- Keputusan: penerimaan obat dihitung dari mutasi `in` pada bulan itu, pengeluaran dari resep kunjungan selesai bulan itu; saldo awal = stok sekarang - masuk + keluar (rumus asli). Jenis penyakit LB1 dikelompokkan menurut `disease.type` (Fisik/Mental, tanpa kode). Kolom LB1 diisi lengkap 29 kolom (aslinya hanya 21 di body); kolom Gakin selalu 0. Kunjungan pasien: satu pasien dihitung sekali pada kunjungan terakhirnya di bulan itu (perilaku asli). Nama pejabat/NIK pada tanda tangan diganti data fiktif.
