import type { Metadata } from 'next'
import { InventoryBrowser } from '@/components/inventory-browser'
import { SectionHeading } from '@/components/section-heading'
import { getVehicleSummaries } from '@/lib/vehicles'

export const metadata: Metadata = {
  title: 'Estoque',
  description: 'Confira o estoque de seminovos da THG Veículos: SUVs, sedãs, hatches e picapes revisados.',
}

export default async function EstoquePage() {
  const vehicles = await getVehicleSummaries()
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-16">
      <SectionHeading eyebrow="Estoque" title="Nossos veículos" />
      <InventoryBrowser vehicles={vehicles} />
    </div>
  )
}
