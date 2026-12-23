'use client'

import { useActionState, useState } from 'react'
import Link from 'next/link'
import type { FormState } from '@/app/admin/actions'
import type { Vehicle } from '@/lib/db/schema'
import type { VehiclePhoto } from '@/lib/vehicle-photos'
import { VehiclePhotoManager } from '@/components/admin/vehicle-photo-manager'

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
  vehiclePhotos?: VehiclePhoto[]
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

export function VehicleForm({ action, vehicle, vehiclePhotos = [] }: Props) {
  const [state, formAction, pending] = useActionState(action, undefined)
  const [preview, setPreview] = useState<string | null>(vehicle?.imagem || null)

  return (
    <form action={formAction} className="grid gap-8 lg:grid-cols-[2fr_3fr]">
      <div className="flex flex-col gap-3">
        <span className="text-sm font-medium">Foto principal · 1 de até 8</span>
        <div className="overflow-hidden rounded-lg border bg-muted">
          {preview ? (
            <img src={preview} alt="Pré-visualização da foto" className="aspect-[4/3] w-full object-cover" />
          ) : (
            <div className="flex aspect-[4/3] items-center justify-center p-6 text-center text-sm text-muted-foreground">
              Nenhuma foto selecionada
            </div>
          )}
        </div>
        <label
          htmlFor="foto"
          className="cursor-pointer rounded-md border border-foreground px-4 py-2.5 text-center text-sm font-semibold transition-colors hover:bg-foreground hover:text-background"
        >
          {preview ? 'Trocar foto' : 'Escolher foto'}
        </label>
        <input
          id="foto"
          name="foto"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) setPreview(URL.createObjectURL(file))
          }}
        />
        <p className="text-xs text-muted-foreground">JPG, PNG ou WebP, até 4 MB. Você poderá adicionar até 7 fotos extras após salvar.</p>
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
            disabled={pending}
            className="rounded-md bg-primary px-6 py-2.5 font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {pending ? 'Salvando...' : 'Salvar veículo'}
          </button>
          <Link href="/admin" className="rounded-md border px-6 py-2.5 font-semibold transition-colors hover:bg-muted">
            Cancelar
          </Link>
        </div>
      </div>

      <div className="lg:col-span-2">
        {vehicle ? (
          <VehiclePhotoManager
            vehicleId={vehicle.id}
            photos={vehiclePhotos}
            currentPhotoCount={(vehicle.imagem ? 1 : 0) + vehiclePhotos.length}
          />
        ) : (
          <section id="fotos" className="flex flex-col gap-1 border-t pt-6" aria-labelledby="vehicle-photos-heading">
            <h2 id="vehicle-photos-heading" className="text-lg font-semibold">Fotos adicionais</h2>
            <p className="text-sm text-muted-foreground">Salve o veículo para adicionar até 7 fotos complementares.</p>
          </section>
        )}
      </div>
    </form>
  )
}
