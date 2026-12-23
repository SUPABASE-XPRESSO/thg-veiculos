import { del, put } from '@vercel/blob'
import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/admin'
import { getVehicleById } from '@/lib/vehicles'
import { getVehiclePhotos } from '@/lib/vehicle-photos'
import { isTrustedAppOrigin } from '@/lib/auth-origin'

const MAX_PHOTOS_PER_VEHICLE = 8
const MAX_IMAGE_BYTES = 4 * 1024 * 1024
const IMAGE_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

type RouteContext = { params: Promise<{ id: string }> }

async function authorizePhotoMutation(request: Request) {
  if (!(await isTrustedAppOrigin(request))) {
    return NextResponse.json({ error: 'Origem não autorizada.' }, { status: 403 })
  }
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: 'Acesso não autorizado.' }, { status: 401 })
  }
  return null
}

async function findVehicle(context: RouteContext) {
  const id = Number((await context.params).id)
  if (!Number.isSafeInteger(id) || id < 1) return null
  return getVehicleById(id)
}

export async function POST(request: Request, context: RouteContext) {
  const authorizationError = await authorizePhotoMutation(request)
  if (authorizationError) return authorizationError

  try {
    const vehicle = await findVehicle(context)
    if (!vehicle) return NextResponse.json({ error: 'Veículo não encontrado.' }, { status: 404 })

    const formData = await request.formData()
    const file = formData.get('file')
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: 'Selecione uma foto válida.' }, { status: 400 })
    }

    const extension = IMAGE_EXTENSIONS[file.type]
    if (!extension || file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json({ error: 'Use JPG, PNG ou WebP com até 4 MB por foto.' }, { status: 400 })
    }

    const photos = await getVehiclePhotos(vehicle.slug)
    const currentCount = photos.length + (vehicle.imagem ? 1 : 0)
    if (currentCount >= MAX_PHOTOS_PER_VEHICLE) {
      return NextResponse.json({ error: 'Este veículo já atingiu o limite de 8 fotos.' }, { status: 409 })
    }

    const blob = await put(`veiculos/${vehicle.slug}/fotos/${crypto.randomUUID()}.${extension}`, file, {
      access: 'public',
      contentType: file.type,
      addRandomSuffix: true,
      allowOverwrite: false,
    })

    return NextResponse.json({ photo: { url: blob.url, pathname: blob.pathname } }, { status: 201 })
  } catch (error) {
    console.error('[vehicle-photo-upload] Erro ao enviar foto:', error)
    return NextResponse.json({ error: 'Não foi possível enviar a foto.' }, { status: 500 })
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  const authorizationError = await authorizePhotoMutation(request)
  if (authorizationError) return authorizationError

  try {
    const vehicle = await findVehicle(context)
    if (!vehicle) return NextResponse.json({ error: 'Veículo não encontrado.' }, { status: 404 })

    const body: unknown = await request.json()
    if (!body || typeof body !== 'object' || !('pathname' in body) || typeof body.pathname !== 'string') {
      return NextResponse.json({ error: 'Foto inválida.' }, { status: 400 })
    }

    const photo = (await getVehiclePhotos(vehicle.slug)).find((item) => item.pathname === body.pathname)
    if (!photo) return NextResponse.json({ error: 'Foto não encontrada.' }, { status: 404 })

    await del(photo.pathname)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[vehicle-photo-delete] Erro ao remover foto:', error)
    return NextResponse.json({ error: 'Não foi possível remover a foto.' }, { status: 500 })
  }
}
