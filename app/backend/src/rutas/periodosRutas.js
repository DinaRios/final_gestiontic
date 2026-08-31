import { Router } from 'express'
import {
  listarPeriodos, obtenerPeriodoActual, obtenerPeriodoPorId,
  obtenerPeriodoAnterior, obtenerMismoTrimestreAnioAnterior, actualizarEstadoPeriodo,
} from '../servicios/periodosServicio.js'

export const periodosRutas = Router()

periodosRutas.get('/', async (req, res, next) => {
  try { res.json(await listarPeriodos()) } catch (e) { next(e) }
})

periodosRutas.get('/actual', async (req, res, next) => {
  try { res.json(await obtenerPeriodoActual()) } catch (e) { next(e) }
})

periodosRutas.get('/:id', async (req, res, next) => {
  try {
    const periodo = await obtenerPeriodoPorId(req.params.id)
    if (!periodo) return res.status(404).json({ error: 'Período no encontrado' })
    res.json(periodo)
  } catch (e) { next(e) }
})

periodosRutas.get('/:id/anterior', async (req, res, next) => {
  try { res.json(await obtenerPeriodoAnterior(req.params.id)) } catch (e) { next(e) }
})

periodosRutas.get('/:id/mismo-trimestre-anio-anterior', async (req, res, next) => {
  try { res.json(await obtenerMismoTrimestreAnioAnterior(req.params.id)) } catch (e) { next(e) }
})

periodosRutas.patch('/:id/estado', async (req, res, next) => {
  try {
    const { estado } = req.body
    if (!['ABIERTO', 'CERRADO', 'PENDIENTE'].includes(estado)) {
      return res.status(400).json({ error: 'Estado inválido' })
    }
    res.json(await actualizarEstadoPeriodo(req.params.id, estado))
  } catch (e) { next(e) }
})
