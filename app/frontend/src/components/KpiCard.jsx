export default function KpiCard({ label, value, variacion, color }) {
  const flecha = variacion === null || variacion === undefined ? null : variacion > 0 ? '↑' : variacion < 0 ? '↓' : '→'
  const claseVariacion = variacion > 0 ? 'kpi-up' : variacion < 0 ? 'kpi-down' : 'kpi-flat'
  return (
    <div className="kpi-card" style={color ? { borderTopColor: color } : undefined}>
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
      {flecha && <div className={`kpi-variacion ${claseVariacion}`}>{flecha} {Math.abs(variacion).toFixed(1)} %</div>}
    </div>
  )
}
