import { useEffect, useState } from 'react'
import { FileDown } from 'lucide-react'
import Filters from '../components/Filters'
import Loading from '../components/Loading'
import { getPeriodos } from '../services/periodosService'
import { getComponentes } from '../services/componentesService'
import { getSectores } from '../services/sectoresService'
import { descargarArchivo } from '../lib/api'

const TRIMESTRES = ['T1', 'T2', 'T3', 'T4']

export default function Reportes() {
  const [loading, setLoading] = useState(true)
  const [generando, setGenerando] = useState(false)
  const [error, setError] = useState(null)
  const [componentes, setComponentes] = useState([])
  const [sectores, setSectores] = useState([])
  const [periodos, setPeriodos] = useState([])
  const [anios, setAnios] = useState([])
  const [filtros, setFiltros] = useState({})

  useEffect(() => {
    (async () => {
      const [comp, sec, per] = await Promise.all([getComponentes(), getSectores(), getPeriodos()])
      setComponentes(comp); setSectores(sec); setPeriodos(per)
      setAnios([...new Set(per.map((p) => p.anio))].sort())
      const abierto = per.find((p) => p.estado === 'ABIERTO') || per[per.length - 1]
      setFiltros({ anio: abierto.anio, trimestre: abierto.trimestre })
      setLoading(false)
    })()
  }, [])

  // El backend arma todo el documento (narrativa, tablas, resumen
  // ejecutivo, financiero) a partir de estos filtros — el frontend solo
  // dispara la descarga.
  const generar = async () => {
    setGenerando(true)
    setError(null)
    try {
      const { blob, nombreArchivo } = await descargarArchivo('/reportes/word', {
        anio: filtros.anio,
        trimestre: filtros.trimestre,
        componenteId: filtros.componenteId,
        sectorId: filtros.sectorId,
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = nombreArchivo
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch (e) {
      setError(e.message)
    } finally {
      setGenerando(false)
    }
  }

  if (loading) return <Loading />

  return (
    <div className="page">
      <h1 className="page-title">Reportes</h1>
      <p className="muted">El Word se genera en el servidor únicamente con la información correspondiente a los filtros seleccionados.</p>

      <Filters
        anios={anios} trimestres={TRIMESTRES} componentes={componentes} sectores={sectores}
        value={filtros} onChange={setFiltros}
        onApply={() => {}}
        onClear={() => setFiltros({})}
      />

      <div className="panel" style={{ textAlign: 'center', padding: 40 }}>
        <button className="btn btn-primary btn-lg" onClick={generar} disabled={generando}>
          <FileDown size={18} style={{ marginRight: 8 }} />
          {generando ? 'Generando...' : 'Generar reporte Word'}
        </button>
        {error && <p className="alert alert-error" style={{ marginTop: 16, maxWidth: 420, marginInline: 'auto' }}>{error}</p>}
      </div>
    </div>
  )
}
