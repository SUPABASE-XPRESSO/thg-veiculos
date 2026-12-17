import Link from 'next/link'
import { Logo } from '@/components/logo'
import { site } from '@/lib/site'

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-4">
          <Logo width={132} />
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            Seminovos revisados, com procedência e atendimento direto com quem entende de carro.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-8 text-sm md:gap-16">
          <div className="flex flex-col gap-2">
            <p className="font-semibold">Navegação</p>
            <Link href="/estoque" className="text-muted-foreground hover:text-foreground">Estoque</Link>
            <Link href="/#servicos" className="text-muted-foreground hover:text-foreground">Serviços</Link>
            <Link href="/#venda" className="text-muted-foreground hover:text-foreground">Venda seu carro</Link>
            <Link href="/blog" className="text-muted-foreground hover:text-foreground">Blog</Link>
            <Link href="/#contato" className="text-muted-foreground hover:text-foreground">Contato</Link>
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-semibold">Contato</p>
            <span className="text-muted-foreground">{site.phoneDisplay}</span>
            <span className="text-muted-foreground">{site.email}</span>
            <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground">
              Instagram
            </a>
          </div>
        </div>
      </div>
      <div className="border-t">
        <p className="mx-auto max-w-6xl px-4 py-6 text-xs text-muted-foreground">
          {`© ${new Date().getFullYear()} ${site.name}. Todos os direitos reservados.`}
        </p>
      </div>
    </footer>
  )
}
