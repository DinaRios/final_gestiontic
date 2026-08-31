/**
 * wordReport.js
 * ---------------------------------------------------------------------------
 * Genera el "Informe de Gestión TIC" en formato Word (.docx) reproduciendo
 * la ESTRUCTURA de la plantilla institucional real de la Dirección de
 * Gestión Territorial de las TIC:
 *
 *   - Encabezado institucional (Dirección + título + periodo)
 *   - COMPONENTE ESTRATÉGICO (línea estratégica, componente, programa, proyecto)
 *   - EJECUCIÓN POR COMPONENTES: una sección 1.1 / 1.2 / 1.3 / 1.4 por cada
 *     componente activo, cada una con **Acciones**, **Avances**, **Logros**
 *     (texto libre, tal como en la plantilla), más fotos si existen.
 *   - RETOS PARA LA TRANSFORMACIÓN DIGITAL (general + por componente)
 *   - AVANCE DEL PLAN INDICATIVO
 *       · Indicadores de Resultado (tabla)
 *       · Indicadores de producto (tabla, columnas: Nombre, Unidad, Forma de
 *         cálculo, Meta año, Meta cuatrienio, Logro periodo, Logro acumulado,
 *         Cumplimiento periodo, Avance meta año)
 *   - Asignación financiera / Ejecución financiera (contrato, contratista,
 *     valor, plazo, objeto)
 *
 * USO:
 *   const { generarInformeWord } = require('./wordReport');
 *   await generarInformeWord(data, '/ruta/salida/Informe.docx');
 *
 * `data` tiene la MISMA FORMA que lo que devolverían los services de
 * Supabase (dashboardService / indicadoresService / etc.) para un periodo
 * ya filtrado. Ver data/sampleData.js para un ejemplo completo con los
 * datos reales del T2-2026 que trae la plantilla subida por el usuario.
 * ---------------------------------------------------------------------------
 */

import { Buffer } from "buffer";
import {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType,
  Table, TableRow, TableCell, WidthType, ShadingType,
  ImageRun, PageBreak, VerticalAlign,
} from "docx";

// ---------------------------------------------------------------- helpers --

const COLOR_INSTITUCIONAL = "0B5640"; // verde oscuro institucional (Manual de Identidad Visual, Gob. Antioquia)
const VERDE_MENTA = "3AF9A2"; // acento exclusivo para piezas digitales, según el manual
const GRIS_CLARO = "F2F2F2";

function heading(text, level = HeadingLevel.HEADING_1) {
  return new Paragraph({
    text,
    heading: level,
    spacing: { before: 300, after: 150 },
  });
}

function bold(text, opts = {}) {
  return new TextRun({ text, bold: true, ...opts });
}

function paragraph(text, opts = {}) {
  return new Paragraph({
    children: [new TextRun({ text, ...opts })],
    spacing: { after: 150 },
  });
}

/** Convierte texto con líneas -> viñetas en párrafos con bullet. */
function bulletBlock(texto) {
  if (!texto) return [];
  return texto
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map(
      (line) =>
        new Paragraph({
          text: line,
          bullet: { level: 0 },
          spacing: { after: 80 },
        })
    );
}

/** Bloque narrativo Acciones/Avances/Logros de un componente. */
function bloqueComponente(contenido) {
  const out = [];
  if (contenido?.acciones) {
    out.push(new Paragraph({ children: [bold("Acciones")], spacing: { before: 150, after: 80 } }));
    out.push(...bulletBlock(contenido.acciones));
  }
  if (contenido?.avances) {
    out.push(new Paragraph({ children: [bold("Avances:")], spacing: { before: 150, after: 80 } }));
    out.push(...bulletBlock(contenido.avances));
  }
  if (contenido?.logros) {
    out.push(new Paragraph({ children: [bold("Logros")], spacing: { before: 150, after: 80 } }));
    out.push(...bulletBlock(contenido.logros));
  }
  return out;
}

function celda(text, { header = false, width, align = AlignmentType.CENTER } = {}) {
  return new TableCell({
    width: width ? { size: width, type: WidthType.DXA } : undefined,
    shading: header ? { type: ShadingType.CLEAR, fill: COLOR_INSTITUCIONAL } : undefined,
    verticalAlign: VerticalAlign.CENTER,
    margins: { top: 60, bottom: 60, left: 80, right: 80 },
    children: [
      new Paragraph({
        alignment: align,
        children: [
          new TextRun({
            text: String(text ?? ""),
            bold: header,
            color: header ? "FFFFFF" : undefined,
            size: header ? 18 : 18,
          }),
        ],
      }),
    ],
  });
}

function fmtPct(n) {
  if (n === null || n === undefined || Number.isNaN(n)) return "SD";
  return `${Number(n).toFixed(2).replace(".", ",")}%`;
}
function fmtNum(n) {
  if (n === null || n === undefined) return "SD";
  return Number(n).toLocaleString("es-CO");
}

// ------------------------------------------------------- tabla indicadores --

/** Tabla "Indicadores de Resultado" (una fila por indicador categoria_plan='resultado') */
function tablaIndicadoresResultado(indicadores) {
  const anchos = [2200, 2600, 1400, 1000, 1000, 1000, 1400];
  const header = new TableRow({
    tableHeader: true,
    children: [
      celda("Nombre Dependencia", { header: true, width: anchos[0] }),
      celda("Nombre del Indicador de Resultado", { header: true, width: anchos[1] }),
      celda("Unidad de Medida", { header: true, width: anchos[2] }),
      celda("Meta cuatrienio", { header: true, width: anchos[3] }),
      celda("Meta año", { header: true, width: anchos[4] }),
      celda("Logro", { header: true, width: anchos[5] }),
      celda("% Avance Meta", { header: true, width: anchos[6] }),
    ],
  });
  const filas = indicadores.map(
    (i) =>
      new TableRow({
        children: [
          celda(i.responsable || "DAP", { width: anchos[0], align: AlignmentType.LEFT }),
          celda(i.nombre_oficial, { width: anchos[1], align: AlignmentType.LEFT }),
          celda(i.unidad, { width: anchos[2] }),
          celda(fmtNum(i.meta_cuatrienal), { width: anchos[3] }),
          celda(fmtNum(i.meta_anual), { width: anchos[4] }),
          celda(i.logro ?? "SD", { width: anchos[5] }),
          celda(i.avance_meta !== undefined ? fmtPct(i.avance_meta) : "SD", { width: anchos[6] }),
        ],
      })
  );
  return new Table({
    width: { size: 9600, type: WidthType.DXA },
    columnWidths: anchos,
    rows: [header, ...filas],
  });
}

/** Tabla "Indicadores de producto" (una fila por indicador categoria_plan='producto') */
function tablaIndicadoresProducto(indicadores, anioActual) {
  const anchos = [2400, 1000, 1100, 900, 1100, 900, 1100, 1300, 1000];
  const header = new TableRow({
    tableHeader: true,
    children: [
      celda("Nombre del Indicador", { header: true, width: anchos[0] }),
      celda("Unidad de Medida", { header: true, width: anchos[1] }),
      celda("Forma de Cálculo", { header: true, width: anchos[2] }),
      celda(`Meta ${anioActual}`, { header: true, width: anchos[3] }),
      celda("Meta 2024-2027", { header: true, width: anchos[4] }),
      celda("Logro periodo", { header: true, width: anchos[5] }),
      celda("Logro Acumulado", { header: true, width: anchos[6] }),
      celda(`Cumplimiento ${anioActual}`, { header: true, width: anchos[7] }),
      celda(`Avance ${anioActual}`, { header: true, width: anchos[8] }),
    ],
  });
  const filas = indicadores.map(
    (i) =>
      new TableRow({
        children: [
          celda(i.nombre_oficial, { width: anchos[0], align: AlignmentType.LEFT }),
          celda(i.unidad, { width: anchos[1] }),
          celda(i.forma_calculo === "acumulado" ? "Acumulado" : "No acumulado", { width: anchos[2] }),
          celda(fmtNum(i.meta_periodo ?? i.meta_anual), { width: anchos[3] }),
          celda(fmtNum(i.meta_cuatrienal), { width: anchos[4] }),
          celda(fmtNum(i.resultado_trimestre), { width: anchos[5] }),
          celda(fmtNum(i.resultado_acumulado), { width: anchos[6] }),
          celda(fmtPct(i.cumplimiento_porcentaje), { width: anchos[7] }),
          celda(i.avance_meta_anual !== undefined ? fmtPct(i.avance_meta_anual) : "SD", { width: anchos[8] }),
        ],
      })
  );
  return new Table({
    width: { size: 9800, type: WidthType.DXA },
    columnWidths: anchos,
    rows: [header, ...filas],
  });
}

/** Tabla simple 2 columnas para la ficha de un contrato (asignación/ejecución financiera) */
function tablaFicha(campos) {
  const rows = campos
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(
      ([label, valor]) =>
        new TableRow({
          children: [
            celda(label, { header: true, width: 2600, align: AlignmentType.LEFT }),
            celda(valor, { width: 6800, align: AlignmentType.LEFT }),
          ],
        })
    );
  return new Table({ width: { size: 9400, type: WidthType.DXA }, columnWidths: [2600, 6800], rows });
}

// -------------------------------------------------------------- principal --

/**
 * Genera el .docx en memoria y devuelve un Buffer listo para enviar como
 * descarga (res.send(buffer)) — ya no escribe a disco.
 * @param {Object} data - datos ya filtrados por año/trimestre/componente/sector
 *   {
 *     periodo: { anio, trimestre, fecha_corte },
 *     general: { linea_estrategica, componente_estrategico, programa, proyecto,
 *                texto_linea_estrategica, texto_ejecucion_componentes },
 *     componentes: [
 *       { id, nombre, orden,
 *         contenido: { acciones, avances, logros },
 *         imagenes: [{ path, descripcion, ancho_in, alto_in }] }
 *     ],
 *     retosGenerales: [string],
 *     retosPorComponente: { [componenteNombre]: [string] },
 *     indicadoresResultado: [ ... ],
 *     indicadoresProducto: [ ... ],
 *     financiero: [ { tipo:'ASIGNACION'|'EJECUCION', contrato, fecha_suscripcion,
 *                      objeto, contratista, valor, plazo } ],
 *     resumen: { cumplimiento_general, total_indicadores, en_verde, en_amarillo, en_rojo }
 *   }
 */
export async function generarInformeWord(data) {
  const { periodo, general = {}, componentes = [], retosGenerales = [],
          retosPorComponente = {}, indicadoresResultado = [], indicadoresProducto = [],
          financiero = [], resumen = {} } = data;

  const nombreMes = { T1: "marzo", T2: "junio", T3: "septiembre", T4: "diciembre" }[periodo.trimestre];
  const nombreTrimestreTexto = {
    T1: "primer trimestre", T2: "segundo trimestre", T3: "tercer trimestre", T4: "cuarto trimestre",
  }[periodo.trimestre];

  const children = [];

  // ---------- PORTADA / ENCABEZADO ----------
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 100 },
      children: [bold("DIRECCIÓN DE GESTIÓN TERRITORIAL DE LAS TIC", { size: 24, color: COLOR_INSTITUCIONAL })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
      children: [bold(`Informe de Gestión ${nombreMes} de ${periodo.anio}`, { size: 24 })],
    })
  );

  // ---------- 1. COMPONENTE ESTRATÉGICO ----------
  children.push(heading("COMPONENTE ESTRATÉGICO", HeadingLevel.HEADING_1));
  children.push(
    paragraph(
      general.texto_linea_estrategica ||
        `El Plan de Desarrollo Departamental establece la estructura programática dentro de la cual se enmarca la gestión reportada en este documento.`
    )
  );
  children.push(new Paragraph({ children: [bold(general.linea_estrategica || "")], spacing: { after: 50 } }));
  children.push(new Paragraph({ children: [bold(general.componente_estrategico || "")], spacing: { after: 50 } }));
  children.push(new Paragraph({ children: [bold(general.programa || "")], spacing: { after: 50 } }));
  if (general.proyecto) {
    children.push(new Paragraph({ children: [bold("PROYECTO "), new TextRun(general.proyecto)], spacing: { after: 200 } }));
  }

  children.push(heading('LÍNEA ESTRATÉGICA "TRANSFORMACIÓN DIGITAL DE ANTIOQUIA"', HeadingLevel.HEADING_2));
  children.push(paragraph(general.texto_linea_estrategica || ""));

  children.push(heading("EJECUCIÓN POR COMPONENTES:", HeadingLevel.HEADING_2));
  children.push(
    paragraph(
      general.texto_ejecucion_componentes ||
        `Avance en los componentes estratégicos de la Dirección de Gestión Territorial de las TIC, considerando el avance en los indicadores y del plan de acción estructurado para el periodo.`
    )
  );

  // ---------- 1.x COMPONENTES (narrativa Acciones/Avances/Logros) ----------
  const ordenados = [...componentes].sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0));
  ordenados.forEach((c, idx) => {
    children.push(heading(`1.${idx + 1} COMPONENTE ${c.nombre.toUpperCase()}`, HeadingLevel.HEADING_2));
    children.push(...bloqueComponente(c.contenido));
    // imágenes de soporte
    (c.imagenes || []).forEach((img) => {
      try {
        if (img.buffer) {
          children.push(
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new ImageRun({
                  type: img.type || "jpg",
                  data: img.buffer,
                  transformation: {
                    width: (img.ancho_in || 2.4) * 96,
                    height: (img.alto_in || 2.4) * 96,
                  },
                }),
              ],
            })
          );
          if (img.descripcion) {
            children.push(
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: img.descripcion, italics: true, size: 18 })],
                spacing: { after: 200 },
              })
            );
          }
        }
      } catch (e) { /* imagen opcional: si falla, se omite sin romper el documento */ }
    });
  });

  // ---------- RETOS ----------
  children.push(heading("RETOS PARA LA TRANSFORMACIÓN DIGITAL DE ANTIOQUIA", HeadingLevel.HEADING_2));
  retosGenerales.forEach((r) => children.push(new Paragraph({ text: r, bullet: { level: 0 }, spacing: { after: 80 } })));

  if (Object.keys(retosPorComponente).length) {
    children.push(heading("RETOS POR COMPONENTE", HeadingLevel.HEADING_3));
    Object.entries(retosPorComponente).forEach(([nombreComp, retos]) => {
      children.push(new Paragraph({ children: [bold(nombreComp)], spacing: { before: 150, after: 80 } }));
      retos.forEach((r) => children.push(new Paragraph({ text: r, bullet: { level: 0 }, spacing: { after: 60 } })));
    });
  }

  // ---------- 2. AVANCE DEL PLAN INDICATIVO ----------
  children.push(new Paragraph({ children: [new PageBreak()] }));
  children.push(heading("AVANCE DEL PLAN INDICATIVO", HeadingLevel.HEADING_1));

  if (indicadoresResultado.length) {
    children.push(heading("2.1 INDICADORES ESTRATÉGICOS DEL PLAN DE DESARROLLO", HeadingLevel.HEADING_2));
    children.push(new Paragraph({ children: [bold("Indicadores de Resultado")], spacing: { after: 100 } }));
    children.push(tablaIndicadoresResultado(indicadoresResultado));
  }

  if (indicadoresProducto.length) {
    children.push(new Paragraph({ text: "", spacing: { before: 200 } }));
    children.push(new Paragraph({ children: [bold(general.programa || "Indicadores de producto")], spacing: { after: 100 } }));
    children.push(tablaIndicadoresProducto(indicadoresProducto, periodo.anio));
  }

  // resumen ejecutivo automático (a partir de datos, nunca inventado)
  if (resumen.cumplimiento_general !== undefined) {
    children.push(new Paragraph({ text: "", spacing: { before: 200 } }));
    children.push(heading("RESUMEN EJECUTIVO", HeadingLevel.HEADING_2));
    children.push(
      paragraph(
        `Durante el ${nombreTrimestreTexto} de ${periodo.anio} se obtuvo un cumplimiento general del ` +
          `${fmtPct(resumen.cumplimiento_general)} en los ${resumen.total_indicadores ?? ""} indicadores seleccionados ` +
          `(${resumen.en_verde ?? 0} en verde, ${resumen.en_amarillo ?? 0} en amarillo, ${resumen.en_rojo ?? 0} en rojo).`
      )
    );
  }

  // ---------- 2.2 / 2.3 FINANCIERO ----------
  const asignacion = financiero.filter((f) => f.tipo === "ASIGNACION");
  const ejecucion = financiero.filter((f) => f.tipo === "EJECUCION");

  if (asignacion.length) {
    children.push(heading(`2.2 ASIGNACIÓN FINANCIERA ${periodo.anio}`, HeadingLevel.HEADING_2));
    asignacion.forEach((f) => {
      children.push(
        tablaFicha([
          ["CONTRATO", f.contrato],
          ["OBJETO", f.objeto],
          ["VALOR", f.valor ? `$${fmtNum(f.valor)}` : undefined],
        ])
      );
      children.push(new Paragraph({ text: "", spacing: { after: 150 } }));
    });
  }

  if (ejecucion.length) {
    children.push(heading(`2.3 EJECUCIÓN FINANCIERA ${periodo.anio}`, HeadingLevel.HEADING_2));
    ejecucion.forEach((f) => {
      children.push(
        tablaFicha([
          ["CONTRATO", f.contrato],
          ["FECHA DE SUSCRIPCIÓN", f.fecha_suscripcion],
          ["OBJETO", f.objeto],
          ["CONTRATISTA", f.contratista],
          ["VALOR", f.valor ? `$${fmtNum(f.valor)}` : undefined],
          ["PLAZO", f.plazo],
        ])
      );
      children.push(new Paragraph({ text: "", spacing: { after: 150 } }));
    });
  }

  // ---------- documento final ----------
  const doc = new Document({
    styles: {
      default: {
        document: { run: { font: "Calibri", size: 20 } },
        heading1: { run: { color: COLOR_INSTITUCIONAL, bold: true, size: 30, font: "Calibri" }, paragraph: { spacing: { before: 300, after: 150 } } },
        heading2: { run: { color: COLOR_INSTITUCIONAL, bold: true, size: 24, font: "Calibri" }, paragraph: { spacing: { before: 260, after: 120 } } },
        heading3: { run: { color: COLOR_INSTITUCIONAL, bold: true, size: 21, font: "Calibri" }, paragraph: { spacing: { before: 200, after: 100 } } },
      },
    },
    sections: [
      {
        properties: { page: { size: { width: 12240, height: 15840 } } }, // Carta
        children,
      },
    ],
  });

  return Packer.toBuffer(doc);
}

