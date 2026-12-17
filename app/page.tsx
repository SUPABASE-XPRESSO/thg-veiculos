import { Contact } from '@/components/home/contact'
import { FeaturedVehicles } from '@/components/home/featured-vehicles'
import { Hero } from '@/components/home/hero'
import { SellCta } from '@/components/home/sell-cta'
import { Services } from '@/components/home/services'
import { getVehicleSummaries } from '@/lib/vehicles'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const vehicles = await getVehicleSummaries()
  const available = vehicles.filter((v) => v.status !== 'vendido')
  const featured = (available.some((v) => v.destaque) ? available.filter((v) => v.destaque) : available).slice(0, 3)

  return (
    <>
      <Hero />
      <FeaturedVehicles vehicles={featured} />
      <Services />
      <SellCta />
      <Contact />
    </>
  )
}
