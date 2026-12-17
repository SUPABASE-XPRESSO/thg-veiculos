import Link from 'next/link'
import { SectionHeading } from '@/components/section-heading'
import { VehicleCard } from '@/components/vehicle-card'
import type { VehicleSummary } from '@/lib/vehicles'

export function FeaturedVehicles({ vehicles }: { vehicles: VehicleSummary[] }) {
  return (
    <section className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-20">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <SectionHeading eyebrow="Destaques" title="Escolhidos a dedo para você" />
        <Link href="/estoque" className="text-sm font-semibold underline-offset-4 hover:text-primary hover:underline">
          Ver todo o estoque
        </Link>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {vehicles.map((vehicle) => (
          <VehicleCard key={vehicle.slug} vehicle={vehicle} />
        ))}
      </div>
    </section>
  )
}
