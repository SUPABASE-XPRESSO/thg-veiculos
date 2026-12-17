import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { Content } from 'v0-cms/react'
import { cms, getPublicVehicles } from '@/lib/cms'
import { formatKm, formatPrice, site, whatsappLink } from '@/lib/site'

type Props = { params: Promise<{ slug: string }> }

async function getVehicle(slug: string) {
  const vehicle = await cms.getEntry('veiculos', slug)
  if (!vehicle || vehicle.data.status === 'rascunho') return null
  return vehicle
}

export async function generateStaticParams() {
  const vehicles = await getPublicVehicles()
  return vehicles.map((v) => ({ slug: v.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const vehicle = await getVehicle((await params).slug)
  if (!vehicle) return {}
  return {
    title: `${vehicle.data.title} ${vehicle.data.ano}`,
    description: `${vehicle.data.title}, ${vehicle.data.ano}, ${formatKm(vehicle.data.km)} — ${formatPrice(vehicle.data.preco)} na THG Veículos.`,
  }
}

export default async function VehiclePage({ params }: Props) {
  const vehicle = await getVehicle((await params).slug)
  if (!vehicle) notFound()
  const v = vehicle.data
  const sold = v.status === 'vendido'

  const specs = [
    ['Ano', v.ano],
    ['Quilometragem', formatKm(v.km)],
    ['Câmbio', v.cambio],
    ['Combustível', v.combustivel],
    ['Categoria', v.categoria],
    ['Cor', v.cor],
  ]

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 md:py-14">
      <Link href="/estoque" className="flex items-center gap-2 self-start text-sm font-semibold hover:text-primary">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Voltar ao estoque
      </Link>

      <div className="grid gap-10 lg:grid-cols-[3fr_2fr]">
        <div className="overflow-hidden rounded-lg border bg-muted">
          <img src={v.imagem || '/placeholder.svg'} alt={v.title} className="aspect-[4/3] size-full object-cover" />
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold tracking-[0.3em] text-muted-foreground uppercase">{v.marca}</p>
            <h1 className="text-3xl font-bold tracking-tight text-balance">{v.title}</h1>
            {v.status !== 'disponivel' && (
              <span className="self-start rounded-sm bg-ink px-2 py-1 text-xs font-semibold text-ink-foreground">
                {sold ? 'Vendido' : 'Reservado'}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1 border-y py-5">
            <span className="text-sm text-muted-foreground">Preço</span>
            <p className="text-4xl font-bold">{formatPrice(v.preco)}</p>
            <span aria-hidden="true" className="mt-2 h-1 w-16 bg-primary" />
          </div>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
            {specs.map(([label, value]) => (
              <div key={label} className="flex flex-col gap-0.5">
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-col gap-3">
            <a
              href={whatsappLink(
                sold
                  ? `Olá, ${site.name}! Vi que o ${v.title} ${v.ano} foi vendido. Têm algo parecido?`
                  : `Olá, ${site.name}! Tenho interesse no ${v.title} ${v.ano} (${formatPrice(v.preco)}).`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md bg-primary px-6 py-3 text-center font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              {sold ? 'Procurar um similar' : 'Tenho interesse'}
            </a>
            <a
              href={whatsappLink(`Olá, ${site.name}! Quero simular o financiamento do ${v.title} ${v.ano}.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-foreground px-6 py-3 text-center font-semibold transition-colors hover:bg-foreground hover:text-background"
            >
              Simular financiamento
            </a>
          </div>
        </div>
      </div>

      {vehicle.body.trim() && (
        <section className="flex max-w-3xl flex-col gap-3 border-t pt-8">
          <h2 className="text-xl font-bold">Sobre o veículo</h2>
          <Content markdown={vehicle.body} className="leading-relaxed text-muted-foreground [&_p]:mb-4" />
        </section>
      )}
    </div>
  )
}
