export default function Filters({ anios, trimestres, componentes, sectores, indicadores, value, onChange, onApply, onClear }) {
  const set = (campo) => (e) => onChange({ ...value, [campo]: e.target.value || null })

  return (
    <div className="filters-bar">
      <div className="filter-field">
        <label>AÑO</label>
        <select value={value.anio || ''} onChange={set('anio')}>
          <option value="">Todos</option>
          {anios.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
      </div>
      <div className="filter-field">
        <label>TRIMESTRE</label>
        <select value={value.trimestre || ''} onChange={set('trimestre')}>
          <option value="">Todos</option>
          {trimestres.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      <div className="filter-field">
        <label>COMPONENTE</label>
        <select value={value.componenteId || ''} onChange={set('componenteId')}>
          <option value="">Todos</option>
          {componentes.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </select>
      </div>
      <div className="filter-field">
        <label>SECTOR</label>
        <select value={value.sectorId || ''} onChange={set('sectorId')}>
          <option value="">Todos</option>
          {sectores.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
        </select>
      </div>
      {indicadores && (
        <div className="filter-field">
          <label>INDICADOR</label>
          <select value={value.indicadorId || ''} onChange={set('indicadorId')}>
            <option value="">Todos</option>
            {indicadores.map((i) => <option key={i.id} value={i.id}>{i.nombre_oficial}</option>)}
          </select>
        </div>
      )}
      <div className="filter-actions">
        <button className="btn btn-primary" onClick={onApply}>Aplicar filtros</button>
        <button className="btn btn-secondary" onClick={onClear}>Limpiar filtros</button>
      </div>
    </div>
  )
}
