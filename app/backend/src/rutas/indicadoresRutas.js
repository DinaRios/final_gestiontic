import { Router } from 'express'
import { listarIndicadores, obtenerIndicadorPorId } from '../servicios/indicadoresServicio.js'

export const indicadoresRutas = Router()

indicadoresRutas.get('/', async (req, res, next) => {
  try {
    const { componenteId, sectorId } = req.query
    res.json(await listarIndicadores({ componenteId, sectorId }))
  } catch (e) { next(e) }
})

indicadoresRutas.get('/:id', async (req, res, next) => {
  try {
    const indicador = await obtenerIndicadorPorId(req.params.id)
    if (!indicador) return res.status(404).json({ error: 'Indicador no encontrado' })
    res.json(indicador)
  } catch (e) { next(e) }
})
