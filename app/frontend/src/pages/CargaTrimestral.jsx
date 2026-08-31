import { useEffect, useState } from 'react'
import { getPeriodos } from '../services/periodosService'
import { getComponentes } from '../services/componentesService'
import { getSectores } from '../services/sectoresService'
import { getIndicadores } from '../services/indicadoresService'
import { getResultado, guardarResultado } from '../services/resultadosService'
import { calcularCumplimiento, calcularSemaforo } from '../utils/calculos'
import { formatoPorcentaje } from '../utils/formatos'
import StatusBadge from '../components/StatusBadge'
import Loading from '../components/Loading'
import EmptyState from '../components/EmptyState'

export default function CargaTrimestral() {
  const [periodos, setPeriodos] = useState([])
  const [componentes, setComponentes] = useState([])
  const [sectores, setSectores] = useState([])
  const [indicadores, setIndicadores] = useState([])
  const [periodoId, setPeriodoId] = useState('')
  const [componenteId, setComponenteId] = useState('')
  const [sectorId, setSectorId] = useState('')
  const [indicadorId, setIndicadorId] = useState('')
  const [form, setForm] = useState({ meta: '', resultado: '', resultadoAcumulado: '', observaciones: '' })
  const [mensaje, setMensaje] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    (async () => {
      const [per, comp, sec] = await Promise.all([getPeriodos(), getComponentes(), getSectores()])
      setPeriodos(per)
      setComponentes(comp)
      setSectores(sec)
      setLoading(false)
    })()
  }, [])

  useEffect(() => {
    (async () => setIndicadores(await getIndicadores({ componenteId, sectorId })))()
  }, [componenteId, sectorId])

  useEffect(() => {
    setMensaje(null)
    if (!indicadorId || !periodoId) { setForm({ meta: '', resultado: '', resultadoAcumulado: '', observaciones: '' }); return }
    (async () => {
      const existente = await getResultado(indicadorId, periodoId)
      setForm({
        meta: existente?.meta_periodo ?? '',
        resultado: existente?.resultado_trimestre ?? '',
        resultadoAcumulado: existente?.resultado_acumulado ?? '',
        observaciones: existente?.observaciones ?? '',
      })
    })()
  }, [indicadorId, periodoId])

  if (loading) return <Loading />

  const periodo = periodos.find((p) => p.id === periodoId)
  const indicador = indicadores.find((i) => i.id === indicadorId)
  const cumplimientoPreview = calcularCumplimiento(Number(form.meta) || null, Number(form.resultado) || null)
  const semaforoPreview = calcularSemaforo(cumplimientoPreview)
  const periodoCerrado = periodo?.estado === 'CERRADO'

  const guardar = async () => {
    const res = await guardarResultado(
      { indicadorId, periodoId, meta: form.meta, resultado: form.resultado, resultadoAcumulado: form.resultadoAcumulado, observaciones: form.observaciones },
      periodo
    )
    if (res.ok) setMensaje({ tipo: 'exito', texto: res.mensaje })
    else setMensaje({ tipo: 'error', texto: res.errores.join(' ') })
  }

  return (
    <div className="page">
      <h1 className="page-title">Carga Trimestral</h1>

      <div className="filters-bar">
        <div className="filter-field">
          <label>AÑO / TRIMESTRE</label>
          <select value={periodoId} onChange={(e) => setPeriodoId(e.target.value)}>
            <option value="">Seleccione...</option>
            {periodos.map((p) => (
              <option key={p.id} value={p.id}>{p.anio} {p.trimestre} — {p.estado}</option>
            ))}
          </select>
        </div>
        <div className="filter-field">
          <label>COMPONENTE</label>
          <select value={componenteId} onChange={(e) => { setComponenteId(e.target.value); setIndicadorId('') }}>
            <option value="">Todos</option>
            {componentes.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </div>
        <div className="filter-field">
          <label>SECTOR</label>
          <select value={sectorId} onChange={(e) => { setSectorId(e.target.value); setIndicadorId('') }}>
            <option value="">Todos</option>
            {sectores.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
          </select>
        </div>
        <div className="filter-field">
          <label>INDICADOR</label>
          <select value={indicadorId} onChange={(e) => setIndicadorId(e.target.value)}>
            <option value="">Seleccione...</option>
            {indicadores.map((i) => <option key={i.id} value={i.id}>{i.nombre_oficial}</option>)}
          </select>
        </div>
      </div>

      {!periodoId || !indicadorId ? (
        <EmptyState texto="Seleccione período e indicador para registrar información." />
      ) : (
        <div className="panel form-panel">
          <div className="form-header">
            <h3>{indicador?.nombre_oficial}</h3>
            <StatusBadge estado={periodo.estado} />
          </div>

          {periodoCerrado && <p className="alert alert-warning">El período seleccionado está cerrado.</p>}

          <div className="form-grid">
            <label>Meta del período
              <input type="number" step="any" value={form.meta} disabled={periodoCerrado}
                onChange={(e) => setForm({ ...form, meta: e.target.value })} />
            </label>
            <label>Resultado del trimestre
              <input type="number" step="any" value={form.resultado} disabled={periodoCerrado}
                onChange={(e) => setForm({ ...form, resultado: e.target.value })} />
            </label>
            <label>Resultado acumulado
              <input type="number" step="any" value={form.resultadoAcumulado} disabled={periodoCerrado}
                onChange={(e) => setForm({ ...form, resultadoAcumulado: e.target.value })} />
            </label>
            <label className="span-2">Observaciones
              <textarea rows={3} value={form.observaciones} disabled={periodoCerrado}
                onChange={(e) => setForm({ ...form, observaciones: e.target.value })} />
            </label>
          </div>

          <div className="calc-preview">
            <span>Cumplimiento calculado: <strong>{formatoPorcentaje(cumplimientoPreview)}</strong></span>
            {semaforoPreview && <StatusBadge estado={semaforoPreview} />}
          </div>

          {mensaje && (
            <p className={`alert ${mensaje.tipo === 'exito' ? 'alert-exito' : 'alert-error'}`}>{mensaje.texto}</p>
          )}

          <button className="btn btn-primary" disabled={periodoCerrado} onClick={guardar}>Guardar</button>
        </div>
      )}
    </div>
  )
}
