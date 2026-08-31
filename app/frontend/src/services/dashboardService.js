import { obtener } from '../lib/api'

// El backend ya devuelve todo agregado (kpi, porComponente, porSector,
// distribucion, resultados) — el frontend solo pinta.
export async function getDashboardData(filtros = {}) {
  return obtener('/dashboard', filtros)
}

export function getCumplimientoGeneral(resultados) {
  // Se mantiene por compatibilidad con App.jsx (última actualización en el
  // header): es puro, no necesita red — el backend ya hace el cálculo
  // pesado (kpi, promedios) dentro de /dashboard.
  const conFecha = resultados.filter((r) => r.actualizado_el)
  if (!conFecha.length) return { ultimaActualizacion: null }
  const masReciente = conFecha.reduce((a, b) => (new Date(a.actualizado_el) > new Date(b.actualizado_el) ? a : b))
  return { ultimaActualizacion: new Date(masReciente.actualizado_el) }
}
