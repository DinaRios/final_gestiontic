export function formatoPorcentaje(valor, decimales = 2) {
  if (valor === null || valor === undefined || Number.isNaN(valor)) return 'SD'
  return `${Number(valor).toLocaleString('es-CO', { minimumFractionDigits: decimales, maximumFractionDigits: decimales })}%`
}

export function formatoNumero(valor) {
  if (valor === null || valor === undefined || Number.isNaN(valor)) return 'SD'
  return Number(valor).toLocaleString('es-CO')
}

export function formatoMoneda(valor) {
  if (valor === null || valor === undefined || Number.isNaN(valor)) return 'SD'
  return Number(valor).toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })
}
