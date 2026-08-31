// Cliente HTTP hacia el backend. Es el ÚNICO lugar del frontend que sabe
// la URL de la API — si cambia el backend (puerto, dominio en producción),
// solo se toca VITE_API_URL en el .env.
const URL_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

async function manejarRespuesta(respuesta) {
  if (!respuesta.ok) {
    let mensaje = `Error ${respuesta.status}`
    try {
      const cuerpo = await respuesta.json()
      mensaje = cuerpo.error || mensaje
    } catch { /* la respuesta no traía JSON */ }
    throw new Error(mensaje)
  }
  return respuesta.json()
}

function construirQuery(parametros = {}) {
  const busqueda = new URLSearchParams()
  Object.entries(parametros).forEach(([clave, valor]) => {
    if (valor !== undefined && valor !== null && valor !== '') busqueda.set(clave, valor)
  })
  const texto = busqueda.toString()
  return texto ? `?${texto}` : ''
}

export async function obtener(ruta, parametros) {
  const respuesta = await fetch(`${URL_BASE}${ruta}${construirQuery(parametros)}`)
  return manejarRespuesta(respuesta)
}

export async function enviar(ruta, cuerpo) {
  const respuesta = await fetch(`${URL_BASE}${ruta}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cuerpo),
  })
  return manejarRespuesta(respuesta)
}

export async function actualizar(ruta, cuerpo) {
  const respuesta = await fetch(`${URL_BASE}${ruta}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cuerpo),
  })
  return manejarRespuesta(respuesta)
}

// Para descargas de archivos (el reporte Word) — no se parsea como JSON.
export async function descargarArchivo(ruta, cuerpo) {
  const respuesta = await fetch(`${URL_BASE}${ruta}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cuerpo),
  })
  if (!respuesta.ok) {
    let mensaje = `Error ${respuesta.status}`
    try { mensaje = (await respuesta.json()).error || mensaje } catch { /* sin cuerpo JSON */ }
    throw new Error(mensaje)
  }
  const disposicion = respuesta.headers.get('Content-Disposition') || ''
  const coincidencia = disposicion.match(/filename="?([^"]+)"?/)
  const nombreArchivo = coincidencia ? coincidencia[1] : 'reporte.docx'
  const blob = await respuesta.blob()
  return { blob, nombreArchivo }
}
