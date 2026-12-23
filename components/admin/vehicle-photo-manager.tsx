'use client'

import { useState, type ChangeEvent } from 'react'
import { useRouter } from 'next/navigation'
import { X } from 'lucide-react'
import type { VehiclePhoto } from '@/lib/vehicle-photos'

const MAX_PHOTOS_PER_VEHICLE = 8
const MAX_IMAGE_BYTES = 4 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

type Props = {
  vehicleId: number
  photos: VehiclePhoto[]
  currentPhotoCount: number
}

export function VehiclePhotoManager({ vehicleId, photos, currentPhotoCount }: Props) {
  const router = useRouter()
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState('')
  const [error, setError] = useState('')
  const [busyPath, setBusyPath] = useState('')
  const remaining = Math.max(0, MAX_PHOTOS_PER_VEHICLE - currentPhotoCount)

  async function uploadSelected(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? [])
    event.currentTarget.value = ''
    setError('')
    if (files.length === 0) return
    if (files.length > remaining) {
      setError(`Você pode adicionar mais ${remaining} foto${remaining === 1 ? '' : 's'}.`)
      return
    }

    const invalid = files.find((file) => !ALLOWED_IMAGE_TYPES.has(file.type) || file.size === 0 || file.size > MAX_IMAGE_BYTES)
    if (invalid) {
      setError('Cada foto deve ser JPG, PNG ou WebP e ter até 4 MB.')
      return
    }

    setUploading(true)
    let uploaded = 0
    try {
      for (const [index, file] of files.entries()) {
        setProgress(`Enviando foto ${index + 1} de ${files.length}…`)
        const body = new FormData()
        body.set('file', file)
        const response = await fetch(`/api/admin/vehicles/${vehicleId}/photos`, {
          method: 'POST',
          body,
        })
        const result = await response.json().catch(() => ({}))
        if (!response.ok) {
          throw new Error(typeof result.error === 'string' ? result.error : 'Não foi possível enviar a foto.')
        }
        uploaded += 1
      }
      setProgress(`${uploaded} foto${uploaded === 1 ? '' : 's'} adicionada${uploaded === 1 ? '' : 's'}.`)
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Não foi possível enviar as fotos.')
    } finally {
      setUploading(false)
      if (uploaded > 0) router.refresh()
    }
  }

  async function removePhoto(pathname: string) {
    if (!window.confirm('Remover esta foto adicional do veículo?')) return
    setError('')
    setBusyPath(pathname)
    try {
      const response = await fetch(`/api/admin/vehicles/${vehicleId}/photos`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pathname }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(typeof result.error === 'string' ? result.error : 'Não foi possível remover a foto.')
      }
      router.refresh()
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : 'Não foi possível remover a foto.')
    } finally {
      setBusyPath('')
    }
  }

  return (
    <section id="fotos" className="flex flex-col gap-4 border-t pt-6" aria-labelledby="vehicle-photos-heading">
      <div className="flex flex-col gap-1">
        <h2 id="vehicle-photos-heading" className="text-lg font-semibold">Fotos adicionais</h2>
        <p className="text-sm text-muted-foreground">
          {currentPhotoCount} de {MAX_PHOTOS_PER_VEHICLE} fotos no total. JPG, PNG ou WebP, até 4 MB cada.
        </p>
      </div>

      {photos.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {photos.map((photo, index) => (
            <li key={photo.pathname} className="relative overflow-hidden rounded-md border bg-muted">
              <img
                src={photo.url}
                alt={`Foto adicional ${index + 1} do veículo`}
                className="aspect-[4/3] size-full object-cover"
                loading="lazy"
              />
              <button
                type="button"
                aria-label={`Remover foto adicional ${index + 1}`}
                disabled={uploading || Boolean(busyPath)}
                onClick={() => removePhoto(photo.pathname)}
                className="absolute top-2 right-2 inline-flex size-8 items-center justify-center rounded-full bg-background/95 text-foreground shadow transition-colors hover:bg-background disabled:opacity-50"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {remaining > 0 ? (
        <label className="flex cursor-pointer flex-col items-center gap-1 rounded-md border border-dashed px-4 py-5 text-center transition-colors hover:bg-muted">
          <span className="text-sm font-semibold">Selecionar fotos</span>
          <span className="text-xs text-muted-foreground">Você pode escolher até {remaining} foto{remaining === 1 ? '' : 's'} por vez.</span>
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            disabled={uploading}
            onChange={uploadSelected}
            className="sr-only"
          />
        </label>
      ) : (
        <p className="rounded-md bg-muted px-4 py-3 text-sm text-muted-foreground">Limite de 8 fotos atingido. Remova uma foto para adicionar outra.</p>
      )}

      {(uploading || progress) && <p role="status" aria-live="polite" className="text-sm text-muted-foreground">{progress}</p>}
      {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
    </section>
  )
}
