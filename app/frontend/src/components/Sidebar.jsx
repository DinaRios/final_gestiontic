import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Upload, ListChecks, History, GitCompare, FileText, X } from 'lucide-react'

const linkClass = ({ isActive }) => 'sidebar-link' + (isActive ? ' active' : '')

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && <div className="sidebar-overlay" onClick={onClose} />}
      <aside className={'sidebar' + (open ? ' open' : '')}>
        <div className="sidebar-close" onClick={onClose}><X size={20} /></div>

        <NavLink to="/dashboard" className={linkClass} onClick={onClose}>
          <LayoutDashboard size={18} /> Dashboard
        </NavLink>

        <div className="sidebar-group">GESTIÓN</div>
        <NavLink to="/carga-trimestral" className={linkClass} onClick={onClose}>
          <Upload size={18} /> Carga Trimestral
        </NavLink>
        <NavLink to="/indicadores" className={linkClass} onClick={onClose}>
          <ListChecks size={18} /> Indicadores
        </NavLink>
        <NavLink to="/historico" className={linkClass} onClick={onClose}>
          <History size={18} /> Histórico
        </NavLink>

        <div className="sidebar-group">ANÁLISIS</div>
        <NavLink to="/comparacion" className={linkClass} onClick={onClose}>
          <GitCompare size={18} /> Comparación
        </NavLink>
        <NavLink to="/reportes" className={linkClass} onClick={onClose}>
          <FileText size={18} /> Reportes
        </NavLink>
      </aside>
    </>
  )
}
