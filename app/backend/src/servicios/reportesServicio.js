import { listarResultados } from './resultadosServicio.js'
import { listarComponentes } from './componentesServicio.js'
import { obtenerCumplimientoGeneral } from './dashboardServicio.js'
import { generarInformeWord } from './reporteWordServicio.js'
import { narrativaComponentesDemo, retosGeneralesDemo, financieroDemo } from '../datos/datosDemostracion.js'

const NOMBRE_MES = { T1: 'marzo', T2: 'junio', T3: 'septiembre', T4: 'diciembre' }

// Arma los datos del informe a partir de los filtros y genera el .docx.
// En producción, la narrativa/retos/financiero deberían venir de las
// tablas informe_* de Supabase (ver sql/schema.sql) en vez de los demo.
export async function generarReporteWord(filtros) {
  const anio = Number(filtros.anio)
  const trimestre = filtros.trimestre

  const [resultados, componentes] = await Promise.all([
    listarResultados(filtros),
    listarComponentes(),
  ])

  const componentesFiltrados = componentes.filter(
    (c) => !filtros.componenteId || c.id === filtros.componenteId
  )
  const componentesConContenido = componentesFiltrados.map((c) => ({
    nombre: c.nombre,
    orden: c.orden,
    contenido: narrativaComponentesDemo[c.nombre] || {},
    imagenes: [],
  }))

  const resumenCalc = obtenerCumplimientoGeneral(resultados)

  const buffer = await generarInformeWord({
    periodo: { anio, trimestre, fecha_corte: null },
    general: {
      linea_estrategica: 'LÍNEA ESTRATÉGICA 3 Inversión desde la confianza',
      componente_estrategico: 'COMPONENTE 3.1 Infraestructura para la equidad y la competitividad',
      programa: 'PROGRAMA 3.1.3 Transformación Digital de Antioquia',
    },
    componentes: componentesConContenido,
    retosGenerales: retosGeneralesDemo,
    retosPorComponente: {},
    indicadoresResultado: [],
    indicadoresProducto: resultados,
    financiero: financieroDemo,
    resumen: {
      cumplimiento_general: resumenCalc.cumplimientoGeneral,
      total_indicadores: resumenCalc.totalIndicadores,
      en_verde: resumenCalc.enVerde,
      en_amarillo: resumenCalc.enAmarillo,
      en_rojo: resumenCalc.enRojo,
    },
  })

  const nombreArchivo = `Reporte_Gestion_TIC_${anio}_${trimestre}.docx`
  return { buffer, nombreArchivo }
}
