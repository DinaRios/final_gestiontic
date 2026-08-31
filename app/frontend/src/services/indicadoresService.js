import { obtener } from '../lib/api'

export async function getIndicadores(filtros = {}) {
  return obtener('/indicadores', { componenteId: filtros.componenteId, sectorId: filtros.sectorId })
}

export async function getIndicadorById(id) {
  return obtener(`/indicadores/${id}`)
}
