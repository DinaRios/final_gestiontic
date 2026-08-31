import { supabase, supabaseConfigurado } from '../config/supabase.js'
import { resultadosDemo, indicadoresDemo, componentesDemo, sectoresDemo, periodosDemo } from '../datos/datosDemostracion.js'
import { calcularCumplimiento, calcularSemaforo, enriquecerResultado } from '../utilidades/calculos.js'
import { validarCargaResultado, mensajeExito } from '../utilidades/validaciones.js'
import { obtenerPeriodoPorId } from './periodosServicio.js'

// -------------------------------------------------------------- demo --
function resultadosDemoCompletos() {
  const filas = []
  for (const periodo of periodosDemo) {
    const porIndicador = resultadosDemo[periodo.id]
    if (!porIndicador) continue
    for (const indicador of indicadoresDemo) {
      const r = porIndicador[indicador.id]
      if (!r) continue
      const componente = componentesDemo.find((c) => c.id === indicador.componente_id)
      const sector = sectoresDemo.find((s) => s.id === indicador.sector_id)
      const cumplimiento = calcularCumplimiento(r.meta_periodo, r.resultado_trimestre)
      filas.push({
        id: `${indicador.id}__${periodo.id}`,
        indicador_id: indicador.id,
        periodo_id: periodo.id,
        anio: periodo.anio,
        trimestre: periodo.trimestre,
        periodo_estado: periodo.estado,
        nombre_oficial: indicador.nombre_oficial,
        unidad: indicador.unidad,
        tipo_indicador: indicador.tipo_indicador,
        forma_calculo: indicador.forma_calculo,
        categoria_plan: indicador.categoria_plan,
        meta_anual: indicador.meta_anual,
        meta_cuatrienal: indicador.meta_cuatrienal,
        responsable: indicador.responsable,
        componente_id: componente?.id,
        componente_nombre: componente?.nombre,
        sector_id: sector?.id,
        sector_nombre: sector?.nombre,
        meta_periodo: r.meta_periodo,
        resultado_trimestre: r.resultado_trimestre,
        resultado_acumulado: r.resultado_acumulado,
        cumplimiento_porcentaje: cumplimiento,
        estado_semaforo: calcularSemaforo(cumplimiento),
        observaciones: r.observaciones || '',
        actualizado_el: null,
      })
    }
  }
  return filas
}

// ---------------------------------------------------------- consultas --

export async function listarResultados(filtros = {}) {
  let filas
  if (!supabaseConfigurado) {
    filas = resultadosDemoCompletos()
  } else {
    let consulta = supabase.from('vw_resultados_completos').select('*')
    if (filtros.periodoId) consulta = consulta.eq('periodo_id', filtros.periodoId)
    if (filtros.anio) consulta = consulta.eq('anio', filtros.anio)
    if (filtros.trimestre) consulta = consulta.eq('trimestre', filtros.trimestre)
    if (filtros.componenteId) consulta = consulta.eq('componente_id', filtros.componenteId)
    if (filtros.sectorId) consulta = consulta.eq('sector_id', filtros.sectorId)
    if (filtros.indicadorId) consulta = consulta.eq('indicador_id', filtros.indicadorId)
    const { data, error } = await consulta
    if (error) throw error
    return data.map(enriquecerResultado)
  }

  if (filtros.periodoId) filas = filas.filter((r) => r.periodo_id === filtros.periodoId)
  if (filtros.anio) filas = filas.filter((r) => r.anio === Number(filtros.anio))
  if (filtros.trimestre) filas = filas.filter((r) => r.trimestre === filtros.trimestre)
  if (filtros.componenteId) filas = filas.filter((r) => r.componente_id === filtros.componenteId)
  if (filtros.sectorId) filas = filas.filter((r) => r.sector_id === filtros.sectorId)
  if (filtros.indicadorId) filas = filas.filter((r) => r.indicador_id === filtros.indicadorId)
  return filas
}

export async function obtenerResultado(indicadorId, periodoId) {
  const lista = await listarResultados({})
  return lista.find((r) => r.indicador_id === indicadorId && r.periodo_id === periodoId) || null
}

export async function obtenerHistoricoIndicador(indicadorId) {
  const lista = await listarResultados({})
  return lista.filter((r) => r.indicador_id === indicadorId)
}

// ---------------------------------------------------------- escritura --

export async function guardarResultado(payload) {
  const { indicadorId, periodoId, meta, resultado, resultadoAcumulado, observaciones, usuarioNombre } = payload

  const periodo = await obtenerPeriodoPorId(periodoId)
  const existente = await obtenerResultado(indicadorId, periodoId)

  const { valido, errores } = validarCargaResultado({ indicadorId, periodoId, meta, resultado, periodo })
  if (!valido) return { ok: false, errores }

  if (!supabaseConfigurado) {
    return { ok: true, mensaje: mensajeExito() + ' (modo demostración: no se persiste en base de datos)', yaExistia: Boolean(existente) }
  }

  const registro = {
    indicador_id: indicadorId,
    periodo_id: periodoId,
    meta_periodo: Number(meta),
    resultado_trimestre: Number(resultado),
    resultado_acumulado: resultadoAcumulado !== undefined && resultadoAcumulado !== '' ? Number(resultadoAcumulado) : null,
    observaciones: observaciones || null,
    usuario_nombre: usuarioNombre || null,
  }

  const { error } = await supabase.from('resultados').upsert(registro, { onConflict: 'indicador_id,periodo_id' })
  if (error) return { ok: false, errores: [error.message] }
  return { ok: true, mensaje: mensajeExito(), yaExistia: Boolean(existente) }
}
