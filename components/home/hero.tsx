import Link from 'next/link'
import { site, whatsappLink } from '@/lib/site'

export function Hero({ count }: { count: number }) {
  return (
    <section className="relative isolate overflow-hidden bg-ink text-ink-foreground">
      <img
        src="/images/hero.png"
        alt=""
        className="absolute inset-0 -z-10 size-full object-cover opacity-55"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/80 to-ink/10" />
      <div className="mx-auto flex min-h-[70vh] max-w-6xl flex-col justify-center gap-8 px-4 py-20 md:min-h-[78vh]">
        <p className="text-xs font-semibold tracking-[0.4em] uppercase text-ink-foreground/70">
          Seminovos com procedência
        </p>
        <h1 className="max-w-2xl text-4xl font-bold leading-tight tracking-tight text-balance md:text-6xl">
          O caminho certo até o seu próximo carro.
        </h1>
        <span aria-hidden="true" className="h-1.5 w-28 bg-primary" />
        <p className="max-w-lg leading-relaxed text-ink-foreground/80 text-pretty">
          Veículos revisados, com vistoria cautelar e documentação em dia. Financiamento facilitado e
          avaliação justa do seu usado na troca.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/estoque"
            className="rounded-md bg-primary px-6 py-3 font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            {`Ver estoque (${count})`}
          </Link>
          <a
            href={whatsappLink(`Olá, ${site.name}! Gostaria de atendimento.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md border border-ink-foreground/40 px-6 py-3 font-semibold transition-colors hover:bg-ink-foreground hover:text-ink"
          >
            Falar com um consultor
          </a>
        </div>
      </div>
    </section>
  )
}
