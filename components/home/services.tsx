import { SectionHeading } from '@/components/section-heading'

const services = [
  {
    title: 'Financiamento facilitado',
    text: 'Simulamos com os principais bancos para encontrar a parcela que cabe no seu bolso, com aprovação rápida.',
  },
  {
    title: 'Seu usado na troca',
    text: 'Avaliação transparente e justa do seu veículo, usado como entrada na compra do próximo.',
  },
  {
    title: 'Vistoria cautelar',
    text: 'Todos os carros passam por vistoria e checagem de procedência antes de entrar no estoque.',
  },
  {
    title: 'Garantia e documentação',
    text: 'Garantia de motor e câmbio, transferência e documentação cuidadas pela nossa equipe.',
  },
]

export function Services() {
  return (
    <section id="servicos" className="scroll-mt-20 border-y bg-card">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 lg:grid-cols-[1fr_2fr]">
        <SectionHeading eyebrow="Serviços" title="Compra tranquila, do começo ao fim" />
        <dl className="grid gap-x-10 gap-y-10 sm:grid-cols-2">
          {services.map((service) => (
            <div key={service.title} className="flex flex-col gap-3 border-t-2 border-foreground pt-5">
              <dt className="font-bold">{service.title}</dt>
              <dd className="text-sm leading-relaxed text-muted-foreground">{service.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
