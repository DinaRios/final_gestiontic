import { useMemo, useState } from 'react'

// Tabla genérica: buscar, ordenar, filtrar (columns: [{ key, label, render? }])
export default function DataTable({ columns, rows, searchPlaceholder = 'Buscar...', onRowClick }) {
  const [busqueda, setBusqueda] = useState('')
  const [orden, setOrden] = useState({ key: null, dir: 1 })

  const filtradas = useMemo(() => {
    let out = rows
    if (busqueda.trim()) {
      const q = busqueda.toLowerCase()
      out = out.filter((row) => columns.some((c) => String(row[c.key] ?? '').toLowerCase().includes(q)))
    }
    if (orden.key) {
      out = [...out].sort((a, b) => {
        const av = a[orden.key], bv = b[orden.key]
        if (av === bv) return 0
        return (av > bv ? 1 : -1) * orden.dir
      })
    }
    return out
  }, [rows, busqueda, orden, columns])

  const toggleOrden = (key) => {
    setOrden((prev) => (prev.key === key ? { key, dir: -prev.dir } : { key, dir: 1 }))
  }

  return (
    <div className="datatable-wrap">
      <input
        className="datatable-search"
        placeholder={searchPlaceholder}
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key} onClick={() => toggleOrden(c.key)}>
                  {c.label} {orden.key === c.key ? (orden.dir === 1 ? '▲' : '▼') : ''}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtradas.map((row, idx) => (
              <tr key={row.id ?? idx} onClick={() => onRowClick && onRowClick(row)} className={onRowClick ? 'clickable' : ''}>
                {columns.map((c) => (
                  <td key={c.key}>{c.render ? c.render(row) : row[c.key]}</td>
                ))}
              </tr>
            ))}
            {!filtradas.length && (
              <tr><td colSpan={columns.length} className="empty-cell">No hay información disponible.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
