import { supabase, supabaseConfigurado } from '../config/supabase.js'

export async function listarFuentesPorResultado(resultadoId) {
  if (!supabaseConfigurado) return []
  const { data, error } = await supabase.from('fuentes').select('*').eq('resultado_id', resultadoId)
  if (error) throw error
  return data
}

// archivoBase64: { nombre, tipo, datos } — datos en base64 (sin el prefijo data:...)
export async function subirSoporte(resultadoId, archivoBase64, fuenteNombre) {
  if (!supabaseConfigurado) throw new Error('Conecte Supabase Storage para subir soportes.')
  const ruta = `resultados/${resultadoId}/${Date.now()}_${archivoBase64.nombre}`
  const buffer = Buffer.from(archivoBase64.datos, 'base64')
  const { error: errorSubida } = await supabase.storage.from('soportes').upload(ruta, buffer, { contentType: archivoBase64.tipo })
  if (errorSubida) throw errorSubida

  const { data, error } = await supabase
    .from('fuentes')
    .insert({ resultado_id: resultadoId, nombre_documento: archivoBase64.nombre, url_documento: ruta, fuente_nombre: fuenteNombre })
    .select()
    .single()
  if (error) throw error
  return data
}
