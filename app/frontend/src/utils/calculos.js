// Lógica centralizada de negocio: cumplimiento, semáforo, variación, promedios.
// Reutilizar SIEMPRE estas funciones — no duplicar fórmulas en componentes.

export function calcularCumplimiento(meta, resultado) {
  if (meta === null || meta === undefined || meta === 0) return null
  if (resultado === null || resultado === undefined || resultado === '') return null
  const val = (Number(resultado) / Number(meta)) * 100
  return Math.round(val * 100) / 100
}

export function calcularSemaforo(cumplimiento) {
  if (cumplimiento === null || cumplimiento === undefined || Number.isNaN(cumplimiento)) return null
  if (cumplimiento >= 90) return 'VERDE'
  if (cumplimiento >= 70) return 'AMARILLO'
  return 'ROJO'
}

export function calcularVariacion(valorActual, valorAnterior) {
  if (!valorAnterior || valorActual === null || valorActual === undefined) return null
  const val = ((valorActual - valorAnterior) / valorAnterior) * 100
  return Math.round(val * 100) / 100
}

export function calcularPromedio(valores) {
  const nums = valores.filter((v) => v !== null && v !== undefined && !Number.isNaN(v))
  if (!nums.length) return null
  return Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 100) / 100
}

export function calcularTendencia(variacion) {
  if (variacion === null || variacion === undefined) return 'SIN_CAMBIO'
  if (variacion > 0) return 'AUMENTO'
  if (variacion < 0) return 'DISMINUCION'
  return 'SIN_CAMBIO'
}

export const SEMAFORO_COLOR = {
  VERDE: '#018D38',
  AMARILLO: '#F28E18',
  ROJO: '#D93025',
}

export const SEMAFORO_EMOJI = {
  VERDE: '🟢',
  AMARILLO: '🟡',
  ROJO: '🔴',
}

// Enriquecer un registro de resultado con los cálculos derivados
// (útil para armar filas de tabla / tarjetas a partir de datos crudos).
export function enriquecerResultado(resultado) {
  const cumplimiento = resultado.cumplimiento_porcentaje ?? calcularCumplimiento(resultado.meta_periodo, resultado.resultado_trimestre)
  const estado = resultado.estado_semaforo ?? calcularSemaforo(cumplimiento)
  return { ...resultado, cumplimiento_porcentaje: cumplimiento, estado_semaforo: estado }
}
