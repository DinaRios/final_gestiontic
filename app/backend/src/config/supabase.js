// Cliente de Supabase para el BACKEND.
// Aquí sí se usa la SERVICE_ROLE_KEY (llave privada, con permisos totales),
// porque este código corre en el servidor y nunca llega al navegador.
// La llave pública (anon/publishable) es la que se usaba en el frontend
// cuando la app hablaba directo con Supabase; ahora eso ya no es necesario
// porque todo pasa por esta API.
import { createClient } from '@supabase/supabase-js'
import 'dotenv/config'

const url = process.env.SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY

export const supabaseConfigurado = Boolean(url && key)

export const supabase = supabaseConfigurado
  ? createClient(url, key, { auth: { persistSession: false } })
  : null

if (!supabaseConfigurado) {
  console.warn(
    '[aviso] SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY no configurados en .env — ' +
    'la API funcionará con datos de demostración (src/datos/datosDemostracion.js).'
  )
}
