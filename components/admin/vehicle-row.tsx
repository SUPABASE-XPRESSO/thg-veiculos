'use client'

import { useTransition } from 'react'
import Link from 'next/link'
import { deleteVehicle, setVehicleStatus } from '@/app/admin/actions'
import type { Vehicle } from '@/lib/db/schema'
import { formatKm, formatPrice } from '@/lib/site'
import { getVehicleImages } from '@/lib/vehicle-images'

const STATUS_OPTIONS = [
  ['disponivel', 'Disponível'],
  ['reservado', 'Reservado'],
  ['vendido', 'Vendido'],
  ['rascunho', 'Rascunho'],
] as const

export function VehicleRow({ vehicle }: { vehicle: Vehicle }) {
  const [pending, startTransition] = useTransition()

  return (
    <li
      className={`flex flex-col gap-4 rounded-lg border bg-card p-4 sm:flex-row sm:items-center ${pending ? 'opacity-60' : ''}`}
    >
      <img
        src={getVehicleImages(vehicle.imagem)[0] || '/placeholder.svg'}
        alt=""
        className="aspect-[4/3] w-full rounded-md bg-muted object-cover sm:w-32"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="truncate font-semibold">{vehicle.title}</p>
        <p className="text-sm text-muted-foreground">
          {vehicle.ano} · {formatKm(vehicle.km)} · {formatPrice(vehicle.preco)}
          {vehicle.destaque && ' · Destaque'}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor={`status-${vehicle.id}`} className="sr-only">
          Situação de {vehicle.title}
        </label>
        <select
          id={`status-${vehicle.id}`}
          defaultValue={vehicle.status}
          disabled={pending}
          onChange={(e) => {
            const value = e.target.value
            startTransition(() => setVehicleStatus(vehicle.id, value))
          }}
          className="rounded-md border bg-card px-3 py-2 text-sm"
        >
          {STATUS_OPTIONS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <Link
          href={`/admin/veiculos/${vehicle.id}`}
          className="rounded-md border px-3 py-2 text-sm font-semibold transition-colors hover:bg-muted"
        >
          Editar
        </Link>
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            if (confirm(`Remover "${vehicle.title}" do site? Esta ação não pode ser desfeita.`)) {
              startTransition(() => deleteVehicle(vehicle.id))
            }
          }}
          className="rounded-md px-3 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary/10"
        >
          Excluir
        </button>
      </div>
    </li>
  )
}
