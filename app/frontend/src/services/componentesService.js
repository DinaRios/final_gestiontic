import { obtener } from '../lib/api'

export async function getComponentes() {
  return obtener('/componentes')
}
