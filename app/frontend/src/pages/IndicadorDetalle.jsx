import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts'
import Loading from '../components/Loading'
import EmptyState from '../components/EmptyState'
import StatusBadge from '../components/StatusBadge'
import { getIndicadorById } from '../services/indicadoresService'
import { getComponentes } from '../services/componentesService'
import { getSectores } from '../services/sectoresService'
import { getHistoricoIndicador } from '../services/resultadosService'
import { formatoNumero, formatoPorcentaje } from '../utils/formatos'
import { serieEvolucion } from '../utils/chartUtils'

export default function IndicadorDetalle() {
  const { id } = useParams()
  const [loading, setLoading] = useState(true)
  const [indicador, setIndicador] = useState(null)
  const [componente, setComponente] = useState(null)
  const [sector, setSector] = useState(null)
  const [historico, setHistorico] = useState([])
  const [anioSeleccionado, setAnioSeleccionado] = useState('todos')

  useEffect(() => {
    (async () => {
      const [ind, comps, secs, hist] = await Promise.all([
        getIndicadorById(id), getComponentes(), getSectores(), getHistoricoIndicador(id),
      ])
      setIndicador(ind)
      setComponente(comps.find((c) => c.id === ind?.componente_id) || null)
      setSector(secs.find((s) => s.id === ind?.sector_id) || null)
      setHistorico(hist)
      setLoading(false)
    })()
  }, [id])

  if (loading) return <Loading />
  if (!indicador) return <EmptyState texto="Indicador no encontrado." />

  const anios = [...new Set(historico.map((h) => h.anio))].sort()
  const historicoFiltrado = anioSeleccionado === 'todos' ? historico : historico.filter((h) => h.anio === Number(anioSeleccionado))
  const serie = serieEvolucion(historicoFiltrado)
  const ultimo = [...historico].sort((a, b) => (b.anio - a.anio) || b.trimestre.localeCompare(a.trimestre))[0]

  return (
    <div className="page">
      <Link to="/indicadores" className="back-link">← Volver a Indicadores</Link>
      <h1 className="page-title">{indicador.nombre_oficial}</h1>

      <div className="panel">
        <h3>Información general</h3>
        <div className="detail-grid">
          <div><span className="muted">Componente</span><br />{componente?.nombre || 'SD'}</div>
          <div><span className="muted">Sector</span><br />{sector?.nombre || 'SD'}</div>
          <div><span className="muted">Unidad</span><br />{indicador.unidad}</div>
          <div><span className="muted">Tipo de indicador</span><br />{indicador.tipo_indicador}</div>
          <div><span className="muted">Meta anual</span><br />{formatoNumero(indicador.meta_anual)}</div>
          <div><span className="muted">Meta cuatrienal</span><br />{formatoNumero(indicador.meta_cuatrienal)}</div>
          <div><span className="muted">Periodicidad</span><br />{indicador.periodicidad}</div>
          <div><span className="muted">Responsable</span><br />{indicador.responsable}</div>
        </div>
        {ultimo && (
          <div className="calc-preview" style={{ marginTop: 16 }}>
            <span>Último cumplimiento registrado ({ultimo.trimestre} {ultimo.anio}): <strong>{formatoPorcentaje(ultimo.cumplimiento_porcentaje)}</strong></span>
            <StatusBadge estado={ultimo.estado_semaforo} />
          </div>
        )}
      </div>

      <div className="panel">
        <div className="form-header">
          <h3>Evolución histórica</h3>
          <select value={anioSeleccionado} onChange={(e) => setAnioSeleccionado(e.target.value)}>
            <option value="todos">Todos los años</option>
            {anios.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
        {serie.length ? (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={serie}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="periodo" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="resultado" name="Resultado" stroke="#018D38" strokeWidth={2} />
              <Line type="monotone" dataKey="meta" name="Meta" stroke="#8B4A97" strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
        ) : <EmptyState />}
      </div>

      <div className="panel">
        <h3>Meta vs. resultado por período</h3>
        {serie.length ? (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={serie}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="periodo" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="meta" name="Meta" fill="#8FCAF0" />
              <Bar dataKey="resultado" name="Resultado" fill="#018D38" />
            </BarChart>
          </ResponsiveContainer>
        ) : <EmptyState />}
      </div>
    </div>
  )
}
