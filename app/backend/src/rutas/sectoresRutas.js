import { Router } from 'express'
import { listarSectores } from '../servicios/sectoresServicio.js'

export const sectoresRutas = Router()

sectoresRutas.get('/', async (req, res, next) => {
  try { res.json(await listarSectores()) } catch (e) { next(e) }
})
