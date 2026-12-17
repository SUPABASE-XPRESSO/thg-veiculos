import { createCms } from 'v0-cms'
import config from '@/v0-cms.config'

export const cms = createCms({ config })

export async function getPublicVehicles() {
  const entries = await cms.getEntries('veiculos')
  return entries
    .filter((v) => v.data.status !== 'rascunho')
    .sort((a, b) => Number(b.data.destaque) - Number(a.data.destaque))
}
