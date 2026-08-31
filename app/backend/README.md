# Backend — Gestión TIC (API)

API REST en Node.js + Express. No sirve HTML — solo JSON (y el archivo
.docx del reporte). El frontend (carpeta `../frontend`) es quien la
consume.

## Instalación

```bash
npm install
cp .env.example .env      # y complete SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY
npm run dev                # http://localhost:4000
```

Sin `.env` configurado, la API funciona igual con datos de demostración
(`src/datos/datosDemostracion.js`) — ideal para probar sin credenciales.

## Endpoints principales

| Método | Ruta | Para qué |
|---|---|---|
| GET | `/api/salud` | Verificar que la API está viva y si Supabase está conectado |
| GET | `/api/periodos` | Listar todos los periodos (año/trimestre/estado) |
| GET | `/api/periodos/actual` | El periodo abierto actual |
| PATCH | `/api/periodos/:id/estado` | Abrir/cerrar un periodo |
| GET | `/api/componentes` | Los 4 componentes estratégicos |
| GET | `/api/sectores` | Sectores activos |
| GET | `/api/indicadores?componenteId&sectorId` | Catálogo de indicadores |
| GET | `/api/resultados?periodoId&anio&trimestre&...` | Resultados filtrados |
| GET | `/api/resultados/historico/:indicadorId` | Histórico de un indicador |
| POST | `/api/resultados` | Guardar/actualizar un resultado (valida periodo cerrado, campos, etc.) |
| GET | `/api/dashboard?...` | Todo lo agregado para el Dashboard (KPI, por componente, por sector, distribución) |
| POST | `/api/reportes/word` | Genera y descarga el `.docx` con la plantilla institucional |
| GET/POST | `/api/fuentes` | Soportes/evidencias por resultado (Supabase Storage) |

## Dónde tocar qué

- **Cambiar una regla de negocio** (ej. el umbral del semáforo) →
  `src/utilidades/calculos.js`. Se usa en todos lados desde ahí.
- **Cambiar una validación de la carga trimestral** →
  `src/utilidades/validaciones.js`.
- **Agregar un campo a un indicador/resultado** → el `servicio`
  correspondiente en `src/servicios/`, más la tabla en `sql/schema.sql`.
- **Cambiar el contenido/diseño del Word** →
  `src/servicios/reporteWordServicio.js` (estructura del documento) y
  `src/servicios/reportesServicio.js` (qué datos se le pasan).
- **Agregar un endpoint nuevo** → crear el archivo en `src/rutas/`,
  registrarlo en `src/servidor.js`.
