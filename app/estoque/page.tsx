import type { Metadata } from 'next'
import { InventoryBrowser } from '@/components/inventory-browser'
import { SectionHeading } from '@/components/section-heading'
import { getVehicleSummaries } from '@/lib/vehicles'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Estoque de Seminovos',
  description:
    'Confira o estoque de carros seminovos da THG Veículos em Jaraguá do Sul - SC: SUVs, sedãs, hatches e picapes revisados, com procedência e financiamento.',
  alternates: { canonical: '/estoque' },
  openGraph: { url: '/estoque', title: 'Estoque de Seminovos | THG Veículos' },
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
