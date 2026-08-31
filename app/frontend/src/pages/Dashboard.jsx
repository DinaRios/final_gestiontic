import { useEffect, useState } from 'react'
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts'
import Filters from '../components/Filters'
import KpiCard from '../components/KpiCard'
import Loading from '../components/Loading'
import EmptyState from '../components/EmptyState'
import StatusBadge from '../components/StatusBadge'
import { getDashboardData } from '../services/dashboardService'
import { getComponentes } from '../services/componentesService'
import { getSectores } from '../services/sectoresService'
import { getPeriodos } from '../services/periodosService'
import { formatoPorcentaje, formatoFecha } from '../utils/formatos'
import { serieEvolucion } from '../utils/chartUtils'

const TRIMESTRES = ['T1', 'T2', 'T3', 'T4']

export default function Dashboard() {
  const [loading, setLoading] = useState(true)
  const [componentes, setComponentes] = useState([])
  const [sectores, setSectores] = useState([])
  const [anios, setAnios] = useState([])
  const [filtros, setFiltros] = useState({})
  const [data, setData] = useState(null)

  useEffect(() => {
    (async () => {
      const [comp, sec, per] = await Promise.all([getComponentes(), getSectores(), getPeriodos()])
      setComponentes(comp)
      setSectores(sec)
      setAnios([...new Set(per.map((p) => p.anio))].sort())
    })()
  }, [])

  const cargar = async (f = filtros) => {
    setLoading(true)
    const d = await getDashboardData(f)
    setData(d)
    setLoading(false)
  }

  useEffect(() => { cargar({}) }, []) // eslint-disable-line

  if (loading) return <Loading />
  if (!data) return null

  const { kpi, porComponente, porSector, distribucion, resultados } = data
  const mejores = [...resultados].sort((a, b) => (b.cumplimiento_porcentaje ?? -1) - (a.cumplimiento_porcentaje ?? -1)).slice(0, 5)
  const enRiesgo = resultados.filter((r) => r.estado_semaforo === 'ROJO' || r.estado_semaforo === 'AMARILLO')
    .sort((a, b) => (a.cumplimiento_porcentaje ?? 0) - (b.cumplimiento_porcentaje ?? 0)).slice(0, 5)

  return (
    <div className="page">
      <h1 className="page-title">Dashboard</h1>

      <Filters
        anios={anios} trimestres={TRIMESTRES} componentes={componentes} sectores={sectores}
        value={filtros} onChange={setFiltros}
        onApply={() => cargar(filtros)}
        onClear={() => { setFiltros({}); cargar({}) }}
      />

      <div className="kpi-grid">
        <KpiCard label="CUMPLIMIENTO GENERAL" value={formatoPorcentaje(kpi.cumplimientoGeneral)} />
        <KpiCard label="TOTAL INDICADORES" value={kpi.totalIndicadores} />
        <KpiCard label="EN VERDE" value={kpi.enVerde} color="#1e8e3e" />
        <KpiCard label="EN AMARILLO" value={kpi.enAmarillo} color="#f2b705" />
        <KpiCard label="EN ROJO" value={kpi.enRojo} color="#d93025" />
        <KpiCard label="ÚLTIMA ACTUALIZACIÓN" value={kpi.ultimaActualizacion ? formatoFecha(kpi.ultimaActualizacion) : 'SD'} />
      </div>

      {!resultados.length ? <EmptyState /> : (
        <>
          <div className="chart-grid">
            <div className="chart-card">
              <h3>Cumplimiento por componente</h3>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={porComponente}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="nombre" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={70} />
                  <YAxis />
                  <Tooltip formatter={(v) => `${v} %`} />
                  <Bar dataKey="cumplimiento" fill="#018D38" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-card">
              <h3>Cumplimiento por sector</h3>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={porSector}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="nombre" tick={{ fontSize: 11 }} />
                  <YAxis />
                  <Tooltip formatter={(v) => `${v} %`} />
                  <Bar dataKey="cumplimiento" fill="#3561AB" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-card">
              <h3>Distribución por semáforo</h3>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={distribucion} dataKey="value" nameKey="nombre" outerRadius={90} label>
                    {distribucion.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-card">
              <h3>Evolución del cumplimiento (indicadores filtrados)</h3>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={serieEvolucion(resultados)}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="periodo" tick={{ fontSize: 11 }} />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="cumplimiento" stroke="#0B5640" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="two-col">
            <div className="panel">
              <h3>Mejor desempeño</h3>
              {mejores.map((r) => (
                <div className="ranked-row" key={r.id}>
                  <span>{r.nombre_oficial}</span>
                  <StatusBadge estado={r.estado_semaforo} />
                  <strong>{formatoPorcentaje(r.cumplimiento_porcentaje)}</strong>
                </div>
              ))}
            </div>
            <div className="panel">
              <h3>Indicadores en riesgo</h3>
              {enRiesgo.length ? enRiesgo.map((r) => (
                <div className="ranked-row" key={r.id}>
                  <span>{r.nombre_oficial}</span>
                  <StatusBadge estado={r.estado_semaforo} />
                  <strong>{formatoPorcentaje(r.cumplimiento_porcentaje)}</strong>
                </div>
              )) : <p className="muted">Sin indicadores en riesgo para estos filtros.</p>}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
