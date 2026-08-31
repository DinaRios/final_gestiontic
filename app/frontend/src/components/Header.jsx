import { Menu } from 'lucide-react'
import { formatoFecha } from '../utils/formatos'

export default function Header({ ultimaActualizacion, onMenuClick }) {
  return (
    <header className="app-header">
      <button className="menu-btn" onClick={onMenuClick} aria-label="Abrir menú"><Menu size={22} /></button>
      <div>
        <div className="header-title">GOBERNACIÓN DE ANTIOQUIA</div>
        <div className="header-subtitle">Dirección de Gestión Territorial de las TIC · Dashboard de Gestión TIC</div>
      </div>
      <div className="header-update">
        Última actualización<br />
        <strong>{ultimaActualizacion ? formatoFecha(ultimaActualizacion) : 'SD'}</strong>
      </div>
    </header>
  )
}
