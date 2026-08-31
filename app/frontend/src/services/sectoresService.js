import { obtener } from '../lib/api'

export async function getSectores() {
  return obtener('/sectores')
}
