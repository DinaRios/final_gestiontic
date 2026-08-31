// Lógica de negocio centralizada: cumplimiento, semáforo, variación,
// promedios. Es la ÚNICA fuente de verdad — el frontend NO calcula estos
// valores, solo los muestra. Reutilizar siempre estas funciones.

export function calcularCumplimiento(meta, resultado) {
  if (meta === null || meta === undefined || meta === 0) return null
  if (resultado === null || resultado === undefined || resultado === '') return null
  const valor = (Number(resultado) / Number(meta)) * 100
  return Math.round(valor * 100) / 100
}

export function calcularSemaforo(cumplimiento) {
  if (cumplimiento === null || cumplimiento === undefined || Number.isNaN(cumplimiento)) return null
  if (cumplimiento >= 90) return 'VERDE'
  if (cumplimiento >= 70) return 'AMARILLO'
  return 'ROJO'
}

export function calcularVariacion(valorActual, valorAnterior) {
  if (!valorAnterior || valorActual === null || valorActual === undefined) return null
  const valor = ((valorActual - valorAnterior) / valorAnterior) * 100
  return Math.round(valor * 100) / 100
}

export function calcularPromedio(valores) {
  const numeros = valores.filter((v) => v !== null && v !== undefined && !Number.isNaN(v))
  if (!numeros.length) return null
  return Math.round((numeros.reduce((a, b) => a + b, 0) / numeros.length) * 100) / 100
}

export function calcularTendencia(variacion) {
  if (variacion === null || variacion === undefined) return 'SIN_CAMBIO'
  if (variacion > 0) return 'AUMENTO'
  if (variacion < 0) return 'DISMINUCION'
  return 'SIN_CAMBIO'
}

// Enriquece un registro de resultado con los cálculos derivados.
export function enriquecerResultado(resultado) {
  const cumplimiento = resultado.cumplimiento_porcentaje ?? calcularCumplimiento(resultado.meta_periodo, resultado.resultado_trimestre)
  const estado = resultado.estado_semaforo ?? calcularSemaforo(cumplimiento)
  return { ...resultado, cumplimiento_porcentaje: cumplimiento, estado_semaforo: estado }
}
