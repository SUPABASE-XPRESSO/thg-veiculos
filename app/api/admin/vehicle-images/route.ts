import { del } from '@vercel/blob'
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client'
import { NextResponse } from 'next/server'
import { getEmployeeSession } from '@/lib/admin'
import { auth } from '@/lib/auth'
import {
  isVehicleImageUrl,
  MAX_VEHICLE_IMAGE_SIZE_BYTES,
  VEHICLE_IMAGE_CONTENT_TYPES,
} from '@/lib/vehicle-images'

const uploadPathPattern = /^veiculos\/[a-f0-9-]{36}\.(jpg|png|webp)$/

async function getAuthorizedEmployee(request: Request) {
  const origin = request.headers.get('origin')
  if (!origin) return null

  try {
    const normalizedOrigin = new URL(origin).origin
    const trustedOrigins = (await auth.$context).trustedOrigins
    if (!trustedOrigins.includes(normalizedOrigin)) return null
  } catch {
    return null
  }

  return getEmployeeSession()
}

export async function POST(request: Request) {
  let body: HandleUploadBody
  try {
    body = (await request.json()) as HandleUploadBody
  } catch {
    return NextResponse.json({ error: 'Solicitação inválida.' }, { status: 400 })
  }

  let employee: Awaited<ReturnType<typeof getEmployeeSession>> = null
  if (body.type === 'blob.generate-client-token') {
    try {
      employee = await getAuthorizedEmployee(request)
    } catch (error) {
      console.error(
        '[vehicle-image-upload] Falha ao validar sessão:',
        error instanceof Error ? error.message : 'erro desconhecido',
      )
      return NextResponse.json({ error: 'Não foi possível validar a sessão.' }, { status: 500 })
    }

    if (!employee) {
      return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
    }
  }

  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!employee) throw new Error('Não autorizado.')
        if (!uploadPathPattern.test(pathname)) throw new Error('Nome de arquivo inválido.')

        return {
          allowedContentTypes: [...VEHICLE_IMAGE_CONTENT_TYPES],
          maximumSizeInBytes: MAX_VEHICLE_IMAGE_SIZE_BYTES,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({ employeeId: employee.user.id }),
        }
      },
      onUploadCompleted: async () => undefined,
    })

    return NextResponse.json(result)
  } catch (error) {
    console.error(
      '[vehicle-image-upload] Falha ao processar token do Blob:',
      error instanceof Error ? error.message : 'erro desconhecido',
    )
    return NextResponse.json({ error: 'Não foi possível autorizar o envio da foto.' }, { status: 400 })
  }
}

export async function DELETE(request: Request) {
  const employee = await getAuthorizedEmployee(request)
  if (!employee) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })

  let body: { url?: unknown }
  try {
    body = (await request.json()) as { url?: unknown }
  } catch {
    return NextResponse.json({ error: 'Solicitação inválida.' }, { status: 400 })
  }

  if (typeof body.url !== 'string' || !isVehicleImageUrl(body.url)) {
    return NextResponse.json({ error: 'Foto inválida.' }, { status: 400 })
  }

  const url = new URL(body.url)
  if (!url.pathname.startsWith('/veiculos/')) {
    return NextResponse.json({ error: 'Foto inválida.' }, { status: 400 })
  }

  try {
    await del(url.toString())
    return NextResponse.json({ deleted: true })
  } catch {
    return NextResponse.json({ error: 'Não foi possível remover a foto.' }, { status: 400 })
  }
}
