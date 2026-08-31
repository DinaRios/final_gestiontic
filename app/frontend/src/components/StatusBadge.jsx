const CONFIG = {
  VERDE: { label: 'Verde', className: 'badge badge-verde' },
  AMARILLO: { label: 'Amarillo', className: 'badge badge-amarillo' },
  ROJO: { label: 'Rojo', className: 'badge badge-rojo' },
  ABIERTO: { label: 'Abierto', className: 'badge badge-abierto' },
  CERRADO: { label: 'Cerrado', className: 'badge badge-cerrado' },
  PENDIENTE: { label: 'Pendiente', className: 'badge badge-pendiente' },
}

export default function StatusBadge({ estado }) {
  const cfg = CONFIG[estado] || { label: estado || 'SD', className: 'badge' }
  return <span className={cfg.className}>{cfg.label}</span>
}
