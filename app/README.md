# Dashboard de Gestión TIC — Gobernación de Antioquia

Proyecto separado en dos partes independientes:

```
backend/    API en Node.js + Express (habla con Supabase)
frontend/   Aplicación React + Vite (solo consume la API)
```

Cada carpeta tiene su propio `package.json`, su propio `.env` y se
instala/corre por separado. Así puedes modificar la lógica de negocio
(backend) sin tocar la interfaz (frontend), y viceversa.

## Arranque rápido (sin Supabase, con datos de demostración)

```bash
# Terminal 1 — backend
cd backend
npm install
npm run dev          # http://localhost:4000

# Terminal 2 — frontend
cd frontend
npm install
npm run dev           # http://localhost:5173
```

Con eso ya puedes navegar toda la app (Dashboard, Carga Trimestral,
Histórico, Indicadores, Comparación, Reportes) usando datos de ejemplo —
no necesitas Supabase para probarla.

## Conectar Supabase de verdad

1. Crea el proyecto en supabase.com.
2. En el SQL Editor, ejecuta `backend/sql/schema.sql` una sola vez (crea
   tablas, triggers, vistas, RLS abierta y datos semilla).
3. En `backend/.env` (copia `backend/.env.example`), pon `SUPABASE_URL`
   y `SUPABASE_SERVICE_ROLE_KEY` (la llave privada — el backend es el
   único que la usa, nunca el navegador).
4. Reinicia `npm run dev` en el backend. Todos los `servicios/` dejan de
   usar los datos de demostración automáticamente.

El frontend no necesita saber nada de Supabase — solo habla con la API
(`frontend/.env` → `VITE_API_URL`).

## ¿Por qué separado así?

- **backend/**: toda la lógica de negocio (cálculo de cumplimiento,
  semáforo, validaciones, generación del Word) vive en un solo lugar y
  es la única fuente de verdad. La llave de Supabase nunca se expone al
  navegador.
- **frontend/**: solo interfaz — pide datos a la API y los pinta. Si
  mañana quieres una app de escritorio o móvil, puede consumir la misma
  API sin duplicar lógica.

## Estructura

```
backend/
  src/
    servidor.js         punto de entrada (Express)
    config/supabase.js  cliente de Supabase (llave privada)
    rutas/               un archivo por recurso (periodos, indicadores...)
    servicios/           lógica de negocio + acceso a datos
    utilidades/           cálculos, formatos, validaciones (funciones puras)
    datos/                datos de demostración
  sql/schema.sql         script completo de base de datos

frontend/
  src/
    App.jsx, main.jsx
    lib/api.js            único punto que sabe la URL del backend
    services/              un archivo por recurso — llaman a la API
    components/, pages/, utils/, styles.css
```
