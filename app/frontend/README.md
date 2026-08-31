# Frontend — Gestión TIC (interfaz)

React + Vite. No habla con Supabase directamente — todo pasa por la API
del backend (carpeta `../backend`).

## Instalación

```bash
npm install
cp .env.example .env      # normalmente no hay que tocar el valor por defecto
npm run dev                 # http://localhost:5173
```

Necesita el backend corriendo en `http://localhost:4000` (o lo que
indiques en `VITE_API_URL`). Sin backend, la app no puede cargar datos.

## Dónde tocar qué

- **Cambiar cómo se ve algo** → `src/components/` (piezas reutilizables:
  tarjetas, tablas, filtros) o `src/pages/` (pantallas completas).
- **Cambiar colores / tipografía** → `src/styles.css` (paleta institucional
  de la Gobernación de Antioquia ya aplicada).
- **Cambiar qué datos pide una pantalla** → `src/services/` — cada archivo
  es un recurso (periodos, indicadores, resultados...) y llama a la API
  con `src/lib/api.js`. Las páginas no saben nada de URLs ni de fetch.
- **Agregar una pantalla nueva** → crear el archivo en `src/pages/`,
  agregar la ruta en `src/App.jsx` y el link en `src/components/Sidebar.jsx`.

## Estructura

```
src/
  App.jsx, main.jsx      enrutamiento y arranque
  lib/api.js               cliente HTTP hacia el backend (única URL configurable)
  components/               piezas de UI reutilizables
  pages/                    una pantalla por archivo
  services/                  un archivo por recurso, llaman a la API
  utils/                     cálculos/formatos livianos para vista previa en UI
  styles.css                 estilos + paleta institucional
```
