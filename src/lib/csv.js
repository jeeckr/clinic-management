// CSV helper for the admin report exports. Semicolon separated (opens directly in Excel with the Indonesian locale),
// UTF-8 BOM, every cell quoted. Rows are arrays of cells; null/undefined become empty cells; short rows are padded.

const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`

/** Build CSV text from rows (array of arrays). */
export const toCsv = (rows) => {
  const width = rows.reduce((m, r) => Math.max(m, r.length), 0)
  return '﻿' + rows.map((r) => Array.from({ length: width }, (_, i) => esc(r[i])).join(';')).join('\r\n')
}

/** Trigger a browser download of rows as a .csv file. */
export const downloadCsvFile = (filename, rows) => {
  const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
