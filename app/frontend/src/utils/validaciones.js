// Validación de la carga trimestral (sección 14 del prompt maestro).

export function validarCargaResultado({ indicadorId, periodo, meta, resultado, existente }) {
  const errores = []

  if (!indicadorId) errores.push('Seleccione un indicador.')
  if (!periodo) errores.push('Seleccione un período.')
  if (meta === '' || meta === null || meta === undefined) errores.push('Complete los campos obligatorios.')
  if (resultado === '' || resultado === null || resultado === undefined) errores.push('Complete los campos obligatorios.')

  if (meta !== '' && meta !== null && Number.isNaN(Number(meta))) errores.push('El valor de meta no es un número válido.')
  if (resultado !== '' && resultado !== null && Number.isNaN(Number(resultado))) errores.push('El valor de resultado no es un número válido.')

  if (periodo && periodo.estado === 'CERRADO') errores.push('El período seleccionado está cerrado.')

  if (existente && periodo?.estado === 'CERRADO') {
    errores.push('Ya existe información para este indicador en este período y no puede modificarse.')
  }

  return { valido: errores.length === 0, errores }
}

export function mensajeExito() {
  return 'Información guardada correctamente.'
}
