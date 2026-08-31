// Validación de la carga trimestral. El backend es quien decide si un
// guardado es válido — el frontend solo refleja estos mensajes.

export function validarCargaResultado({ indicadorId, periodoId, meta, resultado, periodo }) {
  const errores = []

  if (!indicadorId) errores.push('Seleccione un indicador.')
  if (!periodoId) errores.push('Seleccione un período.')
  if (meta === '' || meta === null || meta === undefined) errores.push('Complete los campos obligatorios.')
  if (resultado === '' || resultado === null || resultado === undefined) errores.push('Complete los campos obligatorios.')

  if (meta !== '' && meta !== null && meta !== undefined && Number.isNaN(Number(meta))) {
    errores.push('El valor de meta no es un número válido.')
  }
  if (resultado !== '' && resultado !== null && resultado !== undefined && Number.isNaN(Number(resultado))) {
    errores.push('El valor de resultado no es un número válido.')
  }

  if (!periodo) errores.push('El período seleccionado no existe.')
  else if (periodo.estado === 'CERRADO') errores.push('El período seleccionado está cerrado.')

  return { valido: errores.length === 0, errores }
}

export function mensajeExito() {
  return 'Información guardada correctamente.'
}
