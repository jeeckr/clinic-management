# Halaman Apoteker (`/apoteker/*`)

Komponen bersama: `src/components/pharmacy/` (`DashboardParts`, `RecipeTable`, `RecipeItemsTable`, `TransactionResult`). Dashboard juga memakai `components/nurse/DashboardParts` (filter periode, kartu hari ini, daftar peringkat, tabel 7 hari).

## Dashboard - `/apoteker/dashboard`
Asli: `pages/pharmacy/dashboard/index` + 3 komponen chart (echarts). Kartu hari ini, Top 10 Pasien, Top 10 Obat, donut Top 10 Pasien (Biaya Tertinggi), Data Pasien 7 Hari Terakhir, Obat Mendekati Kadaluarsa (< 6 bulan; yang sudah lewat ditandai merah), donut usia dan jenis pasien. Filter periode memengaruhi semua kecuali kartu hari ini dan tabel kadaluarsa. Grafik memakai `DonutChart` (ApexCharts).

## Daftar Resep - `/apoteker/resep-obat`
Asli: `recipe/index` + `patient-table` (polling 3 detik). Kunjungan step 6 (Belum Diproses, tombol proses) dan step 7 (Selesai, tombol lihat), step 6 di atas. Pencarian lewat DataTable; tidak perlu polling karena store sinkron antar tab.

## Detail Resep - `/apoteker/resep-obat/:recordId`
Asli: `recipe/detail` (form POST). Data pasien, diagnosis, tabel obat (hijau = stok klinik, merah = di luar stok/opsional), kolom stok tersedia (batch belum kedaluwarsa) dengan penanda "kurang", peringatan bila stok kurang, tombol "Selesai" dengan konfirmasi -> `actions.processRecipe`. Setelah berhasil halaman menampilkan transaksi (item + total) dan menjadi read-only; resep step 7 selalu read-only. Step lain tidak bisa dibuka.

## Histori Mutasi Obat - `/apoteker/histori-mutasi-obat`
Asli: daftar item transaksi (pasien, tanggal keluar, obat, jumlah, harga, total). Di sini memakai `drugMutationHistory` (masuk/keluar/penyesuaian) dengan filter jenis, obat, rentang tanggal, plus pencarian; harga total hanya untuk mutasi keluar (jumlah x harga satuan, bukan total transaksi seperti asli).
