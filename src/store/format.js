// Formatting helpers shared by all pages.

/** 1500000 -> "Rp 1.500.000" */
export const formatRupiah = (n) => `Rp ${Math.round(Number(n) || 0).toLocaleString('id-ID')}`

/** 1500000 -> "1.500.000" */
export const formatNumber = (n) => (Number(n) || 0).toLocaleString('id-ID')

/** 'male' | 'female' -> 'Laki-laki' | 'Perempuan' */
export const genderLabel = (g) => (g === 'male' ? 'Laki-laki' : g === 'female' ? 'Perempuan' : '-')

/** Download rows (array of arrays) as a CSV file; UTF-8 BOM so Excel opens it correctly. */
export const downloadCsv = (filename, rows) => {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const csv = '﻿' + rows.map((r) => r.map(esc).join(';')).join('\r\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
