-- ============================================================================
-- DASHBOARD DE GESTIÓN TIC — GOBERNACIÓN DE ANTIOQUIA
-- Script de base de datos (Supabase / PostgreSQL)
-- ============================================================================
-- Cómo usarlo:
--   1. Supabase → SQL Editor → pegar y ejecutar completo (una sola vez).
--   2. Es idempotente: usa CREATE TABLE IF NOT EXISTS y DROP ... IF EXISTS
--      en triggers/policies, así que se puede re-ejecutar sin duplicar nada.
--   3. Al final se dejan políticas RLS ABIERTAS (lectura/escritura pública)
--      porque en esta primera versión NO hay login. Están separadas en su
--      propia sección y comentadas con instrucciones para endurecerlas
--      cuando se agregue autenticación (ver sección 9).
-- ============================================================================


-- ============================================================================
-- 0. EXTENSIONES
-- ============================================================================
create extension if not exists "pgcrypto";      -- gen_random_uuid()
create extension if not exists "pg_trgm";        -- búsqueda de texto (indicadores)


-- ============================================================================
-- 1. TABLAS MAESTRAS (catálogos)
-- ============================================================================

-- ---------------------------------------------------------------- periodos --
create table if not exists periodos (
  id            uuid primary key default gen_random_uuid(),
  anio          integer not null check (anio between 2000 and 2100),
  trimestre     text not null check (trimestre in ('T1','T2','T3','T4')),
  fecha_corte   date,
  estado        text not null default 'PENDIENTE'
                  check (estado in ('ABIERTO','CERRADO','PENDIENTE')),
  creado_el     timestamptz not null default now(),
  unique (anio, trimestre)
);
comment on table periodos is 'Periodos trimestrales del histórico. Nunca se borran ni se sobrescriben.';

-- ------------------------------------------------------------- componentes --
create table if not exists componentes (
  id            uuid primary key default gen_random_uuid(),
  nombre        text not null unique,
  descripcion   text,
  orden         integer not null default 0,
  creado_el     timestamptz not null default now()
);
comment on table componentes is 'Ej: Ecosistemas Digitales, Infraestructura Tecnológica y Conectividad, Uso y Apropiación de las TIC, Gobierno Digital - Datos Abiertos.';

-- ---------------------------------------------------------------- sectores --
create table if not exists sectores (
  id            uuid primary key default gen_random_uuid(),
  nombre        text not null unique,
  activo        boolean not null default true,
  creado_el     timestamptz not null default now()
);

-- ------------------------------------------------------------ indicadores --
create table if not exists indicadores (
  id                     uuid primary key default gen_random_uuid(),
  nombre_oficial         text not null,
  descripcion            text,
  componente_id          uuid references componentes(id) on delete set null,
  sector_id              uuid references sectores(id) on delete set null,
  unidad                 text,                       -- Número, Porcentaje, Pesos, Sí/No...
  tipo_indicador          text not null default 'numerico'
                            check (tipo_indicador in ('numerico','porcentaje','si_no','acumulado','monetario')),
  forma_calculo           text default 'no_acumulado'
                            check (forma_calculo in ('acumulado','no_acumulado')),
  categoria_plan          text default 'producto'
                            check (categoria_plan in ('resultado','producto')),
                            -- distingue las dos tablas de la plantilla:
                            -- "Indicadores de Resultado" vs "Indicadores de producto"
  meta_anual             numeric,
  meta_cuatrienal        numeric,
  periodicidad           text default 'trimestral',
  fuente_predeterminada  text,
  responsable            text,
  activo                 boolean not null default true,
  creado_el              timestamptz not null default now()
);
create index if not exists idx_indicadores_componente on indicadores(componente_id);
create index if not exists idx_indicadores_sector on indicadores(sector_id);
create index if not exists idx_indicadores_nombre_trgm on indicadores using gin (nombre_oficial gin_trgm_ops);


-- ============================================================================
-- 2. RESULTADOS (el corazón del histórico)
-- ============================================================================
create table if not exists resultados (
  id                        uuid primary key default gen_random_uuid(),
  indicador_id              uuid not null references indicadores(id) on delete cascade,
  periodo_id                uuid not null references periodos(id) on delete cascade,
  meta_periodo              numeric,
  resultado_trimestre       numeric,
  resultado_acumulado       numeric,
  cumplimiento_porcentaje   numeric,     -- calculado en el frontend/servicio, se guarda para histórico rápido
  variacion_trimestral      numeric,     -- % vs periodo anterior
  variacion_anual           numeric,     -- % vs mismo trimestre año anterior
  estado_semaforo           text check (estado_semaforo in ('VERDE','AMARILLO','ROJO')),
  observaciones             text,
  usuario_id                uuid,        -- referencia futura a usuarios(id); sin FK forzada hoy
  usuario_nombre            text,
  actualizado_el            timestamptz not null default now(),
  unique (indicador_id, periodo_id)      -- evita duplicados indicador+periodo
);
create index if not exists idx_resultados_periodo on resultados(periodo_id);
create index if not exists idx_resultados_indicador on resultados(indicador_id);

-- --------------------------------------------------------------- fuentes ----
create table if not exists fuentes (
  id                uuid primary key default gen_random_uuid(),
  resultado_id      uuid references resultados(id) on delete cascade,
  nombre_documento  text,
  url_documento     text,           -- ruta en Supabase Storage
  fuente_nombre     text,
  creado_el         timestamptz not null default now()
);
create index if not exists idx_fuentes_resultado on fuentes(resultado_id);


-- ============================================================================
-- 3. USUARIOS Y AUDITORÍA (arquitectura futura — hoy sin login)
-- ============================================================================
create table if not exists usuarios (
  id            uuid primary key default gen_random_uuid(),
  nombre        text not null,
  correo        text unique,
  rol           text default 'gestor' check (rol in ('admin','gestor','consulta')),
  activo        boolean not null default true,
  creado_el     timestamptz not null default now()
);

create table if not exists auditoria (
  id              uuid primary key default gen_random_uuid(),
  tabla_afectada  text not null,
  registro_id     uuid,
  accion          text not null check (accion in
                    ('CREAR','MODIFICAR','ELIMINAR','CERRAR_PERIODO','ABRIR_PERIODO','CARGAR_DOCUMENTO')),
  usuario_id      uuid,
  usuario_nombre  text,
  detalle         jsonb,
  creado_el       timestamptz not null default now()
);
create index if not exists idx_auditoria_tabla on auditoria(tabla_afectada, registro_id);


-- ============================================================================
-- 4. TABLAS PARA EL INFORME WORD (contenido narrativo de la plantilla real)
-- ----------------------------------------------------------------------------
-- La plantilla institucional no es solo tablas de números: cada componente
-- trae texto redactado (Acciones / Avances / Logros), hay una sección de
-- Retos, imágenes/fotos de soporte, y una sección financiera. Estas tablas
-- capturan exactamente eso, por periodo, para que "Generar reporte Word"
-- pueda armar el documento sin que nadie escriba código cada trimestre.
-- ============================================================================

-- --------------------------------------------- datos generales del informe --
create table if not exists informe_general (
  id                          uuid primary key default gen_random_uuid(),
  periodo_id                  uuid not null unique references periodos(id) on delete cascade,
  linea_estrategica           text default 'LÍNEA ESTRATÉGICA 3 Inversión desde la confianza',
  componente_estrategico      text default 'COMPONENTE 3.1 Infraestructura para la equidad y la competitividad',
  programa                    text default 'PROGRAMA 3.1.3 Transformación Digital de Antioquia',
  proyecto                    text,
  texto_linea_estrategica     text,   -- párrafo introductorio "LÍNEA ESTRATÉGICA..."
  texto_ejecucion_componentes text,   -- párrafo "EJECUCIÓN POR COMPONENTES:"
  actualizado_el              timestamptz not null default now()
);
comment on table informe_general is 'Encabezado/introducción del informe, editable cada trimestre pero con valores por defecto.';

-- ------------------------------ contenido narrativo por componente/periodo --
create table if not exists informe_componente_contenido (
  id             uuid primary key default gen_random_uuid(),
  periodo_id     uuid not null references periodos(id) on delete cascade,
  componente_id  uuid not null references componentes(id) on delete cascade,
  acciones       text,   -- viñetas o párrafos, en texto plano (líneas = viñetas)
  avances        text,
  logros         text,
  orden          integer not null default 0,
  actualizado_el timestamptz not null default now(),
  unique (periodo_id, componente_id)
);
comment on table informe_componente_contenido is 'Bloques "Acciones / Avances / Logros" que la plantilla muestra por cada componente (1.1, 1.2, 1.3, 1.4).';

-- ---------------------------------------------------------- retos (sección) --
create table if not exists informe_retos (
  id             uuid primary key default gen_random_uuid(),
  periodo_id     uuid not null references periodos(id) on delete cascade,
  componente_id  uuid references componentes(id) on delete set null, -- null = reto general
  texto          text not null,
  orden          integer not null default 0,
  creado_el      timestamptz not null default now()
);
create index if not exists idx_retos_periodo on informe_retos(periodo_id);

-- --------------------------------------------------- imágenes / evidencias --
create table if not exists informe_imagenes (
  id             uuid primary key default gen_random_uuid(),
  periodo_id     uuid not null references periodos(id) on delete cascade,
  componente_id  uuid references componentes(id) on delete set null,
  storage_path   text not null,     -- ruta en Supabase Storage (bucket 'informes')
  descripcion    text,              -- pie de foto, ej: "Socialización entrega Datacenter Mpio de El Peñol"
  ancho_in       numeric default 2.4,
  alto_in        numeric default 2.4,
  orden          integer not null default 0,
  creado_el      timestamptz not null default now()
);
create index if not exists idx_imagenes_periodo on informe_imagenes(periodo_id);

-- --------------------------------------------------- sección financiera ----
create table if not exists informe_financiero (
  id                 uuid primary key default gen_random_uuid(),
  periodo_id         uuid not null references periodos(id) on delete cascade,
  tipo               text not null check (tipo in ('ASIGNACION','EJECUCION')),
  contrato           text,          -- número de contrato/convenio
  fecha_suscripcion  date,
  objeto             text,
  contratista        text,
  valor              numeric,
  plazo              text,          -- ej: "Ocho (8) meses"
  imagen_path        text,          -- gráfico/tabla financiera como imagen (Storage)
  descripcion        text,
  orden              integer not null default 0,
  creado_el          timestamptz not null default now()
);
create index if not exists idx_financiero_periodo on informe_financiero(periodo_id);


-- ============================================================================
-- 5. FUNCIONES DE APOYO (cumplimiento, semáforo, variación)
-- ============================================================================

-- ---------------------------------------------------------- calcular_cumplimiento --
create or replace function calcular_cumplimiento(meta numeric, resultado numeric)
returns numeric
language plpgsql
immutable
as $$
begin
  if meta is null or meta = 0 then
    return null; -- evita división por cero; el frontend debe mostrar "N/A"
  end if;
  if resultado is null then
    return null;
  end if;
  return round((resultado / meta) * 100, 2);
end;
$$;

-- --------------------------------------------------------------- calcular_semaforo --
create or replace function calcular_semaforo(cumplimiento numeric)
returns text
language plpgsql
immutable
as $$
begin
  if cumplimiento is null then
    return null;
  elsif cumplimiento >= 90 then
    return 'VERDE';
  elsif cumplimiento >= 70 then
    return 'AMARILLO';
  else
    return 'ROJO';
  end if;
end;
$$;

-- ------------------------------------------------------------- calcular_variacion --
create or replace function calcular_variacion(valor_actual numeric, valor_anterior numeric)
returns numeric
language plpgsql
immutable
as $$
begin
  if valor_anterior is null or valor_anterior = 0 or valor_actual is null then
    return null;
  end if;
  return round(((valor_actual - valor_anterior) / valor_anterior) * 100, 2);
end;
$$;

-- ------------------------------------------- trigger: autocompletar resultados --
create or replace function trg_resultados_autocalculo()
returns trigger
language plpgsql
as $$
declare
  v_anterior      resultados%rowtype;
  v_periodo       periodos%rowtype;
  v_periodo_ant   periodos%rowtype;
  v_periodo_anio  periodos%rowtype;
begin
  -- cumplimiento y semáforo
  new.cumplimiento_porcentaje := calcular_cumplimiento(new.meta_periodo, new.resultado_trimestre);
  new.estado_semaforo := calcular_semaforo(new.cumplimiento_porcentaje);

  select * into v_periodo from periodos where id = new.periodo_id;

  -- variación vs trimestre anterior consecutivo
  select p.* into v_periodo_ant
  from periodos p
  where (p.anio = v_periodo.anio and p.trimestre::text < v_periodo.trimestre::text)
     or (p.anio = v_periodo.anio - 1 and v_periodo.trimestre = 'T1' and p.trimestre = 'T4')
  order by p.anio desc, p.trimestre desc
  limit 1;

  if v_periodo_ant.id is not null then
    select * into v_anterior from resultados
      where indicador_id = new.indicador_id and periodo_id = v_periodo_ant.id;
    if v_anterior.id is not null then
      new.variacion_trimestral := calcular_variacion(new.resultado_trimestre, v_anterior.resultado_trimestre);
    end if;
  end if;

  -- variación vs mismo trimestre año anterior
  select p.* into v_periodo_anio from periodos p
    where p.anio = v_periodo.anio - 1 and p.trimestre = v_periodo.trimestre;
  if v_periodo_anio.id is not null then
    select * into v_anterior from resultados
      where indicador_id = new.indicador_id and periodo_id = v_periodo_anio.id;
    if v_anterior.id is not null then
      new.variacion_anual := calcular_variacion(new.resultado_trimestre, v_anterior.resultado_trimestre);
    end if;
  end if;

  new.actualizado_el := now();
  return new;
end;
$$;

drop trigger if exists resultados_autocalculo on resultados;
create trigger resultados_autocalculo
  before insert or update on resultados
  for each row execute function trg_resultados_autocalculo();

-- --------------------------------------------- trigger: bloquear periodo cerrado --
create or replace function trg_bloquear_periodo_cerrado()
returns trigger
language plpgsql
as $$
declare
  v_estado text;
begin
  select estado into v_estado from periodos where id = coalesce(new.periodo_id, old.periodo_id);
  if v_estado = 'CERRADO' then
    raise exception 'El período seleccionado está cerrado.';
  end if;
  return new;
end;
$$;

drop trigger if exists resultados_bloqueo_periodo on resultados;
create trigger resultados_bloqueo_periodo
  before insert or update or delete on resultados
  for each row execute function trg_bloquear_periodo_cerrado();

-- ------------------------------------------------------ trigger: auditoría --
create or replace function trg_auditoria_resultados()
returns trigger
language plpgsql
as $$
begin
  insert into auditoria (tabla_afectada, registro_id, accion, usuario_id, usuario_nombre, detalle)
  values (
    'resultados',
    coalesce(new.id, old.id),
    case tg_op when 'INSERT' then 'CREAR' when 'UPDATE' then 'MODIFICAR' else 'ELIMINAR' end,
    coalesce(new.usuario_id, old.usuario_id),
    coalesce(new.usuario_nombre, old.usuario_nombre),
    to_jsonb(coalesce(new, old))
  );
  return coalesce(new, old);
end;
$$;

drop trigger if exists resultados_auditoria on resultados;
create trigger resultados_auditoria
  after insert or update or delete on resultados
  for each row execute function trg_auditoria_resultados();


-- ============================================================================
-- 6. VISTAS DE APOYO (para el Dashboard y el generador de Word)
-- ============================================================================

-- vista plana: resultado + indicador + componente + sector + periodo
create or replace view vw_resultados_completos as
select
  r.id,
  r.indicador_id,
  r.periodo_id,
  p.anio,
  p.trimestre,
  p.estado as periodo_estado,
  i.nombre_oficial,
  i.unidad,
  i.tipo_indicador,
  i.categoria_plan,
  i.forma_calculo,
  i.meta_anual,
  i.meta_cuatrienal,
  i.responsable,
  c.id   as componente_id,
  c.nombre as componente_nombre,
  s.id   as sector_id,
  s.nombre as sector_nombre,
  r.meta_periodo,
  r.resultado_trimestre,
  r.resultado_acumulado,
  r.cumplimiento_porcentaje,
  r.variacion_trimestral,
  r.variacion_anual,
  r.estado_semaforo,
  r.observaciones,
  r.actualizado_el
from resultados r
join indicadores i on i.id = r.indicador_id
left join componentes c on c.id = i.componente_id
left join sectores s on s.id = i.sector_id
join periodos p on p.id = r.periodo_id;

-- resumen de cumplimiento por componente y periodo (para KPI y gráficos)
create or replace view vw_cumplimiento_por_componente as
select
  periodo_id, anio, trimestre, componente_id, componente_nombre,
  round(avg(cumplimiento_porcentaje), 2) as cumplimiento_promedio,
  count(*) as total_indicadores,
  count(*) filter (where estado_semaforo = 'VERDE')    as en_verde,
  count(*) filter (where estado_semaforo = 'AMARILLO') as en_amarillo,
  count(*) filter (where estado_semaforo = 'ROJO')     as en_rojo
from vw_resultados_completos
group by periodo_id, anio, trimestre, componente_id, componente_nombre;

-- resumen de cumplimiento por sector y periodo
create or replace view vw_cumplimiento_por_sector as
select
  periodo_id, anio, trimestre, sector_id, sector_nombre,
  round(avg(cumplimiento_porcentaje), 2) as cumplimiento_promedio,
  count(*) as total_indicadores
from vw_resultados_completos
where sector_id is not null
group by periodo_id, anio, trimestre, sector_id, sector_nombre;

-- KPI general del dashboard por periodo
create or replace view vw_dashboard_kpi as
select
  periodo_id, anio, trimestre,
  round(avg(cumplimiento_porcentaje), 2) as cumplimiento_general,
  count(*) as total_indicadores,
  count(*) filter (where estado_semaforo = 'VERDE')    as en_verde,
  count(*) filter (where estado_semaforo = 'AMARILLO') as en_amarillo,
  count(*) filter (where estado_semaforo = 'ROJO')     as en_rojo,
  max(actualizado_el) as ultima_actualizacion
from vw_resultados_completos
group by periodo_id, anio, trimestre;


-- ============================================================================
-- 7. DATOS SEMILLA (catálogos reales de la Dirección — seguros de insertar)
-- ============================================================================
insert into componentes (nombre, descripcion, orden) values
  ('Ecosistemas Digitales', 'Modelo CTIS, madurez digital municipal, articulación territorial', 1),
  ('Infraestructura Tecnológica y Conectividad', 'Datacenters, puntos de acceso, fibra óptica, Red Neutra', 2),
  ('Uso y Apropiación de las TIC', 'Formación, alfabetización digital, competencias digitales', 3),
  ('Gobierno Digital - Datos Abiertos', 'PETI, PAMUDA, apertura de datos, transparencia', 4)
on conflict (nombre) do nothing;

-- periodos 2025-2026 (ejemplo; se pueden seguir creando hacia adelante indefinidamente)
insert into periodos (anio, trimestre, estado) values
  (2025,'T1','CERRADO'), (2025,'T2','CERRADO'), (2025,'T3','CERRADO'), (2025,'T4','CERRADO'),
  (2026,'T1','CERRADO'), (2026,'T2','CERRADO'), (2026,'T3','ABIERTO'), (2026,'T4','PENDIENTE')
on conflict (anio, trimestre) do nothing;


-- ============================================================================
-- 8. ROW LEVEL SECURITY — abierta por ahora (SIN login en esta versión)
-- ============================================================================
-- Se habilita RLS en todas las tablas (buena práctica en Supabase) pero con
-- políticas permisivas de lectura/escritura para el rol 'anon' y 'authenticated',
-- ya que la app no maneja sesiones todavía. Cuando se agregue login (ver
-- sección 9 abajo), reemplazar estas políticas por unas basadas en auth.uid().
-- ============================================================================

do $$
declare
  t text;
begin
  for t in select unnest(array[
    'periodos','componentes','sectores','indicadores','resultados','fuentes',
    'usuarios','auditoria','informe_general','informe_componente_contenido',
    'informe_retos','informe_imagenes','informe_financiero'
  ])
  loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists %I on %I', t || '_public_all', t);
    execute format(
      'create policy %I on %I for all using (true) with check (true)',
      t || '_public_all', t
    );
  end loop;
end $$;


-- ============================================================================
-- 9. NOTAS PARA CUANDO SE AGREGUE LOGIN (no ejecutar todavía)
-- ============================================================================
-- 1) Activar Supabase Auth y poblar usuarios.id = auth.users.id (mismo uuid).
-- 2) Reemplazar cada policy '..._public_all' por reglas específicas, ej.:
--
--    drop policy resultados_public_all on resultados;
--    create policy resultados_select on resultados for select
--      using (auth.role() = 'authenticated');
--    create policy resultados_write on resultados for insert with check (
--      auth.role() = 'authenticated'
--      and exists (select 1 from periodos p where p.id = periodo_id and p.estado = 'ABIERTO')
--    );
--
-- 3) usuario_id en resultados/auditoria puede pasar a ser NOT NULL con
--    default auth.uid() y foreign key real hacia usuarios(id).
-- ============================================================================
