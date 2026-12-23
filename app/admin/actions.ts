'use server'

import { del, put } from '@vercel/blob'
import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { requireAdmin } from '@/lib/admin'
import { db } from '@/lib/db'
import { vehicles } from '@/lib/db/schema'
import { CAMBIOS, CATEGORIAS, COMBUSTIVEIS, STATUSES, getVehicleById } from '@/lib/vehicles'
import { getVehiclePhotos } from '@/lib/vehicle-photos'

export type FormState = { error?: string } | undefined

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_IMAGE_BYTES = 4 * 1024 * 1024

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

async function uploadImage(file: FormDataEntryValue | null): Promise<string | null | { error: string }> {
  if (!(file instanceof File) || file.size === 0) return null
  if (!IMAGE_TYPES.includes(file.type) || file.size > MAX_IMAGE_BYTES) {
    return { error: 'A foto deve ser JPG, PNG ou WebP com até 4 MB.' }
  }
  const ext = file.type.split('/')[1]
  const blob = await put(`veiculos/foto.${ext}`, file, {
    access: 'public',
    contentType: file.type,
    addRandomSuffix: true,
  })
  return blob.url
}

async function removeBlobImage(url: string) {
  if (url.includes('.blob.vercel-storage.com')) {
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
  await requireAdmin()
  const parsed = parseVehicle(formData)
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Dados inválidos' }

  const image = await uploadImage(formData.get('foto'))
  if (image && typeof image === 'object') return image
  if (!image) return { error: 'Envie uma foto do veículo.' }

  const slug = await uniqueSlug(slugify(`${parsed.data.title} ${parsed.data.ano.split('/').pop()}`))
  const [created] = await db
    .insert(vehicles)
    .values({ ...parsed.data, slug, imagem: image })
    .returning({ id: vehicles.id })
  if (!created) return { error: 'Não foi possível salvar o veículo.' }
  revalidateSite(slug)
  redirect(`/admin/veiculos/${created.id}#fotos`)
}

export async function updateVehicle(id: number, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin()
  const current = await getVehicleById(id)
  if (!current) return { error: 'Veículo não encontrado.' }

  const parsed = parseVehicle(formData)
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Dados inválidos' }

  const image = await uploadImage(formData.get('foto'))
  if (image && typeof image === 'object') return image

  await db
    .update(vehicles)
    .set({ ...parsed.data, ...(image ? { imagem: image } : {}), updatedAt: new Date() })
    .where(eq(vehicles.id, id))

  if (image && current.imagem) await removeBlobImage(current.imagem)
  revalidateSite(current.slug)
  redirect('/admin?salvo=1')
}

export async function deleteVehicle(id: number) {
  await requireAdmin()
  const current = await getVehicleById(id)
  if (!current) return
  const galleryPhotos = await getVehiclePhotos(current.slug)
  await db.delete(vehicles).where(eq(vehicles.id, id))
  if (current.imagem) await removeBlobImage(current.imagem)
  await Promise.all(
    galleryPhotos.map(({ pathname }) =>
      del(pathname).catch((err) => console.error('Erro ao remover foto adicional:', err)),
    ),
  )
  revalidateSite(current.slug)
  redirect('/admin?removido=1')
}

export async function setVehicleStatus(id: number, status: string) {
  await requireAdmin()
  const parsed = z.enum(STATUSES).safeParse(status)
  if (!parsed.success) return
  const [row] = await db
    .update(vehicles)
    .set({ status: parsed.data, updatedAt: new Date() })
    .where(eq(vehicles.id, id))
    .returning({ slug: vehicles.slug })
  revalidateSite(row?.slug)
}
