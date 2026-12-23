import Link from 'next/link'
import { formatKm, formatPrice } from '@/lib/site'
import type { VehicleSummary } from '@/lib/vehicles'
import { getVehicleImages } from '@/lib/vehicle-images'

const statusLabel: Record<string, string> = {
  reservado: 'Reservado',
  vendido: 'Vendido',
}

export function VehicleCard({ vehicle }: { vehicle: VehicleSummary }) {
  const badge = statusLabel[vehicle.status]
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-lg border bg-card transition-shadow hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <img
          src={getVehicleImages(vehicle.imagem)[0] || '/placeholder.svg'}
          alt={vehicle.title}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        {badge && (
          <span className="absolute top-3 left-3 rounded-sm bg-ink px-2 py-1 text-xs font-semibold text-ink-foreground">
            {badge}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
            {vehicle.marca}
          </p>
          <h3 className="font-bold leading-snug text-pretty">
            <Link href={`/estoque/${vehicle.slug}`} className="after:absolute after:inset-0">
              {vehicle.title}
            </Link>
          </h3>
        </div>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <li>{vehicle.ano}</li>
          <li>{formatKm(vehicle.km)}</li>
          <li>{vehicle.cambio}</li>
        </ul>
        <div className="mt-auto flex items-end justify-between border-t pt-4">
          <p className="text-xl font-bold">{formatPrice(vehicle.preco)}</p>
          <span aria-hidden="true" className="h-1 w-6 bg-primary transition-all group-hover:w-12" />
        </div>
      </div>
    </article>
  )
}
