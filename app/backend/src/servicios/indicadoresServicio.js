import { supabase, supabaseConfigurado } from '../config/supabase.js'
import { indicadoresDemo } from '../datos/datosDemostracion.js'

export async function listarIndicadores({ componenteId, sectorId } = {}) {
  let lista
  if (!supabaseConfigurado) {
    lista = indicadoresDemo
  } else {
    let consulta = supabase.from('indicadores').select('*').eq('activo', true)
    if (componenteId) consulta = consulta.eq('componente_id', componenteId)
    if (sectorId) consulta = consulta.eq('sector_id', sectorId)
    const { data, error } = await consulta.order('nombre_oficial')
    if (error) throw error
    lista = data
  }
  if (componenteId) lista = lista.filter((i) => i.componente_id === componenteId)
  if (sectorId) lista = lista.filter((i) => i.sector_id === sectorId)
  return lista
}

export async function obtenerIndicadorPorId(id) {
  const lista = await listarIndicadores()
  return lista.find((i) => i.id === id) || null
}
