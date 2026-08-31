import { calcularPromedio } from './calculos'

// Arma la serie de evolución trimestral para un indicador a partir del
// mapa de resultados devuelto por resultadosService.getHistoricoIndicador().
export function serieEvolucion(historico) {
  return historico
    .slice()
    .sort((a, b) => (a.anio - b.anio) || (a.trimestre.localeCompare(b.trimestre)))
    .map((r) => ({
      periodo: `${r.trimestre} ${r.anio}`,
      resultado: r.resultado_trimestre,
      acumulado: r.resultado_acumulado,
      meta: r.meta_periodo,
      cumplimiento: r.cumplimiento_porcentaje,
    }))
}

// Agrupa resultados por componente y devuelve el cumplimiento promedio de cada uno.
export function cumplimientoPorComponente(resultados, componentes) {
  return componentes.map((c) => {
    const delComponente = resultados.filter((r) => r.componente_id === c.id)
    return {
      nombre: c.nombre,
      cumplimiento: calcularPromedio(delComponente.map((r) => r.cumplimiento_porcentaje)) ?? 0,
    }
  })
}

export function cumplimientoPorSector(resultados, sectores) {
  return sectores.map((s) => {
    const delSector = resultados.filter((r) => r.sector_id === s.id)
    return {
      nombre: s.nombre,
      cumplimiento: calcularPromedio(delSector.map((r) => r.cumplimiento_porcentaje)) ?? 0,
    }
  })
}

export function distribucionSemaforo(resultados) {
  return [
    { nombre: 'Verde', value: resultados.filter((r) => r.estado_semaforo === 'VERDE').length, color: '#018D38' },
    { nombre: 'Amarillo', value: resultados.filter((r) => r.estado_semaforo === 'AMARILLO').length, color: '#F28E18' },
    { nombre: 'Rojo', value: resultados.filter((r) => r.estado_semaforo === 'ROJO').length, color: '#D93025' },
  ]
}
