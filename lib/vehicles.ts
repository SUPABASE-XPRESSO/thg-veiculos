import { getPublicVehicles } from '@/lib/cms'

export type VehicleSummary = {
  slug: string
  title: string
  marca: string
  ano: string
  km: number
  preco: number
  categoria: string
  cambio: string
  combustivel: string
  cor: string
  imagem: string
  destaque: boolean
  status: 'disponivel' | 'reservado' | 'vendido' | 'rascunho'
}

export async function getVehicleSummaries(): Promise<VehicleSummary[]> {
  const entries = await getPublicVehicles()
  return entries.map((entry) => ({
    slug: entry.slug,
    title: entry.data.title,
    marca: entry.data.marca,
    ano: entry.data.ano,
    km: entry.data.km,
    preco: entry.data.preco,
    categoria: entry.data.categoria,
    cambio: entry.data.cambio,
    combustivel: entry.data.combustivel,
    cor: entry.data.cor,
    imagem: entry.data.imagem,
    destaque: entry.data.destaque,
    status: entry.data.status,
  }))
}
