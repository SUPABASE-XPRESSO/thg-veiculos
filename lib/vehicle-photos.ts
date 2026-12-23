import 'server-only'
import { list } from '@vercel/blob'

export type VehiclePhoto = {
  url: string
  pathname: string
}

export async function getVehiclePhotos(slug: string): Promise<VehiclePhoto[]> {
  const { blobs } = await list({ prefix: `veiculos/${slug}/fotos/`, limit: 100 })

  return blobs
    .sort((a, b) => a.uploadedAt.getTime() - b.uploadedAt.getTime())
    .map(({ url, pathname }) => ({ url, pathname }))
}
