// Datos de demostración — se usan SOLO mientras Supabase no esté
// configurado en .env (ver src/config/supabase.js). Sirven para levantar
// y probar toda la aplicación (front + back) sin depender de credenciales.

export const componentesDemo = [
  { id: 'c1', nombre: 'Ecosistemas Digitales', orden: 1 },
  { id: 'c2', nombre: 'Infraestructura Tecnológica y Conectividad', orden: 2 },
  { id: 'c3', nombre: 'Uso y Apropiación de las TIC', orden: 3 },
  { id: 'c4', nombre: 'Gobierno Digital - Datos Abiertos', orden: 4 },
]

export const sectoresDemo = [
  { id: 's1', nombre: 'Educación', activo: true },
  { id: 's2', nombre: 'Salud', activo: true },
  { id: 's3', nombre: 'Seguridad', activo: true },
  { id: 's4', nombre: 'Gobierno', activo: true },
]

export const periodosDemo = [
  { id: 'p-2025-t1', anio: 2025, trimestre: 'T1', estado: 'CERRADO' },
  { id: 'p-2025-t2', anio: 2025, trimestre: 'T2', estado: 'CERRADO' },
  { id: 'p-2025-t3', anio: 2025, trimestre: 'T3', estado: 'CERRADO' },
  { id: 'p-2025-t4', anio: 2025, trimestre: 'T4', estado: 'CERRADO' },
  { id: 'p-2026-t1', anio: 2026, trimestre: 'T1', estado: 'CERRADO' },
  { id: 'p-2026-t2', anio: 2026, trimestre: 'T2', estado: 'CERRADO' },
  { id: 'p-2026-t3', anio: 2026, trimestre: 'T3', estado: 'ABIERTO' },
  { id: 'p-2026-t4', anio: 2026, trimestre: 'T4', estado: 'PENDIENTE' },
]

export const indicadoresDemo = [
  { id: 'i1', nombre_oficial: 'Personas sensibilizadas en el uso y apropiación de las TIC', componente_id: 'c3', sector_id: 's1', unidad: 'Número', tipo_indicador: 'acumulado', forma_calculo: 'acumulado', categoria_plan: 'producto', meta_anual: 1500, meta_cuatrienal: 4000, responsable: 'DAP', activo: true },
  { id: 'i2', nombre_oficial: 'Puntos de acceso a Internet con diferentes tecnologías', componente_id: 'c2', sector_id: 's4', unidad: 'Número', tipo_indicador: 'acumulado', forma_calculo: 'acumulado', categoria_plan: 'producto', meta_anual: 1300, meta_cuatrienal: 4000, responsable: 'DAP', activo: true },
  { id: 'i3', nombre_oficial: 'Estrategia para ampliar y mejorar la cobertura del servicio a internet implementada', componente_id: 'c2', sector_id: 's4', unidad: 'Número', tipo_indicador: 'numerico', forma_calculo: 'no_acumulado', categoria_plan: 'producto', meta_anual: 0.25, meta_cuatrienal: 1, responsable: 'DAP', activo: true },
  { id: 'i4', nombre_oficial: 'Municipios con medición de madurez digital CTIS', componente_id: 'c1', sector_id: 's4', unidad: 'Número', tipo_indicador: 'acumulado', forma_calculo: 'acumulado', categoria_plan: 'producto', meta_anual: 125, meta_cuatrienal: 125, responsable: 'DAP', activo: true },
  { id: 'i5', nombre_oficial: 'Municipios con instrumento PETI/PAMUDA actualizado', componente_id: 'c4', sector_id: 's4', unidad: 'Número', tipo_indicador: 'acumulado', forma_calculo: 'acumulado', categoria_plan: 'producto', meta_anual: 62, meta_cuatrienal: 125, responsable: 'DAP', activo: true },
]

// resultadosDemo[periodo_id][indicador_id]
export const resultadosDemo = {
  'p-2026-t1': {
    i1: { meta_periodo: 375, resultado_trimestre: 400, resultado_acumulado: 400 },
    i2: { meta_periodo: 325, resultado_trimestre: 300, resultado_acumulado: 300 },
    i3: { meta_periodo: 0.1, resultado_trimestre: 0.1, resultado_acumulado: 0.1 },
    i4: { meta_periodo: 40, resultado_trimestre: 45, resultado_acumulado: 45 },
    i5: { meta_periodo: 15, resultado_trimestre: 12, resultado_acumulado: 12 },
  },
  'p-2026-t2': {
    i1: { meta_periodo: 750, resultado_trimestre: 854, resultado_acumulado: 1254 },
    i2: { meta_periodo: 650, resultado_trimestre: 645, resultado_acumulado: 945 },
    i3: { meta_periodo: 0.25, resultado_trimestre: 0.25, resultado_acumulado: 0.7 },
    i4: { meta_periodo: 90, resultado_trimestre: 80, resultado_acumulado: 125 },
    i5: { meta_periodo: 31, resultado_trimestre: 18, resultado_acumulado: 30 },
  },
}

// Contenido narrativo por componente (Acciones/Avances/Logros) para el
// reporte Word — en producción esto vendría de la tabla
// informe_componente_contenido de Supabase (ver sql/schema.sql), editable
// cada trimestre sin tocar código. Aquí queda como demo.
export const narrativaComponentesDemo = {
  'Ecosistemas Digitales': {
    acciones: 'Implementación del Modelo de Ciudades y Territorios Inteligentes y Sostenibles (CTIS)\nAcompañamiento a municipios para la medición de madurez digital\nFormulación de instrumentos de planeación TIC (PETI y PAMUDA)',
    avances: 'Participación inicial de 92 municipios en las jornadas de socialización del modelo CTIS\nRegistro de 83 municipios en la plataforma de medición de madurez digital\nCobertura total de los 125 municipios del departamento dentro de la plataforma CTIS',
    logros: '53% de ejecución en el Componente 1 - CTIS\n60% de ejecución en el Componente 2 - PETI y PAMUDA\nEjecución física acumulada del contrato del 43%',
  },
  'Infraestructura Tecnológica y Conectividad': {
    acciones: 'Seguimiento y mantenimiento a Datacenters municipales\nDesarrollo de estrategias para ampliar la cobertura de internet mediante zonas Wi-Fi',
    avances: 'Mantenimiento preventivo a los 33 Datacenters de la fase I\nAcompañamiento a cinco nuevos Datacenters instalados (Yolombó, Arboletes, Támesis, El Peñol, Anzá)\nApoyo técnico a la intervención de 28 nuevos municipios en fibra óptica, para un total de 103 municipios',
    logros: 'Inversión de $2.400 millones en nuevos Datacenters integrados a videovigilancia\n814 puntos habilitados en sedes educativas con antenas Starlink',
  },
  'Uso y Apropiación de las TIC': {
    acciones: 'Contratación de formación presencial en alfabetización digital para población priorizada\nImplementación del curso virtual "123 x Mi Negocio" con TIGO',
    avances: '98 personas inscritas inicialmente al programa\n96 participantes ingresaron al grupo oficial de WhatsApp\n20 participantes iniciaron formación y 1 completó el curso',
    logros: 'Puesta en marcha del curso virtual "123 x Mi Negocio" como estrategia de formación accesible desde móviles\nVinculación de 98 emprendedores interesados en marketing digital',
  },
  'Gobierno Digital - Datos Abiertos': {
    acciones: 'Gestión territorial para la implementación de la Política de Gobierno Digital - datos abiertos\nEstablecimiento de canal de comunicación directo con municipios',
    avances: 'Diagnóstico en 125 municipios: 115 sin PAMUDA, 63 sin PETI actualizado\nWebinar de socialización con 55 municipios\nTres jornadas de capacitación y 12 horas de mentorías técnicas',
    logros: 'Aprobación del Entregable No. 6 (Documento Guía y Material de Capacitación)\nVersión preliminar del Plan de Apertura de Datos Abiertos',
  },
}

export const retosGeneralesDemo = [
  'Integración de la conectividad en cada municipio como eje transversal de los programas sectoriales.',
  'Consolidar una red de conexiones intermunicipal que permita compartir infraestructura y facilitar la interoperabilidad de servicios públicos digitales.',
]

export const financieroDemo = [
  {
    tipo: 'EJECUCION',
    contrato: '4600019046',
    fecha_suscripcion: '30/01/2026',
    objeto: 'Acompañamiento y aplicación de estrategias para la transformación digital de los entes territoriales del departamento.',
    contratista: 'Centro de Investigación y Desarrollo en Tecnologías de la Información y las Comunicaciones (CINTEL)',
    valor: 788000000,
    plazo: 'Ocho (8) meses',
  },
]
