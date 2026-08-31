import { Router } from 'express'
import {
  listarResultados, obtenerResultado, obtenerHistoricoIndicador, guardarResultado,
} from '../servicios/resultadosServicio.js'

export const resultadosRutas = Router()

// GET /api/resultados?periodoId=&anio=&trimestre=&componenteId=&sectorId=&indicadorId=
resultadosRutas.get('/', async (req, res, next) => {
  try { res.json(await listarResultados(req.query)) } catch (e) { next(e) }
})

resultadosRutas.get('/historico/:indicadorId', async (req, res, next) => {
  try { res.json(await obtenerHistoricoIndicador(req.params.indicadorId)) } catch (e) { next(e) }
})

resultadosRutas.get('/:indicadorId/:periodoId', async (req, res, next) => {
  try {
    const resultado = await obtenerResultado(req.params.indicadorId, req.params.periodoId)
    res.json(resultado) // null si no existe — el frontend lo interpreta como "sin datos aún"
  } catch (e) { next(e) }
})

// POST /api/resultados  { indicadorId, periodoId, meta, resultado, resultadoAcumulado, observaciones }
resultadosRutas.post('/', async (req, res, next) => {
  try {
    const respuesta = await guardarResultado(req.body)
    if (!respuesta.ok) return res.status(400).json(respuesta)
    res.json(respuesta)
  } catch (e) { next(e) }
})
