import { Router } from 'express'
import { listarComponentes } from '../servicios/componentesServicio.js'

export const componentesRutas = Router()

componentesRutas.get('/', async (req, res, next) => {
  try { res.json(await listarComponentes()) } catch (e) { next(e) }
})
