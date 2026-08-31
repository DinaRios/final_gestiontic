import { supabase, supabaseConfigurado } from '../config/supabase.js'
import { periodosDemo } from '../datos/datosDemostracion.js'

export async function listarPeriodos() {
  if (!supabaseConfigurado) return periodosDemo
  const { data, error } = await supabase.from('periodos').select('*').order('anio').order('trimestre')
  if (error) throw error
  return data
}

export async function obtenerPeriodoActual() {
  const periodos = await listarPeriodos()
  const abierto = periodos.find((p) => p.estado === 'ABIERTO')
  return abierto || periodos[periodos.length - 1]
}

export async function obtenerPeriodoPorId(id) {
  const periodos = await listarPeriodos()
  return periodos.find((p) => p.id === id) || null
}

export async function obtenerPeriodoAnterior(periodoId) {
  const periodos = await listarPeriodos()
  const idx = periodos.findIndex((p) => p.id === periodoId)
  return idx > 0 ? periodos[idx - 1] : null
}

export async function obtenerMismoTrimestreAnioAnterior(periodoId) {
  const periodos = await listarPeriodos()
  const periodo = periodos.find((p) => p.id === periodoId)
  if (!periodo) return null
  return periodos.find((p) => p.anio === periodo.anio - 1 && p.trimestre === periodo.trimestre) || null
}

export async function actualizarEstadoPeriodo(id, estado) {
  if (!supabaseConfigurado) throw new Error('Conecte Supabase para modificar el estado de un período.')
  const { data, error } = await supabase.from('periodos').update({ estado }).eq('id', id).select().single()
  if (error) throw error
  return data
}
