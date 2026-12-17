import { and, asc, desc, eq, ne } from 'drizzle-orm'
import { db } from '@/lib/db'
import { vehicles, type Vehicle } from '@/lib/db/schema'

export const CATEGORIAS = ['SUV', 'Sedã', 'Hatch', 'Picape'] as const
export const CAMBIOS = ['Automático', 'Manual'] as const
export const COMBUSTIVEIS = ['Flex', 'Gasolina', 'Diesel', 'Híbrido', 'Elétrico'] as const
export const STATUSES = ['disponivel', 'reservado', 'vendido', 'rascunho'] as const

export const STATUS_LABELS: Record<(typeof STATUSES)[number], string> = {
  disponivel: 'Disponível',
  reservado: 'Reservado',
  vendido: 'Vendido',
  rascunho: 'Rascunho (oculto)',
}

export type VehicleSummary = Omit<Vehicle, 'id' | 'descricao' | 'createdAt' | 'updatedAt' | 'status'> & {
  status: (typeof STATUSES)[number]
}

function toSummary(v: Vehicle): VehicleSummary {
  return {
    slug: v.slug,
    title: v.title,
    marca: v.marca,
    ano: v.ano,
    km: v.km,
    preco: v.preco,
    categoria: v.categoria,
    cambio: v.cambio,
    combustivel: v.combustivel,
    cor: v.cor,
    imagem: v.imagem,
    destaque: v.destaque,
    status: v.status as VehicleSummary['status'],
  }
}

export async function getVehicleSummaries(): Promise<VehicleSummary[]> {
  const rows = await db
    .select()
    .from(vehicles)
    .where(ne(vehicles.status, 'rascunho'))
    .orderBy(desc(vehicles.destaque), asc(vehicles.status), desc(vehicles.updatedAt))
  return rows.map(toSummary)
}

export async function getPublicVehicle(slug: string) {
  const [row] = await db
    .select()
    .from(vehicles)
    .where(and(eq(vehicles.slug, slug), ne(vehicles.status, 'rascunho')))
    .limit(1)
  return row ?? null
}

export async function getAllVehiclesForAdmin() {
  return db.select().from(vehicles).orderBy(desc(vehicles.updatedAt))
}

export async function getVehicleById(id: number) {
  const [row] = await db.select().from(vehicles).where(eq(vehicles.id, id)).limit(1)
  return row ?? null
}
