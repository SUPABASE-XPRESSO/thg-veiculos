import { createCms } from 'v0-cms'
import config from '@/v0-cms.config'

export const cms = createCms({ config })

export async function getPublishedPosts() {
  const entries = await cms.getEntries('blog')
  return entries
    .filter((p) => p.data.status === 'published')
    .sort((a, b) => String(b.data.date).localeCompare(String(a.data.date)))
}

export async function getPublicVehicles() {
  const entries = await cms.getEntries('veiculos')
  return entries
    .filter((v) => v.data.status !== 'rascunho')
    .sort((a, b) => Number(b.data.destaque) - Number(a.data.destaque))
}
