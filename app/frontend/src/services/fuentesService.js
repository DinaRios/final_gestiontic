import { obtener, enviar } from '../lib/api'

export async function getFuentesPorResultado(resultadoId) {
  return obtener(`/fuentes/resultado/${resultadoId}`)
}

// archivo: instancia de File (input type="file"). Se convierte a base64
// porque el backend no procesa multipart/form-data en esta primera versión.
export async function subirSoporte(resultadoId, archivo, fuenteNombre) {
  const datosBase64 = await new Promise((resolve, reject) => {
    const lector = new FileReader()
    lector.onload = () => resolve(lector.result.split(',')[1])
    lector.onerror = reject
    lector.readAsDataURL(archivo)
  })
  return enviar('/fuentes', {
    resultadoId,
    fuenteNombre,
    archivo: { nombre: archivo.name, tipo: archivo.type, datos: datosBase64 },
  })
}
