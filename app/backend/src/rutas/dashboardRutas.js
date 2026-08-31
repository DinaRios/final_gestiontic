import { Router } from 'express'
import { obtenerDatosDashboard } from '../servicios/dashboardServicio.js'

export const dashboardRutas = Router()

// GET /api/dashboard?periodoId=&anio=&trimestre=&componenteId=&sectorId=&indicadorId=
dashboardRutas.get('/', async (req, res, next) => {
  try { res.json(await obtenerDatosDashboard(req.query)) } catch (e) { next(e) }
})
