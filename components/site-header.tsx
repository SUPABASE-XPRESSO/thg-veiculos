import Link from 'next/link'
import { Logo } from '@/components/logo'
import { site, whatsappLink } from '@/lib/site'

const links = [
  { href: '/estoque', label: 'Estoque' },
  { href: '/#servicos', label: 'Serviços' },
  { href: '/#venda', label: 'Venda seu carro' },
  { href: '/blog', label: 'Blog' },
  { href: '/#contato', label: 'Contato' },
]

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 md:h-20">
        <Link href="/" aria-label="THG Veículos — página inicial">
          <Logo width={104} />
        </Link>
        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex items-center gap-8 text-sm font-medium">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition-colors hover:text-primary">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-3">
          <Link
            href="/estoque"
            className="text-sm font-semibold underline-offset-4 hover:underline md:hidden"
          >
            Estoque
          </Link>
          <a
            href={whatsappLink(`Olá, ${site.name}! Gostaria de mais informações.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            WhatsApp
          </a>
        </div>
      </div>
    </header>
  )
}
