// Antes este archivo hablaba directo con Supabase. Ahora habla con
// nuestro backend (/api/periodos) — misma firma de funciones, así que
// las páginas que ya lo usan no necesitan cambiar nada.
import { obtener, actualizar } from '../lib/api'

export async function getPeriodos() {
  return obtener('/periodos')
}

export async function getPeriodoActual() {
  return obtener('/periodos/actual')
}

export async function getPeriodoById(id) {
  if (!id) return null
  return obtener(`/periodos/${id}`)
}

export async function getPeriodoAnterior(periodo) {
  if (!periodo?.id) return null
  return obtener(`/periodos/${periodo.id}/anterior`)
}

export async function getMismoTrimestreAnioAnterior(periodo) {
  if (!periodo?.id) return null
  return obtener(`/periodos/${periodo.id}/mismo-trimestre-anio-anterior`)
}

export async function actualizarEstadoPeriodo(id, estado) {
  return actualizar(`/periodos/${id}/estado`, { estado })
}
