import { SectionHeading } from '@/components/section-heading'
import { site, whatsappLink } from '@/lib/site'

const steps = [
  'Envie fotos e dados do carro pelo WhatsApp',
  'Receba uma avaliação em poucas horas',
  'Venda à vista ou use na troca',
]

export function SellCta() {
  return (
    <section id="venda" className="scroll-mt-20 bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 md:grid-cols-2 md:items-center">
        <div className="flex flex-col gap-6">
          <SectionHeading eyebrow="Venda seu carro" title="Quer vender ou trocar? Avaliamos o seu." invert />
          <p className="max-w-md leading-relaxed text-ink-foreground/80">
            Sem burocracia e sem dor de cabeça. Pagamos à vista ou usamos seu veículo como entrada.
          </p>
          <a
            href={whatsappLink(`Olá, ${site.name}! Quero avaliar meu carro.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="self-start rounded-md bg-primary px-6 py-3 font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            Solicitar avaliação
          </a>
        </div>
        <ol className="flex flex-col">
          {steps.map((step, index) => (
            <li key={step} className="flex items-center gap-5 border-b border-ink-foreground/15 py-5 last:border-b-0">
              <span className="text-3xl font-bold text-primary">{index + 1}</span>
              <span className="font-medium">{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
