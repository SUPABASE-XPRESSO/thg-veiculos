'use client'

import { useActionState, useState, type ChangeEvent } from 'react'
import { upload } from '@vercel/blob/client'
import Link from 'next/link'
import type { FormState } from '@/app/admin/actions'
import type { Vehicle } from '@/lib/db/schema'
import {
  getVehicleImages,
  MAX_VEHICLE_IMAGES,
  MAX_VEHICLE_IMAGE_SIZE_BYTES,
  VEHICLE_IMAGE_CONTENT_TYPES,
} from '@/lib/vehicle-images'

const CATEGORIAS = ['SUV', 'Sedã', 'Hatch', 'Picape']
const CAMBIOS = ['Automático', 'Manual']
const COMBUSTIVEIS = ['Flex', 'Gasolina', 'Diesel', 'Híbrido', 'Elétrico']
const STATUS_OPTIONS = [
  ['disponivel', 'Disponível'],
  ['reservado', 'Reservado'],
  ['vendido', 'Vendido'],
  ['rascunho', 'Rascunho (oculto do site)'],
] as const

const inputClass =
  'w-full rounded-md border bg-card px-3 py-2.5 text-sm outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30'

type Props = {
  action: (state: FormState, formData: FormData) => Promise<FormState>
  vehicle?: Vehicle
}

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
      </label>
      {children}
    </div>
  )
}

function Select({ name, options, defaultValue }: { name: string; options: readonly string[]; defaultValue?: string }) {
  return (
    <select id={name} name={name} defaultValue={defaultValue ?? options[0]} className={inputClass}>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  )
}

type VehicleImageItem = {
  id: string
  url: string
  previewUrl?: string
  pending: boolean
  progress: number
  persisted: boolean
}

export function VehicleForm({ action, vehicle }: Props) {
  const [state, formAction, pending] = useActionState(action, undefined)
  const [images, setImages] = useState<VehicleImageItem[]>(() =>
    getVehicleImages(vehicle?.imagem).map((url, index) => ({
      id: `saved-${index}`,
      url,
      pending: false,
      progress: 100,
      persisted: true,
    })),
  )
  const [uploading, setUploading] = useState(false)
  const [imageError, setImageError] = useState<string>()

  async function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(event.currentTarget.files ?? [])
    event.currentTarget.value = ''
    if (!selectedFiles.length) return

    const availableSlots = Math.max(0, MAX_VEHICLE_IMAGES - images.length)
    let nextError = selectedFiles.length > availableSlots ? 'O limite é de 8 fotos por veículo.' : undefined
    const files = selectedFiles.slice(0, availableSlots)
    setUploading(true)

    for (const file of files) {
      if (!VEHICLE_IMAGE_CONTENT_TYPES.includes(file.type as (typeof VEHICLE_IMAGE_CONTENT_TYPES)[number])) {
        nextError = 'Use arquivos JPG, PNG ou WebP.'
        continue
      }
      if (file.size === 0 || file.size > MAX_VEHICLE_IMAGE_SIZE_BYTES) {
        nextError = 'Cada foto deve ter até 4 MB.'
        continue
      }

      const id = crypto.randomUUID()
      const extension = file.type === 'image/jpeg' ? 'jpg' : file.type.split('/')[1]
      const previewUrl = URL.createObjectURL(file)
      setImages((current) => [...current, { id, url: '', previewUrl, pending: true, progress: 0, persisted: false }])

      try {
        const blob = await upload(`veiculos/${id}.${extension}`, file, {
          access: 'public',
          contentType: file.type,
          handleUploadUrl: '/api/admin/vehicle-images',
          onUploadProgress: ({ percentage }) => {
            setImages((current) => current.map((image) => (image.id === id ? { ...image, progress: percentage } : image)))
          },
        })
        URL.revokeObjectURL(previewUrl)
        setImages((current) =>
          current.map((image) =>
            image.id === id ? { ...image, url: blob.url, previewUrl: undefined, pending: false, progress: 100 } : image,
          ),
        )
      } catch {
        URL.revokeObjectURL(previewUrl)
        setImages((current) => current.filter((image) => image.id !== id))
        nextError = `Não foi possível enviar "${file.name}". Tente novamente.`
      }
    }

    setImageError(nextError)
    setUploading(false)
  }

  function removeImage(image: VehicleImageItem) {
    setImages((current) => current.filter((item) => item.id !== image.id))
    setImageError(undefined)

    if (!image.persisted && !image.pending && image.url) {
      void fetch('/api/admin/vehicle-images', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: image.url }),
      }).then((response) => {
        if (!response.ok) setImageError('A foto removida não pôde ser apagada do armazenamento.')
      }).catch(() => setImageError('A foto removida não pôde ser apagada do armazenamento.'))
    }
  }

  return (
    <form action={formAction} className="grid gap-8 lg:grid-cols-[2fr_3fr]">
      <input type="hidden" name="imageUrls" value={JSON.stringify(images.filter((image) => !image.pending).map((image) => image.url))} />
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium">Fotos do veículo</span>
          <span className="text-xs text-muted-foreground">{images.length}/{MAX_VEHICLE_IMAGES}</span>
        </div>
        {images.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {images.map((image, index) => (
              <div key={image.id} className="flex min-w-0 flex-col gap-2 rounded-md border bg-card p-2">
                <div className="overflow-hidden rounded bg-muted">
                  <img
                    src={image.pending ? image.previewUrl : image.url}
                    alt={`Foto ${index + 1} de ${vehicle?.title ?? 'veículo'}`}
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-medium">
                    {index === 0 ? 'Capa' : `Foto ${index + 1}`}
                  </span>
                  <button
                    type="button"
                    disabled={uploading || image.pending}
                    onClick={() => removeImage(image)}
                    aria-label={`Remover foto ${index + 1}`}
                    className="shrink-0 text-xs font-semibold text-primary underline-offset-2 hover:underline disabled:opacity-50"
                  >
                    Remover
                  </button>
                </div>
                {image.pending && (
                  <p role="status" className="text-xs text-muted-foreground">
                    Enviando: {Math.round(image.progress)}%
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex aspect-[4/3] items-center justify-center rounded-lg border bg-muted p-6 text-center text-sm text-muted-foreground">
            Nenhuma foto selecionada
          </div>
        )}
        <label
          htmlFor="fotos"
          className={`cursor-pointer rounded-md border border-foreground px-4 py-2.5 text-center text-sm font-semibold transition-colors hover:bg-foreground hover:text-background ${
            images.length >= MAX_VEHICLE_IMAGES || uploading ? 'pointer-events-none opacity-50' : ''
          }`}
        >
          {uploading ? 'Enviando fotos...' : 'Adicionar fotos'}
        </label>
        <input
          id="fotos"
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          disabled={images.length >= MAX_VEHICLE_IMAGES || uploading}
          className="sr-only"
          onChange={handleFiles}
        />
        <p className="text-xs leading-relaxed text-muted-foreground">
          JPG, PNG ou WebP, até 4 MB por foto. Você pode adicionar até 8; a primeira será a foto de capa.
        </p>
        {imageError && <p role="alert" className="text-sm font-medium text-primary">{imageError}</p>}
      </div>

      <div className="flex flex-col gap-5">
        <Field label="Nome do veículo" htmlFor="title">
          <input
            id="title"
            name="title"
            required
            defaultValue={vehicle?.title}
            placeholder="Ex.: Jeep Compass Longitude 1.3 Turbo"
            className={inputClass}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Marca" htmlFor="marca">
            <input id="marca" name="marca" required defaultValue={vehicle?.marca} className={inputClass} />
          </Field>
          <Field label="Ano (fab./modelo)" htmlFor="ano">
            <input
              id="ano"
              name="ano"
              required
              defaultValue={vehicle?.ano}
              placeholder="2021/2022"
              className={inputClass}
            />
          </Field>
          <Field label="Preço (R$)" htmlFor="preco">
            <input
              id="preco"
              name="preco"
              required
              inputMode="numeric"
              defaultValue={vehicle?.preco}
              placeholder="139900"
              className={inputClass}
            />
          </Field>
          <Field label="Quilometragem" htmlFor="km">
            <input
              id="km"
              name="km"
              required
              inputMode="numeric"
              defaultValue={vehicle?.km}
              placeholder="38500"
              className={inputClass}
            />
          </Field>
          <Field label="Categoria" htmlFor="categoria">
            <Select name="categoria" options={CATEGORIAS} defaultValue={vehicle?.categoria} />
          </Field>
          <Field label="Câmbio" htmlFor="cambio">
            <Select name="cambio" options={CAMBIOS} defaultValue={vehicle?.cambio} />
          </Field>
          <Field label="Combustível" htmlFor="combustivel">
            <Select name="combustivel" options={COMBUSTIVEIS} defaultValue={vehicle?.combustivel} />
          </Field>
          <Field label="Cor" htmlFor="cor">
            <input id="cor" name="cor" required defaultValue={vehicle?.cor} className={inputClass} />
          </Field>
          <Field label="Situação" htmlFor="status">
            <select id="status" name="status" defaultValue={vehicle?.status ?? 'disponivel'} className={inputClass}>
              {STATUS_OPTIONS.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
          <label className="flex items-center gap-3 self-end py-2.5 text-sm font-medium">
            <input
              type="checkbox"
              name="destaque"
              defaultChecked={vehicle?.destaque}
              className="size-4 accent-[var(--primary)]"
            />
            Mostrar nos destaques da home
          </label>
        </div>

        <Field label="Descrição" htmlFor="descricao">
          <textarea
            id="descricao"
            name="descricao"
            rows={5}
            defaultValue={vehicle?.descricao}
            placeholder="Opcionais, histórico de revisões, único dono..."
            className={`${inputClass} leading-relaxed`}
          />
        </Field>

        {state?.error && (
          <p role="alert" className="text-sm font-medium text-primary">
            {state.error}
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={pending || uploading || images.length === 0 || images.some((image) => image.pending)}
            className="rounded-md bg-primary px-6 py-2.5 font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {pending ? 'Salvando...' : 'Salvar veículo'}
          </button>
          <Link href="/admin" className="rounded-md border px-6 py-2.5 font-semibold transition-colors hover:bg-muted">
            Cancelar
          </Link>
        </div>
      </div>
    </form>
  )
}
