import 'dotenv/config'
import express from 'express'
import cors from 'cors'

import { periodosRutas } from './rutas/periodosRutas.js'
import { componentesRutas } from './rutas/componentesRutas.js'
import { sectoresRutas } from './rutas/sectoresRutas.js'
import { indicadoresRutas } from './rutas/indicadoresRutas.js'
import { resultadosRutas } from './rutas/resultadosRutas.js'
import { dashboardRutas } from './rutas/dashboardRutas.js'
import { reportesRutas } from './rutas/reportesRutas.js'
import { fuentesRutas } from './rutas/fuentesRutas.js'
import { supabaseConfigurado } from './config/supabase.js'

const app = express()

app.use(cors({ origin: process.env.ORIGEN_PERMITIDO || 'http://localhost:5173' }))
app.use(express.json())

// Registro simple de peticiones (útil mientras desarrollas)
app.use((req, res, next) => {
  console.log(`${req.method} ${req.originalUrl}`)
  next()
})

app.get('/api/salud', (req, res) => {
  res.json({ ok: true, supabaseConfigurado, hora: new Date().toISOString() })
})

app.use('/api/periodos', periodosRutas)
app.use('/api/componentes', componentesRutas)
app.use('/api/sectores', sectoresRutas)
app.use('/api/indicadores', indicadoresRutas)
app.use('/api/resultados', resultadosRutas)
app.use('/api/dashboard', dashboardRutas)
app.use('/api/reportes', reportesRutas)
app.use('/api/fuentes', fuentesRutas)

// Manejador de errores centralizado — toda ruta que haga next(error) cae aquí
app.use((error, req, res, next) => {
  console.error(error)
  res.status(500).json({ error: error.message || 'Error interno del servidor' })
})

const puerto = process.env.PUERTO || 4000
app.listen(puerto, () => {
  console.log(`API de Gestión TIC escuchando en http://localhost:${puerto}`)
  console.log(supabaseConfigurado ? 'Conectado a Supabase.' : 'Modo demostración (sin Supabase configurado).')
})
