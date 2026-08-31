import { useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import Dashboard from './pages/Dashboard'
import CargaTrimestral from './pages/CargaTrimestral'
import Historico from './pages/Historico'
import Indicadores from './pages/Indicadores'
import IndicadorDetalle from './pages/IndicadorDetalle'
import Comparacion from './pages/Comparacion'
import Reportes from './pages/Reportes'
import { getCumplimientoGeneral } from './services/dashboardService'
import { getResultados } from './services/resultadosService'

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [ultimaActualizacion, setUltimaActualizacion] = useState(null)

  useEffect(() => {
    (async () => {
      const resultados = await getResultados({})
      setUltimaActualizacion(getCumplimientoGeneral(resultados).ultimaActualizacion)
    })()
  }, [])

  return (
    <div className="app-shell">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="app-main">
        <Header ultimaActualizacion={ultimaActualizacion} onMenuClick={() => setSidebarOpen(true)} />
        <div className="app-content">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/carga-trimestral" element={<CargaTrimestral />} />
            <Route path="/historico" element={<Historico />} />
            <Route path="/indicadores" element={<Indicadores />} />
            <Route path="/indicador/:id" element={<IndicadorDetalle />} />
            <Route path="/comparacion" element={<Comparacion />} />
            <Route path="/reportes" element={<Reportes />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </div>
    </div>
  )
}
