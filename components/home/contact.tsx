import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import { SectionHeading } from '@/components/section-heading'
import { site, whatsappLink } from '@/lib/site'

export function Contact() {
  return (
    <section id="contato" className="mx-auto grid max-w-6xl scroll-mt-20 gap-12 px-4 py-20 md:grid-cols-2">
      <div className="flex flex-col gap-6">
        <SectionHeading eyebrow="Contato" title="Venha tomar um café com a gente" />
        <p className="max-w-md leading-relaxed text-muted-foreground">
          Agende sua visita ou test drive. Atendemos também por WhatsApp, com fotos e vídeos dos veículos.
        </p>
        <a
          href={whatsappLink(`Olá, ${site.name}! Gostaria de agendar uma visita.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="self-start rounded-md bg-foreground px-6 py-3 font-semibold text-background transition-opacity hover:opacity-90"
        >
          Agendar visita
        </a>
      </div>
      <ul className="flex flex-col divide-y rounded-lg border bg-card">
        <li className="flex gap-4 p-5">
          <MapPin className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <p className="font-semibold">{site.address}</p>
            <p className="text-sm text-muted-foreground">{site.city}</p>
          </div>
        </li>
        <li className="flex gap-4 p-5">
          <Clock className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          <div className="flex flex-col">
            {site.hours.map((h) => (
              <span key={h} className="text-sm">{h}</span>
            ))}
          </div>
        </li>
        <li className="flex gap-4 p-5">
          <Phone className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          <a href={`tel:+${site.whatsapp}`} className="text-sm hover:underline">{site.phoneDisplay}</a>
        </li>
        <li className="flex gap-4 p-5">
          <Mail className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          <a href={`mailto:${site.email}`} className="text-sm hover:underline">{site.email}</a>
        </li>
      </ul>
    </section>
  )
}
