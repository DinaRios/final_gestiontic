import { supabase, supabaseConfigurado } from '../config/supabase.js'
import { componentesDemo } from '../datos/datosDemostracion.js'

export async function listarComponentes() {
  if (!supabaseConfigurado) return componentesDemo
  const { data, error } = await supabase.from('componentes').select('*').order('orden')
  if (error) throw error
  return data
}
