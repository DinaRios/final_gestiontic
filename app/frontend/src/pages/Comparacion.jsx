import { useEffect, useState } from 'react'
import Loading from '../components/Loading'
import EmptyState from '../components/EmptyState'
import { getPeriodos, getPeriodoAnterior, getMismoTrimestreAnioAnterior } from '../services/periodosService'
import { getResultados } from '../services/resultadosService'
import { calcularVariacion, calcularTendencia } from '../utils/calculos'
import { formatoNumero, formatoPorcentaje } from '../utils/formatos'

function Flecha({ tendencia }) {
  if (tendencia === 'AUMENTO') return <span className="kpi-up">↑ Aumento</span>
  if (tendencia === 'DISMINUCION') return <span className="kpi-down">↓ Disminución</span>
  return <span className="kpi-flat">→ Sin cambio</span>
}

export default function Comparacion() {
  const [loading, setLoading] = useState(true)
  const [periodos, setPeriodos] = useState([])
  const [periodoId, setPeriodoId] = useState('')
  const [filas, setFilas] = useState({ anterior: [], anioAnt: [] })
  const [actualResultados, setActualResultados] = useState([])
  const [periodoAnterior, setPeriodoAnterior] = useState(null)
  const [periodoAnioAnt, setPeriodoAnioAnt] = useState(null)

  useEffect(() => {
    (async () => {
      const per = await getPeriodos()
      setPeriodos(per)
      const abierto = per.find((p) => p.estado === 'ABIERTO') || per[per.length - 1]
      setPeriodoId(abierto.id)
      setLoading(false)
    })()
  }, [])

  useEffect(() => {
    if (!periodoId) return
    (async () => {
      setLoading(true)
      const periodo = periodos.find((p) => p.id === periodoId)
      const [actual, anterior, anioAnt] = await Promise.all([
        getResultados({ periodoId }),
        getPeriodoAnterior(periodo),
        getMismoTrimestreAnioAnterior(periodo),
      ])
      setActualResultados(actual)
      setPeriodoAnterior(anterior)
      setPeriodoAnioAnt(anioAnt)
      const [resAnterior, resAnioAnt] = await Promise.all([
        anterior ? getResultados({ periodoId: anterior.id }) : [],
        anioAnt ? getResultados({ periodoId: anioAnt.id }) : [],
      ])
      setFilas({ anterior: resAnterior, anioAnt: resAnioAnt })
      setLoading(false)
    })()
  }, [periodoId, periodos]) // eslint-disable-line

  if (loading) return <Loading />

  const periodoActual = periodos.find((p) => p.id === periodoId)

  const filasComparadas = actualResultados.map((r) => {
    const prev = filas.anterior.find((p) => p.indicador_id === r.indicador_id)
    const prevAnio = filas.anioAnt.find((p) => p.indicador_id === r.indicador_id)
    const variacionTrimestral = prev ? calcularVariacion(r.resultado_trimestre, prev.resultado_trimestre) : null
    const variacionAnual = prevAnio ? calcularVariacion(r.resultado_trimestre, prevAnio.resultado_trimestre) : null
    return { ...r, variacionTrimestral, variacionAnual }
  })

  return (
    <div className="page">
      <h1 className="page-title">Comparación de Períodos</h1>

      <div className="filters-bar">
        <div className="filter-field">
          <label>PERÍODO ACTUAL</label>
          <select value={periodoId} onChange={(e) => setPeriodoId(e.target.value)}>
            {periodos.map((p) => <option key={p.id} value={p.id}>{p.trimestre} {p.anio}</option>)}
          </select>
        </div>
      </div>

      <p className="muted" style={{ margin: '8px 0 20px' }}>
        {periodoActual?.trimestre} {periodoActual?.anio} vs {periodoAnterior ? `${periodoAnterior.trimestre} ${periodoAnterior.anio}` : 'sin período anterior'}
        {' · '}
        vs {periodoAnioAnt ? `${periodoAnioAnt.trimestre} ${periodoAnioAnt.anio}` : 'sin mismo trimestre del año anterior'}
      </p>

      {!filasComparadas.length ? <EmptyState /> : (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Indicador</th>
                <th>Resultado actual</th>
                <th>Resultado anterior</th>
                <th>Variación trimestral</th>
                <th>Tendencia</th>
                <th>Variación anual</th>
                <th>Tendencia (año)</th>
              </tr>
            </thead>
            <tbody>
              {filasComparadas.map((r) => (
                <tr key={r.id}>
                  <td>{r.nombre_oficial}</td>
                  <td>{formatoNumero(r.resultado_trimestre)}</td>
                  <td>{formatoNumero(filas.anterior.find((p) => p.indicador_id === r.indicador_id)?.resultado_trimestre)}</td>
                  <td>{r.variacionTrimestral !== null ? formatoPorcentaje(r.variacionTrimestral) : 'SD'}</td>
                  <td><Flecha tendencia={calcularTendencia(r.variacionTrimestral)} /></td>
                  <td>{r.variacionAnual !== null ? formatoPorcentaje(r.variacionAnual) : 'SD'}</td>
                  <td><Flecha tendencia={calcularTendencia(r.variacionAnual)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
