import { useMemo, useState } from 'react'
import EmptyState from '@/components/EmptyState.jsx'

const cellValue = (col, row) => (col.accessor ? col.accessor(row) : row[col.key])

const compare = (a, b) => {
  if (a == null && b == null) return 0
  if (a == null) return 1
  if (b == null) return -1
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return String(a).localeCompare(String(b), 'id', { numeric: true, sensitivity: 'base' })
}

/**
 * Client-side table that mirrors the DataTables look (page size select, search box, sortable headers, "Showing x to y of z entries", pagination).
 *
 * Props:
 *  - columns: [{ key, header, accessor?(row) -> value used for sort/search/default render, render?(row, index) -> node,
 *               sortable? (default true when key/accessor exists), searchable? (default true), sortValue?(row), searchValue?(row),
 *               className, headerClassName }]
 *  - data: array of rows; rowKey='id' (field or fn); showNumber=true adds the "No" column.
 *  - pageSizes=[10,25,50,100], initialPageSize=10, initialSort={ key, dir:'asc'|'desc' }, searchPlaceholder, toolbar (node left of the search box),
 *    emptyText, onRowClick(row), rowClassName(row), striped=true.
 */
export default function DataTable({
  columns, data = [], rowKey = 'id', showNumber = true, pageSizes = [10, 25, 50, 100], initialPageSize = 10, initialSort,
  searchPlaceholder = 'Cari...', toolbar, emptyText = 'Tidak ada data yang tersedia', onRowClick, rowClassName, striped = true,
}) {
  const [pageSize, setPageSize] = useState(initialPageSize)
  const [page, setPage] = useState(1)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState(initialSort ?? null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return data
    return data.filter((row) =>
      columns.some((c) => {
        if (c.searchable === false) return false
        const v = c.searchValue ? c.searchValue(row) : cellValue(c, row)
        return v != null && typeof v !== 'object' && String(v).toLowerCase().includes(q)
      }),
    )
  }, [data, columns, query])

  const sorted = useMemo(() => {
    if (!sort) return filtered
    const col = columns.find((c) => (c.key ?? c.header) === sort.key)
    if (!col) return filtered
    const get = (row) => (col.sortValue ? col.sortValue(row) : cellValue(col, row))
    const dir = sort.dir === 'desc' ? -1 : 1
    return [...filtered].sort((a, b) => dir * compare(get(a), get(b)))
  }, [filtered, sort, columns])

  const total = sorted.length
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const current = Math.min(page, pages)
  const start = (current - 1) * pageSize
  const rows = sorted.slice(start, start + pageSize)

  const toggleSort = (col) => {
    const id = col.key ?? col.header
    setSort((s) => (!s || s.key !== id ? { key: id, dir: 'asc' } : s.dir === 'asc' ? { key: id, dir: 'desc' } : null))
  }

  // compact page list: 1 ... 4 5 [6] 7 8 ... 20
  const pageList = useMemo(() => {
    const show = []
    for (let p = 1; p <= pages; p++) if (p === 1 || p === pages || Math.abs(p - current) <= 1) show.push(p)
    const out = []
    show.forEach((p, i) => {
      const prev = show[i - 1]
      if (prev && p - prev === 2) out.push(prev + 1)
      else if (prev && p - prev > 2) out.push('…')
      out.push(p)
    })
    return out
  }, [pages, current])

  const getKey = (row, i) => (typeof rowKey === 'function' ? rowKey(row) : row[rowKey] ?? i)

  return (
    <div className="data-table">
      <div className="row g-2 align-items-center mb-3">
        <div className="col-sm-6 d-flex align-items-center gap-3 flex-wrap">
          <label className="d-flex align-items-center gap-2 mb-0 text-nowrap">
            Tampilkan
            <select
              className="form-select form-select-sm w-auto"
              value={pageSize}
              onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1) }}
              aria-label="Jumlah data per halaman"
            >
              {pageSizes.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
            data
          </label>
          {toolbar}
        </div>
        <div className="col-sm-6 d-flex justify-content-sm-end">
          <label className="d-flex align-items-center gap-2 mb-0">
            Cari:
            <input
              type="search"
              className="form-control form-control-sm"
              placeholder={searchPlaceholder}
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(1) }}
            />
          </label>
        </div>
      </div>

      <div className="table-responsive">
        <table className={`table align-middle mb-0 ${striped ? 'table-striped' : ''} table-hover`}>
          <thead>
            <tr>
              {showNumber && <th className="text-center" style={{ width: 56 }}>No</th>}
              {columns.map((c) => {
                const id = c.key ?? c.header
                const sortable = c.sortable ?? Boolean(c.key || c.accessor)
                const active = sort?.key === id
                return (
                  <th
                    key={id}
                    className={`${c.headerClassName ?? c.className ?? ''} ${sortable ? 'sortable' : ''}`}
                    onClick={sortable ? () => toggleSort(c) : undefined}
                    aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}
                  >
                    <span className="d-inline-flex align-items-center gap-1">
                      {c.header}
                      {sortable && <i className={`ri-${active ? (sort.dir === 'asc' ? 'arrow-up-s-fill' : 'arrow-down-s-fill') : 'expand-up-down-line'} sort-icon ${active ? 'text-primary' : 'text-muted'}`} />}
                    </span>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={getKey(row, start + i)} onClick={onRowClick ? () => onRowClick(row) : undefined} className={`${onRowClick ? 'cursor-pointer' : ''} ${rowClassName?.(row) ?? ''}`}>
                {showNumber && <td className="text-center">{start + i + 1}</td>}
                {columns.map((c) => (
                  <td key={c.key ?? c.header} className={c.className}>
                    {c.render ? c.render(row, start + i) : cellValue(c, row)}
                  </td>
                ))}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={columns.length + (showNumber ? 1 : 0)}>
                  <EmptyState title={query ? 'Data tidak ditemukan' : emptyText} />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="row g-2 align-items-center mt-3">
        <div className="col-md-5 text-muted small">
          {total === 0 ? 'Menampilkan 0 data' : `Menampilkan ${start + 1} sampai ${Math.min(start + pageSize, total)} dari ${total} data`}
          {query && data.length !== total ? ` (disaring dari ${data.length} data)` : ''}
        </div>
        <div className="col-md-7">
          <ul className="pagination pagination-sm justify-content-md-end mb-0 flex-wrap">
            <li className={`page-item ${current === 1 ? 'disabled' : ''}`}>
              <button type="button" className="page-link" onClick={() => setPage(current - 1)}>Sebelumnya</button>
            </li>
            {pageList.map((p, i) => (
              <li key={`${p}-${i}`} className={`page-item ${p === current ? 'active' : ''} ${p === '…' ? 'disabled' : ''}`}>
                <button type="button" className="page-link" onClick={() => p !== '…' && setPage(p)}>{p}</button>
              </li>
            ))}
            <li className={`page-item ${current === pages ? 'disabled' : ''}`}>
              <button type="button" className="page-link" onClick={() => setPage(current + 1)}>Berikutnya</button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}
