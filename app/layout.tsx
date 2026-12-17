import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Montserrat } from 'next/font/google'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { WhatsappFloat } from '@/components/whatsapp-float'
import { JsonLd } from '@/components/json-ld'
import { dealerJsonLd, siteUrl } from '@/lib/seo'
import './globals.css'

const montserrat = Montserrat({ subsets: ['latin'], variable: '--font-montserrat' })

const description =
  'Carros seminovos em Jaraguá do Sul - SC com procedência, vistoria cautelar e garantia. Financiamento facilitado e avaliação justa do seu usado na troca. Fale no WhatsApp (47) 99630-7166.'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'THG Veículos | Carros Seminovos em Jaraguá do Sul - SC',
    template: '%s | THG Veículos Jaraguá do Sul',
  },
  description,
  applicationName: 'THG Veículos',
  keywords: [
    'THG Veículos',
    'carros seminovos Jaraguá do Sul',
    'loja de carros Jaraguá do Sul',
    'seminovos SC',
    'carros usados Jaraguá do Sul',
    'financiamento de veículos',
    'troca de carro',
    'revenda de veículos Santa Catarina',
  ],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: '/',
    siteName: 'THG Veículos',
    title: 'THG Veículos | Carros Seminovos em Jaraguá do Sul - SC',
    description,
    images: [{ url: '/images/hero.png', width: 1600, height: 900, alt: 'Showroom THG Veículos' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'THG Veículos | Carros Seminovos em Jaraguá do Sul - SC',
    description,
    images: ['/images/hero.png'],
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large' } },
  category: 'automotive',
  generator: 'v0.app',
  icons: { icon: '/images/thg-logo.png', apple: '/images/thg-logo.png' },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#1c1c1e',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" className={`${montserrat.variable} bg-background`}>
      <body className="antialiased">
        <JsonLd data={dealerJsonLd} />
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
        <WhatsappFloat />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
