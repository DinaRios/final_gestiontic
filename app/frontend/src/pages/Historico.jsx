import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Filters from '../components/Filters'
import DataTable from '../components/DataTable'
import StatusBadge from '../components/StatusBadge'
import Loading from '../components/Loading'
import EmptyState from '../components/EmptyState'
import { getResultados } from '../services/resultadosService'
import { getComponentes } from '../services/componentesService'
import { getSectores } from '../services/sectoresService'
import { getPeriodos } from '../services/periodosService'
import { formatoPorcentaje, formatoNumero } from '../utils/formatos'

const TRIMESTRES = ['T1', 'T2', 'T3', 'T4']

export default function Historico() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [componentes, setComponentes] = useState([])
  const [sectores, setSectores] = useState([])
  const [anios, setAnios] = useState([])
  const [filtros, setFiltros] = useState({})
  const [rows, setRows] = useState([])

  useEffect(() => {
    (async () => {
      const [comp, sec, per] = await Promise.all([getComponentes(), getSectores(), getPeriodos()])
      setComponentes(comp); setSectores(sec)
      setAnios([...new Set(per.map((p) => p.anio))].sort())
      await cargar({})
    })()
  }, []) // eslint-disable-line

  const cargar = async (f) => {
    setLoading(true)
    setRows(await getResultados(f))
    setLoading(false)
  }

  const columns = [
    { key: 'nombre_oficial', label: 'Indicador' },
    { key: 'componente_nombre', label: 'Componente' },
    { key: 'sector_nombre', label: 'Sector' },
    { key: 'trimestre', label: 'Período', render: (r) => `${r.trimestre} ${r.anio}` },
    { key: 'meta_periodo', label: 'Meta', render: (r) => formatoNumero(r.meta_periodo) },
    { key: 'resultado_trimestre', label: 'Resultado', render: (r) => formatoNumero(r.resultado_trimestre) },
    { key: 'cumplimiento_porcentaje', label: 'Cumplimiento', render: (r) => formatoPorcentaje(r.cumplimiento_porcentaje) },
    { key: 'estado_semaforo', label: 'Estado', render: (r) => <StatusBadge estado={r.estado_semaforo} /> },
    { key: 'variacion_trimestral', label: 'Variación', render: (r) => r.variacion_trimestral !== undefined && r.variacion_trimestral !== null ? formatoPorcentaje(r.variacion_trimestral) : 'SD' },
  ]

  return (
    <div className="page">
      <h1 className="page-title">Histórico</h1>
      <Filters
        anios={anios} trimestres={TRIMESTRES} componentes={componentes} sectores={sectores}
        value={filtros} onChange={setFiltros}
        onApply={() => cargar(filtros)}
        onClear={() => { setFiltros({}); cargar({}) }}
      />
      {loading ? <Loading /> : rows.length ? (
        <DataTable columns={columns} rows={rows} searchPlaceholder="Buscar indicador..."
          onRowClick={(r) => navigate(`/indicador/${r.indicador_id}`)} />
      ) : <EmptyState />}
    </div>
  )
}
