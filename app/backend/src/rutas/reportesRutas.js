import { Router } from 'express'
import { generarReporteWord } from '../servicios/reportesServicio.js'

export const reportesRutas = Router()

// POST /api/reportes/word  { anio, trimestre, componenteId?, sectorId? }
reportesRutas.post('/word', async (req, res, next) => {
  try {
    const { anio, trimestre } = req.body
    if (!anio || !trimestre) {
      return res.status(400).json({ error: 'anio y trimestre son obligatorios' })
    }
    const { buffer, nombreArchivo } = await generarReporteWord(req.body)
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
    res.setHeader('Content-Disposition', `attachment; filename="${nombreArchivo}"`)
    res.send(buffer)
  } catch (e) { next(e) }
})
