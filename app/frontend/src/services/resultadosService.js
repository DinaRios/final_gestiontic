import { obtener, enviar } from '../lib/api'

export async function getResultados(filtros = {}) {
  return obtener('/resultados', filtros)
}

export async function getResultado(indicadorId, periodoId) {
  if (!indicadorId || !periodoId) return null
  return obtener(`/resultados/${indicadorId}/${periodoId}`)
}

export async function getHistoricoIndicador(indicadorId) {
  if (!indicadorId) return []
  return obtener(`/resultados/historico/${indicadorId}`)
}

// El backend valida (período cerrado, campos obligatorios, etc.) y
// devuelve { ok, mensaje } o { ok: false, errores: [...] }.
export async function guardarResultado(payload) {
  try {
    const respuesta = await enviar('/resultados', {
      indicadorId: payload.indicadorId,
      periodoId: payload.periodoId,
      meta: payload.meta,
      resultado: payload.resultado,
      resultadoAcumulado: payload.resultadoAcumulado,
      observaciones: payload.observaciones,
    })
    return respuesta
  } catch (error) {
    return { ok: false, errores: [error.message] }
  }
}
