export function formatoPorcentaje(valor, decimales = 2) {
  if (valor === null || valor === undefined || Number.isNaN(valor)) return 'SD'
  return `${Number(valor).toLocaleString('es-CO', { minimumFractionDigits: decimales, maximumFractionDigits: decimales })} %`
}

export function formatoNumero(valor) {
  if (valor === null || valor === undefined || Number.isNaN(valor)) return 'SD'
  return Number(valor).toLocaleString('es-CO')
}

export function formatoMoneda(valor) {
  if (valor === null || valor === undefined || Number.isNaN(valor)) return 'SD'
  return Number(valor).toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })
}

export function formatoFecha(fecha) {
  if (!fecha) return 'SD'
  const d = typeof fecha === 'string' ? new Date(fecha) : fecha
  if (Number.isNaN(d.getTime())) return 'SD'
  return d.toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export function formatoValorPorTipo(valor, tipo) {
  if (tipo === 'porcentaje') return formatoPorcentaje(valor)
  if (tipo === 'monetario') return formatoMoneda(valor)
  if (tipo === 'si_no') return valor ? 'Sí' : 'No'
  return formatoNumero(valor)
}
