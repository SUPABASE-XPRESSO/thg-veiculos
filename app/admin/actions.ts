'use server'

import { del } from '@vercel/blob'
import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { requireEmployee } from '@/lib/admin'
import { db } from '@/lib/db'
import { vehicles } from '@/lib/db/schema'
import { CAMBIOS, CATEGORIAS, COMBUSTIVEIS, STATUSES, getVehicleById } from '@/lib/vehicles'
import {
  getVehicleImages,
  isVehicleImageUrl,
  MAX_VEHICLE_IMAGES,
} from '@/lib/vehicle-images'

export type FormState = { error?: string } | undefined

const vehicleSchema = z.object({
  title: z.string().trim().min(2, 'Informe o nome do veículo').max(120),
  marca: z.string().trim().min(1, 'Informe a marca').max(60),
  ano: z
    .string()
    .trim()
    .regex(/^\d{4}(\/\d{4})?$/, 'Ano no formato 2022 ou 2021/2022'),
  km: z.coerce.number().int().min(0, 'Km inválido').max(2_000_000),
  preco: z.coerce.number().int().min(1, 'Preço inválido').max(50_000_000),
  categoria: z.enum(CATEGORIAS),
  cambio: z.enum(CAMBIOS),
  combustivel: z.enum(COMBUSTIVEIS),
  cor: z.string().trim().min(1, 'Informe a cor').max(40),
  descricao: z.string().trim().max(4000).default(''),
  destaque: z.boolean(),
  status: z.enum(STATUSES),
})

function slugify(text: string) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

function parseNumber(value: FormDataEntryValue | null) {
  return String(value ?? '').replace(/\D/g, '')
}

function parseVehicle(formData: FormData) {
  return vehicleSchema.safeParse({
    title: formData.get('title'),
    marca: formData.get('marca'),
    ano: formData.get('ano'),
    km: parseNumber(formData.get('km')),
    preco: parseNumber(formData.get('preco')),
    categoria: formData.get('categoria'),
    cambio: formData.get('cambio'),
    combustivel: formData.get('combustivel'),
    cor: formData.get('cor'),
    descricao: formData.get('descricao') ?? '',
    destaque: formData.get('destaque') === 'on',
    status: formData.get('status'),
  })
}

function parseImageUrls(formData: FormData): string[] | null {
  const value = formData.get('imageUrls')
  if (typeof value !== 'string') return null

  try {
    const images: unknown = JSON.parse(value)
    if (
      !Array.isArray(images) ||
      images.length < 1 ||
      images.length > MAX_VEHICLE_IMAGES ||
      !images.every((image) => typeof image === 'string' && isVehicleImageUrl(image)) ||
      new Set(images).size !== images.length
    ) {
      return null
    }
    return images as string[]
  } catch {
    return null
  }
}

async function removeBlobImage(url: string) {
  if (isVehicleImageUrl(url)) {
    await del(url).catch((err) => console.error('Erro ao remover foto antiga:', err))
  }
}

async function uniqueSlug(base: string, excludeId?: number) {
  let slug = base || 'veiculo'
  for (let i = 2; ; i++) {
    const [existing] = await db.select({ id: vehicles.id }).from(vehicles).where(eq(vehicles.slug, slug)).limit(1)
    if (!existing || existing.id === excludeId) return slug
    slug = `${base}-${i}`
  }
}

function revalidateSite(slug?: string) {
  revalidatePath('/')
  revalidatePath('/estoque')
  revalidatePath('/sitemap.xml')
  if (slug) revalidatePath(`/estoque/${slug}`)
  revalidatePath('/admin')
}

export async function createVehicle(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireEmployee()
  const parsed = parseVehicle(formData)
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Dados inválidos' }

  const imageUrls = parseImageUrls(formData)
  if (!imageUrls) return { error: 'Adicione de 1 a 8 fotos JPG, PNG ou WebP de até 4 MB cada.' }

  const slug = await uniqueSlug(slugify(`${parsed.data.title} ${parsed.data.ano.split('/').pop()}`))
  await db.insert(vehicles).values({ ...parsed.data, slug, imagem: JSON.stringify(imageUrls) })
  revalidateSite(slug)
  redirect('/admin?salvo=1')
}

export async function updateVehicle(id: number, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireEmployee()
  const current = await getVehicleById(id)
  if (!current) return { error: 'Veículo não encontrado.' }

  const parsed = parseVehicle(formData)
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Dados inválidos' }

  const imageUrls = parseImageUrls(formData)
  if (!imageUrls) return { error: 'Mantenha de 1 a 8 fotos JPG, PNG ou WebP de até 4 MB cada.' }

  await db
    .update(vehicles)
    .set({ ...parsed.data, imagem: JSON.stringify(imageUrls), updatedAt: new Date() })
    .where(eq(vehicles.id, id))

  const removedImages = getVehicleImages(current.imagem).filter((url) => !imageUrls.includes(url))
  await Promise.all(removedImages.map(removeBlobImage))
  revalidateSite(current.slug)
  redirect('/admin?salvo=1')
}

export async function deleteVehicle(id: number) {
  await requireEmployee()
  const current = await getVehicleById(id)
  if (!current) return
  await db.delete(vehicles).where(eq(vehicles.id, id))
  await Promise.all(getVehicleImages(current.imagem).map(removeBlobImage))
  revalidateSite(current.slug)
  redirect('/admin?removido=1')
}

export async function setVehicleStatus(id: number, status: string) {
  await requireEmployee()
  const parsed = z.enum(STATUSES).safeParse(status)
  if (!parsed.success) return
  const [row] = await db
    .update(vehicles)
    .set({ status: parsed.data, updatedAt: new Date() })
    .where(eq(vehicles.id, id))
    .returning({ slug: vehicles.slug })
  revalidateSite(row?.slug)
}
