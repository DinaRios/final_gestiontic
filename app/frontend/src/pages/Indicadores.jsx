import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import DataTable from '../components/DataTable'
import Loading from '../components/Loading'
import { getIndicadores } from '../services/indicadoresService'
import { getComponentes } from '../services/componentesService'
import { getSectores } from '../services/sectoresService'
import { formatoNumero } from '../utils/formatos'

export default function Indicadores() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [indicadores, setIndicadores] = useState([])
  const [componentes, setComponentes] = useState([])
  const [sectores, setSectores] = useState([])

  useEffect(() => {
    (async () => {
      const [ind, comp, sec] = await Promise.all([getIndicadores(), getComponentes(), getSectores()])
      setIndicadores(ind); setComponentes(comp); setSectores(sec)
      setLoading(false)
    })()
  }, [])

  if (loading) return <Loading />

  const nombreComponente = (id) => componentes.find((c) => c.id === id)?.nombre || 'SD'
  const nombreSector = (id) => sectores.find((s) => s.id === id)?.nombre || 'SD'

  const columns = [
    { key: 'nombre_oficial', label: 'Nombre' },
    { key: 'componente_id', label: 'Componente', render: (r) => nombreComponente(r.componente_id) },
    { key: 'sector_id', label: 'Sector', render: (r) => nombreSector(r.sector_id) },
    { key: 'unidad', label: 'Unidad' },
    { key: 'tipo_indicador', label: 'Tipo' },
    { key: 'meta_anual', label: 'Meta anual', render: (r) => formatoNumero(r.meta_anual) },
    { key: 'responsable', label: 'Responsable' },
    { key: 'activo', label: 'Estado', render: (r) => (r.activo ? 'Activo' : 'Inactivo') },
  ]

  return (
    <div className="page">
      <h1 className="page-title">Indicadores</h1>
      <DataTable columns={columns} rows={indicadores} searchPlaceholder="Buscar indicador..."
        onRowClick={(r) => navigate(`/indicador/${r.id}`)} />
    </div>
  )
}
