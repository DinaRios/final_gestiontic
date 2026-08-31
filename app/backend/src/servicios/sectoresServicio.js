import { supabase, supabaseConfigurado } from '../config/supabase.js'
import { sectoresDemo } from '../datos/datosDemostracion.js'

export async function listarSectores() {
  if (!supabaseConfigurado) return sectoresDemo
  const { data, error } = await supabase.from('sectores').select('*').eq('activo', true).order('nombre')
  if (error) throw error
  return data
}
