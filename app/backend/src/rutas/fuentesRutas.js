import { Router } from 'express'
import { listarFuentesPorResultado, subirSoporte } from '../servicios/fuentesServicio.js'

export const fuentesRutas = Router()

fuentesRutas.get('/resultado/:resultadoId', async (req, res, next) => {
  try { res.json(await listarFuentesPorResultado(req.params.resultadoId)) } catch (e) { next(e) }
})

// POST /api/fuentes  { resultadoId, fuenteNombre, archivo: { nombre, tipo, datos(base64) } }
fuentesRutas.post('/', async (req, res, next) => {
  try {
    const { resultadoId, fuenteNombre, archivo } = req.body
    res.json(await subirSoporte(resultadoId, archivo, fuenteNombre))
  } catch (e) { next(e) }
})
