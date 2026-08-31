import { listarResultados } from './resultadosServicio.js'
import { listarComponentes } from './componentesServicio.js'
import { listarSectores } from './sectoresServicio.js'
import { calcularPromedio } from '../utilidades/calculos.js'

export async function obtenerDatosDashboard(filtros = {}) {
  const [resultados, componentes, sectores] = await Promise.all([
    listarResultados(filtros),
    listarComponentes(),
    listarSectores(),
  ])

  return {
    resultados,
    componentes,
    sectores,
    kpi: obtenerCumplimientoGeneral(resultados),
    porComponente: cumplimientoPorComponente(resultados, componentes),
    porSector: cumplimientoPorSector(resultados, sectores),
    distribucion: distribucionSemaforo(resultados),
  }
}

export function obtenerCumplimientoGeneral(resultados) {
  const total = resultados.length
  const enVerde = resultados.filter((r) => r.estado_semaforo === 'VERDE').length
  const enAmarillo = resultados.filter((r) => r.estado_semaforo === 'AMARILLO').length
  const enRojo = resultados.filter((r) => r.estado_semaforo === 'ROJO').length
  const ultimaActualizacionMs = resultados.reduce((max, r) => {
    const t = r.actualizado_el ? new Date(r.actualizado_el).getTime() : 0
    return t > max ? t : max
  }, 0)

  return {
    cumplimientoGeneral: calcularPromedio(resultados.map((r) => r.cumplimiento_porcentaje)),
    totalIndicadores: total,
    enVerde,
    enAmarillo,
    enRojo,
    ultimaActualizacion: ultimaActualizacionMs ? new Date(ultimaActualizacionMs).toISOString() : null,
  }
}

function cumplimientoPorComponente(resultados, componentes) {
  return componentes.map((c) => {
    const delComponente = resultados.filter((r) => r.componente_id === c.id)
    return { nombre: c.nombre, cumplimiento: calcularPromedio(delComponente.map((r) => r.cumplimiento_porcentaje)) ?? 0 }
  })
}

function cumplimientoPorSector(resultados, sectores) {
  return sectores.map((s) => {
    const delSector = resultados.filter((r) => r.sector_id === s.id)
    return { nombre: s.nombre, cumplimiento: calcularPromedio(delSector.map((r) => r.cumplimiento_porcentaje)) ?? 0 }
  })
}

function distribucionSemaforo(resultados) {
  return [
    { nombre: 'Verde', value: resultados.filter((r) => r.estado_semaforo === 'VERDE').length, color: '#018D38' },
    { nombre: 'Amarillo', value: resultados.filter((r) => r.estado_semaforo === 'AMARILLO').length, color: '#F28E18' },
    { nombre: 'Rojo', value: resultados.filter((r) => r.estado_semaforo === 'ROJO').length, color: '#D93025' },
  ]
}
